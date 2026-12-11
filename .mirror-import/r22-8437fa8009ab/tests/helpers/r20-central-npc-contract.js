import {r20NpcViewForComponent} from './r20-npc-union-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {FOREST_NPC_DIALOGUE,withForestNpcDialogue} from '../../dist/game/site-master/forest-npc-dialogue.js';
import {MOUNTAIN_NPC_DIALOGUE,withMountainNpcDialogue} from '../../dist/game/site-master/mountain-npc-dialogue.js';
import {VALLEY_NPC_DIALOGUE,withValleyNpcDialogue} from '../../dist/game/site-master/valley-npc-dialogue.js';
import {EMBER_NPC_DIALOGUE,withEmberNpcDialogue} from '../../dist/game/site-master/ember-npc-dialogue.js';

export const centralDigest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const manifestBytes=fs.readFileSync(new URL('../fixtures/r20-central-npc-baseline.json',import.meta.url));
assert.equal(centralDigest(manifestBytes),'2def7e10f20921f6410beecdda60a9a942a173cc25cf1fd85df1999bd4cf41f4');
export const centralBaseline=JSON.parse(manifestBytes);
const gzip=fs.readFileSync(new URL('../fixtures/r20-central-npc-before.json.gz',import.meta.url));
assert.equal(centralDigest(gzip),'be8933949f8cb4f13eb49424a96ce4d0ff690989450f998be7e07027b980a822');
const payload=gunzipSync(gzip);assert.equal(centralDigest(payload),'fc9f8d850666f41d93a1041a14ef26705d6b2556eacb7097eb387bef1ee6dd41');
export const centralBefore=JSON.parse(payload);
export const CENTRAL_DIALOGUE=Object.freeze({...FOREST_NPC_DIALOGUE,...MOUNTAIN_NPC_DIALOGUE,...VALLEY_NPC_DIALOGUE,...EMBER_NPC_DIALOGUE});
export const CENTRAL_MODULES=Object.freeze([
 {region:'forest',text:FOREST_NPC_DIALOGUE,apply:withForestNpcDialogue},
 {region:'mountain',text:MOUNTAIN_NPC_DIALOGUE,apply:withMountainNpcDialogue},
 {region:'valley',text:VALLEY_NPC_DIALOGUE,apply:withValleyNpcDialogue},
 {region:'ember',text:EMBER_NPC_DIALOGUE,apply:withEmberNpcDialogue}
]);
const ids=new Set(centralBaseline.ids),oldById=new Map(centralBefore.npcs.map(n=>[n.id,n]));

export function assertCentralNpcPreservation(npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS]){
 npcs=r20NpcViewForComponent('central',npcs,quests);
 const b=centralBaseline;
 assert.equal(b.source,'f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1');assert.equal(centralBefore.source,b.source);
 assert.equal(b.npcCount,200);assert.equal(b.questCount,550);assert.equal(b.traces,72);assert.equal(b.states,432);
 assert.equal(centralDigest(CENTRAL_DIALOGUE),'cb29a7e00943a26a16e9211de56a19279c1d708260a217b19a9b0dfc1e9acb37','Exact authored144-string scope');
 assert.deepEqual(Object.keys(CENTRAL_DIALOGUE),b.ids);assert.equal(npcs.length,200);assert.equal(new Set(npcs.map(n=>n.id)).size,200);
 assert.equal(centralDigest(npcs.map(({dialogue,...n})=>n)),b.npcMetadataSHA256,'All200 NPC metadata/IDs/requirements/effects/costs/assets');
 assert.equal(centralDigest(npcs.filter(n=>!ids.has(n.id))),b.outside128SHA256,'All128 outside NPCs including dialogue');
 for(const id of ids)assert.deepEqual(npcs.find(n=>n.id===id),{...oldById.get(id),dialogue:CENTRAL_DIALOGUE[id]},'Only two exact authored lines: '+id);
 assert.deepEqual(npcs,centralBefore.npcs.map(n=>ids.has(n.id)?{...n,dialogue:CENTRAL_DIALOGUE[n.id]}:n),'Complete200 catalog after only72 dialogue replacements');
 assert.equal(quests.length,550);assert.deepEqual(quests,centralBefore.quests,'All550 full quest records including text');
 assert.deepEqual(WORLD_TRIALS,centralBefore.trials);assert.deepEqual(AREAS,centralBefore.areas);assert.deepEqual(ENEMIES,centralBefore.enemies);assert.deepEqual(CAMPAIGN_COUNTS,centralBefore.counts);
 return {ids:[...ids]};
}

const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function projectCentralDialogueHtml(trace){
 assert(ids.has(trace.npcId),'Unknown central NPC trace');const out=structuredClone(trace),current=CENTRAL_DIALOGUE[trace.npcId],old=oldById.get(trace.npcId).dialogue;
 assert.equal(out.dialogs.length,2);
 for(const dialog of out.dialogs){
  assert.equal(dialog.kind,'campaignTalk');
  for(let i=0;i<2;i++){const tag='<p>'+esc(current[i])+'</p>';assert.equal(dialog.html.split(tag).length-1,1,'Exact current dialogue appears once before HTML projection');dialog.html=dialog.html.replace(tag,'<p>'+esc(old[i])+'</p>');}
 }
 return out;
}
