import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {stats} from '../dist/game/stats.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {performSystem} from '../dist/game/systems.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {startGather,finishGather} from '../dist/game/trades/land.js';
import {trade,quote as tradeQuote} from '../dist/game/trades/market.js';
import {economicFrame,recordEconomicTransition,enableEconomyObservation,economyAuditView,validEconomicObservation,startEconomicChallenge,economicAssetValue} from '../dist/game/pham-gioi/economy-observations.js';
import {daoActionCatalog,daoActionQuote,executeDaoAction,saveDaoPlan,runDaoPlan,nextDaoPlanAt,controlDaoPlan,warehouseForecast,buildingReturnAnalysis,validResourceDevelopment,configureProductionGoals,saveProductionGoal,sourceIncomeComparison} from '../dist/game/pham-gioi/resources.js';
import {renderPackageC} from '../dist/ui/pham-gioi-package-c.js';

const T=1740000000000;
function make(){return createCharacter({name:'Economy QA',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'economy-package-c'},T);}
function funded(){const c=make();c.stage=37;c.realmLevel=migratedLevel(37);c.stones='1000000';c.inventory.mat01=10000;c.inventory.mat20=10000;c.inventory.herb=10000;c.journey.mp=stats(c).mana;configureAutomation(c,{strategy:'custom',weights:{cultivation:100,combat:0,equipment:0,companions:0,reserve:0},budget:{reservePercent:0,protectBreakthrough:false,periodLimit:'10000',itemLimit:999}},T);return c;}
function craft(){const c=funded();learnJob(c,'smith');c.trades.jobs.smith.xp=6000;c.trades.jobs.smith.tool=9;const r=RECIPES.refine_ref04_dong_phoi;obtain(c,r.id);learn(c,r.id);return {c,r};}
function observe(c,fn,source='manual',now=T){const frame=economicFrame(c),result=fn();recordEconomicTransition(c,frame,{source,now});return result;}
function gather(c,id){startGather(c,id);const frame=economicFrame(c);c.trades.mine.left=0;finishGather(c);recordEconomicTransition(c,frame,{source:'gather',now:T,elapsedMs:6000});}

test('package C read-only views cover all systems without initializing a legacy save',()=>{
 const c=funded(),before=structuredClone(c);assert.equal(economyAuditView(c).enabled,false);warehouseForecast(c);const rows=daoActionCatalog(c);assert.equal(new Set(rows.map(x=>x.group)).size,9);assert.equal(rows.find(x=>x.op==='rootRefine').group,'Tẩy tủy');for(const x of rows)assert.ok(daoActionQuote(c,{op:x.op,arg:x.arg}).resonance);assert.match(renderPackageC(c),/pgc-plan/);assert.deepEqual(c,before);
});
test('ledger captures all residual wallet changes once across nested and repeated observers',()=>{
 const c=make();enableEconomyObservation(c);const outer=economicFrame(c);
 observe(c,()=>{c.stones=String(BigInt(c.stones)+30n);c.inventory.herb=(c.inventory.herb||0)+2;},'gather');
 c.stones=String(BigInt(c.stones)-5n);recordEconomicTransition(c,outer,{source:'settlement',now:T+1000,elapsedMs:1000});
 const before=structuredClone(c.phamGioi.resources.economy);recordEconomicTransition(c,outer,{source:'settlement',now:T+1000,elapsedMs:1000});
 const view=economyAuditView(c);assert.equal(view.totals.income,'30');assert.equal(view.totals.expense,'5');assert.equal(view.totals.elapsedMs,1000);assert.equal(view.events.length,2);assert.deepEqual(c.phamGioi.resources.economy,before);assert.equal(validEconomicObservation(c),true);readSave(c);
});
test('economy tracks exact very large balances and preserves counters beyond receipt retention',()=>{
 const c=make();c.stones='9'.repeat(120);enableEconomyObservation(c);for(let i=0;i<190;i++)observe(c,()=>{c.stones=String(BigInt(c.stones)+2n);},'manual',T+i);
 const v=economyAuditView(c);assert.equal(v.totals.income,'380');assert.equal(v.events.length,160);assert.equal(v.totals.events,190);assert.equal(v.sources[0].netPerHour,null);assert.equal(BigInt(c.stones),BigInt('9'.repeat(120))+380n);readSave(c);
});
test('plan accounting uses the active plan at the beginning of the receipt',()=>{
 const c=make();enableEconomyObservation(c);c.phamGioi.workflows={active:{id:'plan-test',status:'running'}};const f=economicFrame(c);c.phamGioi.workflows.active.status='done';c.stones=String(BigInt(c.stones)-1n);recordEconomicTransition(c,f,{now:T,source:'automation'});
 assert.equal(economyAuditView(c).events[0].planId,'plan-test');assert.equal(economyAuditView(c).plans[0].expense,'1');delete c.phamGioi.workflows;readSave(c);
});
test('building uptime is prospective and upgrades are recorded only once',()=>{
 const c=funded();c.systems.cave.chambers.tuLinhTran=2;enableEconomyObservation(c);const f=economicFrame(c);performSystem(c,'caveUpgrade','tuLinhTran',T+5000);recordEconomicTransition(c,f,{source:'systems',now:T+5000,elapsedMs:5000});recordEconomicTransition(c,f,{source:'systems',now:T+5000,elapsedMs:5000});
 const b=economyAuditView(c).buildings.find(x=>x.id==='cave.tuLinhTran');assert.equal(b.initialLevel,2);assert.equal(b.level,3);assert.equal(b.upgrades,1);assert.equal(b.observedMs,5000);readSave(c);
});
test('future economy schema and malformed certification are refused while extension keys survive',()=>{
 const c=make();enableEconomyObservation(c);c.phamGioi.resources.economy.extension={hello:'kept'};assert.deepEqual(readSave(c),c);
 const bad=structuredClone(c);bad.phamGioi.resources.economy.version=2;assert.equal(validResourceDevelopment(bad),false);assert.throws(()=>readSave(bad));
 const {c:d,r}=craft();startEconomicChallenge(d,{kind:'self',recipe:r.id,target:1});d.phamGioi.resources.economy.challenges[0].certified=JSON.parse('{"__proto__":1}');assert.equal(validEconomicObservation(d),false);
});
test('building return analysis reports real daily yield only and has no fictitious passive cash',()=>{
 const c=funded(),before=structuredClone(c),field=buildingReturnAnalysis(c,[{kind:'domicile',id:'field',target:1}]);assert.equal(field.directYield.deltaPerDay,1);assert.ok(BigInt(field.directYield.paybackDays)>0n);
 const cave=buildingReturnAnalysis(c,[{kind:'cave',id:'tuLinhTran',target:1}]);assert.equal(cave.directYield.deltaPerDay,0);assert.equal(cave.directYield.paybackDays,null);assert.ok(cave.delta.rate>=0);assert.deepEqual(c,before);
});
test('warehouse forecast warns before overflow and never removes pending rewards',()=>{
 const {c,r}=craft();for(const [id,n] of Object.entries(r.input))give(c,id,n*2);enqueueJob(c,r.id,2);c.inventory[r.output]=999999998;const before=structuredClone(c),v=warehouseForecast(c),row=v.rows.find(x=>x.id===r.output);assert.equal(row.possibleOverflow,1);assert.ok(row.etaMs>0);assert.equal(row.offlineEtaMs,Math.ceil(row.etaMs/.8));assert.deepEqual(c,before);
 c.trades.queue[0].status='PAUSED';assert.ok(warehouseForecast(c).paused.includes(c.trades.queue[0].id));
});
test('Tiên Đạo Các quote executes canonical cost and rejects changed quote without spending',()=>{
 const c=funded(),r={op:'caveUpgrade',arg:'tuLinhTran',runs:2},before=structuredClone(c),q=daoActionQuote(c,r);assert.deepEqual(c,before);assert.equal(q.stones,'75');executeDaoAction(c,r,q.token,T);assert.equal(c.systems.cave.chambers.tuLinhTran,2);assert.equal(c.stones,String(BigInt(before.stones)-75n));
 const q2=daoActionQuote(c,r);c.systems.cave.chambers.tuLinhTran++;const stale=structuredClone(c);assert.throws(()=>executeDaoAction(c,r,q2.token,T),/thay đổi/);assert.deepEqual(c,stale);readSave(c);
});
test('Tiên Đạo Các quotes expose contribution and Đạo Nguyên costs',()=>{
 const c=funded();performSystem(c,'sectJoin','thanhVan',T);c.systems.sect.contrib=500;c.systems.seals.daoYuan=30;
 const a=daoActionQuote(c,{op:'sectPromote'}),b=daoActionQuote(c,{op:'sealEngrave',arg:'cong'});assert.equal(a.stones,'0');assert.equal(a.extraCosts.contribution,90);assert.equal(b.extraCosts.daoYuan,2);assert.ok(b.delta.atk>0);
});
test('Dao confirmation tolerates passive recovery and expedition countdown but fences changed RNG rewards',()=>{
 const c=funded();c.hp=Math.max(1,stats(c).hp-20);c.systems.expedition.active={tier:'thanhSon',left:45000,ms:45000};const request={op:'caveUpgrade',arg:'tuLinhTran',runs:1},q=daoActionQuote(c,request);
 c.hp++;c.systems.expedition.active.left-=1000;c.journey.mp=Math.min(stats(c).mana,c.journey.mp+1);assert.equal(daoActionQuote(c,request).token,q.token);executeDaoAction(c,request,q.token,T+1000);assert.equal(c.systems.cave.chambers.tuLinhTran,1);
 const d=funded();d.systems.expedition.readyChests=1;const claim={op:'expClaim',arg:'',runs:1},preview=daoActionQuote(d,claim);d.rng=(d.rng+1)>>>0;const before=structuredClone(d);assert.throws(()=>executeDaoAction(d,claim,preview.token,T),/thay đổi/);assert.deepEqual(d,before);assert.equal(d.systems.expedition.readyChests,1);
});
test('Dao planner follows ordered steps and uses one shared ledger for actual costs',()=>{
 const c=funded();saveDaoPlan(c,{steps:[{op:'caveUpgrade',arg:'tuLinhTran',runs:2},{op:'caveUpgrade',arg:'linhTuyen',runs:1}],periodLimit:'100',maxActions:5},T);
 assert.equal(runDaoPlan(c,T),true);assert.equal(c.systems.cave.chambers.tuLinhTran,1);assert.equal(runDaoPlan(c,T),false);assert.equal(runDaoPlan(c,T+5000),true);assert.equal(runDaoPlan(c,T+10000),true);assert.equal(c.phamGioi.resources.daoPlanner.spent,'95');assert.equal(c.optimization.automation.ledger.spent,'95');assert.equal(c.phamGioi.resources.daoPlanner.plan.status,'complete');assert.equal(nextDaoPlanAt(c,T+15000),Infinity);readSave(c);
});
test('Dao planner respects own, shared, reserve, material and offline limits',()=>{
 const c=funded();saveDaoPlan(c,{steps:[{op:'caveUpgrade',arg:'tuLinhTran',runs:2}],periodLimit:'25',offline:false},T);
 assert.equal(nextDaoPlanAt(c,T,true),Infinity);assert.equal(runDaoPlan(c,T,{offline:true}),false);assert.equal(runDaoPlan(c,T),true);const money=c.stones;assert.equal(runDaoPlan(c,T+5000),false);assert.equal(c.stones,money);assert.match(c.phamGioi.resources.daoPlanner.plan.reason,/ngân sách/);
 controlDaoPlan(c,'pause',T+10000);assert.equal(nextDaoPlanAt(c,T+10000),Infinity);controlDaoPlan(c,'resume',T+10000);assert.equal(nextDaoPlanAt(c,T+10000),T+10000);readSave(c);
});
test('Dao planner keeps original behavior on clone and handles invalid input atomically',()=>{
 const c=funded(),before=structuredClone(c);assert.throws(()=>saveDaoPlan(c,{steps:[{op:'__proto__',arg:'',runs:1}]},T));assert.deepEqual(c,before);
 c.optimization.automation.budget.reserveStones=c.stones;saveDaoPlan(c,{steps:[{op:'caveUpgrade',arg:'tuLinhTran',runs:1}]},T);assert.equal(runDaoPlan(c,T),false);assert.equal(c.systems.cave.chambers.tuLinhTran,0);assert.equal(c.stones,before.stones);assert.match(c.phamGioi.resources.daoPlanner.plan.reason,/dự trữ/);
});
test('self supply does not certify old or purchased inventory and completed paid jobs persist',()=>{
 const {c,r}=craft();for(const [id,n] of Object.entries(r.input))give(c,id,n*2);startEconomicChallenge(c,{kind:'self',recipe:r.id,target:1},T);
 observe(c,()=>{const q=tradeQuote(c,'thanhVan','herb04_hoi_xuan');trade(c,'thanhVan','herb04_hoi_xuan',1,false,q.day);},'trade');
 observe(c,()=>enqueueJob(c,r.id,1),'craft');stepJob(c,9999999);observe(c,()=>queueAction(c,c.trades.queue[0].id,'claim'),'craft');
 const g=c.phamGioi.resources.economy.challenges[0];assert.equal(g.produced,0);assert.equal(g.status,'running');assert.equal(c.trades.queue[0].status,'CLAIMED');readSave(c);
});
test('self supply accepts fresh gather receipts and actual successful craft once across reload',()=>{
 const {c,r}=craft();startEconomicChallenge(c,{kind:'self',recipe:r.id,target:1},T);gather(c,'ore04_dong');gather(c,'herb04_hoi_xuan');
 const g=c.phamGioi.resources.economy.challenges[0];assert.ok(g.certified.ore04_dong>=2);assert.ok(g.certified.herb04_hoi_xuan>=1);
 observe(c,()=>enqueueJob(c,r.id,1),'craft');assert.equal(Object.keys(g.jobs).length,1);stepJob(c,9999999);const before=economicFrame(c),id=c.trades.queue[0].id,wins=c.trades.queue[0].outcomes.filter(x=>x.ok).length;queueAction(c,id,'claim');recordEconomicTransition(c,before,{source:'craft',now:T+10000});
 const reload=readSave(c),finish=reload.phamGioi.resources.economy.challenges[0];assert.equal(finish.produced,wins);assert.equal(finish.status,wins?'complete':'running');const copy=structuredClone(finish);recordEconomicTransition(reload,before,{source:'craft',now:T+10000});assert.deepEqual(reload.phamGioi.resources.economy.challenges[0],copy);
});
test('unrelated consumption cannot leave certified resources available for reuse',()=>{
 const {c,r}=craft();startEconomicChallenge(c,{kind:'self',recipe:r.id,target:1},T);gather(c,'ore04_dong');gather(c,'herb04_hoi_xuan');
 observe(c,()=>{c.inventory.ore04_dong=0;},'manual');observe(c,()=>give(c,'ore04_dong',2),'manual');observe(c,()=>enqueueJob(c,r.id,1),'craft');assert.equal(Object.keys(c.phamGioi.resources.economy.challenges[0].jobs).length,0);
});
test('capital challenge does not award liquidation of existing inventory or escrow transfers',()=>{
 const c=funded();startEconomicChallenge(c,{kind:'capital',target:10},T);const frame=economicFrame(c);c.inventory.herb-=100;c.stones=String(BigInt(c.stones)+10n);recordEconomicTransition(c,frame,{source:'trade',now:T});assert.equal(c.phamGioi.resources.economy.challenges[0].status,'running');
 observe(c,()=>{c.stones=String(BigInt(c.stones)+10000n);},'combat');assert.equal(c.phamGioi.resources.economy.challenges[0].status,'complete');readSave(c);
 const {c:d,r}=craft();for(const [id,n] of Object.entries(r.input))give(d,id,n);const value=economicAssetValue(d).total;enqueueJob(d,r.id,1);assert.equal(economicAssetValue(d).total,value);queueAction(d,d.trades.queue[0].id,'cancel');assert.equal(economicAssetValue(d).total,value);
});
test('challenge expiry preserves player resources and does not credit late production',()=>{
 const {c,r}=craft();startEconomicChallenge(c,{kind:'self',recipe:r.id,target:1,hours:1},T);const before=economicFrame(c),wallet=c.stones;recordEconomicTransition(c,before,{source:'settlement',now:T+3600001,elapsedMs:3600001});assert.equal(c.phamGioi.resources.economy.challenges[0].status,'expired');assert.equal(c.stones,wallet);assert.equal(c.trades.queue.length,0);readSave(c);
});
test('income comparison quotes canonical cash rewards and does not merge them with item reference value',()=>{
 const c=funded();performSystem(c,'sectJoin','thanhVan',T);c.systems.tower.best=4;c.systems.tower.floor=4;const before=structuredClone(c),v=sourceIncomeComparison(c),sect=v.rows.find(x=>x.id==='sect'),tower=v.rows.find(x=>x.id==='tower');
 assert.equal(sect.cashPerHour,'2880');assert.equal(tower.cashPerHour,'2880');assert.equal(sect.referencePerHour,null);assert.equal(v.rows.find(x=>x.id==='domicile.field').cashPerHour,'0');assert.deepEqual(c,before);
});
test('Dao action preserves full-bag rewards instead of consuming pending chests',()=>{
 const c=funded();c.systems.expedition.readyChests=1;c.inventory.herb=999999999;const before=structuredClone(c),q=daoActionQuote(c,{op:'expClaim'});assert.equal(q.available,false);assert.match(q.reason,/thiếu chỗ/);assert.deepEqual(c,before);assert.equal(c.systems.expedition.readyChests,1);
});
test('refund of production escrow cannot satisfy a profit challenge',()=>{
 const {c,r}=craft();for(const [id,n] of Object.entries(r.input))give(c,id,n);enqueueJob(c,r.id,1);startEconomicChallenge(c,{kind:'capital',target:1},T);observe(c,()=>queueAction(c,c.trades.queue[0].id,'cancel'),'craft');
 const g=economyAuditView(c).challenges[0];assert.ok(BigInt(g.cashGain)>0n);assert.equal(g.capitalGain,'0');assert.equal(g.status,'running');readSave(c);
});
test('integrated offline engine runs Dao plan identically over resumed slices without recharging',()=>{
 const c=funded();saveDaoPlan(c,{steps:[{op:'caveUpgrade',arg:'tuLinhTran',runs:2},{op:'caveUpgrade',arg:'linhTuyen',runs:1}],offline:true,periodLimit:'100'},T);const split=structuredClone(c);advance(c,T+20000,true);advance(split,T+5000,true);const reloaded=readSave(split);advance(reloaded,T+20000,true);
 assert.deepEqual(reloaded.systems,c.systems);assert.equal(c.optimization.automation.ledger.spent,'95');assert.equal(reloaded.optimization.automation.ledger.spent,'95');assert.deepEqual(reloaded.phamGioi.resources.daoPlanner,c.phamGioi.resources.daoPlanner);assert.equal(economyAuditView(c).totals.expense,'95');assert.equal(economyAuditView(c).totals.elapsedMs,20000);readSave(c);
});
test('integrated gather then managed craft preserves provenance before same-boundary production',()=>{
 const {c,r}=craft();startEconomicChallenge(c,{kind:'self',recipe:r.id,target:1},T);
 startGather(c,'ore04_dong');advance(c,T+10000,false);assert.ok(c.phamGioi.resources.economy.challenges[0].certified.ore04_dong>=2);
 configureProductionGoals(c,{enabled:true,offline:true,periodLimit:'10',maxBatches:5},T+10000);saveProductionGoal(c,{recipeId:r.id,target:1},T+10000);startGather(c,'herb04_hoi_xuan');advance(c,T+60000,true);
 const g=c.phamGioi.resources.economy.challenges[0];assert.ok(Object.keys(g.jobs).length>0);assert.equal(g.status,'complete');assert.ok(g.produced>=1);const recorded=g.produced,wallet=c.stones;advance(c,T+60000,true);assert.equal(g.produced,recorded);assert.equal(c.stones,wallet);readSave(c);
});
test('integrated Dao and production managers share one daily budget',()=>{
 const {c,r}=craft();for(const [id,n] of Object.entries(r.input))give(c,id,n*10);configureAutomation(c,{budget:{periodLimit:'25'}},T);
 saveProductionGoal(c,{recipeId:r.id,target:10},T);configureProductionGoals(c,{enabled:true,offline:true,periodLimit:'25',maxBatches:5},T);saveDaoPlan(c,{steps:[{op:'caveUpgrade',arg:'tuLinhTran',runs:1}],offline:true,periodLimit:'25'},T);advance(c,T+15000,true);
 const p=c.phamGioi.resources;assert.ok(BigInt(c.optimization.automation.ledger.spent)<=25n);assert.equal(BigInt(p.daoPlanner.spent)+BigInt(p.production.spent),BigInt(c.optimization.automation.ledger.spent));readSave(c);
});
test('settleSlot captures ordinary manual systems purchases outside package C adapters',async()=>{
 const c=funded();enableEconomyObservation(c);let stored=structuredClone(c);const edit=async(id,fn)=>{const working=structuredClone(stored),value=fn(working);stored=readSave(working);return {value};};
 await settleSlot(edit,c.id,T+1000,false,(v,t)=>performSystem(v,'caveUpgrade','tuLinhTran',t));assert.equal(economyAuditView(stored).totals.expense,'25');assert.equal(economyAuditView(stored).totals.elapsedMs,1000);assert.equal(stored.systems.cave.chambers.tuLinhTran,1);
});
