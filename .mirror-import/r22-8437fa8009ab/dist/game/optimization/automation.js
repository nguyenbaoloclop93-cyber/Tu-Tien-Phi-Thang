import {AUTO_CATALOG,STRATEGIES,AUTOMATION_INTERVAL} from './catalog.js';
import {ensureOptimization,snapshotOptimization,validTime,validActionOptions} from './state.js';
import {executeBudgeted,syncAutomationLedger,budgetCheck} from './budget.js';
import {selectWorkflowStep,recordWorkflowStep,stockRuleOptions} from '../pham-gioi/workflows.js';
import {workflowDispatch,workflowDispatchResult} from '../pham-gioi/workflow-policy.js';
import {perform,offer} from '../dao-play.js';
import {foundationTrainingInfo,settleFoundationPractice} from '../heart-trials.js';
import {consume,startBattle,visit,gate} from '../combat.js';
import {AREAS,ENEMIES} from '../world.js';
import {GOODS} from '../items.js';
import {achievements,achievedValue,claim} from '../adventure.js';
import {findGear,cleanGear,enhance,upgradeInfo,dispose,buy,shopPrice,refineInfo,refineGear} from '../equipment.js';
import {BATTLE_FORMATIONS} from '../companions.js';
import {CODEX_CATS,syncCodex,claimCodexEntry,claimCodexMilestone} from '../codex.js';
import {DAILY_MISSIONS,WEEKLY_MISSIONS,DAILY_CHESTS,WEEKLY_CHESTS,MAIN_QUESTS,EXTRA_ACHIEVEMENTS,ensureMissions,missionCycleSchedule,claimDailyMission,claimWeeklyMission,claimActivityChest,claimMainQuest,claimExtraAch,trackMission} from '../missions.js';
import {fieldAction,finishGather} from '../trades/land.js';
import {queueAction} from '../trades/production.js';
import {domicileHarvestInfo,harvestDomicile} from './domicile.js';
import {settleTower} from './tower.js';
import {peaceful} from './resources.js';
import {remainingQi} from '../qi-ledger.js';
import {companionCommand,feedCompanion,chargePuppet,startCompanionExpedition,claimCompanionExpedition,companionExpeditionView} from './adapter.js';
const ready=(operation,stones=0,items={})=>({operation,quote:{stones,items}});
const blocked=reason=>({reason});
const equipped=c=>[...new Set(Object.values(c.journey.equipped))].map(id=>findGear(c,id)).filter(Boolean);
const companion=(c,kind,id)=>{const all=c.companions?.[kind==='beast'?'pets':'puppets']||{},active=c.companions?.[kind==='beast'?'activePet':'activePuppet'];const key=id||active||Object.keys(all).sort()[0];return all[key]?{id:key,p:all[key]}:null;};
const daoTask=(c,op,id,now)=>{const q=offer(c,op,id);return q.condition?blocked(q.condition):ready(z=>perform(z,op,id,'',now),q.stones,q.items);};
export function autoSalvageEligible(c,g,maxRarity=0){
 return !!g&&g.rarity<=maxRarity&&cleanGear(c,g)&&!g.rerollCandidate&&!g.crafted&&!g.plus&&!(g.refine||0)&&!(g.gems||[]).some(Boolean)&&!g.artisan?.gem&&!g.artisan?.seal&&!Object.keys(g.affix||{}).length&&!g.temper&&!(c.dao.builds||[]).some(b=>Object.values(b.gear||{}).includes(g.uid))&&!Object.values(c.expansion?.companions?.beasts||{}).some(p=>Object.values(p.equipped||{}).includes(g.uid))&&!Object.values(c.expansion?.companions?.puppets||{}).some(p=>Object.values(p.equipped||{}).includes(g.uid));
}
function candidate(c,id,now,hooks){
 const a=c.optimization.automation,x=a.actions[id],o=x.options,peace=peaceful(c);
 const completedGather=id==='AUTO-11'&&c.trades.mine?.left===0&&!c.battle&&!c.journey.farm.active&&!c.dao.study;
 if(!['AUTO-06','AUTO-07','AUTO-12','AUTO-13','AUTO-14'].includes(id)&&!peace&&!completedGather)return blocked('Chờ kết thúc hoạt động chính');
 switch(id){
 case 'AUTO-01':{
  if(c.training&&c.dao.foundationMode===o.mode)return blocked('Đã tu luyện đúng chế độ');
  if(!c.training&&typeof hooks.setTraining!=='function')return blocked('Thiếu kết nối tu luyện');
  const q=c.dao.foundationMode!==o.mode?offer(c,'mode',o.mode):null;if(q?.condition)return blocked(q.condition);
  return ready(z=>{if(z.dao.foundationMode!==o.mode)perform(z,'mode',o.mode,'',now);if(!z.training)hooks.setTraining(z,now);});
 }
 case 'AUTO-02':{
  if(typeof hooks.advanceInfo!=='function'||typeof hooks.breakthrough!=='function')return blocked('Thiếu kết nối đột phá');
  const info=hooks.advanceInfo(c,o.minGrade);if(!info.ready)return blocked(info.final?'Đã đạt cảnh giới cuối':'Chưa đủ điều kiện đột phá');
  if(info.chance<o.minChance)return blocked('Chưa đạt cơ hội đã chọn');
  // The stored reserve uses the same milli-Qi ledger as legacy autoBreak.
  // Novice gates spend materials only; AUTO-02 retains its own chance/grade
  // controls instead of inheriting the separate legacy automation toggles.
  if(!info.novice&&remainingQi(c,info.need)<BigInt(c.breakPlan?.qiReserve??0))return blocked('Giữ tu vi dự phòng');
  const items=Object.fromEntries((info.materials||[]).map(row=>[row.id,row.count]));if(info.id&&info.grade>0&&!info.minor)items[info.id]=(items[info.id]||0)+1;
  return {...ready(z=>{z.autoBreak=false;return hooks.breakthrough(z,now,o.minGrade);},info.novice?0:info.cost,items),breakthrough:true};
 }
 case 'AUTO-03':
  if(c.dao.resolve>=o.target&&c.dao.mind>=o.target&&c.dao.demons<=20)return blocked('Đạo tâm đã đạt mục tiêu');
  return daoTask(c,'calm','',now);
 case 'AUTO-04':{
  if(c.dao.foundation>=o.target)return blocked('Căn cơ đã đạt mục tiêu');
  const info=foundationTrainingInfo(c);if(!info.realmReady)return blocked('Cần cảnh giới để rèn căn cơ tiếp');
  if(info.ready)return ready(z=>settleFoundationPractice(z));
  return daoTask(c,'calm','',now);
 }
 case 'AUTO-05':
  if(!c.training)return blocked('Tu luyện đang tạm dừng');
  if(!(c.inventory[o.item]>0))return blocked('Không có đan khả dụng');
  return ready(z=>consume(z,o.item,now,true),0,{[o.item]:1});
 case 'AUTO-06':case 'AUTO-07':{
  if(typeof hooks.stats!=='function')return blocked('Thiếu kết nối chỉ số');
  const hero=c.battle?.p.s||hooks.stats(c),hp=id==='AUTO-06',current=hp?(c.battle?.p.hp??c.hp):(c.battle?.p.mp??c.journey.mp),maximum=hp?hero.hp:hero.mana;
  if(current*100>maximum*o.threshold||current>=maximum)return blocked('Chưa chạm ngưỡng hồi phục');
  if(!(c.inventory[o.item]>0))return blocked('Không có đan khả dụng');
  return ready(z=>consume(z,o.item,now,true),0,{[o.item]:1});
 }
 case 'AUTO-08':{
  if(c.phamGioi?.challenges?.active||c.phamGioi?.challenges?.pendingEncounter||['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase))return blocked('Đang giữ chuỗi thí luyện hoặc cơ duyên');
  if(a.ledger.farmBattles>=o.maxBattles)return blocked('Đủ số trận trong ngày');
  const area=AREAS[o.area||c.journey.area];if(!area)return blocked('Khu vực không tồn tại');
  const options=area.enemies.map(k=>ENEMIES[k]).filter(e=>e.rank==='normal'&&(!['fox','golem'].includes(e.id)||c.stage>=e.stage));
  const enemy=options[a.ledger.farmBattles%options.length];if(!enemy)return blocked('Chưa có mục tiêu phù hợp');
  if(c.optimization.tower.active)return blocked('Đang giữ tiến trình thí luyện');
  return ready(z=>{visit(z,area.id,now);startBattle(z,enemy.id,now,false,z.journey.packSize||1);z.optimization.automation.ledger.farmBattles++;});
 }
 case 'AUTO-09':{
  if(c.phamGioi?.challenges?.active||c.phamGioi?.challenges?.pendingEncounter||['waiting','battle'].includes(c.phamGioi?.challenges?.sweep?.phase))return blocked('Đang giữ chuỗi thí luyện hoặc cơ duyên');
  const enemy=ENEMIES[o.enemy];if(!enemy||!['boss','hidden'].includes(enemy.rank))return blocked('Cần chọn rõ một Boss');
  if(c.optimization.tower.active)return blocked('Đang giữ tiến trình thí luyện');
  return ready(z=>{visit(z,enemy.area,now);const why=gate(z,enemy,now);if(why)throw Error(why);startBattle(z,enemy.id,now,false,1);});
 }
 case 'AUTO-10':{
  if(c.optimization.companionExpedition)return blocked('Đang có một chuyến thám hiểm');
  const pets=c.companions?.pets||{},beast=o.beast||Object.keys(pets).sort().find(k=>k!==c.companions.activePet);
  if(!beast||!pets[beast])return blocked('Cần linh thú nghỉ chiến');
  return ready(z=>startCompanionExpedition(z,beast,now),5);
 }
 case 'AUTO-11':{
  if(c.trades.mine?.left===0){const m=c.trades.mine;if((c.inventory[m.id]||0)+m.quantity>999999999||(m.rare&&m.rareItem&&(c.inventory[m.rareItem]||0)>=999999999))return blocked('Túi vật phẩm đã đầy');return ready(z=>finishGather(z));}
  const job=c.trades.queue.find(q=>['COMPLETED','FAILED'].includes(q.status));if(job)return ready(z=>queueAction(z,job.id,'claim'));
  const field=c.trades.field.findIndex(f=>f&&f.age>=f.ms);if(field>=0)return ready(z=>fieldAction(z,field,'harvest'));
  if(c.optimization.companionExpedition?.remaining===0)return ready(z=>claimCompanionExpedition(z,now));
  if(domicileHarvestInfo(c,now).ready)return ready(z=>harvestDomicile(z,now));
  return blocked('Không có hoạt động cần thu hoạch');
 }
 case 'AUTO-12':{
  const m=ensureMissions(c,now),cycles=missionCycleSchedule(m);
  for(const [scope,specs,claimFn] of [['daily',DAILY_MISSIONS,claimDailyMission],['weekly',WEEKLY_MISSIONS,claimWeeklyMission]]){
   if(!cycles[scope].current)continue;
   const q=specs.find(q=>!m[scope].claimed[q.id]&&(m[scope].progress[q.event]||0)>=q.goal);if(q)return ready(z=>claimFn(z,q.id,now));
  }
  for(const [scope,chests] of [['daily',DAILY_CHESTS],['weekly',WEEKLY_CHESTS]]){if(!cycles[scope].current)continue;const box=chests.find(b=>m[scope].activity>=b.need&&!m[scope].chests[b.need]);if(box)return ready(z=>claimActivityChest(z,scope,box.need,now));}
  const q=MAIN_QUESTS.find(q=>!m.main.claimed[q.id]&&q.check(c));return q?ready(z=>claimMainQuest(z,q.id,now)):blocked('Chưa có nhiệm vụ hoàn tất');
 }
 case 'AUTO-13':{
  const old=achievements.find(q=>!c.journey.claimed.includes(q.id)&&achievedValue(c,q.key)>=q.goal);if(old)return ready(z=>claim(z,old.id,now));
  const m=ensureMissions(c,now),q=EXTRA_ACHIEVEMENTS.find(q=>!m.extra.claimed[q.id]&&q.val(c)>=q.goal);
  return q?ready(z=>claimExtraAch(z,q.id,now)):blocked('Chưa có thành tựu hoàn tất');
 }
 case 'AUTO-14':{
  const d=syncCodex(c);
  for(const [cat,meta] of Object.entries(CODEX_CATS)){
   const key=Object.keys(d.seen[cat]||{}).sort().find(k=>d.seen[cat][k]&&!d.claimed[cat]?.[k]);if(key)return ready(z=>claimCodexEntry(z,cat,key,now));
   const seen=Object.values(d.seen[cat]||{}).filter(Boolean).length,goal=meta.milestones.find(n=>n<=seen&&!d.milestones[cat]?.[n]);if(goal)return ready(z=>claimCodexMilestone(z,cat,goal,now));
  }
  return blocked('Không còn thưởng đồ giám đang chờ');
 }
 case 'AUTO-15':{
  const g=equipped(c).filter(g=>g.plus<Math.min(50,o.target)).sort((p,q)=>p.plus-q.plus||p.uid.localeCompare(q.uid))[0];if(!g)return blocked('Trang bị đã đạt mục tiêu');
  const q=upgradeInfo(c,g);return ready(z=>{const result=enhance(z,g.uid,g.plus,now);trackMission(z,'forge',1,now);return result;},q.stones,q.cost);
 }
 case 'AUTO-16':{
  const g=equipped(c).filter(g=>(g.refine||0)<Math.min(25,o.target)).sort((p,q)=>(p.refine||0)-(q.refine||0)||p.uid.localeCompare(q.uid))[0];if(!g)return blocked('Trang bị đã đạt mục tiêu');
  const q=refineInfo(c,g);return ready(z=>{const result=refineGear(z,g.uid,now);trackMission(z,'forge',1,now);return result;},q.stones,q.cost);
 }
 case 'AUTO-17':{
  const g=c.journey.gear.find(g=>autoSalvageEligible(c,g,o.maxRarity));return g?ready(z=>dispose(z,[g.uid],'salvage',now)):blocked('Không có đồ dư đáp ứng bộ lọc bảo vệ');
 }
 case 'AUTO-18':{
  if(!['level','awakening'].includes(o.kind))return blocked('Bản Site hỗ trợ ôn dưỡng và thức tỉnh; hãy chọn lại điều kiện');
  const all=c.companions?.artifacts||{},key=o.kind==='level'?'level':'awaken',cap=o.kind==='level'?30:5;
  const id=o.artifact||c.companions?.activeArtifact||Object.keys(all).sort().find(k=>all[k][key]<Math.min(o.target,cap)),st=all[id];
  if(!st||st[key]>=Math.min(o.target,cap))return blocked('Pháp bảo chưa có hoặc đã đạt mục tiêu');
  return o.kind==='level'?ready(z=>companionCommand(z,'artRefine',id,now),35+st.level*18,{mat01:1+Math.floor(st.level/3)}):ready(z=>companionCommand(z,'artAwaken',id,now),180*st.awaken,{essence:st.awaken});
 }
 case 'AUTO-19':{
  const row=companion(c,'beast',o.beast);if(!row)return blocked('Chưa có linh thú phù hợp');
  if(row.p.level>=60)return blocked('Linh thú đã đạt Cấp 60');
  return ready(z=>feedCompanion(z,row.id,now),2,{herb04_hoi_xuan:2});
 }
 case 'AUTO-20':{
  const row=companion(c,'beast',o.beast);if(!row)return blocked('Chưa có linh thú phù hợp');
  const index={strike:0,elemental:1,support:2}[o.skill];if(index===undefined)return blocked('Bản Site có ba kỹ năng; hãy chọn lại kỹ năng');
  const level=row.p.skills[index];if(level>=Math.min(10,o.target))return blocked('Kỹ năng đã đạt mục tiêu');
  return ready(z=>companionCommand(z,'petSkill',row.id+':'+index,now),35*level);
 }
 case 'AUTO-21':{
  const row=companion(c,'puppet',o.puppet);if(!row)return blocked('Chưa có khôi lỗi phù hợp');
  if(row.p.energy>o.threshold*10)return blocked('Chưa chạm ngưỡng tiếp năng');
  return ready(z=>chargePuppet(z,row.id,now),5,{mat01:1});
 }
 case 'AUTO-22':{
  const row=companion(c,'puppet',o.puppet);if(!row)return blocked('Chưa có khôi lỗi phù hợp');const p=row.p;
  if(p.level>=Math.min(60,o.target))return blocked('Khôi lỗi đã đạt cấp mục tiêu');
  return ready(z=>companionCommand(z,'puppetTrain',row.id,now),Math.round(28*(1+p.level*.25)*(1+p.tier*.45)),{mat01:1+Math.floor(p.level/8)});
 }
 case 'AUTO-23':{
  if(o.index!==0)return blocked('Trận pháp Site dùng một cấp chung; hãy chọn lõi (0)');
  const all=c.companions?.formations||{},id=o.formation||c.companions?.activeFormation||Object.keys(all).sort()[0],level=all[id];
  if(!level)return blocked('Chưa có trận pháp phù hợp');
  if(level>=Math.min(o.target,10))return blocked('Trận pháp đã đạt mục tiêu');
  return ready(z=>companionCommand(z,'formUpgrade',id,now),Math.round(BATTLE_FORMATIONS[id].cost*(.8+level*.45)),{mat01:level});
 }
 case 'AUTO-24':{
  const item=o.allowlist.find(k=>(c.inventory[k]||0)<o.stock&&GOODS[k]?.buy!=null);
  if(!item)return blocked('Đã đủ tồn kho cho phép');
  if(c.journey.locked[item]||c.journey.bagStars?.[item]||c.trades.favorite[item])return blocked('Vật tư được bảo vệ');
  return ready(z=>buy(z,item,1,now),shopPrice(item));
 }
 default:return blocked('Tự động hóa không tồn tại');
 }
}
export function nextAutomationAt(c,now=c.lastAt,offline=false){
 const a=c.optimization?.automation;if(!a?.enabled||offline&&!a.offline)return Infinity;
 return Math.max(now,a.nextAt,a.clock);
}
export function runAutomation(c,now=c.lastAt,offline=false,hooks={}){
 if(!validTime(now))throw Error('Mốc thời gian tự động hóa không hợp lệ.');
 const a=c.optimization?.automation;if(!a?.enabled||offline&&!a.offline||now<a.nextAt||now<a.clock)return {ran:false,executed:0};
 settleTower(c,now);syncAutomationLedger(c,now);
 a.clock=now;a.nextAt=Math.min(8640000000000000,now+AUTOMATION_INTERVAL);
 const savedAt=c.lastAt;c.lastAt=now;let executed=0;
 try{
  const workflowHooks={...hooks,previewStep:s=>previewAutomationAction(c,s.action,s.options,now,hooks)};
  const workflow=selectWorkflowStep(c,now,offline,workflowHooks);
  if(workflow.managed&&!workflow.step)return {ran:true,executed:0,nextAt:a.nextAt,reason:workflow.reason};
  if(workflow.waitOnly)return {ran:true,executed:0,nextAt:a.nextAt,reason:'Đang chờ kết quả của bước đã thực hiện'};
  const order=workflow.step?[workflow.step.action]:Object.keys(AUTO_CATALOG);
  for(const id of order){
   const action=a.actions[id];if(!workflow.step&&!action.enabled){action.reason='Đã tắt';continue}
   const originalOptions=structuredClone(action.options);let workflowAttempt=null;
   try{
    if(workflow.step)action.options=structuredClone(workflow.step.options);
    else if(id==='AUTO-24'){
     const stock=stockRuleOptions(c);if(stock===false){action.reason='Tồn kho nằm trong khoảng đã đặt';continue;}if(stock)action.options=stock;
    }
    if(workflow.step)workflowAttempt=workflowDispatch(c,workflow.step,now);
    const task=candidate(c,id,now,hooks);
    const result=task.reason?{ok:false,reason:task.reason}:executeBudgeted(c,id,task.quote,task.operation,now,hooks,task.breakthrough);
    if(result.ok)executed++;else action.reason=result.reason;
    if(workflow.step){workflowDispatchResult(c,workflow.step,result,now,workflow.fallback,workflowAttempt);recordWorkflowStep(c,workflow.step.id,result,now,workflowHooks,workflow.fallback);}
   }catch(error){action.reason=String(error.message||error).slice(0,180);if(workflow.step){const failure={ok:false,reason:action.reason};workflowDispatchResult(c,workflow.step,failure,now,workflow.fallback,workflowAttempt);recordWorkflowStep(c,workflow.step.id,failure,now,workflowHooks,workflow.fallback);}}
   finally{a.actions[id].options=originalOptions;}
  }
 }finally{c.lastAt=savedAt}
 return {ran:true,executed,nextAt:a.nextAt};
}
// A read-only quote uses an isolated character. Some canonical candidate
// builders synchronize collection/mission views; no live state or RNG changes.
export function previewAutomationAction(c,id,options,now=c.lastAt,hooks={}){
 if(!Object.hasOwn(AUTO_CATALOG,id))throw Error('Tác vụ không tồn tại.');
 const working=structuredClone(c),a=ensureOptimization(working,now).automation;
 if(options)a.actions[id].options={...a.actions[id].options,...structuredClone(options)};
 if(!validActionOptions(id,a.actions[id].options))throw Error('Thiết lập tác vụ không hợp lệ.');
 const task=candidate(working,id,now,hooks);
 if(task.reason)return {id,ready:false,reason:task.reason,stones:'0',items:{}};
 const reason=budgetCheck(working,id,task.quote,now,hooks,task.breakthrough);
 return {id,ready:!reason,reason:reason||'Đủ điều kiện',stones:String(task.quote.stones||0),items:{...task.quote.items}};
}
export function observeAutomation(c,now=c.lastAt,hooks={}){
 return Object.keys(AUTO_CATALOG).map(id=>({...previewAutomationAction(c,id,null,now,hooks),enabled:!!c.optimization?.automation.actions[id].enabled,name:AUTO_CATALOG[id].name}));
}
export function automationView(c,now=c.lastAt){
 const a=snapshotOptimization(c,now).automation;
 return {enabled:a.enabled,offline:a.offline,strategy:a.strategy,nextAt:a.nextAt,intervalMs:a.intervalMs,budget:structuredClone(a.budget),weights:{...a.weights},spent:a.ledger.spent,day:a.ledger.day,
  companionExpedition:companionExpeditionView(c),actions:Object.values(AUTO_CATALOG).map(spec=>({...spec,...structuredClone(a.actions[spec.id])})),strategies:Object.values(STRATEGIES).map(x=>structuredClone(x))};
}
