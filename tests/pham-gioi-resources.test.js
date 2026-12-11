import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {GOODS} from '../dist/game/items.js';
import {protectedStack} from '../dist/game/bag.js';
import {JOBS,learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob} from '../dist/game/trades/production.js';
import {offerList} from '../dist/game/trades/market.js';
import {HERBS,catalog} from '../dist/game/trades/catalog.js';
import {resourceDashboard,resourcePolicy,resourceCostReason,configureResourceReserves,saveResourceGoal,removeResourceGoal,materialPlan,productionTargetQuote,enqueueProductionTarget,cappedTradeQuote,executeCappedTrade,harvestReady,buildingPlan,executeBuildingPlan,validResourceDevelopment,dispatchResourceAction,configureProductionGoals,saveProductionGoal,controlProductionGoal,runProductionGoals,nextProductionGoalAt,productionGoalView} from '../dist/game/pham-gioi/resources.js';
const T=1740000000000;
function make(){return createCharacter({name:'Resource QA',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'resources-r3'},T);}
function funded(){const c=make();c.stage=37;c.realmLevel=migratedLevel(37);c.stones='1000000';c.inventory.mat01=10000;c.inventory.mat20=10000;c.journey.mp=stats(c).mana;return c;}
function craft(){const c=funded();for(const id of Object.keys(JOBS)){learnJob(c,id);c.trades.jobs[id].xp=6000;c.trades.jobs[id].tool=9;}const r=Object.values(RECIPES).find(r=>r.type==='stack'&&r.job==='alchemy'&&r.source==='Sư phụ');for(const [id,n] of Object.entries(r.input))give(c,id,n*50,2);obtain(c,r.id);learn(c,r.id);return {c,r};}

test('resource views and production quotes do not initialize or mutate a save',()=>{
 const {c,r}=craft(),before=structuredClone(c);resourceDashboard(c);resourcePolicy(c);materialPlan(c,r.output,10);productionTargetQuote(c,r.id,10,'auto');assert.deepEqual(c,before);assert.equal(c.phamGioi,undefined);
});
test('named funds allocate once by priority without duplicating owned stock or stones',()=>{
 const c=make();c.stones='100';c.inventory.mat01=10;c.optimization.automation.budget.reservePercent=0;
 configureResourceReserves(c,{stones:'10',items:{mat01:2}},T);
 saveResourceGoal(c,{name:'Ưu tiên thấp',stones:'80',items:{mat01:8},priority:10},T);
 saveResourceGoal(c,{name:'Ưu tiên cao',stones:'60',items:{mat01:5},priority:90},T);
 const p=resourcePolicy(c);assert.equal(p.reserveStones,'100');assert.equal(p.availableStones,'0');assert.equal(p.items.mat01,10);assert.equal(p.assignments[0].stones,'60');assert.equal(p.assignments[1].stones,'30');assert.equal(p.assignments[1].missing.mat01,5);
 const id=p.assignments[0].id;removeResourceGoal(c,id,T);assert.equal(resourcePolicy(c).availableStones,'10');assert.equal(validResourceDevelopment(c),true);assert.deepEqual(readSave(c),c);
});
test('invalid goals, unsafe keys and malformed quantities leave the original save exact',()=>{
 const c=make(),before=structuredClone(c);for(const items of [{mat01:-1},{unknown:2},JSON.parse('{"__proto__":2}')])assert.throws(()=>configureResourceReserves(c,{stones:'0',items},T));
 assert.throws(()=>saveResourceGoal(c,{name:'x',stones:'-1',items:{}},T));assert.deepEqual(c,before);
});
test('dynamic breakthrough protection reserves novice herb/mat01 and paid gate stones',()=>{
 const c=make();c.optimization.automation.budget.reservePercent=0;c.inventory.herb=1;
 assert.equal(resourcePolicy(c).items.herb,1);assert.match(resourceCostReason(c,'0',{herb:1}),/dự trữ/);assert.equal(resourcePolicy(c,{protectBreakthrough:false}).items.herb,undefined);
 c.stage=1;c.realmLevel=5;c.inventory.mat01=2;assert.equal(resourcePolicy(c).items.mat01,2);assert.match(resourceCostReason(c,'0',{mat01:1}),/dự trữ/);
 c.stage=9;c.realmLevel=migratedLevel(9);const cost=advanceInfo(c).cost;c.stones=String(cost+1);assert.equal(resourcePolicy(c).reserveStones,String(cost));assert.match(resourceCostReason(c,'2',{}),/dự trữ/);
 configureResourceReserves(c,{stones:'3',items:{herb:4}},T);const gatePolicy=resourcePolicy(c,{protectBreakthrough:false});assert.equal(gatePolicy.reserveStones,'3');assert.equal(gatePolicy.items.herb,4);
});
test('production target uses one canonical escrow, pending attempts, reserves and actual 80% offline time',()=>{
 const {c,r}=craft();configureResourceReserves(c,{stones:'100',items:{[Object.keys(r.input)[0]]:20}},T);
 const q=productionTargetQuote(c,r.id,6,'auto'),before=structuredClone(c);assert.equal(q.available,true);assert.equal(q.n,6);assert.equal(q.offlineDurationMs,Math.ceil(q.durationMs/.8));
 enqueueProductionTarget(c,r.id,6,'auto',q.token,T);assert.equal(c.trades.queue.length,1);assert.equal(BigInt(before.stones)-BigInt(c.stones),BigInt(q.stones));for(const [id,n] of Object.entries(q.items))assert.equal(before.inventory[id]-c.inventory[id],n);
 assert.equal(productionTargetQuote(c,r.id,6,'auto').n,0);const after=structuredClone(c);assert.throws(()=>enqueueProductionTarget(c,r.id,6,'auto',q.token,T),/đổi/);assert.deepEqual(c,after);readSave(c);
});
test('production refuses locked or favorite ingredients and active-state conflict without any escrow',()=>{
 const {c,r}=craft(),key=Object.keys(r.input)[0];c.trades.favorite[key]=true;
 const q=productionTargetQuote(c,r.id,3,'auto');assert.equal(q.available,false);let before=structuredClone(c);assert.throws(()=>enqueueProductionTarget(c,r.id,3,'auto',q.token,T));assert.deepEqual(c,before);
 delete c.trades.favorite[key];c.dao.study={type:'calm',target:'calm',left:30000};const active=productionTargetQuote(c,r.id,3,'active');assert.equal(active.available,false);before=structuredClone(c);assert.throws(()=>enqueueProductionTarget(c,r.id,3,'active',active.token,T));assert.deepEqual(c,before);
});
test('production confirmation tolerates passive MP recovery but rejects changed affordable quantity',()=>{
 const {c,r}=craft();c.journey.mp=stats(c).mana-5;const q=productionTargetQuote(c,r.id,2,'auto');assert(q.available);const mp=c.journey.mp;
 advance(c,T+5000);assert(c.journey.mp>mp);assert.equal(productionTargetQuote(c,r.id,2,'auto').token,q.token);
 const before=BigInt(c.stones);enqueueProductionTarget(c,r.id,2,'auto',q.token,T+5000);assert.equal(before-BigInt(c.stones),BigInt(q.stones));assert.equal(c.trades.queue.length,1);readSave(c);
 const {c:d,r:rd}=craft();d.journey.mp=rd.mp;const limited=productionTargetQuote(d,rd.id,2,'auto');assert.equal(limited.n,1);advance(d,T+10000);assert.equal(productionTargetQuote(d,rd.id,2,'auto').n,2);
 const snapshot=structuredClone(d);assert.throws(()=>enqueueProductionTarget(d,rd.id,2,'auto',limited.token,T+10000),/đổi/);assert.deepEqual(d,snapshot);
});
test('capped market purchase enforces stock target, max price, reserves and stale quote',()=>{
 const c=funded(),id=HERBS[0].id;const req={guild:'thanhVan',id,target:5,side:'buy',maxUnitPrice:100000,limit:20};
 const q=cappedTradeQuote(c,req);assert.equal(q.n,5);assert(q.available);const before=BigInt(c.stones);executeCappedTrade(c,req,q.token,T);assert.equal(c.inventory[id],5);assert.equal(before-BigInt(c.stones),BigInt(q.total));assert.equal(cappedTradeQuote(c,req).n,0);
 const snap=structuredClone(c);assert.throws(()=>executeCappedTrade(c,req,q.token,T),/đổi/);assert.deepEqual(c,snap);
 assert.equal(cappedTradeQuote(c,{...req,target:10,maxUnitPrice:1}).available,false);readSave(c);
});
test('surplus sales keep protected stock and use quality-aware canonical sale values',()=>{
 const c=funded(),item=Object.values(catalog).find(x=>x.stage<=c.stage&&!protectedStack(c,x.id));
 assert(item,'fixture has a non-progression sale candidate');give(c,item.id,10,3);configureResourceReserves(c,{stones:'0',items:{[item.id]:4}},T);
 const req={guild:'thanhVan',id:item.id,target:3,side:'sell',limit:20};const q=cappedTradeQuote(c,req);assert.equal(q.n,6);assert(q.available);const wallet=BigInt(c.stones);executeCappedTrade(c,req,q.token,T);assert.equal(c.inventory[item.id],4);assert.equal(BigInt(c.stones)-wallet,BigInt(q.total));
 c.trades.favorite[item.id]=true;assert.equal(cappedTradeQuote(c,{...req,target:0}).available,false);assert.match(resourceCostReason(c,'0',{[item.id]:1}),/yêu thích/);readSave(c);
});
test('harvest batch retains full-bag receipt and claims independent completed field safely once',()=>{
 const {c,r}=craft();enqueueJob(c,r.id,1,'auto');stepJob(c,1000000);c.trades.queue[0].outcomes[0].ok=true;c.trades.queue[0].outcomes[0].bonus=false;c.trades.queue[0].status='COMPLETED';c.inventory[r.output]=999999999;
 const fieldId=HERBS.find(x=>x.id!==r.output).id;c.trades.field[0]={id:fieldId,age:60000,ms:60000,water:false,fertilizer:false};
 const report=harvestReady(c,T);assert.equal(report.claimed.length,1);assert.equal(report.blocked.length,1);assert.equal(c.trades.queue[0].status,'COMPLETED');assert.equal(c.trades.field[0],null);const after=structuredClone(c);const again=harvestReady(c,T);assert.equal(again.claimed.length,0);assert.deepEqual(c,after);
 c.inventory[r.output]=0;assert.equal(harvestReady(c,T).claimed.length,1);assert.equal(c.trades.queue[0].status,'CLAIMED');readSave(c);
});
test('building plan quotes exact existing costs, obeys realm caps and never heals on switching stats',()=>{
 const c=funded();c.hp=1;const req=[{kind:'domicile',id:'meditation',target:3},{kind:'cave',id:'tuLinhTran',target:2}],before=structuredClone(c),q=buildingPlan(c,req);assert.equal(q.steps.length,5);assert.deepEqual(c,before);
 executeBuildingPlan(c,req,q.token,T);assert.equal(c.optimization.domicile.levels.meditation,3);assert.equal(c.systems.cave.chambers.tuLinhTran,2);assert.equal(BigInt(before.stones)-BigInt(c.stones),BigInt(q.stones));assert.equal(c.hp,1);readSave(c);
 const newChar=make();newChar.stones='10000';newChar.inventory.mat01=100;const capped=buildingPlan(newChar,[{kind:'domicile',id:'field',target:10}]);assert.equal(capped.steps.length,1);assert.equal(capped.complete,false);
});
test('resource extension preserves unknown keys and validation rejects future namespace versions',()=>{
 const c=make();configureResourceReserves(c,{stones:'0',items:{}},T);c.phamGioi.resources.extension={keep:['all',42]};assert(validResourceDevelopment(c));assert.deepEqual(readSave(c).phamGioi.resources.extension,{keep:['all',42]});
 c.phamGioi.resources.version=2;assert.equal(validResourceDevelopment(c),false);const before=structuredClone(c);assert.throws(()=>dispatchResourceAction(c,{id:'resource.unknown'},T));assert.deepEqual(c,before);
});
test('production scheduler requires explicit enable and offline permission, with one action per boundary',()=>{
 const {c,r}=craft();saveProductionGoal(c,{recipeId:r.id,target:3},T);let before=structuredClone(c);
 assert.equal(runProductionGoals(c,T).ran,false);assert.equal(nextProductionGoalAt(c,T),Infinity);assert.deepEqual(c,before);
 configureProductionGoals(c,{enabled:true,offline:false,periodLimit:'100',maxBatches:3},T);before=structuredClone(c);
 assert.equal(runProductionGoals(c,T,{offline:true}).ran,false);assert.deepEqual(c,before);assert.equal(nextProductionGoalAt(c,T,true),Infinity);
 const result=runProductionGoals(c,T);assert(result.ran);assert.equal(result.kind,'enqueue');assert.equal(c.trades.queue.length,1);assert.equal(c.optimization.automation.ledger.spent,result.spent);assert.equal(c.optimization.automation.ledger.byCategory.cultivation,result.spent);assert.equal(c.phamGioi.resources.production.spent,result.spent);
 before=structuredClone(c);assert.equal(runProductionGoals(c,T).ran,false);assert.deepEqual(c,before);assert.equal(nextProductionGoalAt(c,T),T+5000);readSave(c);
});
test('production planner resumes existing receipt after save, claims once and stops at target',()=>{
 const {c,r}=craft(),g=saveProductionGoal(c,{recipeId:r.id,target:2},T);configureProductionGoals(c,{enabled:true,offline:true},T);assert(runProductionGoals(c,T,{offline:true}).ran);
 const job=c.trades.queue[0];stepJob(c,job.ms);for(const o of job.outcomes){o.ok=true;o.bonus=false;}job.status='COMPLETED';
 const resumed=readSave(JSON.parse(JSON.stringify(c))),result=runProductionGoals(resumed,T+5000,{offline:true});assert.equal(result.kind,'claim');assert.equal(resumed.trades.queue[0].status,'CLAIMED');assert.equal(resumed.inventory[r.output],2);assert.equal(productionGoalView(resumed).goals.find(x=>x.id===g.id).status,'done');assert.equal(nextProductionGoalAt(resumed,T+10000),Infinity);
 const before=structuredClone(resumed);assert.equal(runProductionGoals(resumed,T+10000).ran,false);assert.deepEqual(resumed,before);
});
test('production planner enforces own and shared budgets, fitted batch size and protected inputs',()=>{
 const {c,r}=craft();saveProductionGoal(c,{recipeId:r.id,target:10},T);configureProductionGoals(c,{enabled:true,periodLimit:'5',maxBatches:1},T);const result=runProductionGoals(c,T);assert(result.ran);assert(BigInt(result.spent)<=5n);assert(result.n<10);assert.equal(c.phamGioi.resources.production.batches,1);
 const {c:b,r:rb}=craft();b.optimization.automation.budget.periodLimit='1';saveProductionGoal(b,{recipeId:rb.id,target:1},T);configureProductionGoals(b,{enabled:true,periodLimit:'100'},T);const wallet=b.stones,inventory={...b.inventory};assert.equal(runProductionGoals(b,T).ran,false);assert.equal(b.stones,wallet);assert.deepEqual(b.inventory,inventory);assert.equal(b.trades.queue.length,0);
 const {c:d,r:rd}=craft();const input=Object.keys(rd.input)[0];d.trades.favorite[input]=true;saveProductionGoal(d,{recipeId:rd.id,target:1},T);configureProductionGoals(d,{enabled:true},T);assert.equal(runProductionGoals(d,T).ran,false);assert.equal(d.trades.queue.length,0);
});
test('production goal priorities claim only their own jobs and do not double-reserve attempts',()=>{
 const {c,r}=craft(),other=Object.values(RECIPES).find(x=>x.id!==r.id&&x.type==='stack'&&x.source==='Sư phụ');for(const [id,n] of Object.entries(other.input))give(c,id,n*10,2);obtain(c,other.id);learn(c,other.id);
 saveProductionGoal(c,{recipeId:r.id,target:3,priority:10},T);const high=saveProductionGoal(c,{recipeId:other.id,target:2,priority:90},T);configureProductionGoals(c,{enabled:true,periodLimit:'1000'},T);const result=runProductionGoals(c,T);assert.equal(result.goalId,high.id);assert.equal(c.trades.queue[0].recipe,other.id);assert.equal(c.trades.queue.length,1);
 runProductionGoals(c,T+5000);assert.equal(c.trades.queue.filter(z=>z.recipe===other.id).length,1);readSave(c);
});
test('production pause preserves paid escrow, remove requires settlement and full-bag claim remains pending',()=>{
 const {c,r}=craft(),g=saveProductionGoal(c,{recipeId:r.id,target:2},T);configureProductionGoals(c,{enabled:true},T);runProductionGoals(c,T);const before=structuredClone(c.trades.queue[0]);controlProductionGoal(c,g.id,'pause',T+1);assert.deepEqual(c.trades.queue[0],before);assert.equal(runProductionGoals(c,T+5000).ran,false);assert.throws(()=>controlProductionGoal(c,g.id,'remove',T+2),/mẻ/i);
 controlProductionGoal(c,g.id,'resume',T+5000);const job=c.trades.queue[0];stepJob(c,job.ms);for(const o of job.outcomes){o.ok=true;o.bonus=false;}job.status='COMPLETED';c.inventory[r.output]=999999999;
 assert.equal(runProductionGoals(c,T+5000).ran,false);assert.equal(c.trades.queue[0].status,'COMPLETED');assert(productionGoalView(c).goals[0].reason.includes('đầy'));
 c.inventory[r.output]=0;assert.equal(runProductionGoals(c,T+10000).kind,'claim');controlProductionGoal(c,g.id,'remove',T+10001);assert.equal(productionGoalView(c).goals.length,0);readSave(c);
});
test('externally completed stock target stops spending but still settles every paid receipt',()=>{
 const {c,r}=craft();c.optimization.automation.budget.periodLimit='10000';c.optimization.automation.budget.itemLimit=999;const target=productionTargetQuote(c,r.id,20).n+1;saveProductionGoal(c,{recipeId:r.id,target},T);configureProductionGoals(c,{enabled:true,periodLimit:'1000'},T);
 assert.equal(runProductionGoals(c,T).kind,'enqueue');assert.equal(runProductionGoals(c,T+5000).kind,'enqueue');assert.equal(c.trades.queue.length,2);
 c.inventory[r.output]=target;const wallet=c.stones,spent=c.phamGioi.resources.production.spent;
 assert.equal(runProductionGoals(c,T+10000).ran,false);assert.equal(productionGoalView(c).goals[0].status,'active');assert.equal(c.stones,wallet);assert.equal(c.trades.queue.length,2);
 for(let i=0;i<2;i++){
  const job=c.trades.queue[i];stepJob(c,job.ms);for(const o of job.outcomes){o.ok=true;o.bonus=false;}job.status='COMPLETED';
  const result=runProductionGoals(c,T+15000+i*5000);assert.equal(result.kind,'claim');assert.equal(c.trades.queue[i].status,'CLAIMED');
  assert.equal(productionGoalView(c).goals[0].status,i===0?'active':'done');
 }
 assert.equal(c.inventory[r.output],target*2);assert.equal(c.stones,wallet);assert.equal(c.phamGioi.resources.production.spent,spent);assert.equal(nextProductionGoalAt(c,T+25000),Infinity);readSave(c);
});
