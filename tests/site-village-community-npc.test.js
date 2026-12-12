import {asR22Trace} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {NPCS,CAMPAIGN_QUESTS,NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {VILLAGE_COMMUNITY_NPC_DIALOGUE as copy,withVillageCommunityNpcDialogue} from '../dist/game/site-master/village-community-npc-dialogue.js';
import {COMMUNITY_IDS,communityTrace} from './helpers/village-community-npc-fixture.js';
import {communityBefore as before,assertCommunityNpcPreservation,beforeCommunityNpcDialogue} from './helpers/village-community-npc-contract.js';
import {beforeVillagePortraitTrace} from './helpers/r21-village-portrait-contract.js';
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cached;
const traces=()=>cached??=(async()=>{const out=[];for(const id of COMMUNITY_IDS)out.push(await communityTrace(id));return out;})();
test('village community immutable before fixture covers200NPC,550quests and84 canonical state snapshots',()=>{
 assert.equal(before.npcs.length,200);assert.equal(before.quests.length,550);assert.equal(before.trials.length,110);assert.equal(before.traces.length,14);assert.equal(before.traces.reduce((n,t)=>n+t.states.length,0),84);assert.deepEqual(COMMUNITY_IDS,before.ids);
});
test('village community payload contains exactly28 frozen reviewed strings and no prototype-ID aliases',()=>{
 assert.deepEqual(Object.keys(copy),COMMUNITY_IDS);assert.equal(new Set(Object.values(copy).flat()).size,28);assert(Object.isFrozen(copy));for(const lines of Object.values(copy)){assert.equal(lines.length,2);assert(Object.isFrozen(lines));}
 for(const id of ['__proto__','constructor','toString','master.npc.village.storyteller','master.npc.village.guide','master.npc.altar.witness','unknown']){const n=Object.freeze({id,dialogue:Object.freeze(['old','same'])});assert.equal(withVillageCommunityNpcDialogue(n),n);}
});
test('village community changes only exact14 dialogue arrays and preserves entire200NPC and550quest records',()=>{
 assertCommunityNpcPreservation();const old=beforeCommunityNpcDialogue();assert.deepEqual(old,before.npcs);assert.notEqual(old,NPCS);
});
test('village community14 real controller traces retain exact84 envelopes,panels,RNG,progress and repeat/wrong-area behavior',async()=>{
 const rows=await traces();assert.equal(rows.length,14);
 for(let i=0;i<rows.length;i++){const actual=asR22Trace(beforeVillagePortraitTrace(rows[i])),golden=before.traces[i];for(const key of ['npcId','states','panels','notices','routes','writes'])assert.deepEqual(actual[key],golden[key],actual.npcId+' '+key);for(const state of actual.states)assert.equal(state.row.current.saveVersion,8);}
});
test('village community actual talk dialogs expose both reviewed lines and only those28strings change',async()=>{
 const rows=await traces();for(let i=0;i<rows.length;i++){
  const row=rows[i],golden=before.traces[i],npc=before.npcs.find(n=>n.id===row.npcId);assert.equal(row.dialogs.length,2);const projected=structuredClone(row.dialogs);
  for(const dialog of projected)for(let j=0;j<2;j++){const current=escape(copy[row.npcId][j]);assert.equal(dialog.html.split(current).length-1,1,row.npcId+' exact rendered line');dialog.html=dialog.html.replace(current,escape(npc.dialogue[j]));}
  assert.deepEqual(projected,golden.dialogs,row.npcId+' exact remaining dialog markup');
 }
});
test('village community guard rejects unauthorized prose,metadata,outside NPC,missing,duplicate and reorder drift',()=>{
 assertCommunityNpcPreservation();const cases=[a=>a.find(n=>n.id===COMMUNITY_IDS[0]).dialogue[0]+=' changed',a=>a.find(n=>n.id===COMMUNITY_IDS[0]).realmGate++,a=>a.find(n=>n.id==='master.npc.altar.witness').dialogue[0]+=' changed',a=>a[0].extra=true,a=>a.pop(),a=>a[1]=structuredClone(a[0]),a=>a.reverse()];
 for(const change of cases){const npcs=structuredClone(NPCS);change(npcs);assert.throws(()=>assertCommunityNpcPreservation(npcs));}assert.throws(()=>assertCommunityNpcPreservation(before.npcs),'Already-normalized catalog is not current runtime evidence');
});
test('village community guard rejects quest reward,text and legacy44 drift without projecting gameplay',()=>{
 assertCommunityNpcPreservation();for(const change of [q=>q[0].rewardStones++,q=>q[0].desc+=' changed',q=>q.find(q=>q.kind==='side').goal++,q=>q.pop()]){const quests=structuredClone([...STORY_QUESTS,...CAMPAIGN_QUESTS]);change(quests);assert.throws(()=>assertCommunityNpcPreservation(NPCS,quests));}
});
