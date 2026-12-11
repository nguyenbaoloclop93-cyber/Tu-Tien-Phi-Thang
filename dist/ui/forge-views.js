import {GEAR, GOODS, SLOTS, EQUIP_SLOTS, RARITIES} from '../game/items.js';
import {STAT_NAMES} from '../game/adventure.js';
import {
  GEMS, findGear, wornSlot, cleanGear, gearValues, score,
  upgradeInfo, enhance, enhanceQuick,
  refineInfo, refineGear, refineQuick,
  temperInfo, temperGear, temperQuick,
  socketCost, socketGem, upgradeSocketGem, unsocketGem, quickSocketAll,
  fuseInfo, fuseGear, quickFuseAll
} from '../game/equipment.js';
import {resonanceInfo} from '../game/systems.js';
import {trackMission} from '../game/missions.js';
import {hasLiveBattle,normalizeVitals} from '../game/stats.js';
import {formatN, fmt, pct} from '../game/data.js';
import {ico} from './icons.js';
import {renderItemArt, bannerCard, starBadges} from './art.js';
import {ranked} from './item-label.js';

const esc = s => String(s).replace(/[&<>"']/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]));
const dis = f => f ? 'disabled' : '';
const action = (a, t, ic = '', cl = 'btn secondary', attr = '') => '<button class="' + cl + '" data-act="' + a + '" ' + attr + '>' + (ic ? ico(ic, 16) : '') + t + '</button>';
const pill = (text, icon, color = 'jade') => '<span class="pill ' + color + '">' + (icon ? ico(icon, 14) : '') + text + '</span>';
const meter = (value, max, color = 'jade') => '<div class="meter ' + color + '"><i style="width:' + Math.max(0, Math.min(100, max ? 100 * value / max : 0)) + '%"></i></div>';

export const FORGE_TABS = [
  ['enhance', 'Cường hóa (+50)', 'hammer'],
  ['refine', 'Tinh luyện (25★)', 'refine'],
  ['temper', 'Tẩy luyện', 'temper'],
  ['socket', 'Khảm ngọc (3 lỗ)', 'socket'],
  ['fuse', 'Dung hợp phẩm', 'fuse'],
  ['resonance', 'Cộng hưởng 6 trục', 'crown']
];

const statText = (k, v) => ['hp', 'mana', 'atk', 'def', 'speed', 'regen'].includes(k) ? fmt(v) : fmt(v * 100) + '%';
const statLine = o => Object.entries(o).map(([k, v]) => (STAT_NAMES[k] || k) + ' +' + statText(k, v)).join(' · ');

export function forgeView(c, ctx = {}) {
  const tab = FORGE_TABS.some(t => t[0] === ctx.forgeTab) ? ctx.forgeTab : 'enhance';
  const gears = [...(c.journey?.gear || [])].sort((a, b) => (!!wornSlot(c, b.uid) - !!wornSlot(c, a.uid)) || (score(b) - score(a)));
  const sel = gears.find(g => g.uid === ctx.forgeGear) || gears[0] || null;
  if (sel) ctx.forgeGear = sel.uid;

  const tabs = '<div class="sys-tabs" role="tablist" aria-label="Lò Rèn Thần Khí">' +
    FORGE_TABS.map(([id, label, ic]) =>
      '<button class="sys-tab ' + (tab === id ? 'active' : '') + '" data-act="forgeTab:' + id + '" role="tab" aria-selected="' + (tab === id) + '">' + ico(ic, 15) + '<span>' + label + '</span></button>'
    ).join('') + '</div>';

  const banner = bannerCard('forge', 'Lò Rèn Thần Khí · Đoán Tạo Bách Luyện',
    'Cường hóa tối đa +50 · Tinh luyện tối đa 25★ · Tẩy luyện thuộc tính · Khảm 3 lỗ Ngọc · Dung hợp nâng 10 phẩm chất · Cộng hưởng 6 trục.',
    pill(formatN(c.stones) + ' LT', 'gem', 'gold') + ' ' + pill('Đá CH: ' + (c.inventory.mat01 || 0), 'hammer', 'jade') + ' ' + pill('Huyền Tinh: ' + (c.inventory.mat20 || 0), 'gem', 'purple'));

  if (!gears.length && tab !== 'resonance') {
    return banner + '<section class="panel spaced">' + tabs + '<p class="muted spaced">Túi đồ chưa có trang bị nào. Hãy đến Thương nhân hoặc Bãi săn để nhận trang bị đầu tiên.</p>' +
      action('navJump:shop', 'Đến Thương nhân', 'gem', 'btn primary') + '</section>';
  }

  const picker = tab !== 'resonance' ? '<section class="panel spaced"><div class="panelhead"><h3>Chọn trang bị rèn luyện</h3><small class="muted">' + gears.length + ' món khả dụng</small></div>' +
    '<div class="forge-picker">' + gears.slice(0, 36).map(g => {
      const m = GEAR[g.base], ws = wornSlot(c, g.uid);
      return '<button class="forge-pick quality-item ' + (sel?.uid === g.uid ? 'active' : '') + '" data-act="forgePick:' + g.uid + '" data-rank="' + g.rarity + '">' +
        renderItemArt(g.base, m.icon, g.rarity, 36) +
        '<span><b>' + esc(m.name) + (g.plus ? ' +' + g.plus : '') + '</b><small>' + (ws ? 'Đang mặc · ' : '') + RARITIES[g.rarity] + ' ' + (g.refine ? g.refine + '★' : '') + '</small></span></button>';
    }).join('') + '</div></section>' : '';

  const selCard = sel && tab !== 'resonance' ? '<section class="panel spaced quality-item" data-rank="' + sel.rarity + '">' +
    '<div class="comp-top">' + renderItemArt(sel.base, GEAR[sel.base].icon, sel.rarity, 56, sel.plus ? '+' + sel.plus : '') +
    '<div><h3>' + ranked(GEAR[sel.base].name + (sel.plus ? ' +' + sel.plus : ''), sel.rarity) + ' ' + starBadges(sel.refine || 0) + '</h3>' +
    '<small>' + RARITIES[sel.rarity] + ' · ' + SLOTS[GEAR[sel.base].slot] + ' · ' + (wornSlot(c, sel.uid) ? 'Đang mặc tại ' + EQUIP_SLOTS[wornSlot(c, sel.uid)].name : 'Trong túi') + '</small>' +
    '<small style="display:block;margin-top:3px">' + esc(statLine(gearValues(sel))) + '</small></div></div></section>' : '';

  return banner + '<section class="panel spaced">' + tabs + '</section>' + picker + selCard + '<div class="spaced">' + renderForgeTab(c, sel, ctx, tab) + '</div>';
}

function renderForgeTab(c, g, ctx, tab) {
  if (tab === 'enhance') {
    const a = upgradeInfo(c, g);
    const curVal = statLine(gearValues(g));
    const nextVal = g.plus < 50 ? statLine(gearValues(g, a.next)) : 'Đã đạt đỉnh +50';
    const costTxt = Object.entries(a.cost).map(([k, n]) => GOODS[k].name + ' ' + n + '/' + (c.inventory[k] || 0)).join(' · ');
    return '<section class="panel"><h2>Cường Hóa (+' + g.plus + ' / +50)</h2>' +
      '<p class="muted">Từ +0 → +50 không bao giờ làm hỏng hoặc mất trang bị.</p>' +
      '<div class="sys-list">' +
      '<div class="sys-row"><div><b>Hiện tại (+' + g.plus + ')</b><small>' + esc(curVal) + '</small></div></div>' +
      '<div class="sys-row"><div><b>Mục tiêu (+' + Math.min(50, a.next) + ')</b><small>' + esc(nextVal) + '</small></div>' + pill('Tỷ lệ ' + pct(a.chance), 'sparkle', 'gold') + '</div>' +
      '<div class="sys-row"><div><b>Tiêu hao 1 lần</b><small>' + a.stones + ' LT · ' + esc(costTxt) + '</small></div></div>' +
      '</div><div class="rowbuttons spaced">' +
      action('forge:enh1:' + g.uid, 'Cường hóa +1', 'hammer', 'btn primary', dis(c.battle && !hasLiveBattle(c) || g.plus >= 50 || BigInt(c.stones) < BigInt(a.stones))) +
      action('forge:enh5:' + g.uid, 'Cường hóa nhanh ×5', 'hammer', 'btn amber', dis(c.battle && !hasLiveBattle(c) || g.plus >= 50)) +
      action('forge:enh10:' + g.uid, 'Cường hóa nhanh ×10', 'flame', 'btn secondary', dis(c.battle && !hasLiveBattle(c) || g.plus >= 50)) +
      '</div></section>';
  }

  if (tab === 'refine') {
    const cur = g.refine || 0, rInfo = refineInfo(c, g);
    const costTxt = Object.entries(rInfo.cost).map(([k, n]) => GOODS[k].name + ' ' + n + '/' + (c.inventory[k] || 0)).join(' · ');
    const nextVal = cur < 25 ? statLine(gearValues(g, g.plus, cur + 1)) : 'Đã đạt 25★ cực hạn';
    return '<section class="panel"><h2>Tinh Luyện Trang Bị (' + cur + '★ / 25★)</h2>' +
      '<p class="muted">Mỗi sao tinh luyện tăng +4% toàn bộ thuộc tính cơ sở của trang bị (hiển thị theo 5 bậc sao: Đồng, Ngọc, Lam, Tử, Kim).</p>' +
      '<div class="spaced">' + starBadges(cur) + '</div>' +
      '<div class="sys-list spaced">' +
      '<div class="sys-row"><div><b>Sau khi tăng ' + (cur < 25 ? (cur + 1) + '★' : '25★') + '</b><small>' + esc(nextVal) + '</small></div>' + pill('Tỷ lệ ' + pct(rInfo.chance), 'refine', 'gold') + '</div>' +
      '<div class="sys-row"><div><b>Chi phí 1 lần</b><small>' + rInfo.stones + ' LT · ' + esc(costTxt) + '</small></div></div>' +
      '</div><div class="rowbuttons spaced">' +
      action('forge:ref1:' + g.uid, 'Tinh luyện +1★', 'refine', 'btn primary', dis(c.battle && !hasLiveBattle(c) || cur >= 25)) +
      action('forge:ref5:' + g.uid, 'Tinh luyện nhanh ×5', 'sparkle', 'btn amber', dis(c.battle && !hasLiveBattle(c) || cur >= 25)) +
      '</div></section>';
  }

  if (tab === 'temper') {
    const info = temperInfo(c, g);
    const lockKey = ctx.temperLock && Object.hasOwn(g.affix, ctx.temperLock) ? ctx.temperLock : '';
    const wantStat = ctx.temperWant || 'crit';
    const affRows = Object.entries(g.affix || {});
    return '<section class="panel"><h2>Tẩy Luyện Thuộc Tính</h2>' +
      '<p class="muted">Làm mới tối đa ' + info.count + ' dòng thuộc tính phụ (tăng theo phẩm chất). Có thể khóa 1 dòng (+10 LT) hoặc dùng Tẩy Luyện Nhanh để tự dừng khi gặp chỉ số mong muốn.</p>' +
      '<div class="sys-list spaced">' +
      (affRows.length ? affRows.map(([k, v]) => {
        const locked = lockKey === k;
        return '<div class="sys-row ' + (locked ? 'done' : '') + '"><div><b>' + (STAT_NAMES[k] || k) + ' +' + statText(k, v) + '</b></div>' +
          action('forgeLock:' + (locked ? '' : k), locked ? 'Đang khóa' : 'Khóa dòng này', 'shield', locked ? 'btn amber' : 'btn subtle') + '</div>';
      }).join('') : '<p class="muted">Trang bị này chưa có dòng thuộc tính phụ. Hãy tẩy luyện để kích hoạt!</p>') +
      '</div><div class="bagtools spaced">' +
      '<label>Chỉ số mục tiêu (Tẩy nhanh)<select data-forge-want="1">' +
      ['crit', 'pierce', 'accuracy', 'statusResist', 'leech', 'dodge', 'elemental', 'critDamage', 'resist'].map(k =>
        '<option value="' + k + '" ' + (wantStat === k ? 'selected' : '') + '>' + (STAT_NAMES[k] || k) + '</option>'
      ).join('') + '</select></label></div>' +
      '<p class="muted">Chi phí 1 lần: ' + (info.stones + (lockKey ? 10 : 0)) + ' LT · ' + info.cost.mat01 + ' Cường Hóa Thạch.</p>' +
      '<div class="rowbuttons spaced">' +
      action('forge:temper1:' + g.uid + ':' + lockKey, 'Tẩy luyện 1 lần', 'temper', 'btn primary', dis(c.battle)) +
      action('forge:temperQuick:' + g.uid + ':' + wantStat, 'Tẩy nhanh (Tối đa 5 lần)', 'sparkle', 'btn amber', dis(c.battle)) +
      '</div></section>';
  }

  if (tab === 'socket') {
    const gems = Array.isArray(g.gems) ? g.gems : [];
    const gemId = GEMS[ctx.gemId] ? ctx.gemId : 'ruby';
    const sCost = socketCost(1);
    return '<section class="panel"><h2>Khảm Ngọc (3 Lỗ Bảo Thạch)</h2>' +
      '<p class="muted">Mỗi trang bị khảm tối đa 3 viên ngọc, nâng cấp từ Cấp 1 đến Cấp 5. Khảm Ngọc Nhanh tự động lấp lỗ trống cho cả bộ trang bị đang mặc.</p>' +
      '<div class="bagtools spaced"><label>Chọn loại ngọc muốn khảm<select data-forge-gem="1">' +
      Object.values(GEMS).map(gm => '<option value="' + gm.id + '" ' + (gemId === gm.id ? 'selected' : '') + '>' + gm.name + ' (' + gm.desc + ')</option>').join('') +
      '</select></label></div>' +
      '<div class="sys-list">' + [0, 1, 2].map(idx => {
        const gm = gems[idx];
        if (!gm) {
          return '<div class="sys-row"><div><b>Lỗ Ngọc #' + (idx + 1) + ' · Trống</b><small>Khảm ' + GEMS[gemId].name + ' Cấp 1 (' + sCost.stones + ' LT, ' + sCost.mat01 + ' Đá)</small></div>' +
            action('forge:socket:' + g.uid + ':' + idx + ':' + gemId, 'Khảm ngay', 'socket', 'btn primary', dis(c.battle)) + '</div>';
        }
        const upCost = socketCost(gm.tier + 1);
        return '<div class="sys-row done"><div><b>Lỗ #' + (idx + 1) + ' · ' + GEMS[gm.id].name + ' (Cấp ' + gm.tier + '/5)</b><small>' + esc(statLine(Object.fromEntries(Object.entries(GEMS[gm.id].perTier).map(([k, v]) => [k, v * gm.tier])))) + '</small></div>' +
          '<div class="rowbuttons">' +
          action('forge:gemUp:' + g.uid + ':' + idx, gm.tier < 5 ? 'Nâng Cấp ' + (gm.tier + 1) + ' (' + upCost.stones + ' LT)' : 'Tối đa', 'sparkle', 'btn secondary', dis(c.battle || gm.tier >= 5)) +
          action('forge:gemOut:' + g.uid + ':' + idx, 'Tháo', 'x', 'btn subtle', dis(c.battle)) + '</div></div>';
      }).join('') + '</div><div class="rowbuttons spaced">' +
      action('forge:quickSocket:all', 'Khảm Ngọc Nhanh Toàn Bộ Đang Mặc', 'socket', 'btn amber', dis(c.battle)) +
      '</div></section>';
  }

  if (tab === 'fuse') {
    const slot = GEAR[g.base].slot;
    const fInfo = fuseInfo(c, g);
    const pool = c.journey.gear.filter(x => x.uid !== g.uid && cleanGear(c, x) && GEAR[x.base].slot === slot && x.rarity === g.rarity);
    const selectedSacs = (ctx.fuseSac || []).filter(uid => pool.some(x => x.uid === uid)).slice(0, 2);
    ctx.fuseSac = selectedSacs;
    const costTxt = Object.entries(fInfo.cost).map(([k, n]) => GOODS[k].name + ' ' + n + '/' + (c.inventory[k] || 0)).join(' · ');
    return '<section class="panel"><h2>Dung Hợp Nâng Phẩm Chất</h2>' +
      '<p class="muted">Chọn 2 trang bị cùng loại (<b>' + SLOTS[slot] + '</b>) và cùng phẩm chất (<b>' + RARITIES[g.rarity] + '</b>) trong túi để dung hợp nâng trang bị chính lên <b>' + (g.rarity < 9 ? RARITIES[g.rarity + 1] : 'Đạo Phẩm tối đa') + '</b> (giữ cấp + và ★ cao nhất).</p>' +
      '<div class="sys-list spaced"><div class="sys-row"><div><b>Chi phí dung hợp</b><small>' + fInfo.stones + ' LT · ' + esc(costTxt) + '</small></div>' +
      action('forge:fuse:' + g.uid, 'Dung hợp (' + selectedSacs.length + '/2 phôi)', 'fuse', 'btn primary', dis(c.battle || g.rarity >= 9 || selectedSacs.length !== 2)) + '</div></div>' +
      (pool.length ? '<div class="forge-picker spaced">' + pool.map(x => {
        const picked = selectedSacs.includes(x.uid);
        return '<button class="forge-pick quality-item ' + (picked ? 'active' : '') + '" data-act="forgeSac:' + x.uid + '" data-rank="' + x.rarity + '">' +
          renderItemArt(x.base, GEAR[x.base].icon, x.rarity, 34) + '<span><b>' + esc(GEAR[x.base].name) + (x.plus ? ' +' + x.plus : '') + '</b><small>' + (picked ? 'Đã chọn làm phôi' : 'Nhấn để chọn') + '</small></span></button>';
      }).join('') + '</div>' : '<p class="muted spaced">Không có phôi cùng loại ' + SLOTS[slot] + ' · ' + RARITIES[g.rarity] + ' rảnh trong túi.</p>') +
      '<div class="rowbuttons spaced">' + action('forge:quickFuse:5', 'Dung Hợp Nhanh Tất Cả Phôi Rảnh', 'fuse', 'btn amber', dis(c.battle)) + '</div></section>';
  }

  // 6-axis Resonance tab
  const res = resonanceInfo(c);
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('crown', 20) + '<h2>Hệ Thống Cộng Hưởng 6 Trục</h2></span>' +
    pill(res.count + ' / 30 Ô đang mặc', 'shield', 'jade') + '</div>' +
    '<p class="muted">Cộng hưởng tự động tính trên các trang bị đang mặc trên người across 6 trục độc lập.</p>' +
    '<div class="sys-list spaced">' + res.axes.map(ax => {
      const next = ax.nextNeed ? 'Mốc tiếp: ' + ax.nextNeed + ax.unit : 'Đã đạt tối đa tất cả mốc!';
      return '<div class="sys-row ' + (ax.level > 0 ? 'done' : '') + '" style="flex-direction:column;align-items:stretch">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + esc(ax.name) + '</b>' +
        pill('Bậc ' + ax.level + '/' + ax.maxLevel + ' (' + ax.val + ax.unit + ')', 'crown', ax.level ? 'gold' : 'blue') + '</div>' +
        '<small class="muted">' + next + ' · Mốc: ' + ax.milestones.join(' / ') + ax.unit + '</small>' +
        meter(ax.val, ax.milestones.at(-1), ax.level ? 'gold' : 'jade') + '</div>';
    }).join('') + '</div></section>';
}

export function forgeControls({ctx, get, mutate, refresh, notify}) {
  async function handle(command) {
    if (command.startsWith('forgeTab:')) {
      ctx.forgeTab = command.slice(9);
      refresh();
      return true;
    }
    if (command.startsWith('forgePick:')) {
      ctx.forgeGear = command.slice(10);
      ctx.fuseSac = [];
      refresh();
      return true;
    }
    if (command.startsWith('forgeLock:')) {
      ctx.temperLock = command.slice(10);
      refresh();
      return true;
    }
    if (command.startsWith('forgeSac:')) {
      const uid = command.slice(9);
      const list = Array.isArray(ctx.fuseSac) ? [...ctx.fuseSac] : [];
      const i = list.indexOf(uid);
      if (i >= 0) list.splice(i, 1);
      else {
        if (list.length >= 2) list.shift();
        list.push(uid);
      }
      ctx.fuseSac = list;
      refresh();
      return true;
    }
    if (!command.startsWith('forge:')) return false;
    const [, op, uid = '', arg1 = '', arg2 = ''] = command.split(':');
    const msg = await mutate((c, t) => {
      let out = '';
      if (op === 'enh1') {
        const g = findGear(c, uid);
        if (!g) throw Error('Không tìm thấy trang bị.');
        out = enhance(c, uid, g.plus, t) ? 'Cường hóa thành công lên +' + g.plus + '!' : 'Cường hóa thất bại, giữ nguyên +' + g.plus + '.';
      } else if (op === 'enh5' || op === 'enh10') {
        const res = enhanceQuick(c, uid, op === 'enh5' ? 5 : 10, t);
        out = 'Cường hóa nhanh ' + res.attempts + ' lần (+' + res.from + ' → +' + res.to + ').';
      } else if (op === 'ref1') {
        out = refineGear(c, uid, t) ? 'Tinh luyện thành công!' : 'Tinh luyện thất bại, giữ nguyên số sao.';
      } else if (op === 'ref5') {
        const res = refineQuick(c, uid, 5, t);
        out = 'Tinh luyện nhanh ' + res.attempts + ' lần (' + res.from + '★ → ' + res.to + '★).';
      } else if (op === 'temper1') {
        temperGear(c, uid, arg1 || null, t);
        out = 'Đã tẩy luyện thuộc tính mới.';
      } else if (op === 'temperQuick') {
        const res = temperQuick(c, uid, arg1, 5, t);
        out = res.matched ? 'Tẩy nhanh ' + res.runs + ' lần đã ra dòng mong muốn!' : 'Đã tẩy nhanh ' + res.runs + ' lần.';
      } else if (op === 'socket') {
        socketGem(c, uid, Number(arg1), arg2 || 'ruby', 1, t);
        out = 'Khảm ngọc thành công.';
      } else if (op === 'gemUp') {
        const lv = upgradeSocketGem(c, uid, Number(arg1), t);
        out = 'Nâng cấp ngọc lên Cấp ' + lv + '.';
      } else if (op === 'gemOut') {
        unsocketGem(c, uid, Number(arg1), t);
        out = 'Đã tháo ngọc.';
      } else if (op === 'quickSocket') {
        const cnt = quickSocketAll(c, t);
        out = 'Khảm nhanh ' + cnt + ' viên ngọc cho trang bị đang mặc.';
      } else if (op === 'fuse') {
        const sacs = (ctx.fuseSac || []).slice(0, 2);
        const main = fuseGear(c, uid, sacs, t);
        ctx.fuseSac = [];
        out = 'Dung hợp thành công lên ' + RARITIES[main.rarity] + '!';
      } else if (op === 'quickFuse') {
        const cnt = quickFuseAll(c, Number(uid) || 5, t);
        out = 'Dung hợp nhanh thành công ' + cnt + ' lần!';
      } else {
        throw Error('Thao tác Lò Rèn không hợp lệ.');
      }
      trackMission(c, 'forge', 1, t);
      normalizeVitals(c);
      return out;
    });
    refresh();
    if (msg) notify(msg);
    return true;
  }

  function change(input) {
    if (input.dataset.forgeWant) {
      ctx.temperWant = input.value;
      refresh();
      return true;
    }
    if (input.dataset.forgeGem) {
      ctx.gemId = input.value;
      refresh();
      return true;
    }
    return false;
  }

  return {handle, change};
}
