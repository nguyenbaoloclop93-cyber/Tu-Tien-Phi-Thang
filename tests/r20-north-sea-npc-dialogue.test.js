import {asR22Trace} from './helpers/r22-version.js';
import {r20NpcViewForComponent} from './helpers/r20-npc-union-contract.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {visit,startBattle} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign-catalog.js';
import {talkToNpc,claimCampaignQuest,campaignProgress} from '../dist/game/site-master/campaign.js';
import {campaignControls} from '../dist/ui/campaign-views.js';
import {GLACIER_NPC_DIALOGUE,withGlacierNpcDialogue} from '../dist/game/site-master/glacier-npc-dialogue.js';
import {SHADOW_NPC_DIALOGUE,withShadowNpcDialogue} from '../dist/game/site-master/shadow-npc-dialogue.js';
import {SEA_NPC_DIALOGUE,withSeaNpcDialogue} from '../dist/game/site-master/sea-npc-dialogue.js';
import {NORTH_SEA_NPC_IDS,northSeaNpcTrace,northSeaNpcWriter} from './helpers/r20-north-sea-npc-fixture.js';
import {NORTH_SEA_BASE_SHA,NORTH_SEA_DIALOGUE_SHA256,northSeaDigest,northSeaBaseline,northSeaCanonicalBefore,northSeaDialogue,beforeNorthSeaNpcDialogue,assertNorthSeaNpcPreservation} from './helpers/r20-north-sea-npc-contract.js';

const base=northSeaBaseline(),canonical=northSeaCanonicalBefore(),byId=Object.fromEntries(base.npcs.map(n=>[n.id,n]));
const esc=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
let candidateTraces;
async function traces(){if(!candidateTraces){candidateTraces=[];for(const id of NORTH_SEA_NPC_IDS)candidateTraces.push(await northSeaNpcTrace(id));}return candidateTraces;}
function uiFor(writer){
 let c=writer.row.current;const shown=[],notices=[];
 return {shown,notices,controls:campaignControls({ctx:{masterRealm:AREAS[c.journey.area].realm},get:()=>c,
  mutate:async fn=>{const result=await settleSlot(writer.edit,c.id,c.lastAt,false,fn);c=result.c;return result.value.result;},refresh(){},show:(html,kind)=>shown.push({html,kind}),notify:text=>notices.push(text),go(){},pinStore:{ids:()=>[]}})};
}

test('R20 catalog integrates exactly 54 dialogue-only NPC changes and retains all 550 quests',()=>{
 assert.equal(NPCS.length,200);assert.equal(NORTH_SEA_NPC_IDS.length,54);assert.equal(northSeaDigest(northSeaDialogue),NORTH_SEA_DIALOGUE_SHA256);
 assertNorthSeaNpcPreservation();
 const componentView=r20NpcViewForComponent('north-sea',NPCS);
 const changed=componentView.filter(n=>JSON.stringify(n)!==JSON.stringify(byId[n.id])).map(n=>n.id);assert.deepEqual(changed,base.npcIds);
 assert.equal(NPCS.filter(n=>!Object.hasOwn(northSeaDialogue,n.id)).length,146);
 for(const id of ['master.npc.village.storyteller','master.npc.altar.witness'])assert.deepEqual(NPC_BY_ID[id],byId[id]);
});

test('R20 immutable maps contain 108 distinct reviewed strings and reject prototype lookups',()=>{
 const entries=[[GLACIER_NPC_DIALOGUE,withGlacierNpcDialogue],[SHADOW_NPC_DIALOGUE,withShadowNpcDialogue],[SEA_NPC_DIALOGUE,withSeaNpcDialogue]],all=[];
 for(const [map,apply]of entries){assert(Object.isFrozen(map));assert.equal(Object.keys(map).length,18);
  for(const [id,lines]of Object.entries(map)){assert(Object.isFrozen(lines));assert.equal(lines.length,2);assert(lines.every(line=>line.trim()===line&&line.length>60&&line.length<200&&!/[<>]/.test(line)));all.push(...lines);
   const input=structuredClone(byId[id]),copy=structuredClone(input),result=apply(input);assert.deepEqual(input,copy);assert(Object.isFrozen(result));assert.equal(result.dialogue,lines);assert.notEqual(result,input);
  }
  for(const id of ['toString','constructor','__proto__','master.npc.unknown.guide','master.npc.village.storyteller','master.npc.altar.witness']){const input={id,dialogue:['keep','both']};assert.equal(apply(input),input);assert.deepEqual(input.dialogue,['keep','both']);}
 }
 assert.equal(all.length,108);assert.equal(new Set(all).size,108);
});

test('R20 editorial dossier pins every string to an exact approved baseline record',()=>{
 const d=JSON.parse(readFileSync(new URL('../docs/master-v32/r20-north-sea-npc-editorial.json',import.meta.url)));assert.equal(d.sourceSHA,NORTH_SEA_BASE_SHA);assert.equal(d.payloadSHA256,NORTH_SEA_DIALOGUE_SHA256);
 assert.equal(d.records.length,54);assert.equal(d.counts.authorReviewedLines,108);const quests=Object.fromEntries(base.quests.map(q=>[q.id,q])),trials=Object.fromEntries(base.trials.map(t=>[t.id,t])),roles=Object.fromEntries(base.roles.map(r=>[r[0],r]));
 for(const r of d.records){assert.deepEqual(r.dialogue,northSeaDialogue[r.npcId]);assert.deepEqual(r.baselineDialogue,byId[r.npcId].dialogue);assert.equal(r.nameVi,byId[r.npcId].nameVi);assert.equal(r.areaId,byId[r.npcId].areaId);assert.equal(r.lineGrounding.length,2);
  for(const [i,line]of r.lineGrounding.entries()){assert.equal(line.line,i+1);assert.equal(line.text,r.dialogue[i]);assert(line.anchors.length>0);for(const a of line.anchors){const expected=({quest:quests,trial:trials,role:roles,area:base.areas,enemy:base.enemies})[a.kind]?.[a.id];assert(expected,a.id);assert.deepEqual(a.baselineRecord,expected,'approved grounding '+a.id);}}
 }
});

test('R20 historical projection refuses unreviewed text, metadata, foreign NPC or quest changes',()=>{
 assertNorthSeaNpcPreservation();
 for(const alter of [n=>{n.find(x=>x.id===NORTH_SEA_NPC_IDS[0]).dialogue[0]+=' extra';},n=>{n.find(x=>x.id===NORTH_SEA_NPC_IDS[0]).realmGate=0;},n=>{n.find(x=>x.id===NORTH_SEA_NPC_IDS[0]).effects[0].targetId='other';},n=>{n[0].dialogue[0]+=' extra';},n=>{n.find(x=>x.id==='master.npc.altar.witness').dialogue[0]+=' extra';},n=>{n.push(structuredClone(n[0]));},n=>{n.reverse();}]){const changed=structuredClone(NPCS);alter(changed);assert.throws(()=>assertNorthSeaNpcPreservation(changed));}
 const quests=structuredClone(base.quests);quests[100].rewardStones++;assert.throws(()=>assertNorthSeaNpcPreservation(NPCS,quests));
 const target=structuredClone(NPCS);target.find(n=>n.id===NORTH_SEA_NPC_IDS[0]).dialogue=byId[NORTH_SEA_NPC_IDS[0]].dialogue;assert.throws(()=>beforeNorthSeaNpcDialogue(target),'old/unintegrated dialogue cannot be silently accepted');
});

test('R20 54 actual controller traces retain every current/backup state, RNG, reward and receipt',async()=>{
 const got=await traces();assert.equal(got.length,54);assert.equal(canonical.sourceSHA,NORTH_SEA_BASE_SHA);
 for(let i=0;i<got.length;i++){const current=got[i],old=canonical.traces[i];assert.equal(current.npcId,old.npcId);const {states}=asR22Trace(current);
  assert.deepEqual(states,old.states,'complete raw envelopes '+current.npcId);
  assert.deepEqual(current.panels,old.panels,'pure full panel HTML '+current.npcId);assert.deepEqual(current.notices,old.notices);assert.deepEqual(current.routes,old.routes);assert.equal(current.writes,old.writes);assert.equal(current.questId,old.questId);assert.equal(current.questReward,old.questReward);
 }
 assert.equal(got.reduce((n,t)=>n+t.states.length,0),270);assert.equal(got.filter(t=>t.questId).length,27);
});

test('R20 actual controller dialogs change only the two reviewed paragraphs for each of 54 NPCs',async()=>{
 const got=await traces();let shown=0;
 for(let i=0;i<got.length;i++){const current=got[i],old=canonical.traces[i];assert.equal(current.dialogs.length,2);assert.equal(old.dialogs.length,2);
  for(let j=0;j<2;j++){let expected=old.dialogs[j].html;for(let line=0;line<2;line++){const before='<p>'+esc(byId[current.npcId].dialogue[line])+'</p>',after='<p>'+esc(northSeaDialogue[current.npcId][line])+'</p>';assert.equal(expected.split(before).length-1,1);expected=expected.replace(before,after);assert(current.dialogs[j].html.includes(after));}
   assert.equal(current.dialogs[j].html,expected);assert.equal(current.dialogs[j].kind,'campaignTalk');shown++;
  }
 }
 assert.equal(shown,108);
});

test('R20 all 270 current and backup envelopes remain reader-valid and round-trip without mutation',async()=>{
 let envelopes=0;
 for(const trace of await traces())for(const state of trace.states)for(const key of ['current','backup']){
  const raw=state.row[key],before=JSON.stringify(raw),read=readSave(raw);assert.equal(JSON.stringify(raw),before);assert.deepEqual(read,raw);assert.deepEqual(readSave(JSON.parse(JSON.stringify(read))),raw);assert.deepEqual(read.extensionForFuture,{northSeaNpc:['keep',trace.npcId,8,3]});envelopes++;
 }
 assert.equal(envelopes,540);
});

test('R20 all 54 wrong-area conversations reject before a memory-writer commit or modal',async()=>{
 for(const trace of canonical.traces){const initial=trace.states[0].row.current,npc=NPC_BY_ID[trace.npcId];assert.notEqual(initial.journey.area,npc.areaId);assert(readSave(initial));const writer=northSeaNpcWriter(initial),before=writer.row,ui=uiFor(writer);
  await assert.rejects(ui.controls.handle('campaignTalk:'+npc.id),/đúng nơi/);assert.deepEqual(writer.row,before);assert.deepEqual(ui.shown,[]);assert.deepEqual(ui.notices,[]);
 }
});

test('R20 real active-battle saves forbid talks and preserve the whole envelope across all 54 NPCs',async()=>{
 for(const trace of canonical.traces){const npc=NPC_BY_ID[trace.npcId],c=structuredClone(trace.states[1].row.current);assert.equal(c.journey.area,npc.areaId);startBattle(c,AREAS[npc.areaId].enemies[0],c.lastAt);assert(c.battle);assert(readSave(c));const writer=northSeaNpcWriter(c),before=writer.row,ui=uiFor(writer);
  await assert.rejects(ui.controls.handle('campaignTalk:'+npc.id),/kết thúc trận/);assert.deepEqual(writer.row,before);assert.deepEqual(ui.shown,[]);
 }
});

test('R20 returned dialogue is a copy and all 54 repeat talks leave already-recorded state unchanged',()=>{
 for(const trace of canonical.traces){const c=structuredClone(trace.states[1].row.current),result=talkToNpc(c,trace.npcId,c.lastAt);assert.deepEqual(result.dialogue,northSeaDialogue[trace.npcId]);assert.notEqual(result.dialogue,NPC_BY_ID[trace.npcId].dialogue);result.dialogue[0]='caller local mutation';assert.deepEqual(NPC_BY_ID[trace.npcId].dialogue,northSeaDialogue[trace.npcId]);
  const once=structuredClone(c);talkToNpc(c,trace.npcId,c.lastAt);assert.deepEqual(c,once);assert(readSave(c));
 }
});

test('R20 a later eligible side quest can still record its own talk without replaying an earlier reward',()=>{
 for(const region of ['glacier','shadow','sea']){const trace=canonical.traces.find(t=>t.npcId==='master.npc.'+region+'.guide'),c=structuredClone(trace.states.at(-1).row.current);const realm=NPC_BY_ID[trace.npcId].realm,stem='master.quest.'+String(realm).padStart(2,'0')+'.side.';
  const first=stem+'01';assert(c.missions.campaign.progress[first]===1);assert(!c.missions.campaign.claimed[first]);const firstReward=claimCampaignQuest(c,first,c.lastAt);assert(firstReward.claimed);
  for(let n=2;n<=11;n++){const q=CAMPAIGN_QUESTS.find(q=>q.id===stem+String(n).padStart(2,'0'));c.missions.campaign.progress[q.id]=q.goal;if(q.event==='deliverItems')c.inventory[q.targetId]=(c.inventory[q.targetId]||0)+q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);}
  const next=stem+'12';assert.equal(campaignProgress(c).find(q=>q.id===next).progress,0);const target=NPC_BY_ID[CAMPAIGN_QUESTS.find(q=>q.id===next).targetId];assert.equal(target.id,trace.npcId);visit(c,target.areaId,c.lastAt);const stones=c.stones;talkToNpc(c,target.id,c.lastAt);assert.equal(campaignProgress(c).find(q=>q.id===next).progress,1);assert.equal(c.stones,stones);assert.equal(claimCampaignQuest(c,first,c.lastAt).claimed,false);assert.equal(c.stones,stones);assert(readSave(c));
 }
});

test('R20 immutable baseline fixture hashes and complete controller setup are explicitly source-bound',()=>{
 assert.equal(base.sourceSHA,NORTH_SEA_BASE_SHA);assert.equal(canonical.sourceSHA,NORTH_SEA_BASE_SHA);assert.equal(canonical.traces.length,54);
 const helper=readFileSync(new URL('./helpers/r20-north-sea-npc-fixture.js',import.meta.url));assert.equal(createHash('sha256').update(helper).digest('hex'),canonical.fixtureSHA256);
 assert.match(canonical.method,/No native IndexedDB\/browser/);
});
