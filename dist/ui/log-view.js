import {action,timeStr} from './helpers.js';
import {itemText} from './item-label.js';
import {LOGS} from '../game/data.js';

export function logRows(arr, full = false) {
  const color = {system: 'blue', combat: 'gold', cultivation: 'jade', bag: 'purple', breakthrough: 'gold'};
  return arr.map(l => '<div class="logrow"><i class="eventdot ' + color[l.type] + '"></i><div><small>' + LOGS[l.type] + '</small><p>' + itemText(l.text) + '</p></div><time>' + (full?new Date(l.at).toLocaleDateString('vi-VN') + ' ': '') + timeStr(l.at) + '</time></div>').join('') || '<p class="muted empty">Chưa có hoạt động thuộc mục này.</p>'
}

export function logs(c, ctx) {
  const all=(c?.logs || ctx.sessionLogs || []).filter(l => !ctx.filter || ctx.filter === 'all' || l.type === ctx.filter),pages=Math.max(1,Math.ceil(all.length/50)),page=Math.min(pages,Math.max(1,Number(ctx.logPage)||1)),rows=all.slice((page-1)*50,page*50);
  return '<section class="panel"><div class="panelhead"><div><h2>Nhật ký hoạt động</h2><p>'+all.length+' dấu mốc · Hiển thị tối đa 50 mục mỗi trang</p></div><select aria-label="Lọc nhật ký" data-field="filter"><option value="all">Tất cả hoạt động</option>' + Object.entries(LOGS).map(([id, n]) => '<option value="' + id + '" ' + (ctx.filter === id?'selected': '') + '>' + n + '</option>').join('') + '</select></div>' + logRows(rows, true) + '<div class="rowbuttons opt-form-actions">'+(page>1?action('o:logPage:'+(page-1),'Mới hơn','right'):'')+'<small class="muted" aria-live="polite">Trang '+page+' / '+pages+'</small>'+(page<pages?action('o:logPage:'+(page+1),'Cũ hơn','right'):'')+'</div></section>'
}
