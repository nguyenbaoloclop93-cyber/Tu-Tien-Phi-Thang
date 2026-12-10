import {ico,brand} from './icons.js';
import {esc} from './helpers.js';
import {VERSION,STAGES,AVATARS} from '../game/data.js';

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
