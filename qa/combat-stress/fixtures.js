// QA-only synthetic actors. This module never opens storage or runs app boot.
import {createCharacter,advance} from '../../dist/game/engine.js';
import {stats} from '../../dist/game/stats.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {startBattle,retreat} from '../../dist/game/combat.js';
import {readSave} from '../../dist/game/storage.js';
import {settleSlot} from '../../dist/game/settle.js';
import {performSkill} from '../../dist/game/site-master/skill-state.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS} from '../../dist/game/world.js';
import {syncCollections} from '../../dist/game/expansion/codex.js';
import {syncGrades} from '../../dist/game/trades/effects.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {VERSION} from '../../dist/game/data.js';

export const FIXTURE_VERSION=1;
export const FIXTURE_TIME=1796967600000;
export const FIXTURE_SEED='r4-hostile-stress-v1';
export const HOSTILE_COUNTS=Object.freeze([1,10,20]);
export const DURATIONS_MS=Object.freeze([30000,60000]);
export const TICK_MS=1000;
export const AOE_SKILL='master.skill.character.002';
export const ENEMY_SUMMON_SKILL='master.skill.enemy.009';

const clone=value=>structuredClone(value);
export function invariant(ok,message){if(!ok)throw Error(message);}
export function equalJSON(left,right,message){invariant(JSON.stringify(left)===JSON.stringify(right),message);}

function character(){
 const c=createCharacter({name:'QA hostile stress',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:FIXTURE_SEED},FIXTURE_TIME);
 c.id='00000000-0000-4000-8000-000000000050';
 c.stage=37;c.realmLevel=migratedLevel(37);c.training=false;c.stones='1000000';
 c.inventory.scrollPage=1000;c.inventory.essence=1000;c.dao.insight=1000;
 // Existing reader-supported ledger; provisioned survival, not natural progress.
 c.master={version:2,modifiers:[{origin:'master',sourceId:'qa:combat-stress-survival',targetId:'character',statId:'hp',operation:'add',value:1000000,scope:'permanent'}]};
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 performSkill(c,'character',AOE_SKILL,'learn','',FIXTURE_TIME);
 performSkill(c,'character',AOE_SKILL,'equip','',FIXTURE_TIME);
 c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 c.extensionForFuture={qaFixture:FIXTURE_VERSION,syntheticOnly:true};
 return c;
}

function nativeUnits(b){return b.squad||[{slot:0,id:b.id,actor:b.e,dormant:false,instanceId:'hostile:0'}];}
export function observeBattle(c){
 const b=c.battle;if(!b)return {active:false,aliveNative:0,activeNative:0,hostileSummons:0,livingHostiles:0};
 const units=nativeUnits(b),alive=units.filter(u=>u.actor.hp>0),summons=(b.masterRuntime?.summons||[]).filter(s=>!s.friendly&&s.actor.hp>0);
 return {active:true,aliveNative:alive.length,activeNative:alive.filter(u=>!u.dormant).length,hostileSummons:summons.length,livingHostiles:alive.length+summons.length,cap:b.capSnapshot,groupLimit:b.groupLimit,elapsed:b.elapsed,actions:b.actionCount,instanceIds:units.map(u=>u.instanceId),summonIds:summons.map(s=>s.id),casts:{...b.masterRuntime?.casts}};
}
export function validateFixture(c){
 const before=JSON.stringify(c),loaded=readSave(c);
 invariant(JSON.stringify(c)===before,'Reader mutated synthetic input');
 equalJSON(loaded,c,'Synthetic fixture does not roundtrip without migration');
 const observation=observeBattle(c);
 if(observation.active){
  invariant(observation.livingHostiles<=observation.cap,'Hostile cap breached');
  invariant(new Set(observation.instanceIds).size===observation.instanceIds.length,'Duplicate native instance');
  invariant(new Set(observation.summonIds).size===observation.summonIds.length,'Duplicate summon instance');
 }
 return observation;
}

export function createCombatFixture(count){
 invariant(HOSTILE_COUNTS.includes(count),'Expected a 1, 10 or 20 hostile fixture');
 const c=character();c.journey.area='altar';c.journey.visits.altar=3;c.journey.packSize=count;
 startBattle(c,'cloudwarden',FIXTURE_TIME,false,count);
 for(const unit of nativeUnits(c.battle))unit.actor.hp=unit.actor.s.hp=1000000;
 const observed=validateFixture(c);
 invariant(observed.aliveNative===count&&observed.activeNative===count,'Fixed seed did not start all requested native actors');
 invariant(observed.hostileSummons===0,'Baseline count is not native-only');
 return c;
}

// The 300-action limit is never changed. A natural ending is recorded before a
// new in-memory copy of the same seed is used for the next measured cycle.
export function createCycleDriver(count){
 const baseline=createCombatFixture(count);let current=clone(baseline),cycleMs=0,totalMs=0,cycle=1;
 const endings=[];
 return {
  get current(){return current;},get cycle(){return cycle;},get totalMs(){return totalMs;},get endings(){return clone(endings);},
  step(){
   invariant(!!current.battle,'Call resetFinished after recording a natural end');
   const before=observeBattle(current);cycleMs+=TICK_MS;totalMs+=TICK_MS;
   advance(current,FIXTURE_TIME+cycleMs,false);
   const after=observeBattle(current);
   if(!after.active){
    const fight=current.journey.lastFight;
    endings.push({cycle,deliveredTickMs:cycleMs,battleElapsedMs:fight.elapsed,result:fight.result,actions:fight.actions,receipt:fight.receipt});
   }
   return {cycle,totalMs,cycleMs,before,after,ended:!after.active};
  },
  resetFinished(){
   if(current.battle)return false;
   current=clone(baseline);cycleMs=0;cycle++;return true;
  }
 };
}

export function createSpawnGuardFixture(){
 const c=character();c.journey.area='master.area.forest.road';c.journey.packSize=20;
 c.missions.story={version:1,claimed:{},progress:{},lastReceipt:null,lastFightNumber:-1};
 for(let id=AREAS[c.journey.area].requiresQuest;id;){
  const quest=STORY_QUESTS.find(q=>q.id===id);invariant(quest,'Missing provisioned route prerequisite');
  c.missions.story.claimed[id]=true;c.missions.story.progress[id]=quest.goal;id=quest.prerequisite;
 }
 startBattle(c,'master.enemy.forest.bloom',FIXTURE_TIME,false,20);
 for(const unit of c.battle.squad)unit.actor.hp=unit.actor.s.hp=1000000;
 // Arrange a valid deterministic enemy-first window; this is a QA fixture edit.
 // It does not alter the scheduler, costs, skill targets, RNG, or action limit.
 c.battle.nextP=1200;
 const observed=validateFixture(c);invariant(observed.activeNative===20,'Spawn guard requires 20 active native actors');
 return c;
}

export function runSpawnAndAoeGuard(){
 const c=createSpawnGuardFixture(),b=c.battle,primary=b.squad[0].actor;
 const initial=validateFixture(c),mp=primary.mp;
 advance(c,FIXTURE_TIME+900,false);const full=validateFixture(c);
 invariant(full.livingHostiles===20&&full.hostileSummons===0,'Full cap did not refuse a hostile summon');
 invariant(!b.masterRuntime.casts[ENEMY_SUMMON_SKILL]&&!primary.cd[ENEMY_SUMMON_SKILL]&&primary.mp===mp,'Rejected summon spent its MP or cooldown');
 const vulnerable=b.squad.find(u=>u.slot>0&&!u.dormant);vulnerable.actor.hp=1;
 validateFixture(c);const priorHp=b.squad.map(u=>u.actor.hp);
 advance(c,FIXTURE_TIME+1200,false);const area=validateFixture(c);
 const damagedSlots=b.squad.filter((u,i)=>u.actor.hp<priorHp[i]).map(u=>u.slot);
 invariant(b.masterRuntime.casts[AOE_SKILL]===1&&damagedSlots.length>=2,'Actual scheduled AoE did not damage multiple targets');
 invariant(area.aliveNative===19,'AoE must free exactly one native slot');
 const samples=[initial,full,area];
 for(let ms=1225;ms<=2200;ms+=25){advance(c,FIXTURE_TIME+ms,false);samples.push(validateFixture(c));}
 const spawned=observeBattle(c);
 invariant(spawned.aliveNative===19&&spawned.hostileSummons===1&&spawned.livingHostiles===20,'Actual scheduler did not fill exactly the freed hostile slot');
 invariant(b.masterRuntime.casts[ENEMY_SUMMON_SKILL]===1,'Expected exactly one successful hostile summon');
 return {status:'PASS',scope:'Synthetic valid-save actual scheduler, no hook substitution',initial,fullCap:full,afterAoe:area,afterSpawn:spawned,damagedSlots,sampledCheckpoints:samples.length,maxLivingHostiles:Math.max(...samples.map(x=>x.livingHostiles)),fullCapNoSummonMpOrCooldown:true,fixtureEdits:['Provisioned existing stage, ledger HP, skill ownership and earned battle unlock','Enemy HP 1000000','Hero nextP 1200ms before the run','One non-focus native HP=1 after the full-cap observation']};
}

// Mirrors the relevant writer transforms but is NOT IndexedDB or DB3 evidence.
export function memoryWriter(initial){
 let current=readSave(initial),backup=null,writes=0;
 return {get current(){return clone(current);},get backup(){return clone(backup);},get writes(){return writes;},
  async edit(id,change){
   invariant(id===current.id,'Wrong synthetic slot');const next=readSave(current);
   syncCollections(next,next.lastAt);const value=change(next);
   invariant(!value||typeof value.then!=='function','Memory callback must be synchronous');
   syncCollections(next,next.lastAt);next.gameVersion=VERSION;syncGrades(next);ensureOptimization(next,next.lastAt);
   const checked=readSave(next);backup=clone(current);current=checked;writes++;
   return {c:clone(current),value:clone(value)};
  }
 };
}

export async function runRewardOnceGuard(){
 const c=character();c.journey.packSize=20;startBattle(c,'wolf',FIXTURE_TIME,false,20);validateFixture(c);
 const oldBattle=clone(c.battle),writer=memoryWriter(c),id=c.id;
 await settleSlot(writer.edit,id,FIXTURE_TIME+90000,true);
 const first=writer.current,fight=first.journey.lastFight;
 invariant(fight?.result==='win'&&fight.kills===20,'Canonical synthetic twenty-foe fight did not win');
 invariant(fight.loot.shares.length===20&&new Set(fight.loot.shares.map(s=>s.transaction)).size===20,'Reward shares were duplicated');
 invariant(first.journey.receipts.filter(r=>r===fight.receipt).length===1,'Completed receipt was recorded more than once');
 await settleSlot(writer.edit,id,FIXTURE_TIME+90000,true);equalJSON(writer.current,first,'Same timestamp settlement changed current state');
 const reloaded=memoryWriter(readSave(writer.current));await settleSlot(reloaded.edit,id,FIXTURE_TIME+90000,true);
 equalJSON(reloaded.current,first,'Reloaded settlement replay changed current state');
 const replay=clone(first);replay.battle=oldBattle;replay.battle.p.hp=replay.hp;replay.battle.p.mp=replay.journey.mp;
 validateFixture(replay);retreat(replay,replay.lastAt);equalJSON(replay,first,'Previously paid battle receipt was settled twice');
 return {status:'PASS',storage:'In-memory strict writer, never IndexedDB',win:true,kills:fight.kills,rewardShares:fight.loot.shares.length,uniqueRewardShares:20,receiptOccurrences:1,sameTimestampWholeStateEqual:true,reloadWholeStateEqual:true,paidReceiptReplayWholeStateEqual:true,earnedStones:String(BigInt(first.stones)-BigInt(c.stones)),receipt:fight.receipt};
}
