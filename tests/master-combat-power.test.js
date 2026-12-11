import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats,power} from '../dist/game/stats.js';
import {startBattle,battleSlice} from '../dist/game/combat.js';
import {performCompanion,BATTLE_FORMATIONS,NATAL_ARTIFACTS} from '../dist/game/companions.js';
import {performSystem,SPIRITS} from '../dist/game/systems.js';
import {validAdventure,validBattle} from '../dist/game/validate-adventure.js';
import {chooseTarget,battlePackCap,battleUnlockStatus,unlockBattleTier} from '../dist/game/encounters.js';
import {STAT_CATALOG} from '../dist/game/master/stat-catalog.js';
import {aggregateModifiers,statDetails} from '../dist/game/master/modifiers.js';
import {beginEffectRoot,admitEffect,areaDamageScale,canUseSkill,SKILL_CATALOG} from '../dist/game/master/skill-contract.js';
import {shadowPower,powerCalibration} from '../dist/game/master/power.js';
import {LEGACY_STORY_QUESTS,validStory} from '../dist/game/master/story.js';
const T=1740000000000;
const make=()=>createCharacter({name:'Kiểm chứng',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'master-combat'},T);
const modifier=(over={})=>({origin:'master',sourceId:'test:equipment:a',targetId:'character',statId:'atk',operation:'add',value:10,scope:'permanent',...over});
function high(){const c=make();c.stage=37;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c}

test('300 typed stat definitions expose 15 legacy and 4 bounded foundation consumers; no duplicated catalog ID',()=>{
 assert.equal(STAT_CATALOG.length,300);assert.equal(new Set(STAT_CATALOG.map(x=>x.id)).size,300);
 assert.equal(STAT_CATALOG.filter(x=>x.status==='legacy_adapter').length,15);
 const details=statDetails(stats(make()));assert.equal(details.filter(x=>x.value!==null).length,19);assert.equal(details.find(x=>x.id==='magic_pierce').value,null);
});
test('modifier ledger aggregates flat then percent, deduplicates aliases and preserves the original input',()=>{
 const base={atk:100,critDamage:1.6},copy=structuredClone(base),a=modifier();
 const result=aggregateModifiers(base,[a,a,modifier({sourceId:'test:percent',operation:'multiplyBps',value:2000})]);
 assert.equal(result.values.atk,132);assert.deepEqual(base,copy);assert.equal(result.applied,2);
 const alias=aggregateModifiers(base,[modifier({statId:'crit_damage',value:.1}),modifier({statId:'critDamage',value:.1})]);assert.equal(alias.applied,1);assert.ok(Math.abs(alias.values.critDamage-1.7)<Number.EPSILON*2);
});
test('unknown consumers stay inactive, owner and expiry filters apply, conflicting duplicate and overflow reject',()=>{
 const base={atk:100};
 const rows=[modifier({statId:'magic_pierce'}),modifier({targetId:'beast:a'}),modifier({scope:'combat',expiry:5})];
 const out=aggregateModifiers(base,rows,{now:5});assert.equal(out.values.atk,100);assert.equal(out.deferred.length,1);
 assert.throws(()=>aggregateModifiers(base,[modifier(),modifier({value:11})]));
 assert.throws(()=>aggregateModifiers(base,[modifier({origin:'legacy'})]));
 assert.throws(()=>aggregateModifiers(base,[modifier({value:Infinity})]));
 assert.throws(()=>aggregateModifiers({atk:Number.MAX_SAFE_INTEGER},[modifier()]));
});
test('stats adapter is opt-in per source and respects existing caps without doubling legacy bonuses',()=>{
 const c=make(),before=stats(c);c.master={version:1,modifiers:[]};assert.deepEqual(stats(c),before);
 c.master.modifiers=[modifier({statId:'hp',value:20}),modifier({statId:'crit',value:20,sourceId:'crit-test'})];
 const after=stats(c);assert.equal(after.hp,before.hp+20);assert.equal(after.atk,before.atk);assert.equal(after.crit,.75);
});
test('battle tier needs chapter, previous-size victory and realm; earned unlock is permanent',()=>{
 const c=high();assert.equal(battlePackCap(c),10);assert.throws(()=>unlockBattleTier(c,10));
 c.journey.masterBattle={version:1,wins:{18:true},unlocks:{}};
 const oldQuests=LEGACY_STORY_QUESTS.filter(q=>q.realm<=9);
 c.missions.story={version:1,progress:Object.fromEntries(oldQuests.map(q=>[q.id,q.goal])),claimed:Object.fromEntries(oldQuests.map(q=>[q.id,true])),lastFightNumber:-1,lastReceipt:null};
 assert(validStory(c.missions.story));assert.equal(battleUnlockStatus(c)[10].ready,true);
 assert.equal(unlockBattleTier(c,10),true);assert.equal(battlePackCap(c),20);assert.equal(unlockBattleTier(c,10),false);
 delete c.missions.story;assert.equal(battlePackCap(c),20);
});
test('manual battle formation supports 1..20 instances and save validation uses hero entitlement and snapshot',()=>{
 for(let n=1;n<=20;n++){
  const c=high();c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};c.journey.packSize=n;startBattle(c,'wolf',T,false,n);
  assert.equal(c.battle.capSnapshot,20);assert.equal(c.battle.groupLimit,n);assert.equal(validAdventure(c),true);assert.equal(validBattle(c.battle,c),true);
  if(n>1){assert.equal(c.battle.squad.length,n);assert.equal(new Set(c.battle.squad.map(u=>u.instanceId)).size,n);}
  if(n===20){const corrupt=structuredClone(c);corrupt.battle.capSnapshot=21;assert.equal(validBattle(corrupt.battle,corrupt),false);}
 }
});
test('legacy battle in a low region resumes from hero cap even without new snapshot',()=>{
 const c=high();startBattle(c,'wolf',T,false,10);delete c.battle.capSnapshot;for(const u of c.battle.squad)delete u.instanceId;
 assert.equal(validBattle(c.battle,c),true);
});
test('target choice ignores dead and dormant instances and resolves ties by slot',()=>{
 const group=[{slot:2,actor:{hp:10,s:{hp:10}},dormant:false},{slot:0,actor:{hp:0,s:{hp:10}},dormant:false},{slot:1,actor:{hp:10,s:{hp:10}},dormant:false},{slot:3,actor:{hp:1,s:{hp:10}},dormant:true}];
 assert.equal(chooseTarget(group,'weak','hoa').slot,1);
});
test('area damage shares one N^.65 budget for each valid count',()=>{
 for(let n=1;n<=20;n++)assert.ok(Math.abs(areaDamageScale(n)*n-n**.65)<1e-12);
 assert.throws(()=>areaDamageScale(21));assert.throws(()=>areaDamageScale(0));
});
test('skill registry preserves 71 source skills, mana/cooldown and root limits stop recursive or duplicate effects',()=>{
 assert.equal(SKILL_CATALOG.length,71);assert.equal(new Set(SKILL_CATALOG.map(x=>x.id)).size,71);
 const actor={hp:10,mp:4,cd:{slash:10}},skill={id:'slash',mp:4,cd:3200};assert.equal(canUseSkill(actor,skill,9),false);assert.equal(canUseSkill(actor,skill,10),true);actor.mp=3;assert.equal(canUseSkill(actor,skill,10),false);
 const b={};beginEffectRoot(b);assert.equal(admitEffect(b,'a',5),false);assert.equal(admitEffect(b,'a'),true);assert.equal(admitEffect(b,'a'),false);
 for(let i=1;i<32;i++)assert.equal(admitEffect(b,String(i)),true);assert.equal(admitEffect(b,'overflow'),false);
});
test('twenty-foe battle preserves seeded outcomes through frame partitions; victory records size only once',()=>{
 const c=high();c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};startBattle(c,'wolf',T,false,20);
 const d=structuredClone(c);advance(c,T+90000);for(let at=T+500;at<=T+90000;at+=500)advance(d,at);
 assert.deepEqual(c.journey.lastFight,d.journey.lastFight);assert.equal(c.stones,d.stones);assert.deepEqual(c.journey.masterBattle,d.journey.masterBattle);
 assert.equal(c.journey.lastFight.result,'win');assert.equal(c.journey.masterBattle.wins[20],true);
 const earned=c.stones;advance(c,c.lastAt);assert.equal(c.stones,earned);assert.equal(new Set(c.journey.receipts).size,c.journey.receipts.length);
});
test('shadow power runs deterministic engine fixtures on copies and calibration stays independent of equipment',()=>{
 const c=make(),snapshot=JSON.stringify(c),a=shadowPower(c),b=shadowPower(c);
 assert.equal(JSON.stringify(c),snapshot);assert.deepEqual(a,b);assert.ok(a.score>0);assert.equal(a.legacy,power(stats(c)));
 assert.equal(a.scenarios.length,4);assert.ok(a.scenarios.every(x=>x.steps<2400&&x.elapsedMs<=60000));
 const expired=structuredClone(c);expired.lastAt=T+86400000;expired.master={version:1,modifiers:[modifier({scope:'combat',expiry:T+1,value:10000})]};assert.equal(shadowPower(expired,{includeTemporary:true}).score,a.score);
 const calibration=powerCalibration(0);c.master={version:1,modifiers:[modifier({value:100})]};const better=shadowPower(c);assert.deepEqual(powerCalibration(0),calibration);assert.ok(better.dps>a.dps);assert.ok(better.score>=a.score);
});
test('puppet and spirit active skills pay their resource while empty owners retain passive stats',()=>{
 const c=high();c.stones='100000000';c.inventory.mat01=1000;performCompanion(c,'puppetUnlock','pp_01',T);performSystem(c,'spiritUnlock',Object.keys(SPIRITS)[0],T);
 const zero=structuredClone(c);c.companions.puppets.pp_01.energy=5;zero.companions.puppets.pp_01.energy=0;c.systems.spirit.soul=10;zero.systems.spirit.soul=0;
 assert.deepEqual(stats(c),stats(zero));
 for(const x of [c,zero]){startBattle(x,'wolf',T);x.battle.e.s.hp=x.battle.e.hp=1e7;x.battle.turns=3;battleSlice(x,x.battle.nextP,T);}
 assert.equal(c.systems.spirit.soul,0);assert.equal(zero.systems.spirit.soul,0);assert.ok(c.battle.spiritReady>c.battle.elapsed);assert.equal(zero.battle.spiritReady,undefined);
 // The next hero turn is odd, so the puppet may act once when energy is present.
 for(const x of [c,zero]){x.battle.nextE=100000;x.battle.nextPulse=100000;battleSlice(x,x.battle.nextP-x.battle.elapsed,T+x.battle.elapsed);}
 assert.equal(c.companions.puppets.pp_01.energy,0);assert.equal(c.companions.puppets.pp_01.durability,999);assert.equal(zero.companions.puppets.pp_01.durability,undefined);
});
test('formation and natal artifact spend MP only when an eligible active pulse runs',()=>{
 for(const kind of ['formation','artifact']){
  const c=high(),cost=kind==='formation'?2:3;
  if(kind==='formation'){const id=Object.keys(BATTLE_FORMATIONS)[0];c.companions.formations[id]=1;c.companions.activeFormation=id;}
  else{const id=Object.keys(NATAL_ARTIFACTS)[0];c.companions.artifacts[id]={level:1,awaken:1,bond:10};c.companions.activeArtifact=id;}
  startBattle(c,'wolf',T);c.battle.e.s.hp=c.battle.e.hp=1e7;c.battle.p.mp=cost;c.battle.turns=kind==='formation'?2:3;
  battleSlice(c,c.battle.nextP,T);assert.equal(c.battle.p.mp,0);
 }
});
