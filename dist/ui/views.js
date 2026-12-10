import {masterHeader,masterPanel} from './master-views.js';
import {cultivationPillFrame} from '../game/master/pills.js';
import {ranked,itemText} from './item-label.js';
import {autoDefaults,breakthroughGuide} from '../game/breakthrough-rules.js';
import {levelTitle, REALM_PHASES} from '../game/realm-level.js';
import {tradeView,tradeDashboard,achievementTrades} from './trade-views.js';
import {daoView,daoHeader,daoAwards,statSources,advancedForm} from './dao-views.js';
import {systemsView,systemsSummaryCard} from './systems-views.js';
import {companionsView} from './companions-views.js';
import {forgeView} from './forge-views.js';
import {codexView} from './codex-views.js';
import {worldView,shopView,combatView,bagView,equipmentView,achievementView,summary,changesView} from './adventure-views.js';
import {ico, brand} from './icons.js';
import {VERSION, REALMS, PHASES, STAGES, ROOTS, QUALITIES, ORIGINS, TALENTS, BODIES, AVATARS, GENDERS, DIFFICULTIES, CUSTOM, ITEMS, MONSTERS, LOGS, ACTIVITIES, RULES, difficulty, formatN, qiN, fmt, pct} from '../game/data.js';
import {stats, advanceInfo, foeStats} from '../game/engine.js';
export const esc = s => String(s).replace(/[&<>"']/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]));
export const navs = {
  overview: ['Tổng quan', 'grid'],
  character: ['Nhân vật', 'user'],
  dao:['Tu đạo','pagoda'],
  systems:['Tiên Đạo Các','sparkle'],
  companions:['Linh Thú & Trận','beast'],
  cultivate: ['Tu luyện', 'lotus'],
  combat: ['Chiến đấu', 'swords'],
  bag: ['Túi đồ', 'bag'], professions:['Bách Nghệ','layers'],market:['Thương hội','gem'],
  world:['Sơn Hà','compass'], equipment:['Trang bị','shield'], forge:['Lò Rèn Thần Khí','hammer'], shop:['Thương nhân','gem'], codex:['Đồ Giám & NV','codex'], achievements:['Thành tựu','star'],
  realms: ['Cảnh giới', 'mountain'],
  log: ['Nhật ký', 'scroll'],
  settings: ['Cài đặt', 'settings']
};
const desc = {
  overview: 'Toàn cảnh hành trình tu tiên của đạo hữu.',
  character: 'Thân thế, căn cơ và sức mạnh của đạo hữu.',
  dao:'Công pháp và truyền thừa của mười trường phái Phàm Giới.',
  systems:'Mười đại hệ thống Tiên Đạo: Tháp, Tông Môn, Bí Cảnh, Cộng Hưởng 30 Ô, Độ Kiếp, Động Phủ, Chiến Linh, Tẩy Tủy, Danh Hiệu và Luân Hồi Ấn.',
  companions:'Thu phục 44 Linh Thú, chế tạo 16 Khôi Lỗi, bày 12 Trận Pháp, tế luyện 8 Pháp Bảo Riêng và kích hoạt 12 Cơ Duyên Phối Hợp.',
  cultivate: 'Tĩnh tâm hấp thu linh khí tại Thanh Vân Sơn.',
  combat: 'Chọn đối thủ để bắt đầu một trận chiến tự động.',
  professions:'Thu thập, rèn nghề và quản lý sản xuất.',market:'Mua bán, giao đơn và đấu giá với thương nhân Phàm Giới.',
  bag: 'Linh thạch và những vật phẩm đã thu thập.',
  world:'Chọn điểm đến và khám phá các khu vực của Phàm Giới.',equipment:'Quản lý 30 ô loại trang bị khác nhau và pháp bảo của đạo hữu.',forge:'Cường hóa +50, Tinh luyện 25★, Tẩy luyện, Khảm ngọc, Dung hợp nâng phẩm và Cộng hưởng 6 trục.',shop:'Mua đan dược, trang bị và nguyên liệu bằng linh thạch.',codex:'Đồ Giám vạn vật 7 danh mục, Nhiệm vụ Ngày/Tuần/Chính tuyến và Thành tựu mở rộng.',achievements:'Ghi lại chiến công và nhận thưởng một lần cho mỗi dấu mốc.',
  realms: 'Mười một đại cảnh giới trên con đường tu tiên.',
  log: 'Theo dõi từng dấu mốc trên hành trình tu đạo.',
  settings: 'Điều chỉnh trải nghiệm và quản lý bản lưu.'
};
const action = (a, t, ic = '', cl = 'btn secondary', attr = '') => '<button class="' + cl + '" data-act="' + a + '" ' + attr + '>' + (ic?ico(ic, 17): '') + t + '</button>';
export {action};
const link = (id, t) => '<button class="textlink" data-nav="' + id + '">' + t + ico('right', 13) + '</button>';
export const pill = (text, icon, color = 'jade') => '<span class="pill ' + color + '">' + (icon?ico(icon, 14): '') + text + '</span>';
export const meter = (value, max, color = 'jade') => '<div class="meter ' + color + '" role="meter" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(100 * value / max) + '"><i style="width:' + Math.max(0, Math.min(100, 100 * value / max)) + '%"></i></div>';
const pageHead = (page, c) => '<header class="pagehead"><div><h1>' + navs[page][0] + '</h1><p>' + desc[page] + '</p></div>' + (page === 'overview'?'<span class="worldpill">' + ico('compass', 15) + 'Phàm Giới</span>': '') + '</header>';
export function sidebar(page, c) {
  const group = (title, ids) => '<div class="navgroup"><div class="grouplabel">' + title + '</div>' + ids.map(id => '<button class="navitem ' + (page === id?'active': '') + '" data-nav="' + id + '" ' + (page === id?'aria-current="page"': '') + '>' + ico(navs[id][1], 19) + navs[id][0] + '</button>').join('') + '</div>';
  return '<aside class="sidebar"><button class="brand" data-nav="overview" aria-label="Tu Tiên Phi Thăng, tổng quan">' + brand() + '<span>Tu Tiên Phi Thăng<small>NGHỊCH THIÊN TU ĐẠO</small></span></button><nav>' + group('ĐẠO QUÁN', ['overview', 'character', 'cultivate', 'dao', 'systems', 'companions', 'combat','world']) + group('HÀNH TRANG', ['professions','market','bag','equipment','forge','shop','codex','realms','achievements']) + group('HỆ THỐNG', ['log','settings']) + '</nav><div class="sidefoot"><div class="version"><i></i>V' + VERSION + '<span>Thiên Tài Địa Bảo</span></div><button class="profile" data-act="slots"><span class="avatar mini ' + (c?AVATARS[c.avatar].color: 'jade') + '">' + ico(c?AVATARS[c.avatar].icon: 'user', 21) + '</span><span><strong>' + esc(c?.name || 'Khách vãng lai') + '</strong><small>' + (c?STAGES[c.stage].name: 'Chưa có nhân vật') + '</small></span>' + ico('down', 14) + '</button></div></aside>'
}
export function topbar(page, c, light) {
  return '<div class="topbar"><div class="crumb"><span class="mobilebrand">' + brand() + '</span>' + ico('pagoda', 18) + '<span>Đạo quán</span><span class="slash">/</span><b>' + navs[page][0] + '</b></div><div class="toolrow"><span class="localstatus"><i></i>Chơi đơn</span><span class="tooldivider"></span><button class="roundbtn" data-act="theme" aria-label="Đổi giao diện ' + (light?'tối': 'sáng') + '" title="Đổi giao diện">' + ico(light?'moon': 'sun', 18) + '</button><button class="roundbtn" data-nav="settings" aria-label="Cài đặt" title="Cài đặt">' + ico('settings', 18) + '</button></div></div>'
}
export function mobileNav(page) {
  return '<nav class="mobile-nav" aria-label="Điều hướng di động">' + ['cultivate','combat','world','professions','more'].map(id => '<button class="' + (page === id || id === 'more' && !['cultivate','combat','world','professions'].includes(page)?'active': '') + '" ' + (id === 'more'?'data-act="more"': 'data-nav="' + id + '"') + '>' + ico(navs[id]?.[1] || 'menu', 20) + '<span>' + (navs[id]?.[0] || 'Menu') + '</span></button>').join('') + '</nav>'
}
const secHead = (t, id, caption) => '<div class="sectionhead"><h2>' + t + '</h2>' + (id?link(id, caption): '') + '</div>';
function hero(c) {
  return '<section class="hero"><div class="heroshade"></div><div class="herobody"><span class="eyebrow"><i></i> CHƯƠNG III <b>◆</b> NGHỊCH THIÊN TU ĐẠO</span><h2>' + (c?'Đạo hữu ' + esc(c.name): 'Tu Tiên Phi Thăng') + '</h2><p>' + (c?levelTitle(c) + ' · ' + ROOTS[c.root].name + ' linh căn': 'Vạn pháp đồng nguyên – Dĩ thân chứng đạo.') + '</p>' + (c?action('open-field', 'Vào bãi săn', 'swords', 'btn primary'): action('create', 'Bắt đầu hành trình', 'sword', 'btn primary')) + ' '+action('changes','Nhật ký cập nhật','scroll','btn glass')+'</div><span class="herolocation">' + ico('pin', 13) + 'Thanh Vân Thôn</span></section>'
}
function activities() {
  return '<section class="block">' + secHead('Hoạt động') + '<div class="activitygrid">' + ACTIVITIES.map(a => '<button data-nav="' + a.id + '" class="activity ' + a.color + '"><img src="./assets/' + a.art + '.webp" alt=""><div class="activitytext"><h3>' + a.name + '</h3><p>' + a.desc + '</p></div><span class="acorner">' + ico('right', 13) + '</span></button>').join('') + '</div></section>'
}
function pathPanel(c) {
  const idx = STAGES[c?.stage || 0].realm;
  const start = Math.max(0, Math.min(REALMS.length - 4, idx - 1));
  const icons = ['user', 'mountain', 'lotus', 'pagoda', 'gem', 'sparkle'];
  return '<section class="panel pathpanel"><div class="panelhead"><span class="leading">' + ico('mountain', 20) + '<h2>Lộ trình cảnh giới</h2></span>' + link('realms', 'Xem tất cả') + '</div><div class="realmtrack">' + REALMS.slice(start, start + 4).map((n, j) => {
    const k = start + j;
    return '<div class="node ' + (k === idx?'current': k < idx?'done': '') + '"><div class="nodeicon">' + ico(icons[k % icons.length], 20) + '</div><b>' + n + '</b><small>' + (k < idx?'Đã đạt': k === idx?(c?'Hiện tại': 'Khởi điểm'): 'Chưa đạt') + '</small></div>'
  }).join('') + '</div><div class="panelnote">' + ico('layers', 15) + 'Phàm Giới <span>·</span> 11 đại cảnh giới</div></section>'
}
export function timeStr(ms) {
  return new Date(ms).toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit', hour12: false})
}
export function duration(ms) {
  let n = Math.floor(ms / 1000);
  return n >= 3600?Math.floor(n / 3600) + ' giờ ' + Math.floor(n % 3600 / 60) + ' phút': n >= 60?Math.floor(n / 60) + ' phút ' + (n % 60) + ' giây': n + ' giây'
}
function logRows(arr, full = false) {
  const color = {system: 'blue', combat: 'gold', cultivation: 'jade', bag: 'purple', breakthrough: 'gold', boss: 'gold', item: 'purple', gear: 'blue', enhance: 'gold', trade: 'jade', offline: 'blue'};
  return arr.map(l => '<div class="logrow"><i class="eventdot ' + (color[l.type] || 'blue') + '"></i><div><small>' + (LOGS[l.type] || 'Hoạt động') + '</small><p>' + itemText(l.text) + '</p></div><time>' + (full?new Date(l.at).toLocaleDateString('vi-VN') + ' ': '') + timeStr(l.at) + '</time></div>').join('') || '<p class="muted empty">Chưa có hoạt động thuộc mục này.</p>'
}
function recent(c, ctx) {
  const arr = c?c.logs: ctx.sessionLogs;
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('scroll', 19) + '<h2>Nhật ký gần đây</h2></span>' + link('log', 'Xem tất cả') + '</div>' + logRows(arr.slice(0, 2)) + '</section>'
}
export const smallStat = (t, v, ic, color = 'jade') => '<div class="stat"><span class="statlabel">' + ico(ic, 16) + ' ' + t + '</span><strong class="' + color + '">' + v + '</strong></div>';
function overview(c, ctx) {
  const quickHub = c ? '<section class="panel spaced"><div class="panelhead"><span class="leading">' + ico('crown') + '<h2>Tính năng mở rộng Phàm Giới</h2></span></div><div class="rowbuttons"><button class="btn secondary" data-nav="companions">' + ico('beast', 16) + 'Linh Thú · Khôi Lỗi · Trận Pháp</button><button class="btn secondary" data-nav="forge">' + ico('hammer', 16) + 'Lò Rèn (+50 / 25★ / Khảm ngọc)</button><button class="btn secondary" data-nav="codex">' + ico('codex', 16) + 'Đồ Giám & Nhiệm vụ</button></div></section>' : '';
  return hero(c) + (c?'<div class="statgrid brief">' + smallStat('Cảnh giới', STAGES[c.stage].name, 'mountain') + smallStat('Tu vi', qiN(c.qi), 'lotus') + smallStat('Linh thạch', formatN(c.stones), 'gem', 'gold') + smallStat('Trận thắng', formatN(c.wins), 'swords', 'purple') + '</div>': '') + activities() + quickHub + (c?systemsSummaryCard(c)+tradeDashboard(c)+daoHeader(c)+summary(c):'') + '<div class="lowergrid">' + pathPanel(c) + recent(c, ctx) + '</div>'
}
function guest(t, text, icon) {
  return '<div class="panel guest"><span class="bigicon jade">' + ico(icon, 32) + '</span><h2>' + t + '</h2><p>' + text + '</p>' + action('create', 'Khởi tạo nhân vật', 'plus', 'btn primary') + ' ' + action('slots', 'Chọn nhân vật', 'user') + '</div>'
}
function character(c) {
  if (!c)return guest('Chọn đạo hữu của bạn', 'Tạo nhân vật để lựa chọn xuất thân, linh căn và thiên phú.', 'user');
  const s = stats(c);
  return '<section class="panel"><div class="profilehead"><span class="avatar large ' + AVATARS[c.avatar].color + '">' + ico(AVATARS[c.avatar].icon, 36) + '</span><div><h2>' + esc(c.name) + '</h2><p>' + levelTitle(c) + ' · ' + ORIGINS[c.origin].name + '</p></div>' + action('slots', 'Đổi nhân vật', 'user') + '</div><div class="statgrid">' + [
    ['Sinh mệnh', c.hp + ' / ' + s.hp, 'heart', 'red'],
    ['Linh lực', c.journey.mp+' / '+s.mana, 'drop', 'blue'],
    ['Công kích', s.atk, 'swords', 'gold'],
    ['Phòng ngự', s.def, 'shield', 'jade'],
    ['Tốc độ', s.speed, 'compass', 'jade'],
    ['Bạo kích', pct(s.crit), 'sword', 'red']
  ].map(a => smallStat(...a)).join('') + '</div><details class="spaced"><summary>Chỉ số và thông tin bổ sung</summary><div class="statgrid">' + [
    ['Thể lực', s.stamina, 'flame', 'gold'],
    ['Thần thức', s.spirit, 'sparkle', 'purple'],
    ['Tuổi / thọ nguyên', s.age + ' / ' + s.life, 'clock', 'gold'],
    ['Tu vi', qiN(c.qi), 'lotus', 'jade'],
    ['Tốc độ tu luyện', fmt(s.rate) + '/s', 'leaf', 'jade'],
    ['Chính xác',pct(s.accuracy),'compass','jade'],['Né tránh',pct(s.dodge),'leaf','blue'],['Sát thương bạo kích',pct(s.critDamage),'swords','gold'],['Xuyên giáp',pct(s.pierce),'sword','gold'],['Kháng sát thương',pct(s.resist),'shield','jade'],['Hút máu',pct(s.leech),'heart','red'],['Hồi phục',fmt(s.regen)+'/s','leaf','jade'],['Kháng hiệu ứng',pct(s.statusResist),'shield','purple'],['Sát thương nguyên tố',pct(s.elemental),'flame','red'],['Giới tính', esc(c.gender), 'user', 'blue']
  ].map(a => smallStat(...a)).join('') + '</div></details></section><section class="panel spaced"><h2>Căn cơ tiên đạo</h2>' + details([
    ['Linh căn', ROOTS[c.root].name + ' · ' + QUALITIES[c.quality].name + ' · ' + ROOTS[c.root].desc],
    ['Thiên phú', TALENTS[c.talent].name + ' · ' + TALENTS[c.talent].desc],
    ['Thể chất', BODIES[c.body].name + ' · ' + BODIES[c.body].desc],
    ['Hạt giống thế giới', esc(c.seed)],
    ['Thời gian trong giới', 'Ngày ' + formatN(Math.floor(c.worldMs / RULES.dayMs) + 1)]
  ]) + '</section>'
}
export function details(rows) {
  return '<dl class="details">' + rows.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>'
}
function cultivation(c) {
  if (!c)return guest('Bắt đầu tu luyện', 'Chọn linh căn và thiên phú để bắt đầu tích lũy tu vi theo thời gian thực.', 'lotus');
  const a = advanceInfo(c), s = stats(c), pillFrame=cultivationPillFrame(c);
  const curQi = BigInt(c.qi), overflow = curQi > a.need ? curQi - a.need : 0n;
  const pctMeter = a.need > 0n ? (curQi >= a.need ? 100 : Number(curQi * 10000n / a.need) / 100) : 100;
  return '<div class="twogrid"><section class="panel focuspanel jade"><span class="eyebrow">THANH VÂN SƠN</span><img class="focusart" src="./assets/crystal.webp" alt=""><h2>Tĩnh tọa</h2><p>' + (c.training?'Tự luyện liên tục theo thời gian thực xuyên suốt khi chiến đấu, săn quái, bế quan, sản xuất và ngoại tuyến. Tu vi vượt mức được cộng dồn.': 'Tĩnh tâm để hấp thu linh khí thiên địa.') + '</p>' + pill((c.training?'Đang tu luyện': 'Đang nghỉ'), 'lotus') + '<div class="metricrow"><span>Tu vi</span><b>' + qiN(c.qi) + ' / ' + qiN(a.need) + (overflow > 0n ? ' (dư +' + qiN(overflow) + ')' : '') + '</b></div>' + meter(pctMeter, 100) + '<div class="metricrow"><span>Tốc độ</span><b>+' + fmt(s.rate*(1+pillFrame.rateBps/10000)) + ' tu vi/giây</b></div><div class="metricrow"><span>Bạo kích tu vi</span><b>'+fmt(pillFrame.critChanceBps/100)+'% mỗi giây · ×'+fmt(pillFrame.critMultBps/10000)+'</b></div>' + action('train', c.training?'Tạm dừng': 'Bắt đầu tu luyện', c.training?'pause': 'play', 'btn primary wide') + '</section><section class="panel"><div class="panelhead"><span class="leading">' + ico('mountain') + '<h2>Đột phá</h2></span></div><h3>' + levelTitle(c) + '</h3>' + details([
    ['Cảnh giới tiếp theo', a.final?'Đã đạt đỉnh Phàm Giới': levelTitle(a.next)],
    ['Tỷ lệ thành công', a.final?'—': fmt(a.chance) + '%'],
    ...(!a.minor && !a.final && c.stage ? [['Cơ sở / bồi dưỡng / đan', [a.components.base,a.components.build,a.components.pill].map(fmt).join(' / ')],['Độ khó / phạt / bảo hiểm',[a.components.difficulty,-a.components.penalty,a.components.pity].map(fmt).join(' / ')]] : []),
    ...(a.id && !a.final ? [['Đan cần dùng',a.name + (a.grade ? ' · có thể dùng' : ' · còn thiếu hoặc đã khóa')]] : []),
    ['Linh thạch cần dùng', a.final?'—': formatN(a.cost) + ' / hiện có ' + formatN(c.stones)],
    ...(c.dao.foundationMode==='perfect'?[['Chuẩn bị',a.prepared?'Đã ngộ đạo ở cảnh giới này':'Cần hoàn tất một phiên ngộ đạo']]:[]),
    ['Khi thất bại', 'Mất ' + pct(a.loss) + ' tu vi và phí đột phá']
  ]) + action('break', 'Đột phá cảnh giới', 'sparkle', 'btn amber wide', a.ready?'': 'disabled') + '<p class="muted">Có thể đột phá mọi lúc kể cả ngay giữa trận chiến.</p><div class="below"><label class="switchline">Tự động đột phá <input type="checkbox" data-field="autoBreak" ' + (c.autoBreak?'checked': '') + '></label><label class="lineform">Ngưỡng thành công <select data-field="threshold">' + [50, 60, 70, 80, 90, 95, 100, ...(![50, 60, 70, 80, 90, 95, 100].includes(c.threshold)?[c.threshold]: [])].map(n => '<option value="' + n + '" ' + (c.threshold === n?'selected': '') + '>' + n + '%</option>').join('') + '</select></label><p>100%: chỉ tự động ở bước chắc chắn; đột phá có xác suất tối đa 95%.</p>' + breakPlanForm(c) + '</div></section></div>' + breakthroughGuideCard(c)
}
function breakthroughGuideCard(c) {
  const g = breakthroughGuide(c);
  return '<section class="panel spaced"><div class="panelhead"><span class="leading">' + ico('compass', 19) + '<h2>Hướng dẫn Căn cơ · Đạo tâm & Đột phá</h2></span>' + pill('Tối đa +8 điểm % từ Căn cơ & Đạo tâm', 'sparkle', 'jade') + '</div>' +
    '<div class="sys-list">' +
    '<div class="sys-row ' + (g.foundation.bonus > 0 ? 'done' : '') + '"><div><b>Căn cơ Đạo pháp: Bậc ' + g.foundation.value + '/' + g.foundation.max + ' (+' + g.foundation.bonus + '%)</b><small>' + esc(g.foundation.tip) + '</small></div><button class="btn secondary" data-nav="dao">Đến Tu đạo</button></div>' +
    '<div class="sys-row ' + (g.mind.bonus > 0 ? 'done' : '') + '"><div><b>Đạo tâm (' + g.mind.value + '/100) · Kiên định (' + g.mind.resolve + ') (+' + g.mind.bonus + '%)</b><small>' + esc(g.mind.tip) + '</small></div><button class="btn secondary" data-nav="dao">Rèn Đạo tâm</button></div>' +
    '<div class="sys-row"><div><b>Tâm ma (' + g.demon.value + ') · Đan độc (' + g.demon.poison + ') (Phạt −' + g.demon.penalty + '%)</b><small>' + esc(g.demon.tip) + '</small></div><button class="btn secondary" data-nav="bag">Mở Túi đồ</button></div>' +
    '<div class="sys-row ' + (!g.gatePill.id || g.gatePill.usable > 0 ? 'done' : '') + '"><div><b>Đan vượt ải: ' + esc(g.gatePill.name || 'Không yêu cầu ở cấp hiện tại') + (g.gatePill.id ? ' (Có ' + g.gatePill.usable + ')' : '') + '</b><small>' + esc(g.gatePill.tip) + '</small></div>' + (g.gatePill.id ? '<button class="btn secondary" data-nav="professions">Luyện đan</button>' : '') + '</div>' +
    '</div></section>';
}
function breakPlanForm(c) {
  const plan={...autoDefaults,...c.breakPlan};
  const switches=[['autoMinor','Tăng cấp'],['autoPhase','Chuyển kỳ'],['autoMajor','Đại đột phá'],['optionalPill','Dùng đan tùy chọn khi có']];
  const limits=[['minGrade','Phẩm đan tối thiểu',1,5],['stoneReserve','Linh thạch giữ lại',0,999999999],['pillReserve','Đan giữ lại',0,999999999],['maxRetries','Dừng sau số lần thất bại',1,100],['stopRank','Dừng tại bậc toàn cục',0,600]];
  return switches.map(([key,name])=>'<label class="switchline">'+name+'<input type="checkbox" data-plan="'+key+'" '+(plan[key]?'checked':'')+'></label>').join('')+
    limits.map(([key,name,min,max])=>'<label class="lineform">'+name+'<input type="number" data-plan="'+key+'" min="'+min+'" max="'+max+'" value="'+plan[key]+'"></label>').join('');
}
function realms(c) {
  const idx = STAGES[c?.stage || 0].realm;
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('mountain') + '<h2>Phàm Giới</h2></span>' + pill('11 đại cảnh giới', 'layers') + '</div><div class="realmList">' + REALMS.map((n, i) => '<div class="realmrow ' + (idx === i?'current': '') + '"><span class="badgeicon">' + ico(i < idx?'check': i === idx?'compass': 'mountain', 20) + '</span><div><h3>' + n + '</h3><small>' + (i?REALM_PHASES.join(' · '): 'Khởi điểm của mọi đạo hữu') + '</small></div><span class="strongdim">' + (i < idx?'Đã đạt': i === idx?(c?'Hiện tại': 'Khởi điểm'): 'Chưa đạt') + '</span></div>').join('') + '</div></section>'
}
function logs(c, ctx) {
  return '<section class="panel"><div class="panelhead"><h2>Nhật ký hoạt động</h2><select aria-label="Lọc nhật ký" data-field="filter"><option value="all">Tất cả hoạt động</option>' + Object.entries(LOGS).map(([id, n]) => '<option value="' + id + '" ' + (ctx.filter === id?'selected': '') + '>' + n + '</option>').join('') + '</select></div>' + logRows((c?.logs || ctx.sessionLogs).filter(l => ctx.filter === 'all' || l.type === ctx.filter), true) + '</section>'
}
export const options = (m, sel) => Object.entries(m).map(([k, v]) => '<option value="' + k + '" ' + (sel === k?'selected': '') + '>' + esc(v.name) + '</option>').join('');
export function customFields(custom, prefix) {
  return '<div class="formgrid">' + Object.entries(CUSTOM).map(([k, [name, min, max, step]]) => '<label>' + name + '<input name="' + prefix + k + '" type="number" value="' + custom[k] + '" min="' + min + '" max="' + max + '" step="' + step + '" required></label>').join('') + '</div>'
}
function settings(c, ctx) {
  return '<div class="twogrid"><section class="panel"><h2>Trải nghiệm</h2><div class="settingline"><div><b>Giao diện sáng</b><small>Đổi tông màu của đạo quán.</small></div><input type="checkbox" data-act="theme" aria-label="Giao diện sáng" ' + (ctx.light?'checked': '') + '></div><div class="settingline"><div><b>Giảm chuyển động</b><small>Tắt hiệu ứng chuyển tiếp.</small></div><input type="checkbox" data-act="motion" aria-label="Giảm chuyển động" ' + (ctx.motion?'checked': '') + '></div><h3 class="below">Chơi ngoại tuyến</h3><p>' + esc(ctx.offline) + '</p>' + (ctx.install?action('install', 'Cài đặt game', 'download'): '') + '</section><section class="panel"><h2>Dữ liệu nhân vật</h2><p>Tiến trình tự lưu trên trình duyệt này. Xuất tệp JSON để giữ một bản sao hoặc chuyển sang thiết bị khác.</p><div class="rowbuttons">' + action('slots', 'Ô nhân vật', 'user') + action('import', 'Nhập JSON', 'upload') + action('signout',c?'Lưu và đăng xuất':'Đăng xuất ChatGPT','user') + (c?action('export', 'Xuất JSON', 'download') + action('save', 'Lưu ngay', 'check')+action('backups','Bản sao cập nhật','layers'): '') + '</div></section></div><section class="panel spaced"><div class="panelhead"><h2>Độ khó</h2>'+action('changes','Nhật ký cập nhật','scroll')+'</div>' + (c?'<form id="difficultyform"><label>Chế độ<select name="difficulty">' + options(DIFFICULTIES, c.difficulty) + '</select></label><div id="customarea">' + (c.difficulty === 'custom'?customFields(c.custom, 'custom_'): '') + '</div><p class="muted">Cấu hình áp dụng cho nhân vật hiện tại từ thời điểm lưu.</p><button class="btn primary" type="submit">Lưu độ khó</button></form>': '<p>Chọn độ khó khi tạo nhân vật. Bạn có thể thay đổi trong lúc chơi.</p>' + action('create', 'Tạo nhân vật', 'plus')) + '</section>'
}
export function content(page, c, ctx) {
  if(page==='dao')return pageHead(page,c)+masterHeader(c,page)+daoView(c,ctx);
  const newPages={systems:systemsView,companions:companionsView,forge:forgeView,codex:codexView,professions:(c,ctx)=>tradeView(c,ctx),market:(c,ctx)=>tradeView(c,ctx,true),combat:combatView,bag:bagView,world:worldView,equipment:equipmentView,shop:shopView,achievements:achievementView};
  if(newPages[page])return pageHead(page,c)+masterHeader(c,page)+(c||page==='world'?newPages[page](c,ctx)+masterPanel(c,page)+(page==='achievements'?daoAwards(c)+achievementTrades(c):''):guest(navs[page][0], 'Tạo hoặc chọn nhân vật để sử dụng '+navs[page][0].toLocaleLowerCase('vi')+'.',navs[page][1]));
  const v = {overview, character, cultivate: cultivation,realms, log: logs, settings};
  return pageHead(page, c)+masterHeader(c,page) + v[page](c, ctx)+masterPanel(c,page) + (page==='character'&&c?daoHeader(c)+statSources(c):page==='settings'&&c?.difficulty==='custom'?advancedForm(c):'')
}
export function dialogHead(title, sub = '') {
  return '<div class="dialoghead"><div><h2>' + title + '</h2>' + (sub?'<p>' + sub + '</p>': '') + '</div><button data-act="close" class="roundbtn" aria-label="Đóng">' + ico('x', 18) + '</button></div>'
}
export function creator(d, step) {
  const origin = ORIGINS[d.origin];
  const field = (lab, name, map) => '<label>' + lab + '<select name="' + name + '">' + options(map, d[name]) + '</select></label>';
  return dialogHead('Khởi tạo nhân vật', 'Bước ' + step + ' / 2 · ' + (step === 1?'Thân thế đạo hữu': 'Căn cơ và thế giới')) + '<form id="createform"><div class="steps"><i></i><i class="' + (step === 2?'on': '') + '"></i></div>' + (step === 1?'<label class="fieldlabel">Đạo hiệu<input autofocus maxlength="26" name="name" value="' + esc(d.name) + '" required placeholder="Nhập tên nhân vật" autocomplete="off"></label><fieldset><legend>Ấn ký đại diện</legend><div class="avatargrid">' + Object.entries(AVATARS).map(([k, v]) => '<label class="avatarchoice ' + v.color + '"><input type="radio" name="avatar" value="' + k + '" ' + (d.avatar === k?'checked': '') + '><span>' + ico(v.icon, 27) + '</span><small>' + v.name + '</small></label>').join('') + '</div></fieldset><div class="formgrid"><label>Giới tính<select name="gender">' + GENDERS.map(n => '<option ' + (n === d.gender?'selected': '') + '>' + n + '</option>').join('') + '</select></label>' + field('Xuất thân', 'origin', ORIGINS) + '</div><p class="formnote" id="originhint">' + originHint(origin) + '</p>': '<div class="formgrid">' + field('Linh căn', 'root', ROOTS) + field('Thể chất', 'body', BODIES) + field('Thiên phú', 'talent', TALENTS) + field('Độ khó', 'difficulty', DIFFICULTIES) + '</div><div id="traitnote" class="formnote">' + traitHint(d) + '</div><div id="customarea">' + (d.difficulty === 'custom'?customFields(d.custom, 'custom_'): '') + '</div><label>Hạt giống thế giới<input maxlength="80" name="seed" value="' + esc(d.seed) + '" placeholder="Để trống để tạo ngẫu nhiên"></label><small class="dim">Hạt giống quyết định phẩm chất linh căn và chuỗi kết quả ngẫu nhiên.</small>') + '<div class="dialogactions">' + (step === 2?action('create-back', 'Quay lại'): '') + '<button class="btn primary" type="submit">' + (step === 1?'Tiếp tục': 'Nhập đạo') + '</button></div></form>'
}
export const originHint = o => 'Khởi đầu với ' + o.stones + ' linh thạch, ' + o.herbs + ' linh thảo. Tu luyện ×' + fmt(o.rate) + ' · Công kích ×' + fmt(o.atk) + '.';
export const traitHint = d => ROOTS[d.root].name + ' linh căn · ' + ROOTS[d.root].desc + '. ' + BODIES[d.body].desc + ' ' + TALENTS[d.talent].desc;
export function slotView(slots, c) {
  return dialogHead('Chọn nhân vật', 'Mỗi đạo hữu có hành trình và ô lưu riêng.') + '<div class="slotlist">' + (slots.length?slots.map(s => '<div class="slot"><span class="avatar ' + (s.error?'red': AVATARS[s.avatar].color) + '">' + ico(s.error?'info': AVATARS[s.avatar].icon) + '</span><div><b>' + esc(s.name) + '</b><small>' + esc(s.error || levelTitle(s)) + '</small></div>' + (s.error?action('raw:' + s.id, 'Xuất bản gốc', 'download'): action('choose:' + s.id, c?.id === s.id?'Hiện tại': 'Vào chơi', c?.id === s.id?'check': 'play')) + '</div>').join(''): '<p class="muted">Bạn chưa có nhân vật trên thiết bị này.</p>') + '</div><div class="dialogactions">' + action('import', 'Nhập JSON', 'upload') + action('create', 'Tạo nhân vật mới', 'plus', 'btn primary') + '</div>'
}
