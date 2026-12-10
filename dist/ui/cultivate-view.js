import {esc,guest,action,pill,meter,details,automationPriorityNote} from './helpers.js';
import {ico} from './icons.js';
import {stats,advanceInfo,cultivationCriticalInfo} from '../game/engine.js';
import {autoDefaults} from '../game/breakthrough-rules.js';
import {qiProgress} from '../game/qi-ledger.js';
import {materialName} from '../game/novice-progression.js';
import {levelTitle,potentialLevelsByQi} from '../game/realm-level.js';
import {TRIAL_ACTIONS} from '../game/ascension-trials.js';
import {fmt,pct,qiN,formatN} from '../game/data.js';
import {cultivationGuideView} from './expansion-views.js';

function noviceMaterialsView(c,a){
 if(!a.novice)return '';
 return '<section class="novice-cost"><h3>Nguyên liệu đột phá · cấp '+(c.stage?c.realmLevel+1:1)+'</h3><p>Không tiêu hao tu vi và linh thạch. Nhấn vào nguyên liệu còn thiếu để xem đúng nguồn thu thập.</p>'+
 a.materials.map(({id,count})=>{const have=c.inventory[id]||0,missing=have<count;
 return '<div class="material-row"><div><b>'+esc(materialName(id))+'</b><small> '+have+' / '+count+' '+(missing?'· Còn thiếu':'· Đã đủ')+'</small></div>'+action('locateMaterial:'+id,missing?'Tìm nguồn':'Xem nguồn','compass','btn secondary')+'</div>'}).join('')+'</section>';
}

export function cultivation(c) {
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
  ]) + cultivationGuideView(c,a) + noviceMaterialsView(c,a) + (a.ascent?.available&&!a.ascent.done?'<section class="panel spaced"><h3>Đại khảo nghiệm: '+esc(a.ascent.name)+'</h3><p>'+esc(a.ascent.reason||'Chuẩn bị kỹ lưỡng trước khi vượt thử thách.')+'</p>'+(c.dao.ascension?.active?.realm===a.ascent.realm?'<p><strong>Giai đoạn '+(a.ascent.phase+1)+'/'+a.ascent.steps+': '+esc(a.ascent.step?.[0]||'')+'</strong></p><div class="dao-actions">'+Object.entries(TRIAL_ACTIONS).filter(([key])=>key===a.ascent.step?.[1]||['guard','release','focus'].includes(key)).map(([key,label])=>action('ascChoice:'+key,esc(label),'sparkle')).join('')+'</div>':action('ascStart','Bắt đầu khảo nghiệm','sparkle','btn primary',a.ascent.ready?'':'disabled'))+'</section>':'') + action('break', 'Đột phá cảnh giới', 'sparkle', 'btn amber wide', (a.ready && !busy)?'': 'disabled') + (busy?'<p>Đột phá sẽ khả dụng khi kết thúc chiến đấu, săn quái hoặc bế quan.</p>':'') + '<div class="below">' + automationPriorityNote(c,'breakthrough') + '<label class="switchline">Tự động đột phá <input type="checkbox" data-field="autoBreak" ' + (c.autoBreak?'checked': '') + '></label><label class="lineform">Ngưỡng thành công <select data-field="threshold">' + [50, 60, 70, 80, 90, 95, 100, ...(![50, 60, 70, 80, 90, 95, 100].includes(c.threshold)?[c.threshold]: [])].map(n => '<option value="' + n + '" ' + (c.threshold === n?'selected': '') + '>' + n + '%</option>').join('') + '</select></label><p>100%: chỉ tự động khi chắc chắn; sau 10 lần thất bại hợp lệ, lần thử tiếp theo được bảo đảm nếu đủ điều kiện.</p>' + breakPlanForm(c) + '</div></section></div>'
}

function breakPlanForm(c) {
  const plan={...autoDefaults,...c.breakPlan};
  const switches=[['autoMinor','Tăng cấp'],['autoPhase','Chuyển kỳ'],['autoMajor','Đại đột phá'],['optionalPill','Dùng đan tùy chọn khi có']];
  const limits=[['minGrade','Phẩm đan tối thiểu',1,5],['stoneReserve','Linh thạch giữ lại',0,999999999],['pillReserve','Đan giữ lại',0,999999999],['qiReserve','Tu vi giữ lại khi tự đột phá',0,Number.MAX_SAFE_INTEGER],['maxRetries','Dừng sau số lần thất bại',1,100],['stopRank','Dừng tại bậc toàn cục',0,600]];
  return switches.map(([key,name])=>'<label class="switchline">'+name+'<input type="checkbox" data-plan="'+key+'" '+(plan[key]?'checked':'')+'></label>').join('')+
    limits.map(([key,name,min,max])=>'<label class="lineform">'+name+'<input type="number" data-plan="'+key+'" min="'+min+'" max="'+max+'" value="'+plan[key]+'"></label>').join('');
}
