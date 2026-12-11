import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,breakthrough} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {GOODS} from '../dist/game/items.js';
import {AREAS} from '../dist/game/world.js';
import {makeGear,equip,socketGem,findGear,upgradeInfo,refineInfo} from '../dist/game/equipment.js';
import {TACTICAL_PROFILES,configureTacticalProfile,combatReadiness,enemyAnalysis,simulateCombat,configureTargetHunt,startTargetHunt,combatHistoryView} from '../dist/game/pham-gioi/tactics.js';
import {compareEquipment,gearGoalQuote,runGearGoal,gearUpgradeRanking,temperWithHistory,swapSocketGems,disposalQuote,disposeWithPreview,equipmentCompletion,validEquipmentRecords} from '../dist/game/pham-gioi/equipment.js';
import {cultivationOverview,forecastGates,forecastCultivation,cultivationBottlenecks,chooseCultivationApproach,prepareCultivation,domicileCultivationInvestment,cultivationGoalDefinition} from '../dist/game/pham-gioi/cultivation.js';
import {newCultivationRecords,validCultivationRecords,recordCultivationSlice,snapshotBreakthrough,recordBreakthroughResult} from '../dist/game/pham-gioi/cultivation-records.js';
import {configureResourceReserves,saveResourceGoal} from '../dist/game/pham-gioi/resources.js';

const T=1740000000000;
const make=()=>createCharacter({name:'Tu sĩ R3',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'test-r3'},T);
function funded(){const c=make();c.stones='999999';for(const id of Object.keys(GOODS))c.inventory[id]=1000;return c;}
const unchanged=(c,fn)=>{const before=structuredClone(c);const result=fn();assert.deepEqual(c,before);return result;};
const rejected=(c,fn)=>unchanged(c,()=>assert.throws(fn));

test('R3 five tactics are real valid existing strategy configurations; invalid changes are atomic',()=>{
 for(const id of Object.keys(TACTICAL_PROFILES)){
  const c=make();configureTacticalProfile(c,id);readSave(c);
  assert.equal(c.journey.strategy.maxPills,TACTICAL_PROFILES[id].maxPills);
  assert.equal(new Set(c.journey.strategy.priority).size,c.journey.strategy.priority.length);
 }
 const c=make();rejected(c,()=>configureTacticalProfile(c,'__proto__'));
 c.journey.farm.active=true;rejected(c,()=>configureTacticalProfile(c,'economy'));
});

test('R3 combat analysis is read-only and Boss consent is explicit',()=>{
 const c=make(),info=unchanged(c,()=>enemyAnalysis(c,'wolf'));
 assert.equal(info.name,'Thanh Lang');assert.equal(info.estimateIsGuarantee,false);assert(info.loot.length>0);
 const rows=unchanged(c,()=>combatReadiness(c,'wolf'));
 assert.equal(rows.ready,true);assert.equal(combatReadiness(c,'unknown').ready,false);
 rejected(c,()=>enemyAnalysis(c,'__proto__'));
 c.journey.visits.village=3;
 assert(combatReadiness(c,AREAS.village.boss).blockers.some(x=>x.id==='bossConsent'));
 assert.equal(combatReadiness(c,AREAS.village.boss,{allowBoss:true}).ready,true);
});

test('R3 practice executes live combat on isolated deterministic clones without rewards or RNG mutation',()=>{
 const c=funded();const a=unchanged(c,()=>simulateCombat(c,'wolf',{trials:3,profile:'economy'}));
 const b=unchanged(c,()=>simulateCombat(c,'wolf',{trials:3,profile:'economy'}));
 assert.deepEqual(a,b);assert.equal(a.practice,true);assert.equal(a.liveRewards,false);assert.equal(a.usesLiveNextRng,false);
 assert.equal(a.rows.length,3);assert(a.rows.every(x=>x.events<=4096&&x.elapsed<=90000));
 assert(a.rows.every(x=>Object.values(x.damageSources).reduce((n,v)=>n+v,0)===x.damageDealt));
 assert.equal(c.wins,0);assert.equal(c.journey.lastFight,null);
});

test('R3 practice preserves busy, HP, opponent and bounded-work entry rules',()=>{
 const c=make();rejected(c,()=>simulateCombat(c,'wolf',{trials:9}));rejected(c,()=>simulateCombat(c,'wolf',{size:11}));
 rejected(c,()=>simulateCombat(c,'missing'));c.hp=1;rejected(c,()=>simulateCombat(c,'wolf'));
 c.hp=stats(c).hp;c.dao.study={type:'calm',target:'calm',left:30000};rejected(c,()=>simulateCombat(c,'wolf'));
});

test('R3 targeted hunt starts the canonical farm and stops at the existing kill goal',()=>{
 const c=funded();startTargetHunt(c,{mode:'safe',killGoal:1,maxBattles:4});assert(c.journey.farm.active);
 advance(c,T+120000,true);assert.equal(c.journey.farm.active,false);assert(c.journey.farm.session.kills>=1);
 assert.equal(c.journey.farm.session.battles,1);readSave(c);
 const view=unchanged(c,()=>combatHistoryView(c));assert.equal(view.winRate,1);assert(view.lastFight);
});

test('R3 targeted-hunt invalid budgets/area/source/Boss request never partially edits policy',()=>{
 const c=make();rejected(c,()=>configureTargetHunt(c,{maxBattles:0}));rejected(c,()=>configureTargetHunt(c,{mode:'boss'}));
 rejected(c,()=>configureTargetHunt(c,{mode:'material',item:'bossJade',itemGoal:3}));
 rejected(c,()=>configureTargetHunt(c,{mode:'material',item:'__proto__'}));
 configureTargetHunt(c,{mode:'boss',allowBoss:true,maxBattles:1});assert.equal(c.journey.farm.policy.mode,'boss');readSave(c);
});

test('R3 equipment comparison evaluates full character stats on a copy',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',2,'QA',T);
 const comparison=unchanged(c,()=>compareEquipment(c,g.uid));assert(comparison.delta.atk>0);
 equip(c,g.uid);const same=unchanged(c,()=>compareEquipment(c,g.uid));assert.equal(same.powerDelta,0);
 rejected(c,()=>compareEquipment(c,g.uid,'armor'));
});

test('R3 target enhancement quotes exact minimum cost and honors target without raising caps',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',0,'QA',T);const q=unchanged(c,()=>gearGoalQuote(c,g.uid,{target:3}));
 assert.equal(q.guaranteed,false);assert.equal(q.steps.length,3);
 const before=BigInt(c.stones),result=runGearGoal(c,g.uid,{target:3,maxAttempts:20});
 assert.equal(result.to,3);assert.equal(result.attempts,3);assert.equal(before-BigInt(c.stones),BigInt(q.minimumCost.stones));
 assert.equal(findGear(c,g.uid).plus,3);assert(validEquipmentRecords(c.phamGioi.equipment));
 rejected(c,()=>runGearGoal(c,g.uid,{target:51}));
});

test('R3 enhancement failure consumes one attempt and exact cost without losing the item',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',0,'QA',T);g.plus=12;c.rng=1000;
 const cost=upgradeInfo(c,g),before=BigInt(c.stones);
 const result=runGearGoal(c,g.uid,{target:13,maxAttempts:1});
 assert.equal(result.attempts,1);assert.equal(result.successes,0);assert.equal(result.to,12);
 assert.equal(before-BigInt(c.stones),BigInt(cost.stones));assert(findGear(c,g.uid));
});

test('R3 gear goals honor item locks, favorites, per-command budget and reserves atomically',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',0,'QA',T),cost=upgradeInfo(c,g);
 rejected(c,()=>runGearGoal(c,g.uid,{target:1,stoneLimit:'0'}));
 rejected(c,()=>runGearGoal(c,g.uid,{target:1,reserveStones:c.stones}));
 rejected(c,()=>runGearGoal(c,g.uid,{target:1,itemReserve:{mat01:c.inventory.mat01}}));
 c.journey.bagStars={mat01:true};rejected(c,()=>runGearGoal(c,g.uid,{target:1}));delete c.journey.bagStars;
 const r=runGearGoal(c,g.uid,{target:3,stoneLimit:String(cost.stones)});assert.equal(r.attempts,1);assert.equal(r.to,1);
 assert.match(r.reason,/ngân sách/);
});

test('R3 refinement uses actual chance and never exceeds25stars; ranking is read-only',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',2,'QA',T);equip(c,g.uid);
 const quote=gearGoalQuote(c,g.uid,{kind:'refine',target:2});const before=BigInt(c.stones);
 const r=runGearGoal(c,g.uid,{kind:'refine',target:2,maxAttempts:2});assert.equal(r.to,2);assert.equal(r.successes,2);
 assert.equal(before-BigInt(c.stones),BigInt(quote.minimumCost.stones));
 const ranking=unchanged(c,()=>gearUpgradeRanking(c));assert.equal(ranking.length,2);assert(ranking[0].benefitPerStone>=ranking[1].benefitPerStone);
 rejected(c,()=>runGearGoal(c,g.uid,{kind:'refine',target:26}));
});

test('R3 already-complete gear goal is zero-cost and does not create telemetry state',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',0,'QA',T);
 const r=unchanged(c,()=>runGearGoal(c,g.uid,{target:0}));assert.equal(r.attempts,0);
 rejected(c,()=>runGearGoal(c,g.uid,{target:1,maxAttempts:NaN}));
 rejected(c,()=>runGearGoal(c,g.uid,{target:1,stoneLimit:'-1'}));
 rejected(c,()=>runGearGoal(c,g.uid,{target:1},-1));
});

test('R3 temper history retains old/new values but never refunds or rerolls free',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',4,'QA',T);g.affix={crit:.05};
 const before=BigInt(c.stones),r=temperWithHistory(c,g.uid,'crit');
 assert.equal(r.before.crit,.05);assert.equal(r.after.crit,.05);assert(before>BigInt(c.stones));
 assert.equal(c.phamGioi.equipment.tempers.length,1);assert(validEquipmentRecords(c.phamGioi.equipment));
 rejected(c,()=>temperWithHistory(c,g.uid,'not-a-stat'));
});

test('R3 swapping gems conserves both gems and their tiers with stale-preview rejection',()=>{
 const c=funded(),a=makeGear(c,'kiemTruc',0,'QA',T),b=makeGear(c,'aoVai',0,'QA',T);
 socketGem(c,a.uid,0,'ruby',3,T);socketGem(c,b.uid,0,'jadeGem',5,T);
 const expected=structuredClone([a.gems[0],b.gems[0]]),stones=c.stones,inventory=structuredClone(c.inventory);
 swapSocketGems(c,{uid:a.uid,index:0},{uid:b.uid,index:0},expected);
 assert.deepEqual(findGear(c,a.uid).gems[0],expected[1]);assert.deepEqual(findGear(c,b.uid).gems[0],expected[0]);
 assert.equal(c.stones,stones);assert.deepEqual(c.inventory,inventory);assert(validEquipmentRecords(c.phamGioi.equipment));
 rejected(c,()=>swapSocketGems(c,{uid:a.uid,index:0},{uid:b.uid,index:0},expected));
});

test('R3 smart disposal protects presets and refuses changed quotations',()=>{
 const c=funded(),a=makeGear(c,'kiemTruc',0,'QA',T),b=makeGear(c,'aoVai',0,'QA',T);
 c.dao.builds[0].gear.weapon=a.uid;rejected(c,()=>disposalQuote(c,[a.uid]));
 const q=disposalQuote(c,[b.uid]);b.plus=3;rejected(c,()=>disposeWithPreview(c,q));
 const revised=disposalQuote(c,[b.uid]);const mat=c.inventory.mat01;
 assert.equal(disposeWithPreview(c,revised),revised.reward);assert.equal(c.inventory.mat01,mat+revised.reward);assert(findGear(c,a.uid));
});

test('R3 completion exposes exactly30slots/+50/25stars/3gems and does not create stats',()=>{
 const c=funded();const report=unchanged(c,()=>equipmentCompletion(c));assert.equal(report.total,30);assert.equal(report.slots.length,30);
 assert.equal(report.completed,0);assert.equal(report.plusCap,50);assert.equal(report.refineCap,25);assert.equal(report.gemSlots,3);
});

test('R3 cultivation overview reproduces actual rate factors and is JSON-safe with old saves',()=>{
 const c=make();const v=unchanged(c,()=>cultivationOverview(c));
 assert.equal(v.rate,stats(c).rate);assert.equal(v.uncappedRate,v.innateRate);assert.equal(v.observed,null);
 assert.doesNotThrow(()=>JSON.stringify(v));assert.equal(v.breakthrough.novice,true);assert.equal(v.etaQiSeconds,'0');
 const upgraded=funded();upgraded.stage=20;upgraded.realmLevel=migratedLevel(20);upgraded.systems.cave.chambers.tuLinhTran=10;
 const r=unchanged(upgraded,()=>cultivationOverview(upgraded));assert(r.rawAssetBonus>=.45);assert.equal(r.appliedAssetBonus,.45);
 assert(r.rate<=r.rateCap);assert(r.rate>=r.rateFloor);
});

test('R3 multi-gate plan keeps novice costs zero and preserves exact currency types',()=>{
 const c=make();const v=unchanged(c,()=>forecastGates(c,12));assert.equal(v.rows.length,12);
 assert(v.rows.slice(0,10).every(x=>x.kind==='novice'&&x.qi==='0'&&x.stones==='0'));
 assert.deepEqual(v.materials,{herb:7,mat01:14});assert.equal(v.rows[10].kind,'phase');assert.equal(v.rows[11].kind,'minor');
 assert.equal(v.guaranteed,false);assert.doesNotThrow(()=>JSON.stringify(v));
 rejected(c,()=>forecastGates(c,0));rejected(c,()=>forecastGates(c,601));
});

test('R3 cultivation projections explicitly apply offline efficiency and cap, without granting anything',()=>{
 const c=make();const v=unchanged(c,()=>forecastCultivation(c,{days:7,onlineHoursPerDay:0,visitsPerDay:1}));
 assert.equal(v.offlineEfficiency,.8);assert.equal(v.offlineHoursPerDay,8);assert.equal(v.onlineQi,'0');assert(BigInt(v.offlineQi)>0n);
 c.qi='9'.repeat(120);const over=unchanged(c,()=>forecastCultivation(c));assert.equal(over.qiAtCurrentCap,'0');
 rejected(c,()=>forecastCultivation(c,{days:2}));rejected(c,()=>forecastCultivation(c,{onlineHoursPerDay:Infinity}));
});

test('R3 free preparation delegates to Beta calm and mode rules; refusal rolls back chosen mode',()=>{
 const c=funded();c.stage=1;c.realmLevel=1;const stones=c.stones;
 prepareCultivation(c,{mode:'perfect'});assert.equal(c.dao.study.left,30000);assert.equal(c.dao.foundationMode,'perfect');assert.equal(c.stones,stones);
 rejected(c,()=>prepareCultivation(c,{mode:'steady'}));advance(c,T+30000);assert.equal(c.dao.study,null);assert.equal(c.dao.perfectStage,1);
 chooseCultivationApproach(c,'steady');assert.equal(c.dao.foundationMode,'steady');
 const novice=make();rejected(novice,()=>prepareCultivation(novice,{mode:'perfect'}));
});

test('R3 final-realm forecast terminates without adding levels or worlds',()=>{
 const c=funded();c.stage=40;c.realmLevel=60;
 const f=unchanged(c,()=>forecastGates(c,60));assert.equal(f.rows.length,0);assert.equal(f.reachesRealmLimit,true);
 const b=unchanged(c,()=>cultivationBottlenecks(c));assert.equal(b.final,true);assert(b.finalGoals.some(x=>x.includes('100 tầng')));
 const d=unchanged(c,()=>domicileCultivationInvestment(c));assert(d.gain>=0);
 const goal=unchanged(c,()=>cultivationGoalDefinition(c,{kind:'qi',target:'1'}));assert.equal(goal.changesRealm,false);
});

test('R3 telemetry is opt-in and records true gate costs in bounded compatible metadata',()=>{
 const old=make();unchanged(old,()=>recordCultivationSlice(old,{ms:1000,criticalMs:0,gainedQi:'1',now:T}));
 const c=make();c.phamGioi={version:1};recordCultivationSlice(c,{ms:1500,criticalMs:500,gainedQi:'10',now:T});
 assert.equal(c.phamGioi.cultivation.observedMs,1500);assert.equal(c.phamGioi.cultivation.criticalMs,500);
 const ok=breakthrough(c,T);assert.equal(ok,true);
 const r=c.phamGioi.cultivation;assert.equal(r.successes,1);assert.deepEqual(r.history[0].itemsSpent,{herb:1});assert.equal(r.history[0].qiSpent,'0');
 assert(validCultivationRecords(r));rejected(c,()=>recordCultivationSlice(c,{ms:1,criticalMs:2,gainedQi:'0',now:T}));
 const malformed=newCultivationRecords();malformed.criticalMs=1;assert.equal(validCultivationRecords(malformed),false);
});

test('R3 paid forge and preparation adapters respect named funds and shared resource reserves',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',3,'QA',T);
 configureResourceReserves(c,{stones:'0',items:{mat01:c.inventory.mat01}});
 rejected(c,()=>runGearGoal(c,g.uid,{target:1}));rejected(c,()=>temperWithHistory(c,g.uid));
 configureResourceReserves(c,{stones:'0',items:{}});saveResourceGoal(c,{name:'Đột phá',stones:c.stones,items:{},priority:100});
 rejected(c,()=>runGearGoal(c,g.uid,{target:1}));rejected(c,()=>temperWithHistory(c,g.uid));
 c.dao.heartPath='resolve';c.dao.heartSwitchAt=0;
 rejected(c,()=>prepareCultivation(c,{heartPath:'serenity'}));
});

test('R3 measured cultivation exposure is invariant under online tick partitioning',()=>{
 const a=make();a.lastAt=T+137;a.phamGioi={version:1};const b=structuredClone(a);
 advance(a,T+30137);
 for(let t=T+237;t<=T+30137;t+=100)advance(b,t);
 assert.deepEqual(a.phamGioi.cultivation,b.phamGioi.cultivation);assert.equal(a.qi,b.qi);assert.equal(a.carry,b.carry);
 assert.equal(a.phamGioi.cultivation.observedMs,30000);assert(a.phamGioi.cultivation.criticalMs<=30000);
});

test('R3 offline telemetry uses settled eligible time and preserves the existing offline cap',()=>{
 const c=make();c.phamGioi={version:1};const r=advance(c,T+48*3600000,true);
 assert.equal(r.ms,8*3600000);assert.equal(c.phamGioi.cultivation.observedMs,8*3600000);
 assert.equal(c.phamGioi.cultivation.gainedQi,r.gain);
 const before=structuredClone(c.phamGioi.cultivation);advance(c,c.lastAt,true);assert.deepEqual(c.phamGioi.cultivation,before);
});
