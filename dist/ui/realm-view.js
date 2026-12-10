import {pill} from './helpers.js';
import {ico} from './icons.js';
import {STAGES,REALMS} from '../game/data.js';
import {REALM_PHASES} from '../game/realm-level.js';

export function realms(c) {
  const idx = STAGES[c?.stage || 0].realm;
  return '<section class="panel"><div class="panelhead"><span class="leading">' + ico('mountain') + '<h2>Phàm Giới</h2></span>' + pill('10 đại cảnh giới · Phàm Nhân', 'layers') + '</div><div class="realmList">' + REALMS.map((n, i) => '<div class="realmrow ' + (idx === i?'current': '') + '"><span class="badgeicon">' + ico(i < idx?'check': i === idx?'compass': 'mountain', 20) + '</span><div><h3>' + n + '</h3><small>' + (i?REALM_PHASES.join(' · '): 'Khởi điểm của mọi đạo hữu') + '</small></div><span class="strongdim">' + (i < idx?'Đã đạt': i === idx?(c?'Hiện tại': 'Khởi điểm'): 'Chưa đạt') + '</span></div>').join('') + '</div></section>'
}
