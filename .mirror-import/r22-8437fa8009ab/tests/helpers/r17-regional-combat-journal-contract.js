import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readSave} from '../../dist/game/storage.js';
import {validCombatEvents} from '../../dist/game/combat-events.js';

const baselines=new Map(['mountain','valley','ember'].map(region=>{
 const baseline=JSON.parse(fs.readFileSync(new URL('../fixtures/r17-'+region+'-side-combat-journal.json',import.meta.url),'utf8'));
 const oldBytes=fs.readFileSync(new URL('../fixtures/site-'+region+'-side-canonical-before.json',import.meta.url));
 assert.equal(createHash('sha256').update(oldBytes).digest('hex'),baseline.baseline_file_sha256,'immutable pre-producer whole-state oracle: '+region);
 return [region,baseline];
}));

// Three fixed synthetic scenarios, each independently measured against its
// immutable before-state. This never strips an arbitrary combat journal.
export function beforeR17RegionalCombatJournal(c,region){
 const b=baselines.get(region);assert(b,'unknown fixed regional fixture');
 assert.deepEqual(readSave(c),c);assert.equal(c.id,b.fixture_owner);assert.equal(c.battle,null);
 const record=c.journey.lastFight,journal=record?.combatEvents;
 assert(journal,'expected actual new completed-fight journal');assert(validCombatEvents(journal,record));
 assert.equal(journal.battleId,record.receipt);assert(journal.roots.every(row=>row.characterId===c.id));
 assert.deepEqual(journal,b.expectedJournal,'only exact independently measured journal: '+region);
 const out=structuredClone(c);delete out.journey.lastFight.combatEvents;return out;
}
