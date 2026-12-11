import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readSave} from '../../dist/game/storage.js';
import {validCombatEvents} from '../../dist/game/combat-events.js';

const baseline=JSON.parse(fs.readFileSync(new URL('../fixtures/r16-village-side-combat-journal.json',import.meta.url),'utf8'));
const oldBytes=fs.readFileSync(new URL('../fixtures/site-village-side-canonical-before.json',import.meta.url));
assert.equal(createHash('sha256').update(oldBytes).digest('hex'),baseline.baseline_file_sha256,'the pre-producer whole-state oracle remains immutable');

// This is a fixed synthetic scenario, not a generic journal eraser. The full
// old/new state comparison independently found only30 claim log names and
// this one optional four-root completed-fight journal; see the delta evidence.
export function beforeVillageCombatJournal(c){
 assert.deepEqual(readSave(c),c);assert.equal(c.id,baseline.fixture_owner);assert.equal(c.battle,null);
 const record=c.journey.lastFight,journal=record?.combatEvents;
 assert(journal,'expected actual new canonical journal');assert(validCombatEvents(journal,record));
 assert.equal(journal.battleId,record.receipt);assert(journal.roots.every(row=>row.characterId===c.id));
 assert.deepEqual(journal,baseline.expectedJournal,'only the exact independently measured journal is projected');
 const out=structuredClone(c);delete out.journey.lastFight.combatEvents;return out;
}
