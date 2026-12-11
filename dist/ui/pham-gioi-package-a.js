import {cultivationCriticalStatistics} from '../game/pham-gioi/cultivation-records.js';
import {forecastBreakthrough,cultivationInvestmentFrontier,cultivationStopPlan} from '../game/pham-gioi/cultivation.js';
import {gearDropFilterView,configureGearDropFilter,equipmentInvestmentHistory,equipmentCertificateView,claimEquipmentCertificate,GEAR_FILTER_STATS} from '../game/pham-gioi/equipment.js';
import {startWorkflow} from '../game/pham-gioi/workflows.js';
import {GOODS,GEAR,SLOTS,RARITIES} from '../game/items.js';
import {qiN,formatN} from '../game/data.js';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,disabled=false)=>'<button type="button" class="btn secondary" data-act="pga:'+e(id)+'" '+(disabled?'disabled':'')+'>'+e(label)+'</button>';
const panel=(title,body)=>'<section class="panel"><h2>'+e(title)+'</h2>'+body+'</section>';
const table=(head,rows)=>'<div class="tablewrap"><table><thead><tr>'+head.map(x=>'<th>'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const select=(name,label,rows,value)=>'<label>'+e(label)+'<select name="'+e(name)+'">'+rows.map(([id,title])=>'<option value="'+e(id)+'" '+(String(id)===String(value)?'selected':'')+'>'+e(title)+'</option>').join('')+'</select></label>';
const input=(name,label,value,min,max,type='number')=>'<label>'+e(label)+'<input name="'+e(name)+'" type="'+type+'" value="'+e(value)+'" '+(type==='number'?'min="'+min+'" max="'+max+'" step="'+(name==='minimumGain'?'any':'1')+'"':'maxlength="500"')+' required></label>';
const check=(name,label,on)=>'<label class="pg-check"><input type="checkbox" name="'+e(name)+'" '+(on?'checked':'')+'>'+e(label)+'</label>';
const form=(id,title,body,label)=>panel(title,'<form id="pga-'+id+'" class="pg-form"><div class="formgrid">'+body+'</div><button type="submit" class="btn primary">'+e(label)+'</button></form>');
const materials=x=>Object.entries(x||{}).map(([id,n])=>e(GOODS[id]?.name||id)+' × '+e(n)).join(', ')||'Không';
const seconds=x=>x===null?'Chưa đủ dữ liệu':e(x)+' giây';
const statNames={atk:'Công kích',hp:'Sinh mệnh',def:'Phòng ngự',mana:'Linh lực',speed:'Tốc độ',rate:'Tu luyện',crit:'Bạo kích',dodge:'Né tránh',pierce:'Xuyên giáp',resist:'Kháng sát thương'};
const kindNames={enhance:'Cường hóa',refine:'Tinh luyện',temper:'Tẩy luyện',socket:'Khảm ngọc',gemUpgrade:'Nâng ngọc',unsocket:'Tháo ngọc',fuse:'Dung hợp',sell:'Bán',salvage:'Phân giải',gemSwap:'Đổi ngọc'};
function forecastPanel(c){
 const f=forecastBreakthrough(c),v=cultivationCriticalStatistics(c);
 const forecast=panel('Dự báo đủ điều kiện đột phá','<p>Tu vi: '+seconds(f.qiSeconds)+' · Chuẩn bị: '+seconds(f.preparationSeconds)+' · Nguồn lực: '+seconds(f.supplySeconds)+'.</p><p><b>Thời gian hoạt động kỳ vọng: '+seconds(f.expectedReadySeconds)+'</b>'+(f.manualTrial?' · Cần tự hoàn thành khảo nghiệm.':'')+'</p>'+table(['Vật tư','Còn thiếu','Nguồn','Thời gian / phí'],f.rows.map(r=>[e(r.name),e(r.missing),e(r.source||({held:'Đã có',unknown:r.reason}[r.method]||r.method)),r.method==='purchase'?formatN(r.stones)+' LT':seconds(r.seconds)]))+'<p>Cần bổ sung '+formatN(f.fundingMissing)+' linh thạch sau quỹ dự trữ.</p><details><summary>Căn cứ dự báo</summary><ul>'+f.assumptions.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul></details>'+button('investments','So sánh đầu tư tu luyện'));
 const critical=panel('Các lần bạo kích đã ghi',v.available?'<p>'+e(v.criticalRolls)+' lần bạo kích / '+e(v.rolls)+' lần xét · '+(v.criticalRate===null?'Chưa có mẫu':(v.criticalRate*100).toFixed(2)+'%')+'.</p><p>Tu vi cơ bản sinh ra: '+qiN(v.baseQi)+' · Tu vi bạo kích sinh thêm: '+qiN(v.bonusQi)+' · Bị giới hạn tích lũy: '+qiN(v.clippedQi)+'.</p><p class="muted">'+e(v.explanation)+'</p>':'<p>Chưa có số liệu chi tiết. Bật ghi dấu mốc rồi tiếp tục tu luyện để đo số lần xét và tu vi bạo kích thực tế.</p>');
 const stop=form('stop','Tích lũy rồi chuyển hoạt động',input('target','Tu vi đích',String(BigInt(c.qi)/1000n+100n),0,0,'text')+select('next','Sau khi đạt đích',[['pause','Dừng tu luyện'],['calm','Tĩnh tâm'],['supplies','Bổ sung vật tư'],['equipment','Cường hóa trang bị']],'pause')+input('nextTarget','Mức đích hoạt động kế tiếp',5,1,100)+select('item','Vật tư cần bổ sung',[['hpPill','Hồi Xuân Đan'],['mpPill','Tụ Khí Đan'],['herb','Linh thảo'],['mat01','Cường Hóa Thạch'],['essence','Tinh nguyên']],'hpPill')+input('hours','Thời hạn tối đa (giờ)',1,1,24)+check('offline','Cho phép quyết toán ngoại tuyến',false)+'<p>Chuyển ở checkpoint Thiên Cơ, giữ tu vi dư. Hoạt động kế tiếp dùng ngân sách và dự trữ đã thiết lập; không vượt cảnh giới.</p>','Bật kế hoạch có điểm dừng');
 return forecast+critical+stop;
}
function equipmentPanel(c){
 const f=gearDropFilterView(c),h=equipmentInvestmentHistory(c),cert=equipmentCertificateView(c);
 return form('filter','Tự giữ trang bị mới phù hợp',check('enabled','Bật đánh dấu đồ mới',f.enabled)+select('minRarity','Phẩm chất tối thiểu',RARITIES.map((x,i)=>[i,x]),f.minRarity)+select('slot','Vị trí',[['all','Mọi vị trí'],...Object.entries(SLOTS)],f.slot)+select('stat','Thuộc tính ưu tiên',GEAR_FILTER_STATS.map(k=>[k,statNames[k]]),f.stat)+input('minimumGain','Mức tăng tối thiểu',f.minimumGain,0,1e15)+check('betterOnly','Tốt hơn món đang mặc cùng vị trí',f.betterOnly)+select('mark','Cách đánh dấu',[['favorite','Yêu thích và giữ khỏi phân giải tự động'],['pin','Ghim để xem lại']],f.mark)+'<p>Áp dụng cho trang bị nhận từ lúc bật; đã đánh dấu '+e(f.marked)+' món. Không đổi tỷ lệ rơi hoặc tự xóa đồ.</p>','Lưu quy tắc')+
 panel('Sổ đầu tư trang bị',h.available?'<p>Từ lúc bật ghi: đã chi '+formatN(h.allTime.spent)+' LT · thu lại '+formatN(h.allTime.earned)+' LT · '+e(h.allTime.attempts)+' thao tác.</p>'+table(['Thao tác','Trang bị','Chi phí','Kết quả'],h.history.slice(0,16).map(r=>[e(kindNames[r.kind]),e(GEAR[r.to.base||r.from.base]?.name||r.uid)+' · '+e(r.uid),formatN(r.spent)+' LT<br>'+materials(r.items),e(r.successes)+' / '+e(r.attempts)+(r.earned!=='0'?'<br>Thu '+formatN(r.earned)+' LT':'')]))+'<p class="muted">'+e(h.note)+'</p>':'<p>Chưa ghi giao dịch rèn. Sổ theo dõi cả nút rèn cũ lẫn kế hoạch mới từ khi bật dấu mốc.</p>')+
 panel(cert.name,'<p>'+e(cert.description)+'</p><p>'+e(cert.completion.completed)+' / 30 ô hoàn mỹ.</p>'+button('certificate',cert.claimed?'Đã nhận chứng nhận':'Nhận chứng nhận',cert.claimed||!cert.eligible));
}
export function renderPackageA(c,ctx={}){return ctx.pgTab==='training'?forecastPanel(c):ctx.pgTab==='equipment'?equipmentPanel(c):'';}
export function packageAControls({ctx={},get,mutate,refresh,notify,show,close}={}){
 const requireCharacter=()=>{const c=get();if(!c)throw Error('Hãy chọn nhân vật.');return c;};
 async function apply(id,fn){if(ctx.readonly||(ctx.writerStatus?.active&&!ctx.writerStatus.mine))throw Error('Thẻ này chỉ có quyền xem.');if(get()?.id!==id)throw Error('Nhân vật đã thay đổi.');const result=await mutate((c,t)=>{if(c.id!==id)throw Error('Nhân vật đã thay đổi.');return fn(c,t);});refresh(true);return result;}
 async function handle(command){
  if(!command.startsWith('pga:'))return false;
  const op=command.slice(4);if(op==='close'){close();return true;}const c=requireCharacter();
  if(op==='investments'){
   const f=cultivationInvestmentFrontier(c);
   show('<div class="dialoghead"><h2>Đầu tư trợ tu đa hệ thống</h2>'+button('close','Đóng')+'</div><div class="pg-dialog"><p>'+e(f.method)+'</p>'+table(['Nâng cấp','Tu vi tăng / giờ','Chi phí','Đánh giá'],f.rows.map(r=>[e(r.name),qiN(r.extraQiPerHour),formatN(r.stones)+' LT'+(r.expectedCost?' (kỳ vọng)':'')+'<br>'+materials(r.items)+(Object.values(r.extraCosts).some(Boolean)?'<br>'+Object.entries(r.extraCosts).filter(([,n])=>n).map(([k,n])=>e(k)+': '+e(n)).join(', '):''),e(r.reason||(!r.gain?'Đã bị giới hạn tốc độ':r.dominated?'Có phương án dùng ít tài nguyên hơn':'Đáng xem xét'))]))+'<p class="muted">'+e(f.note)+'</p><details><summary>Điều kiện chưa đạt ('+e(f.blocked.length)+')</summary>'+f.blocked.map(r=>'<p>'+e(r.reason)+'</p>').join('')+'</details></div>','phamgioi');return true;
  }
  if(op==='certificate'){await apply(c.id,(v,t)=>claimEquipmentCertificate(v,t));notify('Đã nhận chứng nhận Tam Thập Bảo Khí Viên Mãn.');return true;}
  throw Error('Thao tác nâng cấp không hợp lệ.');
 }
 const formIds=['pga-filter','pga-stop'];
 function submit(form){
  const c=requireCharacter(),id=c.id,d=new FormData(form),value=k=>String(d.get(k)??''),num=(k,a,b)=>{const n=Number(value(k));if(!value(k).trim()||!Number.isSafeInteger(n)||n<a||n>b)throw Error('Giá trị '+k+' phải từ '+a+' đến '+b+'.');return n;};
  if(form.id==='pga-filter'){
   const gain=Number(value('minimumGain'));if(!value('minimumGain').trim()||!Number.isFinite(gain)||gain<0||gain>1e15)throw Error('Mức tăng tối thiểu không hợp lệ.');
   const request={enabled:d.has('enabled'),minRarity:num('minRarity',0,9),slot:value('slot'),stat:value('stat'),minimumGain:gain,betterOnly:d.has('betterOnly'),mark:value('mark')};
   return async()=>{await apply(id,v=>configureGearDropFilter(v,request));notify('Đã lưu quy tắc giữ trang bị mới.');};
  }
  if(form.id==='pga-stop'){
   if(!/^(0|[1-9]\d{0,496})$/.test(value('target')))throw Error('Tu vi đích phải là số nguyên không âm.');
   const request={target:String(BigInt(value('target'))*1000n),next:value('next'),nextTarget:num('nextTarget',1,100),item:value('item'),durationMs:num('hours',1,24)*3600000,offline:d.has('offline')};
   cultivationStopPlan(c,request);
   return async()=>{await apply(id,(v,t)=>startWorkflow(v,cultivationStopPlan(v,request),t));notify('Đã bật kế hoạch tích lũy và hoạt động kế tiếp.');};
  }
  throw Error('Biểu mẫu nâng cấp không hợp lệ.');
 }
 return {handle,submit,formIds,change:()=>false};
}
