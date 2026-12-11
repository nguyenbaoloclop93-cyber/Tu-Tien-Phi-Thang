import {r20NpcViewForComponent} from './r20-npc-union-contract.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {GLACIER_NPC_DIALOGUE} from '../../dist/game/site-master/glacier-npc-dialogue.js';
import {SHADOW_NPC_DIALOGUE} from '../../dist/game/site-master/shadow-npc-dialogue.js';
import {SEA_NPC_DIALOGUE} from '../../dist/game/site-master/sea-npc-dialogue.js';

export const NORTH_SEA_BASE_SHA='f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1';
export const NORTH_SEA_DIALOGUE_SHA256='2bdf3daa4118c7cbc89987fe26c19240de3fd3ddb129c73044196ae1c7895411';
export const northSeaDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const unpack=(name,expected)=>{const raw=gunzipSync(readFileSync(new URL('../fixtures/'+name+'.json.gz',import.meta.url)));assert.equal(createHash('sha256').update(raw).digest('hex'),expected);return JSON.parse(raw);};
const baseline=unpack('r20-north-sea-npc-baseline','89df6daded909b9bd4e36cebebd7923e1b92e8b5a1dae1b2b177338824a08290');
let canonical;
export const northSeaBaseline=()=>structuredClone(baseline);
export function northSeaCanonicalBefore(){canonical??=unpack('r20-north-sea-npc-canonical-before','84da552ce9af182b73b2c597bd378a46e5461a512a564988dc35177f8a33526d');return structuredClone(canonical);}
export const northSeaDialogue=Object.freeze({...GLACIER_NPC_DIALOGUE,...SHADOW_NPC_DIALOGUE,...SEA_NPC_DIALOGUE});
const byId=Object.fromEntries(baseline.npcs.map(n=>[n.id,n]));
const meta=n=>{const copy=structuredClone(n);delete copy.dialogue;return copy;};

// A narrow historical projection: validate the complete reviewed delta first,
// then restore ONLY the 54 old dialogue fields. Other records are not normalized.
// Combined batches can apply their independent, similarly guarded projections
// before asserting a historical full-catalog baseline.
export function beforeNorthSeaNpcDialogue(npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS],areas=AREAS,enemies=ENEMIES,trials=WORLD_TRIALS){
 npcs=r20NpcViewForComponent('north-sea',npcs,quests,areas,enemies,trials);
 assert.equal(northSeaDigest(northSeaDialogue),NORTH_SEA_DIALOGUE_SHA256,'reviewed 108-line payload');
 const found=npcs.filter(n=>Object.hasOwn(northSeaDialogue,n.id));
 assert.equal(found.length,54,'exactly 54 target identities');assert.equal(new Set(found.map(n=>n.id)).size,54);
 for(const n of found){assert.deepEqual(meta(n),meta(byId[n.id]),'target metadata '+n.id);assert.deepEqual(n.dialogue,northSeaDialogue[n.id],'reviewed dialogue '+n.id);}
 return npcs.map(n=>Object.hasOwn(northSeaDialogue,n.id)?{...structuredClone(n),dialogue:structuredClone(byId[n.id].dialogue)}:structuredClone(n));
}
export function assertNorthSeaNpcPreservation(npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS],areas=AREAS,enemies=ENEMIES,trials=WORLD_TRIALS){
 assert.equal(baseline.sourceSHA,NORTH_SEA_BASE_SHA);
 assert.deepEqual(beforeNorthSeaNpcDialogue(npcs,quests,areas,enemies,trials),baseline.npcs,'all 200 records after verified dialogue-only projection');
 assert.deepEqual(quests,baseline.quests,'all 550 quest text and mechanics');
 assert.deepEqual(areas,baseline.areas,'all 55 areas');assert.deepEqual(enemies,baseline.enemies,'all 300 enemies');assert.deepEqual(trials,baseline.trials,'all 110 trials');
}
