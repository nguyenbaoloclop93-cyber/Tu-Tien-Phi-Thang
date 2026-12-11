import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {startBattle,nextBattleEvent,visit} from '../dist/game/combat.js';
import {BALANCE} from '../dist/game/adventure.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {dayAt} from '../dist/game/optimization/state.js';
import {towerDefinition} from '../dist/game/optimization/deterministic.js';
import {startTowerSweep,cancelTowerSweep,nextTowerSweepEvent,validateChallenges} from '../dist/game/pham-gioi/challenges.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn} from '../dist/game/trades/production.js';
import {saveProductionGoal,configureProductionGoals,validResourceDevelopment} from '../dist/game/pham-gioi/resources.js';

const T=Date.UTC(2026,11,10,16,59,0); // One minute before UTC+7's day boundary.
function make(){
 const c=createCharacter({name:'Sweep integration fixture',avatar:'son',gender:'Không xác định',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r3-sweep-integration'},T);
 c.stage=13;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.training=false;c.stones='100000';c.optimization.tower.cleared=1;
 return c;
}
function snapshot(c){
 return {lastAt:c.lastAt,worldMs:c.worldMs,hp:c.hp,mp:c.journey.mp,healCarry:c.healCarry,mpCarry:c.journey.mpCarry,qi:c.qi,carry:c.carry,stones:c.stones,inventory:c.inventory,rng:c.rng,wins:c.wins,battle:c.battle,lastFight:c.journey.lastFight,gear:c.journey.gear,fights:c.journey.fights,tower:c.optimization.tower,sweep:c.phamGioi.challenges.sweep,sweepDay:c.phamGioi.challenges.sweepDay};
}
function memoryStore(initial,{failAt=0}={}){
 let c=readSave(initial),writes=0,failOnce=failAt;
 return {
  get c(){return c;},get writes(){return writes;},
  edit:async(id,change)=>{
   assert.equal(id,c.id);
   writes++;if(failOnce&&writes===failOnce){failOnce=0;throw Error('Synthetic slice interruption');}
   const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value};
  }
 };
}

test('advance resolves sweep battles at event boundaries independent of online call partitioning',()=>{
 const whole=make();startTowerSweep(whole,{floor:1,repeats:5,offline:true,maxPills:0},T);
 let partitioned=readSave(whole);
 advance(whole,T+120000,false);
 for(const offset of [17,599,600,601,1000,2799,2800,2801,5900,9999,14000,60000,119999,120000]){
  advance(partitioned,T+offset,false);partitioned=readSave(partitioned);
 }
 assert.equal(whole.phamGioi.challenges.sweep.phase,'completed');assert.equal(whole.phamGioi.challenges.sweep.completed,5);
 assert.deepEqual(snapshot(partitioned),snapshot(whole));assert(validateChallenges(whole));
});

test('sweep rewards equal the same real ordinary battles and never include first-floor rewards',()=>{
 const sweep=make(),manual=structuredClone(sweep),spec=towerDefinition(1);
 manual.phamGioi={version:1};
 startTowerSweep(sweep,{floor:1,repeats:3,maxPills:0},T);advance(sweep,T+120000);
 for(let i=0;i<3;i++){
  visit(manual,spec.area,manual.lastAt);startBattle(manual,spec.enemy,manual.lastAt,false,1);manual.battle.strategy.maxPills=0;
  while(manual.battle){const delta=Math.max(1,nextBattleEvent(manual.battle)-manual.battle.elapsed);advance(manual,manual.lastAt+delta);}
  if(i<2)advance(manual,manual.lastAt+BALANCE.delay);
 }
 advance(manual,T+120000);
 for(const key of ['qi','stones','inventory','rng','wins'])assert.deepEqual(sweep[key],manual[key],key);
 assert.deepEqual(sweep.journey.gear,manual.journey.gear);
 assert.equal(sweep.optimization.tower.cleared,1);assert.equal(sweep.optimization.tower.active,null);assert.equal(sweep.phamGioi.challenges.sweep.completed,3);
});

test('offline sweep defaults off: the launched battle settles but only explicit opt-in launches more battles',()=>{
 const off=make(),on=structuredClone(off);
 startTowerSweep(off,{floor:1,repeats:4,maxPills:0},T);
 startTowerSweep(on,{floor:1,repeats:4,maxPills:0,offline:true},T);
 const offReport=advance(off,T+120000,true),onReport=advance(on,T+120000,true);
 assert.equal(offReport.battles,1);assert.equal(off.phamGioi.challenges.sweep.completed,1);assert.equal(off.phamGioi.challenges.sweep.phase,'waiting');assert.equal(off.battle,null);assert.equal(nextTowerSweepEvent(off,off.lastAt,true),null);
 assert.equal(onReport.battles,4);assert.equal(on.phamGioi.challenges.sweep.completed,4);assert.equal(on.phamGioi.challenges.sweep.phase,'completed');
 const online=readSave(off);advance(online,online.lastAt+120000,false);assert.equal(online.phamGioi.challenges.sweep.completed,4);assert.equal(online.phamGioi.challenges.sweep.phase,'completed');
});

test('online and offline produce the same eligible battle receipts and costs when cultivation is disabled',()=>{
 const online=make();startTowerSweep(online,{floor:1,repeats:4,maxPills:0,offline:true},T);let offline=readSave(online);
 advance(online,T+120000,false);advance(offline,T+120000,true);
 assert.deepEqual(snapshot(offline),snapshot(online));
});

test('daily sweep limit blocks the twenty-first start and resumes at the next UTC+7 day',()=>{
 const c=make();startTowerSweep(c,{floor:1,repeats:3,maxPills:0,offline:true},T);
 // Seed an already-used daily ledger, without fabricating any combat outcome.
 c.phamGioi.challenges.sweepDay.started=20;
 advance(c,T+30000);
 assert.equal(c.phamGioi.challenges.sweep.completed,1);assert.equal(c.phamGioi.challenges.sweep.phase,'waiting');assert.equal(c.phamGioi.challenges.sweepDay.started,20);assert.match(c.phamGioi.challenges.sweep.reason,/20 lượt/);
 assert.equal(c.phamGioi.challenges.sweep.nextAt,T+60000);
 advance(c,T+90000);
 assert.equal(c.phamGioi.challenges.sweep.phase,'completed');assert.equal(c.phamGioi.challenges.sweep.completed,3);assert.equal(c.phamGioi.challenges.sweepDay.day,dayAt(T+60000));assert.equal(c.phamGioi.challenges.sweepDay.started,2);readSave(c);
});

test('blocked readiness retry deadlines survive short updates and reloads',()=>{
 const whole=make();startTowerSweep(whole,{floor:1,repeats:2,maxPills:0,minHp:50,offline:true},T);
 while(whole.battle)advance(whole,whole.lastAt+Math.max(1,nextBattleEvent(whole.battle)-whole.battle.elapsed));
 whole.hp=Math.floor(stats(whole).hp*.25);const origin=whole.lastAt,end=origin+600000;let sliced=readSave(whole);
 advance(whole,end,false);
 for(let t=origin+997;t<end;t+=997){advance(sliced,t,false);if((t-origin)%9970===0)sliced=readSave(sliced);}
 advance(sliced,end,false);
 assert.equal(whole.phamGioi.challenges.sweep.phase,'completed');assert.deepEqual(snapshot(sliced),snapshot(whole));
});

test('shared pill budget persists across battle save/reload and advance never replenishes it',()=>{
 let c=make();c.hp=Math.ceil(stats(c).hp*.65);c.inventory.hpPill=20;c.journey.strategy.hp=100;c.journey.strategy.maxPills=20;
 startTowerSweep(c,{floor:1,repeats:3,maxPills:1,minHp:25,offline:true},T);
 advance(c,T+599);c=readSave(c);advance(c,T+120000,true);
 assert.equal(c.phamGioi.challenges.sweep.phase,'completed');assert.equal(c.phamGioi.challenges.sweep.pills,1);assert.equal(c.inventory.hpPill,19);assert.equal(c.journey.strategy.maxPills,20,'Per-battle cap must not overwrite the user strategy');readSave(c);
});

test('settleSlot slices a sweep by actual phase and resumes once after an interrupted transaction',async()=>{
 const initial=make();startTowerSweep(initial,{floor:1,repeats:5,maxPills:0,offline:true},T);
 const interrupted=memoryStore(initial,{failAt:2}),reference=memoryStore(initial),end=T+610000;let actionCalls=0;
 await assert.rejects(()=>settleSlot(interrupted.edit,initial.id,end,true,()=>actionCalls++),/Synthetic slice interruption/);
 assert.equal(interrupted.c.lastAt,T+300000);assert.equal(actionCalls,0);assert.equal(interrupted.c.logs.filter(l=>l.type==='offline').length,0);
 const resumed=await settleSlot(interrupted.edit,initial.id,end,true,()=>actionCalls++),complete=await settleSlot(reference.edit,initial.id,end,true);
 assert.equal(actionCalls,1);assert.deepEqual(snapshot(interrupted.c),snapshot(reference.c));assert.deepEqual(resumed.value.harvest,complete.value.harvest);assert.equal(resumed.value.harvest.battles,5);assert.equal(interrupted.c.logs.filter(l=>l.type==='offline').length,1);
 const before=structuredClone(interrupted.c);const again=await settleSlot(interrupted.edit,initial.id,end,true);assert.equal(again.value.harvest,null);assert.deepEqual(interrupted.c,before);
});

test('settleSlot also slices waiting offline-disabled sweeps and preserves the pending queue',async()=>{
 const initial=make();startTowerSweep(initial,{floor:1,repeats:3,maxPills:0},T);advance(initial,T+1000,true);
 assert.equal(initial.phamGioi.challenges.sweep.phase,'waiting');const store=memoryStore(initial),end=T+610000;
 const result=await settleSlot(store.edit,initial.id,end,true);assert(store.writes>=3);assert.equal(store.c.phamGioi.challenges.sweep.completed,1);assert.equal(store.c.phamGioi.challenges.sweep.phase,'waiting');assert.equal(store.c.battle,null);assert.equal(result.value.harvest.battles,0);
});

test('pause-all finishes the current sweep battle and records it without launching another after reload or offline',()=>{
 let c=make();startTowerSweep(c,{floor:1,repeats:5,maxPills:0,offline:true},T);advance(c,T+100);
 const receipt=c.battle.receipt;assert(cancelTowerSweep(c,c.lastAt,{finishCurrent:true}));assert.equal(c.battle.receipt,receipt);assert.equal(c.phamGioi.challenges.sweep.stopAfterCurrent,true);
 const paused=structuredClone(c);assert.equal(cancelTowerSweep(c,c.lastAt,{finishCurrent:true}),false);assert.deepEqual(c,paused);
 c=readSave(c);advance(c,T+600000,true);
 assert.equal(c.phamGioi.challenges.sweep.phase,'cancelled');assert.equal(c.phamGioi.challenges.sweep.completed,1);assert.equal(c.phamGioi.challenges.sweep.wins,1);assert.equal(c.phamGioi.challenges.sweepDay.started,1);assert.equal(c.journey.lastFight.receipt,receipt);assert.equal(c.battle,null);
 const after=structuredClone(c.phamGioi.challenges.sweep);advance(c,T+1200000,true);assert.deepEqual(c.phamGioi.challenges.sweep,after);readSave(c);
});

test('existing production scheduler shares the event loop with sweep without duplicate batches or altered receipts',()=>{
 const whole=make();learnJob(whole,'alchemy');whole.trades.jobs.alchemy.xp=6000;whole.trades.jobs.alchemy.tool=9;
 const recipe=Object.values(RECIPES).find(r=>r.type==='stack'&&r.job==='alchemy'&&r.source==='Sư phụ');
 for(const [id,n] of Object.entries(recipe.input))give(whole,id,n*20,2);
 obtain(whole,recipe.id);learn(whole,recipe.id);
 saveProductionGoal(whole,{recipeId:recipe.id,target:3},T);configureProductionGoals(whole,{enabled:true,offline:true,periodLimit:'100',maxBatches:5},T);
 startTowerSweep(whole,{floor:1,repeats:3,maxPills:0,offline:true},T);let sliced=readSave(whole);
 advance(whole,T+120000,true);
 for(const offset of [100,600,1000,2799,2800,5000,5600,10000,15000,30000,60000,120000]){advance(sliced,T+offset,true);sliced=readSave(sliced);}
 assert.equal(whole.phamGioi.challenges.sweep.phase,'completed');assert.equal(whole.phamGioi.resources.production.goals[0].status,'done');assert(whole.inventory[recipe.output]>=3);
 assert.deepEqual(sliced.phamGioi.resources.production,whole.phamGioi.resources.production);assert.deepEqual(sliced.trades.queue,whole.trades.queue);assert.deepEqual(snapshot(sliced),snapshot(whole));assert(validResourceDevelopment(whole));readSave(whole);
});
