import {missionReward} from '../game/site-master/mission-rewards.js';
import {
  CODEX_CATS, codexCatalog, codexSummary, codexBonuses,
  claimCodexEntry, claimAllCodexEntries, claimCodexMilestone
} from '../game/codex.js';
import {
  DAILY_MISSIONS, WEEKLY_MISSIONS, DAILY_CHESTS, WEEKLY_CHESTS,
  MAIN_QUESTS, EXTRA_ACHIEVEMENTS, ensureMissions, missionCycleSchedule,
  claimDailyMission, claimWeeklyMission, claimActivityChest,
  claimMainQuest, claimExtraAch
} from '../game/missions.js';
import {GEAR, GOODS, RARITIES} from '../game/items.js';
import {ENEMIES, AREAS} from '../game/world.js';
import {BEAST_SPECIES, PUPPET_SPECIES, BATTLE_FORMATIONS, NATAL_ARTIFACTS} from '../game/companions.js';
import {resolveItemSources} from '../game/sources.js';
import {normalizeVitals} from '../game/stats.js';
import {formatN, fmt, pct} from '../game/data.js';
import {ico} from './icons.js';
import {renderCodexArt, bannerCard} from './art.js';
import {ranked} from './item-label.js';

const esc = s => String(s).replace(/[&<>"']/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]));
const dis = f => f ? 'disabled' : '';
const action = (a, t, ic = '', cl = 'btn secondary', attr = '') => '<button class="' + cl + '" data-act="' + a + '" ' + attr + '>' + (ic ? ico(ic, 16) : '') + t + '</button>';
const pill = (text, icon, color = 'jade') => '<span class="pill ' + color + '">' + (icon ? ico(icon, 14) : '') + text + '</span>';
const meter = (value, max, color = 'jade') => '<div class="meter ' + color + '"><i style="width:' + Math.max(0, Math.min(100, max ? 100 * value / max : 0)) + '%"></i></div>';

export const CODEX_TABS = [
  ['codex', 'Đồ Giám (7 loại)', 'codex'],
  ['daily', 'Nhiệm vụ Ngày & Tuần', 'quest'],
  ['main', 'Chính tuyến & Thành tựu', 'crown']
];

export function codexView(c, ctx = {}) {
  // Discovery and legacy mission adoption are projected on a disposable copy.
  // Navigation must not mutate the writer's save or use wall time to reset it.
  c=structuredClone(c);
  const tab = CODEX_TABS.some(t => t[0] === ctx.codexTab) ? ctx.codexTab : 'codex';
  const sum = codexSummary(c);
  const b = codexBonuses(c);
  const m = ensureMissions(c,c.lastAt);

  const banner = bannerCard('codex', 'Vạn Vật Đồ Giám & Thiên Đạo Nhiệm Vụ',
    'Mở khóa quái vật, trang bị, đan dược, linh thú, khôi lỗi, trận pháp và pháp bảo riêng để nhận linh thạch và thuộc tính vĩnh viễn.',
    pill(sum.totalSeen + ' / ' + sum.totalAll + ' Đồ Giám', 'codex', 'gold') + ' ' +
    pill('Năng động Ngày: ' + m.daily.activity, 'quest', 'jade'));

  const tabs = '<section class="panel spaced"><div class="sys-tabs" role="tablist" aria-label="Đồ Giám & Nhiệm Vụ">' +
    CODEX_TABS.map(([id, label, ic]) =>
      '<button class="sys-tab ' + (tab === id ? 'active' : '') + '" data-act="codexTab:' + id + '" role="tab" aria-selected="' + (tab === id) + '">' + ico(ic, 15) + '<span>' + label + '</span></button>'
    ).join('') + '</div>' +
    '<div class="equip-bonuses spaced">' + [
      b.atkMul ? ['Công kích Đồ Giám', '+' + fmt(b.atkMul * 100) + '%'] : null,
      b.hpMul ? ['Sinh mệnh Đồ Giám', '+' + fmt(b.hpMul * 100) + '%'] : null,
      b.defMul ? ['Phòng ngự Đồ Giám', '+' + fmt(b.defMul * 100) + '%'] : null,
      b.rateMul ? ['Tu luyện Đồ Giám', '+' + fmt(b.rateMul * 100) + '%'] : null,
      b.crit ? ['Bạo kích', '+' + pct(b.crit)] : null,
      b.pierce ? ['Xuyên giáp', '+' + pct(b.pierce)] : null
    ].filter(Boolean).map(([k, v]) => '<span class="equip-chip"><small>' + k + '</small><b>' + v + '</b></span>').join('') + '</div></section>';

  if (tab === 'codex') return banner + tabs + renderCodexTab(c, sum, ctx);
  if (tab === 'daily') return banner + tabs + renderDailyWeeklyTab(c, m);
  return banner + tabs + renderMainExtraTab(c, m);
}

function renderCodexTab(c, sum, ctx) {
  const catId = CODEX_CATS[ctx.codexCat] ? ctx.codexCat : 'enemies';
  const catMeta = sum.cats[catId];
  const dict = codexCatalog(catId);
  const q = (ctx.codexQuery || '').trim().toLowerCase();
  const seenMap = c.codex?.seen?.[catId] || {};
  const claimedMap = c.codex?.claimed?.[catId] || {};

  const catTabs = '<div class="equip-tabs spaced">' + Object.values(CODEX_CATS).map(ct => {
    const info = sum.cats[ct.id];
    return '<button class="equip-tab ' + (catId === ct.id ? 'active' : '') + '" data-act="codexCat:' + ct.id + '">' +
      ico(ct.icon, 14) + ' ' + ct.name + ' (' + info.seen + '/' + info.total + ')' + (info.unclaimed ? ' ★' : '') + '</button>';
  }).join('') + '</div>';

  const milestones = '<div class="rowbuttons spaced">' + catMeta.milestones.map(goal => {
    const done = !!catMeta.milestonesClaimed?.[goal];
    const ready = catMeta.seen >= goal && !done;
    return action('codex:milestone:' + catId + ':' + goal,
      done ? 'Mốc ' + goal + ' ✓' : 'Mốc ' + goal + ' (' + catMeta.seen + '/' + goal + ')',
      done ? 'check' : 'crown', ready ? 'btn amber' : 'btn secondary', dis(!ready));
  }).join('') + '</div>';

  const entries = Object.values(dict).filter(entry => !q || entry.name.toLowerCase().includes(q)).slice(0, 60);

  return '<section class="panel spaced"><div class="panelhead"><h2>' + catMeta.name + '</h2>' +
    '<div class="rowbuttons">' +
    (sum.claimableEntries > 0 ? action('codex:claimAll:all', 'Nhận nhanh tất cả (' + sum.claimableEntries + ')', 'chest', 'btn primary') : '') +
    '</div></div>' + catTabs +
    '<div class="bagtools"><input id="codexsearch" type="search" placeholder="Tìm tên trong danh mục…" value="' + esc(ctx.codexQuery || '') + '"></div>' +
    milestones +
    '<div class="cardgrid spaced">' + entries.map(entry => {
      const seen = !!seenMap[entry.id], claimed = !!claimedMap[entry.id];
      const rank = entry.rarity ?? (entry.exclusive ? 4 : entry.rank === 'boss' || entry.rank === 'hidden' ? 4 : seen ? 1 : 0);
      const sub = catId === 'enemies' ? (AREAS[entry.area]?.name || 'Phàm Giới') :
        catId === 'gear' ? (RARITIES[entry.rarity || 0]) :
        catId === 'goods' ? (entry.desc || '') :
        (entry.desc || '');
      return '<article class="panel codex-card quality-item ' + (seen ? '' : 'dim-card') + '" data-rank="' + rank + '">' +
        '<div class="comp-top">' + renderCodexArt(catId, entry, entry.icon || catMeta.icon, rank, 42, claimed ? '✓' : '') +
        '<div><h3>' + ranked(entry.name, rank) + '</h3><small>' + esc(sub).slice(0, 68) + '</small></div></div>' +
        '<div class="rowbuttons spaced">' +
        action('codexItem:' + catId + ':' + entry.id, 'Xem & Nguồn nhận', 'target', 'btn secondary') +
        (seen && !claimed ? action('codex:claim:' + catId + ':' + entry.id, 'Nhận +' + catMeta.rewardStones + ' LT', 'gem', 'btn primary') :
          pill(claimed ? 'Đã nhận thưởng' : 'Chưa mở khóa', claimed ? 'check' : 'shield', claimed ? 'jade' : 'blue')) +
        '</div></article>';
    }).join('') + '</div></section>';
}

function renderDailyWeeklyTab(c, m) {
  const cycles = missionCycleSchedule(m);
  const cycleNotice = scope => {
    const cycle = cycles[scope];
    if (!cycle.current) return '<p class="hint" data-mission-cycle="' + scope + '">Chưa đến kỳ nhiệm vụ đã lưu · UTC+7.</p>';
    const seconds = Math.ceil(cycle.remainingMs / 1000), days = Math.floor(seconds / 86400);
    const part = n => String(n).padStart(2, '0');
    const time = part(Math.floor(seconds / 3600) % 24) + ':' + part(Math.floor(seconds / 60) % 60) + ':' + part(seconds % 60);
    return '<p class="hint" data-mission-cycle="' + scope + '">Làm mới sau ' + (days ? days + ' ngày ' : '') + time + ' · UTC+7.</p>';
  };
  const renderChestRow = (scope, list, bucket) =>
    '<div class="rowbuttons spaced">' + list.map(box => {
      const done = !!bucket.chests[box.need];
      const ready = cycles[scope].current && bucket.activity >= box.need && !done;
      return action('mission:chest:' + scope + ':' + box.need,
        box.name + ' (' + box.need + 'đ)' + (done ? ' ✓' : ''),
        'chest', ready ? 'btn amber' : 'btn secondary', dis(!ready));
    }).join('') + '</div>';

  return '<div class="twogrid spaced">' +
    '<section class="panel"><div class="panelhead"><span class="leading">' + ico('quest', 19) + '<h2>Nhiệm Vụ Ngày</h2></span>' +
    pill('Năng động: ' + m.daily.activity + ' / 100', 'flame', 'gold') + '</div>' +
    cycleNotice('daily') + meter(m.daily.activity, 100, 'gold') + renderChestRow('daily', DAILY_CHESTS, m.daily) +
    '<div class="sys-list spaced">' + DAILY_MISSIONS.map(sp => {
      const cur = m.daily.progress[sp.event] || 0;
      const claimed = !!m.daily.claimed[sp.id];
      const ready = cycles.daily.current && cur >= sp.goal && !claimed;
      return '<div class="sys-row ' + (claimed ? 'done' : '') + '"><div><b>' + esc(sp.name) + '</b><small>' + esc(sp.desc) + ' (' + Math.min(cur, sp.goal) + '/' + sp.goal + ' · +' + missionReward(c,sp.stones) + ' LT, +' + sp.act + 'đ)</small></div>' +
        '<div class="rowbuttons">' +
        (!claimed && cur < sp.goal ? '<button class="btn subtle" data-nav="' + sp.nav + '">Đi làm ' + ico('right', 13) + '</button>' : '') +
        action('mission:daily:' + sp.id, claimed ? 'Đã nhận' : ready ? 'Nhận thưởng' : 'Chưa xong', claimed ? 'check' : 'gem', ready ? 'btn primary' : 'btn secondary', dis(!ready)) +
        '</div></div>';
    }).join('') + '</div></section>' +

    '<section class="panel"><div class="panelhead"><span class="leading">' + ico('crown', 19) + '<h2>Nhiệm Vụ Tuần</h2></span>' +
    pill('Năng động: ' + m.weekly.activity + ' / 120', 'star', 'purple') + '</div>' +
    cycleNotice('weekly') + meter(m.weekly.activity, 120, 'purple') + renderChestRow('weekly', WEEKLY_CHESTS, m.weekly) +
    '<div class="sys-list spaced">' + WEEKLY_MISSIONS.map(sp => {
      const cur = m.weekly.progress[sp.event] || 0;
      const claimed = !!m.weekly.claimed[sp.id];
      const ready = cycles.weekly.current && cur >= sp.goal && !claimed;
      return '<div class="sys-row ' + (claimed ? 'done' : '') + '"><div><b>' + esc(sp.name) + '</b><small>' + esc(sp.desc) + ' (' + Math.min(cur, sp.goal) + '/' + sp.goal + ' · +' + missionReward(c,sp.stones) + ' LT)</small></div>' +
        '<div class="rowbuttons">' +
        (!claimed && cur < sp.goal ? '<button class="btn subtle" data-nav="' + sp.nav + '">Đi làm ' + ico('right', 13) + '</button>' : '') +
        action('mission:weekly:' + sp.id, claimed ? 'Đã nhận' : ready ? 'Nhận thưởng' : 'Chưa xong', claimed ? 'check' : 'gem', ready ? 'btn primary' : 'btn secondary', dis(!ready)) +
        '</div></div>';
    }).join('') + '</div></section></div>';
}

function renderMainExtraTab(c, m) {
  return '<div class="twogrid spaced">' +
    '<section class="panel"><h2>Nhiệm Vụ Chính Tuyến</h2><div class="sys-list">' + MAIN_QUESTS.map(q => {
      const done = !!m.main.claimed[q.id];
      const ok = !done && q.check(c);
      return '<div class="sys-row ' + (done ? 'done' : '') + '"><div><b>' + esc(q.name) + '</b><small>' + esc(q.desc) + ' · Thưởng ' + missionReward(c,q.stones) + ' LT & ' + q.mat01 + ' Đá</small></div>' +
        '<div class="rowbuttons">' +
        (!done && !ok ? '<button class="btn subtle" data-nav="' + q.nav + '">Đi tới ' + ico('right', 13) + '</button>' : '') +
        action('mission:main:' + q.id, done ? 'Đã hoàn thành' : ok ? 'Nhận thưởng' : 'Chưa đạt', done ? 'check' : 'gem', ok ? 'btn primary' : 'btn secondary', dis(!ok)) +
        '</div></div>';
    }).join('') + '</div></section>' +

    '<section class="panel"><h2>Thành Tựu Mở Rộng (Đỉnh Cao Phàm Giới)</h2><div class="sys-list">' + EXTRA_ACHIEVEMENTS.map(a => {
      const done = !!m.extra.claimed[a.id];
      const cur = Math.min(a.goal, a.val(c));
      const ok = !done && cur >= a.goal;
      return '<div class="sys-row ' + (done ? 'done' : '') + '"><div><b>' + esc(a.name) + '</b><small>' + esc(a.desc) + ' (' + formatN(cur) + '/' + formatN(a.goal) + ' · +' + a.reward + ' LT)</small></div>' +
        action('mission:extra:' + a.id, done ? 'Đã nhận' : ok ? 'Nhận +' + a.reward + ' LT' : 'Chưa đạt', done ? 'check' : 'crown', ok ? 'btn amber' : 'btn secondary', dis(!ok)) +
        '</div>';
    }).join('') + '</div></section></div>';
}

export function codexItemDialog(c, cat, id) {
  const dict = codexCatalog(cat);
  const entry = dict[id];
  if (!entry) throw Error('Mục Đồ Giám không tồn tại.');
  const seen = !!c.codex?.seen?.[cat]?.[id];
  const claimed = !!c.codex?.claimed?.[cat]?.[id];
  const catMeta = CODEX_CATS[cat];
  const rank = entry.rarity ?? (entry.exclusive ? 4 : 1);

  let infoHtml = '<p class="muted">' + esc(entry.desc || 'Bí lục ghi chép tại Phàm Giới.') + '</p>';
  if (cat === 'enemies') {
    const area = AREAS[entry.area];
    const dropLinks = (entry.loot || []).map(row => {
      const nm = GOODS[row.id] ? ranked(GOODS[row.id].name, GOODS[row.id].rarity) : ({gear: 'Trang bị', relic: 'Pháp bảo', qi: 'Tu vi', stones: 'Linh thạch'}[row.id] || row.id);
      return GOODS[row.id] ? '<button class="textlink" data-act="item:' + row.id + '">' + nm + ' (' + pct(row.chance) + ')</button>' : '<span>' + nm + ' (' + pct(row.chance) + ')</span>';
    }).join(' · ');
    infoHtml += '<dl class="details"><div><dt>Khu vực</dt><dd>' + esc(area?.name || 'Phàm Giới') + '</dd></div><div><dt>Sinh lực / Công</dt><dd>' + formatN(entry.hp) + ' / ' + formatN(entry.atk) + '</dd></div><div><dt>Chiến lợi phẩm</dt><dd>' + dropLinks + '</dd></div></dl>' +
      (area ? '<div class="rowbuttons spaced">' + action('jumpSrc:goEnemy:' + area.id + ':' + entry.id, 'Đến khiêu chiến ngay', 'swords', 'btn primary') + '</div>' : '');
  } else {
    const srcs = resolveItemSources(c, id);
    infoHtml += '<h3 class="spaced">Nguồn gốc & Nơi tìm kiếm</h3>' +
      (srcs.length ? '<div class="sys-list">' + srcs.map(s =>
        '<div class="sys-row ' + (s.unlocked ? 'done' : '') + '"><div><b>' + esc(s.label) + '</b><small>' + esc(s.detail) + '</small></div>' +
        action('jumpSrc:' + s.jump, s.btn, 'target', s.unlocked ? 'btn primary' : 'btn secondary', dis(!s.unlocked)) + '</div>'
      ).join('') + '</div>' : '<p class="muted">Không tìm thấy nguồn rơi trực tiếp.</p>');
  }

  return '<div class="dialoghead"><div style="display:flex;align-items:center;gap:12px">' + renderCodexArt(cat, entry, entry.icon || catMeta.icon, rank, 48) +
    '<div><h2>' + ranked(entry.name, rank) + '</h2><p>' + catMeta.name + ' · ' + (seen ? (claimed ? 'Đã nhận thưởng Đồ Giám' : 'Đã mở khóa') : 'Chưa gặp / sở hữu') + '</p></div></div>' +
    '<button data-act="close" class="roundbtn" aria-label="Đóng">' + ico('x', 18) + '</button></div>' +
    infoHtml +
    (seen && !claimed ? '<div class="dialogactions">' + action('codex:claim:' + cat + ':' + id, 'Nhận thưởng Đồ Giám (+' + catMeta.rewardStones + ' LT)', 'gem', 'btn primary') + '</div>' : '');
}

export function codexControls({ctx, get, show, close, mutate, refresh, notify}) {
  async function handle(command) {
    if (command.startsWith('codexTab:')) {
      ctx.codexTab = command.slice(9);
      refresh();
      return true;
    }
    if (command.startsWith('codexCat:')) {
      ctx.codexCat = command.slice(9);
      refresh();
      return true;
    }
    if (command.startsWith('codexItem:')) {
      const [, cat, id] = command.split(':');
      show(codexItemDialog(get(), cat, id), 'codexItem');
      return true;
    }
    if (command.startsWith('codex:')) {
      const [, op, cat = 'all', arg = ''] = command.split(':');
      const msg = await mutate((c, t) => {
        let out = '';
        if (op === 'claim') {
          const st = claimCodexEntry(c, cat, arg, t);
          out = 'Nhận thưởng Đồ Giám +' + st + ' linh thạch.';
        } else if (op === 'claimAll') {
          const res = claimAllCodexEntries(c, cat, t);
          out = 'Nhận nhanh ' + res.count + ' mục Đồ Giám (+' + res.stones + ' LT).';
        } else if (op === 'milestone') {
          out = claimCodexMilestone(c, cat, Number(arg), t);
        }
        normalizeVitals(c);
        return out;
      });
      if (op === 'claim' && document.querySelector('dialog[open]')) close();
      refresh();
      if (msg) notify(msg);
      return true;
    }
    if (command.startsWith('mission:')) {
      const [, scope, arg1 = '', arg2 = ''] = command.split(':');
      const msg = await mutate((c, t) => {
        let out = '';
        if (scope === 'daily') out = claimDailyMission(c, arg1, t);
        else if (scope === 'weekly') out = claimWeeklyMission(c, arg1, t);
        else if (scope === 'chest') out = claimActivityChest(c, arg1, Number(arg2), t);
        else if (scope === 'main') out = claimMainQuest(c, arg1, t);
        else if (scope === 'extra') out = claimExtraAch(c, arg1, t);
        normalizeVitals(c);
        return out;
      });
      refresh();
      if (msg) notify(msg);
      return true;
    }
    return false;
  }

  function input(el) {
    if (el.id === 'codexsearch') {
      ctx.codexQuery = el.value;
      refresh();
      return true;
    }
    return false;
  }

  return {handle, input};
}
