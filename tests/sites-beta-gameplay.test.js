import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough,setTraining,cultivationCriticalInfo} from '../dist/game/engine.js';
import {stats,withStatsSnapshot,normalizeVitals} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {GOODS} from '../dist/game/items.js';
import {AREAS} from '../dist/game/world.js';
import {startBattle} from '../dist/game/combat.js';
import {configureAuto} from '../dist/game/trades/time.js';
import {readSave} from '../dist/game/storage.js';
import {makeGear,equip,enhance,upgradeInfo} from '../dist/game/equipment.js';
import {performCompanion} from '../dist/game/companions.js';
import {trackMission} from '../dist/game/missions.js';
import {AUTO_CATALOG,STRATEGIES,configureAutomation,setAutomationAction,runAutomation,executeBudgeted,automationView,autoSalvageEligible,upgradeDomicile,harvestDomicile,domicileBonuses,chooseDailyEncounter,dailyEncounterView,encounterOffers,startTowerChallenge,settleTower,abandonTowerChallenge,startCompanionExpedition,claimCompanionExpedition,journalView,dayAt,validOptimization,DAY_MS,DAY_OFFSET} from '../dist/game/optimization/index.js';

const T=Date.UTC(2026,11,10,3,0,0);
const hooks={advanceInfo,breakthrough,setTraining,stats};
function make(stage=13){
 const c=createCharacter({name:'Thiên Cơ Kiểm Chứng',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-beta-runtime'},T);
 c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='10000000';
 for(const id of Object.keys(GOODS))c.inventory[id]=2000;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 return c;
}
function only(c,id,options={}){
 for(const x of Object.values(c.optimization.automation.actions))x.enabled=false;
 setAutomationAction(c,id,true,options,T);
 const weights={cultivation:0,combat:0,equipment:0,companions:0,reserve:0};weights[AUTO_CATALOG[id].category]=100;
 configureAutomation(c,{enabled:true,strategy:'custom',weights,budget:{periodLimit:'1000000',reservePercent:0,reserveStones:'0',protectBreakthrough:false,itemLimit:999}},T);
}
function ownedPet(c){performCompanion(c,'petUnlock','bt_ex_0',T);return c.companions.pets.bt_ex_0;}
function ownedPuppet(c){performCompanion(c,'puppetUnlock','pp_01',T);return c.companions.puppets.pp_01;}
function worn(c){const g=makeGear(c,'kiemTruc',0,'Kiểm chứng',T);equip(c,g.uid);return g;}

test('OPT starts disabled, has 24 controls and six complete budget strategies',()=>{
 const c=make(),before=structuredClone(c),view=automationView(c,T);
 assert.equal(view.enabled,false);assert.equal(view.actions.length,24);assert.equal(Object.keys(STRATEGIES).length,6);
 for(const x of Object.values(STRATEGIES))assert.equal(Object.values(x.weights).reduce((a,b)=>a+b,0),100);
 assert.deepEqual(runAutomation(c,T,false,hooks),{ran:false,executed:0});
 assert.deepEqual(c,before);assert.deepEqual(cultivationCriticalInfo(c),{chance:8,bonus:65,realm:4});
});

const scenarios=[
 ['AUTO-01',c=>{c.training=false;return {mode:'quick'};},c=>assert.equal(c.training,true)],
 ['AUTO-02',c=>{c.qi=String(advanceInfo(c).need);return {minChance:100};},(c,b)=>{assert.equal(c.realmLevel,b.realmLevel+1);assert.equal(BigInt(c.stones),BigInt(b.stones)-BigInt(advanceInfo(b).cost));assert.equal(c.qi,'0');}],
 ['AUTO-03',c=>{c.dao.resolve=0;c.dao.mind=0;return {target:50};},c=>assert.equal(c.dao.study.type,'calm')],
 ['AUTO-04',c=>{c.dao.foundation=1;return {target:2};},(c,b)=>{assert.equal(c.dao.foundation,1);assert.equal(c.dao.study.type,'calm');assert.equal(c.stones,b.stones);assert.deepEqual(c.inventory,b.inventory);}],
 ['AUTO-05',()=>({}),(c,b)=>{assert(BigInt(c.qi)>BigInt(b.qi));assert.equal(c.inventory.essence,b.inventory.essence-1);}],
 ['AUTO-06',c=>{c.hp=1;return {};},(c,b)=>{assert(c.hp>b.hp);assert.equal(c.inventory.hpPill,b.inventory.hpPill-1);}],
 ['AUTO-07',c=>{c.journey.mp=0;return {};},c=>assert(c.journey.mp>0)],
 ['AUTO-08',()=>({area:'village',maxBattles:2}),c=>{assert(c.battle);assert.equal(c.optimization.automation.ledger.farmBattles,1);}],
 ['AUTO-09',c=>{c.journey.visits.village=3;return {enemy:AREAS.village.boss};},c=>assert.equal(c.battle.id,AREAS.village.boss)],
 ['AUTO-10',c=>{ownedPet(c);performCompanion(c,'petUnlock','bt_01',T);return {beast:'bt_01'};},c=>assert.equal(c.optimization.companionExpedition.id,'bt_01')],
 ['AUTO-11',c=>{c.optimization.domicile.levels.field=1;return {};},(c,b)=>{assert.equal(c.inventory.herb,b.inventory.herb+1);assert.equal(c.optimization.domicile.harvestDay,dayAt(T));}],
 ['AUTO-12',c=>{trackMission(c,'wins',3,T);return {};},c=>assert.equal(c.missions.daily.claimed.d_fight,true)],
 ['AUTO-13',c=>{c.wins=1000;return {};},c=>assert(c.journey.claimed.length>0)],
 ['AUTO-14',()=>({}),(c,b)=>{assert(BigInt(c.stones)>BigInt(b.stones));assert(Object.values(c.codex.claimed).some(x=>Object.values(x).some(Boolean)));}],
 ['AUTO-15',c=>{worn(c);c.rng=1;return {};},c=>assert.equal(c.journey.gear[0].plus,1)],
 ['AUTO-16',c=>{worn(c);return {};},c=>assert.equal(c.journey.gear[0].refine,1)],
 ['AUTO-17',c=>{makeGear(c,'kiemTruc',0,'Drop',T);return {};},(c,b)=>{assert.equal(c.journey.gear.length,0);assert(c.inventory.mat01>b.inventory.mat01);}],
 ['AUTO-18',c=>{performCompanion(c,'artForge','na_coKinh',T);return {artifact:'na_coKinh',kind:'level'};},c=>assert.equal(c.companions.artifacts.na_coKinh.level,2)],
 ['AUTO-19',c=>{ownedPet(c);return {beast:'bt_ex_0'};},c=>assert.equal(c.companions.pets.bt_ex_0.qi,50)],
 ['AUTO-20',c=>{ownedPet(c);return {beast:'bt_ex_0',skill:'strike'};},c=>assert.equal(c.companions.pets.bt_ex_0.skills[0],2)],
 ['AUTO-21',c=>{ownedPuppet(c);return {puppet:'pp_01'};},c=>assert.equal(c.companions.puppets.pp_01.energy,1000)],
 ['AUTO-22',c=>{ownedPuppet(c);return {puppet:'pp_01'};},c=>assert.equal(c.companions.puppets.pp_01.level,2)],
 ['AUTO-23',c=>{performCompanion(c,'formUnlock','f_batQuai',T);return {formation:'f_batQuai',index:0};},c=>assert.equal(c.companions.formations.f_batQuai,2)],
 ['AUTO-24',c=>{c.inventory.hpPill=0;return {allowlist:['hpPill'],stock:3};},c=>assert.equal(c.inventory.hpPill,1)]
];
for(const [id,prepare,check] of scenarios)test(id+' executes its real canonical Site action',()=>{
 const c=make(),options=prepare(c);only(c,id,options);const before=structuredClone(c);
 const result=runAutomation(c,T,false,hooks);
 assert.equal(result.executed,1,c.optimization.automation.actions[id].reason);
 assert.equal(c.optimization.automation.actions[id].count,1);check(c,before);
 assert.equal(validOptimization(c),true);readSave(c);
 assert.equal(c.expansion.companions.activeBeast,null);
});

test('shared budget, reserve materials and inaccurate quotes reject without spending or advancing RNG',()=>{
 const c=make(),g=worn(c);only(c,'AUTO-15');
 configureAutomation(c,{budget:{periodLimit:'0'}},T);const before=structuredClone(c),q=upgradeInfo(c,g);
 const failed=executeBudgeted(c,'AUTO-15',{stones:q.stones,items:q.cost},z=>enhance(z,g.uid,0,T),T,hooks);
 assert.equal(failed.ok,false);assert.match(failed.reason,/ngân sách/);assert.deepEqual(c,before);
 configureAutomation(c,{budget:{periodLimit:'1000000',itemReserve:{mat01:c.inventory.mat01}}},T);
 const reserved=structuredClone(c);
 assert.equal(executeBudgeted(c,'AUTO-15',{stones:q.stones,items:q.cost},z=>enhance(z,g.uid,0,T),T,hooks).ok,false);assert.deepEqual(c,reserved);
 configureAutomation(c,{budget:{itemReserve:{}}},T);const underquoted=structuredClone(c);
 const costMismatch=executeBudgeted(c,'AUTO-15',{stones:0,items:{}},z=>enhance(z,g.uid,0,T),T,hooks);
 assert.equal(costMismatch.ok,false);assert.match(costMismatch.reason,/báo giá/);assert.deepEqual(c,underquoted);
});

test('safe salvage respects gear, favorites, builds, socket state and existing expansion ownership',()=>{
 const c=make(),g=makeGear(c,'kiemTruc',0,'Drop',T);assert(autoSalvageEligible(c,g));
 for(const field of ['locked','protected','crafted']){g[field]=true;assert.equal(autoSalvageEligible(c,g),false,field);delete g[field];}
 g.gems=[{id:'ruby',tier:1}];assert.equal(autoSalvageEligible(c,g),false);delete g.gems;
 g.affix={crit:.02};assert.equal(autoSalvageEligible(c,g),false);g.affix={};
 c.dao.builds=[{gear:{main:g.uid}}];assert.equal(autoSalvageEligible(c,g),false);c.dao.builds=[];
 c.expansion.companions.beasts.legacy={equipped:{claw:g.uid}};assert.equal(autoSalvageEligible(c,g),false);
});

test('scheduler respects offline opt-in and selected action limit without replaying the same instant',()=>{
 const c=make();c.inventory.hpPill=0;only(c,'AUTO-24',{allowlist:['hpPill'],stock:9,limit:2});
 configureAutomation(c,{offline:false},T);const old=structuredClone(c);
 assert.equal(runAutomation(c,T,true,hooks).ran,false);assert.deepEqual(c,old);
 advance(c,T+15000,false);assert.equal(c.inventory.hpPill,2);assert.equal(c.optimization.automation.ledger.counts['AUTO-24'],2);
 const after=structuredClone(c);assert.equal(advance(c,T+15000,false),null);assert.deepEqual(c,after);
});

test('domicile levels pay once, respect realm caps, add bounded stats and harvest once per Vietnam day',()=>{
 const c=make(0),original=stats(c),oldStones=BigInt(c.stones),mat=c.inventory.mat01;
 upgradeDomicile(c,'meditation',0,T);assert.equal(BigInt(c.stones),oldStones-20n);assert.equal(c.inventory.mat01,mat-2);
 assert.equal(stats(c).rate,original.rate*1.005);assert.equal(domicileBonuses(c).rate,.005);
 const stable=structuredClone(c);assert.throws(()=>upgradeDomicile(c,'meditation',0,T));assert.throws(()=>upgradeDomicile(c,'meditation',1,T));assert.deepEqual(c,stable);
 upgradeDomicile(c,'field',0,T);const herb=c.inventory.herb;harvestDomicile(c,T);assert.equal(c.inventory.herb,herb+1);
 assert.throws(()=>harvestDomicile(c,T+1000),/trong ngày/);
 const next=(dayAt(T)+1)*DAY_MS-DAY_OFFSET;harvestDomicile(c,next);assert.equal(c.inventory.herb,herb+2);
 assert.equal(validOptimization(c),true);
});

test('daily encounters are deterministic, independent of combat RNG and one-time even after reload',()=>{
 const c=make(),rng=c.rng,offers=dailyEncounterView(c,T).offers;
 assert.equal(new Set(offers.map(x=>x.kind)).size,3);assert.deepEqual(encounterOffers(c,dayAt(T)),encounterOffers({...c,id:'imported-copy'},dayAt(T)));
 const kinds=new Set();for(let day=dayAt(T);day<dayAt(T)+30;day++)for(const row of encounterOffers(c,day))kinds.add(row.kind);assert.equal(kinds.size,6);
 for(const row of offers){chooseDailyEncounter(c,row.id,'accept',T);const earned=structuredClone(c);assert.equal(chooseDailyEncounter(c,row.id,'accept',T).duplicate,true);assert.deepEqual(c,earned);}
 assert.equal(c.rng,rng);assert.equal(dailyEncounterView(c,T).remaining,0);const restored=readSave(c);assert.equal(dailyEncounterView(restored,T).remaining,0);
 const before=structuredClone(c);assert.throws(()=>chooseDailyEncounter(c,offers[0].id,'accept',T+DAY_MS),/đổi ngày/);assert.deepEqual(c,before);
});

test('canonical companion expedition has a real timer, deployment guard, reward receipt and manual claim',()=>{
 const c=make();ownedPet(c);performCompanion(c,'petUnlock','bt_01',T);const original=c.inventory.beastCore;
 startCompanionExpedition(c,'bt_01',T);assert.throws(()=>performCompanion(c,'petDeploy','bt_01',T),/thám hiểm/);
 assert.throws(()=>claimCompanionExpedition(c,T),/chưa kết thúc/);
 advance(c,T+3600000,true);assert.equal(c.optimization.companionExpedition.remaining,0);
 claimCompanionExpedition(c,T+3600000);assert.equal(c.inventory.beastCore,original+3);assert.equal(c.optimization.companionExpedition,null);
 const after=structuredClone(c);assert.throws(()=>claimCompanionExpedition(c,T+3600000));assert.deepEqual(c,after);
 performCompanion(c,'petDeploy','bt_01',T+3600000);assert.equal(c.companions.activePet,'bt_01');normalizeVitals(c);readSave(c);
});

test('Vấn Đạo tower uses real combat, conserves a single floor reward and supports retreat',()=>{
 const c=make(),initial=c.wins;
 startTowerChallenge(c,T);assert(c.battle?.receipt);assert.equal(c.optimization.tower.active.receipt,c.battle.receipt);
 advance(c,T+20000,false);assert.equal(c.journey.lastFight.result,'win');assert.equal(c.wins,initial+1);assert.equal(c.optimization.tower.cleared,1);
 const settled=structuredClone(c);assert.equal(settleTower(c,T+20000),false);assert.deepEqual(c,settled);
 startTowerChallenge(c,T+20000);abandonTowerChallenge(c,T+20000);assert.equal(c.optimization.tower.cleared,1);assert.equal(c.optimization.tower.lastResult.result,'retreat');assert.equal(c.battle,null);readSave(c);
});

test('combat telemetry sums seven actual sources, retaining companion and artifact actions',()=>{
 const c=make(9);ownedPet(c);ownedPuppet(c);performCompanion(c,'formUnlock','f_batQuai',T);performCompanion(c,'artForge','na_coKinh',T);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 // Canonical long-lived opponent, independently of tower rank or loot.
 c.journey.area='valley';c.journey.visits.valley=3;c.journey.hidden.valley=true;
 startBattle(c,AREAS.valley.hidden,T);advance(c,T+120000,false);
 const f=c.journey.lastFight;assert.equal(f.result,'win');assert.equal(Object.keys(f.damageSources).length,7);assert.equal(Object.values(f.damageSources).reduce((a,b)=>a+b,0),f.damageDealt);
 for(const source of ['beast','puppet','artifact'])assert(f.damageSources[source]>0,source);
 readSave(c);
});

test('a proved tower victory remains pending with a full stack and survives later ordinary combat',()=>{
 const c=make();c.seed='pending-floor';c.inventory.mat01=999999999;
 startTowerChallenge(c,T);advance(c,T+20000);
 assert.equal(c.optimization.tower.cleared,0);assert(c.optimization.tower.active.wonAt);const receipt=c.optimization.tower.active.receipt;
 startBattle(c,'wolf',T+20000);advance(c,T+40000);
 assert.notEqual(c.journey.lastFight.receipt,receipt);assert.equal(c.optimization.tower.active.receipt,receipt);readSave(c);
 c.inventory.mat01--;const stones=BigInt(c.stones);
 assert.equal(settleTower(c,T+40000),true);assert.equal(c.optimization.tower.cleared,1);assert.equal(c.inventory.mat01,999999999);assert.equal(BigInt(c.stones),stones+10n);
 const after=structuredClone(c);assert.equal(settleTower(c,T+40000),false);assert.deepEqual(c,after);
});

test('optional damage telemetry rejects malformed counters without rejecting historical records',()=>{
 const c=make();startBattle(c,'wolf',T);readSave(c);
 const historical=structuredClone(c);delete historical.battle.damageSources;readSave(historical);
 for(const change of [s=>{delete s.basic;},s=>{s.basic=-1;},s=>{s.basic=1;},s=>{s.unknown=0;}]){
  const bad=structuredClone(c);change(bad.battle.damageSources);assert.throws(()=>readSave(bad));
 }
 advance(c,T+20000);const bad=structuredClone(c);bad.journey.lastFight.damageSources.dot++;assert.throws(()=>readSave(bad));
 delete bad.journey.lastFight.damageSources;readSave(bad);
});

test('legacy paid automations yield to the manager budget while keeping their saved switches',()=>{
 const c=make();only(c,'AUTO-04',{target:2});c.dao.foundation=1;c.dao.auto.foundation=true;c.dao.autoCarry=59000;
 configureAutomation(c,{budget:{periodLimit:'0'}},T);
 configureAuto(c,{actions:['plant'],budget:1000,reserve:0,target:1,recipe:'',enabled:true});c.trades.clock=59000;
 const inventory={...c.inventory},stones=c.stones;
 advance(c,T+1000);assert.equal(c.dao.foundation,1);assert.deepEqual(c.inventory,inventory);assert.equal(c.stones,stones);assert(c.trades.field.every(x=>x===null));
 assert.equal(c.dao.auto.foundation,true);assert.equal(c.trades.auto.enabled,true);readSave(c);
});

test('Site skill targets reach ten while incompatible imported choices are retained with a clear reason',()=>{
 const c=make();ownedPet(c);only(c,'AUTO-20',{beast:'bt_ex_0',skill:'strike',target:10,limit:10});
 advance(c,T+50000);assert.equal(c.companions.pets.bt_ex_0.skills[0],10);readSave(c);
 const legacy=make();ownedPet(legacy);only(legacy,'AUTO-20',{beast:'bt_ex_0',skill:'ultimate',target:2});const before=structuredClone(legacy);
 assert.equal(runAutomation(legacy,T,false,hooks).executed,0);assert.match(legacy.optimization.automation.actions['AUTO-20'].reason,/ba kỹ năng/);
 assert.deepEqual(legacy.inventory,before.inventory);assert.equal(legacy.stones,before.stones);assert.equal(legacy.rng,before.rng);assert.equal(legacy.optimization.automation.actions['AUTO-20'].options.skill,'ultimate');readSave(legacy);
});

test('journal records exact deltas across the Vietnam midnight and preserves bounded histories',()=>{
 const c=make(0),start=Date.UTC(2026,11,10,16,59,59,500);c.lastAt=start;c.optimization.automation.clock=start;c.optimization.automation.nextAt=start;
 const qi=BigInt(c.qi),stones=BigInt(c.stones);advance(c,start+1500,false);
 const view=journalView(c,start+1500);assert.equal(view.daily.length,2);assert.deepEqual(view.daily.map(x=>x.elapsed),[500,1000]);
 assert.equal(view.daily.reduce((n,x)=>n+BigInt(x.qiNet),0n),BigInt(c.qi)-qi);assert.equal(view.daily.reduce((n,x)=>n+BigInt(x.stonesNet),0n),BigInt(c.stones)-stones);
 assert.equal(view.periods.daily.elapsed,1000);
});

test('render stats snapshot is scoped and does not cache later gameplay changes',()=>{
 const c=make(),before=stats(c);
 withStatsSnapshot(c,()=>{assert.strictEqual(stats(c),stats(c));assert.deepEqual(stats(c),before);});
 c.optimization.domicile.levels.meditation=1;assert(stats(c).rate>before.rate);
});
