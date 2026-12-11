import {masterArtThumb} from './master-art.js';
import {esc,action,pill,duration} from './views.js';
import {ico} from './icons.js';
import {REALMS,STAGES,qiN} from '../game/data.js';
import {QLABEL} from '../game/trades/state.js';
import {CULTIVATION_PILLS,PILL_QUALITY,cultivationPillEffect,cultivationPillGradeCount,previewCultivationPill} from '../game/cultivation-pills.js';

export const CULTIVATION_PILL_FAMILIES={fixed_exp:'Tu vi tức thời',time_rate:'Tốc độ tu luyện',crit_rate:'Bạo kích tu vi'};
const percent=bps=>(bps/100).toLocaleString('vi-VN',{maximumFractionDigits:2})+'%';
const attr=disabled=>disabled?'disabled':'';

function buffSummary(buff,label){
 if(!buff)return '<span>'+label+': chưa có hiệu lực</span>';
 const p=CULTIVATION_PILLS.find(p=>p.id===buff.id);
 return '<span><b>'+esc(p?.name||label)+'</b> · +'+percent(buff.bonusBps)+' · còn '+duration(buff.durationRemainingMs)+' tu luyện</span>';
}

function pillCard(c,p,grade,revision,locked){
 const quantity=cultivationPillGradeCount(c,p.id,grade),effect=cultivationPillEffect(c,p.id,grade);
 const ready=previewCultivationPill(c,p.id,grade),reserve=c.cultivationPills?.auto.reserves[p.id+':'+grade]||0;
 const description=p.effectType==='fixed_exp'?'Nhận khoảng '+percent(effect.bonusBps)+' ngưỡng tu vi của cấp hiện tại.':
  p.effectType==='time_rate'?'Tốc độ tu luyện +'+percent(effect.bonusBps)+' trong '+duration(effect.durationMs)+' tu luyện.':
  'Bạo kích tu vi +'+percent(effect.bonusBps)+' xác suất; nhận ×'+(effect.critMultBps/10000).toLocaleString('vi-VN')+' tu vi khi bạo kích, trong '+duration(effect.durationMs)+' tu luyện.';
 const held=PILL_QUALITY.map(q=>QLABEL[q.grade]+': '+cultivationPillGradeCount(c,p.id,q.grade)).join(' · ');
 return '<article class="panel spaced" data-cultivation-pill="'+p.id+'"><div class="panelhead"><span class="leading">'+masterArtThumb('item',p.id,48)+'<h3>'+esc(p.name)+'</h3></span>'+pill(esc(REALMS[p.realm]),'mountain')+'</div>'+
  '<p>'+esc(description)+'</p><p>'+esc(QLABEL[grade])+' · Đan độc +'+effect.poisonDelta+' · Kháng dòng hiện tại '+effect.resistanceHalf+'%</p>'+
  '<p class="muted">'+esc(held)+'</p>'+
  (ready.ok&&p.effectType==='fixed_exp'?'<p>Nhận ngay <b>'+qiN(ready.gain)+'</b> tu vi'+(BigInt(ready.wasted)>0n?' · '+qiN(ready.wasted)+' tu vi vượt ngưỡng sẽ không được nhận':'')+'.</p>':'')+
  (!ready.ok?'<p class="muted">'+esc(ready.message)+'</p>':'')+
  '<div class="rowbuttons">'+action('pillUse:'+p.id+':'+grade+':'+revision,'Dùng 1 viên · còn '+quantity,'flame','btn primary',attr(locked||!ready.ok))+
  action('pillSource:'+p.id,'Nguồn nhận','compass')+action('pillCraft:'+p.id,'Luyện đan','layers')+'</div>'+
  '<div class="sys-row"><span>Giữ lại '+reserve+' viên '+esc(QLABEL[grade])+'</span><div class="rowbuttons">'+
  action('pillReserve:'+p.id+':'+grade+':-1:'+revision,'−1','','btn secondary',attr(locked||reserve===0))+
  action('pillReserve:'+p.id+':'+grade+':1:'+revision,'+1','','btn secondary',attr(locked||reserve===999999999))+'</div></div></article>';
}

export function cultivationPillView(c,ctx={}){
 const ui=ctx.cultivationPill||{},family=Object.hasOwn(CULTIVATION_PILL_FAMILIES,ui.family)?ui.family:'fixed_exp';
 const grade=Number.isInteger(ui.grade)&&ui.grade>=0&&ui.grade<=5?ui.grade:2;
 const realm=STAGES[c.stage].realm,s=c.cultivationPills,revision=s?.revision||0,locked=!!ctx.readonly||ctx.writerStatus?.mine===false;
 const all=ui.all===true,enabled=s?.auto.enabled===true,allowRare=s?.auto.allowRare===true;
 const fixedUsed=s?.fixedKey===realm+':'+c.realmLevel?s.fixedUsed:0;
 const pills=CULTIVATION_PILLS.filter(p=>p.effectType===family&&(all||p.realm===realm));
 return '<section class="panel spaced" data-cultivation-pills><div class="panelhead"><span class="leading">'+ico('flame')+'<h2>Đan Các</h2></span>'+pill('30 linh đan · 6 phẩm chất','layers')+'</div>'+
  '<p>Linh đan cùng đại cảnh giới hỗ trợ tu vi, tốc độ và bạo kích. Mỗi cấp dùng tối đa 5 viên tu vi tức thời; hiệu lực theo thời gian chỉ giảm khi thực sự tu luyện.</p>'+
  '<div class="rowbuttons">'+Object.entries(CULTIVATION_PILL_FAMILIES).map(([key,label])=>action('pillFamily:'+key,label,'',key===family?'btn primary':'btn secondary','aria-pressed="'+(key===family)+'"')).join('')+'</div>'+
  '<div class="rowbuttons spaced" aria-label="Phẩm chất linh đan">'+PILL_QUALITY.map(q=>action('pillGrade:'+q.grade,QLABEL[q.grade]+' · '+q.percent+'%','',q.grade===grade?'btn primary':'btn secondary','aria-pressed="'+(q.grade===grade)+'"')).join('')+'</div>'+
  '<div class="sys-row"><span>'+esc(REALMS[realm])+' · Tu vi tức thời '+fixedUsed+'/5 · Đan độc '+c.trades.poison+'/100</span>'+action('pillCatalog:'+(all?'current':'all'),all?'Chỉ cảnh giới hiện tại':'Xem cả 10 cảnh giới','book')+'</div>'+
  '<div class="sys-list">'+buffSummary(s?.rateBuff,'Tốc độ')+buffSummary(s?.critBuff,'Bạo kích')+'</div>'+
  '<div class="rowbuttons spaced">'+action('pillAuto:'+(enabled?0:1)+':'+revision,enabled?'Tắt tự dùng linh đan':'Bật tự dùng linh đan','settings',enabled?'btn primary':'btn secondary',attr(locked))+
  action('pillRare:'+(allowRare?0:1)+':'+revision,allowRare?'Cực phẩm / Hoàn mỹ: đã cho phép':'Cực phẩm / Hoàn mỹ: đang giữ lại','star','btn secondary',attr(locked))+'</div>'+
  '<p class="muted">Tự dùng đang '+(enabled?'bật':'tắt')+'. Chỉ dùng khi tu luyện ngoài trận, tôn trọng vật phẩm được bảo vệ và số lượng giữ lại. Tạm dừng khi đan độc đạt 30; không thay hiệu lực đang chạy hoặc dùng tu vi tức thời vượt ngưỡng.</p>'+
  (pills.length?pills.map(p=>pillCard(c,p,grade,revision,locked)).join(''):'<p>Đạt Luyện Thể để dùng linh đan. Có thể xem cả 10 cảnh giới và tìm nguồn nguyên liệu ngay bây giờ.</p>')+'</section>';
}
