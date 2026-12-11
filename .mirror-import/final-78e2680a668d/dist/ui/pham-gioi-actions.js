import {advanceInfo,breakthrough,setTraining,stats} from '../game/engine.js';
import {stopFarm} from '../game/combat.js';
import {configureAutomation} from '../game/optimization/state.js';
import {observeAutomation,previewAutomationAction} from '../game/optimization/automation.js';
import {parseItemReserves} from './optimization-actions.js';
import {ensurePhamGioi} from '../game/pham-gioi/state.js';
import {workflowFromTemplate,startWorkflow,controlWorkflow,workflowSnapshot,saveWorkflowTemplate,removeWorkflowTemplate,configureStockRule} from '../game/pham-gioi/workflows.js';
import {chooseCultivationApproach,prepareCultivation} from '../game/pham-gioi/cultivation.js';
import {configureTacticalProfile,simulateCombat,startTargetHunt,enemyAnalysis} from '../game/pham-gioi/tactics.js';
import {compareEquipment,gearGoalQuote,runGearGoal,swapSocketGems} from '../game/pham-gioi/equipment.js';
import {companionOverview,companionUpgradeQuote,previewCompanionLoadout,currentCompanionLoadout,recommendCompanionLoadout,dispatchCompanionAction} from '../game/pham-gioi/companions.js';
import {productionTargetQuote,cappedTradeQuote,buildingPlan,resourceOrders,dispatchResourceAction,configureProductionGoals,controlDaoPlan} from '../game/pham-gioi/resources.js';
import {enableEconomyObservation} from '../game/pham-gioi/economy-observations.js';
import {createPersonalGoal,removePersonalGoal,setWishlist,claimCompletionTitle,claimMainQuestChoice,settleProgress,ensureProgress,acceptWeaknessGoal} from '../game/pham-gioi/progress.js';
import {startChallenge,continueChallenge,cancelChallenge,chooseEncounterApproach,settleChallenges,startTowerSweep,cancelTowerSweep,refundEncounterTrail} from '../game/pham-gioi/challenges.js';
import {battleReplay} from '../game/pham-gioi/battle-records.js';
import {PET_SLOTS,PUPPET_SLOTS} from '../game/companions.js';
import {PG_TABS,phamGioiDialog,pgHtml} from './pham-gioi-views.js';
import {formatN,qiN} from '../game/data.js';
import {GEAR} from '../game/items.js';

const hooks={advanceInfo,breakthrough,setTraining,stats};
const {e,b,rows,items}=pgHtml;
const integer=(v,min,max,label)=>{const n=Number(v);if(String(v??'').trim()===''||!Number.isSafeInteger(n)||n<min||n>max)throw Error(label+' phải là số nguyên từ '+min+' đến '+max+'.');return n};
const money=(v,label)=>{const s=String(v??'').trim();if(!/^(0|[1-9]\d{0,499})$/.test(s))throw Error(label+' phải là số nguyên không âm.');return s};
const shownDelta=q=>rows(Object.entries(q.delta||q.deltaIfEquipped||{}).filter(([,n])=>Math.abs(n)>1e-9).map(([k,n])=>[e({hp:'Sinh mệnh',atk:'Công kích',def:'Phòng ngự',mana:'Linh lực',rate:'Tu luyện',speed:'Tốc độ',crit:'Bạo kích',dodge:'Né tránh',resist:'Kháng sát thương',power:'Lực chiến'}[k]||k),e((n>0?'+':'')+Number(n.toFixed(4)))]),['Thuộc tính','Thay đổi']);
const quoteBody=q=>'<p><b>Linh thạch:</b> '+e(formatN(q.stones||q.total||q.minimumCost?.stones||'0'))+'</p><p><b>Nguyên liệu:</b> '+items(q.items||q.minimumCost?.items)+'</p>'+(q.reason?'<p>'+e(q.reason)+'</p>':'')+(q.reasons?.length?'<p>'+e(q.reasons.join(' · '))+'</p>':'')+shownDelta(q);

export function phamGioiControls({ctx,get,mutate,refresh,notify,show,close,go,source,codex}={}){
 let pending=null;
 const requireCharacter=()=>{const c=get();if(!c)throw Error('Hãy chọn nhân vật.');return c};
 const apply=async(id,fn)=>{
  if(ctx.readonly||(ctx.writerStatus?.active&&!ctx.writerStatus.mine))throw Error('Thẻ này chỉ xem. Hãy chuyển quyền điều khiển.');
  if(get()?.id!==id)throw Error('Nhân vật đã đổi. Hãy mở lại thao tác.');
  const result=await mutate((c,t)=>{if(c.id!==id)throw Error('Nhân vật đã đổi.');const result=fn(c,t);settleChallenges(c,t);settleProgress(c,t);return result});
  refresh(true);return result;
 };
 function present(title,kind,request,quote,body,ready=true){pending={characterId:requireCharacter().id,kind,request:structuredClone(request),quote:structuredClone(quote)};show(phamGioiDialog(title,body,{confirm:true,ready}),'phamgioi');}
 function planPreview(c,definition){
  const q=definition.steps.map(s=>({...previewAutomationAction(c,s.action,s.options,c.lastAt,hooks),name:s.name}));
  present('Kế hoạch: '+definition.name,'workflow',definition,q,'<p>Khi bắt đầu, Thiên Cơ thực hiện các bước theo thứ tự và dùng ngân sách đã lưu. Thời hạn '+e(Math.ceil(definition.durationMs/3600000))+' giờ; '+(definition.offline?'có':'không')+' quyết toán ngoại tuyến.</p>'+rows(q.map(x=>[e(x.name),e(formatN(x.stones)),items(x.items),e(x.reason)]),['Bước','Chi phí lần kế','Vật tư','Điều kiện hiện tại'])+'<p class="muted">Chi phí được kiểm tra lại ở từng bước. Báo giá hiện tại chưa giả định phần thưởng từ các bước trước.</p>');
 }
 async function confirm(){
  const p=pending;if(!p||p.characterId!==get()?.id)throw Error('Xem trước lại thao tác trên nhân vật hiện tại.');
  const result=await apply(p.characterId,(c,t)=>{
   switch(p.kind){
   case 'workflow':return startWorkflow(c,p.request,t);
   case 'gear':{const now=gearGoalQuote(c,p.request.uid,p.request.options);if(now.from!==p.quote.from||JSON.stringify(now.minimumCost)!==JSON.stringify(p.quote.minimumCost))throw Error('Trang bị hoặc chi phí đã đổi. Hãy xem trước lại.');return runGearGoal(c,p.request.uid,p.request.options,t);}
   case 'gemSwap':return swapSocketGems(c,p.request.from,p.request.to,p.quote,t);
   case 'companionUpgrade':return dispatchCompanionAction(c,{id:'companion.upgrade',params:{request:p.request,token:p.quote.token}},t);
   case 'loadout':return dispatchCompanionAction(c,{id:'companion.loadout',params:{loadout:p.request,token:p.quote.token}},t);
   case 'production':return dispatchResourceAction(c,{id:'resource.production',params:{...p.request,token:p.quote.token}},t);
   case 'trade':return dispatchResourceAction(c,{id:'resource.trade',params:{...p.request,token:p.quote.token}},t);
   case 'building':return dispatchResourceAction(c,{id:'resource.building',params:{requests:p.request,token:p.quote.token}},t);
   case 'order':return dispatchResourceAction(c,{id:'resource.order',params:{id:p.request.id,token:p.quote.token}},t);
   default:throw Error('Thao tác xem trước không còn hợp lệ.');
   }
  });
  pending=null;close();notify(result?.reason||'Đã thực hiện và lưu tiến trình.');
 }
 async function handle(command){
  if(!command.startsWith('pg:'))return false;
  const parts=command.split(':'),op=parts[1],id=parts[2];
  if(op==='tab'){if(!Object.hasOwn(PG_TABS,id))throw Error('Mục không tồn tại.');ctx.pgTab=id;refresh(true);return true;}
  if(op==='close'){pending=null;close();return true;}
  const c=requireCharacter();
  if(op==='confirm'){await confirm();return true;}
  if(op==='source'){source?.(parts.slice(2).join(':'));return true;}
  if(op==='codex'){codex?.(id,parts.slice(3).join(':'));return true;}
  if(op==='replay'){const f=battleReplay(c,parts.slice(2).join(':'));show(phamGioiDialog('Nhật ký trận đã ghi','<p>'+e(f.explanation)+'</p><ol class="pg-replay">'+f.lines.map(x=>'<li>'+e(x.text||x)+'</li>').join('')+'</ol>'),'phamgioi');return true;}
  if(op==='observe'){const v=observeAutomation(c,c.lastAt,hooks);show(phamGioiDialog('Quan sát Thiên Cơ',rows(v.map(x=>[e(x.name),x.enabled?'Đã bật':'Đã tắt',formatN(x.stones),items(x.items),e(x.reason)]),['Tác vụ','Công tắc','Linh thạch','Vật tư','Điều kiện'])+'<p>Quan sát không chạy tác vụ, không tiêu tài nguyên và không thay chuỗi kết quả ngẫu nhiên.</p>'),'phamgioi');return true;}
  if(op==='template'){const p=workflowSnapshot(c).library.find(p=>p.id===id);if(!p)throw Error('Không tìm thấy mẫu.');planPreview(c,p);return true;}
  if(op==='gearCompare'){const q=compareEquipment(c,id);show(phamGioiDialog('So sánh khi trang bị',shownDelta(q)+'<p>Cộng hưởng mới: '+e(q.gainedSynergies.join(', ')||'Không')+'; mất: '+e(q.lostSynergies.join(', ')||'Không')+'.</p>'),'phamgioi');return true;}
  if(op==='preset'){const p=companionOverview(c).presets.find(p=>p.id===id);if(!p)throw Error('Không tìm thấy cấu hình.');const q=previewCompanionLoadout(c,p.loadout);present(p.name,'loadout',p.loadout,q,shownDelta(q)+'<p>Cộng hưởng mới: '+e(q.gained.map(x=>x.name).join(', ')||'Không')+' · mất: '+e(q.lost.map(x=>x.name).join(', ')||'Không')+'</p>');return true;}
  if(op==='order'){const q=resourceOrders(c).find(o=>o.id===id);if(!q)throw Error('Đơn hàng đã đổi.');present(q.name,'order',{id},q,'<p>Dùng '+items({[q.item]:q.quantity})+' để nhận '+e(q.reward)+' linh thạch.</p><p>'+e(q.reason||'Đủ vật tư sau dự trữ.')+'</p>',q.available);return true;}
  const result=await apply(c.id,(v,t)=>{
   if(op==='workflow')return controlWorkflow(v,id,t);
   if(op==='templateRemove')return removeWorkflowTemplate(v,id);
   if(op==='planSave'){const p=workflowSnapshot(v).active;if(!p)throw Error('Chưa có kế hoạch.');return saveWorkflowTemplate(v,p);}
   if(op==='track'){ensurePhamGioi(v);ensureProgress(v);enableEconomyObservation(v,t);return;}
   if(op==='approach')return chooseCultivationApproach(v,id,t);
   if(op==='calm')return prepareCultivation(v,{mode:v.dao.foundationMode||'steady'},t);
   if(op==='tactic')return configureTacticalProfile(v,id);
   if(op==='presetRemove')return dispatchCompanionAction(v,{id:'companion.presetRemove',params:{id}},t);
   if(op==='expeditionClaim')return dispatchCompanionAction(v,{id:'companion.expeditionClaim',params:{}},t);
   if(op==='harvest')return dispatchResourceAction(v,{id:'resource.harvest'},t);
   if(op==='fundRemove')return dispatchResourceAction(v,{id:'resource.goalRemove',params:{id}},t);
   if(op==='productionControl')return dispatchResourceAction(v,{id:'resource.productionControl',params:{id,op:parts[3]}},t);
   if(op==='goalRemove')return removePersonalGoal(v,id,t);
   if(op==='weakness')return acceptWeaknessGoal(v,id,t);
   if(op==='wish')return setWishlist(v,id,parts[3],parts[4]==='1');
   if(op==='title')return claimCompletionTitle(v,id,t);
   if(op==='quest')return claimMainQuestChoice(v,id,parts[3],t);
   if(op==='challengeContinue')return continueChallenge(v,t);
   if(op==='challengeCancel')return cancelChallenge(v,t);
   if(op==='sweepCancel')return cancelTowerSweep(v,t);
   if(op==='trailRefund')return refundEncounterTrail(v,t);
   if(op==='encounter')return chooseEncounterApproach(v,parts.slice(2,-1).join(':'),parts.at(-1),t);
   if(op==='pauseAll'){
    configureAutomation(v,{enabled:false},t);if(workflowSnapshot(v).active?.status==='running')controlWorkflow(v,'pause',t);
    v.autoBreak=false;for(const key of ['pages','meridian','foundation','calm','insight'])v.dao.auto[key]=false;v.trades.auto.enabled=false;
    if(v.phamGioi?.resources?.production)configureProductionGoals(v,{enabled:false},t);
    if(v.phamGioi?.resources?.daoPlanner?.enabled)controlDaoPlan(v,'pause',t);
    cancelTowerSweep(v,t,{finishCurrent:true});
    stopFarm(v,'Tạm dừng từ Đạo lộ',t);return;
   }
   throw Error('Thao tác Đạo lộ không hợp lệ.');
  });
  if(op==='harvest'&&result){
   const received=result.claimed.length?'<p>Đã nhận '+e(result.claimed.length)+' kết quả: '+e(result.claimed.map(x=>x.label).join(', '))+'.</p><p>'+items(result.items)+'</p>':'<p>Chưa nhận thêm sản lượng.</p>';
   const blocked=result.blocked.length?rows(result.blocked.map(x=>[e(x.label),e(x.reason)]),['Phần còn chờ','Lý do']):'<p>Không còn kết quả bị chặn.</p>';
   show(phamGioiDialog('Kết quả thu hoạch',received+blocked+'<p>Phần chưa nhận vẫn giữ theo biên nhận gốc. Giải quyết điều kiện rồi nhận lại.</p>'),'phamgioi');return true;
  }
  notify('Đã lưu thay đổi.');return true;
 }
 const formIds=['workflow','stock','practice','hunt','gear','gemSwap','loadout','companionUpgrade','recommend','preset','production','productionConfig','productionGoal','reserve','fund','trade','building','goal','search','challenge','sweep'].map(id=>'pg-'+id);
 function submit(form){
  const c=requireCharacter(),cid=c.id,d=new FormData(form),op=form.id.slice(3),value=k=>String(d.get(k)??''),num=(k,min,max,label=k)=>integer(value(k),min,max,label);
  // Capture values before the queued transaction and reject a character switch.
  if(op==='workflow'){
   const id=value('template'),target=id==='cultivation'?String(BigInt(money(value('target'),'Tu vi'))*1000n):num('target',1,999999999,'Mức mục tiêu');
   const q=workflowFromTemplate(c,id,{target,item:value('item'),mode:value('mode')||'steady',area:value('area'),pet:value('pet'),durationMs:num('hours',1,720,'Thời hạn')*3600000,maxFailures:num('failures',1,100,'Giới hạn thất bại'),offline:d.has('offline')});
   return async()=>{if(get()?.id!==cid)throw Error('Nhân vật đã đổi.');planPreview(get(),q);};
  }
  if(op==='practice'){
   const request={trials:num('trials',1,8),profile:value('profile')},enemy=value('enemy');
   return async()=>{if(get()?.id!==cid)throw Error('Nhân vật đã đổi.');const q=simulateCombat(get(),enemy,request),analysis=enemyAnalysis(get(),enemy);show(phamGioiDialog('Đấu thử: '+analysis.name,'<p>'+e(q.wins)+' / '+q.trials+' trận thắng · trung bình '+e((q.meanElapsed/1000).toFixed(1))+' giây · '+e(q.meanPills.toFixed(2))+' đan/trận.</p><p>Linh thạch ròng ước tính sau giá thay thế đan: '+formatN(q.meanNetStones)+'.</p>'+rows(q.rows.map((r,i)=>[e(i+1),e({win:'Thắng',loss:'Thua',retreat:'Rút lui'}[r.result]),e(r.hpRemaining)+' / '+e(r.hpMax),e(r.pills)]),['Trận','Kết quả','HP cuối','Đan'])+'<p class="muted">Hạt giống đấu thử riêng. Nhân vật thật, phần thưởng, thời gian và lần gieo tiếp theo không thay đổi. Mẫu ít trận không bảo đảm thắng.</p>'),'phamgioi');};
  }
  if(op==='gear'){
   const request={uid:value('uid'),options:{kind:value('kind'),target:num('target',1,value('kind')==='refine'?25:50),maxAttempts:num('maxAttempts',1,50),stoneLimit:money(value('stoneLimit'),'Ngân sách')}};
   return async()=>{const q=gearGoalQuote(requireCharacter(),request.uid,request.options);present('Kế hoạch rèn','gear',request,q,quoteBody(q)+'<p>'+e(q.note)+'</p><p>Giới hạn chi: '+formatN(request.options.stoneLimit)+' linh thạch · tối đa '+e(request.options.maxAttempts)+' lần thử.</p>',!q.reason);};
  }
  if(op==='gemSwap'){
   const request={from:{uid:value('from'),index:num('fromIndex',1,3)-1},to:{uid:value('to'),index:num('toIndex',1,3)-1}},pair=[request.from,request.to].map(x=>c.journey.gear.find(g=>g.uid===x.uid)?.gems?.[x.index]);
   if(pair.some(x=>!x))throw Error('Chọn hai ô đã có ngọc.');
   return async()=>present('Đổi ngọc đang khảm','gemSwap',request,pair,'<p>Hoán đổi hai viên ngọc đang có, giữ nguyên phẩm cấp và tổng số ngọc. Không tốn linh thạch.</p>'+rows(pair.map((g,i)=>[e(i+1),e(g.kind||g.stat||g.id||'Ngọc'),e(g.tier)]),['Ô','Ngọc','Cấp']));
  }
  if(op==='companionUpgrade'){
   const operation=value('op'),request={op:operation,id:value('id'),steps:num('steps',1,50)};
   if(/Skill/.test(operation))request.sub=num('sub',1,3,'Số thứ tự kỹ năng')-1;
   if(/Gear/.test(operation))request.sub=Object.keys(operation==='petGear'?PET_SLOTS:PUPPET_SLOTS)[num('sub',1,4,'Số thứ tự cấu kiện')-1];
   return async()=>{const q=companionUpgradeQuote(requireCharacter(),request);present(q.label+' · '+q.name,'companionUpgrade',request,q,quoteBody(q)+'<p>Thực hiện được '+e(q.steps.length)+' / '+e(q.requestedSteps)+' bước với nguồn lực hiện tại.</p>',q.available);};
  }
  if(op==='loadout'||op==='recommend'){
   const goal=value('goal'),loadout=op==='loadout'?Object.fromEntries(['pet','puppet','formation','artifact'].map(k=>[k,value(k)||null])):null;
   return async()=>{const recommendation=op==='recommend'?recommendCompanionLoadout(requireCharacter(),goal):null,chosen=loadout||recommendation.loadout,q=recommendation?.preview||previewCompanionLoadout(requireCharacter(),chosen);present('Phối hợp đồng hành','loadout',chosen,q,shownDelta(q)+'<p>Thêm: '+e(q.gained.map(x=>x.name).join(', ')||'Không')+' · mất: '+e(q.lost.map(x=>x.name).join(', ')||'Không')+'</p>'+(recommendation?'<p class="muted">'+e(recommendation.method)+'</p>':''));};
  }
  if(op==='production'){const request={recipeId:value('recipeId'),target:num('target',1,999999999),mode:value('mode')};return async()=>{const q=productionTargetQuote(requireCharacter(),request.recipeId,request.target,request.mode);present(q.name,'production',request,q,quoteBody(q)+'<p>Mẻ mới: '+e(q.n)+' · đang chờ: '+e(q.pending)+' · cơ hội thành phẩm '+e(q.chance)+'%.</p>',q.available);};}
  if(op==='trade'){const request={guild:value('guild'),id:value('id'),side:value('side'),target:num('target',0,999999999),maxUnitPrice:num('maxUnitPrice',1,1000000000),limit:num('limit',1,20)};return async()=>{const q=cappedTradeQuote(requireCharacter(),request);present((q.side==='buy'?'Mua ':'Bán ')+q.name,'trade',request,q,quoteBody(q)+'<p>Số lượng: '+e(q.n)+' · đơn giá '+e(q.unitPrice)+' linh thạch.</p>',q.available);};}
  if(op==='building'){const request=[{kind:'domicile',id:value('id'),target:num('target',1,10)}];return async()=>{const q=buildingPlan(requireCharacter(),request);present('Kế hoạch công trình','building',request,q,quoteBody(q)+'<p>'+e(q.steps.length)+' cấp khả dụng.</p>'+q.blocked.map(x=>'<p>'+e(x.reason||x)+'</p>').join(''),q.available);};}
  if(op==='search'){const query=value('query').trim(),category=value('category');return async()=>{ctx.pgQuery=query;ctx.pgCategory=category;refresh(true);};}
  let action;
  if(op==='stock'){const request={item:value('item'),low:num('low',0,98),high:num('high',1,99),enabled:d.has('enabled')};action=v=>configureStockRule(v,request);}
  else if(op==='hunt'){const request={mode:'material',item:value('item'),itemGoal:num('target',1,99999999),minutes:num('minutes',1,1440),maxBattles:num('battles',1,10000),minHp:num('minHp',25,100)};action=v=>startTargetHunt(v,request);}
  else if(op==='preset'){const name=value('name').trim();action=(v,t)=>dispatchCompanionAction(v,{id:'companion.preset',params:{name,loadout:currentCompanionLoadout(v)}},t);}
  else if(op==='reserve'){const params={stones:money(value('stones'),'Linh thạch'),items:parseItemReserves(value('items'))};action=(v,t)=>dispatchResourceAction(v,{id:'resource.reserve',params},t);}
  else if(op==='fund'){const params={name:value('name').trim(),stones:money(value('stones'),'Linh thạch'),items:parseItemReserves(value('items')),priority:num('priority',0,100)};action=(v,t)=>dispatchResourceAction(v,{id:'resource.goal',params},t);}
  else if(op==='productionConfig'){const params={enabled:d.has('enabled'),offline:d.has('offline'),periodLimit:money(value('periodLimit'),'Ngân sách sản xuất'),maxBatches:num('maxBatches',1,1000,'Số mẻ trong ngày')};action=(v,t)=>dispatchResourceAction(v,{id:'resource.productionConfigure',params},t);}
  else if(op==='productionGoal'){const params={recipeId:value('recipeId'),target:num('target',1,999999999),mode:value('mode'),priority:num('priority',0,100)};action=(v,t)=>dispatchResourceAction(v,{id:'resource.productionGoal',params},t);}
  else if(op==='goal'){
   const steps=[];for(let i=1;i<=8;i++){const suffix=i===1?'':String(i),chosen=value('kindKey'+suffix);if(!chosen)continue;const [kind,key]=chosen.split('|');steps.push({kind,key:key||'',target:num('target'+suffix,1,999999999,'Mức đích bước '+i)});}
   const request={name:value('name').trim(),steps};action=(v,t)=>createPersonalGoal(v,request,t);
  }
  else if(op==='challenge'){const request={mode:value('mode'),floor:num('floor',1,100)};action=(v,t)=>startChallenge(v,request,t);}
  else if(op==='sweep'){const request={floor:num('floor',1,100),repeats:num('repeats',1,10),maxLosses:num('maxLosses',1,3),maxPills:num('maxPills',0,200),minHp:num('minHp',25,100),offline:d.has('offline')};action=(v,t)=>startTowerSweep(v,request,t);}
  else throw Error('Biểu mẫu Đạo lộ không hợp lệ.');
  return async()=>{await apply(cid,action);notify('Đã lưu và áp dụng.');if(['hunt','challenge','sweep'].includes(op))go('combat');};
 }
 function change(input){
  if(input.form?.id==='pg-companionUpgrade'&&input.name==='op'){ctx.pgCompanionOperation=input.value;refresh(true);return true;}
  if(input.form?.id==='pg-workflow'&&input.name==='template'){ctx.pgTemplate=input.value;refresh(true);return true;}return false;
 }
 return {handle,submit,formIds,change};
}
