import {workflowSnapshot,workflowFromTemplate,startWorkflow,makeWorkflow,WORKFLOW_TEMPLATES} from '../game/pham-gioi/workflows.js';
import {workflowPolicy} from '../game/pham-gioi/workflow-policy.js';
import {simulateWorkflowPlan,compareWorkflowPlans} from '../game/pham-gioi/workflow-simulation.js';
import {AREAS} from '../game/world.js';
import {formatN} from '../game/data.js';
const e=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const button=(id,label)=>'<button type="button" class="btn secondary" data-act="pgd:'+e(id)+'">'+e(label)+'</button>';
const input=(id,label,value,type='number',extra='')=>'<label>'+e(label)+'<input name="'+id+'" type="'+type+'" value="'+e(value)+'" '+extra+'></label>';
const select=(id,label,rows,value)=>'<label>'+e(label)+'<select name="'+id+'">'+rows.map(([k,v])=>'<option value="'+e(k)+'" '+(k===value?'selected':'')+'>'+e(v)+'</option>').join('')+'</select></label>';
const panel=(title,body)=>'<section class="panel pg-panel"><h2>'+e(title)+'</h2>'+body+'</section>';
const table=(heads,rows)=>'<div class="tablewrap"><table><thead><tr>'+heads.map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const form=(id,title,body,label)=>panel(title,'<form id="pgd-'+id+'" class="pg-form"><div class="formgrid">'+body+'</div><button type="submit" class="btn primary">'+e(label)+'</button></form>');
const choices=Object.values(WORKFLOW_TEMPLATES).map(x=>[x.id,x.name]);
export function renderPackageD(c){
 const p=workflowSnapshot(c).active,r=p?.report;
 const setup=select('template','Mẫu chính',choices,'supplies')+input('target','Mục tiêu chính',5)+select('second','Bước độc lập thứ hai',[['','Không thêm'],...choices],'')+input('secondTarget','Mục tiêu bước độc lập',5)+select('area','Khu vực săn',Object.values(AREAS).filter(a=>a.stage<=c.stage).map(a=>[a.id,a.name]),c.journey.area)+input('hours','Thời hạn toàn kế hoạch (giờ)',1,'number','min="1" max="720"')+
 select('priority','Cách xếp ưu tiên',[['fixed','Giữ ưu tiên đã đặt'],['needs','Ưu tiên thiếu hụt lớn và tác vụ sẵn sàng']],'fixed')+select('fallback','Dự phòng khi bị chặn',[['','Chờ nguyên trạng'],['AUTO-11','Nhận phần đã hoàn tất'],['AUTO-01','Bật tu luyện ổn định'],['AUTO-06','Dùng đan hồi máu nếu chạm ngưỡng']],'')+input('afterBlocked','Số chu kỳ chờ trước dự phòng',2,'number','min="1" max="20"')+input('fallbackRuns','Tối đa lần dự phòng',5,'number','min="1" max="100"')+
 '<label class="pg-check"><input type="checkbox" name="scheduled"> Chỉ mở tác vụ mới trong lịch đã chọn</label>'+input('start','Bắt đầu (giờ Việt Nam)','08:00','time')+input('end','Kết thúc (giờ Việt Nam)','22:00','time')+'<fieldset class="pg-full"><legend>Ngày bắt đầu khung giờ</legend>'+['CN','T2','T3','T4','T5','T6','T7'].map((d,i)=>'<label class="pg-check"><input type="checkbox" name="day" value="'+i+'" checked>'+d+'</label>').join('')+'</fieldset>'+
 '<label class="pg-check"><input type="checkbox" name="adaptive"> So hiệu suất giữa các bước độc lập đã cho phép</label>'+select('metric','Tiêu chí so hiệu suất',[['stones','Linh thạch ròng / giờ quan sát'],['wins','Số thắng / giờ quan sát']],'stones')+input('minimumSeconds','Thời gian lấy mẫu tối thiểu mỗi bước (giây)',60,'number','min="30" max="3600"')+input('dwellSeconds','Giữ lựa chọn ít nhất (giây)',60,'number','min="30" max="3600"')+input('switchPercent','Chênh lệch tối thiểu để đổi (%)',20,'number','min="5" max="100"')+input('maxLosses','Dừng khi số trận thua/rút đạt',3,'number','min="1" max="20"')+'<label class="pg-check"><input type="checkbox" name="offline"> Áp dụng cả khi quyết toán ngoại tuyến</label>';
 const report=r?'<p>'+e(p.name)+' · đã quan sát '+e((r.observedMs/1000).toFixed(0))+' giây, '+e(r.actions)+' tác vụ, '+e(r.fallbacks)+' lượt dự phòng.</p>'+table(['Linh thạch ròng','Tu vi ròng (đơn vị lưu)','Thắng','Thua/rút'],[[e(formatN(r.stonesNet)),e(r.qiNet),e(r.wins),e(r.losses)]])+table(['Bước','Giây quan sát','Tác vụ','Chờ','Linh thạch ròng'],p.steps.map(s=>{const v=r.steps[s.id]||{};return [e(s.name),e(((v.ms||0)/1000).toFixed(0)),e(v.actions||0),e(v.blocked||0),e(v.stonesNet||'0')];}))+button('export','Xuất báo cáo kế hoạch'):'<p>Bắt đầu kế hoạch mới để ghi số liệu từ thời điểm chạy.</p>';
 return form('plan','Lịch, dự phòng và ưu tiên',setup,'Xem trước kế hoạch')+'<p class="muted">Lịch giới hạn lúc mở tác vụ; trận hoặc mẻ đã bắt đầu vẫn hoàn tất. Lấy mẫu hiệu suất dùng số lượt theo giới hạn thực của từng bước và thời gian quan sát tối thiểu. Bước đã hết lượt không giữ chỗ của bước khác. Giữ chủ trận theo biên nhận; hoạt động độc lập hoặc thao tác thủ công loại cửa sổ mẫu đang dùng để so hiệu suất.</p>'+panel('Báo cáo kế hoạch đang giữ',report+'<p>Tổng báo cáo là biến động ròng toàn nhân vật trong khoảng kế hoạch được quan sát. Các hàng bước ghi thao tác và hoạt động đã quy thuộc; cửa sổ so hiệu suất chỉ giữ mẫu sạch và không tái dùng mẫu bị lẫn hoạt động khác. Dòng tiền chi tiết theo nguồn nằm ở Sổ thu chi; vật tư hiếm không tự quy đổi thành linh thạch.</p>')+form('compare','So hai mẫu trong cùng điều kiện',select('first','Mẫu thứ nhất',choices,'supplies')+input('target1','Mục tiêu mẫu thứ nhất',5)+select('second','Mẫu thứ hai',choices,'preparation')+input('target2','Mục tiêu mẫu thứ hai',60)+input('minutes','Thời lượng mô phỏng (phút)',5,'number','min="1" max="60"')+input('trials','Số chuỗi kết quả thử',2,'number','min="1" max="4"'),'Chạy mô phỏng so sánh');
}
const resultsHtml=q=>'<p>'+e(q.note)+'</p>'+q.warnings.map(w=>'<p>'+e(w)+'</p>').join('')+table(['Lượt','Hoàn tất','Linh thạch ròng','Thắng','Tác vụ','Trạng thái'],q.rows.map(r=>[e(r.trial),r.completedAt===null?'Chưa xong':e(r.completedAt/1000)+' giây',e(formatN(r.stonesNet)),e(r.wins),e(r.actions),e(r.reason)]));
export function packageDControls({ctx,get,mutate,refresh,notify,show,close}={}){
 let pending=null;
 const dialog=(title,body)=>show('<header class="dialoghead"><h2>'+e(title)+'</h2>'+button('close','Đóng')+'</header><div class="pg-dialog">'+body+'</div>','phamgioi');
 const check=id=>{if(!get()||get().id!==id)throw Error('Nhân vật đã đổi. Hãy xem lại kế hoạch.');if(ctx.readonly||ctx.writerStatus?.active&&!ctx.writerStatus.mine)throw Error('Thẻ này chỉ xem. Hãy chuyển quyền điều khiển.');};
 async function handle(command){
  if(!command.startsWith('pgd:'))return false;const op=command.slice(4),c=get();
  if(op==='close'){pending=null;close();return true;}
  if(op==='simulate'){if(!pending||pending.id!==c?.id)throw Error('Hãy xem trước lại.');const q=simulateWorkflowPlan(c,pending.plan);dialog('Mô phỏng toàn kế hoạch',resultsHtml(q)+button('confirm','Bắt đầu kế hoạch đã xem'));return true;}
  if(op==='confirm'){if(!pending)throw Error('Hãy xem trước lại.');const x=pending;check(x.id);await mutate((v,t)=>{if(v.id!==x.id)throw Error('Nhân vật đã đổi.');return startWorkflow(v,x.plan,t)});pending=null;close();refresh(true);notify('Đã lưu và bật kế hoạch.');return true;}
  if(op==='export'){const w=workflowSnapshot(c),blob=new Blob([JSON.stringify({type:'ttpt-workflow-report',exportedAt:c.lastAt,active:w.active,history:w.history},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='TTPT_Ke_hoach.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;}
  throw Error('Lệnh kế hoạch không hợp lệ.');
 }
 function submit(form){
  const c=get();if(!c)throw Error('Hãy chọn nhân vật.');const id=c.id,d=new FormData(form),value=k=>String(d.get(k)||''),num=(k,min,max)=>{const n=Number(value(k));if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('Giá trị '+k+' nằm ngoài giới hạn.');return n;};
  const make=(name,key)=>workflowFromTemplate(c,name,{target:name==='cultivation'?String(BigInt(value(key)||'0')*1000n):num(key,1,99999999),area:value('area')||c.journey.area,durationMs:3600000,offline:d.has('offline')});
  if(form.id==='pgd-compare'){
   const plans=[make(value('first'),'target1'),make(value('second'),'target2')],options={horizonMs:num('minutes',1,60)*60000,trials:num('trials',1,4)};
   return async()=>{if(get()?.id!==id)throw Error('Nhân vật đã đổi.');const q=compareWorkflowPlans(get(),plans,options);dialog('So sánh kế hoạch',q.results.map(r=>'<h3>'+e(r.definition.name)+'</h3>'+resultsHtml(r)).join('')+'<p>'+e(q.note)+'</p>');};
  }
  const plan=make(value('template'),'target');plan.durationMs=num('hours',1,720)*3600000;
  if(value('second')){const extra=make(value('second'),'secondTarget');plan.steps.push(...extra.steps.map(s=>({...s,id:'other-'+s.id,after:s.after.map(x=>'other-'+x)})));plan.name+=' và '+extra.name;plan.name=plan.name.slice(0,80);}
  const minute=s=>{if(!/^\d{2}:\d{2}$/.test(s))throw Error('Giờ không hợp lệ.');const [h,m]=s.split(':').map(Number);if(h>23||m>59)throw Error('Giờ không hợp lệ.');return h*60+m;};
  plan.policy=workflowPolicy({priority:value('priority'),schedule:d.has('scheduled')?{days:d.getAll('day').map(Number),start:minute(value('start')),end:minute(value('end'))}:null,performance:{enabled:d.has('adaptive'),metric:value('metric'),minimumMs:num('minimumSeconds',30,3600)*1000,dwellMs:num('dwellSeconds',30,3600)*1000,switchPercent:num('switchPercent',5,100),maxLosses:num('maxLosses',1,20)}});
  if(value('fallback'))for(const step of plan.steps)step.fallback={action:value('fallback'),options:{},afterBlocked:num('afterBlocked',1,20),maxRuns:num('fallbackRuns',1,100)};
  const definition=makeWorkflow(c,plan);
  return async()=>{if(get()?.id!==id)throw Error('Nhân vật đã đổi.');pending={id,plan:definition};dialog(definition.name,table(['Bước','Phụ thuộc','Mục tiêu','Dự phòng'],definition.steps.map(s=>[e(s.name),e(s.after.join(', ')||'Độc lập'),e(s.until.target??1),s.fallback?'Có giới hạn':'Không']))+'<p>Mọi lần chi vẫn kiểm ngân sách, dự trữ và điều kiện hiện tại. Mô phỏng không cấp thưởng.</p>'+button('simulate','Mô phỏng 5 phút trước khi bật')+button('confirm','Bắt đầu kế hoạch'));};
 }
 return {handle,submit,formIds:['pgd-plan','pgd-compare']};
}
