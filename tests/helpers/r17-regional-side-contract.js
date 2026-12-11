import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {MOUNTAIN_SIDE_QUEST_TEXT} from '../../dist/game/site-master/mountain-side-story-copy.js';
import {VALLEY_SIDE_QUEST_TEXT} from '../../dist/game/site-master/valley-side-story-copy.js';
import {EMBER_SIDE_QUEST_TEXT} from '../../dist/game/site-master/ember-side-story-copy.js';
import {beforeR18RegionalText} from './r18-regional-side-contract.js';

export const r17RegionalBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/r17-regional-side-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const r17RegionalDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const text={...MOUNTAIN_SIDE_QUEST_TEXT,...VALLEY_SIDE_QUEST_TEXT,...EMBER_SIDE_QUEST_TEXT};
const old=new Map(['mountain','valley','ember'].flatMap(region=>JSON.parse(fs.readFileSync(new URL('../fixtures/site-'+region+'-side-baseline.json',import.meta.url),'utf8')).before).map(q=>[q.id,q]));
const expected=new Map([...old].map(([id,q])=>[id,{...q,...text[id]}]));

export function assertR17RegionalPreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS,trials=WORLD_TRIALS,areas=AREAS,enemies=ENEMIES){
 all=beforeR18RegionalText(all);
 const b=r17RegionalBaseline;
 assert.equal(b.source_sha,'b9e9f590aebb08f9fe7b8e308f04959ce9ce21a3');
 assert.equal(old.size,90);assert.deepEqual(Object.keys(text),b.scope_ids);assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);
 assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 assert.equal(r17RegionalDigest(text),b.expected_presentation_sha256,'exact independently reviewed90 regional texts');
 assert.equal(r17RegionalDigest(all.map(({nameVi,desc,...q})=>q)),b.all550_mechanics_sha256,'all550 mechanics before historical projection');
 assert.equal(r17RegionalDigest(all.filter(q=>!q.kind||q.kind==='main')),b.all220_main_sha256,'all220 main rows');
 assert.equal(r17RegionalDigest(all.filter(q=>!old.has(q.id))),b.outside460_full_sha256,'outside460 including prior60 authored side rows');
 assert.equal(r17RegionalDigest(beforeVillageNpcDialogue(npcs)),b.npc200_sha256);assert.equal(r17RegionalDigest(trials),b.trials110_sha256);
 assert.equal(r17RegionalDigest(areas),b.areas55_sha256);assert.equal(r17RegionalDigest(enemies),b.enemies300_sha256);
 for(const q of all.filter(q=>old.has(q.id))){assert.deepEqual(q,expected.get(q.id),'only exact approved regional text: '+q.id);assert.deepEqual(Object.keys(text[q.id]).sort(),['desc','nameVi']);}
 assert.equal(r17RegionalDigest(all),b.expected_all550_after_sha256);
 const restored=all.map(q=>old.get(q.id)||q);
 assert.equal(r17RegionalDigest(restored),b.all550_before_sha256,'entire frozen R16 catalog after exactly90 reviewed text projections');
 assert.equal(r17RegionalDigest(restored.filter(q=>q.kind==='side')),b.all330_side_before_sha256);
 return {scope_ids:[...old.keys()],all,restored};
}

// Always prove the entire current delta first. Each supplied scoped row must
// also be exact, even when its region is retained for a component assertion.
export function beforeR17RegionalText(rows,keepRealm=null){
 assertR17RegionalPreservation();
 return beforeR18RegionalText(rows,keepRealm).map(q=>{
  if(!old.has(q.id))return q;
  assert.deepEqual(q,expected.get(q.id),'projection requires exact reviewed R17 row: '+q.id);
  return q.realm===keepRealm?q:old.get(q.id);
 });
}
