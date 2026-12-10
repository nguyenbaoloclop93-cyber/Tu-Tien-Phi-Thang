import {esc,action,link,smallStat} from './helpers.js';
import {ico} from './icons.js';
import {ROOTS,STAGES,REALMS,ACTIVITIES,qiN,formatN} from '../game/data.js';
import {levelTitle} from '../game/realm-level.js';
import {tradeDashboard,daoHeader,summary,optimizationOverview} from './overview-sections.js';
import {logRows} from './log-view.js';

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

function recent(c, ctx) {
  const arr = c?c.logs: ctx.sessionLogs;
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('scroll', 19) + '<h2>Nhật ký gần đây</h2></span>' + link('log', 'Xem tất cả') + '</div>' + logRows(arr.slice(0, 2)) + '</section>'
}

export function overview(c, ctx) {
  return hero(c) + (c?'<div class="statgrid brief">' + smallStat('Cảnh giới', STAGES[c.stage].name, 'mountain') + smallStat('Tu vi', qiN(c.qi), 'lotus') + smallStat('Linh thạch', formatN(c.stones), 'gem', 'gold') + smallStat('Trận thắng', formatN(c.wins), 'swords', 'purple') + '</div>': '') + (c?optimizationOverview(c):'') + activities() + (c?tradeDashboard(c)+daoHeader(c)+summary(c):'') + '<div class="lowergrid">' + pathPanel(c) + recent(c, ctx) + '</div>'
}
