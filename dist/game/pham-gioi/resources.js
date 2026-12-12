// Phàm Giới resource planning. All goods, prices, recipes and rewards come
// from the active Site catalogs; plans never manufacture inventory or time.
import {GOODS,GEAR} from '../items.js';
import {protectedStack} from '../bag.js';
import {saleValue,availableGear} from '../equipment.js';
import {resolveItemSources} from '../sources.js';
import {catalog,GUILDS} from '../trades/catalog.js';
import {RECIPES,preview,enqueueJob,queueAction} from '../trades/production.js';
import {offerList,quote as marketQuote,trade,saleTotal,openOrders,orderQuote,deliver,claimAuction} from '../trades/market.js';
import {deposits,stockNode,startGather,fieldAction,finishGather,plantAge} from '../trades/land.js';
import {unit} from '../trades/state.js';
import {canManageDomicile,domicileView,domicileUpgradeInfo,upgradeDomicile,domicileHarvestInfo,harvestDomicile} from '../optimization/domicile.js';
import {claimCompanionExpedition} from '../optimization/adapter.js';
import {requirePeace} from '../optimization/resources.js';
import {reconcileState,decimal,integer,validTime,dayAt} from '../optimization/state.js';
import {stats,power,normalizeVitals} from '../stats.js';
import {performSystem,CAVE_CHAMBERS,SECTS,SPIRITS,SEALS,TITLES,EXPEDITIONS,resonanceInfo,expeditionClaimCount} from '../systems.js';
import {trackMission} from '../missions.js';
import {advanceInfo} from '../engine.js';
import {syncAutomationLedger} from '../optimization/budget.js';
import {validTrades} from '../trades/validate.js';
import {economicFrame,recordEconomicTransition,validEconomicObservation,economyAuditView,enableEconomyObservation} from './economy-observations.js';
import {expandedStorage} from '../../scope.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=(x,max=80)=>typeof x==='string'&&x.length>0&&x.length<=max&&!/[\u0000-\u001f]/.test(x);
const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const safeItems=x=>object(x)&&Object.keys(x).length<=40&&Object.entries(x).every(([id,n])=>own(GOODS,id)&&integer(n,0,999999999));
const defaults=()=>({version:1,reserveStones:'0',itemReserve:{},goals:[],history:[],serial:0});
const snapshot=c=>c.phamGioi?.resources||defaults();

export function ensureResourceDevelopment(c){
 c.phamGioi??={version:1};need(object(c.phamGioi)&&c.phamGioi.version===1,'Dữ liệu Phàm Giới thuộc phiên bản khác.');c.phamGioi.resources??=defaults();
 need(validResourceDevelopment(c),'Sổ tài nguyên Phàm Giới không hợp lệ.');return c.phamGioi.resources;
}
export function validResourceDevelopment(c){
 const s=c.phamGioi?.resources;if(s===undefined)return true;
 return object(s)&&s.version===1&&decimal(s.reserveStones)&&safeItems(s.itemReserve)&&integer(s.serial)&&
  Array.isArray(s.goals)&&s.goals.length<=12&&new Set(s.goals.map(x=>x.id)).size===s.goals.length&&s.goals.every(x=>object(x)&&/^fund[1-9]\d*$/.test(x.id)&&text(x.name)&&safeItems(x.items)&&decimal(x.stones)&&integer(x.priority,0,100)&&validTime(x.at))&&
  Array.isArray(s.history)&&s.history.length<=96&&s.history.every(x=>object(x)&&integer(x.id,1,s.serial)&&validTime(x.at)&&text(x.type,40)&&text(x.label,160)&&typeof x.stones==='string'&&/^-?\d{1,500}$/.test(x.stones)&&safeItems(x.items))&&validProductionGoals(s.production)&&validEconomicObservation(c)&&validDaoPlanner(s.daoPlanner);
}
const newProductionGoals=()=>({version:1,enabled:false,offline:false,periodLimit:'100',maxBatches:20,day:-1,spent:'0',batches:0,clock:0,nextAt:0,serial:0,goals:[]});
function validProductionGoals(p){
 if(p===undefined)return true;
 return object(p)&&p.version===1&&typeof p.enabled==='boolean'&&typeof p.offline==='boolean'&&decimal(p.periodLimit)&&decimal(p.spent)&&integer(p.maxBatches,1,1000)&&integer(p.batches,0,1000)&&integer(p.day,-1,100000001)&&validTime(p.clock)&&validTime(p.nextAt)&&integer(p.serial)&&Array.isArray(p.goals)&&p.goals.length<=12&&new Set(p.goals.map(x=>x.id)).size===p.goals.length&&p.goals.every(g=>object(g)&&/^work[1-9]\d*$/.test(g.id)&&own(RECIPES,g.recipeId)&&RECIPES[g.recipeId].type==='stack'&&integer(g.target,1,999999999)&&['active','auto'].includes(g.mode)&&integer(g.priority,0,100)&&['active','paused','done'].includes(g.status)&&integer(g.batches)&&integer(g.produced,0,999999999)&&validTime(g.at)&&typeof g.reason==='string'&&g.reason.length<=180&&Array.isArray(g.jobs)&&g.jobs.length<=8&&new Set(g.jobs).size===g.jobs.length&&g.jobs.every(id=>typeof id==='string'&&/^job[1-9]\d*$/.test(id)));
}
function ensureProductionGoals(c){const s=ensureResourceDevelopment(c);s.production??=newProductionGoals();return s.production;}
function record(c,type,label,before,now){
 const s=ensureResourceDevelopment(c);need(s.serial<Number.MAX_SAFE_INTEGER,'Sổ tài nguyên đã đạt giới hạn.');
 const items={};for(const id of Object.keys(GOODS)){const n=(c.inventory[id]||0)-(before.inventory[id]||0);if(n>0)items[id]=n;}
 s.history.unshift({id:++s.serial,at:now,type,label,stones:String(BigInt(c.stones)-BigInt(before.stones)),items:Object.fromEntries(Object.entries(items).slice(0,40))});s.history.length=Math.min(96,s.history.length);
 recordEconomicTransition(c,economicFrame(before),{source:['buy','sell','order'].includes(type)?'trade':type==='dao'?'systems':type==='building'?'domicile':type.startsWith('production')?'craft':'activity',now,label});
}

// Existing absolute/percentage reserves and new named funds share one wallet.
// Allocation is deterministic and never counts one owned item in two funds.
export function resourcePolicy(c,{omitGoal=null,protectBreakthrough=true}={}){
 const s=snapshot(c),a=c.optimization?.automation,b=a?.budget;
 const opening=max(BigInt(c.stones),BigInt(a?.ledger?.opening||c.stones));
 let stones=max(BigInt(s.reserveStones),max(BigInt(b?.reserveStones||'0'),opening*BigInt(b?.reservePercent||0)/100n));
 const items={};for(const id of new Set([...Object.keys(s.itemReserve),...Object.keys(b?.itemReserve||{})]))items[id]=Math.max(s.itemReserve[id]||0,b?.itemReserve?.[id]||0);
 if(protectBreakthrough&&b?.protectBreakthrough){
  const gate=advanceInfo(c,a?.actions?.['AUTO-02']?.options?.minGrade??1);
  if(!gate.final){
   if(!gate.novice)stones=max(stones,BigInt(gate.cost||0));
   for(const row of gate.materials||[])items[row.id]=Math.max(items[row.id]||0,row.count);
   if(gate.id&&gate.grade>0&&!gate.minor)items[gate.id]=Math.max(items[gate.id]||0,1);
  }
 }
 const assignments=[];
 for(const g of [...s.goals].sort((x,y)=>y.priority-x.priority||x.id.localeCompare(y.id))){
  if(g.id===omitGoal)continue;
  const left=max(0n,BigInt(c.stones)-stones),allocated=min(left,BigInt(g.stones)),row={id:g.id,name:g.name,stones:String(allocated),stonesMissing:String(BigInt(g.stones)-allocated),items:{},missing:{}};
  stones+=allocated;
  for(const [id,n] of Object.entries(g.items)){const n0=Math.min(n,Math.max(0,(c.inventory[id]||0)-(items[id]||0)));items[id]=(items[id]||0)+n0;row.items[id]=n0;row.missing[id]=n-n0;}
  assignments.push(row);
 }
 return {reserveStones:String(stones),availableStones:String(max(0n,BigInt(c.stones)-stones)),items,assignments};
}
export function resourceCostReason(c,stones='0',items={},options={}){
 const p=resourcePolicy(c,options),price=typeof stones==='number'?String(stones):stones;
 if(!decimal(price)||!safeItems(items))return 'Chi phí không hợp lệ.';
 if(BigInt(price)>0n&&BigInt(c.stones)-BigInt(price)<BigInt(p.reserveStones))return 'Giữ linh thạch dự trữ và quỹ mục tiêu.';
 for(const [id,n] of Object.entries(items)){
  if(n&&(c.journey.locked[id]||c.journey.bagStars?.[id]||c.trades?.favorite[id]))return 'Nguyên liệu đã khóa hoặc yêu thích: '+GOODS[id].name;
  if((c.inventory[id]||0)-n<(p.items[id]||0))return 'Thiếu nguyên liệu khả dụng sau dự trữ: '+GOODS[id].name;
 }
 return null;
}
export function configureResourceReserves(c,{stones,items},now=c.lastAt){
 need(validTime(now)&&decimal(stones)&&safeItems(items),'Dự trữ không hợp lệ.');
 const w=structuredClone(c),s=ensureResourceDevelopment(w);s.reserveStones=stones;s.itemReserve={...items};record(w,'reserve','Cập nhật dự trữ',c,now);reconcileState(c,w);return resourcePolicy(c);
}
export function saveResourceGoal(c,{id=null,name,stones='0',items={},priority=50},now=c.lastAt){
 need(validTime(now)&&text(name)&&decimal(stones)&&safeItems(items)&&integer(priority,0,100),'Quỹ mục tiêu không hợp lệ.');
 const w=structuredClone(c),s=ensureResourceDevelopment(w);let g=id?s.goals.find(x=>x.id===id):null;
 if(id)need(g,'Không tìm thấy quỹ mục tiêu.');else{need(s.goals.length<12,'Tối đa 12 quỹ mục tiêu.');id='fund'+(s.serial+1);g={id};s.goals.push(g);}
 Object.assign(g,{name,stones,items:{...items},priority,at:now});record(w,'fund',name,c,now);reconcileState(c,w);return {...g};
}
export function removeResourceGoal(c,id,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');const w=structuredClone(c),s=ensureResourceDevelopment(w);need(s.goals.some(x=>x.id===id),'Quỹ không tồn tại.');s.goals=s.goals.filter(x=>x.id!==id);record(w,'fund','Giải phóng quỹ mục tiêu',c,now);reconcileState(c,w);
}

export function economyOverview(c){
 const p=resourcePolicy(c),s=snapshot(c),m=c.trades.market;
 let stacks=0n,gear=0n;const inventory=[];
 for(const [id,n] of Object.entries(c.inventory)){if(!own(GOODS,id)||!n)continue;const item=GOODS[id],excluded=['quest','special','treasure'].includes(item.category),value=excluded?0n:BigInt(n)*BigInt(Math.max(0,Math.floor(item.price||0)));stacks+=value;inventory.push({id,name:item.name,quantity:n,reserved:Math.min(n,p.items[id]||0),available:Math.max(0,n-(p.items[id]||0)),protected:protectedStack(c,id),referenceValue:String(value),excluded});}
 for(const g of c.journey.gear)gear+=BigInt(saleValue(g));
 const today=dayAt(c.lastAt),recent=m.history.filter(x=>dayAt(x.at)===today),daily=recent.reduce((a,x)=>a+BigInt(x.amount),0n);
 return {wallet:c.stones,policy:p,inventory,referenceValue:{stacks:String(stacks),gear:String(gear),total:String(BigInt(c.stones)+stacks+gear),description:'Giá NPC tham chiếu; trang bị đang dùng vẫn có giá trị tham chiếu nhưng không phải tiền có thể chi.'},income:m.income,expense:m.expense,net:String(BigInt(m.income)-BigInt(m.expense)),recentDailyNet:String(daily),dailyComplete:m.history.length<64||dayAt(m.history.at(-1).at)<today,history:structuredClone(s.history),goals:structuredClone(s.goals),audit:economyAuditView(c)};
}
export function materialPlan(c,id,target){
 need(own(GOODS,id)&&integer(target,1,999999999),'Mục tiêu vật phẩm không hợp lệ.');
 const p=resourcePolicy(c),owned=c.inventory[id]||0,available=Math.max(0,owned-(p.items[id]||0)),missing=Math.max(0,target-available);
 return {id,name:GOODS[id].name,target,owned,available,missing,sources:resolveItemSources(c,id),recipes:Object.values(RECIPES).filter(r=>r.output===id&&r.type==='stack').map(r=>({id:r.id,name:r.name,learned:!!c.trades.learned[r.id],stage:r.stage,inputs:Object.entries(r.input).map(([key,n])=>({id:key,name:GOODS[key].name,required:n*missing,owned:c.inventory[key]||0,missing:Math.max(0,n*missing-Math.max(0,(c.inventory[key]||0)-(p.items[key]||0)))}))})),nodes:deposits(c).filter(x=>x.id===id).map(x=>({id:x.id,remaining:stockNode(c,x.id)}))};
}
function productionToken(c,id,target,mode,q){return JSON.stringify([id,target,mode,c.trades.revision,c.trades.serial,c.stones,c.inventory,c.trades.queue.map(x=>[x.id,x.status,x.n]),q.n,q.fee,q.chance,resourcePolicy(c),c.journey.locked,c.journey.bagStars,c.trades.favorite]);}
export function productionTargetQuote(c,recipeId,target,mode='auto'){
 need(own(RECIPES,recipeId)&&integer(target,1,999999999)&&['auto','active'].includes(mode),'Mục tiêu sản xuất không hợp lệ.');
 const v=preview(c,recipeId),r=v.r;need(r.type==='stack','Mục tiêu tồn kho chỉ dùng cho sản phẩm xếp chồng.');
 const owned=c.inventory[r.output]||0,pending=c.trades.queue.filter(z=>!['CANCELLED','CLAIMED','FAILED'].includes(z.status)&&RECIPES[z.recipe]?.output===r.output).reduce((n,z)=>n+z.n,0),missing=Math.max(0,target-owned-pending),p=resourcePolicy(c);
 let maxCount=Math.min(v.max,...Object.entries(r.input).map(([id,n])=>Math.floor(Math.max(0,(c.inventory[id]||0)-(p.items[id]||0))/n)),Number(min(20n,BigInt(p.availableStones)/BigInt(v.fee))));
 if(Object.keys(r.input).some(id=>c.journey.bagStars?.[id]||c.trades.favorite[id]))maxCount=0;
 const n=Math.max(0,Math.min(20,missing,maxCount)),inputs=Object.fromEntries(Object.entries(r.input).map(([id,q])=>[id,q*n]));
 let reason=missing===0?'Đã đủ tồn kho hoặc số mẻ đang chờ.':!v.eligible?'Chưa đủ phương, nghề hoặc công cụ.':n===0?'Thiếu nguyên liệu, linh lực hoặc ngân sách sau dự trữ.':c.battle?'Kết thúc chiến đấu trước khi đặt mẻ.':c.trades.queue.filter(z=>!['CANCELLED','CLAIMED'].includes(z.status)).length>=8?'Hàng đợi đã đủ 8 mẻ.':null;
 if(mode==='active'&&(c.journey.farm.active||c.dao.study||c.trades.mine))reason='Đang có hoạt động chủ động khác.';
 const out={recipeId,output:r.output,name:r.name,target,owned,pending,missing,n,mode,fee:v.fee,stones:String(n*v.fee),items:inputs,mp:n*r.mp,durationMs:n*v.ms,offlineDurationMs:Math.ceil(n*v.ms/0.8),chance:v.chance,expectedOutput:n*v.chance/100,available:!reason,reason};out.token=productionToken(c,recipeId,target,mode,out);return out;
}
export function enqueueProductionTarget(c,recipeId,target,mode,expectedQuote,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');const q=productionTargetQuote(c,recipeId,target,mode);need(q.token===expectedQuote,'Báo giá sản xuất đã đổi; hãy xem lại.');need(q.available,q.reason);
 const w=structuredClone(c);enqueueJob(w,recipeId,q.n,mode);w.trades.revision++;record(w,'production',q.name,c,now);reconcileState(c,w);return {job:c.trades.queue.at(-1).id,...q};
}

export function configureProductionGoals(c,patch,now=c.lastAt){
 need(object(patch)&&validTime(now)&&Object.keys(patch).every(k=>['enabled','offline','periodLimit','maxBatches'].includes(k)),'Thiết lập điều phối sản xuất không hợp lệ.');
 const w=structuredClone(c),p=ensureProductionGoals(w),next={...p,...patch};
 need(validProductionGoals(next),'Kiểm tra ngân sách, số mẻ và quyền ngoại tuyến.');
 Object.assign(p,next);if(p.enabled)p.nextAt=Math.max(now,p.clock);record(w,'productionConfig','Cập nhật điều phối sản xuất',c,now);reconcileState(c,w);return structuredClone(p);
}
export function saveProductionGoal(c,{id=null,recipeId,target,mode='auto',priority=50},now=c.lastAt){
 need(validTime(now)&&own(RECIPES,recipeId)&&RECIPES[recipeId].type==='stack'&&integer(target,1,999999999)&&['auto','active'].includes(mode)&&integer(priority,0,100),'Mục tiêu sản xuất không hợp lệ.');
 const w=structuredClone(c),p=ensureProductionGoals(w);let g=id?p.goals.find(x=>x.id===id):null;
 if(id){need(g,'Mục tiêu sản xuất không tồn tại.');need(!g.jobs.length||g.recipeId===recipeId,'Nhận hoặc hủy các mẻ của mục tiêu trước khi đổi công thức.');}
 else{need(p.goals.length<12&&p.serial<Number.MAX_SAFE_INTEGER,'Đã đạt giới hạn mục tiêu sản xuất.');g={id:'work'+(++p.serial),jobs:[],batches:0,produced:0};p.goals.push(g);}
 Object.assign(g,{recipeId,target,mode,priority,status:'active',at:now,reason:'Chờ điều phối đã bật'});p.nextAt=Math.max(now,p.clock);record(w,'productionGoal','Mục tiêu '+RECIPES[recipeId].name,c,now);reconcileState(c,w);return structuredClone(g);
}
export function controlProductionGoal(c,id,op,now=c.lastAt){
 need(validTime(now)&&['pause','resume','remove'].includes(op),'Điều khiển mục tiêu không hợp lệ.');const w=structuredClone(c),p=ensureProductionGoals(w),g=p.goals.find(x=>x.id===id);need(g,'Mục tiêu không tồn tại.');
 if(op==='remove'){need(!g.jobs.some(id=>w.trades.queue.some(z=>z.id===id&&!['CANCELLED','CLAIMED'].includes(z.status))),'Mẻ đã trả nguyên liệu vẫn được giữ; nhận hoặc hủy mẻ trước khi xóa mục tiêu.');p.goals=p.goals.filter(x=>x.id!==id);}
 else{g.status=op==='pause'?'paused':'active';g.reason=op==='pause'?'Tạm dừng đặt mẻ mới; mẻ đã trả phí vẫn còn':'Tiếp tục từ hàng đợi đã lưu';if(op==='resume')p.nextAt=Math.max(now,p.clock);}
 record(w,'productionGoal',op==='remove'?'Xóa mục tiêu sản xuất':g.reason,c,now);reconcileState(c,w);return op;
}
export function nextProductionGoalAt(c,now=c.lastAt,offline=false){
 const p=c.phamGioi?.resources?.production;
 if(!p?.enabled||offline&&!p.offline||!p.goals.some(g=>g.status==='active'))return Infinity;
 return Math.max(now,p.nextAt,p.clock);
}
export function productionGoalView(c){
 const p=c.phamGioi?.resources?.production||newProductionGoals();
 return {...structuredClone(p),intervalMs:5000,sharedBudgetCategory:'cultivation',goals:p.goals.map(g=>{const r=RECIPES[g.recipeId];return {...structuredClone(g),name:r.name,output:r.output,owned:c.inventory[r.output]||0,pending:c.trades.queue.filter(z=>g.jobs.includes(z.id)&&!['CANCELLED','CLAIMED'].includes(z.status)).reduce((n,z)=>n+z.n,0),missing:Math.max(0,g.target-(c.inventory[r.output]||0))};})};
}
function productionBudgetReason(c,p,price,items){
 const a=c.optimization.automation,l=a.ledger,b=a.budget,money=BigInt(price);
 const resourceReason=resourceCostReason(c,price,items);if(resourceReason)return resourceReason;
 if(money+BigInt(p.spent)>BigInt(p.periodLimit))return 'Đạt ngân sách sản xuất trong ngày.';
 if(p.batches>=p.maxBatches)return 'Đạt số mẻ sản xuất trong ngày.';
 if(money+BigInt(l.spent)>BigInt(b.periodLimit))return 'Đạt ngân sách Thiên Cơ chung trong ngày.';
 if(money+BigInt(l.byCategory.cultivation)>BigInt(b.periodLimit)*BigInt(a.weights.cultivation)/100n)return 'Đạt phân bổ tu luyện và sản xuất của Thiên Cơ.';
 for(const [id,n] of Object.entries(items))if((l.items[id]||0)+n>b.itemLimit)return 'Đạt hạn mức nguyên liệu Thiên Cơ: '+GOODS[id].name;
 return null;
}
// Root calls this only at the existing five-second settlement boundary. Every
// invocation attempts at most one canonical claim or enqueue. No render calls.
// The caller's writer lease/settle transaction makes the copied update durable.
export function runProductionGoals(c,now=c.lastAt,{offline=false}={}){
 need(validTime(now)&&typeof offline==='boolean','Mốc điều phối sản xuất không hợp lệ.');
 const current=c.phamGioi?.resources?.production;
 if(!current?.enabled||offline&&!current.offline||now<current.nextAt||now<current.clock)return {ran:false,reason:'Điều phối đang tắt, chưa đến lượt hoặc không được chạy ngoại tuyến.'};
 if(!current.goals.some(g=>g.status==='active'))return {ran:false,reason:'Không còn mục tiêu đang chạy.'};
 const w=structuredClone(c),p=ensureProductionGoals(w),day=Math.max(dayAt(now),p.day);syncAutomationLedger(w,now);
 if(day>p.day){p.day=day;p.spent='0';p.batches=0;}p.clock=now;p.nextAt=Math.min(8640000000000000,now+5000);if(now>=8640000000000000-5000)p.enabled=false;
 let result={ran:false,reason:'Chờ nguyên liệu hoặc kết quả đang sản xuất.'};
 const ordered=p.goals.filter(g=>g.status==='active').sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
 for(const goal of ordered){
  goal.jobs=goal.jobs.filter(id=>w.trades.queue.some(z=>z.id===id&&!['CANCELLED','CLAIMED'].includes(z.status)));
  const recipe=RECIPES[goal.recipeId],finished=w.trades.queue.find(z=>goal.jobs.includes(z.id)&&['COMPLETED','FAILED'].includes(z.status));
  if(finished){
   const candidate=structuredClone(w),g=candidate.phamGioi.resources.production.goals.find(g=>g.id===goal.id),old=candidate.inventory[recipe.output]||0;
   try{
    queueAction(candidate,finished.id,'claim');candidate.trades.revision++;g.jobs=g.jobs.filter(id=>id!==finished.id);g.produced=Math.min(999999999,g.produced+Math.max(0,(candidate.inventory[recipe.output]||0)-old));g.reason='Đã nhận mẻ '+finished.id;g.at=now;
    if((candidate.inventory[recipe.output]||0)>=g.target&&!g.jobs.length){g.status='done';g.reason='Đã đạt tồn kho mục tiêu.';}
    record(candidate,'productionClaim','Nhận '+recipe.name,w,now);need(validResourceDevelopment(candidate)&&validTrades(candidate),'Dữ liệu nhận mẻ chưa hợp lệ.');reconcileState(w,candidate);result={ran:true,kind:'claim',goalId:goal.id,jobId:finished.id,spent:'0'};
   }catch(e){goal.reason=String(e.message).slice(0,180);result={ran:false,reason:goal.reason,goalId:goal.id};}
   break;
  }
  if((w.inventory[recipe.output]||0)>=goal.target){
   // Another source can fill this target while already-paid work is running.
   // Stop enqueueing, but retain the active receipt owner until every such
   // job is claimed/cancelled; otherwise completion strands its paid output.
   if(!goal.jobs.length){goal.status='done';goal.reason='Đã đạt tồn kho mục tiêu.';}
   else goal.reason='Đã đủ tồn kho; chờ nhận các mẻ đã trả phí.';
   continue;
  }
  let q;try{q=productionTargetQuote(w,goal.recipeId,goal.target,goal.mode);}catch(e){goal.reason=String(e.message).slice(0,180);continue;}
  if(!q.available){goal.reason=q.reason;continue;}
  // Fit one batch to both its own budget and the shared automation ledger.
  let n=q.n,price,items,reason;
  while(n>0){price=String(n*q.fee);items=Object.fromEntries(Object.entries(RECIPES[goal.recipeId].input).map(([id,v])=>[id,n*v]));reason=productionBudgetReason(w,p,price,items);if(!reason)break;n--;}
  if(n===0){goal.reason=reason||'Chưa đủ ngân sách đặt một sản phẩm.';continue;}
  const candidate=structuredClone(w),cp=candidate.phamGioi.resources.production,g=cp.goals.find(g=>g.id===goal.id),before=BigInt(candidate.stones),beforeItems={...candidate.inventory};
  try{
   enqueueJob(candidate,goal.recipeId,n,goal.mode);const job=candidate.trades.queue.at(-1),spent=before-BigInt(candidate.stones),used={};
   for(const [id,v] of Object.entries(beforeItems)){const count=v-(candidate.inventory[id]||0);if(count>0){need(count<=(items[id]||0),'Nguyên liệu thực tế vượt báo giá.');used[id]=count;}}
   need(spent>=0n&&spent<=BigInt(price),'Chi phí thực tế vượt báo giá.');const actualReason=productionBudgetReason(w,p,String(spent),used);need(!actualReason,actualReason);
   const ledger=candidate.optimization.automation.ledger;ledger.spent=String(BigInt(ledger.spent)+spent);ledger.byCategory.cultivation=String(BigInt(ledger.byCategory.cultivation)+spent);for(const [id,v] of Object.entries(used))ledger.items[id]=(ledger.items[id]||0)+v;
   cp.spent=String(BigInt(cp.spent)+spent);cp.batches++;g.batches++;g.jobs.push(job.id);g.at=now;g.reason='Đã đặt '+n+' sản phẩm; chờ kết quả thật.';candidate.trades.revision++;
   record(candidate,'productionAuto','Tự đặt '+recipe.name+' ×'+n,w,now);need(validResourceDevelopment(candidate)&&validTrades(candidate),'Dữ liệu mẻ tự động chưa hợp lệ.');reconcileState(w,candidate);result={ran:true,kind:'enqueue',goalId:goal.id,jobId:job.id,n,spent:String(spent),items:used};
  }catch(e){goal.reason=String(e.message).slice(0,180);result={ran:false,goalId:goal.id,reason:goal.reason};}
  break;
 }
 reconcileState(c,w);return result;
}

export function cappedTradeQuote(c,{guild,id,target,side='buy',maxUnitPrice=1000000000,limit=20}){
 need(GUILDS.some(g=>g.id===guild)&&own(catalog,id)&&integer(target,0,999999999)&&['buy','sell'].includes(side)&&integer(maxUnitPrice,1,1000000000)&&integer(limit,1,20),'Giao dịch mục tiêu không hợp lệ.');
 const q=marketQuote(c,guild,id),p=resourcePolicy(c),held=c.inventory[id]||0;
 let n=side==='buy'?Math.min(limit,Math.max(0,target-held),Math.max(0,q.stock),Number(min(20n,BigInt(p.availableStones)/BigInt(q.cost)))):Math.min(limit,Math.max(0,held-Math.max(target,p.items[id]||0)));
 let reason=null;
 if(side==='sell'&&protectedStack(c,id)){n=0;reason='Vật phẩm được bảo vệ hoặc phục vụ tiến cảnh.';}
 if(side==='buy'&&!offerList(c,guild).some(x=>x.id===id)){n=0;reason='Mặt hàng không có trong đợt bán này.';}
 if(side==='buy'&&q.cost>maxUnitPrice){n=0;reason='Giá đơn vị vượt hạn mức.';}
 if(side==='buy')n=Math.min(n,999999999-held);
 if(!n&&!reason)reason=side==='buy'&&held>=target?'Đã đủ tồn kho mục tiêu.':side==='sell'?'Không có phần dư sau dự trữ.':'Hết hàng hoặc thiếu ngân sách khả dụng.';
 const total=side==='buy'?q.cost*n:saleTotal(c,id,n,q.bid),token=JSON.stringify([guild,id,target,side,maxUnitPrice,limit,q.day,q.stock,q.cost,q.bid,held,c.stones,c.trades.revision,c.trades.qualities[id],c.trades.favorite[id],c.journey.locked[id],c.journey.bagStars?.[id],p]);
 return {guild,id,name:catalog[id].name,target,side,maxUnitPrice,limit,n,day:q.day,unitPrice:side==='buy'?q.cost:q.bid,total:String(total),stock:q.stock,available:!reason,reason,token,quote:q};
}
export function executeCappedTrade(c,request,expectedQuote,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');const q=cappedTradeQuote(c,request);need(q.token===expectedQuote,'Bảng giá hoặc tài nguyên đã đổi; hãy xem lại.');need(q.available,q.reason);
 const w=structuredClone(c);trade(w,q.guild,q.id,q.n,q.side==='sell',q.day);w.trades.revision++;record(w,q.side,q.name,c,now);reconcileState(c,w);return q;
}
export function resourceOrders(c){
 const p=resourcePolicy(c),out=[];
 for(const g of GUILDS.filter(g=>c.stage>=g.stage))for(const o of openOrders(c,g.id)){
  const q=orderQuote(c,o.id),reason=c.trades.market.orders[o.id]===q.cycle?'Đã giao trong chu kỳ này.':resourceCostReason(c,'0',{[q.x.id]:o.quantity});
  const readyReason=reason||(unit(c,q.x.id,o.quality)<o.quantity?'Chưa đủ phẩm chất đơn hàng.':null);
  out.push({id:o.id,name:o.name,item:q.x.id,quantity:o.quantity,quality:o.quality,reward:q.reward,cycle:q.cycle,until:q.until,available:!readyReason&&Math.max(0,(c.inventory[q.x.id]||0)-(p.items[q.x.id]||0))>=o.quantity,reason:readyReason,token:JSON.stringify([o.id,q.cycle,c.trades.revision,c.inventory[q.x.id],c.trades.qualities[q.x.id],p,c.journey.locked[q.x.id],c.journey.bagStars?.[q.x.id],c.trades.favorite[q.x.id]])});
 }return out;
}
export function deliverResourceOrder(c,id,token,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');const q=resourceOrders(c).find(x=>x.id===id);need(q&&q.token===token&&q.available,q?.reason||'Đơn hàng đã đổi hoặc chưa đủ hàng.');
 const w=structuredClone(c);deliver(w,id,q.cycle);w.trades.revision++;record(w,'order',q.name,c,now);reconcileState(c,w);return q;
}

export function harvestReady(c,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');
 need(!c.battle&&!c.journey.farm.active&&!c.dao.study&&!(c.trades.mine?.left>0)&&!c.trades.queue.some(z=>z.mode==='active'&&['QUEUED','RUNNING'].includes(z.status)),'Kết thúc hoạt động chủ động trước khi thu hoạch.');
 const beforeItems={...c.inventory};
 const w=structuredClone(c),claimed=[],blocked=[];
 const attempt=(id,label,fn)=>{const d=structuredClone(w);try{fn(d);reconcileState(w,d);claimed.push({id,label});}catch(e){blocked.push({id,label,reason:e.message});}};
 // Each reward is committed only with its own original receipt. A full bag
 // leaves that reward pending while independent ready products can be claimed.
 if(w.trades.mine?.left===0)attempt('gather','Thu thập',d=>{finishGather(d);need(!d.trades.mine,'Túi vật phẩm đầy; sản lượng còn chờ.');});
 for(const z of w.trades.queue.filter(x=>['COMPLETED','FAILED'].includes(x.status)))attempt(z.id,RECIPES[z.recipe].name,d=>queueAction(d,z.id,'claim'));
 for(let i=0;i<w.trades.field.length;i++)if(w.trades.field[i]?.age>=w.trades.field[i]?.ms)attempt('field'+i,'Linh điền '+(i+1),d=>fieldAction(d,i,'harvest'));
 if(w.optimization?.companionExpedition?.remaining===0)attempt('expedition','Linh thú thám hiểm',d=>claimCompanionExpedition(d,now));
 if(domicileHarvestInfo(w,now).ready)attempt('domicile','Động phủ',d=>harvestDomicile(d,now));
 for(const a of w.trades.market.auctions.filter(x=>['WON','LOST'].includes(x.status)))attempt(a.id,'Quyết toán đấu giá',d=>claimAuction(d,a.id));
 if(claimed.length){w.trades.revision++;record(w,'harvest','Thu hoạch '+claimed.length+' kết quả',c,now);reconcileState(c,w);}
 return {claimed,blocked,items:Object.fromEntries(Object.keys(GOODS).map(id=>[id,(c.inventory[id]||0)-(beforeItems[id]||0)]).filter(([,n])=>n>0))};
}

const buildingRequest=(x)=>object(x)&&['domicile','cave'].includes(x.kind)&&typeof x.id==='string'&&integer(x.target,1,10);
export function buildingPlan(c,requests){
 need(Array.isArray(requests)&&requests.length>=1&&requests.length<=12&&requests.every(buildingRequest),'Kế hoạch công trình không hợp lệ.');
 const w=structuredClone(c),before=stats(c),steps=[],blocked=[];let stones=0n;const items={};
 for(const req of requests){
  const has=req.kind==='domicile'?own(c.optimization?.domicile?.levels,req.id):own(CAVE_CHAMBERS,req.id);need(has,'Công trình không tồn tại.');
  const level=()=>req.kind==='domicile'?w.optimization.domicile.levels[req.id]:w.systems.cave.chambers[req.id];
  while(level()<req.target){
   const old=level(),d=structuredClone(w);let price,mats;
   if(req.kind==='domicile'){const q=domicileUpgradeInfo(w,req.id);if(!q.available){blocked.push({id:req.id,reason:q.reason});break;}price=q.cost.stones;mats=q.cost.materials;}
   else{price=CAVE_CHAMBERS[req.id].baseCost*(old+1);mats=old>=3?{mat01:old-2}:{};}
   const reason=resourceCostReason(w,String(price),mats);if(reason){blocked.push({id:req.id,reason});break;}
   try{
    if(!expandedStorage()||!canManageDomicile(d))requirePeace(d);
    if(req.kind==='domicile')upgradeDomicile(d,req.id,old,c.lastAt);
    else performSystem(d,'caveUpgrade',req.id,c.lastAt);
   }catch(e){blocked.push({id:req.id,reason:e.message});break;}
   reconcileState(w,d);steps.push({kind:req.kind,id:req.id,from:old,to:old+1,stones:String(price),items:mats});stones+=BigInt(price);for(const [id,n] of Object.entries(mats))items[id]=(items[id]||0)+n;
  }
 }
 const after=stats(w),token=JSON.stringify([requests,c.stones,c.inventory,c.systems.cave,c.optimization?.domicile,resourcePolicy(c)]);
 return {requests:structuredClone(requests),steps,blocked,stones:String(stones),items,before,after,delta:Object.fromEntries(Object.keys(before).filter(k=>typeof before[k]==='number').map(k=>[k,after[k]-before[k]])),powerDelta:power(after)-power(before),available:steps.length>0,complete:blocked.length===0,token};
}
export function executeBuildingPlan(c,requests,token,now=c.lastAt){
 need(validTime(now),'Thời gian không hợp lệ.');const q=buildingPlan(c,requests);need(q.token===token,'Công trình hoặc ngân sách đã đổi.');need(q.available,'Chưa có bước nâng công trình khả dụng.');
 const w=structuredClone(c);for(const x of q.steps){if(x.kind==='domicile')upgradeDomicile(w,x.id,x.from,now);else performSystem(w,'caveUpgrade',x.id,now);}normalizeVitals(w);record(w,'building','Nâng '+q.steps.length+' cấp công trình',c,now);reconcileState(c,w);return q;
}
export function buildingReturnAnalysis(c,requests,{hoursPerDay=1}={}){
 need(Number.isFinite(hoursPerDay)&&hoursPerDay>0&&hoursPerDay<=24,'Số giờ chơi mỗi ngày phải trong khoảng 0–24.');
 const q=buildingPlan(c,requests),old=c.optimization?.domicile.levels.field||0,fieldSteps=q.steps.filter(x=>x.kind==='domicile'&&x.id==='field'),level=fieldSteps.at(-1)?.to??old;
 const beforeYield=old?1+Math.floor(old/2):0,afterYield=level?1+Math.floor(level/2):0,delta=afterYield-beforeYield,unitPrice=GOODS.herb.price||0,reference=delta*unitPrice;
 const materialsReference=Object.entries(q.items).reduce((n,[id,count])=>n+BigInt(Math.floor(GOODS[id]?.price||0))*BigInt(count),0n),outlay=BigInt(q.stones)+materialsReference;
 const paybackDays=reference>0?String((outlay+BigInt(reference)-1n)/BigInt(reference)):null;
 return {...q,hoursPerDay,directYield:{item:'herb',perDay:afterYield,deltaPerDay:delta,npcReferencePerDay:String(reference),paybackDays},materialsReference:String(materialsReference),referenceOutlay:String(outlay),trainingGainPerDay:Number.isFinite(q.delta.rate)?Math.max(0,q.delta.rate)*hoursPerDay*3600:0,
  note:reference>0?'Hoàn vốn tham chiếu giả định thu mỗi ngày và quy đổi Linh thảo đúng giá NPC. Đây không phải linh thạch tự phát sinh; không cộng sản lượng cho công trình chỉ tăng chỉ số.':'Bước nâng này không tăng sản lượng trực tiếp. So sánh chỉ số và tu vi; không có thời gian hoàn vốn bằng linh thạch.'};
}
export function warehouseForecast(c){
 const arrivals=[],paused=[];let ahead=0;
 for(const z of c.trades.queue.filter(x=>!['CANCELLED','CLAIMED'].includes(x.status))){
  const r=RECIPES[z.recipe];if(!r)continue;
  if(z.status==='PAUSED'){paused.push(z.id);continue;}
  const ready=['COMPLETED','FAILED'].includes(z.status);if(!ready)ahead+=z.left;
  if(r.type==='stack')arrivals.push({id:r.output,quantity:ready?z.outcomes.filter(x=>x.ok).length:z.n,etaMs:ready?0:ahead,source:'Mẻ '+z.id,certainty:ready?'Đã có kết quả':'Sản lượng tối đa, chưa bảo đảm'});
  if(r.type==='gear')arrivals.push({id:'gear',quantity:ready?z.outcomes.filter(x=>x.ok).length:z.n,etaMs:ready?0:ahead,source:'Mẻ '+z.id,certainty:ready?'Đã có kết quả':'Số trang bị tối đa'});
  const bonus=ready?z.outcomes.filter(x=>x.ok&&x.bonus).length:z.n;
  if(bonus)arrivals.push({id:Object.values(catalog).find(x=>x.category==='herb')?.id,quantity:bonus,etaMs:ready?0:ahead,source:'Phụ phẩm '+z.id,certainty:ready?'Đã có kết quả':'Trường hợp phụ phẩm tối đa'});
  const refund=ready?z.outcomes.filter(x=>!x.ok&&x.refund).length:z.n;
  if(refund)arrivals.push({id:Object.keys(r.input)[0],quantity:refund,etaMs:ready?0:ahead,source:'Vật liệu hoàn '+z.id,certainty:ready?'Đã có kết quả':'Trường hợp hoàn nguyên liệu tối đa'});
 }
 for(const [index,f] of c.trades.field.entries())if(f)arrivals.push({id:f.id,quantity:2+(f.fertilizer?1:0)+Math.min(3,Math.floor(Math.log10(plantAge(f)))),etaMs:Math.max(0,Math.ceil((f.ms-f.age)/(f.water?2:1))),source:'Linh điền '+(index+1),certainty:'Lượng thu nếu nhận ở độ tuổi hiện tại'});
 if(c.trades.mine)arrivals.push({id:c.trades.mine.id,quantity:c.trades.mine.quantity,etaMs:c.trades.mine.left,source:'Thu thập',certainty:'Biên nhận thu thập'});
 const harvest=domicileHarvestInfo(c);if(harvest.ready)arrivals.push({id:'herb',quantity:harvest.quantity,etaMs:0,source:'Động phủ',certainty:'Đã sẵn sàng'});
 const out=[];for(const id of new Set(arrivals.map(x=>x.id).filter(Boolean))){
  const current=id==='gear'?c.journey.gear.length:c.inventory[id]||0,free=id==='gear'?availableGear(c):999999999-current,list=arrivals.filter(x=>x.id===id).sort((a,b)=>a.etaMs-b.etaMs);let total=0,fullAt=null;
  for(const x of list){total+=x.quantity;if(total>free&&fullAt===null)fullAt=x.etaMs;}
  out.push({id,name:id==='gear'?'Trang bị':GOODS[id]?.name||id,current,free,pendingMaximum:total,possibleOverflow:Math.max(0,total-free),etaMs:fullAt,offlineEtaMs:fullAt===null?null:Math.ceil(fullAt/.8),arrivals:list});
 }
 return {rows:out.sort((a,b)=>b.possibleOverflow-a.possibleOverflow),paused,note:'Dự báo chỉ dùng mẻ và phần thưởng đã có. Các mẻ chưa xong dùng giới hạn sản lượng tối đa; không tự nhận, không xóa phần chờ. Không suy thời điểm đầy từ sản lượng liên tục chưa được đặt.'};
}
export function sourceIncomeComparison(c){
 const rows=[],hour=(value,ms)=>String(BigInt(value)*3600000n/BigInt(ms)),s=c.systems;
 rows.push({id:'sect',name:'Tông vụ',available:!!s.sect.id,cashPerCycle:String(10+s.sect.rank*6),periodMs:20000,cashPerHour:hour(10+s.sect.rank*6,20000),referencePerHour:null,condition:s.sect.id?'Làm nhiệm vụ ngay mỗi khi hết hồi; không tính thời gian thao tác.':'Cần gia nhập tông môn.'});
 rows.push({id:'tower',name:'Quét Tháp Thí Luyện',available:s.tower.best>0,cashPerCycle:String(Math.max(10,s.tower.best*6)),periodMs:30000,cashPerHour:hour(Math.max(10,s.tower.best*6),30000),referencePerHour:null,condition:'Chỉ quét tầng đã vượt; đây là tháp cũ Tiên Đạo Các, không phải Vấn Đạo Tháp.'});
 for(const x of Object.values(EXPEDITIONS))rows.push({id:'expedition.'+x.id,name:x.name,available:c.stage>=x.stage,cashPerCycle:String(28*(1+Math.floor(c.stage/5))),periodMs:x.ms,cashPerHour:hour(28*(1+Math.floor(c.stage/5)),x.ms),referencePerHour:null,condition:'Giả định nhận rương và bắt đầu lại ngay; chỉ một bí cảnh chạy cùng lúc, chưa tính giá trị trang bị và tu vi.'});
 const field=c.optimization?.domicile.levels.field||0,yieldPerDay=field?1+Math.floor(field/2):0;
 rows.push({id:'domicile.field',name:'Linh điền Động phủ',available:field>0,cashPerCycle:'0',periodMs:86400000,cashPerHour:'0',referencePerHour:hour(yieldPerDay*(GOODS.herb.price||0),86400000),condition:'Thu một lần/ngày; quy đổi Linh thảo theo giá NPC, không tự nhận linh thạch.'});
 for(const r of Object.values(RECIPES).filter(x=>x.type==='stack'&&c.trades.learned[x.id]).slice(0,12)){
  const q=preview(c,r.id),inputValue=Object.entries(r.input).reduce((n,[id,count])=>n+count*Math.floor(GOODS[id]?.price||0),0),gross=(GOODS[r.output]?.price||0)*q.chance/100,net=gross-inputValue-q.fee;
  rows.push({id:'craft.'+r.id,name:r.name,available:!!q.eligible&&q.max>0,cashPerCycle:String(-q.fee),periodMs:q.ms,cashPerHour:hour(-q.fee,q.ms),referencePerHour:String(Math.floor(net*3600000/q.ms)),inputReference:String(inputValue),chance:q.chance,condition:'Kỳ vọng sản phẩm chính theo cơ hội hiện tại; trừ giá tham chiếu nguyên liệu và phí. Chưa tính phụ phẩm, thời gian tìm vật tư, hồi linh lực hoặc lợi thế giá thị trường; chỉ một hàng đợi nghề.'});
 }
 return {rows,observed:economyAuditView(c).sources,note:'Tách tiền mặt nhận trực tiếp với giá trị hàng tham chiếu. Tốc độ lý thuyết giả định thao tác liên tục và đủ điều kiện; số liệu quan sát là bằng chứng thực từ lúc bật sổ, không bảo đảm hiệu suất tương lai. Các hoạt động dùng chung nhân vật/hàng đợi không cộng tốc độ với nhau.'};
}

// Every option maps to a real systems.js operation. Resonance is analytical;
// it has no extra purchase button or artificial upgrade currency.
const DAO_OPS=Object.freeze({towerChallenge:'Tháp',towerSweep:'Tháp',sectJoin:'Tông môn',sectTask:'Tông môn',sectPromote:'Tông môn',sectBuy:'Tông môn',expStart:'Bí cảnh',expClaim:'Bí cảnh',temperTribulation:'Độ kiếp luyện thể',caveUpgrade:'Động phủ',spiritUnlock:'Chiến linh',spiritEquip:'Chiến linh',spiritUpgrade:'Chiến linh',marrowCleanse:'Tẩy tủy',rootRefine:'Tẩy tủy',titleClaim:'Danh hiệu',titleEquip:'Danh hiệu',sealCondense:'Luân hồi',sealEngrave:'Luân hồi'});
function validDaoRequest(r){return object(r)&&own(DAO_OPS,r.op)&&typeof r.arg==='string'&&r.arg.length<=80&&integer(r.runs,1,20);}
export function daoActionCatalog(c){
 const out=[];const push=(op,arg,name)=>out.push({id:op+'|'+arg,op,arg,name,group:DAO_OPS[op]});
 for(const [op,name] of Object.entries({towerChallenge:'Vượt tầng kế tiếp',towerSweep:'Quét tầng đã vượt',sectTask:'Làm nhiệm vụ tông môn',sectPromote:'Thăng chức tông môn',expClaim:'Nhận rương bí cảnh',temperTribulation:'Dẫn thiên lôi tôi thể',marrowCleanse:'Tẩy tủy một bậc',rootRefine:'Tinh luyện linh căn 5%',sealCondense:'Ngưng tụ Đạo Nguyên'}))push(op,'',name);
 for(const x of Object.values(SECTS))push('sectJoin',x.id,'Gia nhập '+x.name);
 for(const id of ['hpPill','mpPill','mat01','essence','insightStone'])push('sectBuy',id,'Đổi '+GOODS[id].name);
 for(const x of Object.values(EXPEDITIONS))push('expStart',x.id,'Thám hiểm '+x.name);
 for(const x of Object.values(CAVE_CHAMBERS))push('caveUpgrade',x.id,'Nâng '+x.name);
 for(const x of Object.values(SPIRITS)){push(c.systems.spirit.unlocked[x.id]?'spiritUpgrade':'spiritUnlock',x.id,(c.systems.spirit.unlocked[x.id]?'Bồi dưỡng ':'Mở ')+x.name);if(c.systems.spirit.unlocked[x.id])push('spiritEquip',x.id,'Đổi xuất chiến '+x.name);}
 for(const x of TITLES)push(c.systems.titles.unlocked.includes(x.id)?'titleEquip':'titleClaim',x.id,(c.systems.titles.unlocked.includes(x.id)?'Trang bị ':'Nhận ')+x.name);
 for(const x of Object.values(SEALS))push('sealEngrave',x.id,'Khắc '+x.name);
 return out;
}
function daoPrice(c,request,now){
 const w=structuredClone(c),before=stats(c),inv={...c.inventory};requirePeace(w);
 const received={};let gearCount=0;const s=c.systems;
 if(request.op==='towerChallenge'){const floor=s.tower.floor+1;received.mat01=1+Math.floor(floor/3);if(floor%5===0){received.essence=1;received.hpPill=2;}}
 if(request.op==='towerSweep')received.mat01=Math.max(1,Math.floor(s.tower.best/2));
 if(request.op==='sectBuy')received[request.arg]=({hpPill:2,mpPill:2,mat01:3,essence:1,insightStone:1})[request.arg]||0;
 if(request.op==='expClaim'){const n=expeditionClaimCount(c);received.mat01=n*3;received.herb=n;gearCount=n;}
 for(const [id,n] of Object.entries(received))need((c.inventory[id]||0)+n<=999999999,'Ngăn '+(GOODS[id]?.name||id)+' thiếu chỗ; phần thưởng chưa được nhận.');
 if(gearCount)need(availableGear(c)>=gearCount,'Túi trang bị thiếu chỗ cho rương bí cảnh; rương vẫn giữ nguyên.');
 const result=performSystem(w,request.op,request.arg,now);normalizeVitals(w);
 const stones=String(max(0n,BigInt(c.stones)-BigInt(w.stones))),items={};for(const id of Object.keys(GOODS)){const n=(inv[id]||0)-(w.inventory[id]||0);if(n>0)items[id]=n;}
 return {w,stones,items,result,before,after:stats(w)};
}
export function daoActionQuote(c,{op,arg='',runs=1},now=c.lastAt){
 const request={op,arg,runs};need(validDaoRequest(request)&&validTime(now),'Thao tác Tiên Đạo Các không hợp lệ.');
 need(daoActionCatalog(c).some(x=>x.op===op&&x.arg===arg),'Chọn thao tác có trong danh mục hiện tại.');
 const before=stats(c),w=structuredClone(c),steps=[],items={};let stones=0n,reason=null;
 for(let i=0;i<runs;i++){
  try{const q=daoPrice(w,request,now),blocked=resourceCostReason(w,q.stones,q.items);if(blocked){reason=blocked;break;}steps.push({stones:q.stones,items:q.items,result:q.result});stones+=BigInt(q.stones);for(const [id,n] of Object.entries(q.items))items[id]=(items[id]||0)+n;reconcileState(w,q.w);}
  catch(e){reason=e.message;break;}
 }
 const after=stats(w),delta=Object.fromEntries(Object.keys(before).filter(k=>typeof before[k]==='number').map(k=>[k,after[k]-before[k]]));
 const extraCosts={contribution:Math.max(0,c.systems.sect.contrib-w.systems.sect.contrib),daoYuan:Math.max(0,c.systems.seals.daoYuan-w.systems.seals.daoYuan),hp:Math.max(0,c.hp-w.hp)};
 const random=op==='expClaim'?[c.rng,c.journey.serial,w.journey.gear.filter(g=>!c.journey.gear.some(x=>x.uid===g.uid)).map(({at,...g})=>g)]:null;
 // Bind the operation's reviewed costs and effects, not unrelated passive HP
 // recovery or expedition countdowns. Re-quoting still enforces all reserves,
 // ownership, capacity, cooldowns and readiness immediately before execution.
 const token=JSON.stringify([request,c.stage,steps,delta,extraCosts,random]);
 return {request,name:daoActionCatalog(c).find(x=>x.op===op&&x.arg===arg)?.name,steps,stones:String(stones),items,extraCosts,before,after,delta,powerDelta:power(after)-power(before),reason,available:steps.length>0,complete:steps.length===runs,token,resonance:resonanceInfo(c)};
}
export function executeDaoAction(c,request,token,now=c.lastAt){
 const q=daoActionQuote(c,request,now);need(q.token===token,'Điều kiện Tiên Đạo Các đã thay đổi; hãy xem lại.');need(q.available,q.reason||'Chưa có bước khả dụng.');
 const w=structuredClone(c);enableEconomyObservation(w,now);const frame=economicFrame(w);
 for(let i=0;i<q.steps.length;i++)performSystem(w,request.op,request.arg||'',now);
 normalizeVitals(w);record(w,'dao','Tiên Đạo Các: '+q.name,c,now);recordEconomicTransition(w,frame,{source:'systems',now,label:q.name});reconcileState(c,w);return q;
}
const plannerDefaults=()=>({version:1,serial:0,enabled:false,offline:false,periodLimit:'100',maxActions:20,day:-1,spent:'0',actions:0,clock:0,nextAt:0,plan:null});
function validDaoPlanner(p){
 if(p===undefined)return true;
 return object(p)&&p.version===1&&integer(p.serial)&&typeof p.enabled==='boolean'&&typeof p.offline==='boolean'&&decimal(p.periodLimit)&&integer(p.maxActions,1,200)&&integer(p.day,-1,100000001)&&decimal(p.spent)&&integer(p.actions,0,200)&&validTime(p.clock)&&validTime(p.nextAt)&&(p.plan===null||object(p.plan)&&/^dao[1-9]\d*$/.test(p.plan.id)&&text(p.plan.name,80)&&['running','paused','complete','cancelled'].includes(p.plan.status)&&Array.isArray(p.plan.steps)&&integer(p.plan.index,0,p.plan.steps.length)&&text(p.plan.reason,180)&&validTime(p.plan.startedAt)&&p.plan.steps.length>=1&&p.plan.steps.length<=16&&p.plan.steps.every(x=>validDaoRequest(x)&&integer(x.done,0,x.runs)));
}
export function saveDaoPlan(c,{name='Kế hoạch Tiên Đạo Các',steps,enabled=true,offline=false,periodLimit='100',maxActions=20},now=c.lastAt){
 need(validTime(now)&&text(name,80)&&Array.isArray(steps)&&steps.length>0&&steps.length<=16&&steps.every(s=>validDaoRequest({op:s.op,arg:s.arg||'',runs:s.runs??1}))&&typeof enabled==='boolean'&&typeof offline==='boolean'&&decimal(periodLimit)&&integer(maxActions,1,200),'Kế hoạch Tiên Đạo Các không hợp lệ.');
 for(const s of steps)need(daoActionCatalog(c).some(x=>x.op===s.op&&x.arg===(s.arg||'')),'Một bước không có trong danh mục Tiên Đạo Các.');
 const w=structuredClone(c),s=ensureResourceDevelopment(w);s.daoPlanner??=plannerDefaults();const p=s.daoPlanner;need(p.serial<Number.MAX_SAFE_INTEGER,'Đã đạt giới hạn kế hoạch.');
 p.enabled=enabled;p.offline=offline;p.periodLimit=periodLimit;p.maxActions=maxActions;p.nextAt=Math.max(now,p.clock);p.plan={id:'dao'+(++p.serial),name,steps:steps.map(x=>({op:x.op,arg:x.arg||'',runs:x.runs??1,done:0})),index:0,status:enabled?'running':'paused',reason:'Chờ chu kỳ tiếp theo.',startedAt:now};enableEconomyObservation(w,now);reconcileState(c,w);return structuredClone(p);
}
export function controlDaoPlan(c,op,now=c.lastAt){
 need(['pause','resume','cancel'].includes(op)&&validTime(now),'Điều khiển kế hoạch không hợp lệ.');const p=c.phamGioi?.resources?.daoPlanner;need(p?.plan&&!['complete','cancelled'].includes(p.plan.status),'Chưa có kế hoạch để điều khiển.');
 p.enabled=op==='resume';p.plan.status=op==='resume'?'running':op==='pause'?'paused':'cancelled';p.plan.reason=op==='resume'?'Tiếp tục kế hoạch.':op==='pause'?'Đã tạm dừng.':'Đã hủy các bước chưa chạy.';if(p.enabled)p.nextAt=Math.max(now,p.clock);return structuredClone(p);
}
export function nextDaoPlanAt(c,now=c.lastAt,offline=false){const p=c.phamGioi?.resources?.daoPlanner;return p?.enabled&&p.plan?.status==='running'&&(!offline||p.offline)?Math.max(now,p.nextAt,p.clock):Infinity;}
export function daoPlanView(c){const p=c.phamGioi?.resources?.daoPlanner;return p?structuredClone(p):plannerDefaults();}
export function runDaoPlan(c,now=c.lastAt,{offline=false}={}){
 const p=c.phamGioi?.resources?.daoPlanner;if(!p?.enabled||p.plan?.status!=='running'||offline&&!p.offline||now<Math.max(p.clock,p.nextAt))return false;
 need(validTime(now),'Thời gian kế hoạch không hợp lệ.');p.clock=Math.max(now,p.clock);p.nextAt=Math.min(8640000000000000,p.clock+5000);if(now>=8640000000000000-5000)p.enabled=false;syncAutomationLedger(c,now);const a=c.optimization.automation,day=Math.max(dayAt(now),p.day,a.ledger.day);if(day>p.day){p.day=day;p.spent='0';p.actions=0;}
 const plan=p.plan,s=plan.steps[plan.index];if(!s){p.enabled=false;plan.status='complete';plan.reason='Đã hoàn tất các bước.';return false;}
 if(p.actions>=p.maxActions){plan.reason='Đã đạt số thao tác trong ngày.';return false;}
 let q;try{q=daoActionQuote(c,{op:s.op,arg:s.arg,runs:1},now);}catch(e){plan.reason=e.message.slice(0,180);return false;}
 if(!q.available){plan.reason=String(q.reason).slice(0,180);return false;}
 const cost=BigInt(q.stones),category='cultivation',shared=a.budget;
 if(cost>0n&&(BigInt(p.spent)+cost>BigInt(p.periodLimit)||BigInt(a.ledger.spent)+cost>BigInt(shared.periodLimit))){plan.reason='Chạm ngân sách kế hoạch hoặc Thiên Cơ trong ngày.';return false;}
 const categoryCap=BigInt(shared.periodLimit)*BigInt(a.weights[category])/100n;
 if(cost>0n&&BigInt(a.ledger.byCategory[category])+cost>categoryCap){plan.reason='Đã dùng hết phần ngân sách tu luyện.';return false;}
 if(Object.entries(q.items).some(([id,n])=>(a.ledger.items[id]||0)+n>shared.itemLimit)){plan.reason='Chạm hạn mức vật tư Thiên Cơ trong ngày.';return false;}
 const w=structuredClone(c);executeDaoAction(w,{op:s.op,arg:s.arg,runs:1},q.token,now);const wp=w.phamGioi.resources.daoPlanner,wa=w.optimization.automation;
 wp.spent=String(BigInt(wp.spent)+cost);wp.actions++;wa.ledger.spent=String(BigInt(wa.ledger.spent)+cost);wa.ledger.byCategory[category]=String(BigInt(wa.ledger.byCategory[category])+cost);for(const [id,n] of Object.entries(q.items))wa.ledger.items[id]=(wa.ledger.items[id]||0)+n;
 wp.plan.steps[wp.plan.index].done++;if(wp.plan.steps[wp.plan.index].done>=wp.plan.steps[wp.plan.index].runs)wp.plan.index++;
 wp.plan.reason='Đã thực hiện '+q.name+'.';if(wp.plan.index>=wp.plan.steps.length){wp.plan.status='complete';wp.enabled=false;wp.plan.reason='Đã hoàn tất các bước.';}
 reconcileState(c,w);return true;
}
export function resourceDashboard(c){
 const home=domicileView(c),p=resourcePolicy(c);
 const fields=c.trades.field.map((f,index)=>f?{index,id:f.id,name:GOODS[f.id]?.name,ready:f.age>=f.ms,remainingMs:Math.max(0,Math.ceil((f.ms-f.age)/(f.water?2:1))),offlineRemainingMs:Math.max(0,Math.ceil((f.ms-f.age)/(f.water?2:1)/.8))}:{index,empty:true});
 return {economy:economyOverview(c),domicile:home,production:productionGoalView(c),fields,queue:c.trades.queue.map(z=>({id:z.id,name:RECIPES[z.recipe]?.name,status:z.status,n:z.n,mode:z.mode,remainingMs:z.left,offlineRemainingMs:Math.ceil(z.left/.8),ready:['COMPLETED','FAILED'].includes(z.status)})),recipes:Object.values(RECIPES).filter(r=>c.trades.learned[r.id]&&r.type==='stack').map(r=>({id:r.id,name:r.name,output:r.output,held:c.inventory[r.output]||0,inputs:r.input})),gather:deposits(c).map(x=>({id:x.id,name:x.name,remaining:stockNode(c,x.id),held:c.inventory[x.id]||0,available:Math.max(0,(c.inventory[x.id]||0)-(p.items[x.id]||0))})),orders:resourceOrders(c)};
}
export function dispatchResourceAction(c,action,now=c.lastAt){
 need(object(action)&&typeof action.id==='string','Thao tác tài nguyên không hợp lệ.');const p=action.params||{};
 switch(action.id){
  case 'resource.reserve':return configureResourceReserves(c,p,now);
  case 'resource.goal':return saveResourceGoal(c,p,now);
  case 'resource.goalRemove':return removeResourceGoal(c,p.id,now);
  case 'resource.harvest':return harvestReady(c,now);
  case 'resource.production':return enqueueProductionTarget(c,p.recipeId,p.target,p.mode||'auto',p.token,now);
  case 'resource.productionConfigure':return configureProductionGoals(c,p,now);
  case 'resource.productionGoal':return saveProductionGoal(c,p,now);
  case 'resource.productionControl':return controlProductionGoal(c,p.id,p.op,now);
  case 'resource.trade':return executeCappedTrade(c,p,p.token,now);
  case 'resource.order':return deliverResourceOrder(c,p.id,p.token,now);
  case 'resource.building':return executeBuildingPlan(c,p.requests,p.token,now);
  case 'resource.gather':{need(own(GOODS,p.id)&&validTime(now),'Nguồn thu thập không hợp lệ.');const w=structuredClone(c);startGather(w,p.id);record(w,'gather',GOODS[p.id].name,c,now);reconcileState(c,w);return p.id;}
  default:throw Error('Thao tác tài nguyên chưa được hỗ trợ.');
 }
}
export const RESOURCE_ACTIONS=Object.freeze([
 {id:'resource.reserve',label:'Dự trữ linh thạch và nguyên liệu'},
 {id:'resource.goal',label:'Quỹ mục tiêu theo độ ưu tiên'},
 {id:'resource.harvest',label:'Nhận mọi sản lượng đã hoàn tất'},
 {id:'resource.production',label:'Sản xuất đến mức tồn kho'},
 {id:'resource.productionConfigure',label:'Bật điều phối sản xuất theo ngân sách'},
 {id:'resource.productionGoal',label:'Lưu mục tiêu sản xuất liên tục đến đích'},
 {id:'resource.trade',label:'Mua hoặc bán đến mức tồn kho'},
 {id:'resource.order',label:'Giao đơn NPC sau dự trữ'},
 {id:'resource.building',label:'Thực hiện kế hoạch công trình'},
 {id:'resource.gather',label:'Thu thập nguyên liệu đã chọn'}
]);
