import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {startBattle,retreat} from '../dist/game/combat.js';
import {makeGear,equip,dispose,buy} from '../dist/game/equipment.js';
import {GOODS,GEAR,EQUIP_SLOTS} from '../dist/game/items.js';
import {BEAST_SPECIES,PUPPET_SPECIES,BATTLE_FORMATIONS,NATAL_ARTIFACTS,performCompanion} from '../dist/game/companions.js';
import {CAVE_CHAMBERS,SPIRITS,TITLES,SEALS,resonanceInfo} from '../dist/game/systems.js';
import {SYSTEM_TABS} from '../dist/ui/systems-views.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {dailyEncounterView,chooseDailyEncounter} from '../dist/game/optimization/events.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {startGather,finishGather} from '../dist/game/trades/land.js';
import {ensureProgress,settleProgress,createPersonalGoal,adaptiveQuestOffers,acceptAdaptiveQuest,systemCompletion,deepAchievementView,claimDeepAchievement,lifetimeProgressReport,startCollectionTrial,collectionTrialView,removeCollectionTrial,finishProgressBattle,validProgressBattleEvidence,validateProgress,GOAL_KINDS} from '../dist/game/pham-gioi/progress.js';
import {startChallenge,settleChallenges,encounterChoices,chooseEncounterApproach,settleEncounterBranches,personalEncounterView,returnPersonalEncounter,encounterOutcomeCatalog,challengeFailureReports,validateChallenges} from '../dist/game/pham-gioi/challenges.js';
import {goalActionPlan,executeGoalAction} from '../dist/game/pham-gioi/progress-plans.js';
import {economicFrame,recordEconomicTransition,startEconomicChallenge,cancelEconomicChallenge,enableEconomyObservation} from '../dist/game/pham-gioi/economy-observations.js';
import {renderPackageDProgress,packageDProgressControls} from '../dist/ui/pham-gioi-package-d-progress.js';

const T=Date.UTC(2026,11,10,3);
function make(stage=13){
 const c=createCharacter({name:'QA tiến trình D',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'economy-package-c'},T);
 c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='1000000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 configureAutomation(c,{strategy:'custom',weights:{cultivation:100,combat:0,equipment:0,companions:0,reserve:0},budget:{reservePercent:0,protectBreakthrough:false,periodLimit:'10000',itemLimit:999}},T);
 return c;
}
function tracked(stage=13){const c=make(stage);ensureProgress(c);settleProgress(c,T);return c;}
function readonly(c,fn){const old=structuredClone(c),r=fn();assert.deepEqual(c,old);return r;}
function refuse(c,fn){return readonly(c,()=>assert.throws(fn));}
function findOffer(c,kind,from=T){for(let d=0;d<30;d++){const now=from+d*86400000,offer=dailyEncounterView(c,now).offers.find(x=>x.kind===kind&&!x.claimed);if(offer)return {now,offer};}throw Error('No fixture offer');}
function fight(c,enemy='wolf'){c.hp=stats(c).hp;c.journey.mp=stats(c).mana;startBattle(c,enemy,c.lastAt,false,1);const b=structuredClone(c.battle);advance(c,c.lastAt+90000,false);return b;}
function observe(c,fn,source='manual',now=c.lastAt){const before=economicFrame(c),r=fn();recordEconomicTransition(c,before,{source,now});return r;}
function crafting(){const c=tracked(37);learnJob(c,'smith');c.trades.jobs.smith.xp=6000;c.trades.jobs.smith.tool=9;const r=RECIPES.refine_ref04_dong_phoi;obtain(c,r.id);learn(c,r.id);return {c,r};}

test('D personalized encounter derives a weakness and escrows exactly the existing reward through reload',()=>{
 let c=make();c.hp=1;const {now,offer}=findOffer(c,'herb'),control=structuredClone(c),rng=c.rng;
 const option=readonly(c,()=>encounterChoices(c,now)).offers.find(x=>x.id===offer.id).approaches.find(x=>x.id==='personal');
 assert.equal(option.task.kind,'health');assert.equal(option.task.target,75);
 chooseEncounterApproach(c,offer.id,'personal',now);chooseDailyEncounter(control,offer.id,'accept',now);
 assert.equal(c.rng,rng);assert.equal(c.inventory.herb||0,(control.inventory.herb||0)-offer.reward.items.herb);
 assert.equal(chooseDailyEncounter(c,offer.id,'accept',now).duplicate,true);c=readSave(c);
 c.hp=Math.ceil(stats(c).hp*.75);settleEncounterBranches(c,now+1);
 assert.equal(c.phamGioi.challenges.personalEncounter,null);assert.deepEqual(c.inventory,control.inventory);assert.equal(c.qi,control.qi);assert.equal(c.stones,control.stones);
 const before=structuredClone(c);settleEncounterBranches(c,now+2);assert.deepEqual(c,before);assert(validateChallenges(c));readSave(c);
});

test('D personal encounter remembers a completed task at a full bag and cannot double refund',()=>{
 let c=make();const {now,offer}=findOffer(c,'herb');chooseEncounterApproach(c,offer.id,'personal',now);assert.equal(personalEncounterView(c).task.kind,'wins');
 c.wins++;c.inventory.herb=999999999;settleEncounterBranches(c,now+1);assert.equal(personalEncounterView(c).phase,'reward');
 c=readSave(c);refuse(c,()=>returnPersonalEncounter(c,now+2));c.inventory.herb=0;
 assert.equal(returnPersonalEncounter(c,now+3).duplicate,false);assert.equal(c.inventory.herb,offer.reward.items.herb);
 const old=structuredClone(c);assert.equal(returnPersonalEncounter(c,now+4).duplicate,true);assert.deepEqual(c,old);readSave(c);
});

test('D personalized tasks use the active pet and exact worn gear identity rather than a universal task',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_ex_0',T);const petOffer=findOffer(c,'beast');
 const pet=encounterChoices(c,petOffer.now).offers.find(x=>x.id===petOffer.offer.id).approaches.find(x=>x.id==='personal').task;
 assert.equal(pet.key,'bt_ex_0');assert.equal(pet.target,2);
 const g=makeGear(c,'kiemTruc',0,'Fixture',T);equip(c,g.uid);const ruinOffer=findOffer(c,'ruins');
 const gear=encounterChoices(c,ruinOffer.now).offers.find(x=>x.id===ruinOffer.offer.id).approaches.find(x=>x.id==='personal').task;
 assert.equal(gear.kind,'gear');assert.equal(gear.key,g.uid);assert.equal(gear.target,1);
});

test('D outcome codex enumerates all 74 endings and retains new counts after the bounded encounter log',()=>{
 const c=make(),initial=readonly(c,()=>encounterOutcomeCatalog(c));assert.equal(initial.total,74);assert.equal(initial.seen,0);
 const {now,offer}=findOffer(c,'herb');chooseEncounterApproach(c,offer.id,'personal',now);returnPersonalEncounter(c,now+1);
 let view=encounterOutcomeCatalog(c);assert.equal(view.rows.find(x=>x.id==='herb:personal').count,1);assert.equal(view.rows.find(x=>x.id==='herb:personal_return').count,1);
 // Simulates retention eviction, not a gameplay outcome or a historical backfill.
 c.phamGioi.challenges.encounters=[];view=encounterOutcomeCatalog(c);assert.equal(view.rows.find(x=>x.id==='herb:personal').count,1);
 c.phamGioi.challenges.encounters.push({id:'1:0',kind:'beast',approach:'accept',at:T});
 const legacy=encounterOutcomeCatalog(c).rows.find(x=>x.id==='beast:accept');assert(legacy.seen&&legacy.historicalOnly);assert.equal(legacy.count,null);assert(validateChallenges(c));
});

test('D tower failure inference only uses the matching receipt and actual damage facts',()=>{
 const c=make();startChallenge(c,{mode:'no_pills',floor:1},T);const b=c.battle;c.battle=null;
 // Isolated bookkeeping fixture; separate tests below run real engine combat.
 c.journey.lastFight={id:b.id,receipt:b.receipt,result:'win',pills:1,hpRemaining:10,hpMax:100,endedMana:0,actions:12,elapsed:87000,at:T+87000,damageDealt:400,damageTaken:900,damageSources:{basic:300,beast:100},metrics:{enemyAttacks:10,playerAttacks:10,playerDodges:1,enemyDodges:3,enemyCrits:2}};
 settleChallenges(c,T+87000);let f=readonly(c,()=>challengeFailureReports(c))[0];assert(f.observed);assert.equal(f.facts.damageTaken,900);assert.equal(f.damageSources.beast,100);assert(f.recommendations.some(x=>x.label.includes('đòn bị né')));assert(validateChallenges(c));
 const d=make();startChallenge(d,{mode:'standard',floor:1},T);d.battle=null;d.journey.lastFight={id:b.id,receipt:'different',result:'loss',at:T+100};settleChallenges(d,T+100);
 f=challengeFailureReports(d)[0];assert.equal(f.observed,false);assert.deepEqual(f.facts,{});assert.deepEqual(f.damageSources,{});
});

test('D matched older receipts leave unobserved damage and mana unknown instead of inventing zeros',()=>{
 const c=make();startChallenge(c,{mode:'standard',floor:1},T);const b=c.battle;c.battle=null;
 c.journey.lastFight={id:b.id,receipt:b.receipt,result:'loss',at:T+6000,elapsed:6000};settleChallenges(c,T+6000);
 const report=challengeFailureReports(c)[0];assert.equal(report.facts.manaRemaining,null);assert.equal(report.facts.damageTaken,null);
 assert(!report.recommendations.some(x=>/đã hết|Sát thương nhận lớn/.test(x.label)));assert(validateChallenges(c));
});

test('D adaptive board generates actionable personal goals, bounds the day and counts completion once',()=>{
 let c=tracked();c.hp=1;c.journey.mp=0;
 const first=readonly(c,()=>adaptiveQuestOffers(c,T)).offers[0],wallet=c.stones;assert.equal(first.steps[0].kind,'health');
 acceptAdaptiveQuest(c,first.id,T);refuse(c,()=>acceptAdaptiveQuest(c,first.id,T));
 acceptAdaptiveQuest(c,adaptiveQuestOffers(c,T).offers.find(x=>!x.accepted).id,T);
 acceptAdaptiveQuest(c,adaptiveQuestOffers(c,T).offers.find(x=>!x.accepted).id,T);assert.equal(adaptiveQuestOffers(c,T).accepted,3);
 const next=adaptiveQuestOffers(c,T).offers.find(x=>!x.accepted);if(next)refuse(c,()=>acceptAdaptiveQuest(c,next.id,T));assert.equal(c.stones,wallet);
 c.hp=Math.ceil(stats(c).hp*.75);settleProgress(c,T+1);assert.equal(c.phamGioi.progress.adaptive.completed,1);c=readSave(c);
 const old=structuredClone(c);settleProgress(c,T+2);assert.deepEqual(c,old);
 assert.equal(adaptiveQuestOffers(c,T+86400000).accepted,0);assert.equal(adaptiveQuestOffers(c,T-86400000).accepted,3);assert(validateProgress(c));
});

test('D ten Tiên Đạo Các completion branches use canonical caps and do not confuse the two towers',()=>{
 const c=make(40);c.optimization.tower.cleared=100;let rows=readonly(c,()=>systemCompletion(c));assert.equal(rows.length,10);assert.equal(rows.find(x=>x.id==='tower').current,0);
 assert.deepEqual(rows.map(x=>x.id).sort(),SYSTEM_TABS.map(x=>x[0]).sort());
 const s=c.systems;s.tower.best=120;s.sect.rank=5;s.expedition.completed=25;s.tribulation.level=30;
 for(const id of Object.keys(CAVE_CHAMBERS))s.cave.chambers[id]=10;for(const id of Object.keys(SPIRITS)){s.spirit.unlocked[id]=true;s.spirit.levels[id]=10;}
 s.marrow.rank=12;s.marrow.purity=100;s.titles.unlocked=TITLES.map(x=>x.id);for(const id of Object.keys(SEALS))s.seals.marks[id]=10;
 for(const slot of Object.keys(EQUIP_SLOTS)){const base=Object.values(GEAR).find(x=>x.slot===slot),g=makeGear(c,base.id,9,'Fixture',T);g.plus=50;g.refine=25;g.gems=[{id:'ruby',tier:5},{id:'sapphire',tier:5},{id:'jadeGem',tier:5}];equip(c,g.uid,false,slot);}
 rows=systemCompletion(c);assert(rows.every(x=>x.complete&&x.percent===100));assert(rows.find(x=>x.id==='expedition').repeatable);
 const before={money:c.stones,inventory:structuredClone(c.inventory),stats:stats(c)};
 assert.equal(claimDeepAchievement(c,'system_tower',T).duplicate,false);assert.equal(claimDeepAchievement(c,'system_tower',T).duplicate,true);assert.equal(deepAchievementView(c).length,20);
 assert.deepEqual({money:c.stones,inventory:c.inventory,stats:stats(c)},before);assert(validateProgress(c));
});

test('D resonance completion follows all canonical worn-gear axes and marrow needs rank plus purity',()=>{
 const c=tracked(40),items=[];
 for(const slot of Object.keys(EQUIP_SLOTS)){const base=Object.values(GEAR).find(x=>x.slot===slot),g=makeGear(c,base.id,0,'Fixture',T);items.push([slot,g]);}
 let resonance=systemCompletion(c).find(x=>x.id==='resonance');assert.equal(resonance.current,0);assert.equal(resonance.target,resonanceInfo(c).axes.reduce((n,x)=>n+x.maxLevel,0));
 for(const [slot,g] of items)equip(c,g.uid,false,slot);resonance=systemCompletion(c).find(x=>x.id==='resonance');assert.equal(resonance.details.length,6);assert.equal(resonance.details.find(x=>x.id==='slots').achieved,5);assert.equal(resonance.complete,false);assert.equal(resonance.current,8);
 for(const [,g] of items){g.rarity=9;g.plus=50;g.refine=25;g.gems=[{id:'ruby',tier:5},{id:'sapphire',tier:5},{id:'jadeGem',tier:5}];}
 resonance=systemCompletion(c).find(x=>x.id==='resonance');assert.equal(resonance.current,28);assert(resonance.complete);assert(deepAchievementView(c).find(x=>x.id==='system_resonance').ready);
 delete c.journey.equipped.weapon;assert.equal(systemCompletion(c).find(x=>x.id==='resonance').complete,false);
 c.systems.marrow.rank=12;c.systems.marrow.purity=99;let marrow=systemCompletion(c).find(x=>x.id==='marrow');assert.equal(marrow.current,1);assert.equal(marrow.complete,false);assert.equal(deepAchievementView(c).find(x=>x.id==='system_marrow').ready,false);assert.equal(marrow.details.find(x=>x.id==='purity').current,99);
 c.systems.marrow.purity=100;assert(systemCompletion(c).find(x=>x.id==='marrow').complete);
 c.phamGioi.progress.achievements={system_purity:T};assert(validateProgress(c));const loaded=readSave(c);assert.equal(loaded.phamGioi.progress.achievements.system_purity,T);assert.equal(deepAchievementView(loaded).length,20);assert(!deepAchievementView(loaded).some(x=>x.id==='system_purity'));
});

test('D real combat reports only observed battles and persists DPS, streak and no-pill evidence once',()=>{
 const c=make(40);c.wins=100;c.journey.fights=101;ensureProgress(c);settleProgress(c,T);assert.equal(lifetimeProgressReport(c).battles,0);
 const b=fight(c);assert.equal(c.journey.lastFight.result,'win');const f=c.journey.lastFight,m=lifetimeProgressReport(c);
 assert.equal(m.battles,1);assert.equal(m.wins,1);assert.equal(m.damageDealt,f.damageDealt);assert.equal(m.bestDps,Math.floor(f.damageDealt*1000/f.elapsed));assert.equal(m.noPillWins,1);assert.equal(m.bestStreak,1);
 const old=structuredClone(c);assert.equal(finishProgressBattle(c,b,f,c.lastAt),false);assert.deepEqual(c,old);readSave(c);
 fight(c);assert.equal(lifetimeProgressReport(c).bestStreak,2);
 startBattle(c,'wolf',c.lastAt,false,1);retreat(c,c.lastAt);assert.equal(lifetimeProgressReport(c).retreats,1);assert.equal(c.phamGioi.progress.metrics.streak,0);assert(validateProgress(c));
});

test('D observation leaves actual battle outcome, rewards and RNG identical to an unobserved character',()=>{
 const a=make(40),b=structuredClone(a);ensureProgress(b);settleProgress(b,T);fight(a);fight(b);
 for(const key of ['wins','stones','qi','rng','hp'])assert.deepEqual(b[key],a[key]);assert.deepEqual(b.inventory,a.inventory);assert.deepEqual(b.journey.gear,a.journey.gear);assert.equal(b.journey.lastFight.result,a.journey.lastFight.result);
});

test('D real battle evidence survives reload and large offline advancement without duplicating progress',()=>{
 let a=tracked(40);performCompanion(a,'petUnlock','bt_ex_0',T);startCollectionTrial(a,{kind:'pet',targetId:'bt_ex_0',level:1,wins:1},T);startBattle(a,'wolf',T,false,1);
 let b=readSave(structuredClone(a));a=readSave(a);advance(a,T+30000,true);for(let i=1;i<=30;i++)advance(b,T+i*1000,true);
 assert.deepEqual(a.phamGioi.progress.metrics,b.phamGioi.progress.metrics);assert.deepEqual(a.phamGioi.progress.collectionTrials,b.phamGioi.progress.collectionTrials);assert.equal(collectionTrialView(a)[0].phase,'completed');readSave(a);
});

test('D actual claimed craft successes make durable production records without counting queued or failed outcomes',()=>{
 const {c,r}=crafting();for(const [id,n] of Object.entries(r.input))give(c,id,n*3);enqueueJob(c,r.id,3);
 settleProgress(c,T+1);assert.equal(lifetimeProgressReport(c).crafted,0);stepJob(c,9999999);const count=c.trades.queue[0].outcomes.filter(x=>x.ok).length;
 queueAction(c,c.trades.queue[0].id,'claim');settleProgress(c,T+2);assert.equal(lifetimeProgressReport(c).crafted,count);assert.equal(lifetimeProgressReport(c).bestCraftBatch,count);assert(count>0);
 c.optimization.journal.daily=[];settleProgress(c,T+100*86400000);const m=lifetimeProgressReport(c);assert.equal(m.crafted,count);assert(m.records.some(x=>x.type==='craft'&&x.value===count));readSave(c);
});

test('D economic achievements require completed receipts and preserve proof after trial history rolls over',()=>{
 const c=tracked(40);refuse(c,()=>claimDeepAchievement(c,'capital',T));startEconomicChallenge(c,{kind:'capital',target:1},T);fight(c);settleProgress(c,c.lastAt);
 assert.equal(c.phamGioi.resources.economy.challenges[0].status,'complete');assert(deepAchievementView(c).find(x=>x.id==='capital').ready);
 const proof=structuredClone(c.phamGioi.progress.metrics.economyProofs);assert.equal(proof.length,1);
 for(let i=0;i<12;i++){const g=startEconomicChallenge(c,{kind:'capital',target:1000000},c.lastAt+i);cancelEconomicChallenge(c,g.id,c.lastAt+i);}
 assert(!c.phamGioi.resources.economy.challenges.some(x=>x.id===proof[0].id));settleProgress(c,c.lastAt+20);assert(deepAchievementView(c).find(x=>x.id==='capital').ready);
 const old={stones:c.stones,inventory:structuredClone(c.inventory),stats:stats(c)};claimDeepAchievement(c,'capital',c.lastAt+21);assert.deepEqual({stones:c.stones,inventory:c.inventory,stats:stats(c)},old);readSave(c);
});

test('D self-supply achievement follows certified gather and a real canonical successful job claim',()=>{
 const {c,r}=crafting();startEconomicChallenge(c,{kind:'self',recipe:r.id,target:1},T);
 for(const id of Object.keys(r.input)){startGather(c,id);const before=economicFrame(c);c.trades.mine.left=0;finishGather(c);recordEconomicTransition(c,before,{source:'gather',now:T});}
 observe(c,()=>enqueueJob(c,r.id,1),'craft');stepJob(c,9999999);assert(c.trades.queue[0].outcomes.some(x=>x.ok));observe(c,()=>queueAction(c,c.trades.queue[0].id,'claim'),'craft');settleProgress(c,T+1);
 assert(deepAchievementView(c).find(x=>x.id==='self').ready);claimDeepAchievement(c,'self',T+2);assert(validateProgress(c));readSave(c);
});

test('D collection trial requires development followed by a real victory with the same active pet',()=>{
 const c=tracked(40);const trial=startCollectionTrial(c,{kind:'pet',targetId:'bt_ex_0',level:2,wins:1},T);assert.equal(trial.phase,'acquire');
 performCompanion(c,'petUnlock','bt_ex_0',T);settleProgress(c,T);assert.equal(collectionTrialView(c)[0].phase,'develop');
 performCompanion(c,'petTrain','bt_ex_0',T);settleProgress(c,T);assert.equal(collectionTrialView(c)[0].phase,'victory');
 performCompanion(c,'petDeploy','bt_ex_0',T);fight(c);assert.equal(collectionTrialView(c)[0].wins,0);
 performCompanion(c,'petDeploy','bt_ex_0',c.lastAt);const b=fight(c);assert.equal(b.progressEvidence.pet,'bt_ex_0');assert.equal(collectionTrialView(c)[0].phase,'completed');assert.equal(collectionTrialView(c)[0].wins,1);readSave(c);
 const old=structuredClone(c);finishProgressBattle(c,b,c.journey.lastFight,c.lastAt);assert.deepEqual(c,old);
});

test('D collection gear binds an instance UID and equivalent replacement gear cannot claim its victories',()=>{
 const c=tracked(40),g=makeGear(c,'kiemTruc',0,'Fixture',T);g.plus=2;equip(c,g.uid);startCollectionTrial(c,{kind:'gear',targetId:'kiemTruc',level:2,wins:1},T);
 const chain=collectionTrialView(c)[0];assert.equal(chain.boundUid,g.uid);const replacement=makeGear(c,'kiemTruc',0,'Fixture',T+1);replacement.plus=3;equip(c,replacement.uid);fight(c);assert.equal(collectionTrialView(c)[0].wins,0);
 equip(c,g.uid);fight(c);assert.equal(collectionTrialView(c)[0].phase,'completed');readSave(c);
 const d=tracked(),old=structuredClone(d);assert.throws(()=>startCollectionTrial(d,{kind:'gear',targetId:'constructor',level:2},T));assert.deepEqual(d,old);
 const x=startCollectionTrial(d,{kind:'pet',targetId:'bt_ex_0',level:2},T);refuse(d,()=>startCollectionTrial(d,{kind:'pet',targetId:'bt_ex_0',level:2},T));removeCollectionTrial(d,x.id);assert.equal(collectionTrialView(d).length,0);
});

test('D progress validators reject malformed snapshots and impossible collection completion while views stay pure',()=>{
 const c=tracked();startCollectionTrial(c,{kind:'pet',targetId:'bt_ex_0',level:2},T);readonly(c,()=>{adaptiveQuestOffers(c);collectionTrialView(c);lifetimeProgressReport(c);deepAchievementView(c);});
 assert.equal(validProgressBattleEvidence({version:1,startedAt:T,pet:'constructor',puppet:null,formation:null,artifact:null,gear:[]}),false);
 assert.equal(validProgressBattleEvidence({version:2,startedAt:T,pet:null,puppet:null,formation:null,artifact:null,gear:[]}),false);
 c.phamGioi.progress.collectionTrials[0].phase='completed';assert.equal(validateProgress(c),false);
 const d=tracked();d.phamGioi.progress.metrics.version=2;assert.throws(()=>readSave(d));
});

test('D all 16 personal-goal kinds produce a reviewable bounded next action without mutating the preview',()=>{
 const keys={item:'herb',codex:'all',pet_level:Object.keys(BEAST_SPECIES)[0],puppet_level:Object.keys(PUPPET_SPECIES)[0],formation_level:Object.keys(BATTLE_FORMATIONS)[0],artifact_level:Object.keys(NATAL_ARTIFACTS)[0]};
 const targets={item:5,wins:1,tower:1,codex:10000,equipped:2,enhance:2,refine:2,pet_level:2,puppet_level:2,artifact_level:2,formation_level:2,realm:10,health:100,mana:100,gear_plus:2,gear_refine:2};
 for(const kind of Object.keys(GOAL_KINDS)){
  const c=tracked();for(const id of Object.keys(GOODS))c.inventory[id]=100;c.inventory.herb=0;c.hp=1;c.journey.mp=1;
  const g=makeGear(c,'kiemTruc',0,'Fixture',T);equip(c,g.uid);const key=kind.startsWith('gear_')?g.uid:keys[kind]||'';
  const goal=createPersonalGoal(c,{name:kind,kind,key,target:targets[kind]},T),q=readonly(c,()=>goalActionPlan(c,goal.id));
  assert(q.action,kind+' has an action');assert(q.action.label,kind+' has a label');assert.equal(typeof q.available,'boolean');assert(q.available||q.reason,kind+' explains a blocked action');assert(q.token);assert(q.steps.length===1);
 }
});

test('D reviewed goal actions execute canonical costs and atomically reject stale or protected proposals',()=>{
 const c=tracked();c.inventory.herb=0;const goal=createPersonalGoal(c,{name:'Dự trữ thảo',kind:'item',key:'herb',target:2},T),q=goalActionPlan(c,goal.id),control=structuredClone(c);assert(q.available);assert.equal(q.action.type,'buy');
 buy(control,'herb',2,T);executeGoalAction(c,goal.id,q.token,T);assert.equal(c.stones,control.stones);assert.deepEqual(c.inventory,control.inventory);assert.equal(c.phamGioi.progress.goals[0].status,'completed');refuse(c,()=>executeGoalAction(c,goal.id,q.token,T));
 const d=tracked();d.inventory.herb=0;const dg=createPersonalGoal(d,{name:'Dự trữ',kind:'item',key:'herb',target:2},T),dq=goalActionPlan(d,dg.id);d.stones=String(BigInt(d.stones)+1n);refuse(d,()=>executeGoalAction(d,dg.id,dq.token,T));
 d.hp=1;d.inventory.hpPill=1;const health=createPersonalGoal(d,{name:'Hồi phục',kind:'health',target:75},T);d.journey.locked.hpPill=true;const protectedPlan=readonly(d,()=>goalActionPlan(d,health.id));assert.equal(protectedPlan.available,false);
 delete d.journey.locked.hpPill;const ready=goalActionPlan(d,health.id);assert(ready.available);const oldHp=d.hp;executeGoalAction(d,health.id,ready.token,T);assert(d.hp>oldHp);assert.equal(d.inventory.hpPill,0);readSave(d);
});

test('D pet goal quote tolerates passive Qi accrual but rechecks changed upgrade price and actual level',()=>{
 const c=tracked();performCompanion(c,'petUnlock','bt_ex_0',T);const goal=createPersonalGoal(c,{name:'Đồng hành cấp 3',kind:'pet_level',key:'bt_ex_0',target:3},T),q=goalActionPlan(c,goal.id);assert(q.available);
 c.companions.pets.bt_ex_0.qi+=1;assert.equal(goalActionPlan(c,goal.id).token,q.token);executeGoalAction(c,goal.id,q.token,T);assert.equal(c.companions.pets.bt_ex_0.level,2);assert.equal(c.phamGioi.progress.goals[0].status,'active');
 refuse(c,()=>executeGoalAction(c,goal.id,q.token,T));const next=goalActionPlan(c,goal.id);executeGoalAction(c,goal.id,next.token,T);assert.equal(c.phamGioi.progress.goals[0].status,'completed');readSave(c);
});

test('D goal actions perform one equipment or battle operation and await its actual result',()=>{
 const c=tracked(40),g=makeGear(c,'kiemTruc',0,'Fixture',T);const equipment=createPersonalGoal(c,{name:'Mặc kiếm',kind:'equipped',target:1},T),q=goalActionPlan(c,equipment.id);assert.equal(q.action.type,'equip');executeGoalAction(c,equipment.id,q.token,T);assert.equal(c.journey.equipped.weapon,g.uid);
 const wins=createPersonalGoal(c,{name:'Thắng một trận',kind:'wins',target:1},T),battle=goalActionPlan(c,wins.id);assert.equal(battle.action.type,'battle');executeGoalAction(c,wins.id,battle.token,T);assert(c.battle);assert.equal(c.phamGioi.progress.goals.at(-1).status,'active');
 advance(c,T+90000,false);assert.equal(c.phamGioi.progress.goals.at(-1).status,'completed');readSave(c);
});

test('D UI renders every progress surface without a save write and exposes its form/controller contract',()=>{
 const c=tracked(),before=structuredClone(c),goals=renderPackageDProgress(c,{pgTab:'goals'}),tower=renderPackageDProgress(c,{pgTab:'tower'});
 assert.match(goals,/pgdp-collection/);assert.match(goals,/Thành tựu chuyên sâu/);assert.match(tower,/74/);assert.match(tower,/Chưa gặp/);assert.deepEqual(c,before);
 assert.deepEqual(packageDProgressControls().formIds,['pgdp-collection']);assert.equal(renderPackageDProgress(c,{pgTab:'resources'}),'');
});
