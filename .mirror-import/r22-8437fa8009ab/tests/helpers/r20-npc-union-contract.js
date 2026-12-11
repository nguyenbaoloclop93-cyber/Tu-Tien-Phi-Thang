import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {VILLAGE_NPC_DIALOGUE} from '../../dist/game/site-master/village-npc-dialogue.js';
import {VILLAGE_COMMUNITY_NPC_DIALOGUE} from '../../dist/game/site-master/village-community-npc-dialogue.js';
import {FOREST_NPC_DIALOGUE} from '../../dist/game/site-master/forest-npc-dialogue.js';
import {MOUNTAIN_NPC_DIALOGUE} from '../../dist/game/site-master/mountain-npc-dialogue.js';
import {VALLEY_NPC_DIALOGUE} from '../../dist/game/site-master/valley-npc-dialogue.js';
import {EMBER_NPC_DIALOGUE} from '../../dist/game/site-master/ember-npc-dialogue.js';
import {GLACIER_NPC_DIALOGUE} from '../../dist/game/site-master/glacier-npc-dialogue.js';
import {SHADOW_NPC_DIALOGUE} from '../../dist/game/site-master/shadow-npc-dialogue.js';
import {SEA_NPC_DIALOGUE} from '../../dist/game/site-master/sea-npc-dialogue.js';
import {BATTLEFIELD_NPC_DIALOGUE} from '../../dist/game/site-master/battlefield-npc-dialogue.js';
import {ABYSS_NPC_DIALOGUE} from '../../dist/game/site-master/abyss-npc-dialogue.js';
import {ALTAR_NPC_DIALOGUE} from '../../dist/game/site-master/altar-npc-dialogue.js';

export const r20NpcUnionDigest=value=>createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');
const read=(path,pin)=>{const bytes=fs.readFileSync(new URL('../fixtures/'+path,import.meta.url));assert.equal(r20NpcUnionDigest(bytes),pin,'Immutable NPC union fixture: '+path);return bytes;};
const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;};
const manifest=JSON.parse(read('r20-npc-union-baseline.json','c08c9cca8247ac3df343f90afd5dea7a8fbe55911c9b171b5e74e1f5a1c21436'));
const bytes=gunzipSync(read('r20-npc-union-before.json.gz','15b674f6970da015aea600ae175255cb94ea868b6451621334818d6cb0e06c46'));
assert.equal(r20NpcUnionDigest(bytes),'a3d5bbf2de83342eb56cb44a5ba7ce52bc8408548f632ad8f91a886436b27d47');
const before=freeze(JSON.parse(bytes));
const approved=freeze(JSON.parse(read('r20-npc-union-approved.json','9ce34d5db00e47d610a2a3894819113cb33da9100b35028e6771b6559c07b319')));
// Read the pinned historical data directly; importing its contract would form
// R19 -> R20 -> R19 and could accept a partly projected catalog by accident.
const original=freeze(JSON.parse(read('site-village-npc-dialogue-baseline.json','d86bd4e80695d28948484739d36e190d85df8ab1a2e4b07fe2dabb69f6ef28ec')));
const runtimeGroups=freeze({
 'village-community':VILLAGE_COMMUNITY_NPC_DIALOGUE,
 central:{...FOREST_NPC_DIALOGUE,...MOUNTAIN_NPC_DIALOGUE,...VALLEY_NPC_DIALOGUE,...EMBER_NPC_DIALOGUE},
 'north-sea':{...GLACIER_NPC_DIALOGUE,...SHADOW_NPC_DIALOGUE,...SEA_NPC_DIALOGUE},
 'late-realms':{...BATTLEFIELD_NPC_DIALOGUE,...ABYSS_NPC_DIALOGUE,...ALTAR_NPC_DIALOGUE}
});
export const R20_NPC_GROUP_KEYS=Object.freeze(Object.keys(runtimeGroups));
const allDialogue=freeze(Object.assign({},...Object.values(runtimeGroups))),r19Ids=new Set(original.scopeIds);
const originalById=new Map(original.npcs.map(n=>[n.id,n]));
const expected=freeze(before.npcs.map(n=>Object.hasOwn(allDialogue,n.id)?{...n,dialogue:allDialogue[n.id]}:n));
const questsNow=()=>[...STORY_QUESTS,...CAMPAIGN_QUESTS];
const questDigest=r20NpcUnionDigest(before.quests);
function assertPlainCatalog(value){
 if(value&&typeof value==='object'){
  assert.strictEqual(Object.getPrototypeOf(value),Array.isArray(value)?Array.prototype:Object.prototype,'Catalog trees must retain their plain object/array prototypes');
  for(const child of Object.values(value))assertPlainCatalog(child);
 }
}

assert.equal(manifest.source,'3e2439111e1a1b553eff0924642a6793af61d1c9');assert.equal(before.source,manifest.source);assert.equal(approved.sourceBase,manifest.source);
assert.equal(before.npcs.length,200);assert.equal(before.quests.length,550);assert.equal(approved.reviewedNPCs,194);assert.equal(approved.reviewedStrings,388);
assert.deepEqual(approved.components.map(g=>g.key),R20_NPC_GROUP_KEYS);assert.equal(Object.keys(allDialogue).length,194);
assert.equal(r20NpcUnionDigest(allDialogue),approved.allDialogueSHA256);
assert.equal(r20NpcUnionDigest(VILLAGE_NPC_DIALOGUE),'f773f3bb82b8f3774c1901e6b38e347f05c8c91bd4a52dfc320001a0b88ecb6f');
assert.deepEqual(before.npcs,original.npcs.map(n=>r19Ids.has(n.id)?{...n,dialogue:VILLAGE_NPC_DIALOGUE[n.id]}:n),'R19 is exactly the original four reviewed dialogue arrays');
assert.equal(r20NpcUnionDigest(before.quests),original.all550QuestRecordsSha256);
const reviewedIds=[];
for(const group of approved.components){
 assert.deepEqual(runtimeGroups[group.key],group.dialogue,'Exact reviewed component payload: '+group.key);
 assert.deepEqual(Object.keys(group.dialogue),group.ids);assert.equal(r20NpcUnionDigest(group.dialogue),group.payloadSHA256);
 for(const id of group.ids){assert(originalById.has(id));assert(!r19Ids.has(id));assert(!reviewedIds.includes(id));reviewedIds.push(id);}
 for(const module of group.modules)assert.equal(r20NpcUnionDigest(fs.readFileSync(new URL('../../'+module.path,import.meta.url))),module.sha256,'Byte-exact reviewed runtime module: '+module.path);
}
assert.equal(r20NpcUnionDigest(fs.readFileSync(new URL('../../dist/game/site-master/village-npc-dialogue.js',import.meta.url))),approved.originalR19DialogueSHA256);
assert.deepEqual(before.npcs.filter(n=>!Object.hasOwn(allDialogue,n.id)).map(n=>n.id),approved.retainedIds);assert.equal(approved.retainedIds.length,6);

export const r20NpcUnionBefore=()=>structuredClone(before);
export const r20NpcUnionApproved=()=>structuredClone(approved);
export function r20NpcGroupIds(group){assert(typeof group==='string'&&Object.hasOwn(runtimeGroups,group),'Unknown approved R20 NPC component');return Object.keys(runtimeGroups[group]);}

// Every entry point below accepts only the complete CURRENT union. It never
// infers a caller's source phase from an old dialogue or skips a sibling region.
export function assertR20NpcUnion(npcs=NPCS,quests=questsNow(),areas=AREAS,enemies=ENEMIES,trials=WORLD_TRIALS){
 for(const value of [npcs,quests,areas,enemies,trials])assertPlainCatalog(value);
 assert(Array.isArray(npcs));assert.equal(npcs.length,200);assert.equal(new Set(npcs.map(n=>n.id)).size,200);
 assert.deepEqual(npcs.map(n=>n.id),before.npcs.map(n=>n.id),'Complete ordered200 NPC identities');
 assert.deepEqual(npcs.map(({dialogue,...n})=>n),before.npcs.map(({dialogue,...n})=>n),'All200NPC metadata, including unknown fields, must remain exact');
 for(let i=0;i<200;i++){
  const id=npcs[i].id,message=r19Ids.has(id)?'Only two exact dialogue lines may change: '+id:Object.hasOwn(allDialogue,id)?'Exact reviewed R20 dialogue: '+id:'All196otherNPC including dialogue: '+id;
  assert.deepEqual(npcs[i],expected[i],message);
 }
 assert.deepEqual(npcs,expected,'Complete ordered200 NPC records including array properties');
 const questMessage='All550 full quest records including text and mechanics (All550quest)';
 assert.equal(quests.length,550);assert.equal(r20NpcUnionDigest(quests),questDigest,questMessage);assert.deepEqual(quests,before.quests,questMessage);
 assert.deepEqual(areas,before.areas,'All55 full area records');assert.deepEqual(enemies,before.enemies,'All300 full enemy records');assert.deepEqual(trials,before.trials,'All110 full trial records');assert.deepEqual(CAMPAIGN_COUNTS,before.counts);
 return {ids:[...reviewedIds],changedDialogueStrings:388,retainedIds:[...approved.retainedIds]};
}

export function r20NpcViewForR19(npcs=NPCS,quests=questsNow()){
 assertR20NpcUnion(npcs,quests);const out=structuredClone(npcs),oldById=new Map(before.npcs.map(n=>[n.id,n]));
 for(const n of out)if(Object.hasOwn(allDialogue,n.id))n.dialogue=structuredClone(oldById.get(n.id).dialogue);
 assert.deepEqual(out,before.npcs,'After only388 verified dialogue leaves, retain exactly the R19 four-NPC layer');return out;
}

export function r20NpcViewForComponent(group,npcs=NPCS,quests=questsNow(),areas=AREAS,enemies=ENEMIES,trials=WORLD_TRIALS){
 const ids=new Set(r20NpcGroupIds(group));assertR20NpcUnion(npcs,quests,areas,enemies,trials);const out=structuredClone(npcs);
 // This component was authored on f1fc, before R19. Restore all verified
 // siblings AND the R19 four, while retaining this exact component's payload.
 for(const n of out)if(!ids.has(n.id))n.dialogue=structuredClone(originalById.get(n.id).dialogue);
 const expectedComponent=original.npcs.map(n=>ids.has(n.id)?{...n,dialogue:runtimeGroups[group][n.id]}:n);
 assert.deepEqual(out,expectedComponent,'Complete original catalog plus only the requested reviewed component');return out;
}
