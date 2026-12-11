import {r20NpcViewForComponent} from './r20-npc-union-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {BATTLEFIELD_NPC_DIALOGUE} from '../../dist/game/site-master/battlefield-npc-dialogue.js';
import {ABYSS_NPC_DIALOGUE} from '../../dist/game/site-master/abyss-npc-dialogue.js';
import {ALTAR_NPC_DIALOGUE} from '../../dist/game/site-master/altar-npc-dialogue.js';

export const lateNpcDigest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const lateNpcBaseline=JSON.parse(gunzipSync(fs.readFileSync(new URL('../fixtures/r20-late-realms-catalog-before.json.gz',import.meta.url))));
export const LATE_NPC_DIALOGUE=Object.freeze({...BATTLEFIELD_NPC_DIALOGUE,...ABYSS_NPC_DIALOGUE,...ALTAR_NPC_DIALOGUE});
export const LATE_NPC_PAYLOAD_SHA256='833af13421ca47e58d81821f782d337dae5276d43ef0b59f96bacddd4ef2880f';
export function assertLateNpcDialoguePreservation(npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS],trials=WORLD_TRIALS,areas=AREAS,enemies=ENEMIES){
 npcs=r20NpcViewForComponent('late-realms',npcs,quests,areas,enemies,trials);
 const b=lateNpcBaseline;assert.equal(b.sourceSha,'f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1');
 assert.equal(lateNpcDigest(LATE_NPC_DIALOGUE),LATE_NPC_PAYLOAD_SHA256,'Exact independently authored payload is pinned; unique/nonempty strings alone do not certify content.');
 assert.deepEqual(Object.keys(LATE_NPC_DIALOGUE),b.selectedIds);assert.equal(b.selectedIds.length,54);assert.equal(npcs.length,200);
 assert.equal(lateNpcDigest(npcs.map(({dialogue,...row})=>row)),b.hashes.npcMechanics,'Every NPC field except dialogue must match the frozen catalog.');
 assert.deepEqual(npcs.filter(n=>!b.selectedIds.includes(n.id)),b.npcs.filter(n=>!b.selectedIds.includes(n.id)),'All146 outside actors including the witness are preserved.');
 for(const n of npcs.filter(n=>b.selectedIds.includes(n.id)))assert.deepEqual(n.dialogue,LATE_NPC_DIALOGUE[n.id]);
 assert.deepEqual(quests,b.quests,'All550 main and side quest records remain byte-structured identical.');assert.deepEqual(trials,b.trials);assert.deepEqual(areas,b.areas);assert.deepEqual(enemies,b.enemies);
 return {ids:[...b.selectedIds],changedDialogueStrings:108,otherNpcs:146,quests:550};
}
export function beforeLateNpcDialogue(npcs=NPCS){
 assertLateNpcDialoguePreservation(npcs);const originals=new Map(lateNpcBaseline.npcs.map(n=>[n.id,n]));
 const projected=r20NpcViewForComponent('late-realms',npcs).map(n=>Object.hasOwn(LATE_NPC_DIALOGUE,n.id)?{...n,dialogue:[...originals.get(n.id).dialogue]}:structuredClone(n));
 assert.deepEqual(projected,lateNpcBaseline.npcs);return projected;
}
