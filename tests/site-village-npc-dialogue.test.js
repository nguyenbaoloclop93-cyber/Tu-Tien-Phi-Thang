import {asR22Trace} from './helpers/r22-version.js';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {readSave,previewImport} from '../dist/game/storage.js';import {visit,startBattle} from '../dist/game/combat.js';
import {settleSlot} from '../dist/game/settle.js';import {AREAS} from '../dist/game/world.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign-catalog.js';
import {talkToNpc,claimCampaignQuest,campaignProgress} from '../dist/game/site-master/campaign.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {VILLAGE_NPC_DIALOGUE,withVillageNpcDialogue} from '../dist/game/site-master/village-npc-dialogue.js';
import {villageNpcBaseline as b,villageNpcDigest,assertVillageNpcDialoguePreservation,beforeVillageNpcDialogue} from './helpers/village-npc-dialogue-contract.js';
import {VILLAGE_NPC_IDS,villageNpcCharacter,villageNpcWriter,villageNpcTrace,compactVillageNpcTrace} from './helpers/village-npc-dialogue-fixture.js';
import {beforeVillagePortraitTrace} from './helpers/r21-village-portrait-contract.js';
const before=JSON.parse(gunzipSync(fs.readFileSync(new URL('./fixtures/site-village-npc-dialogue-canonical-before.json.gz',import.meta.url))));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const oldById=new Map(b.npcs.map(n=>[n.id,n])),cache=new Map();
const trace=id=>{if(!cache.has(id))cache.set(id,villageNpcTrace(id).then(compactVillageNpcTrace));return cache.get(id);};
function oldDialogueProjection(value){
 const out=beforeVillagePortraitTrace(value),lines=VILLAGE_NPC_DIALOGUE[value.npcId],old=oldById.get(value.npcId).dialogue;
 assert.equal(out.dialogs.length,2);
 for(const dialog of out.dialogs){assert.equal(dialog.kind,'campaignTalk');for(let i=0;i<2;i++){const tag='<p>'+esc(lines[i])+'</p>';assert.equal(dialog.html.split(tag).length-1,1,'Every dialogue line must appear exactly once');dialog.html=dialog.html.replace(tag,'<p>'+esc(old[i])+'</p>');}}
 return out;
}

test('exact4NPC dialogue payload changes only8strings and retains196others/200mechanics/all550quests',()=>{
 const result=assertVillageNpcDialoguePreservation();assert.deepEqual(result.ids,VILLAGE_NPC_IDS);assert.equal(new Set(Object.values(VILLAGE_NPC_DIALOGUE).flat()).size,8);
 assert.equal(villageNpcDigest(beforeVillageNpcDialogue()),b.npc200Sha256);assert.deepEqual(beforeVillageNpcDialogue(),b.npcs);
});
test('dialogue wrapper is immutable, pure and keeps unknown/prototype IDs untouched',()=>{
 assert(Object.isFrozen(VILLAGE_NPC_DIALOGUE));
 for(const id of VILLAGE_NPC_IDS){const input=structuredClone(oldById.get(id)),original=structuredClone(input),out=withVillageNpcDialogue(input);assert.deepEqual(input,original);assert.deepEqual(out,{...input,dialogue:VILLAGE_NPC_DIALOGUE[id]});assert(Object.isFrozen(out)&&Object.isFrozen(out.dialogue));assert.throws(()=>out.dialogue.push('invalid'))}
 for(const id of ['unknown','toString','constructor','__proto__']){const input={id,dialogue:['keep']};assert.strictEqual(withVillageNpcDialogue(input),input);}
});
test('historical NPC projection rejects scope/mechanical/text tampering before normalization',()=>{
 for(const mutate of [rows=>rows[0].realmGate++,rows=>rows.find(n=>n.id==='master.npc.village.guide').dialogue[0]+=' altered',rows=>rows.find(n=>n.id==='master.npc.forest.guide').dialogue[0]+=' altered',rows=>rows.pop(),rows=>rows[0].effects[0].targetId='wrong']){
  const changed=structuredClone(NPCS);mutate(changed);assert.throws(()=>beforeVillageNpcDialogue(changed));
 }
 const q=structuredClone(CAMPAIGN_QUESTS);q[0].rewardStones++;assert.throws(()=>assertVillageNpcDialoguePreservation(NPCS,q));
});
for(const id of VILLAGE_NPC_IDS)test('actual visit/talk/UI/claim trace preserves whole-state baseline for '+id,async()=>{
 const out=await trace(id),baseline=before.traces.find(x=>x.npcId===id);assert.deepEqual(asR22Trace(oldDialogueProjection(out)),baseline);
 assert.equal(out.writes,5);assert.equal(out.states.length,6);assert.equal(out.dialogs.length,2);assert.equal(out.notices.at(-1),'Nhiệm vụ đã nhận thưởng.');
 for(const state of out.states){assert.deepEqual(readSave(state.row.current),state.row.current);assert.deepEqual(readSave(state.row.backup),state.row.backup);assert.deepEqual(previewImport(JSON.stringify(state.row)).character,state.row.current);}
 const afterVisit=out.states.find(x=>x.label==='after-visit').row.current,afterTalk=out.states.find(x=>x.label==='after-talk').row.current;
 assert.equal(afterTalk.stones,afterVisit.stones);assert.equal(afterTalk.rng,afterVisit.rng);assert.deepEqual(afterTalk.inventory,afterVisit.inventory);assert.equal(afterTalk.missions.campaign.npcs[id],true);assert.equal(afterTalk.missions.campaign.progress[out.questId],1);
 assert.deepEqual(afterTalk.extensionForFuture,{villageNpc:['keep',id,8,3]});assert.equal(afterTalk.missions.story.completedChapters?.['0'],undefined);
});
test('actual talk returns copied candidate lines and repeat read is state-capped without any currency/item/RNG grant',()=>{
 for(const id of VILLAGE_NPC_IDS){const c=villageNpcCharacter(id),npc=NPC_BY_ID[id];visit(c,npc.areaId,c.lastAt);const output=talkToNpc(c,id,c.lastAt),once=structuredClone(c);assert.deepEqual(output,{id,name:npc.nameVi,dialogue:VILLAGE_NPC_DIALOGUE[id]});assert.notStrictEqual(output.dialogue,npc.dialogue);output.dialogue[0]='local caller only';assert.deepEqual(npc.dialogue,VILLAGE_NPC_DIALOGUE[id]);talkToNpc(c,id,c.lastAt);assert.deepEqual(c,once);}
});
test('wrong location/unknownNPC/activebattle refuse before direct or strict writer commit; dialogue rendering remains pure',async()=>{
 for(const id of VILLAGE_NPC_IDS){
  const c=villageNpcCharacter(id),wrong=structuredClone(c);assert.throws(()=>talkToNpc(c,id,c.lastAt),/đúng nơi/);assert.deepEqual(c,wrong);assert.throws(()=>talkToNpc(c,'master.npc.missing',c.lastAt));assert.deepEqual(c,wrong);
  visit(c,NPC_BY_ID[id].areaId,c.lastAt);startBattle(c,AREAS[c.journey.area].enemies[0],c.lastAt);assert.deepEqual(readSave(c),c);const active=structuredClone(c);assert.throws(()=>talkToNpc(c,id,c.lastAt),/kết thúc trận/);assert.deepEqual(c,active);
  const w=villageNpcWriter(c);await w.edit(c.id,()=>{});let live=w.row.current;const previous=w.row;
  const ui=campaignControls({ctx:{masterRealm:0},get:()=>live,mutate:async fn=>{const out=await settleSlot(w.edit,c.id,live.lastAt,false,fn);live=out.c;return out.value.result;},refresh(){},show(){},notify(){},go(){},pinStore:{ids:()=>[]}});
  await assert.rejects(ui.handle('campaignTalk:'+id),/kết thúc trận/);assert.deepEqual(w.row,previous);
  const beforeRender=structuredClone(live),html=campaignPanel(live,{masterRealm:0,questPinStore:{ids:()=>[]}});assert(html.includes('data-act="campaignTalk:'+id+'" disabled'));assert.deepEqual(live,beforeRender);
 }
});
test('actual dialogue view body escapes hostile text without altering the actor catalog or a save',async()=>{
 const source=fs.readFileSync(new URL('../dist/ui/campaign-views.js',import.meta.url),'utf8'),body=source.slice(source.indexOf('export function campaignControls')).replace('export function ','function ');
 const escapedSource=source.slice(source.indexOf('const esc='),source.indexOf('function objective('));
 const text='<img src=x onerror="bad()"> & \'quoted\' <script>bad()</script>',save=villageNpcCharacter(VILLAGE_NPC_IDS[0]),original=structuredClone(save),npcs=JSON.stringify(NPCS),dialogs=[];
 const factory=new Function('talkToNpc','questPinStore',escapedSource+'\n'+body+'\nreturn campaignControls;')(()=>({id:VILLAGE_NPC_IDS[0],name:'<NPC>',dialogue:[text,text]}),{ids:()=>[]});
 const ui=factory({ctx:{},get:()=>save,mutate:fn=>fn(save,save.lastAt),refresh(){},show:html=>dialogs.push(html),notify(){},go(){}});await ui.handle('campaignTalk:'+VILLAGE_NPC_IDS[0]);
 assert(dialogs[0].includes('<h2>&lt;NPC&gt;</h2>'));assert.equal(dialogs[0].split('<p>'+esc(text)+'</p>').length-1,2);assert(!dialogs[0].includes('<img ')&&!dialogs[0].includes('<script>'));assert.deepEqual(save,original);assert.equal(JSON.stringify(NPCS),npcs);
});
test('a new eligible quest may progress on later talk while already claimed quest rewards remain single-use',()=>{
 const id=VILLAGE_NPC_IDS[0],c=villageNpcCharacter(id);visit(c,NPC_BY_ID[id].areaId,c.lastAt);talkToNpc(c,id,c.lastAt);
 const q=CAMPAIGN_QUESTS.find(q=>q.kind==='main'&&q.targetId===id&&q.event==='npcTalked');assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);const once=structuredClone(c);assert.equal(claimCampaignQuest(c,q.id,c.lastAt).claimed,false);assert.deepEqual(c,once);
 const side=CAMPAIGN_QUESTS.find(q=>q.id==='master.quest.00.side.12');assert(!campaignProgress(c).find(x=>x.id===side.id).unlocked);
 // Only prerequisites for this independent later objective are provisioned.
 for(const prior of CAMPAIGN_QUESTS.filter(q=>q.realm===0&&q.kind==='side'&&q.id>='master.quest.00.side.07'&&q.id<'master.quest.00.side.12')){c.missions.campaign.progress[prior.id]=prior.goal;if(prior.event==='deliverItems')c.inventory[prior.targetId]=prior.goal;assert(claimCampaignQuest(c,prior.id,c.lastAt).claimed);}
 assert.equal(campaignProgress(c).find(x=>x.id===side.id).progress,0);const stones=c.stones;talkToNpc(c,id,c.lastAt);assert.equal(c.stones,stones);assert.equal(campaignProgress(c).find(x=>x.id===side.id).progress,1);assert.deepEqual(readSave(c),c);
});
