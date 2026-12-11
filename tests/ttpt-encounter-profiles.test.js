import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {battleDropChance,battleSlice,retreat,startBattle} from '../dist/game/combat.js';
import {rng} from '../dist/game/adventure.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {bindAccount} from '../dist/scope.js';
import {COMBAT_DIFFICULTIES,MONSTER_QUALITIES,difficultyOpen,encounterFactors,rollEncounter,setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {chooseRewardRow,encounterPercent,itemRarityWeights,rewardDrawPlan,rollItemRarity,stoneRewardFactor,PITY_LIMIT} from '../dist/game/encounter-rewards.js';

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

test('a qualifying twentieth win grants pity once and reloading preserves the original draw',()=>{
 const c=character('mountain');
 c.seed='pity-fixture';c.stage=9;c.realmLevel=migratedLevel(9);c.journey.rareLootMisses=PITY_LIMIT-1;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 setCombatDifficulty(c,'hard');
 startBattle(c,'cloudcrane',T);
 const plan=rewardDrawPlan(c,c.battle,ENEMIES.cloudcrane,AREAS.mountain);
 assert.equal(plan.pityEligible,true);
 assert.equal(plan.misses,PITY_LIMIT-1);
 assert.equal(encounterPercent(.0002),'0,02%');
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 for(const slot of [c,loaded])advance(slot,T+100000);
 assert.deepEqual(loaded,c);
 assert.equal(c.journey.lastFight.result,'win');
 const loot=c.journey.lastFight.loot;
 assert.ok(loot.extraDraws>=plan.min&&loot.extraDraws<=plan.max+1);
 assert.ok(['guaranteed','rare'].includes(loot.pity));
 assert.ok(c.journey.gear.some(g=>g.rarity>=4));
 assert.equal(c.journey.rareLootMisses,0);
 const earned=c.journey.earned,receipt=c.journey.lastFight.receipt;
 advance(c,T+110000);
 assert.equal(c.journey.earned,earned);
 assert.equal(c.journey.lastFight.receipt,receipt);
});

test('a weak encounter uses extra draws but leaves pity progress untouched',()=>{
 const c=character();c.stage=17;c.realmLevel=migratedLevel(17);c.journey.rareLootMisses=9;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 setCombatDifficulty(c,'normal');
 startBattle(c,'wolf',T);
 assert.equal(c.battle.rewardPolicy.pityEligible,false);
 advance(c,T+100000);
 assert.equal(c.journey.lastFight.result,'win');
 assert.ok(c.journey.lastFight.loot.extraDraws>=2);
 assert.equal(c.journey.rareLootMisses,9);
 assert.equal(c.journey.lastFight.loot.pity,undefined);
});

test('a high-quality non-boss changes phase once and uses the canonical enemy actor',()=>{
 const c=character('glacier'),id=AREAS.glacier.enemies[0];
 setCombatDifficulty(c,'hell');
 let tested;
 for(let i=0;i<80&&!tested;i++){
  const candidate=structuredClone(c);candidate.rng=0x2a00d1e+i;
  startBattle(candidate,id,T);
  if(candidate.battle.encounterProfile.quality>=3)tested=candidate;
 }
 assert(tested,'fixed trials include an eligible high-quality opponent');
 const b=tested.battle,receipt=b.receipt;
 assert.ok(b.e.s.hp>ENEMIES[id].hp*4);
 b.e.hp=Math.floor(b.e.s.hp*.47);
 battleSlice(tested,Math.min(b.nextP,b.nextE,b.nextPulse),T);
 assert.equal(tested.battle.receipt,receipt);
 assert.equal(b.phase,2);
 assert.ok(b.e.fx.shield||b.e.fx.power||b.p.fx.weak);
 assert.equal(b.lines.filter(line=>line.text.includes('chuyển sang giai đoạn II')).length,1);
});

test('fixed-seed draws match the displayed rarity and row weights and keep currency versioned',()=>{
 const c=character('abyss'),id=AREAS.abyss.enemies[0];
 setCombatDifficulty(c,'rebellion');startBattle(c,id,T);
 const b=c.battle,area=AREAS.abyss,e=ENEMIES[id],old=structuredClone(b);
 old.rewardPolicy.version=1;
 assert.ok(stoneRewardFactor(b)<stoneRewardFactor(old));
 assert.equal(readSave(structuredClone(c)).battle.rewardPolicy.version,4);
 const previous=structuredClone(b);previous.rewardPolicy.version=3;
 assert.ok(stoneRewardFactor(b)<stoneRewardFactor(previous));
 const plan=rewardDrawPlan(c,b,e,area),weights=itemRarityWeights(b,area,plan),total=weights.reduce((a,b)=>a+b,0);
 const state={rng:1983264341},repetitions=20000;
 const rarities=Array(weights.length).fill(0),items=new Map();
 for(let n=0;n<repetitions;n++){
  rarities[rollItemRarity(b,area,plan,()=>rng(state))]++;
  const row=chooseRewardRow(plan,()=>rng(state));
  items.set(row.id,(items.get(row.id)||0)+1);
 }
 const close=(observed,p)=>{
  const mean=repetitions*p,sigma=Math.sqrt(mean*(1-p));
  assert.ok(Math.abs(observed-mean)<=5*sigma+2);
 };
 for(const [i,weight] of weights.entries())close(rarities[i],weight/total);
 for(const id of items.keys()){
  const weight=plan.table.filter(row=>row.id===id).reduce((sum,row)=>sum+row.weight,0);
  close(items.get(id),weight/plan.total);
 }
});
