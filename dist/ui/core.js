// Generated UI foundation; source-sha256: 9c9721ce55eed05ab090b7c747d983598f75bf7d259fca50c495a5d9fc883e21
import {CUSTOM,VERSION,STAGES,AVATARS,ORIGINS,GENDERS,ROOTS,BODIES,TALENTS,DIFFICULTIES,fmt,formatN,qiN} from "../game/data.js";
import {itemText} from "./item-label.js";
import {levelTitle} from "../game/realm-level.js";
// Canonical icons
const paths = {
  pagoda: '<path d="M12 2v2m-7 5c3-.6 5.5-2 7-5 1.5 3 4 4.4 7 5-3 1-11 1-14 0Zm2 1v3m10-3v3M3 15c4-.7 7-2.1 9-4 2 1.9 5 3.3 9 4-4 1.2-14 1.2-18 0Zm4 2v4m10-4v4M4 22h16M11 18h2v4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  lotus: '<path d="M12 18c-4-2-5-8 0-14 5 6 4 12 0 14Z"/><path d="M12 18C7 19 3 15 2 9c5 .1 8 2 10 9Zm0 0c5 1 9-3 10-9-5 .1-8 2-10 9ZM5 21h14"/>',
  swords: '<path d="M3 3l4 1 11 11-3 3L4 7 3 3ZM15 19l5-5m-3 3 4 4m-5-14 4-3 1-1-.7 4-4 4M8 14l-3 3m-2 4 4-4m-4-2 6 5"/>',
  sword: '<path d="m5 19 4-4m-4-2 6 6m-3-5L17 4l4-1-1 5-9 9"/>',
  bag: '<path d="M8 3h8l-2 5c4 3 7 7 6 10-.6 3-4 3-8 3s-7.4 0-8-3c-1-3 2-7 6-10L8 3Z"/><path d="M9 8h6m-5 7c1.5-2 4-1 4 0s-2 3-4 1"/>',
  book: '<path d="M3 4c4-1 6-1 9 1 3-2 5-2 9-1v15c-4-1-6-1-9 1-3-2-5-2-9-1V4Zm9 1v15"/>',
  scroll: '<path d="M4 6a3 3 0 0 1 3-3h12a2 2 0 0 1 2 2v3h-4V5a2 2 0 0 1 2-2M5 5v13a3 3 0 0 0 3 3h8m-8 0a3 3 0 0 0 3-3v-2h8v2a3 3 0 0 1-3 3M8 8h6m-6 4h5"/>',
  settings: '<path d="m10 3-1 3-2 1-3-.2-1 3 2 2-.1 2-1.4 2.5 2.3 2.4 2.7-1 2 .8 1.2 2.4h3l.9-2.9 2-1.1 2.7.4 1-3-2-2 .1-2 1-2.4-2.2-2.3-2.6 1-2-.9L13 3Z"/><circle cx="12" cy="12" r="3"/>',
  mountain: '<path d="m2 20 7-12 4 6 3-10 6 16H2Z"/><path d="m6.5 12 2.5 1 1.5-2"/>',
  leaf: '<path d="M20 3C9 2 3 8 5 15s13 6 15-12Zm-16 18L15 9"/>',
  flame: '<path d="M12 2c2 6-4 7-1 11 2-1 3-3 4-5 6 6 5 13-3 14-7 0-11-8-6-13 0 3 2 4 3 4-2-5 4-7 3-11Z"/>',
  gem: '<path d="m12 2 7 7-2 9-5 4-6-5-1-8 7-7Zm0 0-2 8 2 12 3-12-3-8ZM5 9l5 1 5 0 4-1"/>',
  sparkle: '<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2Z"/>',
  star: '<path d="m12 3 2.3 6.2L21 10l-5 4.5 1.4 6.2-5.4-3.3-5.4 3.3L8 14.5 3 10l6.7-.8L12 3Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 7-2.5 6.5L7 17l3-7 6-3Z"/>',
  pin: '<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon: '<path d="M20.5 14a8.6 8.6 0 0 1-10.6-11A9.5 9.5 0 1 0 20.5 14Z"/>',
  volume: '<path d="M9 9H5v6h4l5 4V5l-5 4Zm8 0c2 2 2 4 0 6m3-9c4 4 4 8 0 12"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  shield: '<path d="m12 2 8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  drop: '<path d="M12 2C10 7 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z"/>',
  heart: '<path d="M12 21 4 13C-1 6 7 1 12 7c5-6 13-1 8 6l-8 8Z"/>',
  wolf: '<path d="M3 4l6 3 3-1 4 1 5-4-1 11-8 7-8-7L3 4Zm4 8 2 1m6 0 2-1m-7 4h4"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  play: '<path d="m7 3 13 9-13 9V3Z"/>',
  pause: '<path d="M8 4v16m8-16v16"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  cloud: '<path d="M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11"/><path d="m8 16 3 3 5-6"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  more: '<circle cx="4" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="20" cy="12" r="1.3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  shuffle: '<path d="M3 6h3c4 0 6 12 10 12h4m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-4m4-5 2-3h4m-3-3 3 3-3 3"/>'
};
export function ico(id, size = 20) {
  return '<svg aria-hidden="true" class="icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + (paths[id] || paths.sparkle) + '</svg>'
}
export function brand() {
  return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" class="brandmark"><g stroke="currentColor" stroke-linejoin="round"><path d="M24 2 44 13v22L24 46 4 35V13Z" stroke-width="1.2"/><path d="M24 6 40 15v18l-16 9-16-9V15Z" opacity=".35"/><path d="m10 31 10-16 5 8 4-10 10 18-15-6-14 6Z" stroke-width="1.6"/><path d="m17 24 3-1 2-4m3 4 4-5 2 5m-14 9 7-3 7 3m-10 3 3-1 4 1" stroke-width="1.4"/></g></svg>'
}
// Canonical helpers
export const esc = s => String(s).replace(/[&<>"']/g, x => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]));

export const action = (a, t, ic = '', cl = 'btn secondary', attr = '') => '<button class="' + cl + '" data-act="' + a + '" ' + attr + '>' + (ic?ico(ic, 17): '') + t + '</button>';

export const link = (id, t) => '<button class="textlink" data-nav="' + id + '">' + t + ico('right', 13) + '</button>';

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

export function timeStr(ms) {
  return new Date(ms).toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit', hour12: false})
}

export function duration(ms) {
  let n = Math.floor(ms / 1000);
  return n >= 3600?Math.floor(n / 3600) + ' giờ ' + Math.floor(n % 3600 / 60) + ' phút': n >= 60?Math.floor(n / 60) + ' phút ' + (n % 60) + ' giây': n + ' giây'
}

export const smallStat = (t, v, ic, color = 'jade') => '<div class="stat"><span class="statlabel">' + ico(ic, 16) + ' ' + t + '</span><strong class="' + color + '">' + v + '</strong></div>';

export function details(rows) {
  return '<dl class="details">' + rows.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>'
}

export const options = (m, sel) => Object.entries(m).map(([k, v]) => '<option value="' + k + '" ' + (sel === k?'selected': '') + '>' + esc(v.name) + '</option>').join('');

export function customFields(custom, prefix) {
  return '<div class="formgrid">' + Object.entries(CUSTOM).map(([k, [name, min, max, step]]) => '<label>' + name + '<input name="' + prefix + k + '" type="number" value="' + custom[k] + '" min="' + min + '" max="' + max + '" step="' + step + '" required></label>').join('') + '</div>'
}

export function dialogHead(title, sub = '') {
  return '<div class="dialoghead"><div><h2>' + title + '</h2>' + (sub?'<p>' + sub + '</p>': '') + '</div><button data-act="close" class="roundbtn" aria-label="Đóng">' + ico('x', 18) + '</button></div>'
}

export function guest(t, text, icon) {
  return '<div class="panel guest"><span class="bigicon jade">' + ico(icon, 32) + '</span><h2>' + t + '</h2><p>' + text + '</p>' + action('create', 'Khởi tạo nhân vật', 'plus', 'btn primary') + ' ' + action('slots', 'Chọn nhân vật', 'user') + '</div>'
}
// Canonical shell
export const navs = {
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

export const desc = {artifacts:'Kết duyên, ôn dưỡng và điều khiển pháp bảo riêng.',formations:'Một chiến trận và một trận hỗ trợ theo hoạt động.',companions:'Linh thú và khôi lỗi cùng tu luyện, cùng chiến đấu.',codex:'Nguồn nhận và dấu ấn của vạn vật Phàm Giới.',quests:'Nhiệm vụ ngày, tuần, hành trình và thành tựu.',resonance:'Kết hợp ngũ hành, đồng hành và Vạn Pháp.',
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

export const pageHead = (page, c) => '<header class="pagehead"><div><span class="page-kicker">PHÀM GIỚI · CĂN CƠ VỮNG ĐẠO</span><h1>' + navs[page][0] + '</h1><p>' + desc[page] + '</p></div>' + (page === 'overview'?'<span class="worldpill">' + ico('compass', 15) + 'Phàm Giới</span>': '') + '</header>';

export function sidebar(page, c, compact = false) {
  const group = (title, ids) => '<div class="navgroup"><div class="grouplabel">' + title + '</div>' + ids.map(id => '<button class="navitem ' + (page === id?'active': '') + '" data-nav="' + id + '" ' + (page === id?'aria-current="page"': '') + '>' + ico(navs[id][1], 19) + navs[id][0] + '</button>').join('') + '</div>';
  return '<aside class="sidebar">' + (compact ? '' : '<button class="brand" data-nav="overview" aria-label="Tu Tiên Phi Thăng, tổng quan">' + brand() + '<span>Tu Tiên Phi Thăng<small>NGHỊCH THIÊN TU ĐẠO</small></span></button><nav>' + group('ĐẠO QUÁN', ['overview', 'character', 'cultivate', 'dao', 'combat','world']) + group('HÀNH TRANG', ['professions','market','bag','equipment','shop','realms','achievements']) + group('VẠN PHÁP', ['artifacts','companions','formations','resonance','codex','quests']) + group('CĂN CƠ VỮNG ĐẠO', ['automation','domicile','encounters','tower','journal']) + group('HỆ THỐNG', ['log','settings']) + '</nav>') + '<div class="sidefoot"><div class="version"><i></i>V' + VERSION + '<span>Căn Cơ Vững Đạo</span></div><button class="profile" data-act="slots"><span class="avatar mini ' + (c?AVATARS[c.avatar].color: 'jade') + '">' + ico(c?AVATARS[c.avatar].icon: 'user', 21) + '</span><span><strong>' + esc(c?.name || 'Khách vãng lai') + '</strong><small>' + (c?STAGES[c.stage].name: 'Chưa có nhân vật') + '</small></span>' + ico('down', 14) + '</button></div></aside>'
}

export function topbar(page, c, light) {
  return '<div class="topbar"><div class="crumb"><span class="mobilebrand">' + brand() + '</span>' + ico('pagoda', 18) + '<span>Đạo quán</span><span class="slash">/</span><b>' + navs[page][0] + '</b></div><div class="toolrow"><span class="localstatus"><i></i>Chơi đơn</span>' + ('<span class="hunt-running"'+(c?.journey.farm.active?'':' hidden')+'>'+ico('compass',13)+' Đang săn liên tục</span>') + '<span class="tooldivider"></span><button class="roundbtn" data-act="guideOpen" aria-label="Cẩm nang tu tiên" title="Hướng dẫn chơi">' + ico('scroll', 18) + '</button><button class="roundbtn" data-act="theme" aria-label="Đổi giao diện ' + (light?'tối': 'sáng') + '" title="Đổi giao diện">' + ico(light?'moon': 'sun', 18) + '</button><button class="roundbtn" data-nav="settings" aria-label="Cài đặt" title="Cài đặt">' + ico('settings', 18) + '</button></div></div>'
}

export function mobileNav(page) {
  return '<nav class="mobile-nav" aria-label="Điều hướng di động">' + ['overview', 'cultivate', 'combat', 'bag', 'more'].map(id => '<button class="' + (page === id || id === 'more' && !['overview', 'cultivate', 'combat', 'bag'].includes(page)?'active': '') + '" ' + (id === 'more'?'data-act="more"': 'data-nav="' + id + '"') + '>' + ico(navs[id]?.[1] || 'menu', 20) + '<span>' + (navs[id]?.[0] || 'Thêm') + '</span></button>').join('') + '</nav>'
}
// Canonical guide
// Seven-step self-paced introduction, available from every screen.


export const GUIDE=[
 {title:'Sơ Nhập Tiên Môn',desc:'Đạo hiệu, linh căn, thiên phú và độ khó tạo nên lối tu hành của bạn. Mọi lựa chọn đều có điểm mạnh riêng.',page:'character',cta:'Xem nhân vật'},
 {title:'Hấp Thụ Linh Khí',desc:'Tĩnh tọa sinh tu vi liên tục. Mỗi đại cảnh giới có tỷ lệ bạo kích khác nhau; tu vi dư vẫn được giữ lại.',page:'cultivate',cta:'Đến Tu luyện'},
 {title:'Nguyên Liệu Phá Cảnh',desc:'Trong mười cấp đầu của Luyện Thể, chỉ cần đủ nguyên liệu. Bấm "Tìm nguồn" bên cạnh vật phẩm còn thiếu để đến đúng bãi săn.',page:'cultivate',cta:'Xem Đột phá'},
 {title:'Sơ Chiến Yêu Thú',desc:'Chọn đối thủ theo màu cấp bậc. Chiến đấu tính HP, MP, kỹ năng và rủi ro; nhận bảng chiến lợi phẩm sau trận.',page:'combat',cta:'Đến Chiến đấu'},
 {title:'Hành Trang Tu Tiên',desc:'Túi đồ chứa nguyên liệu, đan dược và trang bị. Đọc nguồn xuất hiện và khóa vật phẩm quý trước khi bán hoặc phân giải.',page:'bag',cta:'Mở Túi đồ'},
 {title:'Săn Liên Tục',desc:'Thiết lập số quái, điều kiện dừng, HP tối thiểu và chế độ thu thập. Vẫn có thể chuyển trang khi phiên săn đang diễn ra.',page:'combat',cta:'Xem Săn liên tục'},
 {title:'Tu Đạo Và Mục Tiêu',desc:'Rèn căn cơ, theo dõi Đạo Tâm, điều kiện đại khảo nghiệm. Khi chưa biết cần làm gì, hãy xem mục Tu luyện và nguồn nguyên liệu.',page:'dao',cta:'Vào Tu đạo'}
];
export function guideHtml(index=0){
 const i=Math.min(GUIDE.length-1,Math.max(0,index)),g=GUIDE[i];
 return dialogHead('Cẩm Nang Tu Tiên','Sơ Nhập Tiên Môn · '+(i+1)+'/'+GUIDE.length)+
 '<div class="tutorial-progress" role="progressbar" aria-valuenow="'+(i+1)+'" aria-valuemin="1" aria-valuemax="7"><i style="width:'+((i+1)/GUIDE.length*100)+'%"></i></div>'+
 '<div class="tutorial-art">'+ico(['user','lotus','mountain','swords','bag','compass','pagoda'][i],33)+'</div>'+
 '<h3>'+esc(g.title)+'</h3><p class="guide-copy">'+esc(g.desc)+'</p>'+
 '<div class="rowbuttons">'+(i? action('guidePrev','Trước','left','btn secondary'):'')+action('guideGo:'+g.page,g.cta,'compass')+action(i===GUIDE.length-1?'guideFinish':'guideNext',i===GUIDE.length-1?'Hoàn thành':'Tiếp theo','right','btn primary')+'</div>'+
 '<div class="rowbuttons">'+action('guideClose','Để sau','close','btn glass')+'</div>';
}
// Canonical ownership-view
const button=(command,label,icon='',kind='secondary')=>`<button type="button" class="btn ${kind}" data-act="${escape(command)}">${icon?ico(icon,16):''}${escape(label)}</button>`;

const readOnly=ctx=>{const w=ctx?.writerStatus||ctx?.slotInspection?.writer;return !!ctx?.readonly||!!(w?.active&&!w.mine)};

export function readOnlyBanner(ctx={}) {
  if(!readOnly(ctx))return '';
  const writer=ctx.writerStatus||ctx.slotInspection?.writer;
  return `<aside class="opt-readonly" role="status">${ico('shield',23)}<div><strong>Thẻ này đang ở chế độ chỉ xem</strong><p>${writer?.active&&!writer.mine?'Nhân vật đang được điều khiển ở thẻ khác.':'Thẻ này chưa giữ quyền ghi tiến trình.'} Chuyển quyền điều khiển để tiếp tục tại đây.</p></div>${button('storageTakeover','Chơi ở thẻ này','user')}</aside>`;
}
// Canonical session-views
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

export function combatResultView(fight){
 const loot=fight?.loot||{items:[],stones:0,qi:'0'};
 const status=fight.result==='win'?'Chiến đấu thắng lợi':fight.result==='loss'?'Thất bại trong chiến đấu':'Đã rút lui';
 return dialogHead(status,'Kết quả được ghi nhận một lần vào bản lưu.')+
 '<div class="battle-receipt"><div class="receipt-total"><span>'+ico('gem',18)+' Linh thạch <b>+'+formatN(loot.stones||0)+'</b></span><span>'+ico('lotus',18)+' Tu vi <b>+'+qiN(loot.qi||'0')+'</b></span></div>'+
 '<h3>Chiến lợi phẩm</h3>'+(loot.items?.length?'<ul>'+loot.items.map(x=>'<li>'+itemText(x)+'</li>').join('')+'</ul>':'<p>Không có vật phẩm rơi trong trận này.</p>')+
 '<p class="muted">Hạ '+(fight.kills??(fight.result==='win'?1:0))+' quái · thời lượng '+Math.ceil(fight.elapsed/1000)+' giây.</p></div>'+action('close','Tiếp tục','check','btn primary wide');
}
const escape=esc;
