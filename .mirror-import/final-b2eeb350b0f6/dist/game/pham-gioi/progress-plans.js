// One reviewable canonical action at a time for every personal-goal kind.
import {progressionView,settleProgress} from './progress.js';
import {GOODS,GEAR,EQUIP_SLOTS} from '../items.js';
import {AREAS,ENEMIES} from '../world.js';
import {CODEX_CATS,codexCatalog,syncCodex} from '../codex.js';
import {buy,shopPrice,equip,findGear} from '../equipment.js';
import {consume,startBattle,visit,areaOpen} from '../combat.js';
import {advanceInfo,breakthrough,setTraining} from '../engine.js';
import {perform} from '../dao-play.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../companions.js';
import {companionUpgradeQuote,executeCompanionUpgrade} from './companions.js';
import {gearGoalQuote,runGearGoal} from './equipment.js';
import {resourceCostReason,cappedTradeQuote,executeCappedTrade,productionTargetQuote,enqueueProductionTarget} from './resources.js';
import {GUILDS} from '../trades/catalog.js';
import {offerList,quote as marketQuote} from '../trades/market.js';
import {RECIPES,queueAction} from '../trades/production.js';
import {deposits,startGather} from '../trades/land.js';
import {startTowerChallenge} from '../optimization/tower.js';
import {requirePeace} from '../optimization/resources.js';
import {reconcileState,validTime} from '../optimization/state.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const catalogs={pet:BEAST_SPECIES,puppet:PUPPET_SPECIES,formation:BATTLE_FORMATIONS,artifact:NATAL_ARTIFACTS};
const upgrade={pet:'petTrain',puppet:'puppetTrain',formation:'formUpgrade',artifact:'artRefine'},unlock={pet:'petUnlock',puppet:'puppetUnlock',formation:'formUnlock',artifact:'artForge'},maps={pet:'pets',puppet:'puppets',formation:'formations',artifact:'artifacts'};
function companionAction(c,kind,id){return {type:'companion',request:{op:own(c.companions[maps[kind]],id)?upgrade[kind]:unlock[kind],id,steps:1},label:(own(c.companions[maps[kind]],id)?'Bồi dưỡng ':'Mở khóa ')+catalogs[kind][id].name};}
function battleAction(c,id){return {type:'battle',enemy:id,area:ENEMIES[id].area,label:'Đến '+AREAS[ENEMIES[id].area].name+' và giao chiến với '+ENEMIES[id].name,boss:['boss','hidden'].includes(ENEMIES[id].rank)};}
function itemAction(c,id,target,depth=0){
 const missing=Math.max(1,target-(c.inventory[id]||0));
 if(GOODS[id].buy!==null)return {type:'buy',item:id,n:Math.min(99,missing),label:'Mua '+Math.min(99,missing)+' '+GOODS[id].name};
 for(const [guild,spec] of Object.entries(GUILDS)){if(spec.stage>c.stage)continue;try{if(offerList(c,guild).some(x=>x.id===id)){const q=marketQuote(c,guild,id);if(q.stock>0)return {type:'trade',request:{guild,id,target:(c.inventory[id]||0)+Math.min(20,missing,q.stock),side:'buy',maxUnitPrice:q.cost,limit:20},label:'Mua '+GOODS[id].name+' tại '+spec.name};}}catch{}}
 const ready=c.trades.queue.find(j=>RECIPES[j.recipe]?.output===id&&['COMPLETED','FAILED'].includes(j.status));if(ready)return {type:'claim',job:ready.id,label:'Nhận kết quả chế tác '+GOODS[id].name};
 const mine=deposits(c).find(x=>x.id===id);if(mine)return {type:'gather',item:id,label:'Thu thập '+GOODS[id].name+' tại khu vực hiện tại'};
 const recipes=Object.values(RECIPES).filter(r=>r.output===id&&r.type==='stack'&&c.trades.learned[r.id]);
 if(recipes.length){
  for(const r of recipes){const q=productionTargetQuote(c,r.id,Math.min(target,(c.inventory[id]||0)+1),'auto');if(q.available)return {type:'production',recipe:r.id,target:Math.min(target,(c.inventory[id]||0)+1),label:'Đặt một mẻ '+r.name};}
  if(depth<3){const missingInput=Object.entries(recipes[0].input).find(([key,n])=>(c.inventory[key]||0)<n);if(missingInput&&missingInput[0]!==id)return itemAction(c,missingInput[0],missingInput[1],depth+1);}
 }
 const enemy=Object.values(ENEMIES).find(e=>e.rank==='normal'&&areaOpen(c,AREAS[e.area])&&e.loot.some(r=>r.id===id));
 if(enemy)return battleAction(c,enemy.id);
 return {type:'blocked',label:'Tìm nguồn '+GOODS[id].name,reason:'Chưa có nguồn mua, phương đã học hoặc đối thủ thường phù hợp đang mở.',jump:'source:'+id};
}
function codexAction(c,category){
 const cats=category==='all'?Object.keys(CODEX_CATS):[category],copy=structuredClone(c);syncCodex(copy);
 for(const cat of cats)for(const [id,row] of Object.entries(codexCatalog(cat))){
  if(copy.codex.seen[cat]?.[id])continue;
  if(cat==='enemies'&&row.rank==='normal'&&areaOpen(c,AREAS[row.area]))return battleAction(c,id);
  if(cat==='gear'&&row.stage<=c.stage)return {type:'buy',item:id,n:1,label:'Mua mẫu chưa ghi '+row.name};
  if(cat==='goods'&&(GOODS[id].buy!==null))return itemAction(c,id,1);
  const kind={beasts:'pet',puppets:'puppet',formations:'formation',artifacts:'artifact'}[cat];if(kind&&row.minStage<=c.stage)return companionAction(c,kind,id);
 }
 return {type:'blocked',label:'Khám phá đồ giám tiếp theo',reason:'Các mục chưa thấy còn điều kiện cảnh giới, Boss hoặc nguồn chế tác. Mở đồ giám để chọn nguồn cụ thể.',jump:'nav:codex'};
}
function actionFor(c,step){
 const k=step.kind;
 if(k==='item')return itemAction(c,step.key,step.target);
 if(k==='wins'){const id=AREAS[c.journey.area].enemies.find(id=>ENEMIES[id].rank==='normal');return battleAction(c,id);}
 if(k==='tower')return {type:'tower',label:'Bắt đầu tầng Vấn Đạo Tháp kế tiếp',boss:true};
 if(k==='codex')return codexAction(c,step.key);
 if(['pet_level','puppet_level','artifact_level','formation_level'].includes(k))return companionAction(c,k.split('_')[0],step.key);
 if(['health','mana'].includes(k)){const id=k==='health'?'hpPill':'mpPill';return (c.inventory[id]||0)>0?{type:'consume',item:id,label:'Dùng một '+GOODS[id].name}:itemAction(c,id,1);}
 if(k==='equipped'){
  for(const slot of Object.keys(EQUIP_SLOTS)){if(c.journey.equipped[slot])continue;const g=c.journey.gear.find(g=>GEAR[g.base].slot===slot&&GEAR[g.base].stage<=c.stage&&!Object.values(c.journey.equipped).includes(g.uid));
   if(g)return {type:'equip',uid:g.uid,slot,label:'Trang bị '+GEAR[g.base].name+' vào '+EQUIP_SLOTS[slot].name};
   const base=Object.values(GEAR).find(g=>g.slot===slot&&g.stage<=c.stage);if(base)return {type:'buy',item:base.id,n:1,label:'Mua '+base.name+' cho ô còn thiếu'};
  }
 }
 if(['enhance','refine','gear_plus','gear_refine'].includes(k)){
  const kind=['refine','gear_refine'].includes(k)?'refine':'enhance',field=kind==='refine'?'refine':'plus',g=step.key?findGear(c,step.key):[...c.journey.gear].sort((a,b)=>(b[field]||0)-(a[field]||0)).find(g=>(g[field]||0)<step.target);
  if(g)return {type:'gear',uid:g.uid,options:{kind,target:Math.min(step.target,(g[field]||0)+1),maxAttempts:1,stoneLimit:c.stones},label:'Thử '+(kind==='refine'?'tinh luyện':'cường hóa')+' '+GEAR[g.base].name+' một lần'};
  return {type:'blocked',label:'Chọn trang bị để rèn',reason:'Chưa có món được chọn hoặc món đã rời túi.',jump:'nav:equipment'};
 }
 if(k==='realm'){
  const a=advanceInfo(c);if(a.ready)return {type:'breakthrough',label:'Thử đột phá cấp kế tiếp theo quy tắc hiện tại'};
  if(a.blockers.some(x=>x.id==='qi')&&!c.training)return {type:'training',label:'Bật tu luyện tích lũy tu vi'};
  const material=a.blockers.find(x=>own(GOODS,x.id));if(material)return itemAction(c,material.id,material.target);
  if(a.blockers.some(x=>['resolve','mind','demons','perfect'].includes(x.id)))return {type:'calm',label:'Tĩnh tâm miễn phí 30 giây để chuẩn bị'};
  if(a.blockers.some(x=>x.id==='pill')&&a.id)return itemAction(c,a.id,1);
  return {type:'blocked',label:'Hoàn tất điều kiện đột phá',reason:a.blockers.map(x=>x.label).join(' · ')||'Đã chạm giới hạn Phàm Giới.',jump:a.ascent.available&&!a.ascent.done?'nav:dao':'nav:cultivate'};
 }
 return {type:'blocked',label:'Mở hệ thống thực hiện mục tiêu',reason:'Chưa có thao tác khả dụng từ trạng thái hiện tại.',jump:step.jump};
}
function performAction(c,a,now){
 requirePeace(c);
 if(a.type==='buy')return buy(c,a.item,a.n,now);
 if(a.type==='equip')return equip(c,a.uid,false,a.slot);
 if(a.type==='consume')return consume(c,a.item,now);
 if(a.type==='battle'){visit(c,a.area,now);return startBattle(c,a.enemy,now,false,1);}
 if(a.type==='tower')return startTowerChallenge(c,now);
 if(a.type==='companion'){const q=companionUpgradeQuote(c,a.request);return executeCompanionUpgrade(c,a.request,q.token,now);}
 if(a.type==='gear')return runGearGoal(c,a.uid,a.options,now);
 if(a.type==='trade'){const q=cappedTradeQuote(c,a.request);return executeCappedTrade(c,a.request,q.token,now);}
 if(a.type==='production'){const q=productionTargetQuote(c,a.recipe,a.target,'auto');return enqueueProductionTarget(c,a.recipe,a.target,'auto',q.token,now);}
 if(a.type==='claim')return queueAction(c,a.job,'claim');
 if(a.type==='gather')return startGather(c,a.item);
 if(a.type==='training'){if(!c.training)setTraining(c,now);return;}
 if(a.type==='calm')return perform(c,'calm','','',now);
 if(a.type==='breakthrough')return breakthrough(c,now);
 throw Error(a.reason||'Thao tác chưa khả dụng.');
}
export function goalActionPlan(c,goalId){
 const goal=progressionView(c).goals.find(x=>x.id===goalId);if(!goal)throw Error('Mục tiêu không còn tồn tại.');
 if(goal.status!=='active')return {goalId,name:goal.name,available:false,reason:'Mục tiêu đã hoàn thành.',steps:goal.steps,action:null,stones:'0',items:{},token:null};
 const step=goal.steps[goal.step],action=actionFor(c,step),copy=structuredClone(c);let reason='',stones='0',items={};
 try{
  performAction(copy,action,c.lastAt);stones=String(BigInt(c.stones)>BigInt(copy.stones)?BigInt(c.stones)-BigInt(copy.stones):0n);
  items=Object.fromEntries(Object.entries(c.inventory).map(([id,n])=>[id,Math.max(0,n-(copy.inventory[id]||0))]).filter(([,n])=>n));
  reason=resourceCostReason(c,stones,items,{protectBreakthrough:action.type!=='breakthrough'})||'';
 }catch(error){reason=error.message;}
 const companions=structuredClone(c.companions);for(const pet of Object.values(companions.pets))delete pet.qi;for(const puppet of Object.values(companions.puppets))delete puppet.energy;
 const token=JSON.stringify([goalId,goal.step,step.kind,step.key,step.target,action,stones,items,c.stones,c.inventory,c.journey.equipped,c.journey.gear.map(g=>[g.uid,g.plus,g.refine||0]),companions.pets,companions.puppets,companions.formations,companions.artifacts]);
 return {goalId,name:goal.name,stepIndex:goal.step,steps:goal.steps,action,available:!reason,reason,stones,items,token,
  note:'Chỉ thực hiện thao tác đã xem trước. Trận đấu, mẻ nghề hoặc thời gian tu luyện cần hoàn tất rồi mới đánh giá mục tiêu. Không tự chi cho các bước sau; rèn và đột phá vẫn có thể thất bại.'};
}
export function executeGoalAction(c,goalId,token,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');const q=goalActionPlan(c,goalId);
 if(!q.available)throw Error(q.reason);if(q.token!==token)throw Error('Mục tiêu, cấu hình hoặc chi phí đã thay đổi. Hãy xem trước lại.');
 const work=structuredClone(c),result=performAction(work,q.action,now);syncCodex(work);settleProgress(work,now);reconcileState(c,work);return {result,action:q.action,goalId};
}
