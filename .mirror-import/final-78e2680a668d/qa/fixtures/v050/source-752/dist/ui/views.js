import {getView,pageReady,OPT_PAGES} from './page-loader.js';
export {preparePage,pageReady} from './page-loader.js';
import {ranked,itemText} from './item-label.js';
import {autoDefaults} from '../game/breakthrough-rules.js';
import {qiProgress} from '../game/qi-ledger.js';
import {cultivationCriticalInfo} from '../game/engine.js';
import {materialName} from '../game/novice-progression.js';
import {potentialLevelsByQi} from '../game/realm-level.js';
import {TRIAL_ACTIONS} from '../game/ascension-trials.js';
import {levelTitle, REALM_PHASES} from '../game/realm-level.js';
import {ico, brand} from './icons.js';
import {VERSION, REALMS, PHASES, STAGES, ROOTS, QUALITIES, ORIGINS, TALENTS, BODIES, AVATARS, GENDERS, DIFFICULTIES, CUSTOM, ITEMS, MONSTERS, LOGS, ACTIVITIES, RULES, difficulty, formatN, qiN, fmt, pct} from '../game/data.js';
import {stats, advanceInfo, foeStats} from '../game/engine.js';
export const esc = s => String(s).replace(/[&<>"']/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]));
let sectPage=null;
export function registerSectView(view){sectPage=view;}
function readOnlyBanner(ctx={}) {
  const writer=ctx.writerStatus||ctx.slotInspection?.writer;
  if(!ctx.readonly&&!(writer?.active&&!writer.mine))return '';
  return '<aside class="opt-readonly" role="status">'+ico('shield',23)+'<div><strong>Thẻ này đang ở chế độ chỉ xem</strong><p>'+(writer?.active&&!writer.mine?'Nhân vật đang được điều khiển ở thẻ khác.':'Thẻ này chưa giữ quyền ghi tiến trình.')+' Chuyển quyền điều khiển để tiếp tục tại đây.</p></div>'+action('storageTakeover','Chơi ở thẻ này','user')+'</aside>';
}
export const navs = {
  sect: ['Tông môn', 'pagoda'],
  overview: ['Tổng quan', 'grid'],
  character: ['Nhân vật', 'user'],
  dao:['Tu đạo','pagoda'],
  cultivate: ['Tu luyện', 'lotus'],
  combat: ['Chiến đấu', 'swords'],
  bag: ['Túi đồ', 'bag'], professions:['Bách Nghệ','layers'],market:['Thương hội','gem'],
  world:['Bản đồ','compass'], equipment:['Trang bị','shield'],shop:['Thương nhân','gem'],achievements:['Thành tựu','star'],
  artifacts:['Pháp bảo','sparkle'],formations:['Trận pháp','compass'],companions:['Đồng hành','heart'],codex:['Đồ giám','scroll'],quests:['Nhiệm vụ','star'],resonance:['Cơ duyên','lotus'],
  automation:['Thiên Cơ','compass'],domicile:['Động phủ','pagoda'],journal:['Tu hành ký','scroll'],encounters:['Kỳ ngộ','sparkle'],tower:['Vấn Đạo Tháp','mountain'],
  realms: ['Cảnh giới', 'mountain'],
  log: ['Nhật ký', 'scroll'],
  settings: ['Cài đặt', 'settings']
};
const desc = {sect:'Gia nhập môn phái, tích lũy công trạng và xây dựng thế lực của riêng đạo hữu.',artifacts:'Kết duyên, ôn dưỡng và điều khiển pháp bảo riêng.',formations:'Một chiến trận và một trận hỗ trợ theo hoạt động.',companions:'Linh thú và khôi lỗi cùng tu luyện, cùng chiến đấu.',codex:'Nguồn nhận và dấu ấn của vạn vật Phàm Giới.',quests:'Nhiệm vụ ngày, tuần, hành trình và thành tựu.',resonance:'Kết hợp ngũ hành, đồng hành và Vạn Pháp.',
  automation:'Điều phối 24 chức năng tự động theo mục tiêu của đạo hữu.',domicile:'Vun bồi nơi an cư, xây nền tảng cho hành trình dài.',journal:'Theo dõi kết quả và những lựa chọn trên đường tu hành.',encounters:'Ba mối duyên, những lựa chọn riêng của mỗi ngày.',tower:'Vượt trăm tầng thí luyện, kiểm chứng thực lực bản thân.',
  overview: 'Toàn cảnh hành trình tu tiên của đạo hữu.',
  character: 'Thân thế, căn cơ và sức mạnh của đạo hữu.',
  dao:'Công pháp và truyền thừa của mười trường phái Phàm Giới.',
  cultivate: 'Tĩnh tâm hấp thu linh khí tại Thanh Vân Sơn.',
  combat: 'Chọn đối thủ để bắt đầu một trận chiến tự động.',
  professions:'Thu thập, rèn nghề và quản lý sản xuất.',market:'Mua bán, giao đơn và đấu giá với thương nhân Phàm Giới.',
  bag: 'Linh thạch và những vật phẩm đã thu thập.',
  world:'Chọn điểm đến và khám phá các khu vực của Phàm Giới.',equipment:'Hai mươi loại trang bị, luyện khí và cộng hưởng.',shop:'Mua đan dược, trang bị và nguyên liệu bằng linh thạch.',achievements:'Ghi lại chiến công và nhận thưởng một lần cho mỗi dấu mốc.',
  realms: 'Từ Phàm Nhân, bước qua mười đại cảnh giới tu tiên.',
  log: 'Theo dõi từng dấu mốc trên hành trình tu đạo.',
  settings: 'Điều chỉnh trải nghiệm và quản lý bản lưu.'
};
const action = (a, t, ic = '', cl = 'btn secondary', attr = '') => '<button class="' + cl + '" data-act="' + a + '" ' + attr + '>' + (ic?ico(ic, 17): '') + t + '</button>';
export {action};
const link = (id, t) => '<button class="textlink" data-nav="' + id + '">' + t + ico('right', 13) + '</button>';
export function automationPriorityNote(c,kind) {
  if(!c?.optimization?.automation.enabled)return '';
  const messages={
    breakthrough:'Điều kiện tự đột phá lấy từ AUTO-02. Công tắc và ngưỡng cũ ở đây tạm ngưng; lựa chọn dùng đan hỗ trợ vẫn được giữ.',
    dao:'Tự dùng tàn quyển, khai mạch, củng cố căn cơ, giảm tâm ma và tiếp tục ngộ đạo ở đây tạm ngưng. Tu tập, rèn thuần thục và dùng thần thông vẫn theo lựa chọn của bạn.',
    trades:'Thiết lập tự động nghề nghiệp ở đây tạm ngưng. Chọn việc nhận thưởng, thu hoạch và mua vật tư trong Thiên Cơ.',
    combat:'Tự dùng đan theo chiến thuật tạm ngưng. AUTO-06/07 điều khiển hồi HP/MP, vẫn chịu giới hạn đan mỗi trận; rút lui và kỹ năng giữ hiệu lực.'
  };
  return '<aside class="opt-inline-note automation-priority-note" role="note"><strong>Thiên Cơ đang điều phối.</strong> '+esc(messages[kind])+' '+link('automation','Mở Thiên Cơ')+'</aside>';
}

export const pill = (text, icon, color = 'jade') => '<span class="pill ' + color + '">' + (icon?ico(icon, 14): '') + text + '</span>';
export const meter = (value, max, color = 'jade') => {const ratio=Number(max)>0?100*Number(value)/Number(max):0,progress=Math.max(0,Math.min(100,Number.isFinite(ratio)?ratio:0));return '<div class="meter ' + color + '" role="meter" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(progress) + '"><i style="width:' + progress + '%"></i></div>'};
const pageHead = (page, c) => '<header class="pagehead"><div><span class="page-kicker">PHÀM GIỚI · KHAI TÔNG LẬP PHÁI</span><h1>' + navs[page][0] + '</h1><p>' + desc[page] + '</p></div>' + (page === 'overview'?'<span class="worldpill">' + ico('compass', 15) + 'Phàm Giới</span>': '') + '</header>';
export function sidebar(page, c) {
  const group = (title, ids) => '<div class="navgroup"><div class="grouplabel">' + title + '</div>' + ids.map(id => '<button class="navitem ' + (page === id?'active': '') + '" data-nav="' + id + '" ' + (page === id?'aria-current="page"': '') + '>' + ico(navs[id][1], 19) + navs[id][0] + '</button>').join('') + '</div>';
  return '<aside class="sidebar"><button class="brand" data-nav="overview" aria-label="Tu Tiên Phi Thăng, tổng quan">' + brand() + '<span>Tu Tiên Phi Thăng<small>NGHỊCH THIÊN TU ĐẠO</small></span></button><nav>' + group('ĐẠO QUÁN', ['overview', 'character', 'cultivate', 'dao', 'combat','world']) + group('HÀNH TRANG', ['professions','market','bag','equipment','shop','realms','achievements']) + group('KHAI TÔNG LẬP PHÁI', ['sect']) + group('VẠN PHÁP', ['artifacts','companions','formations','resonance','codex','quests']) + group('CĂN CƠ VỮNG ĐẠO', ['automation','domicile','encounters','tower','journal']) + group('HỆ THỐNG', ['log','settings']) + '</nav><div class="sidefoot"><div class="version"><i></i>V' + VERSION + '<span>Khai Tông Lập Phái</span></div><button class="profile" data-act="slots"><span class="avatar mini ' + (c?AVATARS[c.avatar].color: 'jade') + '">' + ico(c?AVATARS[c.avatar].icon: 'user', 21) + '</span><span><strong>' + esc(c?.name || 'Khách vãng lai') + '</strong><small>' + (c?STAGES[c.stage].name: 'Chưa có nhân vật') + '</small></span>' + ico('down', 14) + '</button></div></aside>'
}
export function topbar(page, c, light) {
  return '<div class="topbar"><div class="crumb"><span class="mobilebrand">' + brand() + '</span>' + ico('pagoda', 18) + '<span>Đạo quán</span><span class="slash">/</span><b>' + navs[page][0] + '</b></div><div class="toolrow"><span class="localstatus"><i></i>Chơi đơn</span>' + ('<span class="hunt-running"'+(c?.journey.farm.active?'':' hidden')+'>'+ico('compass',13)+' Đang săn liên tục</span>') + '<span class="tooldivider"></span><button class="roundbtn" data-act="guideOpen" aria-label="Cẩm nang tu tiên" title="Hướng dẫn chơi">' + ico('scroll', 18) + '</button><button class="roundbtn" data-act="theme" aria-label="Đổi giao diện ' + (light?'tối': 'sáng') + '" title="Đổi giao diện">' + ico(light?'moon': 'sun', 18) + '</button><button class="roundbtn" data-nav="settings" aria-label="Cài đặt" title="Cài đặt">' + ico('settings', 18) + '</button></div></div>'
}
export function mobileNav(page) {
  return '<nav class="mobile-nav" aria-label="Điều hướng di động">' + ['overview', 'cultivate', 'combat', 'bag', 'more'].map(id => '<button class="' + (page === id || id === 'more' && !['overview', 'cultivate', 'combat', 'bag'].includes(page)?'active': '') + '" ' + (id === 'more'?'data-act="more"': 'data-nav="' + id + '"') + '>' + ico(navs[id]?.[1] || 'menu', 20) + '<span>' + (navs[id]?.[0] || 'Thêm') + '</span></button>').join('') + '</nav>'
}
const secHead = (t, id, caption) => '<div class="sectionhead"><h2>' + t + '</h2>' + (id?link(id, caption): '') + '</div>';
function hero(c) {
  return '<section class="hero"><div class="heroshade"></div><div class="herobody"><span class="eyebrow"><i></i> CĂN CƠ VỮNG ĐẠO <b>◆</b> MỘT TÂM TU ĐẠO</span><h2>' + (c?'Đạo hữu ' + esc(c.name): 'Tu Tiên Phi Thăng') + '</h2><p>' + (c?levelTitle(c) + ' · ' + ROOTS[c.root].name + ' linh căn': 'Vạn pháp đồng nguyên – Dĩ thân chứng đạo.') + '</p>' + (c?action('open-field', 'Vào bãi săn', 'swords', 'btn primary'): action('create', 'Bắt đầu hành trình', 'sword', 'btn primary')) + ' '+action('changes','Nhật ký cập nhật','scroll','btn glass')+'</div><span class="herolocation">' + ico('pin', 13) + 'Thanh Vân Thôn</span></section>'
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
  }).join('') + '</div><div class="panelnote">' + ico('layers', 15) + 'Phàm Giới <span>·</span> 10 đại cảnh giới</div></section>'
}
const timeFormatOptions={hour:'2-digit',minute:'2-digit',hour12:false};
const timeFormatter=new Intl.DateTimeFormat('vi-VN',timeFormatOptions);
const logDateFormatter=new Intl.DateTimeFormat('vi-VN');
export function timeStr(ms) {
  const date=new Date(ms);
  return Number.isNaN(date.getTime())?date.toLocaleTimeString('vi-VN',timeFormatOptions):timeFormatter.format(date)
}
function logDateStr(ms) {
  const date=new Date(ms);
  return Number.isNaN(date.getTime())?date.toLocaleDateString('vi-VN'):logDateFormatter.format(date)
}
export function duration(ms) {
  let n = Math.floor(ms / 1000);
  return n >= 3600?Math.floor(n / 3600) + ' giờ ' + Math.floor(n % 3600 / 60) + ' phút': n >= 60?Math.floor(n / 60) + ' phút ' + (n % 60) + ' giây': n + ' giây'
}
function logRows(arr, full = false) {
  const color = {system: 'blue', combat: 'gold', cultivation: 'jade', bag: 'purple', breakthrough: 'gold'};
  return arr.map(l => '<div class="logrow"><i class="eventdot ' + color[l.type] + '"></i><div><small>' + LOGS[l.type] + '</small><p>' + itemText(l.text) + '</p></div><time>' + (full?logDateStr(l.at) + ' ': '') + timeStr(l.at) + '</time></div>').join('') || '<p class="muted empty">Chưa có hoạt động thuộc mục này.</p>'
}
function recent(c, ctx) {
  const arr = c?c.logs: ctx.sessionLogs;
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('scroll', 19) + '<h2>Nhật ký gần đây</h2></span>' + link('log', 'Xem tất cả') + '</div>' + logRows(arr.slice(0, 2)) + '</section>'
}
export const smallStat = (t, v, ic, color = 'jade') => '<div class="stat"><span class="statlabel">' + ico(ic, 16) + ' ' + t + '</span><strong class="' + color + '">' + v + '</strong></div>';
function overview(c, ctx) {
  return hero(c) + (c?'<div class="statgrid brief">' + smallStat('Cảnh giới', STAGES[c.stage].name, 'mountain') + smallStat('Tu vi', qiN(c.qi), 'lotus') + smallStat('Linh thạch', formatN(c.stones), 'gem', 'gold') + smallStat('Trận thắng', formatN(c.wins), 'swords', 'purple') + '</div>': '') + (c?getView('optimization').optimizationOverview(c):'') + activities() + (c?getView('trade').tradeDashboard(c)+getView('dao').daoHeader(c)+getView('adventure').summary(c):'') + '<div class="lowergrid">' + pathPanel(c) + recent(c, ctx) + '</div>'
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
    ['Thể lực', s.stamina, 'flame', 'gold'],
    ['Thần thức', s.spirit, 'sparkle', 'purple'],
    ['Bạo kích', pct(s.crit), 'sword', 'red'],
    ['Tuổi / thọ nguyên', s.age + ' / ' + s.life, 'clock', 'gold'],
    ['Tu vi', qiN(c.qi), 'lotus', 'jade'],
    ['Tốc độ tu luyện', fmt(s.rate) + '/s', 'leaf', 'jade'],
    ['Chính xác',pct(s.accuracy),'compass','jade'],['Né tránh',pct(s.dodge),'leaf','blue'],['Sát thương bạo kích',pct(s.critDamage),'swords','gold'],['Xuyên giáp',pct(s.pierce),'sword','gold'],['Kháng sát thương',pct(s.resist),'shield','jade'],['Hút máu',pct(s.leech),'heart','red'],['Hồi phục',fmt(s.regen)+'/s','leaf','jade'],['Kháng hiệu ứng',pct(s.statusResist),'shield','purple'],['Sát thương nguyên tố',pct(s.elemental),'flame','red'],['Giới tính', esc(c.gender), 'user', 'blue']
  ].map(a => smallStat(...a)).join('') + '</div></section><section class="panel spaced"><h2>Căn cơ tiên đạo</h2>' + details([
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
function noviceMaterialsView(c,a){
 if(!a.novice)return '';
 return '<section class="novice-cost"><h3>Nguyên liệu đột phá · cấp '+(c.stage?c.realmLevel+1:1)+'</h3><p>Không tiêu hao tu vi và linh thạch. Nhấn vào nguyên liệu còn thiếu để xem đúng nguồn thu thập.</p>'+
 a.materials.map(({id,count})=>{const have=c.inventory[id]||0,missing=have<count;
 return '<div class="material-row"><div><b>'+esc(materialName(id))+'</b><small> '+have+' / '+count+' '+(missing?'· Còn thiếu':'· Đã đủ')+'</small></div>'+action('locateMaterial:'+id,missing?'Tìm nguồn':'Xem nguồn','compass','btn secondary')+'</div>'}).join('')+'</section>';
}
function cultivation(c) {
  if (!c)return guest('Bắt đầu tu luyện', 'Chọn linh căn và thiên phú để bắt đầu tích lũy tu vi theo thời gian thực.', 'lotus');
  const busy = c.battle || c.journey.farm.active || c.dao.study || c.trades.mine || c.trades.queue.find(z=>['RUNNING','QUEUED'].includes(z.status))?.mode==='active';
  const a = advanceInfo(c), s = stats(c);
  return '<div class="twogrid"><section class="panel focuspanel jade"><span class="eyebrow">THANH VÂN SƠN</span><img class="focusart" src="./assets/crystal.webp" alt=""><h2>Tĩnh tọa</h2><p>' + (c.training?'Tự luyện liên tục khi chiến đấu, săn quái, bế quan và ngoại tuyến.': 'Tĩnh tâm để hấp thu linh khí thiên địa.') + '</p>' + pill((c.training?'Đang tu luyện': 'Đang nghỉ'), 'lotus') + '<div class="metricrow"><span>Tu vi tích lũy</span><b>' + qiN(c.qi) + ' / cần ' + qiN(a.need) + '</b></div>' + meter(qiProgress(c,a.need),100) + '<div class="metricrow"><span>Tốc độ</span><b>+' + fmt(s.rate) + ' tu vi/giây</b></div><div class="metricrow"><span>Bạo kích tu vi</span><b>' + cultivationCriticalInfo(c).chance + '% · +' + cultivationCriticalInfo(c).bonus + '% khi bạo kích</b></div>' + action('train', c.training?'Tạm dừng': 'Bắt đầu tu luyện', c.training?'pause': 'play', 'btn primary wide') + '</section><section class="panel"><div class="panelhead"><span class="leading">' + ico('mountain') + '<h2>Đột phá</h2></span></div><h3>' + levelTitle(c) + '</h3>' + details([
    ['Cảnh giới tiếp theo', a.final?'Đã đạt đỉnh Phàm Giới': levelTitle(a.next)],
    ...(a.ascent?.available?[['Đại khảo nghiệm',a.ascent.name + (a.ascent.done?' · Đã hoàn thành':' · Chưa hoàn thành')],['Điều kiện khảo nghiệm',a.ascent.ready?'Đạt điều kiện tinh thần':esc(a.ascent.reason)]]:[]),
    ['Tỷ lệ thành công', a.final?'—': a.novice?'100% · không cần tu vi/linh thạch':fmt(a.chance) + '%'],
    ...(!a.minor && !a.novice && !a.final && c.stage ? [['Cơ sở / bồi dưỡng / đan', [a.components.base,a.components.build,a.components.pill].map(fmt).join(' / ')],['Độ khó / phạt / bảo hiểm',[a.components.difficulty,-a.components.penalty,a.components.pity].map(fmt).join(' / ')]] : []),
    ...(a.id && !a.novice && !a.final ? [['Đan cần dùng',a.name + (a.grade ? ' · có thể dùng' : ' · còn thiếu hoặc đã khóa')]] : []),
    ['Linh thạch cần dùng', a.final?'—':a.novice?'Không cần trong 10 cấp đầu':formatN(a.cost) + ' / hiện có ' + formatN(c.stones)],
    ['Tu vi còn sau thành công', a.final?'—':a.novice?qiN(c.qi):qiN(BigInt(c.qi)>=a.need?BigInt(c.qi)-a.need:0n)],
    ['Tu vi đang dư so với ngưỡng', a.final?'Tiếp tục tích lũy tại cấp 600':qiN(BigInt(c.qi)>a.need?BigInt(c.qi)-a.need:0n)],
    ['Số cấp đủ tu vi', a.final?'Đã viên mãn cấp 600':potentialLevelsByQi(c)+' cấp (chưa tính đan, linh thạch, căn cơ và xác suất)'],
    ...(!a.novice && !a.final && !a.minor && c.failures>0 ? [['Bảo hiểm thất bại', String(Math.min(c.failures,10)) + '/10 lần; lần sau được bảo đảm nếu đủ điều kiện']]:[]),
    ...(!a.novice && c.dao.foundationMode==='perfect'?[['Chuẩn bị',a.prepared?'Đã chuẩn bị ở cảnh giới này':'Tĩnh tâm miễn phí30 giây hoặc hoàn tất ngộ đạo']]:[]),
    ['Khi thất bại',a.novice?'Không có thất bại ở giai đoạn khởi đầu':'Chỉ mất ' + pct(a.loss) + ' của ngưỡng tu vi đột phá và phí đột phá']
  ]) + getView('expansion').cultivationGuideView(c,a) + noviceMaterialsView(c,a) + (a.ascent?.available&&!a.ascent.done?'<section class="panel spaced"><h3>Đại khảo nghiệm: '+esc(a.ascent.name)+'</h3><p>'+esc(a.ascent.reason||'Chuẩn bị kỹ lưỡng trước khi vượt thử thách.')+'</p>'+(c.dao.ascension?.active?.realm===a.ascent.realm?'<p><strong>Giai đoạn '+(a.ascent.phase+1)+'/'+a.ascent.steps+': '+esc(a.ascent.step?.[0]||'')+'</strong></p><div class="dao-actions">'+Object.entries(TRIAL_ACTIONS).filter(([key])=>key===a.ascent.step?.[1]||['guard','release','focus'].includes(key)).map(([key,label])=>action('ascChoice:'+key,esc(label),'sparkle')).join('')+'</div>':action('ascStart','Bắt đầu khảo nghiệm','sparkle','btn primary',a.ascent.ready?'':'disabled'))+'</section>':'') + action('break', 'Đột phá cảnh giới', 'sparkle', 'btn amber wide', (a.ready && !busy)?'': 'disabled') + (busy?'<p>Đột phá sẽ khả dụng khi kết thúc chiến đấu, săn quái hoặc bế quan.</p>':'') + '<div class="below">' + automationPriorityNote(c,'breakthrough') + '<label class="switchline">Tự động đột phá <input type="checkbox" data-field="autoBreak" ' + (c.autoBreak?'checked': '') + '></label><label class="lineform">Ngưỡng thành công <select data-field="threshold">' + [50, 60, 70, 80, 90, 95, 100, ...(![50, 60, 70, 80, 90, 95, 100].includes(c.threshold)?[c.threshold]: [])].map(n => '<option value="' + n + '" ' + (c.threshold === n?'selected': '') + '>' + n + '%</option>').join('') + '</select></label><p>100%: chỉ tự động khi chắc chắn; sau 10 lần thất bại hợp lệ, lần thử tiếp theo được bảo đảm nếu đủ điều kiện.</p>' + breakPlanForm(c) + '</div></section></div>'
}
function breakPlanForm(c) {
  const plan={...autoDefaults,...c.breakPlan};
  const switches=[['autoMinor','Tăng cấp'],['autoPhase','Chuyển kỳ'],['autoMajor','Đại đột phá'],['optionalPill','Dùng đan tùy chọn khi có']];
  const limits=[['minGrade','Phẩm đan tối thiểu',1,5],['stoneReserve','Linh thạch giữ lại',0,999999999],['pillReserve','Đan giữ lại',0,999999999],['qiReserve','Tu vi giữ lại khi tự đột phá',0,Number.MAX_SAFE_INTEGER],['maxRetries','Dừng sau số lần thất bại',1,100],['stopRank','Dừng tại bậc toàn cục',0,600]];
  return switches.map(([key,name])=>'<label class="switchline">'+name+'<input type="checkbox" data-plan="'+key+'" '+(plan[key]?'checked':'')+'></label>').join('')+
    limits.map(([key,name,min,max])=>'<label class="lineform">'+name+'<input type="number" data-plan="'+key+'" min="'+min+'" max="'+max+'" value="'+plan[key]+'"></label>').join('');
}
function realms(c) {
  const idx = STAGES[c?.stage || 0].realm;
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('mountain') + '<h2>Phàm Giới</h2></span>' + pill('10 đại cảnh giới · Phàm Nhân', 'layers') + '</div><div class="realmList">' + REALMS.map((n, i) => '<div class="realmrow ' + (idx === i?'current': '') + '"><span class="badgeicon">' + ico(i < idx?'check': i === idx?'compass': 'mountain', 20) + '</span><div><h3>' + n + '</h3><small>' + (i?REALM_PHASES.join(' · '): 'Khởi điểm của mọi đạo hữu') + '</small></div><span class="strongdim">' + (i < idx?'Đã đạt': i === idx?(c?'Hiện tại': 'Khởi điểm'): 'Chưa đạt') + '</span></div>').join('') + '</div></section>'
}
function logs(c, ctx) {
  const all=(c?.logs || ctx.sessionLogs || []).filter(l => !ctx.filter || ctx.filter === 'all' || l.type === ctx.filter),pages=Math.max(1,Math.ceil(all.length/50)),page=Math.min(pages,Math.max(1,Number(ctx.logPage)||1)),rows=all.slice((page-1)*50,page*50);
  return '<section class="panel"><div class="panelhead"><div><h2>Nhật ký hoạt động</h2><p>'+all.length+' dấu mốc · Hiển thị tối đa 50 mục mỗi trang</p></div><select aria-label="Lọc nhật ký" data-field="filter"><option value="all">Tất cả hoạt động</option>' + Object.entries(LOGS).map(([id, n]) => '<option value="' + id + '" ' + (ctx.filter === id?'selected': '') + '>' + n + '</option>').join('') + '</select></div>' + logRows(rows, true) + '<div class="rowbuttons opt-form-actions">'+(page>1?action('o:logPage:'+(page-1),'Mới hơn','right'):'')+'<small class="muted" aria-live="polite">Trang '+page+' / '+pages+'</small>'+(page<pages?action('o:logPage:'+(page+1),'Cũ hơn','right'):'')+'</div></section>'
}
export const options = (m, sel) => Object.entries(m).map(([k, v]) => '<option value="' + k + '" ' + (sel === k?'selected': '') + '>' + esc(v.name) + '</option>').join('');
export function customFields(custom, prefix) {
  return '<div class="formgrid">' + Object.entries(CUSTOM).map(([k, [name, min, max, step]]) => '<label>' + name + '<input name="' + prefix + k + '" type="number" value="' + custom[k] + '" min="' + min + '" max="' + max + '" step="' + step + '" required></label>').join('') + '</div>'
}
function settings(c, ctx) {
  return '<div class="twogrid"><section class="panel"><h2>Trải nghiệm</h2><div class="settingline"><div><b>Giao diện sáng</b><small>Đổi tông màu của đạo quán.</small></div><input type="checkbox" data-act="theme" aria-label="Giao diện sáng" ' + (ctx.light?'checked': '') + '></div><div class="settingline"><div><b>Giảm chuyển động</b><small>Tắt hiệu ứng chuyển tiếp.</small></div><input type="checkbox" data-act="motion" aria-label="Giảm chuyển động" ' + (ctx.motion?'checked': '') + '></div>' + getView('optimization').performanceSettings(ctx) + '<h3 class="below">Chơi ngoại tuyến</h3><p>' + esc(ctx.offline) + '</p>' + (ctx.install?action('install', 'Cài đặt game', 'download'): '') + '</section><section class="panel"><h2>Dữ liệu nhân vật</h2><p>Tiến trình tự lưu trên trình duyệt này. Xuất tệp JSON để giữ một bản sao hoặc chuyển sang thiết bị khác.</p><div class="rowbuttons">' + action('slots', 'Ô nhân vật', 'user') + action('import', 'Nhập JSON', 'upload') + action('signout',c?'Lưu và đăng xuất':'Đăng xuất ChatGPT','user') + (c?action('export', 'Xuất JSON', 'download') + action('save', 'Lưu ngay', 'check')+action('backups','Bản sao cập nhật','layers'): '') + '</div></section></div><section class="panel spaced"><div class="panelhead"><h2>Độ khó</h2>'+action('changes','Nhật ký cập nhật','scroll')+'</div>' + (c?'<form id="difficultyform"><label>Chế độ<select name="difficulty">' + options(DIFFICULTIES, c.difficulty) + '</select></label><div id="customarea">' + (c.difficulty === 'custom'?customFields(c.custom, 'custom_'): '') + '</div><p class="muted">Cấu hình áp dụng cho nhân vật hiện tại từ thời điểm lưu.</p><button class="btn primary" type="submit">Lưu độ khó</button></form>': '<p>Chọn độ khó khi tạo nhân vật. Bạn có thể thay đổi trong lúc chơi.</p>' + action('create', 'Tạo nhân vật', 'plus')) + '</section>'
}
const routeViews={professions:['trade','tradeView'],market:['trade','tradeView'],combat:['adventure','combatView'],bag:['bag','bagView'],world:['adventure','worldView'],equipment:['expansion','forgeView'],artifacts:['expansion','artifactsView'],formations:['expansion','formationsView'],companions:['companion','companionView'],codex:['collection','collectionView'],quests:['collection','questsView'],resonance:['expansion','resonanceView'],shop:['adventure','shopView'],achievements:['adventure','achievementView']};
export function loadingPage(page,c,ctx={}) {
  const failure=ctx.pageLoadErrors?.[page];
  return pageHead(page,c)+(c?readOnlyBanner(ctx):'')+'<section class="panel" data-view-loading="'+esc(page)+'" aria-busy="'+String(!failure)+'"><p role="status">'+esc(failure||'Đang mở '+navs[page][0].toLocaleLowerCase('vi')+'…')+'</p>'+(failure?action('pageRetry:'+page,'Thử lại','refresh'):'')+'</section>';
}
export function content(page,c,ctx={}) {
  if(!pageReady(page,c))return loadingPage(page,c,ctx);
  if(OPT_PAGES.includes(page))return pageHead(page,c)+(c?getView('optimization').optimizationPage(page,c,ctx):guest(navs[page][0],'Chọn nhân vật để tiếp tục hành trình.',navs[page][1]));
  const readOnly=c?readOnlyBanner(ctx):'';
  if(page==='sect')return pageHead(page,c)+readOnly+(c?(sectPage?sectPage(c,c.lastAt,ctx):'<section class="panel"><p role="status">'+esc(ctx.sectLoadError||'Đang mở sơn môn…')+'</p>'+(ctx.sectLoadError?action('sectRetry','Thử lại','refresh'):'')+'</section>'):guest('Tông môn','Tạo hoặc chọn nhân vật để bắt đầu hành trình lập phái.','pagoda'));
  if(page==='dao')return pageHead(page,c)+readOnly+getView('dao').daoView(c,ctx);
  if(routeViews[page]){
    const [module,method]=routeViews[page];
    const body=c||page==='world'?getView(module)[method](c,ctx,page==='market')+(page==='combat'?getView('optimization').combatInsights(c):page==='achievements'?getView('dao').daoAwards(c)+getView('trade').achievementTrades(c):''):guest(navs[page][0],'Tạo hoặc chọn nhân vật để sử dụng '+navs[page][0].toLocaleLowerCase('vi')+'.',navs[page][1]);
    return pageHead(page,c)+readOnly+body;
  }
  const v={overview,character,cultivate:cultivation,realms,log:logs,settings};
  return pageHead(page,c)+readOnly+v[page](c,ctx)+(page==='cultivate'&&c?getView('optimization').cultivationInsights(c):page==='settings'&&c?getView('optimization').storageHealthPanel(c,ctx):'')+(page==='character'&&c?getView('dao').daoHeader(c)+getView('dao').statSources(c):page==='settings'&&c?.difficulty==='custom'?getView('dao').advancedForm(c):'');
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

