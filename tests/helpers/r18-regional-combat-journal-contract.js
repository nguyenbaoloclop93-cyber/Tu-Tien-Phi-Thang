import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readSave} from '../../dist/game/storage.js';
import {validCombatEvents} from '../../dist/game/combat-events.js';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const captureSource='1ac28e46f4c8b240be152f6d707aeabfe72e4a6f';
const pinned={
 glacier:{old:'1b8e538df4272e4a05fc40077e813e3a46d68b66cac4a55e074bdcb181e82091',journalFile:'65efb5378492f6356e6b85944f9c659c100096d29e1de741b00cbce7f0146455'},
 shadow:{old:'76c6c8670cfe34203e973f019c97524b1f46ca0ce4213c3a800f6e569825e5b2',journalFile:'82df7c9c788c2df7854a203702abcebacd271eed943344763da87e903987f38b'},
 sea:{old:'835ed70fc09709a552bfb0d43007913b26d64e75a3179d3803269823558cb3a0',journalFile:'189eb5de1367f4b24a2c169f94f28ba2ce406baa4b71e29f598d9b12f102710c'},
 battlefield:{old:'0434cc8ba498a765af4964bb740ceab51de3526f36784cc4ced3a28054508ade',journalFile:'0aacf72e486a5a80ab6aa2c3890ee8c89309cad437c8f4ce3189492140c504ac'}
};
const baselines=new Map(Object.entries(pinned).map(([region,pin])=>{
 const bytes=fs.readFileSync(new URL('../fixtures/r18-'+region+'-side-combat-journal.json',import.meta.url));
 assert.equal(hash(bytes),pin.journalFile,'independently captured journal fixture bytes: '+region);
 const b=JSON.parse(bytes),oldBytes=fs.readFileSync(new URL('../fixtures/site-'+region+'-side-canonical-before.json',import.meta.url));
 assert.equal(hash(oldBytes),pin.old,'immutable pre-producer whole-state oracle: '+region);
 assert.equal(b.baseline_file_sha256,pin.old);assert.equal(b.baseline_source_sha,'11658275e6bf77bb47cc396e8d846f2e42dd8178');assert.equal(b.capture_source_sha,captureSource);
 assert.equal(hash(JSON.stringify(b.expectedJournal)),b.journal_sha256,'captured journal digest: '+region);
 const old=JSON.parse(oldBytes).c;assert.equal(old.battle,null);assert.equal(Object.hasOwn(old.journey.lastFight,'combatEvents'),false);
 assert.equal(b.fixture_owner,old.id);assert.equal(b.completed_receipt,old.journey.lastFight.receipt);
 assert(validCombatEvents(b.expectedJournal,old.journey.lastFight));assert(b.expectedJournal.roots.every(row=>row.characterId===old.id));
 return [region,b];
}));

// Exactly four synthetic scenarios measured against immutable116 whole states.
// Their only additions were30 approved claim titles and this completed journal.
// This helper never strips arbitrary journals, other owners or other fights.
export function beforeR18RegionalCombatJournal(c,region){
 const b=baselines.get(region);assert(b,'unknown fixed R18 regional fixture');
 assert.deepEqual(readSave(c),c);assert.equal(c.id,b.fixture_owner,'captured fixture owner');assert.equal(c.battle,null,'only the completed fixture battle');
 const record=c.journey.lastFight,journal=record?.combatEvents;
 assert(journal,'expected actual new completed-fight journal');assert.equal(record.receipt,b.completed_receipt,'captured completed receipt');
 assert(validCombatEvents(journal,record),'valid completed journal');assert.equal(journal.battleId,record.receipt);
 assert(journal.roots.every(row=>row.characterId===c.id),'journal roots belong to this fixture owner');
 assert.deepEqual(journal,b.expectedJournal,'only exact independently measured R18 journal: '+region);
 const out=structuredClone(c);delete out.journey.lastFight.combatEvents;return out;
}
