import {ico} from './icons.js';
import {CUSTOM} from '../game/data.js';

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
