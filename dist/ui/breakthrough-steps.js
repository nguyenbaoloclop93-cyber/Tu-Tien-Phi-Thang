import {breakthroughPhase} from '../game/breakthrough-receipts.js';
import {advanceInfo} from '../game/engine.js';
import {levelTitle} from '../game/realm-level.js';
import {qiN,formatN} from '../game/data.js';
import {GOODS} from '../game/items.js';
import {QLABEL} from '../game/trades/state.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(command,label,disabled)=>'<button type="button" class="btn amber wide" data-act="'+esc(command)+'"'+(disabled?' disabled':'')+'>'+label+'</button>';

export function breakthroughSteps(c,quote,{busy=false,locked=false}={}){
 const grade=c.dao.breakthroughs?.prepared?.minGrade??1;
 const a=grade===1?quote:advanceInfo(c,grade),state=breakthroughPhase(c,a),disabled=busy||locked;
 const phase=state.phase,step=phase==='attempt'?2:phase==='stabilize'?3:1;
 let body;
 if(phase==='attempt'){
  body='<p>Đã chuẩn bị cho cấp kế tiếp. Kiểm tra lại chi phí ở trên trước khi thử vượt cảnh.</p>'+button('breakAttempt:'+state.prepared.id+':'+state.revision,'Thử đột phá',disabled||!a.ready)+button('break','Chuẩn bị lại',disabled||!a.ready);
 }else if(phase==='stabilize'){
  const r=state.receipt,title=levelTitle({stage:r.to.stage,realmLevel:r.to.level});
  const inputs=r.spent.inputs.map(x=>esc((GOODS[x.id]?.name||x.id)+' ×'+x.count+(x.pool==='graded'?' · '+QLABEL[x.grade]:x.pool==='loose'?' · Chưa phân phẩm':'')+(x.mark!==null?' · Đan văn '+x.mark:''))).join('; ');
  body='<p role="status">'+(r.success?'Đột phá thành công · '+esc(title):'Đột phá chưa thành. Tỷ lệ lần sau đã tăng theo quy tắc hiện tại.')+'</p><p>Đã dùng '+qiN(r.spent.qi)+' tu vi · '+formatN(r.spent.stones)+' linh thạch. Tu vi hiện có '+qiN(c.qi)+'.</p>'+(inputs?'<p>Vật phẩm đã dùng: '+inputs+'.</p>':'')+button('breakStabilize:'+r.id+':'+state.revision,'Ổn định và tiếp tục',locked);
 }else{
  body=(state.stale?'<p>Điều kiện hoặc nhân vật đã thay đổi. Chuẩn bị lại trước khi thử.</p>':'<p>Chuẩn bị để xác nhận điều kiện và chi phí cho một lần đột phá.</p>')+button('break','Chuẩn bị đột phá',disabled||!a.ready);
 }
 return '<section class="spaced" data-breakthrough-phase="'+phase+'"><h3>Đột phá · bước '+step+' / 3</h3><p class="muted">Chuẩn bị → Thử đột phá → Ổn định</p>'+body+'</section>';
}
