import {r20NpcViewForComponent} from './r20-npc-union-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS} from '../../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {VILLAGE_COMMUNITY_NPC_DIALOGUE as copy} from '../../dist/game/site-master/village-community-npc-dialogue.js';
export const communityDigest=value=>createHash('sha256').update(typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value)).digest('hex');
const compressed=fs.readFileSync(new URL('../fixtures/site-village-community-npc-before.json.gz',import.meta.url));
assert.equal(communityDigest(compressed),'07a488db8d84e82e9c3d602567c64d41aaf705ff6efba9e7d7e8bd322ff26f4b','Independent before-golden gzip');
const raw=gunzipSync(compressed);assert.equal(communityDigest(raw),'c2109f7cbac600072b6ca83e981b703bca38fa915d3daa2986d5c3c8307b2868');
export const communityBefore=JSON.parse(raw),communityIds=new Set(communityBefore.ids);
const b=communityBefore,byId=new Map(b.npcs.map(n=>[n.id,n]));
export function assertCommunityNpcPreservation(npcs=NPCS,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS]){
 npcs=r20NpcViewForComponent('village-community',npcs,quests);
 assert.equal(b.source,'f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1');assert.equal(npcs.length,200);assert.equal(new Set(npcs.map(n=>n.id)).size,200);
 assert.deepEqual(Object.keys(copy),b.ids);assert.equal(communityDigest(copy),'e7820dafd6e8a8c5c20c26988f64292dd94f89c000b23d6f5ec733804eb988ed','Exactly28 independently reviewed authored lines');
 const expected=b.npcs.map(n=>communityIds.has(n.id)?{...n,dialogue:copy[n.id]}:n);assert.deepEqual(npcs,expected,'Entire200 NPCs may differ only in28 approved dialogue strings');
 assert.equal(quests.length,550);assert.deepEqual(quests,b.quests,'All44 legacy and506 campaign quests including text and mechanics');assert.deepEqual(WORLD_TRIALS,b.trials);
 return b;
}
export function beforeCommunityNpcDialogue(npcs=NPCS){
 assertCommunityNpcPreservation(npcs);const out=r20NpcViewForComponent('village-community',npcs);
 for(const n of out)if(communityIds.has(n.id))n.dialogue=structuredClone(byId.get(n.id).dialogue);
 assert.deepEqual(out,b.npcs);return out;
}
