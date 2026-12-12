import {asR22Trace} from './helpers/r22-version.js';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {createCharacter} from '../dist/game/engine.js';import {readSave,previewImport} from '../dist/game/storage.js';import {visit,startBattle} from '../dist/game/combat.js';import {settleSlot} from '../dist/game/settle.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';import {talkToNpc,claimCampaignQuest,campaignProgress} from '../dist/game/site-master/campaign.js';
import {STORY_QUESTS,storyChapterComplete} from '../dist/game/site-master/story.js';import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {BATTLEFIELD_NPC_DIALOGUE,withBattlefieldNpcDialogue} from '../dist/game/site-master/battlefield-npc-dialogue.js';import {ABYSS_NPC_DIALOGUE,withAbyssNpcDialogue} from '../dist/game/site-master/abyss-npc-dialogue.js';import {ALTAR_NPC_DIALOGUE,withAltarNpcDialogue} from '../dist/game/site-master/altar-npc-dialogue.js';
import {lateNpcBaseline as b,lateNpcDigest,LATE_NPC_DIALOGUE,assertLateNpcDialoguePreservation,beforeLateNpcDialogue} from './helpers/r20-late-realms-npc-contract.js';
import {LATE_NPC_TIME,LATE_NPC_IDS,lateNpcTarget,lateNpcCharacter,lateNpcWriter,lateNpcTrace,compactLateNpcTrace} from './helpers/r20-late-realms-npc-fixture.js';
const before=JSON.parse(gunzipSync(fs.readFileSync(new URL('./fixtures/r20-late-realms-canonical-before.json.gz',import.meta.url))));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const oldById=new Map(b.npcs.map(n=>[n.id,n]));
function oldDialogueProjection(value){
 const out=structuredClone(value),lines=LATE_NPC_DIALOGUE[value.npcId],old=oldById.get(value.npcId).dialogue;assert.equal(out.dialogs.length,2);
 for(const dialog of out.dialogs){assert.equal(dialog.kind,'campaignTalk');for(let i=0;i<2;i++){const tag='<p>'+esc(lines[i])+'</p>';assert.equal(dialog.html.split(tag).length-1,1,value.npcId+' must render exact authored line once');dialog.html=dialog.html.replace(tag,'<p>'+esc(old[i])+'</p>');}}
 return out;
}
test('late54 exact108strings preserve146otherNPCs, all200metadata,550quests,110trials,55areas and300enemies',()=>{
 const proof=assertLateNpcDialoguePreservation();assert.deepEqual(proof.ids,LATE_NPC_IDS);assert.equal(new Set(Object.values(LATE_NPC_DIALOGUE).flat()).size,108);assert.equal(lateNpcDigest(beforeLateNpcDialogue()),b.hashes.npc200);assert.deepEqual(beforeLateNpcDialogue(),b.npcs);
 assert.deepEqual(NPC_BY_ID['master.npc.altar.witness'],oldById.get('master.npc.altar.witness'));assert.deepEqual(NPC_BY_ID['master.npc.village.storyteller'],oldById.get('master.npc.village.storyteller'));
});
test('three authored wrappers are immutable, pure and leave unknown or other-region actors untouched',()=>{
 for(const [region,map,wrap] of [['battlefield',BATTLEFIELD_NPC_DIALOGUE,withBattlefieldNpcDialogue],['abyss',ABYSS_NPC_DIALOGUE,withAbyssNpcDialogue],['altar',ALTAR_NPC_DIALOGUE,withAltarNpcDialogue]]){
  assert(Object.isFrozen(map));assert.equal(Object.keys(map).length,18);
  for(const [id,lines] of Object.entries(map)){assert(id.startsWith('master.npc.'+region+'.'));const input=structuredClone(oldById.get(id)),original=structuredClone(input),out=wrap(input);assert.deepEqual(input,original);assert.deepEqual(out,{...input,dialogue:lines});assert(Object.isFrozen(out)&&Object.isFrozen(lines));assert.throws(()=>lines.push('tamper'));}
  for(const id of ['unknown','constructor','toString','__proto__','master.npc.altar.witness','master.npc.village.guide']){const input={id,dialogue:['untouched']};assert.strictEqual(wrap(input),input);}
 }
});
test('strict54 projection rejects new text, out-of-scope dialogue and mechanics before any normalization',()=>{
 for(const mutate of [rows=>rows.pop(),rows=>rows[0].realmGate++,rows=>rows.find(n=>n.id===LATE_NPC_IDS[0]).dialogue[0]+=' tamper',rows=>rows.find(n=>n.id==='master.npc.altar.witness').dialogue[1]+=' tamper',rows=>rows.find(n=>n.id===LATE_NPC_IDS[0]).effects[0].targetId='wrong',rows=>rows.find(n=>n.id===LATE_NPC_IDS[0]).nameVi='changed']){const rows=structuredClone(NPCS);mutate(rows);assert.throws(()=>beforeLateNpcDialogue(rows));}
 const q=structuredClone([...STORY_QUESTS,...CAMPAIGN_QUESTS]);q[0].rewardStones++;assert.throws(()=>assertLateNpcDialoguePreservation(NPCS,q));const t=structuredClone(WORLD_TRIALS);t[0].timeMs++;assert.throws(()=>assertLateNpcDialoguePreservation(NPCS,[...STORY_QUESTS,...CAMPAIGN_QUESTS],t));const a=structuredClone(AREAS);a.village.name+=' changed';assert.throws(()=>assertLateNpcDialoguePreservation(NPCS,[...STORY_QUESTS,...CAMPAIGN_QUESTS],WORLD_TRIALS,a));const e=structuredClone(ENEMIES);Object.values(e)[0].name+=' changed';assert.throws(()=>assertLateNpcDialoguePreservation(NPCS,[...STORY_QUESTS,...CAMPAIGN_QUESTS],WORLD_TRIALS,AREAS,e));
});
for(const realm of [8,9,10])test('all18 real controller visit/talk/repeat and eligible claim traces preserve full baseline in realm'+realm,async()=>{
 assert.equal(before.sourceSha,b.sourceSha);const ids=LATE_NPC_IDS.filter(id=>NPC_BY_ID[id].realm===realm);assert.equal(ids.length,18);
 for(const id of ids){
  const out=compactLateNpcTrace(await lateNpcTrace(id)),baseline=before.traces.find(x=>x.npcId===id);assert.deepEqual(asR22Trace(oldDialogueProjection(out)),baseline,'Only exact authored dialogue paragraphs are projected; entire current/backup/revision, clocks, journals, RNG, economy, notices and panel hashes remain compared.');
  assert.equal(out.writes,out.questId?5:3);assert.equal(out.states.length,out.questId?6:4);assert.equal(out.dialogs.length,2);if(out.questId)assert.equal(out.notices.at(-1),'Nhiệm vụ đã nhận thưởng.');
  for(const state of out.states){assert.deepEqual(readSave(state.row.current),state.row.current);assert.deepEqual(readSave(state.row.backup),state.row.backup);assert.deepEqual(previewImport(JSON.stringify(state.row)).character,state.row.current);}
  const afterVisit=out.states.find(x=>x.label==='after-visit').row.current,afterTalk=out.states.find(x=>x.label==='after-talk').row.current;
  assert.equal(afterTalk.stones,afterVisit.stones);assert.equal(afterTalk.rng,afterVisit.rng);assert.deepEqual(afterTalk.inventory,afterVisit.inventory);assert.equal(afterTalk.missions.campaign.npcs[id],true);assert.deepEqual(afterTalk.extensionForFuture,{lateNpc:['keep',id,8,3]});
  if(out.questId)assert.equal(afterTalk.missions.campaign.progress[out.questId],1);else assert.deepEqual(afterTalk.missions.campaign.progress,afterVisit.missions.campaign.progress,'Talking to a giver without a talk objective must not invent progress.');
  for(let prior=0;prior<realm;prior++)assert(storyChapterComplete(afterTalk,prior));assert(!storyChapterComplete(afterTalk,realm));
 }
});
test('all54 direct talk outputs are independent copies and repeat talk grants no currency/items or extra objective progress',()=>{
 for(const id of LATE_NPC_IDS){const c=lateNpcCharacter(id),npc=NPC_BY_ID[id];visit(c,npc.areaId,c.lastAt);const output=talkToNpc(c,id,c.lastAt),once=structuredClone(c);assert.deepEqual(output,{id,name:npc.nameVi,dialogue:LATE_NPC_DIALOGUE[id]});assert.notStrictEqual(output.dialogue,npc.dialogue);output.dialogue[0]='caller local';assert.deepEqual(npc.dialogue,LATE_NPC_DIALOGUE[id]);talkToNpc(c,id,c.lastAt);assert.deepEqual(c,once);assert.deepEqual(readSave(c),c);}
});
test('all54 wrong-area, unknown and active-battle dialogue refusals retain complete state and strict writer row',async()=>{
 for(const id of LATE_NPC_IDS){
  const c=lateNpcCharacter(id),wrong=structuredClone(c);assert.throws(()=>talkToNpc(c,id,c.lastAt),/đúng nơi/);assert.deepEqual(c,wrong);assert.throws(()=>talkToNpc(c,'master.npc.missing',c.lastAt));assert.deepEqual(c,wrong);
  visit(c,NPC_BY_ID[id].areaId,c.lastAt);startBattle(c,AREAS[c.journey.area].enemies[0],c.lastAt);assert.deepEqual(readSave(c),c);const active=structuredClone(c);assert.throws(()=>talkToNpc(c,id,c.lastAt),/kết thúc trận/);assert.deepEqual(c,active);
  const w=lateNpcWriter(c);await w.edit(c.id,()=>{});let live=w.row.current;const row=w.row;
  const ui=campaignControls({ctx:{masterRealm:NPC_BY_ID[id].realm},get:()=>live,mutate:async fn=>{const result=await settleSlot(w.edit,c.id,live.lastAt,false,fn);live=result.c;return result.value.result;},refresh(){},show(){},notify(){},go(){},pinStore:{ids:()=>[]}});
  await assert.rejects(ui.handle('campaignTalk:'+id),/kết thúc trận/);assert.deepEqual(w.row,row);const raw=structuredClone(live),html=campaignPanel(live,{masterRealm:NPC_BY_ID[id].realm,questPinStore:{ids:()=>[]}});assert(html.includes('data-act="campaignTalk:'+id+'" disabled'));assert.deepEqual(live,raw);
 }
});
test('fresh low-stage characters cannot bypass region visit gates through the dialogue controller',async()=>{
 for(const region of ['battlefield','abyss','altar']){
  const c=createCharacter({name:'QA cửa vùng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r20-gate-'+region},LATE_NPC_TIME);c.training=false;c.autoBreak=false;const w=lateNpcWriter(readSave(c));await w.edit(c.id,()=>{});let live=w.row.current;const before=w.row;
  const ui=campaignControls({ctx:{},get:()=>live,mutate:async fn=>{const result=await settleSlot(w.edit,c.id,live.lastAt,false,fn);live=result.c;return result.value.result;},refresh(){},show(){},notify(){},go(){},pinStore:{ids:()=>[]}});await assert.rejects(ui.handle('campaignVisit:master.area.'+region+'.road'));assert.deepEqual(w.row,before);
 }
});
test('actual campaign dialog template escapes hostile actor text without catalog or save mutation',async()=>{
 const source=fs.readFileSync(new URL('../dist/ui/campaign-views.js',import.meta.url),'utf8'),body=source.slice(source.indexOf('export function campaignControls')).replace('export function ','function '),escSource=source.slice(source.indexOf('const esc='),source.indexOf('function objective('));
 const dangerous='<img src=x onerror="bad()"> & \'quoted\' <script>bad()</script>',save=lateNpcCharacter(LATE_NPC_IDS[0]),original=structuredClone(save),catalog=JSON.stringify(NPCS),dialogs=[];
 const factory=new Function('talkToNpc','questPinStore',escSource+'\n'+body+'\nreturn campaignControls;')(()=>({id:LATE_NPC_IDS[0],name:'<NPC>',dialogue:[dangerous,dangerous]}),{ids:()=>[]});
 const ui=factory({ctx:{},get:()=>save,mutate:fn=>fn(save,save.lastAt),refresh(){},show:html=>dialogs.push(html),notify(){},go(){}});await ui.handle('campaignTalk:'+LATE_NPC_IDS[0]);assert(dialogs[0].includes('<h2>&lt;NPC&gt;</h2>'));assert.equal(dialogs[0].split('<p>'+esc(dangerous)+'</p>').length-1,2);assert(!dialogs[0].includes('<img ')&&!dialogs[0].includes('<script>'));assert.deepEqual(save,original);assert.equal(JSON.stringify(NPCS),catalog);
});
test('a later eligible talk objective may advance while already claimed rewards remain single-use',()=>{
 for(const region of ['battlefield','abyss','altar']){
  const id='master.npc.'+region+'.guide',c=lateNpcCharacter(id),npc=NPC_BY_ID[id],main=lateNpcTarget(id);visit(c,npc.areaId,c.lastAt);talkToNpc(c,id,c.lastAt);assert(claimCampaignQuest(c,main.id,c.lastAt).claimed);const once=structuredClone(c);assert.equal(claimCampaignQuest(c,main.id,c.lastAt).claimed,false);assert.deepEqual(c,once);
  const side=CAMPAIGN_QUESTS.find(q=>q.realm===npc.realm&&q.kind==='side'&&q.event==='npcTalked'&&q.targetId===id&&q.id.endsWith('.12'));assert(side);assert(!campaignProgress(c).find(q=>q.id===side.id).unlocked);
  // Provision only this later quest's prerequisites; the newly available talk
  // and final claim still go through their canonical handlers.
  for(const prior of CAMPAIGN_QUESTS.filter(q=>q.realm===npc.realm&&q.kind==='side'&&q.id>=side.prerequisite.slice(0,-2)+'07'&&q.id<side.id)){c.missions.campaign.progress[prior.id]=prior.goal;if(prior.event==='deliverItems')c.inventory[prior.targetId]=prior.goal;assert(claimCampaignQuest(c,prior.id,c.lastAt).claimed);}
  assert.equal(campaignProgress(c).find(q=>q.id===side.id).progress,0);const stones=c.stones;talkToNpc(c,id,c.lastAt);assert.equal(c.stones,stones);assert.equal(campaignProgress(c).find(q=>q.id===side.id).progress,1);assert(claimCampaignQuest(c,side.id,c.lastAt).claimed);const rewarded=structuredClone(c);assert.equal(claimCampaignQuest(c,side.id,c.lastAt).claimed,false);assert.deepEqual(c,rewarded);assert.deepEqual(readSave(c),c);
 }
});
