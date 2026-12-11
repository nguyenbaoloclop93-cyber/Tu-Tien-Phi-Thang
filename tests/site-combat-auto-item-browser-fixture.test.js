import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as opt from '../dist/game/optimization/state.js';
import * as combat from '../dist/game/combat.js';
import {stats} from '../dist/game/stats.js';
import {runAutomation,previewAutomationAction} from '../dist/game/optimization/automation.js';
import {validCombatEvents} from '../dist/game/combat-events.js';
import {normalizeR15CombatFixtureOwner} from '../qa/r15-combat-events-browser.js';
import {R16_COMBAT_AUTO_ITEM_GROUP_COUNT,createR16AutoItemCharacter,startR16AutoItemFixture,normalizeR16AutoItemState} from '../qa/r16-combat-auto-item-browser.js';

const api={e,s,levels,opt,combat,stats},T=Date.UTC(2026,11,11,10),normalized=c=>normalizeR16AutoItemState(c,normalizeR15CombatFixtureOwner);
test('R16 browser AUTO item fixtures reach real scheduler and engine owners with canonical whole-state parity',()=>{
 assert.equal(R16_COMBAT_AUTO_ITEM_GROUP_COUNT,2);
 for(const action of ['AUTO-06','AUTO-07'])for(const offline of [false,true])for(const owner of ['scheduler','engine']){
  const source=createR16AutoItemCharacter(action,api,T),control=structuredClone(source);control.id='R16-fixture-control';
  const c=startR16AutoItemFixture(source,action,api,T),m=startR16AutoItemFixture(control,action,api,T),before=structuredClone(c),item=action==='AUTO-06'?'hpPill':'mpPill';
  assert.deepEqual(s.readSave(c),c);assert(previewAutomationAction(c,action,null,T,{stats}).ready);assert.deepEqual(c,before);
  m.optimization.automation.actions[action].enabled=false;combat.consume(m,item,T,true);
  if(owner==='engine'){e.advance(c,T+1000,offline);e.advance(m,T+1000,offline);}else assert.equal(runAutomation(c,T,offline,{stats}).executed,1);
  assert.deepEqual(s.readSave(c),c);assert.deepEqual(s.readSave(m),m);assert.deepEqual(normalized(c),normalized(m));assert(validCombatEvents(c.battle.combatEvents,c.battle));
  const items=c.battle.combatEvents.roots.filter(row=>row.kind==='item');assert.equal(items.length,1);assert.equal(items[0].at,0);assert.equal(items[0].ordinal,1);assert.equal(items[0].serial,1);assert.equal(c.inventory[item],1);
 }
});

test('R16 browser comparison keeps all gameplay fields and rejects malformed identities before normalization',()=>{
 const c=startR16AutoItemFixture(createR16AutoItemCharacter('AUTO-06',api,T),'AUTO-06',api,T);runAutomation(c,T,false,{stats});const before=structuredClone(c),n=normalized(c);assert.deepEqual(c,before);
 for(const mutate of [x=>x.stones=String(BigInt(x.stones)+1n),x=>x.inventory.hpPill++,x=>x.battle.rng++,x=>x.extensionForFuture.keep.push('unexpected')]){const altered=structuredClone(c);mutate(altered);assert.notDeepEqual(normalized(altered),n);}
 const forged=structuredClone(c);forged.battle.combatEvents.roots[0].id='wrong';assert.throws(()=>normalized(forged),/Invalid fixture root ID/);
});
