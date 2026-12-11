import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {battleDropChance,retreat,startBattle} from '../dist/game/combat.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {bindAccount} from '../dist/scope.js';
import {COMBAT_DIFFICULTIES,MONSTER_QUALITIES,difficultyOpen,encounterFactors,rollEncounter,setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {combatView} from '../dist/ui/adventure-views.js';

const T=Date.UTC(2026,11,11);
function character(area='village'){
 const c=createCharacter({name:'Kiểm tra phẩm chất',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'hard',seed:'chapter-four'},T);
 c.stage=AREAS[area].stage;c.realmLevel=migratedLevel(c.stage);
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area=area;
 return c;
}

test('eight difficulties and nine seeded qualities use regional restrictions and normalised weights',()=>{
 const c=character();
 assert.throws(()=>setCombatDifficulty(c,'novice'),/kho Chiến đấu mở rộng/);
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
 assert(bindAccount({site:'tu-tien-phi-thang',scope:'a'.repeat(64),legacy:true}));
 assert.equal(Object.keys(COMBAT_DIFFICULTIES).length,8);
 assert.equal(MONSTER_QUALITIES.length,9);
 assert.equal(MONSTER_QUALITIES.reduce((sum,row)=>sum+row.weight,0),10000);
 for(const id of Object.keys(COMBAT_DIFFICULTIES)){
  if(['novice','normal'].includes(id))assert(difficultyOpen(c,AREAS.village,id));
  else assert.throws(()=>setCombatDifficulty(c,id),/chưa mở/);
 }
 setCombatDifficulty(c,'normal');
 assert.equal(rollEncounter(c,AREAS.village,ENEMIES.wolf,()=>.999999).quality,0);
 const high=character('abyss'),area=AREAS.abyss,e=ENEMIES[area.enemies[0]];
 setCombatDifficulty(high,'rebellion');
 assert.deepEqual(rollEncounter(high,area,e,()=>0),{version:1,difficulty:'rebellion',quality:0});
 assert.deepEqual(rollEncounter(high,area,e,()=>.999999),{version:1,difficulty:'rebellion',quality:8});
 assert.deepEqual(encounterFactors({difficulty:'rebellion',quality:8}),{hp:32,atk:9,reward:32,def:3.125});
});

test('actual encounter persists in the saved actor and result, with capped rewards and protected settings',()=>{
 const c=character(),id='wolf',before=structuredClone(c);
 startBattle(before,id,T);
 assert.equal(before.battle.encounterProfile,undefined);
 const legacyRng=before.battle.rng;
 setCombatDifficulty(c,'novice');
 const same=structuredClone(c);
 startBattle(c,id,T);startBattle(same,id,T);
 const profile=c.battle.encounterProfile;
 assert.deepEqual(profile,{version:1,difficulty:'novice',quality:0});
 assert.deepEqual(c.battle,same.battle);
 assert.equal(c.battle.rng,same.battle.rng);
 assert.notEqual(c.battle.rng,legacyRng);
 assert.equal(c.battle.e.s.hp,Math.round(ENEMIES[id].hp*.75));
 assert.equal(c.battle.e.s.atk,Math.round(ENEMIES[id].atk*.75));
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))).battle.encounterProfile,profile);
 assert.throws(()=>setCombatDifficulty(c,'normal'),/kết thúc trận/);
 assert.equal(c.journey.combatDifficulty,'novice');
 assert.equal(battleDropChance(c,c.battle,{chance:1}),1);
 assert.ok(battleDropChance(c,c.battle,{chance:.45})<.45);
 assert.match(combatView(c,{speed:1}),/Độ khó Tân thủ/);
 assert.match(combatView(c,{speed:1}),/Phàm cấp/);
 const malformed=structuredClone(c);malformed.battle.encounterProfile.quality=9;
 assert.throws(()=>readSave(malformed));
 retreat(c,T);
 assert.deepEqual(c.journey.lastFight.encounterProfile,profile);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))).journey.lastFight.encounterProfile,profile);
 setCombatDifficulty(c,'legacy');
 assert.equal(c.journey.combatDifficulty,undefined);
});
