import {
  BEAST_SPECIES, PUPPET_SPECIES, BATTLE_FORMATIONS, NATAL_ARTIFACTS,
  PET_SLOTS, PUPPET_SLOTS, getCompanions, petStats, puppetStats,
  petQiTarget, companionsBonuses, performCompanion,petTrainCost,artifactAwakenCost
} from '../game/companions.js';
import {evaluateSynergies} from '../game/synergy.js';
import {syncCodex} from '../game/codex.js';
import {trackMission} from '../game/missions.js';
import {normalizeVitals} from '../game/stats.js';
import {STAGES, REALMS, ROOTS, formatN, fmt, pct} from '../game/data.js';
import {RARITIES} from '../game/items.js';
import {ico} from './icons.js';
import {renderArt, renderEntityArt, bannerCard} from './art.js';
import {ranked} from './item-label.js';

const esc = s => String(s).replace(/[&<>"']/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]));
const dis = f => f ? 'disabled' : '';
const action = (a, t, ic = '', cl = 'btn secondary', attr = '') => '<button class="' + cl + '" data-act="' + a + '" ' + attr + '>' + (ic ? ico(ic, 16) : '') + t + '</button>';
const pill = (text, icon, color = 'jade') => '<span class="pill ' + color + '">' + (icon ? ico(icon, 14) : '') + text + '</span>';
const meter = (value, max, color = 'jade') => '<div class="meter ' + color + '"><i style="width:' + Math.max(0, Math.min(100, max ? 100 * value / max : 0)) + '%"></i></div>';

function pendingDeployment(c, op, id, active, label) {
  const planned = c.battle?.companionAfterBattle?.[op];
  if (planned === id) return 'Hủy đổi sau trận';
  if (planned === null && active) return 'Hủy thu hồi sau trận';
  return label;
}

export const COMP_TABS = [
  ['pets', 'Linh Thú (44)', 'beast'],
  ['puppets', 'Khôi Lỗi (16)', 'puppet'],
  ['formations', 'Trận Pháp (12)', 'formation'],
  ['artifacts', 'Pháp Bảo Riêng (8)', 'natal'],
  ['synergies', 'Cơ Duyên (12)', 'synergy']
];

export function companionsView(c, ctx = {}) {
  const tab = COMP_TABS.some(t => t[0] === ctx.compTab) ? ctx.compTab : 'pets';
  const comp = getCompanions(c);
  const b = companionsBonuses(c);
  const syns = evaluateSynergies(c);
  const activeSyns = syns.filter(s => s.active).length;
  const nextBattle = c.battle?.companionAfterBattle;
  const queuedNames = [
    ['petDeploy', 'Linh thú', BEAST_SPECIES], ['puppetDeploy', 'Khôi lỗi', PUPPET_SPECIES],
    ['formDeploy', 'Trận pháp', BATTLE_FORMATIONS], ['artDeploy', 'Pháp bảo', NATAL_ARTIFACTS]
  ].filter(([op]) => Object.hasOwn(nextBattle ?? {}, op))
    .map(([op, name, catalog]) => name + ' · ' + (nextBattle[op] === null ? 'Thu hồi' : esc(catalog[nextBattle[op]].name)));

  const tabs = '<div class="sys-tabs" role="tablist" aria-label="Phân mục Đồng hành">' +
    COMP_TABS.map(([id, label, ic]) =>
      '<button class="sys-tab ' + (tab === id ? 'active' : '') + '" data-act="compTab:' + id + '" role="tab" aria-selected="' + (tab === id) + '">' + ico(ic, 15) + '<span>' + label + '</span></button>'
    ).join('') + '</div>';

  const activeChips = [
    comp.activePet && BEAST_SPECIES[comp.activePet] ? pill('Linh Thú: ' + BEAST_SPECIES[comp.activePet].name, 'beast', 'jade') : pill('Chưa xuất chiến Linh Thú', 'beast', 'blue'),
    comp.activePuppet && PUPPET_SPECIES[comp.activePuppet] ? pill('Khôi Lỗi: ' + PUPPET_SPECIES[comp.activePuppet].name, 'puppet', 'purple') : pill(c.stage >= 9 ? 'Chưa xuất chiến Khôi Lỗi' : 'Khôi Lỗi mở tại Trúc Cơ', 'puppet', 'blue'),
    comp.activeFormation && BATTLE_FORMATIONS[comp.activeFormation] ? pill('Trận: ' + BATTLE_FORMATIONS[comp.activeFormation].name, 'formation', 'gold') : null,
    comp.activeArtifact && NATAL_ARTIFACTS[comp.activeArtifact] ? pill('Bản Mệnh: ' + NATAL_ARTIFACTS[comp.activeArtifact].name, 'natal', 'gold') : null,
    pill('Cơ Duyên: ' + activeSyns + '/12', 'synergy', activeSyns ? 'jade' : 'blue')
  ].filter(Boolean).join('');

  const bonusSummary = '<div class="equip-bonuses">' + [
    b.hpFlat ? ['+HP Cộng', '+' + formatN(b.hpFlat)] : null,
    b.atkFlat ? ['+ATK Cộng', '+' + formatN(b.atkFlat)] : null,
    b.defFlat ? ['+DEF Cộng', '+' + formatN(b.defFlat)] : null,
    b.atkMul ? ['+Công %', '+' + fmt(b.atkMul * 100) + '%'] : null,
    b.hpMul ? ['+HP %', '+' + fmt(b.hpMul * 100) + '%'] : null,
    b.rateMul ? ['+Tu luyện', '+' + fmt(b.rateMul * 100) + '%'] : null
  ].filter(Boolean).map(([k, v]) => '<span class="equip-chip"><small>' + k + '</small><b>' + v + '</b></span>').join('') + '</div>';

  const head = '<section class="panel"><div class="panelhead"><span class="leading">' + ico('beast', 20) + '<h2>Hộ Pháp & Đồng Hành Chiến Đấu</h2></span>' +
    '<div class="rowbuttons">' + pill(formatN(c.stones) + ' LT', 'gem', 'gold') + pill('Yêu đan: ' + (c.inventory.beastCore || 0), 'flame', 'purple') + '</div></div>' +
    '<div class="rowbuttons">' + activeChips + '</div>' +
    (queuedNames.length ? '<p role="status">Thay đổi sau trận: ' + queuedNames.join(' · ') + '</p>' : '') +
    '<div class="spaced">' + bonusSummary + '</div>' + tabs + '</section>';

  return head + '<div class="spaced">' + renderCompTab(c, comp, syns, tab) + '</div>';
}

function renderCompTab(c, comp, syns, tab) {
  if (tab === 'pets') {
    const owned = Object.keys(comp.pets || {}).length;
    const list = Object.values(BEAST_SPECIES).sort((a, b) => (!!comp.pets[b.id] - !!comp.pets[a.id]) || (b.exclusive - a.exclusive) || (a.minStage - b.minStage));
    return bannerCard('pet', 'Ngự Thú Viên (44 Linh Thú)', 'Mỗi cảnh giới Phàm Giới có 1 Linh Thú độc quyền. Tối đa xuất chiến 1 Linh Thú đồng hành chiến đấu.', pill('Đã thu phục ' + owned + '/44', 'beast', 'jade')) +
      '<div class="cardgrid spaced">' + list.map(sp => {
        const p = comp.pets?.[sp.id];
        const isActive = comp.activePet === sp.id;
        const ps = p ? petStats(c, sp.id) : sp.base;
        const needStage = c.stage >= sp.minStage;
        if (!p) {
          return '<article class="panel comp-card quality-item" data-rank="' + (sp.exclusive ? 4 : 1) + '">' +
            '<div class="comp-top">' + renderEntityArt('beast', sp.id, sp.icon, sp.exclusive ? 4 : 1, 50, sp.exclusive ? 'ĐQ' : '') +
            '<div><h3>' + ranked(sp.name, sp.exclusive ? 4 : 1) + '</h3>' +
            '<small>' + (sp.exclusive ? '★ Độc quyền ' + REALMS[sp.realm] + ' · ' : '') + ROOTS[sp.element].name + ' · Mở: ' + STAGES[sp.minStage].title + '</small></div></div>' +
            '<p class="muted">' + esc(sp.desc) + '</p>' +
            '<div class="comp-stats"><span>HP ' + formatN(ps.hp) + '</span><span>ATK ' + formatN(ps.atk) + '</span><span>DEF ' + formatN(ps.def) + '</span><span>SPD ' + ps.speed + '</span></div>' +
            '<div class="rowbuttons spaced">' +
            action('comp:petUnlock:' + sp.id, needStage ? 'Thu phục (' + sp.cost + ' LT)' : 'Cần ' + STAGES[sp.minStage].title, 'beast', 'btn primary', dis(!needStage || BigInt(c.stones) < BigInt(sp.cost))) +
            action('codexItem:beasts:' + sp.id, 'Chi tiết', 'info', 'btn subtle') +
            '</div></article>';
        }
        const needLv = Math.min(60, 5 + p.realm * 5);
        const targetQi = petQiTarget(p);
        const trainCost = petTrainCost(c,sp.id);
        const breakStones = 80 * (p.realm + 1), breakCores = 1 + Math.floor(p.realm / 2);
        const rarStones = 90 * (p.rarity + 1), rarCores = 1 + p.rarity;
        return '<article class="panel comp-card quality-item ' + (isActive ? 'chosen' : '') + '" data-rank="' + p.rarity + '">' +
          '<div class="comp-top">' + renderEntityArt('beast', sp.id, sp.icon, p.rarity, 54, isActive ? 'CHIẾN' : '') +
          '<div><h3>' + ranked(sp.name, p.rarity) + '</h3>' +
          '<small>' + RARITIES[p.rarity] + ' · ' + REALMS[p.realm] + ' · Cấp ' + p.level + '/60</small></div></div>' +
          '<div class="comp-stats"><span>HP ' + formatN(ps.hp) + '</span><span>ATK ' + formatN(ps.atk) + '</span><span>DEF ' + formatN(ps.def) + '</span><span>SPD ' + ps.speed + '</span></div>' +
          '<div class="metricrow"><small>Tu vi linh thú</small><small>' + formatN(p.qi) + ' / ' + formatN(targetQi) + '</small></div>' + meter(p.qi, targetQi, 'jade') +
          '<div class="rowbuttons spaced">' +
          action('comp:petDeploy:' + sp.id, pendingDeployment(c, 'petDeploy', sp.id, isActive, isActive ? 'Đang xuất chiến' : 'Xuất chiến'), 'swords', isActive ? 'btn amber' : 'btn primary') +
          action('comp:petTrain:' + sp.id, 'Bồi dưỡng (' + trainCost + ' LT)', 'lotus', 'btn secondary', dis(p.level >= 60 || BigInt(c.stones) < BigInt(trainCost))) +
          action('comp:petBreak:' + sp.id, 'Đột phá (' + breakStones + ' LT, ' + breakCores + ' YĐ)', 'sparkle', 'btn secondary', dis(p.realm >= 10 || p.level < needLv || BigInt(c.stones) < BigInt(breakStones) || (c.inventory.beastCore || 0) < breakCores)) +
          action('comp:petRarity:' + sp.id, 'Nâng phẩm (' + rarStones + ' LT, ' + rarCores + ' YĐ)', 'crown', 'btn secondary', dis(p.rarity >= 9 || BigInt(c.stones) < BigInt(rarStones) || (c.inventory.beastCore || 0) < rarCores)) +
          '</div>' +
          '<details class="fold"><summary>Trang bị thú (6 ô) & Kỹ năng (3)</summary>' +
          '<div class="sys-list">' +
          Object.entries(PET_SLOTS).map(([slotId, slotName]) => {
            const sl = p.gear[slotId]||{lv:0,r:0};
            const stCost = 18 + sl.lv * 12, matCost = 1 + Math.floor(sl.lv / 3);
            return '<div class="sys-row"><div><b>' + slotName + ' +' + sl.lv + '</b><small>' + RARITIES[sl.r] + '</small></div>' +
              action('comp:petGear:' + sp.id + ':' + slotId, c.ownerEquipment?.loadouts?.['pet/'+sp.id]?.[slotId]?'Dùng thú trang vật phẩm':'+1 (' + stCost + ' LT, ' + matCost + ' Đá)', 'hammer', 'btn secondary', dis(c.ownerEquipment?.loadouts?.['pet/'+sp.id]?.[slotId]||sl.lv >= 50 || BigInt(c.stones) < BigInt(stCost) || (c.inventory.mat01 || 0) < matCost)) + '</div>';
          }).join('') +
          sp.skills.map((skName, idx) => {
            const lv = p.skills[idx] || 1, skCost = 35 * lv;
            return '<div class="sys-row"><div><b>Kỹ năng: ' + skName + '</b><small>Cấp ' + lv + '/10</small></div>' +
              action('comp:petSkill:' + sp.id + ':' + idx, 'Nâng (' + skCost + ' LT)', 'swords', 'btn secondary', dis(lv >= 10 || BigInt(c.stones) < BigInt(skCost))) + '</div>';
          }).join('') +
          '</div></details></article>';
      }).join('') + '</div>';
  }

  if (tab === 'puppets') {
    const owned = Object.keys(comp.puppets || {}).length;
    const list = Object.values(PUPPET_SPECIES).sort((a, b) => (!!comp.puppets[b.id] - !!comp.puppets[a.id]) || (a.minStage - b.minStage));
    return bannerCard('puppet', 'Cơ Quan Khôi Lỗi Đường (16 Khôi Lỗi)', 'Mở khóa từ Trúc Cơ trở lên. Sức mạnh vượt trội Linh Thú, hỗ trợ hộ thuẫn & xuyên giáp. Tối đa xuất chiến 1 Khôi Lỗi.', pill('Đã chế tạo ' + owned + '/16', 'puppet', 'purple')) +
      '<div class="cardgrid spaced">' + list.map(sp => {
        const pp = comp.puppets?.[sp.id];
        const isActive = comp.activePuppet === sp.id;
        const ps = pp ? puppetStats(c, sp.id) : sp.base;
        const needStage = c.stage >= sp.minStage;
        const craftMats = 5 + Math.floor(sp.minStage / 2);
        if (!pp) {
          return '<article class="panel comp-card quality-item" data-rank="3">' +
            '<div class="comp-top">' + renderEntityArt('puppet', sp.id, sp.icon, 3, 50) +
            '<div><h3>' + ranked(sp.name, 3) + '</h3>' +
            '<small>' + ROOTS[sp.element].name + ' · Mở: ' + STAGES[sp.minStage].title + '</small></div></div>' +
            '<p class="muted">' + esc(sp.desc) + '</p>' +
            '<div class="comp-stats"><span>HP ' + formatN(ps.hp) + '</span><span>ATK ' + formatN(ps.atk) + '</span><span>DEF ' + formatN(ps.def) + '</span><span>SPD ' + ps.speed + '</span></div>' +
            '<div class="rowbuttons spaced">' +
            action('comp:puppetUnlock:' + sp.id, needStage ? 'Chế tạo (' + sp.cost + ' LT, ' + craftMats + ' Đá)' : 'Cần ' + STAGES[sp.minStage].title, 'puppet', 'btn primary', dis(!needStage || BigInt(c.stones) < BigInt(sp.cost) || (c.inventory.mat01 || 0) < craftMats)) +
            action('codexItem:puppets:' + sp.id, 'Chi tiết', 'info', 'btn subtle') +
            '</div></article>';
        }
        const trStones = Math.round(28 * (1 + pp.level * .25) * (1 + pp.tier * .45)), trMats = 1 + Math.floor(pp.level / 8);
        const tierStones = 140 * (pp.tier + 1), tierMats = 4 + pp.tier * 2;
        const rarStones = 160 * (pp.rarity + 1), rarMat20 = 1 + Math.floor(pp.rarity / 2);
        return '<article class="panel comp-card quality-item ' + (isActive ? 'chosen' : '') + '" data-rank="' + pp.rarity + '">' +
          '<div class="comp-top">' + renderEntityArt('puppet', sp.id, sp.icon, pp.rarity, 54, isActive ? 'CHIẾN' : '') +
          '<div><h3>' + ranked(sp.name, pp.rarity) + '</h3>' +
          '<small>' + RARITIES[pp.rarity] + ' · Tiến giai Bậc ' + pp.tier + '/10 · Cấp ' + pp.level + '/60</small></div></div>' +
          '<div class="comp-stats"><span>HP ' + formatN(ps.hp) + '</span><span>ATK ' + formatN(ps.atk) + '</span><span>DEF ' + formatN(ps.def) + '</span><span>SPD ' + ps.speed + '</span></div>' +
          '<div class="rowbuttons spaced">' +
          action('comp:puppetDeploy:' + sp.id, pendingDeployment(c, 'puppetDeploy', sp.id, isActive, isActive ? 'Đang xuất chiến' : 'Xuất chiến'), 'swords', isActive ? 'btn amber' : 'btn primary') +
          action('comp:puppetTrain:' + sp.id, 'Nâng cấp (' + trStones + ' LT, ' + trMats + ' Đá)', 'hammer', 'btn secondary', dis(pp.level >= 60 || BigInt(c.stones) < BigInt(trStones) || (c.inventory.mat01 || 0) < trMats)) +
          action('comp:puppetTier:' + sp.id, 'Tiến giai (' + tierStones + ' LT, ' + tierMats + ' Đá)', 'sparkle', 'btn secondary', dis(pp.tier >= 10 || BigInt(c.stones) < BigInt(tierStones) || (c.inventory.mat01 || 0) < tierMats)) +
          action('comp:puppetRarity:' + sp.id, 'Nâng phẩm (' + rarStones + ' LT, ' + rarMat20 + ' HT)', 'crown', 'btn secondary', dis(pp.rarity >= 9 || BigInt(c.stones) < BigInt(rarStones) || (c.inventory.mat20 || 0) < rarMat20)) +
          '</div>' +
          '<details class="fold"><summary>6 Linh kiện cơ quan & 3 Lõi kỹ năng</summary><div class="sys-list">' +
          Object.entries(PUPPET_SLOTS).map(([slotId, slotName]) => {
            const sl = pp.parts[slotId]||{lv:0,r:0}, stC = 26 + sl.lv * 16, mtC = 2 + Math.floor(sl.lv / 2);
            return '<div class="sys-row"><div><b>' + slotName + ' +' + sl.lv + '</b><small>' + RARITIES[sl.r] + '</small></div>' +
              action('comp:puppetGear:' + sp.id + ':' + slotId, c.ownerEquipment?.loadouts?.['puppet/'+sp.id]?.[slotId]?'Dùng cấu kiện vật phẩm':'+1 (' + stC + ' LT, ' + mtC + ' Đá)', 'hammer', 'btn secondary', dis(c.ownerEquipment?.loadouts?.['puppet/'+sp.id]?.[slotId]||sl.lv >= 50 || BigInt(c.stones) < BigInt(stC) || (c.inventory.mat01 || 0) < mtC)) + '</div>';
          }).join('') +
          sp.skills.map((skName, idx) => {
            const lv = pp.skills[idx] || 1, skCost = 50 * lv;
            return '<div class="sys-row"><div><b>Lõi: ' + skName + '</b><small>Cấp ' + lv + '/10</small></div>' +
              action('comp:puppetSkill:' + sp.id + ':' + idx, 'Nâng (' + skCost + ' LT)', 'swords', 'btn secondary', dis(lv >= 10 || BigInt(c.stones) < BigInt(skCost))) + '</div>';
          }).join('') +
          '</div></details></article>';
      }).join('') + '</div>';
  }

  if (tab === 'formations') {
    const owned = Object.keys(comp.formations || {}).length;
    return bannerCard('formation', 'Trận Pháp Đại Điện (12 Trận Pháp)', 'Bày trận tăng chỉ số vĩnh viễn và kích hoạt Trận Nhãn mỗi 3 lượt trong chiến đấu.', pill('Đã lĩnh ngộ ' + owned + '/12', 'formation', 'gold')) +
      '<div class="cardgrid spaced">' + Object.values(BATTLE_FORMATIONS).map(fm => {
        const lv = comp.formations?.[fm.id] || 0;
        const isActive = comp.activeFormation === fm.id;
        const upStones = Math.round(fm.cost * (.8 + lv * .45)), upMats = lv;
        return '<article class="panel comp-card quality-item ' + (isActive ? 'chosen' : '') + '" data-rank="' + (lv ? Math.min(9, lv) : 2) + '">' +
          '<div class="comp-top">' + renderArt('formation', lv ? Math.min(9, lv) : 2, 50, lv ? 'Lv' + lv : '') +
          '<div><h3>' + ranked(fm.name, lv ? Math.min(9, lv) : 2) + '</h3>' +
          '<small>' + ROOTS[fm.element].name + ' · Mở: ' + STAGES[fm.minStage].title + (lv ? ' · Cấp ' + lv + '/10' : '') + '</small></div></div>' +
          '<p class="muted">' + esc(fm.desc) + '</p>' +
          '<div class="rowbuttons spaced">' +
          (!lv ? action('comp:formUnlock:' + fm.id, c.stage >= fm.minStage ? 'Lĩnh ngộ (' + fm.cost + ' LT)' : 'Cần ' + STAGES[fm.minStage].title, 'formation', 'btn primary', dis(c.stage < fm.minStage || BigInt(c.stones) < BigInt(fm.cost))) :
            action('comp:formDeploy:' + fm.id, pendingDeployment(c, 'formDeploy', fm.id, isActive, isActive ? 'Đang bày trận' : 'Bày trận'), 'formation', isActive ? 'btn amber' : 'btn primary') +
            action('comp:formUpgrade:' + fm.id, 'Nâng cấp (' + upStones + ' LT, ' + upMats + ' Đá)', 'sparkle', 'btn secondary', dis(lv >= 10 || BigInt(c.stones) < BigInt(upStones) || (c.inventory.mat01 || 0) < upMats))) +
          '</div></article>';
      }).join('') + '</div>';
  }

  if (tab === 'artifacts') {
    const owned = Object.keys(comp.artifacts || {}).length;
    return bannerCard('artifact', 'Lò Bản Mệnh · Pháp Bảo Riêng (8 Chí Bảo)', 'Pháp bảo kết khế ước riêng với tu sĩ, có kỹ năng chủ động trong chiến đấu và ôn dưỡng lên đến Tầng 30 · Thức tỉnh Bậc 5.', pill('Đã tế luyện ' + owned + '/8', 'natal', 'gold')) +
      '<div class="cardgrid spaced">' + Object.values(NATAL_ARTIFACTS).map(art => {
        const st = comp.artifacts?.[art.id];
        const isActive = comp.activeArtifact === art.id;
        if (!st) {
          return '<article class="panel comp-card quality-item" data-rank="4">' +
            '<div class="comp-top">' + renderArt(art.icon, 4, 50) +
            '<div><h3>' + ranked(art.name, 4) + '</h3>' +
            '<small>Kỹ năng: ' + art.skillName + ' · Mở: ' + STAGES[art.minStage].title + '</small></div></div>' +
            '<p class="muted">' + esc(art.desc) + '</p>' +
            '<div class="rowbuttons spaced">' +
            action('comp:artForge:' + art.id, c.stage >= art.minStage ? 'Tế luyện (' + art.cost + ' LT)' : 'Cần ' + STAGES[art.minStage].title, 'natal', 'btn primary', dis(c.stage < art.minStage || BigInt(c.stones) < BigInt(art.cost))) +
            '</div></article>';
        }
        const refStones = 35 + st.level * 18, refMats = 1 + Math.floor(st.level / 3);
        const awkStones = artifactAwakenCost(c,art.id), awkEss = st.awaken;
        return '<article class="panel comp-card quality-item ' + (isActive ? 'chosen' : '') + '" data-rank="' + Math.min(9, 3 + st.awaken) + '">' +
          '<div class="comp-top">' + renderArt(art.icon, Math.min(9, 3 + st.awaken), 54, 'T' + st.level) +
          '<div><h3>' + ranked(art.name, Math.min(9, 3 + st.awaken)) + '</h3>' +
          '<small>Tầng ' + st.level + '/30 · Thức tỉnh Bậc ' + st.awaken + '/5 · Khế ước ' + st.bond + '%</small></div></div>' +
          '<p class="muted">' + esc(art.desc) + ' · Kỹ năng: <b>' + art.skillName + '</b></p>' +
          '<div class="rowbuttons spaced">' +
          action('comp:artDeploy:' + art.id, pendingDeployment(c, 'artDeploy', art.id, isActive, isActive ? 'Đang kích hoạt' : 'Kích hoạt'), 'natal', isActive ? 'btn amber' : 'btn primary') +
          action('comp:artRefine:' + art.id, 'Ôn dưỡng (' + refStones + ' LT, ' + refMats + ' Đá)', 'flame', 'btn secondary', dis(st.level >= 30 || BigInt(c.stones) < BigInt(refStones) || (c.inventory.mat01 || 0) < refMats)) +
          action('comp:artAwaken:' + art.id, 'Thức tỉnh (' + awkStones + ' LT, ' + awkEss + ' TKĐ)', 'crown', 'btn secondary', dis(st.awaken >= 5 || BigInt(c.stones) < BigInt(awkStones) || (c.inventory.essence || 0) < awkEss)) +
          '</div></article>';
      }).join('') + '</div>';
  }

  // Synergies tab
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('synergy', 20) + '<h2>12 Cơ Duyên Phối Hợp Liên Hệ Thống</h2></span>' + pill(syns.filter(s => s.active).length + ' / ' + syns.length + ' đã kích hoạt', 'sparkle', 'gold') + '</div>' +
    '<p class="muted">Kết hợp đúng Linh Căn, Linh Thú, Khôi Lỗi, Trận Pháp, Pháp Bảo Riêng, Trang Bị + Ngọc và Tông Môn để cộng dồn chỉ số và mở kỹ năng hợp kích!</p>' +
    '<div class="sys-list spaced">' + syns.map(s =>
      '<div class="sys-row ' + (s.active ? 'done' : '') + '"><div>' +
      '<b>' + esc(s.name) + '</b> ' + pill(s.systems.join(' × '), 'synergy', s.active ? 'jade' : 'blue') +
      '<small>' + esc(s.desc) + '</small>' +
      '<small>Hiệu quả: <b style="color:var(--jade)">' + esc(s.effect) + '</b>' + (s.combatSkill ? ' · Kỹ năng trận: <b>' + esc(s.combatSkill.name) + '</b>' : '') + '</small>' +
      '</div>' + pill(s.active ? 'Đang kích hoạt' : 'Chưa đủ điều kiện', s.active ? 'check' : 'shield', s.active ? 'jade' : 'red') + '</div>'
    ).join('') + '</div></section>';
}

export function companionsControls({ctx, mutate, refresh, notify}) {
  async function handle(command) {
    if (command.startsWith('compTab:')) {
      ctx.compTab = command.slice(8);
      refresh();
      return true;
    }
    if (command.startsWith('compGo:')) {
      ctx.compTab = command.slice(7);
      return false; // handled by jumpSrc
    }
    if (!command.startsWith('comp:')) return false;
    const parts = command.slice(5).split(':');
    const op = parts[0], arg = parts.slice(1).join(':');
    const msg = await mutate((c, t) => {
      const out = performCompanion(c, op, arg, t);
      syncCodex(c);
      if (['petTrain', 'petBreak', 'petRarity', 'petSkill', 'petGear', 'puppetTrain', 'puppetTier', 'puppetRarity', 'puppetSkill', 'puppetGear', 'formUpgrade', 'artRefine', 'artAwaken'].includes(op)) {
        trackMission(c, 'companion', 1, t);
      }
      normalizeVitals(c);
      return out;
    });
    refresh();
    if (msg) notify(msg);
    return true;
  }
  return {handle};
}
