import {r20NpcViewForR19} from './r20-npc-union-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {VILLAGE_NPC_DIALOGUE} from '../../dist/game/site-master/village-npc-dialogue.js';
export const villageNpcDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const baselineText=fs.readFileSync(new URL('../fixtures/site-village-npc-dialogue-baseline.json',import.meta.url),'utf8');
assert.equal(villageNpcDigest(baselineText),'d86bd4e80695d28948484739d36e190d85df8ab1a2e4b07fe2dabb69f6ef28ec','Immutable independent pre-dialogue NPC catalog fixture');
export const villageNpcBaseline=JSON.parse(baselineText);
const b=villageNpcBaseline,ids=new Set(b.scopeIds),oldById=new Map(b.npcs.map(n=>[n.id,n]));
export function assertVillageNpcDialoguePreservation(npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS]){
 npcs=r20NpcViewForR19(npcs,quests);
 assert.equal(b.sourceSha,'1ac28e46f4c8b240be152f6d707aeabfe72e4a6f');assert.equal(npcs.length,200);assert.equal(new Set(npcs.map(n=>n.id)).size,200);
 assert.deepEqual(Object.keys(VILLAGE_NPC_DIALOGUE),b.scopeIds);assert.equal(villageNpcDigest(VILLAGE_NPC_DIALOGUE),'f773f3bb82b8f3774c1901e6b38e347f05c8c91bd4a52dfc320001a0b88ecb6f','Exact reviewed8strings');
 assert.equal(villageNpcDigest(npcs.map(({dialogue,...n})=>n)),b.npcMechanics200Sha256,'All200NPC metadata/ID/role/area/gate/effect/cost/asset fields');
 assert.equal(villageNpcDigest(npcs.filter(n=>!ids.has(n.id))),b.outside196Sha256,'All196otherNPC including dialogue');
 for(const id of ids){const expected={...oldById.get(id),dialogue:VILLAGE_NPC_DIALOGUE[id]};assert.deepEqual(npcs.find(n=>n.id===id),expected,'Only two exact dialogue lines may change: '+id);}
 assert.equal(quests.length,550);assert.equal(villageNpcDigest(quests),b.all550QuestRecordsSha256,'All550quest records including main/side text');
 assert.equal(villageNpcDigest(WORLD_TRIALS),b.trials110Sha256);assert.equal(villageNpcDigest(AREAS),b.areas55Sha256);assert.equal(villageNpcDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 return {ids:[...ids],before:b.npcs.filter(n=>ids.has(n.id))};
}
// Parent may compose this verified exact4-dialogue projection with historical
// catalog contracts. No NPC field, quest or unknown sibling change is ignored.
export function beforeVillageNpcDialogue(npcs=NPCS){
 assertVillageNpcDialoguePreservation(npcs);
 const before=r20NpcViewForR19(npcs);
 for(const npc of before)if(ids.has(npc.id))npc.dialogue=structuredClone(oldById.get(npc.id).dialogue);
 assert.deepEqual(before,b.npcs,'Entire historical200NPC catalog after exactly eight reviewed dialogue strings');
 return before;
}
