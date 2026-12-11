import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {startBattle,battleSlice,consume,retreat} from '../dist/game/combat.js';
import {validAdventure,validBattle} from '../dist/game/validate-adventure.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {chooseTarget,battlePackCap,battleUnlockStatus,unlockBattleTier} from '../dist/game/encounters.js';
import {validBattleProgress} from '../dist/game/site-master/battle-unlocks.js';
import {STAT_CATALOG} from '../dist/game/site-master/stat-catalog.js';
import {aggregateModifiers,statDetails,validMasterState} from '../dist/game/site-master/modifiers.js';
import {areaDamageScale,beginEffectRoot,admitEffect,SKILL_CATALOG} from '../dist/game/site-master/skill-contract.js';
import {ARTS} from '../dist/game/arts.js';
import {GOODS} from '../dist/game/items.js';

const T=1796876400233;
const make=()=>createCharacter({name:'Kiểm chứng Site',avatar:'son',gender:'Nam',root:'hoa',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'sites-master-combat'},T);
const modifier=(extra={})=>({origin:'master',sourceId:'fixture:equipment:a',targetId:'character',statId:'atk',operation:'add',value:10,scope:'permanent',...extra});
function high(){const c=make();c.stage=37;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;}
function twenty(){const c=high();c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};return c;}

test('stat ledger adds flat then basis points once, aliases deduplicate, and cultivation remains unchanged',()=>{
 const c=make(),before=stats(c),rows=[modifier(),modifier(),modifier({sourceId:'fixture:percent',operation:'multiplyBps',value:2000})];
 const base={atk:100,critDamage:1.6},out=aggregateModifiers(base,rows);
 assert.equal(out.values.atk,132);assert.equal(out.applied,2);assert.deepEqual(base,{atk:100,critDamage:1.6});
 const alias=aggregateModifiers(base,[modifier({statId:'crit_damage',value:.1}),modifier({statId:'critDamage',value:.1})]);assert.equal(alias.applied,1);
 c.master={version:1,modifiers:[]};assert.deepEqual(stats(c),before);
 c.master.modifiers=[modifier({statId:'hp',value:20}),modifier({sourceId:'fixture:crit',statId:'crit',value:20})];
 const after=stats(c);assert.equal(after.hp,before.hp+20);assert.equal(after.crit,.75);assert.equal(after.rate,before.rate);assert.equal(after.atk,before.atk);
 assert.equal(STAT_CATALOG.length,300);assert.equal(new Set(STAT_CATALOG.map(row=>row.id)).size,300);
 assert.equal(statDetails(after).filter(row=>row.value!==null).length,15);assert.equal(statDetails(after).find(row=>row.id==='magic_pierce').value,null);
});

test('permanent Site ledger rejects timed, legacy, conflicting, malformed and future sources without mutating input',()=>{
 const valid={version:1,modifiers:[modifier()],extension:{note:'keep'}};
 assert(validMasterState(undefined));assert(validMasterState(valid));
 for(const state of [null,[],{version:3,modifiers:[]},{version:1,modifiers:{}},{version:1,modifiers:[modifier({scope:'combat'})]},{version:1,modifiers:[modifier({expiry:T+1})]},{version:1,modifiers:[modifier({value:Infinity})]},{version:1,modifiers:[modifier({origin:'legacy'})]},{version:1,modifiers:[modifier(),modifier({value:11})]}])assert.equal(validMasterState(state),false);
 assert.throws(()=>aggregateModifiers({atk:Number.MAX_SAFE_INTEGER},[modifier()]));
 assert.equal(validMasterState({version:1,modifiers:[modifier({value:Number.MAX_SAFE_INTEGER-1})]}),false);
 const c=make();c.master=structuredClone(valid);const saved=readSave(c);assert.deepEqual(saved.master,valid);
 c.master.modifiers=[modifier({value:100000000})];assert(validMasterState(c.master));assert.equal(stats(c).atk,10000000);
 startBattle(c,'wolf',T);assert(validBattle(c.battle,c));
});

test('battle tiers require chapter, previous-size victory and realm; earned unlock remains stable',()=>{
 const c=high();assert.equal(battlePackCap(c),10);const before=structuredClone(c);assert.throws(()=>unlockBattleTier(c,10));assert.deepEqual(c,before);
 c.journey.masterBattle={version:1,wins:{18:true},unlocks:{}};
 c.missions.story={version:1,claimed:{'v31.quest.09.04':true}};
 c.master={version:2,modifiers:[modifier({value:100000}),modifier({sourceId:'hp',statId:'hp',value:100000})]};
 assert(battleUnlockStatus(c)[10].ready);assert(unlockBattleTier(c,10));assert.equal(battlePackCap(c),20);assert.equal(unlockBattleTier(c,10),false);
 c.missions.story.claimed={};assert.equal(battlePackCap(c),20);assert(validBattleProgress(c));
 c.journey.masterBattle.wins[21]=true;assert.equal(validBattleProgress(c),false);
});

test('new formation counts 1 through 20 roundtrip with unique instances and cap snapshots',()=>{
 for(let count=1;count<=20;count++){
  const c=twenty();c.journey.packSize=count;startBattle(c,'wolf',T,false,count);
  assert.equal(c.battle.masterRules,2);assert.equal(c.battle.capSnapshot,20);assert.equal(c.battle.groupLimit,count);
  assert(validAdventure(c),String(count));assert(validBattle(c.battle,c),String(count));assert.deepEqual(readSave(c).battle,c.battle);
  if(count>1)assert.equal(new Set(c.battle.squad.map(row=>row.instanceId)).size,count);
 }
});

test('battle validation rejects changed cap and duplicate instances but accepts real legacy low-area groups',()=>{
 const c=twenty();startBattle(c,'wolf',T,false,20);
 for(const corrupt of [b=>b.capSnapshot=21,b=>b.groupLimit=19,b=>b.squad[1].instanceId=b.squad[0].instanceId,b=>b.masterRules=3,b=>b.effectRoot={count:1,seen:['same','same']}]){
  const copy=structuredClone(c);corrupt(copy.battle);assert.equal(validBattle(copy.battle,copy),false);
 }
 const old=high();startBattle(old,'wolf',T,false,10);delete old.battle.masterRules;delete old.battle.capSnapshot;for(const unit of old.battle.squad)delete unit.instanceId;
 assert(validBattle(old.battle,old));assert.deepEqual(readSave(old).battle,old.battle);
 const target=chooseTarget([{slot:2,actor:{hp:10,s:{hp:10}}},{slot:0,actor:{hp:0,s:{hp:10}}},{slot:1,actor:{hp:10,s:{hp:10}}},{slot:3,actor:{hp:1,s:{hp:10}},dormant:true}],'weak','hoa');assert.equal(target.slot,1);
});

test('twenty-foe settlement is identical across frames and battle rewards cannot be replayed',()=>{
 const a=twenty();startBattle(a,'wolf',T,false,20);const oldBattle=structuredClone(a.battle),b=readSave(a);
 advance(a,T+90000);for(let at=T+500;at<=T+90000;at+=500)advance(b,at);
 assert.deepEqual(a.journey.lastFight,b.journey.lastFight);assert.equal(a.stones,b.stones);assert.deepEqual(a.journey.masterBattle,b.journey.masterBattle);
 assert.equal(a.journey.lastFight.result,'win');assert.equal(a.journey.masterBattle.wins[20],true);
 const paid=a.stones;advance(a,a.lastAt);assert.equal(a.stones,paid);
 assert.equal(Object.values(a.journey.lastFight.damageSources).reduce((sum,n)=>sum+n,0),a.journey.lastFight.damageDealt);
 startBattle(a,'wolf',a.lastAt,false,1);advance(a,T+120000);const latest=structuredClone(a.journey.lastFight),balance=a.stones;
 a.battle=oldBattle;retreat(a,a.lastAt);assert.equal(a.battle,null);assert.deepEqual(a.journey.lastFight,latest);assert.equal(a.stones,balance);
});

test('real ultimate cast snapshots living enemies, shares the area budget and excludes dormant targets',()=>{
 const c=twenty();startBattle(c,'wolf',T,false,20);const b=c.battle;
 b.rng=12345;b.relics=[];b.relic=null;b.daoCombat.enabled=false;b.daoCombat.path=null;b.daoCombat.skills=[{...ARTS.swordArt6,condition:'ready',source:'Kiểm chứng'}];
 b.turns=0;b.p.s.atk=1000;b.p.s.accuracy=1.35;b.p.s.crit=0;b.p.s.elemental=0;
 b.pet=null;b.puppet=null;b.formation=null;b.artifact=null;b.synergySkills=[];
 for(const unit of b.squad){unit.dormant=false;unit.actor.s.hp=unit.actor.hp=100000;unit.actor.s.def=0;unit.actor.s.resist=0;unit.actor.s.dodge=0;unit.actor.s.statusResist=0;}
 b.squad.at(-1).dormant=true;
 const dormantHp=b.squad.at(-1).actor.hp;const beforeMp=b.p.mp;battleSlice(c,b.nextP,T);
 assert.equal(b.p.mp,beforeMp-ARTS.swordArt6.mp);assert.equal(b.squad.at(-1).actor.hp,dormantHp);
 const hit=b.squad.filter(row=>row.actor.hp<row.actor.s.hp).length;assert(hit>=17&&hit<=19);
 const expected=1000*ARTS.swordArt6.mul*19**.65;assert(b.damageDealt>expected*.85&&b.damageDealt<expected*1.06);
 assert.equal(b.effectRoot.count,19);assert.equal(b.effectRoot.seen.length,19);
 assert.equal(SKILL_CATALOG.length,71);assert.throws(()=>areaDamageScale(21));
 const root={};beginEffectRoot(root);assert.equal(admitEffect(root,'deep',5),false);
 for(let i=0;i<32;i++)assert(admitEffect(root,String(i)));assert.equal(admitEffect(root,'extra'),false);assert.equal(admitEffect(root,'1'),false);
});

test('combat consume rejects cultivation pill IDs before inventory or status mutation',()=>{
 const id=Object.keys(GOODS).find(key=>GOODS[key].effect==='cultivation');assert(id);
 const c=high();c.inventory[id]=1;startBattle(c,'wolf',T);c.battle.p.fx.poison={until:3000,value:1,stacks:1,source:'fixture'};
 const before=structuredClone(c);assert.throws(()=>consume(c,id,T),/Tu luyện/);assert.deepEqual(c,before);
});
