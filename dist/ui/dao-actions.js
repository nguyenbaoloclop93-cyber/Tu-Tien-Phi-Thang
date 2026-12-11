import {TABS,bookDialog,preview} from './dao-views.js';
import {offer,perform,manageBuild} from '../game/dao-play.js';
import {chooseHeartPath,startInnerTrial,innerTrialChoice} from '../game/heart-trials.js';
import {normalizeVitals} from '../game/stats.js';
import {esc,action,dialogHead} from './views.js';

export const newDaoScreen=()=>({tab:'library',filters:{},page:0});
const buildLabels={apply:'Áp dụng',save:'Cập nhật',rename:'Đổi tên',copy:'Sao chép',delete:'Xóa'};
const filters=new Set(['grade','scope','path','element','kind','realm']);
function numberIn(data,key,min,max,integer=true){
 const n=Number(data.get(key));
 if(!data.has(key)||!Number.isFinite(n)||(integer&&!Number.isInteger(n))||n<min||n>max)throw Error('Giá trị nằm ngoài phạm vi cho phép.');
 return n;
}
export function daoControls({ctx,get,show,close,mutate,refresh,go,notify,enqueue}){
 let pending=null;
 const ticket=()=>({slot:get()?.id,token:crypto.randomUUID()});
 async function apply(ticket,update){
  return mutate((c,t)=>{
   if(c.id!==ticket.slot)throw Error('Nhân vật đã thay đổi. Hãy mở lại thao tác.');
   if(c.dao.receipts.includes(ticket.token))return;
   const result=update(c,t);
   normalizeVitals(c);
   c.dao.receipts=[...c.dao.receipts.slice(-31),ticket.token];
   return result;
  });
 }
 const changeValue=(op,id,arg='')=>{
  const req=ticket();
  enqueue(async()=>{try{await apply(req,(c,t)=>perform(c,op,id,arg,t))}finally{refresh()}});
 };
 async function handle(cmd){
  const [name,id,key,arg='']=cmd.split(':');
  if(!name.startsWith('dao')&&!name.startsWith('heart'))return false;
  const x=ctx.dao,c=get();
  if(name==='heartPath'&&c){await apply(ticket(),(c,t)=>chooseHeartPath(c,id,t));refresh();notify('Đã cập nhật con đường đạo tâm.');return true}
  if(name==='heartTrial'&&c){await apply(ticket(),c=>startInnerTrial(c,id));refresh();return true}
  if(name==='heartTrialChoice'&&c){const result=await apply(ticket(),c=>innerTrialChoice(c,id));refresh();notify(result?.finished?(result.success?'Đã hàng phục tâm ma.':'Khảo nghiệm thất bại, có thể thử lại.'):'Đã ghi nhận lựa chọn.');return true}
  if(name==='daoTab'&&TABS[id]){pending=null;x.tab=id;go('dao')}
  else if(name==='daoSeen'&&Object.hasOwn(TABS,id)&&c){await apply(ticket(),c=>{c.dao.seen[id]=true});refresh()}
  else if(name==='daoSchool'){x.filters={path:id};x.page=0;x.tab='library';go('dao')}
  else if(name==='daoPage'){x.page=Math.max(0,Number(id)||0);refresh();document.querySelector('.dao-section')?.scrollIntoView({block:'start'})}
  else if(name==='daoBook'){pending=null;show(bookDialog(c,id),'daoBook')}
  else if(name==='daoOp'){
   if(!c)throw Error('Hãy chọn nhân vật trước.');
   const p=preview(c,id,key,arg);
   pending={...ticket(),op:id,id:key,arg,quote:JSON.stringify(p.offer)};
   show(p.html,'daoOp');
  }else if(name==='daoConfirm'){
   const p=pending;pending=null;if(!p)return true;
   const ok=await apply(p,(c,t)=>{
    if(JSON.stringify(offer(c,p.op,p.id,p.arg))!==p.quote)throw Error('Điều kiện đã thay đổi. Hãy xem lại chi phí trước khi xác nhận.');
    return perform(c,p.op,p.id,p.arg,t);
   });
   close();refresh();notify(ok?'Đã ghi nhận vào nhân vật.':'Lần tu tập này chưa thành. Các chỉ số và bí tịch đã đạt được vẫn được giữ.');
  }else if(name==='daoBuild'&&Object.hasOwn(buildLabels,id)){
   const b=c?.dao.builds.find(v=>v.id===key);if(!b)throw Error('Không tìm thấy cấu hình.');
   pending={...ticket(),op:id,id:key,record:JSON.stringify(b)};
   const input=['rename','copy'].includes(id)?'<label>Tên cấu hình<input name="name" maxlength="32" required value="'+esc(id==='copy'?(b.name+' (bản sao)').slice(0,32):b.name)+'"></label>':'';
   const explain={delete:'Xóa bộ đã chọn. Trang bị và vật phẩm của nhân vật được giữ nguyên.',save:'Thay nội dung bộ đã lưu bằng cấu hình hiện tại.',apply:'Áp dụng trang bị, công pháp, thần thông và chiến thuật đã lưu.'};
   show(dialogHead(buildLabels[id]+' cấu hình',esc(b.name))+'<form class="dao-form" data-dao-form="confirmBuild">'+(explain[id]?'<p>'+explain[id]+'</p>':'')+input+'<button class="btn primary" type="submit">Xác nhận</button></form>','daoBuild');
  }
  return true;
 }
 function change(el){
  const id=el.dataset.daoField,toggle=el.dataset.daoToggle,x=ctx.dao;
  if(toggle){const desired=el.checked,req=ticket();enqueue(async()=>{try{await apply(req,(c,t)=>{if(c.dao.auto[toggle]!==desired)perform(c,'auto',toggle,'',t)})}finally{refresh()}});return true}
  if(!id)return false;
  if(id==='mode'){changeValue('mode',el.value);return true}
  if(id.startsWith('rule-')){changeValue('rule',id.slice(5),el.value);return true}
  if(id==='autoRule'){x.autoRule=el.value;refresh();document.querySelector('[data-dao-form=ruleLimits]')?.reset();return true}
  if(filters.has(id)){x.filters[id]=el.value;x.page=0}else x[id]=el.value;
  refresh();return true;
 }
 function input(el){
  if(el.id!=='dao-search')return;
  ctx.dao.filters.q=el.value;ctx.dao.page=0;refresh();
 }
 function submit(form){
  const kind=form.dataset.daoForm;if(!kind)return false;
  const f=new FormData(form),p=kind==='confirmBuild'?pending:ticket();
  if(kind==='confirmBuild')pending=null;
  if(!p)return true;
  const button=form.querySelector('[type=submit]');if(button?.disabled)return true;
  if(button)button.disabled=true;
  enqueue(async()=>{try{
   const msg=await apply(p,c=>{
    const d=c.dao;
    if(kind==='advanced'){
     if(c.difficulty!=='custom')throw Error('Cần chọn độ khó Tùy chỉnh.');
     d.advanced={cost:numberIn(f,'cost',.5,2,false),insight:numberIn(f,'insight',.5,2,false),chance:numberIn(f,'chance',-20,20),demon:numberIn(f,'demon',.5,2,false)};
    }else if(kind==='ruleLimits'){
     const id=f.get('action');if(!['upgrade','channel','base','calm','study'].includes(id))throw Error('Chọn hoạt động hợp lệ.');
     d.autoRules??={};d.autoRules[id]={max:numberIn(f,'max',0,200),budget:numberIn(f,'budget',0,1000000),reserve:numberIn(f,'reserve',0,1000000),keepItems:numberIn(f,'keepItems',0,1000000),count:0,spent:0};
    }else if(kind==='limits'){
     d.channelTarget=f.get('channelTarget')==='all'?null:f.get('channelTarget');d.reserve=numberIn(f,'reserve',0,1000000);d.budget=numberIn(f,'budget',0,1000000);d.limit=numberIn(f,'limit',0,200);d.spent=0;d.uses=0;
    }else if(kind==='build'){
     manageBuild(c,'create','',f.get('name'));ctx.dao.build=d.builds.at(-1).id;
    }else if(kind==='confirmBuild'){
     if(JSON.stringify(d.builds.find(b=>b.id===p.id))!==p.record)throw Error('Cấu hình đã thay đổi. Hãy mở lại.');
     const missing=manageBuild(c,p.op,p.id,f.get('name')||'');
     if(p.op==='copy')ctx.dao.build=d.builds.at(-1).id;
     if(missing.length)return 'Đã áp dụng. Bỏ qua trang bị không còn trong túi ở ô '+missing.join(', ')+'.';
    }
    return 'Đã lưu thay đổi.';
   });
   if(kind==='confirmBuild')close();if(kind==='build')form.reset();
   refresh();notify(msg||'Đã lưu.');
  }finally{if(button)button.disabled=false}});
  return true;
 }
 return {handle,change,input,submit};
}
