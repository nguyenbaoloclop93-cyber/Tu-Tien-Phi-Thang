import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {advance} from '../dist/game/engine.js';
import {consume,retreat,battleSlice,nextBattleEvent} from '../dist/game/combat.js';
import {readSave,selectCopy,previewImport,importCopy,NewerSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {COMBAT_EVENT_LIMIT,COMBAT_CAST_LIMIT,validCombatEvents,noteCombatCue,noteCombatCast} from '../dist/game/combat-events.js';
import {combatEventCharacter,combatEventBattle,combatEventCases,learnCombatEventSkill,COMBAT_EVENT_TIME as T} from './helpers/combat-event-fixture.js';

const hash=c=>createHash('sha256').update(JSON.stringify(c)).digest('hex');
const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/combat-events-r15-baseline.json',import.meta.url)));
const record=c=>c.battle||c.journey.lastFight;
function oldFields(c){const copy=structuredClone(c);delete copy.battle?.combatEvents;delete copy.journey.lastFight?.combatEvents;return copy;}
function assertEvents(c){
 const b=record(c),events=b.combatEvents;assert(events);assert(validCombatEvents(events,b));assert.equal(events.battleId,b.receipt);
 assert.equal(events.roots.length,Math.min(events.serial,COMBAT_EVENT_LIMIT));
 for(const row of events.roots){assert.equal(row.characterId,c.id);assert.equal(row.id,JSON.stringify([c.id,b.receipt,row.kind,row.ordinal]));assert(row.casts.length<=COMBAT_CAST_LIMIT);assert.equal(new Set(row.cues).size,row.cues.length);}
 assert.deepEqual(readSave(c),c);const serialized=JSON.parse(JSON.stringify(c));assert.deepEqual(readSave(serialized),serialized);return events;
}

for(const scenario of combatEventCases())test('pre-change full gameplay oracle remains exact: '+scenario.id,()=>{
 const c=scenario.run(),expected=baseline.rows.find(row=>row.id===scenario.id);assertEvents(c);
 assert.equal(hash(asR22(oldFields(c))),expected.sha256);assert.equal(JSON.stringify(oldFields(c)).length,expected.bytes);
 assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

test('real character and pet casts share one completed action root even after the budget resets',()=>{
 const c=combatEventCases()[0].run(),events=assertEvents(c),first=events.roots[0];
 assert.equal(first.kind,'action');assert.equal(first.at,600);assert.equal(first.ordinal,1);
 assert.deepEqual(first.casts,[{ownerId:'character',skillId:'v31.skill.character.01'},{ownerId:'pet/bt_ex_0',skillId:'v31.skill.beast.01'}]);
 assert.equal(events.roots.filter(x=>x.kind==='action'&&x.ordinal===1).length,1);
 assert(events.roots.some(x=>x.kind==='pulse'&&x.at===1000));assert.deepEqual(first.cues,['strike','skill']);
 assert.equal(c.battle.effectRoot.count,0,'the old budget has reset but canonical root history remains');
 const before=structuredClone(c);noteCombatCue(c.battle,'strike');noteCombatCast(c.battle,'character','v31.skill.character.01');assert.deepEqual(c,before,'unscoped observation cannot manufacture an event');
});

test('domain and summon effects execute under their real pulse, with no invented cast delta',()=>{
 for(const id of ['domain-pulses','summon-pulses']){
  const c=combatEventCases().find(x=>x.id===id).run(),events=assertEvents(c),pulse=events.roots.find(x=>x.kind==='pulse'&&x.at===2000);
  assert(pulse.cues.includes('strike'));assert.equal(pulse.actor,'field');assert.equal(pulse.ordinal,2000);assert.deepEqual(pulse.casts,[]);
  assert(c.battle.damageDealt>0);assert(events.roots.some(x=>x.kind==='action'&&x.casts.length>0));
 }
});

test('real multi-target and after-hit effects retain their originating action identity',()=>{
 const aoe=combatEventCharacter('aoe');learnCombatEventSkill(aoe,'master.skill.character.007');const b=combatEventBattle(aoe,{count:20});b.masterRuntime.charge=100;advance(aoe,T+700);
 const events=assertEvents(aoe);assert.equal(b.squad.filter(x=>x.actor.hp<x.actor.s.hp).length,4);assert.equal(b.effectRoot.count,11);assert.equal(events.roots.length,1);assert.equal(events.roots[0].casts.length,1);assert.deepEqual(events.roots[0].cues,['strike','skill','status']);
 const trigger=combatEventCharacter('trigger');learnCombatEventSkill(trigger,'master.skill.character.004');const tb=combatEventBattle(trigger);tb.p.hp=trigger.hp=Math.floor(tb.p.s.hp*.7);advance(trigger,T+1000);
 const response=assertEvents(trigger).roots.find(x=>x.casts.some(y=>y.skillId==='master.skill.character.004'));
 assert.equal(response.kind,'action');assert.equal(response.actor,'hostile:0');assert.equal(response.ordinal,2);assert.equal(response.at,900);assert.deepEqual(response.casts,[{ownerId:'character',skillId:'master.skill.character.004'}]);
});

test('enemy support healing remains in its action root while phase and reserve activation have distinct owners',()=>{
 const c=combatEventCases().find(x=>x.id==='support-reserve-boss-phase').run(),events=assertEvents(c);
 const heal=events.roots.filter(x=>x.kind==='action'&&x.actor==='hostile:1'&&x.at===975);assert.equal(heal.length,1);assert(heal[0].cues.includes('heal'));assert.equal(c.battle.squad[1].aidAt,8475);
 assert.equal(events.roots.filter(x=>x.kind==='phase'&&x.actor==='hostile:0').length,1);
 const spawn=combatEventCharacter('reserve'),b=combatEventBattle(spawn,{count:10});b.squad.at(-1).dormant=true;advance(spawn,T+12100);
 const roots=assertEvents(spawn).roots.filter(x=>x.kind==='spawn');assert.equal(roots.length,1);assert.equal(roots[0].ordinal,9);assert.equal(roots[0].at,12000);assert.deepEqual(roots[0].cues,['spawn']);assert.equal(b.squad.at(-1).dormant,false);
});

test('successful manual pills own separate roots; automatic pills share the action and rejected pills write nothing',()=>{
 const manual=combatEventCases().find(x=>x.id==='manual-item-legacy-duel').run(),pills=assertEvents(manual).roots.filter(x=>x.kind==='item');
 assert.equal(pills.length,1);assert.equal(pills[0].ordinal,1);assert.deepEqual(pills[0].cues,['item']);
 const c=combatEventCharacter('auto-pill');c.inventory.hpPill=1;const b=combatEventBattle(c);b.p.hp=c.hp=Math.floor(b.p.s.hp*.25);b.strategy.hp=30;b.strategy.retreat=0;
 advance(c,T+700);const events=assertEvents(c);assert.equal(b.pills,1);assert.equal(c.inventory.hpPill,0);assert.equal(events.roots.length,1);assert.equal(events.roots[0].kind,'action');assert(events.roots[0].cues.includes('item'));
 const before=structuredClone(c);assert.throws(()=>consume(c,'hpPill',T+700));assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});

test('legacy completed pill receipts and unobserved pill advances preserve valid saves',()=>{
 const c=combatEventCharacter('legacy-pill'),b=combatEventBattle(c);delete c.phamGioi;b.masterRules=1;delete b.masterRuntime;b.p.hp=c.hp=Math.floor(b.p.s.hp*.5);c.inventory.hpPill=1;
 assert.deepEqual(readSave(c),c);consume(c,'hpPill',T);assertEvents(c);retreat(c,T);
 assert.equal(Object.hasOwn(c.journey.lastFight,'pills'),false,'keep the legacy completed-fight fields unchanged');const journal=assertEvents(c);assert.equal(journal.sourcePills,1);assert.equal(journal.roots[0].ordinal,1);
 const invalid=structuredClone(c);invalid.journey.lastFight.combatEvents.sourcePills=0;assert.throws(()=>readSave(invalid));
 const current=combatEventCharacter('unobserved-pill'),active=combatEventBattle(current);advance(current,T+700);const previous=structuredClone(active.combatEvents);active.p.hp=current.hp=Math.floor(active.p.s.hp*.5);current.inventory.hpPill=1;
 consume(current,'hpPill',T+700);active.combatEvents=previous;assert.equal(previous.sourcePills,0);assert.equal(active.pills,1);assert.deepEqual(readSave(current),current);
 advance(current,T+1000);assert.equal(assertEvents(current).sourcePills,1);
});

test('one logical history survives arbitrary frame partitions, JSON reload and repeated timestamps',()=>{
 const bulk=combatEventCharacter('partition');learnCombatEventSkill(bulk,'master.skill.character.009');combatEventBattle(bulk,{count:10});let split=readSave(bulk);
 advance(bulk,T+5000);for(const at of [1,137,599,600,975,1000,1241,2000,3750,4999,5000]){advance(split,T+at);split=readSave(JSON.parse(JSON.stringify(split)));}
 assert.deepEqual(split,bulk);const committed=structuredClone(split);advance(split,T+5000);assert.deepEqual(split,committed);assertEvents(split);
});

test('history stays bounded and root ordinals keep increasing after eviction and an older reader resumes it',()=>{
 const c=combatEventCharacter('bounded');combatEventBattle(c,{count:20});advance(c,T+5500);const events=assertEvents(c);assert(events.serial>64);assert.equal(events.roots.length,64);assert.equal(events.roots[0].serial,events.serial-63);
 const saved=structuredClone(events),lastOrdinal=events.roots.filter(x=>x.kind==='action').at(-1).ordinal;advance(c,T+5600);
 // A reader that does not know this optional namespace preserves old metadata
 // while advancing the authoritative action/pulse counters.
 c.battle.combatEvents=saved;advance(c,T+5800);const resumed=assertEvents(c);assert(resumed.roots.filter(x=>x.kind==='action').at(-1).ordinal>lastOrdinal);assert.equal(new Set(resumed.roots.map(x=>x.id)).size,64);
});

test('a root that ends the battle is finalized in lastFight; replay of a paid fight cannot rewrite it',()=>{
 const c=combatEventCharacter('retreat-owner'),b=combatEventBattle(c);b.strategy.retreat=100;const original=structuredClone(b);advance(c,T+700);
 assert.equal(c.battle,null);assert.equal(c.journey.lastFight.result,'retreat');const events=assertEvents(c);assert.equal(events.serial,1);assert.equal(events.roots[0].ordinal,1);assert.deepEqual(events.roots[0].cues,[]);
 const paid=structuredClone(c.journey.lastFight),balances=[c.stones,c.qi,c.rng,c.wins];c.battle=original;
 battleSlice(c,nextBattleEvent(c.battle),T);assert.equal(c.battle,null);assert.deepEqual(c.journey.lastFight,paid);assert.deepEqual([c.stones,c.qi,c.rng,c.wins],balances);
 const win=combatEventCases().find(x=>x.id==='real-victory-reward').run(),last=assertEvents(win);assert.equal(last.serial,1);assert(last.roots[0].cues.includes('skill'));
 const before=structuredClone(win);retreat(win,T+3000);assert.deepEqual(win,before);
});

test('import/export preserves historical owner IDs and unknown fields; new roots use the new character ID',()=>{
 const c=combatEventCharacter('import'),b=combatEventBattle(c);advance(c,T+700);b.combatEvents.extension={keep:['root',8,3,6]};b.combatEvents.roots[0].extension={keep:true};c.futureExtension={value:42};
 const envelope={id:c.id,current:c,backup:structuredClone(c),revision:2},original=structuredClone(envelope),json=JSON.stringify(envelope),preview=previewImport(json),copy=importCopy(json);
 assert.deepEqual(preview.character,c);assert.deepEqual(envelope,original);assert.notEqual(copy.id,c.id);assert.deepEqual(copy.battle.combatEvents,c.battle.combatEvents);assert.deepEqual(readSave(copy),copy);
 advance(copy,T+1000);const roots=copy.battle.combatEvents.roots;assert.equal(roots[0].characterId,c.id);assert.equal(roots.at(-1).characterId,copy.id);assert.deepEqual(roots[0].extension,{keep:true});assert.deepEqual(copy.battle.combatEvents.extension,{keep:['root',8,3,6]});assert.deepEqual(copy.futureExtension,{value:42});assert.deepEqual(readSave(copy),copy);
});

test('future active or completed journal versions reject primary/import without falling back to an older backup',()=>{
 for(const completed of [false,true]){
  const c=combatEventCharacter('future-'+completed);combatEventBattle(c,{durable:!completed});advance(c,T+700);const backup=structuredClone(c);record(c).combatEvents.version=2;c.gameVersion='0.4.26-beta';c.inventory['future-beta-only-item']=1;
  const before=structuredClone(c),envelope={id:c.id,current:c,backup,revision:2};
  for(const read of [()=>readSave(c),()=>selectCopy(envelope),()=>previewImport(envelope),()=>importCopy(envelope)])assert.throws(read,NewerSave);
  assert.deepEqual(c,before);
 }
});

test('strict reader rejects duplicate, forged, future-timed, out-of-order or unbounded root metadata',()=>{
 const c=combatEventCases()[0].run();
 for(const corrupt of [
  e=>e.battleId+='-other',e=>e.serial++,e=>e.sourcePills=-1,e=>e.sourcePills=1001,e=>e.sourcePills=1,e=>e.roots[0].id+='-forged',e=>e.roots[0].at=90000,e=>e.roots[0].serial++,
  e=>e.roots[0].kind='counter-inference',e=>e.roots[0].cues.push('invented'),e=>e.roots[0].casts.push({...e.roots[0].casts[0]}),
  e=>e.roots[0].casts[0].skillId='missing-skill',e=>e.roots[0].actor='hostile:99',e=>e.roots.push(structuredClone(e.roots[0])),
  e=>e.roots.reverse(),e=>e.roots[0].characterId='other-with-unchanged-id',e=>{e.roots[1].ordinal=e.roots[0].ordinal;e.roots[1].id=JSON.stringify([c.id,e.battleId,'action',e.roots[1].ordinal]);}
 ]){const bad=structuredClone(c);corrupt(bad.battle.combatEvents);assert.equal(validCombatEvents(bad.battle.combatEvents,bad.battle),false);assert.throws(()=>readSave(bad));}
 assert.deepEqual(readSave(c),c);
});

test('preview simulations and pre-contract battles keep their original gameplay without an event journal',()=>{
 for(const kind of ['simulation','legacy']){
  const c=combatEventCharacter(kind),b=combatEventBattle(c);if(kind==='simulation')b.simulation=true;else {delete b.turnRules;delete b.receipt;}
  advance(c,T+1000);assert.equal(b.combatEvents,undefined);assert.equal(b.actionCount,2);assert.equal(c.battle,b);
 }
});

test('failed slot commit exposes no event and retry commits gameplay plus roots once through settlement',async()=>{
 let c=combatEventCharacter('transaction');combatEventBattle(c);const before=structuredClone(c);
 const reject=async(id,change)=>{const draft=readSave(c);change(draft);assert(draft.battle.combatEvents?.serial>0);throw Error('Synthetic transaction abort');};
 await assert.rejects(()=>settleSlot(reject,c.id,T+1000,false),/transaction abort/);assert.deepEqual(c,before);
 let commits=0;const edit=async(id,change)=>{const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value,revision:++commits};};
 await settleSlot(edit,c.id,T+1000,false);const committed=structuredClone(c);assertEvents(c);await settleSlot(edit,c.id,T+1000,false);assert.equal(commits,2);assert.deepEqual(c,committed);
});
