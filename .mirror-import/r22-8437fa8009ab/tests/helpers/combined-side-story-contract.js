import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {VILLAGE_SIDE_QUEST_TEXT} from '../../dist/game/site-master/village-side-story-copy.js';
import {FOREST_SIDE_QUEST_TEXT} from '../../dist/game/site-master/forest-side-story-copy.js';
import {beforeR17RegionalText} from './r17-regional-side-contract.js';

export const combinedSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/r16-combined-side-baseline.json',import.meta.url),'utf8'));
const village=JSON.parse(fs.readFileSync(new URL('../fixtures/site-village-side-baseline.json',import.meta.url),'utf8'));
const forest=JSON.parse(fs.readFileSync(new URL('../fixtures/site-forest-side-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const combinedSideDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const text={...VILLAGE_SIDE_QUEST_TEXT,...FOREST_SIDE_QUEST_TEXT};
const old=new Map([...village.before,...forest.selectedBefore].map(q=>[q.id,q]));
const expected=new Map([...old].map(([id,q])=>[id,{...q,...text[id]}]));

export function assertCombinedSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS,trials=WORLD_TRIALS){
 all=beforeR17RegionalText(all);
 const b=combinedSideBaseline;
 assert.equal(b.source_sha,'79fd8d2fac41928ad40dfb16e0d96020e7af1234');
 assert.equal(old.size,60);assert.deepEqual(Object.keys(text),b.scope_ids);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(all.length,550);
 assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 assert.equal(combinedSideDigest(text),b.expected_presentation_sha256,'exact independently reviewed60 text payload');
 assert.equal(combinedSideDigest(all.map(({nameVi,desc,...q})=>q)),b.all550_mechanics_sha256,'all550 mechanics before any projection');
 assert.equal(combinedSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.all220_main_sha256,'all220 main prose before any projection');
 assert.equal(combinedSideDigest(all.filter(q=>!old.has(q.id))),b.outside490_full_sha256,'outside490 full rows before any projection');
 assert.equal(combinedSideDigest(beforeVillageNpcDialogue(npcs)),b.npc200_sha256);assert.equal(combinedSideDigest(trials),b.trials110_sha256);
 for(const q of all.filter(q=>old.has(q.id))){assert.deepEqual(q,expected.get(q.id),'only exact approved side text: '+q.id);assert.deepEqual(Object.keys(text[q.id]).sort(),['desc','nameVi']);}
 assert.equal(combinedSideDigest(all),b.expected_all550_after_sha256);
 const restored=all.map(q=>old.get(q.id)||q);
 assert.equal(combinedSideDigest(restored),b.all550_before_sha256,'complete original550 rows after exactly60 verified text projections');
 assert.equal(combinedSideDigest(restored.filter(q=>q.kind==='side')),b.all330_side_before_sha256);
 return {scope_ids:[...old.keys()],all,restored};
}

// Historical helpers keep their original assertions and golden bytes. The
// current entire60-row delta must pass first, and modified supplied scoped
// rows are rejected before mapping. Unrelated supplied rows remain untouched.
export function beforeCombinedSideText(rows,keepRealm=null){
 assertCombinedSidePreservation();
 return beforeR17RegionalText(rows,keepRealm).map(q=>{
  if(!old.has(q.id)||q.realm===keepRealm)return q;
  assert.deepEqual(q,expected.get(q.id),'projection requires exact verified side record '+q.id);
  return old.get(q.id);
 });
}
