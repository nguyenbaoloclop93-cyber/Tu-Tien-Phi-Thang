import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {GLACIER_SIDE_QUEST_TEXT} from '../../dist/game/site-master/glacier-side-story-copy.js';
import {SHADOW_SIDE_QUEST_TEXT} from '../../dist/game/site-master/shadow-side-story-copy.js';
import {SEA_SIDE_QUEST_TEXT} from '../../dist/game/site-master/sea-side-story-copy.js';
import {BATTLEFIELD_SIDE_QUEST_TEXT} from '../../dist/game/site-master/battlefield-side-story-copy.js';
import {ABYSS_SIDE_QUEST_TEXT} from '../../dist/game/site-master/abyss-side-story-copy.js';
import {ALTAR_SIDE_QUEST_TEXT} from '../../dist/game/site-master/altar-side-story-copy.js';

export const r18RegionalBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/r18-regional-side-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const r18RegionalDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const text={...GLACIER_SIDE_QUEST_TEXT,...SHADOW_SIDE_QUEST_TEXT,...SEA_SIDE_QUEST_TEXT,...BATTLEFIELD_SIDE_QUEST_TEXT,...ABYSS_SIDE_QUEST_TEXT,...ALTAR_SIDE_QUEST_TEXT};
const old=new Map(r18RegionalBaseline.before.map(q=>[q.id,q]));
const expected=new Map([...old].map(([id,q])=>[id,{...q,...text[id]}]));

export function assertR18RegionalPreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS,trials=WORLD_TRIALS,areas=AREAS,enemies=ENEMIES){
 const b=r18RegionalBaseline;
 assert.equal(b.source_sha,'b9619a908037b8582b1ad622008315c7bd970851');
 assert.equal(old.size,180);assert.deepEqual(Object.keys(text),b.scope_ids);assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);
 assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 assert.equal(r18RegionalDigest(text),b.expected_presentation_sha256,'exact independently reviewed180 regional texts');
 assert.equal(r18RegionalDigest(all.map(({nameVi,desc,...q})=>q)),b.all550_mechanics_sha256,'all550 mechanics before historical projection');
 assert.equal(r18RegionalDigest(all.filter(q=>!q.kind||q.kind==='main')),b.all220_main_sha256,'all220 main rows');
 assert.equal(r18RegionalDigest(all.filter(q=>!old.has(q.id))),b.outside370_full_sha256,'outside370 including prior150 authored side rows');
 assert.equal(r18RegionalDigest(all.filter(q=>q.kind==='side'&&q.realm<5)),b.prior150_authored_side_sha256,'prior150 authored side rows');
 assert.equal(r18RegionalDigest(beforeVillageNpcDialogue(npcs)),b.npc200_sha256);assert.equal(r18RegionalDigest(trials),b.trials110_sha256);
 assert.equal(r18RegionalDigest(areas),b.areas55_sha256);assert.equal(r18RegionalDigest(enemies),b.enemies300_sha256);
 for(const q of all.filter(q=>old.has(q.id))){assert.deepEqual(q,expected.get(q.id),'only exact approved R18 regional text: '+q.id);assert.deepEqual(Object.keys(text[q.id]).sort(),['desc','nameVi']);}
 assert.equal(r18RegionalDigest(all),b.expected_all550_after_sha256);
 const restored=all.map(q=>old.get(q.id)||q);
 assert.equal(r18RegionalDigest(restored),b.all550_before_sha256,'entire frozen R17 catalog after exactly180 reviewed text projections');
 assert.equal(r18RegionalDigest(restored.filter(q=>q.kind==='side')),b.all330_side_before_sha256);
 return {scope_ids:[...old.keys()],all,restored};
}

// First prove the entire current delta. Supplied scoped rows must also be
// exact, including a region explicitly retained for a component assertion.
export function beforeR18RegionalText(rows,keepRealm=null){
 assertR18RegionalPreservation();
 return rows.map(q=>{
  if(!old.has(q.id))return q;
  assert.deepEqual(q,expected.get(q.id),'projection requires exact reviewed R18 row: '+q.id);
  return q.realm===keepRealm?q:old.get(q.id);
 });
}
