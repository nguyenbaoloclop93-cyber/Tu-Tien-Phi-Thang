import {ensureProgress,settleProgress,adaptiveQuestOffers,acceptAdaptiveQuest,systemCompletion,deepAchievementView,claimDeepAchievement,collectionTrialView,startCollectionTrial,removeCollectionTrial,lifetimeProgressReport,progressionView} from '../game/pham-gioi/progress.js';
import {encounterOutcomeCatalog,challengeFailureReports,personalEncounterView,returnPersonalEncounter} from '../game/pham-gioi/challenges.js';
import {goalActionPlan,executeGoalAction} from '../game/pham-gioi/progress-plans.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../game/companions.js';
import {GOODS,GEAR} from '../game/items.js';
import {formatN,qiN} from '../game/data.js';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,disabled=false)=>'<button class="btn secondary" type="button" data-act="pgdp:'+e(id)+'" '+(disabled?'disabled':'')+'>'+e(label)+'</button>';
const panel=(title,body)=>'<section class="panel"><h2>'+e(title)+'</h2>'+body+'</section>';
const table=(head,rows)=>'<div class="tablewrap"><table><thead><tr>'+head.map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const input=(name,label,value,min,max)=>'<label>'+e(label)+'<input name="'+e(name)+'" type="number" value="'+e(value)+'" min="'+min+'" max="'+max+'" step="1" required></label>';
const link=(jump,label)=>'<button class="btn secondary" type="button" data-act="'+e(jump)+'">'+e(label)+'</button>';
function goals(c){
 const a=adaptiveQuestOffers(c),completion=systemCompletion(c),achievements=deepAchievementView(c),chains=collectionTrialView(c),report=lifetimeProgressReport(c),personal=progressionView(c).goals;
 const targets=Object.entries({pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS,gear:GEAR}).flatMap(([kind,catalog])=>Object.values(catalog).map(x=>'<option value="'+e(kind+'|'+x.id)+'">'+e(({pet:'Linh thú',puppet:'Khôi lỗi',formation:'Trận pháp',artifact:'Pháp bảo',gear:'Trang bị'}[kind])+' · '+x.name)+'</option>')).join('');
 return panel('Nhiệm vụ thích ứng hôm nay','<p>Chọn tối đa ba nhiệm vụ theo điểm yếu và đồng hành hiện tại. Đã nhận '+a.accepted+' / 3. Nhiệm vụ ghi dấu thành tựu, không thêm phần thưởng tiền.</p>'+a.offers.map(x=>'<div class="pg-goal"><h3>'+e(x.name)+'</h3><p>'+e(x.reason)+'</p>'+button('adaptive:'+x.id,x.accepted?'Đã nhận':'Nhận nhiệm vụ',x.accepted||a.accepted>=3)+'</div>').join(''))+
 panel('Thực hiện mục tiêu đang theo dõi',personal.filter(x=>x.status==='active').length?personal.filter(x=>x.status==='active').map(x=>'<div class="pg-row"><span>'+e(x.name)+' · bước '+(x.step+1)+' / '+x.steps.length+'</span>'+button('plan:'+x.id,'Xem thao tác kế tiếp')+'</div>').join(''):'<p>Thêm mục tiêu ở biểu mẫu phía trên để tạo thao tác phù hợp với điều kiện hiện tại.</p>')+
 panel('Chuỗi sưu tập và xuất chiến','<p>Sở hữu đúng đối tượng, phát triển đến mức đích rồi giành chiến thắng khi chính đối tượng đó được dùng từ đầu trận. Chứng nhận không cộng tài nguyên.</p><form id="pgdp-collection" class="pg-form"><div class="formgrid"><label>Đối tượng<select name="target">'+targets+'</select></label>'+input('level','Cấp phát triển đích',2,1,60)+input('wins','Số trận thắng cần chứng minh',1,1,20)+'</div><p>Giới hạn đích: linh thú/khôi lỗi 60, pháp bảo 30, trận pháp 10, trang bị +50.</p><button class="btn primary" type="submit">Bắt đầu chuỗi</button></form>'+chains.map(x=>'<div class="pg-goal"><h3>'+e(x.name)+'</h3><p>'+e({acquire:'Đang tìm để sở hữu',develop:'Phát triển',victory:'Chờ chiến thắng đúng cấu hình',completed:'Đã hoàn thành'}[x.phase])+' · cấp '+x.currentLevel+' / '+x.level+' · thắng '+x.wins+' / '+x.winTarget+'.</p>'+link(x.jump,'Mở hệ thống')+button('collectionRemove:'+x.id,'Bỏ theo dõi')+'</div>').join(''))+
 panel('Mức hoàn thiện Tiên Đạo Các',table(['Hệ thống','Tiến độ','Hoàn thiện'],completion.map(x=>[e(x.name),e(x.current)+' / '+e(x.target)+' '+e(x.unit),e(x.percent)+'%']))+completion.filter(x=>x.details.length).map(x=>'<details><summary>'+e(x.name)+' · xem từng mốc</summary>'+table(['Trục phát triển','Giá trị hiện tại','Mốc đã đạt'],x.details.map(d=>[e(d.name),e(d.current)+' / '+e(d.target)+' '+e(d.unit),e(d.achieved)+' / '+e(d.total)+'<br>'+e(d.milestones.join(' · '))]))+'</details>').join('')+'<p class="muted">Bí cảnh dùng mốc 25 lượt; đây là hoạt động lặp lại. Tháp Thí Luyện 120 tầng và Vấn Đạo Tháp 100 tầng là hai hệ hiện có riêng. Cộng hưởng đếm đủ sáu trục của đồ đang mặc; tẩy tủy cần cả bậc 12 và tinh khiết 100%.</p>')+
 panel('Thành tựu chuyên sâu',table(['Chứng nhận','Điều kiện','Trạng thái'],achievements.map(x=>[e(x.name),e(x.current)+' / '+e(x.target)+'<br>'+e(x.description),button('achievement:'+x.id,x.claimed?'Đã nhận':'Nhận chứng nhận',x.claimed||!x.ready)]))+'<p>Chứng nhận chỉ ghi dấu thành tựu. Chứng nhận kinh tế dùng biên nhận tự sản xuất/tăng vốn của thử thách đã hoàn thành.</p>')+
 panel('Báo cáo toàn bộ thời gian đã ghi',report.available?'<p>'+report.wins+' thắng / '+report.battles+' trận · chuỗi thắng tốt nhất '+report.bestStreak+' · sát thương mỗi giây tốt nhất '+report.bestDps+' · thành phẩm đã nhận '+report.crafted+'.</p>'+(report.qi?'<p>Tu vi đã ghi '+qiN(report.qi.gained)+'.</p>':'')+(report.economy?'<p>Thu tiền '+formatN(report.economy.income)+' LT · chi '+formatN(report.economy.expense)+' LT · ròng '+formatN(report.economy.net)+' LT.</p>':'<p>Bật sổ kinh tế ở Tài nguyên để bắt đầu báo cáo tiền.</p>')+table(['Kỷ lục mới','Giá trị','Thời điểm'],report.records.slice(0,12).map(x=>[e({dps:'Sát thương mỗi giây',streak:'Chuỗi thắng',craft:'Mẻ thành phẩm đã nhận'}[x.type]),e(x.value),e(new Date(x.at).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}))]))+'<p class="muted">'+e(report.note)+'</p>':'<p>Bắt đầu ghi nhận để giữ các tổng mới ngoài cửa sổ 90 ngày.</p>'+button('track','Bắt đầu ghi tiến trình'));
}
function tower(c){
 const outcomes=encounterOutcomeCatalog(c),failures=challengeFailureReports(c),p=personalEncounterView(c);
 return (p?panel('Khảo nghiệm đạo lộ đang giữ','<p>'+e(p.task.description)+'</p><p>Tiến độ '+e(p.current)+' / '+e(p.task.target)+' · '+e(p.reason)+'</p>'+button('returnPersonal','Dừng và nhận cơ duyên gốc')):'')+
 panel('Phân tích những lần chưa vượt tháp',failures.length?failures.slice(0,5).map(f=>'<details><summary>Tầng '+e(f.floor)+' · '+e(f.reason)+'</summary>'+(f.observed?'<p>Gây '+e(f.facts.damageDealt??'chưa ghi')+' / nhận '+e(f.facts.damageTaken??'chưa ghi')+' sát thương · '+e(f.facts.elapsed===null?'chưa ghi':f.facts.elapsed/1000)+' giây · '+e(f.facts.pills??'chưa ghi')+' đan.</p>'+table(['Nguồn sát thương của nhân vật','Số lượng'],Object.entries(f.damageSources).map(([k,n])=>[e({basic:'Đòn thường',skills:'Kỹ năng',artifact:'Pháp bảo',synergy:'Cộng hưởng',beast:'Linh thú',puppet:'Khôi lỗi',dot:'Hiệu ứng theo thời gian'}[k]||k),e(n)])):'<p>Không có kết quả khớp biên nhận; chưa suy luận số liệu trận.</p>')+f.recommendations.map(x=>'<p>'+e(x.label)+' '+link(x.jump,'Xem lựa chọn')+'</p>').join('')+'<p class="muted">'+e(f.note||'')+'</p></details>').join(''):'<p>Chưa có lần thất bại được ghi bằng phiên bản hiện tại.</p>')+
 panel('Đồ giám kết cục kỳ ngộ','<p>Đã thấy '+outcomes.seen+' / '+outcomes.total+' kết cục. '+e(outcomes.note)+'</p><details><summary>Xem cả những kết cục chưa gặp</summary>'+table(['Cơ duyên','Kết cục','Ghi nhận'],outcomes.rows.map(x=>[e(x.kindName),e(x.name),x.seen?x.count===null?'Đã gặp trong nhật ký cũ':e(x.count)+' lần':'Chưa gặp']))+'</details>');
}
export function renderPackageDProgress(c,ctx={}){return ctx.pgTab==='goals'?goals(c):ctx.pgTab==='tower'?tower(c):'';}
export function packageDProgressControls({ctx={},get,mutate,refresh,notify,show,close}={}){
 let pending=null;
 const requireCharacter=()=>{const c=get();if(!c)throw Error('Hãy chọn nhân vật.');return c;};
 async function apply(id,fn){if(ctx.readonly||(ctx.writerStatus?.active&&!ctx.writerStatus.mine))throw Error('Thẻ này chỉ có quyền xem.');if(get()?.id!==id)throw Error('Nhân vật đã thay đổi.');const r=await mutate((c,t)=>{if(c.id!==id)throw Error('Nhân vật đã thay đổi.');const value=fn(c,t);settleProgress(c,t);return value;});refresh(true);return r;}
 async function handle(command){
  if(!command.startsWith('pgdp:'))return false;const [,op,...tail]=command.split(':'),id=tail.join(':');
  if(op==='close'){pending=null;close();return true;}const c=requireCharacter();
  if(op==='plan'){
   const q=goalActionPlan(c,id);pending={characterId:c.id,goalId:id,token:q.token};
   show('<div class="dialoghead"><h2>'+e(q.name)+'</h2>'+button('close','Đóng')+'</div><div class="pg-dialog"><p><b>'+e(q.action?.label||q.reason)+'</b></p><p>Linh thạch: '+formatN(q.stones)+' · vật tư: '+(Object.entries(q.items).map(([key,n])=>e(GOODS[key]?.name||key)+' × '+n).join(', ')||'Không')+'.</p>'+(q.action?.boss?'<p>Thao tác này bắt đầu trận thử thách/Boss. Kiểm tra cấu hình và đan dược trước khi thực hiện.</p>':'')+(q.reason?'<p>'+e(q.reason)+'</p>':'')+'<ol>'+q.steps.map(s=>'<li>'+e(s.name)+' '+e(s.current)+' / '+e(s.target)+'</li>').join('')+'</ol><p class="muted">'+e(q.note||'')+'</p></div>'+button('goalConfirm','Thực hiện thao tác đã xem',!q.available),'phamgioi');return true;
  }
  if(op==='goalConfirm'){const p=pending;if(!p||p.characterId!==c.id)throw Error('Hãy xem trước lại thao tác.');await apply(c.id,(v,t)=>executeGoalAction(v,p.goalId,p.token,t));pending=null;close();notify('Đã thực hiện thao tác; mục tiêu tiếp tục theo dõi kết quả thật.');return true;}
  await apply(c.id,(v,t)=>{
   if(op==='track'){ensureProgress(v);return;}
   if(op==='adaptive')return acceptAdaptiveQuest(v,id,t);
   if(op==='achievement')return claimDeepAchievement(v,id,t);
   if(op==='collectionRemove')return removeCollectionTrial(v,id);
   if(op==='returnPersonal')return returnPersonalEncounter(v,t);
   throw Error('Thao tác tiến trình không hợp lệ.');
  });notify('Đã lưu tiến trình.');return true;
 }
 const formIds=['pgdp-collection'];
 function submit(form){const c=requireCharacter(),cid=c.id,d=new FormData(form),[kind,targetId]=String(d.get('target')||'').split('|');const request={kind,targetId,level:Number(d.get('level')),wins:Number(d.get('wins'))};return async()=>{await apply(cid,(v,t)=>startCollectionTrial(v,request,t));notify('Đã bắt đầu chuỗi sở hữu, phát triển và chiến thắng.');};}
 function change(input){
  if(input.form?.id!=='pgdp-collection'||input.name!=='target')return false;
  const kind=String(input.value).split('|')[0],field=input.form.elements.namedItem('level'),cap={pet:60,puppet:60,formation:10,artifact:30,gear:50}[kind];
  if(field&&cap){field.max=String(cap);field.value=String(Math.min(cap,Math.max(1,Number(field.value)||2)));}return true;
 }
 return {handle,submit,formIds,change};
}
