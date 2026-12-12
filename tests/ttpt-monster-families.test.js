import test from 'node:test';
import assert from 'node:assert/strict';
import {bindAccount} from '../dist/scope.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {applyMonsterIdentity,BOSS_MARKS,ENCOUNTER_ROLES,localBossDay,MONSTER_FAMILIES,monsterIdentity} from '../dist/game/monster-families.js';
import {battleSlice,startBattle,worldBossReason} from '../dist/game/combat.js';
import {setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {readSave} from '../dist/game/storage.js';
import {enrollBag} from '../dist/game/bag-space.js';
import {BALANCE} from '../dist/game/adventure.js';
import {gearValues} from '../dist/game/equipment.js';

Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
bindAccount({site:'tu-tien-phi-thang',scope:'f'.repeat(64),legacy:true});
const T=Date.UTC(2026,11,11,9);
function fixture(area,difficulty,stage=37){
 const c=createCharacter({name:'Boss nội bộ',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'world-receipt'},T);
 c.stage=stage;c.realmLevel=migratedLevel(stage);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.journey.area=area;c.journey.visits[area]=3;
 enrollBag(c,BALANCE.gearLimit);setCombatDifficulty(c,difficulty);
 return c;
}

test('each of the twelve families occurs in the real catalog and has a distinct mechanical effect',()=>{
 const known=new Set(Object.values(ENEMIES).map(e=>monsterIdentity(e).family));
 assert.deepEqual(known,new Set(Object.keys(MONSTER_FAMILIES)));
 const base={hp:100,atk:20,def:3,crit:.1,pierce:.1,speed:10,resist:.1,statusResist:.1,dodge:.1,accuracy:.8,elemental:0};
 const signatures=new Set();
 for(const family of known)signatures.add(JSON.stringify(applyMonsterIdentity(base,base,{family})));
 assert.equal(signatures.size,12);
 assert.equal(Object.keys(ENCOUNTER_ROLES).length,7);
});

test('a world boss uses one saved daily entitlement and one mechanical boss mark',()=>{
 const c=fixture('battlefield','tribulation'),id=AREAS.battlefield.boss;
 assert.equal(worldBossReason(c), '');
 assert.throws(()=>startBattle(c,id,T,true,1,{world:true}),/phải được chọn/);
 startBattle(c,id,T,false,2,{world:true});
 assert.equal(c.battle.monsterIdentity.role,'world');
 assert.equal(c.battle.groupLimit,1);
 assert.equal(c.battle.monsterIdentity.worldDay,localBossDay(T));
 assert.deepEqual(readSave(c),c);
 c.battle.e.hp=1;
 for(let i=0;c.battle&&i<20;i++){
  const b=c.battle;
  battleSlice(c,Math.min(b.nextP,b.nextE,b.nextPulse)-b.elapsed,T+b.elapsed);
 }
 assert.equal(c.journey.lastFight?.result,'win');
 assert.equal(c.journey.lastWorldBossDay,localBossDay(T));
 assert.equal(c.journey.lastFight.monsterIdentity.role,'world');
 const marked=c.journey.gear.find(g=>g.bossMark?.role==='world'),mark=BOSS_MARKS.world;
 assert.ok(marked);
 const unchanged={...marked};delete unchanged.bossMark;
 assert.ok(Math.abs(gearValues(marked)[mark.stat]-(gearValues(unchanged)[mark.stat]||0)-mark.value)<.000001);
 assert.throws(()=>startBattle(c,id,T+1800000,false,1,{world:true}),/hôm nay/);
 const read=readSave(JSON.parse(JSON.stringify(c)));
 assert.deepEqual(read,c);
 assert.equal(read.journey.bossMarkClaims.world,read.journey.lastFight.receipt);
 assert.equal(worldBossReason(read,AREAS.battlefield,T+86400000),'');
 advance(read,T+3600000);
 assert.equal(read.journey.gear.filter(g=>g.bossMark?.role==='world').length,1);
});

for(const [area,role] of [['village','minor'],['battlefield','major'],['village','hidden']]){
 test('an exclusive '+role+' mark stays single across two victories and reload',()=>{
  const c=fixture(area,'normal'),id=AREAS[area][role==='hidden'?'hidden':'boss'],mark=BOSS_MARKS[role];
  let firstReceipt;
  for(let attempt=0;attempt<2;attempt++){
   const now=c.journey.bosses[id]?.next??T;
   if(role==='hidden')c.journey.hidden[area]=true;
   c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
   startBattle(c,id,now);
   assert.equal(c.battle.monsterIdentity.role,role);
   c.battle.e.hp=1;
   for(let i=0;c.battle&&i<20;i++){
    const b=c.battle;
    battleSlice(c,Math.min(b.nextP,b.nextE,b.nextPulse)-b.elapsed,now+b.elapsed);
   }
   assert.equal(c.journey.lastFight?.result,'win');
   firstReceipt??=c.journey.lastFight.receipt;
   const marked=c.journey.gear.filter(g=>g.bossMark?.role===role);
   assert.equal(marked.length,1);
   const ordinary={...marked[0]};delete ordinary.bossMark;
   assert.ok(Math.abs(gearValues(marked[0])[mark.stat]-(gearValues(ordinary)[mark.stat]||0)-mark.value)<.000001);
   assert.equal(c.journey.bossMarkClaims[role],firstReceipt);
   assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
  }
 });
}
