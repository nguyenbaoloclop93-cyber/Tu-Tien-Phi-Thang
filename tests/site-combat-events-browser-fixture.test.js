import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as skills from '../dist/game/site-master/skill-state.js';
import * as companions from '../dist/game/companions.js';
import * as combat from '../dist/game/combat.js';
import {stats} from '../dist/game/stats.js';
import {validCombatEvents} from '../dist/game/combat-events.js';
import {R15_COMBAT_EVENTS_GROUP_COUNT,createR15CombatEventsFixture,startR15CombatEventsFixture,normalizeR15CombatFixtureOwner} from '../qa/r15-combat-events-browser.js';

const api={e,s,levels,skills,companions,combat,stats},T=Date.UTC(2026,11,11,10);

test('R15 browser fixtures enter valid real owners and finish the intended current or legacy branch',()=>{
 assert.equal(R15_COMBAT_EVENTS_GROUP_COUNT,4);
 for(const kind of ['managed','victory','retreat-owner','legacy-item']){
  let c=createR15CombatEventsFixture(kind,api,T);assert.equal(c.battle,null);assert.deepEqual(s.readSave(c),c);c=startR15CombatEventsFixture(c,kind,api,T);assert.deepEqual(s.readSave(c),c);
  if(kind==='legacy-item'){assert.equal(c.battle.masterRules,1);assert.equal(c.phamGioi,undefined);combat.consume(c,'hpPill',T);combat.retreat(c,T);assert(!Object.hasOwn(c.journey.lastFight,'pills'));}
  else e.advance(c,T+(kind==='managed'?5000:3000));
  const record=c.battle||c.journey.lastFight;assert(validCombatEvents(record.combatEvents,record));assert.deepEqual(s.readSave(c),c);
  if(kind==='managed'){assert.deepEqual(record.combatEvents.roots[0].casts,[{ownerId:'character',skillId:'v31.skill.character.01'},{ownerId:'pet/bt_ex_0',skillId:'v31.skill.beast.01'}]);assert.equal(record.effectRoot.count,0);}else assert.equal(record.result,kind==='victory'?'win':'retreat');
 }
});

test('R15 fixture normalization changes only declared ownership identities and preserves complete gameplay comparison',()=>{
 const base=createR15CombatEventsFixture('managed',api,T),split=structuredClone(base);split.id='R15-other-fixture-owner';
 const whole=startR15CombatEventsFixture(base,'managed',api,T),parts=startR15CombatEventsFixture(split,'managed',api,T);
 e.advance(whole,T+5000);for(const at of [1,137,599,600,975,1000,1241,2000,3750,4999,5000])e.advance(parts,T+at);
 const before=structuredClone(whole),normalized=normalizeR15CombatFixtureOwner(whole);assert.deepEqual(whole,before);assert.deepEqual(normalized,normalizeR15CombatFixtureOwner(parts));
 const changed=structuredClone(parts);changed.stones=String(BigInt(changed.stones)+1n);assert.notDeepEqual(normalized,normalizeR15CombatFixtureOwner(changed));
 const forged=structuredClone(whole);forged.battle.combatEvents.roots[0].id='wrong';assert.throws(()=>normalizeR15CombatFixtureOwner(forged),/Invalid fixture root ID/);
});
