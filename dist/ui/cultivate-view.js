import {esc,guest,action,pill,meter,details} from './views.js';
import {ico} from './icons.js';
import {offer} from '../game/dao-play.js';
import {advanceInfo,breakthroughBusy} from '../game/engine.js';
import {autoDefaults} from '../game/breakthrough-rules.js';
import {qiProgress} from '../game/qi-ledger.js';
import {materialName} from '../game/novice-progression.js';
import {levelTitle,potentialLevelsByQi} from '../game/realm-level.js';
import {TRIAL_ACTIONS} from '../game/ascension-trials.js';
import {fmt,pct,qiN,formatN,REALMS} from '../game/data.js';
import {cultivationPillView} from './cultivation-pill-views.js';
import {cultivationQuote} from '../game/cultivation-quote.js';
import {breakthroughSteps} from './breakthrough-steps.js';
import {breakthroughPhase} from '../game/breakthrough-receipts.js';
import {innate} from '../game/stats.js';

function cultivationStatus(c,a,ctx,{busy,pausedForWork}){
 const phase=breakthroughPhase(c,a);
 if(ctx.breakthroughPending===c.id)return pill('Đang đột phá','sparkle','violet');
 if(phase.phase==='stabilize'){
   return phase.receipt.success?pill('Đột phá thành công','check','jade'):pill('Đột phá thất bại','info','red');
 }
 if(a.final)return pill('Đã đạt đỉnh Phàm Giới','mountain','gold');
 if(a.ready&&!busy)return pill('Đủ điều kiện đột phá','sparkle','gold');
 if(busy&&a.ready)return pill('Chờ kết thúc hoạt động','info','gold');
 if(!c.training)return pill('Chưa tu luyện','pause','slate');
 if(pausedForWork)return pill('Tu luyện đang tạm dừng','pause','slate');
 if(!a.novice&&a.need>0n&&BigInt(c.qi)>=a.need)return pill('Thiếu điều kiện đột phá','info','red');
 if(!a.novice&&a.need>0n&&BigInt(c.qi)*10n>=a.need*9n)return pill('Sắp đủ tu vi','sparkle','gold');
 return pill('Đang hấp thụ linh khí','lotus','jade');
}

function noviceMaterialsView(c,a){
 if(!a.novice)return '';
 return '<section class="spaced" data-novice-materials><h3>Nguyên liệu đột phá · cấp '+(c.stage?c.realmLevel+1:1)+'</h3><p>Không tiêu hao tu vi và linh thạch. Nhấn vào nguyên liệu còn thiếu để xem đúng nguồn thu thập.</p>'+
 a.materials.map(({id,count})=>{const have=c.inventory[id]||0,missing=have<count,locked=!!c.journey?.locked?.[id];
 return '<div class="sys-row"><div><b>'+esc(materialName(id))+'</b><small> '+have+' / '+count+' '+(locked?'· Đã khóa':missing?'· Còn thiếu':'· Đã đủ')+'</small></div>'+(locked?action('preparationSource:'+id,'Mở khóa','bag','btn secondary'):action('codexItem:goods:'+id,missing?'Tìm nguồn':'Xem nguồn','compass','btn secondary'))+'</div>'}).join('')+'</section>';
}

export function cultivation(c,ctx={}) {
  if (!c)return guest('Bắt đầu tu luyện', 'Chọn linh căn và thiên phú để bắt đầu tích lũy tu vi theo thời gian thực.', 'lotus');
  const locked=!!ctx.readonly||ctx.writerStatus?.mine===false;
  const busy = breakthroughBusy(c),trialBusy=busy||!!c.battle||c.journey.farm.active;
  const a = advanceInfo(c,c.dao.breakthroughs?.prepared?.minGrade??1),quote=cultivationQuote(c);
  const dismissed=ctx.breakthroughDismissed?.owner===c.id&&ctx.breakthroughDismissed.id===c.dao.breakthroughs?.prepared?.id;
  const baseCritical=quote.baseCritical,effectiveRate=quote.rate,effectiveChance=quote.critical.chance,effectiveBonus=quote.critical.bonus;
  const pausedForWork=!!c.trades.mine||c.trades.queue.find(z=>['RUNNING','QUEUED'].includes(z.status))?.mode==='active';
  return '<div class="twogrid"><section class="panel focuspanel jade"><span class="eyebrow">THANH VÂN SƠN</span><img class="focusart" src="./assets/crystal.webp" alt=""><h2>Tĩnh tọa</h2>' + cultivationStatus(c,a,ctx,{busy:!!busy,pausedForWork}) + '<p>' + (c.training?(pausedForWork?'Tu luyện đang tạm ngưng trong lúc khai khoáng hoặc sản xuất chủ động. Tiến trình tiếp tục khi hoạt động kết thúc.':'Tự luyện liên tục khi chiến đấu, săn quái, bế quan và ngoại tuyến. Tu vi dư được giữ cho những lần đột phá tiếp theo.'): 'Tĩnh tâm để hấp thu linh khí thiên địa.') + '</p>' + '<div class="metricrow"><span>Tu vi tích lũy</span><b>' + qiN(c.qi) + ' / cần ' + qiN(a.need) + '</b></div>' + meter(qiProgress(c,a.need),100) + '<div class="metricrow"><span>Tốc độ</span><b>+' + fmt(effectiveRate) + ' tu vi/giây</b></div><div class="metricrow"><span>Bạo kích tu vi</span><b>' + fmt(effectiveChance) + '% · +' + fmt(effectiveBonus) + '% khi bạo kích</b></div>' + '<div class="metricrow"><span>Hệ số tu luyện hiện tại</span><b>×' + fmt(effectiveRate/innate(c).rate) + '</b></div>' + (quote.rateBps||effectiveChance!==baseCritical.chance||effectiveBonus!==baseCritical.bonus?'<p class="muted">Đã tính linh đan đang có hiệu lực. Cơ sở: '+fmt(quote.baseRate)+' tu vi/giây · '+baseCritical.chance+'% bạo kích, +'+baseCritical.bonus+'% tu vi khi bạo kích.</p>':'') + action('train', c.training?'Tạm dừng': 'Bắt đầu tu luyện', c.training?'pause': 'play', 'btn primary wide',locked?'disabled':'') + '</section><section class="panel"><div class="panelhead"><span class="leading">' + ico('mountain') + '<h2>Đột phá</h2></span></div><h3>' + levelTitle(c) + '</h3>' + details([
    ['Tầng hiện tại', formatN(c.realmLevel)],
    ['Cảnh giới tiếp theo', a.final?'Đã đạt đỉnh Phàm Giới': levelTitle(a.next)],
    ['Căn cơ', formatN(c.dao.foundation)],
    ['Đạo tâm', 'Kiên định ' + formatN(c.dao.resolve) + ' · Minh tâm ' + formatN(c.dao.mind) + ' · Tâm ma ' + formatN(c.dao.demons)],
    ...(a.ascent?.available?[['Đại khảo nghiệm',a.ascent.name + (a.ascent.done?' · Đã hoàn thành':' · Chưa hoàn thành')],['Điều kiện khảo nghiệm',a.ascent.ready?'Đạt điều kiện tinh thần':esc(a.ascent.reason)]]:[]),
    ['Tỷ lệ thành công', a.final?'—': a.novice?'100% · không cần tu vi/linh thạch':fmt(a.chance) + '%'],
    ...(!a.minor && !a.novice && !a.final && c.stage ? [['Cơ sở / bồi dưỡng / đan', [a.components.base,a.components.build,a.components.pill].map(fmt).join(' / ')],['Độ khó / phạt / bảo hiểm',[a.components.difficulty,-a.components.penalty,a.components.pity].map(fmt).join(' / ')]] : []),
    ...(a.id && !a.novice && !a.final ? [['Đan cần dùng',a.name + (a.grade ? ' · có thể dùng' : ' · còn thiếu hoặc đã khóa')]] : []),
    ['Linh thạch cần dùng', a.final?'—':a.novice?'Không cần trong 10 cấp đầu':formatN(a.cost) + ' / hiện có ' + formatN(c.stones)],
    ['Tu vi còn sau thành công', a.final?'—':a.novice?qiN(c.qi):qiN(BigInt(c.qi)>=a.need?BigInt(c.qi)-a.need:0n)],
    ['Tu vi đang dư so với ngưỡng', a.final?'Tiếp tục tích lũy tại cấp 600':qiN(BigInt(c.qi)>a.need?BigInt(c.qi)-a.need:0n)],
    ['Số cấp đủ tu vi', a.final?'Đã viên mãn cấp 600':potentialLevelsByQi(c)+' cấp (chưa tính đan, linh thạch, căn cơ và xác suất)'],
    ...(!a.novice && !a.final && !a.minor && c.failures>0 ? [['Bảo hiểm thất bại', String(Math.min(c.failures,10)) + '/10 lần; ' + (c.failures>=10?'lần sau được bảo đảm nếu đủ điều kiện':'còn '+(10-c.failures)+' lần để đạt bảo đảm')]]:[]),
    ...(!a.novice && c.dao.foundationMode==='perfect'?[['Chuẩn bị',a.prepared?'Đã chuẩn bị ở cảnh giới này':'Tĩnh tâm miễn phí 30 giây hoặc hoàn tất ngộ đạo']]:[]),
    ['Khi thất bại',a.novice||a.minor?'Bước này thành công chắc chắn khi đủ điều kiện':'Chỉ mất ' + pct(a.loss) + ' của ngưỡng tu vi đột phá và phí đột phá']
  ]) + cultivationGuideView(c,a,locked) + noviceMaterialsView(c,a) + (a.ascent?.available&&!a.ascent.done?'<section class="panel spaced"><h3>Đại khảo nghiệm: '+esc(a.ascent.name)+'</h3><p>'+esc(a.ascent.reason||'Chuẩn bị kỹ lưỡng trước khi vượt thử thách.')+'</p>'+(c.dao.ascension?.active?.realm===a.ascent.realm?'<p><strong>Giai đoạn '+(a.ascent.phase+1)+'/'+a.ascent.steps+': '+esc(a.ascent.step?.[0]||'')+'</strong></p><div class="dao-actions">'+Object.entries(TRIAL_ACTIONS).filter(([key])=>key===a.ascent.step?.[1]||['guard','release','focus'].includes(key)).map(([key,label])=>action('ascChoice:'+key,esc(label),'sparkle','btn secondary',trialBusy||locked?'disabled':'')).join('')+'</div>':action('ascStart','Bắt đầu khảo nghiệm','sparkle','btn primary',a.ascent.ready&&!trialBusy&&!locked?'':'disabled'))+'</section>':'') + breakthroughSteps(c,a,{busy:!!busy,locked,comparison:ctx.breakthroughComparison,dismissed,dismissEffect:ctx.breakthroughEffect!=='off'}) + (busy?'<p>Đột phá sẽ khả dụng khi kết thúc chiến đấu, săn quái, bế quan, khai khoáng hoặc sản xuất chủ động.</p>':'') + '<div class="below">' + (c.optimization?.automation.enabled?'<p class="muted">Thiên Cơ đang giữ quyền điều phối. Tác vụ đột phá phải được bật trong Thiên Cơ và tuân theo ngân sách đã đặt.</p>':'') + '<label class="switchline">Tự động đột phá <input type="checkbox" data-field="autoBreak" ' + (c.autoBreak?'checked': '') + (locked?' disabled':'') + '></label><label class="lineform">Ngưỡng thành công <select data-field="threshold" '+(locked?'disabled':'')+'> ' + [50, 60, 70, 80, 90, 95, 100, ...(![50, 60, 70, 80, 90, 95, 100].includes(c.threshold)?[c.threshold]: [])].map(n => '<option value="' + n + '" ' + (c.threshold === n?'selected': '') + '>' + n + '%</option>').join('') + '</select></label><p>100%: chỉ tự động khi chắc chắn; sau 10 lần thất bại hợp lệ, lần thử tiếp theo được bảo đảm nếu đủ điều kiện.</p>' + breakPlanForm(c,locked) + '</div></section></div>' + cultivationPillView(c,ctx)
}

function breakPlanForm(c,locked) {
  const plan={...autoDefaults,...c.breakPlan};
  const switches=[['autoMinor','Tăng cấp'],['autoPhase','Chuyển kỳ'],['autoMajor','Đại đột phá'],['optionalPill','Dùng đan tùy chọn khi có']];
  const limits=[['minGrade','Phẩm đan tối thiểu',1,5],['stoneReserve','Linh thạch giữ lại',0,999999999],['pillReserve','Đan giữ lại',0,999999999],['qiReserve','Tu vi giữ lại khi tự đột phá',0,Number.MAX_SAFE_INTEGER],['maxRetries','Dừng sau số lần thất bại',1,100],['stopRank','Dừng tại bậc toàn cục',0,600]];
  return switches.map(([key,name])=>'<label class="switchline">'+name+'<input type="checkbox" data-plan="'+key+'" '+(plan[key]?'checked':'')+(locked?' disabled':'')+'></label>').join('')+
    limits.map(([key,name,min,max])=>'<label class="lineform">'+name+'<input type="number" data-plan="'+key+'" min="'+min+'" max="'+max+'" value="'+plan[key]+'"'+(locked?' disabled':'')+'></label>').join('');
}

function cultivationGuideView(c,a,locked){
  const p=a.guidance.practice,f=p.foundation,calm=offer(c,'calm','');
  const checklist=a.guidance.checklist.map(x=>'<div class="sys-row '+(x.met?'done':'')+'"><div><b>'+esc(x.label)+'</b><small>'+esc(x.current)+' / '+esc(x.target)+'</small></div>'+(x.met?pill('Đã đủ','check'):action('preparationSource:'+x.id,esc(x.source.label),'compass'))+'</div>').join('');
  return '<section class="panel spaced" data-cultivation-guide><h3>Chuẩn bị cho lần đột phá này</h3>'+
    (a.final?'<p>Đã đạt giới hạn Phàm Giới. Tu vi dư tiếp tục được bảo toàn.</p>':'<div class="sys-list">'+checklist+'</div>')+
    '<p>'+esc(p.description)+'</p><p>Tĩnh tâm 30 giây: kiên định +'+p.resolveGain+', minh tâm +'+p.mindGain+', giảm '+p.demonReduction+' tâm ma.</p>'+
    (f.complete?'<p>Căn cơ đã hoàn thiện.</p>':'<p>Căn cơ '+f.current+' → '+f.target+': cần kiên định '+f.resolve+', minh tâm '+f.mind+(f.realmReady?'':', đạt '+esc(REALMS[f.realm]))+'. Khoảng '+f.sessions+' phiên thực hành ở chỉ số hiện tại.</p>')+
    (a.guidance.preparationSessions?'<p>Đại khảo nghiệm cần thêm khoảng <b>'+a.guidance.preparationSessions+' phiên / '+a.guidance.preparationSeconds+' giây</b> tĩnh tâm.</p>':'')+
    '<div class="rowbuttons">'+action('preparationCalm','Tĩnh tâm miễn phí 30 giây','lotus','btn primary',calm.condition||locked?'disabled':'')+action('preparationMode','Chọn cách đột phá','compass')+'</div>'+
    (calm.condition?'<p class="muted">'+esc(calm.condition)+'</p>':'')+
    '<p>'+esc(a.guidance.mode.description)+'</p><p>Căn cơ và đạo tâm hỗ trợ chỉ số, xác suất và đại khảo nghiệm; các cấp nhỏ không bị khóa bởi chúng.</p></section>';
}
