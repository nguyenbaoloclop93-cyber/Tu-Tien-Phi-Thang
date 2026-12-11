import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {makeGear,equip} from '../dist/game/equipment.js';
import {performCompanion} from '../dist/game/companions.js';
import {createPersonalGoal,removePersonalGoal,setWishlist,settleProgress,progressionView,searchProgressCatalog,claimCompletionTitle,claimMainQuestChoice,weaknessGoals,acceptWeaknessGoal,validateProgress} from '../dist/game/pham-gioi/progress.js';
import {startChallenge,continueChallenge,cancelChallenge,settleChallenges,challengeView,challengeConfiguration,encounterChoices,chooseEncounterApproach,refundEncounterTrail,settleEncounterBranches,startTowerSweep,runTowerSweep,nextTowerSweepEvent,cancelTowerSweep,validateChallenges} from '../dist/game/pham-gioi/challenges.js';
import {dailyEncounterView,chooseDailyEncounter} from '../dist/game/optimization/events.js';

const T=Date.UTC(2026,11,10,3);
function make(stage=13){const c=createCharacter({name:'Phàm Giới thử nghiệm',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r3-progress'},T);c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='10000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;}
function findOffer(c,kind,from=T){for(let day=0;day<30;day++){const now=from+day*86400000,offer=dailyEncounterView(c,now).offers.find(o=>o.kind===kind&&!o.claimed);if(offer)return {now,offer};}throw Error('Fixture has no matching offer');}
function syntheticResult(c,{result='win',pills=0,hp=100,actions=8,elapsed=6000}={}){
 const b=c.battle;
 c.battle=null;
 c.journey.lastFight={id:b.id,receipt:b.receipt,result,pills,hpRemaining:hp,hpMax:100,actions,elapsed,at:b.started+elapsed,lines:[],loot:{stones:0,qi:'0',items:[]}};
 // This fixture isolates challenge bookkeeping; the separate real-engine case
 // verifies tower rewards and battle receipts. It does not claim natural QA.
 if(c.optimization.tower.active){c.optimization.tower.cleared=c.optimization.tower.active.floor;c.optimization.tower.active=null;}
 settleChallenges(c,b.started+elapsed);
}

test('progress views and catalog search do not write save, codex, RNG or balances',()=>{
 const c=make(),before=structuredClone(c);
 assert(progressionView(c,T).collections.length===7);
 assert(searchProgressCatalog(c,'linh','all',10).rows.length<=10);
 assert.equal(challengeView(c,T).totalFloors,100);
 encounterChoices(c,T);assert.deepEqual(c,before);
});
test('personal goals distinguish current inventory from wins earned after each sequential step',()=>{
 const c=make();c.inventory.herb=1;c.wins=40;
 const goal=createPersonalGoal(c,{name:'Hái thuốc rồi lịch luyện',steps:[{kind:'item',key:'herb',target:2},{kind:'wins',target:2}]},T);
 assert.equal(goal.step,0);c.wins=45;c.inventory.herb=2;settleProgress(c,T+1000);
 assert.equal(c.phamGioi.progress.goals[0].step,1);assert.equal(c.phamGioi.progress.goals[0].steps[1].baseline,45);
 c.wins=46;settleProgress(c,T+2000);assert.equal(c.phamGioi.progress.goals[0].status,'active');
 c.wins=47;settleProgress(c,T+3000);assert.equal(c.phamGioi.progress.goals[0].status,'completed');
 const before=structuredClone(c);settleProgress(c,T+4000);assert.deepEqual(c,before);assert(validateProgress(c));readSave(c);
});
test('goal validation is atomic, bounded and rejects unsupported sources',()=>{
 const c=make(),before=structuredClone(c);
 for(const input of [{name:'bad',kind:'item',key:'__proto__',target:1},{name:'bad',kind:'tower',target:101},{name:'bad',steps:Array(9).fill({kind:'wins',target:1})}])assert.throws(()=>createPersonalGoal(c,input,T));
 assert.deepEqual(c,before);
 for(let i=0;i<24;i++)createPersonalGoal(c,{name:'Mục tiêu '+i,kind:'wins',target:100},T);
 assert.throws(()=>createPersonalGoal(c,{name:'Quá giới hạn',kind:'wins',target:1},T),/24/);
 removePersonalGoal(c,'goal1',T);assert.equal(c.phamGioi.progress.goals.length,23);assert(validateProgress(c));
});
test('wishlist deduplicates catalogue IDs and provides real source jumps',()=>{
 const c=make();assert(setWishlist(c,'goods','herb',true));assert.equal(setWishlist(c,'goods','herb',true),false);
 const row=progressionView(c,T).wishlist[0];assert.equal(row.id,'herb');assert(row.sources.length>0);
 assert.throws(()=>setWishlist(c,'unknown','herb',true));assert.throws(()=>setWishlist(c,'goods','constructor',true));
 setWishlist(c,'goods','herb',false);assert.equal(c.phamGioi.progress.wishlist.length,0);assert(validateProgress(c));
});
test('main mission reward choice spends its existing stone grant at the current shop price and cannot double claim',()=>{
 const c=make();c.wins=1;const before=structuredClone(c),reward=claimMainQuestChoice(c,'mq_1','materials',T);
 assert.equal(BigInt(c.stones)-BigInt(before.stones),BigInt(reward.stones));
 assert.equal(c.inventory.mat01-(before.inventory.mat01||0),reward.mat01);assert(c.missions.main.claimed.mq_1);
 const claimed=structuredClone(c);assert.throws(()=>claimMainQuestChoice(c,'mq_1','original',T));assert.deepEqual(c,claimed);readSave(c);
 const full=make();full.wins=1;full.inventory.mat01=999999999;const original=structuredClone(full);
 assert.throws(()=>claimMainQuestChoice(full,'mq_1','materials',T),/đầy/);assert.deepEqual(full,original);
});
test('cosmetic certificates are prerequisite-gated and idempotent with zero power or currency grant',()=>{
 const c=make(),before=structuredClone(c);assert.throws(()=>claimCompletionTitle(c,'tower100',T));assert.deepEqual(c,before);
 c.stage=40;c.realmLevel=60;c.optimization.tower.cleared=100;c.hp=stats(c).hp;
 const statsBefore=stats(c),stones=c.stones;assert.equal(claimCompletionTitle(c,'tower100',T).duplicate,false);assert.equal(claimCompletionTitle(c,'tower100',T).duplicate,true);
 assert.deepEqual(stats(c),statsBefore);assert.equal(c.stones,stones);assert(validateProgress(c));
});
test('tower challenge start uses current floor and rejects unavailable floors without a partial write',()=>{
 const c=make(),before=structuredClone(c);
 assert.throws(()=>startChallenge(c,{mode:'standard',floor:2},T),/tầng đã vượt/);assert.deepEqual(c,before);
 assert.throws(()=>startChallenge(c,{mode:'fixed',floor:99},T),/100/);assert.deepEqual(c,before);
 const active=startChallenge(c,{mode:'standard',floor:1},T);assert.equal(active.receipt,c.battle.receipt);assert.equal(c.optimization.tower.active.floor,1);assert(validateChallenges(c));readSave(c);
 cancelChallenge(c,T+1);assert.equal(c.phamGioi.challenges.active,null);assert.equal(c.phamGioi.challenges.history[0].result,'cancelled');assert.equal(c.battle,null);
});
test('real combat can settle a tower challenge once and replay never receives the first-floor reward again',()=>{
 const c=make(40);startChallenge(c,{mode:'standard',floor:1},T);advance(c,T+90000);settleChallenges(c,T+90000);
 assert.equal(c.journey.lastFight.result,'win');assert.equal(c.optimization.tower.cleared,1);assert(c.phamGioi.challenges.medals['standard:1']);assert.equal(c.phamGioi.challenges.history[0].result,'completed');
 const after=structuredClone(c);settleChallenges(c,T+90000);assert.deepEqual(c,after);
 startChallenge(c,{mode:'standard',floor:1},c.lastAt);assert.equal(c.optimization.tower.active,null);advance(c,c.lastAt+90000);settleChallenges(c,c.lastAt);
 assert.equal(c.optimization.tower.cleared,1);assert.equal(Object.keys(c.phamGioi.challenges.medals).length,1);assert(validateChallenges(c));readSave(c);
});
test('no-pill and perfect medals require exact battle-end observations',()=>{
 const c=make();startChallenge(c,{mode:'no_pills',floor:1},T);syntheticResult(c,{pills:1});assert.equal(c.phamGioi.challenges.history[0].result,'failed');assert.equal(Object.keys(c.phamGioi.challenges.medals).length,0);
 startChallenge(c,{mode:'perfect',floor:1},T+10000);syntheticResult(c,{pills:0,hp:79,actions:8});assert.match(c.phamGioi.challenges.history[0].reason,/80%/);
 startChallenge(c,{mode:'perfect',floor:1},T+20000);syntheticResult(c,{pills:0,hp:80,actions:40});assert(c.phamGioi.challenges.medals['perfect:1']);assert(validateChallenges(c));
});
test('multi-round challenge resumes from persisted receipts and shares its pill budget',()=>{
 let c=make();startChallenge(c,{mode:'endurance',floor:1},T);syntheticResult(c,{pills:1});
 assert.equal(c.phamGioi.challenges.active.completed,1);assert.equal(c.phamGioi.challenges.active.waiting,true);c=readSave(c);
 continueChallenge(c,T+10000);syntheticResult(c,{pills:1});continueChallenge(c,T+20000);syntheticResult(c,{pills:1});
 assert.equal(c.phamGioi.challenges.history[0].result,'failed');assert.equal(c.phamGioi.challenges.history[0].completed,2);assert.equal(c.optimization.tower.cleared,3);assert(validateChallenges(c));
});
test('configuration variety ignores item UID and names while fixed chains reject a tactical change',()=>{
 const c=make();const g=makeGear(c,'kiemTruc',0,'Fixture',T);equip(c,g.uid);
 const before=challengeConfiguration(c),copy=structuredClone(c);copy.journey.gear[0].uid='g999';copy.journey.equipped.weapon='g999';assert.equal(challengeConfiguration(copy),before);
 startChallenge(c,{mode:'fixed',floor:1},T);syntheticResult(c);c.journey.tactic='defense';const frozen=structuredClone(c);
 assert.throws(()=>continueChallenge(c,T+10000),/Cấu hình đã đổi/);assert.deepEqual(c,frozen);
});
test('encounter alternatives share the original offer receipt, preserve RNG and replace rather than multiply rewards',()=>{
 const c=make(),offers=dailyEncounterView(c,T).offers,offer=offers.find(o=>o.kind!=='merchant');
 c.dao.resolve=10;const before=structuredClone(c);const r=chooseEncounterApproach(c,offer.id,'resolve',T);
 assert.equal(r.duplicate,false);assert.equal(c.dao.resolve,11);assert.equal(c.qi,before.qi);assert.deepEqual(c.inventory,before.inventory);assert.equal(c.rng,before.rng);assert.deepEqual(c.journey.received,before.journey.received);
 const after=structuredClone(c);assert.equal(chooseDailyEncounter(c,offer.id,'accept',T).duplicate,true);assert.equal(chooseEncounterApproach(c,offer.id,'accept',T).duplicate,true);assert.deepEqual(c,after);assert(validateChallenges(c));readSave(c);
});
test('unknown future observations cannot forge a challenge receipt or corrupt goal validation',()=>{
 const c=make();createPersonalGoal(c,{name:'Mục tiêu',kind:'wins',target:2},T);c.phamGioi.progress.goals[0].steps[0].key='constructor';assert.equal(validateProgress(c),false);
 const d=make();startChallenge(d,{mode:'standard',floor:1},T);d.battle=null;d.journey.lastFight=null;settleChallenges(d,T+1000);assert.equal(d.phamGioi.challenges.history[0].result,'interrupted');assert.equal(Object.keys(d.phamGioi.challenges.medals).length,0);
});
test('encounter continuation escrows existing rewards and yields exactly the two original offers once',()=>{
 const c=make(),first=findOffer(c,'herb'),control=structuredClone(c),before=structuredClone(c);
 chooseEncounterApproach(c,first.offer.id,'follow',first.now);
 assert.deepEqual(c.inventory,before.inventory);assert(c.phamGioi.challenges.trail);assert.equal(chooseDailyEncounter(c,first.offer.id,'accept',first.now).duplicate,true);
 const next=findOffer(c,'beast',first.now);assert(next.now<=first.now+7*86400000);
 chooseEncounterApproach(c,next.offer.id,'continue_trail',next.now);
 chooseDailyEncounter(control,first.offer.id,'accept',first.now);chooseDailyEncounter(control,next.offer.id,'accept',next.now);
 assert.deepEqual(c.inventory,control.inventory);assert.equal(c.qi,control.qi);assert.equal(c.stones,control.stones);assert.equal(c.phamGioi.challenges.trail,null);assert.equal(c.phamGioi.challenges.trailCompletions,1);
 const final=structuredClone(c);assert.equal(chooseEncounterApproach(c,next.offer.id,'continue_trail',next.now).duplicate,true);assert.deepEqual(c,final);assert(validateChallenges(c));readSave(c);
});
test('encounter continuation can return escrow after expiration, survives reload and never loses it at full inventory',()=>{
 let c=make();const {now,offer}=findOffer(c,'herb');chooseEncounterApproach(c,offer.id,'follow',now);c=readSave(c);
 c.inventory.herb=999999999;const full=structuredClone(c);assert.throws(()=>refundEncounterTrail(c,now+8*86400000),/đầy/);assert.deepEqual(c,full);
 c.inventory.herb=0;const refund=refundEncounterTrail(c,now+8*86400000);assert.equal(refund.duplicate,false);assert.equal(c.inventory.herb,2);assert.equal(c.phamGioi.challenges.trail,null);
 assert.equal(refundEncounterTrail(c,now+8*86400000).duplicate,true);assert.equal(c.inventory.herb,2);assert(validateChallenges(c));
});
test('companion encounter uses the existing feed cost and preserves offer atomically when food is protected',()=>{
 const c=make();performCompanion(c,'petUnlock','bt_ex_0',T);c.inventory.herb04_hoi_xuan=2;
 const {now,offer}=findOffer(c,'herb');c.journey.locked.herb04_hoi_xuan=true;const before=structuredClone(c);
 assert.throws(()=>chooseEncounterApproach(c,offer.id,'companion',now),/bảo vệ/);assert.deepEqual(c,before);
 delete c.journey.locked.herb04_hoi_xuan;const stones=BigInt(c.stones),qi=c.companions.pets.bt_ex_0.qi;
 chooseEncounterApproach(c,offer.id,'companion',now);assert.equal(BigInt(c.stones),stones-2n);assert.equal(c.inventory.herb04_hoi_xuan,0);assert.equal(c.companions.pets.bt_ex_0.qi,qi+50);assert(validateChallenges(c));readSave(c);
});
test('formation encounter requires an active owned formation matching the root and substitutes the original reward',()=>{
 const c=make(),{now,offer}=findOffer(c,'ruins'),before=structuredClone(c);assert.throws(()=>chooseEncounterApproach(c,offer.id,'formation',now));assert.deepEqual(c,before);
 performCompanion(c,'formUnlock','f_kiemTran',T);const mind=c.dao.mind,mat=c.inventory.mat01||0;chooseEncounterApproach(c,offer.id,'formation',now);
 assert.equal(c.dao.mind,mind+1);assert.equal(c.inventory.mat01||0,mat);assert(validateChallenges(c));readSave(c);
});
test('real encounter combat preserves a reserved reward across the day boundary without accepting it twice',()=>{
 const c=make(40),found=findOffer(c,'herb'),dayEnd=(Math.floor((found.now+7*3600000)/86400000)+1)*86400000-7*3600000-100;
 c.lastAt=dayEnd;const offer=dailyEncounterView(c,dayEnd).offers.find(o=>o.kind==='herb');assert(offer);
 chooseEncounterApproach(c,offer.id,'battle',dayEnd);assert(c.phamGioi.challenges.pendingEncounter);assert.equal(c.optimization.encounters.offers.find(o=>o.id===offer.id).claimed,true);
 advance(c,dayEnd+90000);settleChallenges(c,c.lastAt);assert.equal(c.journey.lastFight.result,'win');assert.equal(c.phamGioi.challenges.pendingEncounter,null);assert.equal(c.phamGioi.challenges.stories[0].result,'battle_won');
 const won=structuredClone(c);settleChallenges(c,c.lastAt);assert.deepEqual(c,won);assert(validateChallenges(c));readSave(c);
});
test('proved encounter victory retains its reward when inventory is full and later fights cannot erase it',()=>{
 const c=make(),{now,offer}=findOffer(c,'herb');chooseEncounterApproach(c,offer.id,'battle',now);const b=c.battle;
 c.battle=null;c.journey.lastFight={receipt:b.receipt,id:b.id,result:'win',at:now+6000};c.inventory.herb=999999999;
 settleEncounterBranches(c,now+6000);assert.equal(c.phamGioi.challenges.pendingEncounter.phase,'reward');assert.equal(c.inventory.herb,999999999);
 c.journey.lastFight={receipt:'another-battle',id:b.id,result:'loss',at:now+7000};c.inventory.herb=0;settleEncounterBranches(c,now+8000);assert.equal(c.inventory.herb,2);assert.equal(c.phamGioi.challenges.pendingEncounter,null);
 settleEncounterBranches(c,now+9000);assert.equal(c.inventory.herb,2);assert(validateChallenges(c));
});
test('masterwork challenge checks an actually completed equipped item and grants only a medal',()=>{
 const c=make(),before=structuredClone(c);assert.throws(()=>startChallenge(c,{mode:'masterwork',floor:1},T),/25 sao/);assert.deepEqual(c,before);
 const g=makeGear(c,'kiemTruc',0,'Fixture',T);g.plus=50;g.refine=25;g.gems=[{id:'ruby',tier:5},{id:'sapphire',tier:5},{id:'jadeGem',tier:5}];equip(c,g.uid);c.hp=stats(c).hp;
 startChallenge(c,{mode:'masterwork',floor:1},T);const stones=c.stones;syntheticResult(c);assert.equal(c.stones,stones);assert(c.phamGioi.challenges.medals['masterwork:1']);assert(validateChallenges(c));
});
test('weakness recommendations are optional and monitor actual deficits without spending or promising success',()=>{
 const c=make();c.hp=1;c.journey.mp=0;const g=makeGear(c,'kiemTruc',0,'Fixture',T);equip(c,g.uid);
 const before=structuredClone(c),rows=weaknessGoals(c);assert(rows.some(r=>r.id==='restore_hp'));assert(rows.some(r=>r.id==='strengthen_'+g.uid));assert.deepEqual(c,before);
 acceptWeaknessGoal(c,'restore_hp',T);assert.equal(c.hp,1);assert.equal(c.stones,before.stones);assert(!weaknessGoals(c).some(r=>r.id==='restore_hp'));
 const hpGoal=c.phamGioi.progress.goals[0];c.hp=Math.ceil(stats(c).hp*.75);settleProgress(c,T+1);assert.equal(hpGoal.status,'completed');
 acceptWeaknessGoal(c,'strengthen_'+g.uid,T+2);const gearGoal=c.phamGioi.progress.goals.at(-1);assert.equal(gearGoal.steps[0].key,g.uid);assert.equal(gearGoal.status,'active');
 g.plus++;settleProgress(c,T+3);assert.equal(gearGoal.status,'completed');assert(validateProgress(c));readSave(c);
});
test('tower sweep only accepts cleared floors and runs real battles without first-clear rewards or extra floors',()=>{
 const c=make(40),before=structuredClone(c);assert.throws(()=>startTowerSweep(c,{floor:1,repeats:3},T),/đã vượt/);assert.deepEqual(c,before);
 c.optimization.tower.cleared=1;startTowerSweep(c,{floor:1,repeats:3,offline:true,maxPills:0},T);assert.equal(c.battle.strategy.maxPills,0);assert.equal(c.optimization.tower.active,null);
 for(let i=0;i<5&&c.phamGioi.challenges.sweep.phase!=='completed';i++){advance(c,c.lastAt+90000);runTowerSweep(c,c.lastAt,false);}
 const x=c.phamGioi.challenges.sweep;assert.equal(x.phase,'completed');assert.equal(x.completed,3);assert.equal(x.wins,3);assert.equal(x.pills,0);assert.equal(c.optimization.tower.cleared,1);assert.equal(c.optimization.tower.active,null);assert(validateChallenges(c));readSave(c);
});
test('sweep offline opt-in is explicit and resume uses the saved next event rather than inventing victories',()=>{
 let c=make(40);c.optimization.tower.cleared=1;startTowerSweep(c,{floor:1,repeats:2,offline:false,maxPills:0},T);
 advance(c,T+90000,true);assert.equal(c.phamGioi.challenges.sweep.completed,1);assert.equal(c.phamGioi.challenges.sweep.phase,'waiting');assert.equal(c.battle,null);
 assert.equal(runTowerSweep(c,c.lastAt,true),false);assert.equal(nextTowerSweepEvent(c,c.lastAt,true),null);c=readSave(c);
 assert.equal(runTowerSweep(c,c.lastAt,false),true);assert(c.battle);advance(c,c.lastAt+90000);assert.equal(c.phamGioi.challenges.sweep.completed,2);assert.equal(c.phamGioi.challenges.sweep.phase,'completed');assert(validateChallenges(c));
});
test('sweep maintains one shared pill budget and stops at the configured failure count',()=>{
 const c=make();c.optimization.tower.cleared=1;startTowerSweep(c,{floor:1,repeats:3,maxPills:1,maxLosses:1},T);assert.equal(c.battle.strategy.maxPills,1);
 syntheticResult(c,{pills:1});assert.equal(c.phamGioi.challenges.sweep.completed,1);assert.equal(runTowerSweep(c,T+9000),true);assert.equal(c.battle.strategy.maxPills,0);
 syntheticResult(c,{result:'loss',pills:0});assert.equal(c.phamGioi.challenges.sweep.phase,'stopped');assert.equal(c.phamGioi.challenges.sweep.losses,1);assert.equal(runTowerSweep(c,T+20000),false);assert(validateChallenges(c));
});
test('sweep daily limit is durable, resets on a later game day and cancellation does not start another battle',()=>{
 const c=make();c.optimization.tower.cleared=1;
 for(let i=0;i<20;i++){startTowerSweep(c,{floor:1,repeats:1,maxPills:0},T+i*10000);syntheticResult(c);}
 assert.equal(c.phamGioi.challenges.sweepDay.started,20);const before=structuredClone(c);assert.throws(()=>startTowerSweep(c,{floor:1,repeats:1},T+300000),/20 lượt/);assert.deepEqual(c,before);
 startTowerSweep(c,{floor:1,repeats:2,maxPills:0},T+86400000);assert.equal(c.phamGioi.challenges.sweepDay.started,1);assert(cancelTowerSweep(c,T+86400001));assert.equal(c.battle,null);assert.equal(c.phamGioi.challenges.sweep.phase,'cancelled');assert.equal(runTowerSweep(c,T+86401000),false);assert(validateChallenges(c));
});
