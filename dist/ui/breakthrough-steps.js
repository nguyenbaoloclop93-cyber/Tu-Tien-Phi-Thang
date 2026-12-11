import {breakthroughPhase} from '../game/breakthrough-receipts.js';
import {advanceInfo} from '../game/engine.js';
import {levelTitle} from '../game/realm-level.js';
import {qiN,formatN,fmt,pct} from '../game/data.js';
import {GOODS} from '../game/items.js';
import {QLABEL} from '../game/trades/state.js';
import {AREAS} from '../game/world.js';
import {areaOpen} from '../game/combat.js';
import {realmCredit} from '../game/dao-state.js';
import {stats,power} from '../game/stats.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(command,label,disabled)=>'<button type="button" class="btn amber wide" data-act="'+esc(command)+'"'+(disabled?' disabled':'')+'>'+label+'</button>';

function comparisonTable(comparison,caption){
 const fields=[['hp','Sinh lực'],['mana','Linh lực'],['atk','Công kích'],['def','Phòng ngự'],['rate','Tu vi mỗi giây'],['power','Lực chiến']];
 return '<div class="breakthrough-comparison"><table><caption>'+caption+'</caption><thead><tr><th scope="col">Chỉ số</th><th scope="col">Trước</th><th scope="col">Sau</th><th scope="col">Thay đổi</th></tr></thead><tbody>'+
  fields.map(([key,label])=>{
   const from=comparison.before[key],to=comparison.after[key],delta=to-from;
   return '<tr><th scope="row">'+label+'</th><td>'+fmt(from)+'</td><td>'+fmt(to)+'</td><td>'+(delta>0?'+':'')+fmt(delta)+'</td></tr>';
  }).join('')+'</tbody></table></div>';
}

function unlockedAreas(before,after){
 return Object.values(AREAS).filter(area=>areaOpen(after,area)&&!areaOpen(before,area)).map(area=>esc(area.name));
}

export function breakthroughForecast(c,a){
 if(!a.next||!a.ready)return null;
 const after={...c,...a.next,dao:{...c.dao}};
 if(!a.novice&&!a.minor){
  realmCredit(after);
  if(after.dao.foundationMode==='perfect')after.dao.foundation=Math.min(5,after.dao.foundation+1);
  if(after.dao.foundationMode==='steady')after.dao.resolve=Math.min(100,after.dao.resolve+2);
 }
 const measure=character=>{
  const values=stats(character,c.lastAt);
  return {...values,power:power(values)};
 };
 return {before:measure(c),after:measure(after),areas:after.stage===c.stage?[]:unlockedAreas(c,after)};
}

const areaList=(areas,label)=>areas.length?'<p><strong>'+label+'</strong> '+areas.join(', ')+'.</p>':'';

export function breakthroughSteps(c,quote,{busy=false,locked=false,comparison,dismissEffect=false,dismissed=false}={}){
 const grade=c.dao.breakthroughs?.prepared?.minGrade??1;
 const a=grade===1?quote:advanceInfo(c,grade),state=breakthroughPhase(c,a),disabled=busy||locked;
 const phase=state.phase,step=phase==='attempt'?2:phase==='stabilize'?3:1;
 let body;
 if(phase==='attempt'){
  if(dismissed)return '<section class="spaced"><button type="button" class="btn secondary" data-act="breakReview">Xem lại xác nhận đột phá</button></section>';
  const forecast=breakthroughForecast(c,a);
  const materials=a.novice?a.materials.map(({id,count})=>esc(GOODS[id]?.name||id)+' ×'+count).join(', '):'';
  const grades=a.id&&!a.novice&&!a.minor&&a.grade>0?'<details class="fold"><summary>Chọn phẩm đan hỗ trợ</summary><p>Lần xác nhận sẽ dùng một viên đạt phẩm đã chọn.</p><div class="rowbuttons">'+
   [1,2,3,4,5].filter(g=>g===1||(c.trades.qualities[a.id]?.[g]||0)>0).map(g=>button('breakGrade:'+g,'Tối thiểu '+esc(QLABEL[g]),busy||locked||g===grade)).join('')+'</div></details>':'';
  body='<p><strong>Thiên Đạo Đột Phá</strong> · '+esc(levelTitle(c))+' → '+esc(levelTitle(a.next))+'</p>'+
   '<p>'+fmt(a.chance)+'% thành công · '+qiN(a.need)+' tu vi · '+formatN(a.novice?0:a.cost)+' linh thạch'+(a.id&&!a.novice&&a.grade?' · '+esc(a.name)+' ('+esc(QLABEL[a.grade])+')':'')+'</p>'+
   (materials?'<p>Nguyên liệu '+materials+'.</p>':'')+
   '<p>Căn cơ '+formatN(c.dao.foundation)+' · Kiên định '+formatN(c.dao.resolve)+' · Minh tâm '+formatN(c.dao.mind)+'.</p>'+
   (a.novice||a.minor?'':'<p>Khi thất bại, mất phí đột phá và '+pct(a.loss)+' ngưỡng tu vi.</p>')+
   (forecast?comparisonTable(forecast,'Dự kiến khi đột phá thành công')+areaList(forecast.areas,'Khu vực dự kiến mở'):'')+grades+
   button('breakAttempt:'+state.prepared.id+':'+state.revision,'Thử đột phá',disabled||!a.ready)+
   '<div class="rowbuttons"><button type="button" class="btn secondary" data-act="preparationMode">Chuẩn bị thêm</button><button type="button" class="btn secondary" data-act="breakClose">Đóng xác nhận</button></div>';
 }else if(phase==='stabilize'){
  const r=state.receipt,title=levelTitle({stage:r.to.stage,realmLevel:r.to.level});
  const inputs=r.spent.inputs.map(x=>esc((GOODS[x.id]?.name||x.id)+' ×'+x.count+(x.pool==='graded'?' · '+QLABEL[x.grade]:x.pool==='loose'?' · Chưa phân phẩm':'')+(x.mark!==null?' · Đan văn '+x.mark:''))).join('; ');
  body='<p role="status">'+(r.success?'<strong>Thiên Đạo Chúc Mừng</strong> · Đột phá thành công · '+esc(title):'Đột phá chưa thành. Tỷ lệ lần sau đã tăng theo quy tắc hiện tại.')+'</p><p>Đã dùng '+qiN(r.spent.qi)+' tu vi · '+formatN(r.spent.stones)+' linh thạch. Tu vi hiện có '+qiN(c.qi)+'.</p>'+(inputs?'<p>Vật phẩm đã dùng: '+inputs+'.</p>':'')+
   (r.success&&comparison?.ownerId===r.ownerId&&comparison.id===r.id?comparisonTable(comparison,'Chỉ số ghi nhận khi thành công'):'')+
   (r.success&&r.from.stage!==r.to.stage?areaList(unlockedAreas({...c,stage:r.from.stage},c),'Khu vực vừa mở'):'')+
   (r.success&&dismissEffect?'<button type="button" class="btn secondary" data-act="breakFxDismiss">Đóng hiệu ứng</button>':'')+
   button('breakStabilize:'+r.id+':'+state.revision,'Ổn định và tiếp tục',locked);
 }else{
  body=(state.stale?'<p>Điều kiện hoặc nhân vật đã thay đổi. Chuẩn bị lại trước khi thử.</p>':'<p>Chuẩn bị để xác nhận điều kiện và chi phí cho một lần đột phá.</p>')+button('break','Chuẩn bị đột phá',disabled||!a.ready);
 }
 return '<section class="spaced" data-breakthrough-phase="'+phase+'"><h3>Đột phá · bước '+step+' / 3</h3><p class="muted">Chuẩn bị → Thử đột phá → Ổn định</p>'+body+'</section>';
}
