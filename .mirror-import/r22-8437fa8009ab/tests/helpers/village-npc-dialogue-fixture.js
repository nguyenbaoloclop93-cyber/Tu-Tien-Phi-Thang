import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCharacter} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {VERSION} from '../../dist/game/data.js';
import {settleSlot} from '../../dist/game/settle.js';
import {syncCollections} from '../../dist/game/expansion/codex.js';
import {syncGrades} from '../../dist/game/trades/effects.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {reconcileStory,claimStoryQuest,STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {ensureCampaign,claimCampaignQuest} from '../../dist/game/site-master/campaign.js';
import {CAMPAIGN_QUESTS,NPC_BY_ID} from '../../dist/game/site-master/campaign-catalog.js';
import {campaignPanel,campaignControls} from '../../dist/ui/campaign-views.js';

export const VILLAGE_NPC_TIME=1796967600000;
export const VILLAGE_NPC_IDS=Object.freeze(['guide','herbalist','smith','keeper'].map(role=>'master.npc.village.'+role));
const pinStore={ids:()=>[]};
export function villageNpcCharacter(npcId){
 assert(VILLAGE_NPC_IDS.includes(npcId));
 const target=CAMPAIGN_QUESTS.find(q=>q.kind==='main'&&q.event==='npcTalked'&&q.targetId===npcId),role=npcId.split('.').at(-1);
 const c=createCharacter({name:'QA người Thanh Vân',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'village-npc-r19-'+role},VILLAGE_NPC_TIME);
 c.id='qa-village-npc-r19-'+role;c.training=false;c.autoBreak=false;c.extensionForFuture={villageNpc:['keep',npcId,8,3]};
 reconcileStory(c,c.lastAt);ensureCampaign(c);
 // Bounded setup: earlier main objective progress is provisioned and canonically
 // claimed. The target talk and its claim below are executed by actual owners.
 for(const q of STORY_QUESTS.filter(q=>q.realm===0)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===0)){
  if(q.id===target.id)break;c.missions.campaign.progress[q.id]=q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);
 }
 return readSave(c);
}
export function villageNpcWriter(initial){
 let row={current:readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);ensureOptimization(c,c.lastAt);const valid=readSave(c);
  row={current:valid,backup:old,revision:row.revision+1};return {c:structuredClone(valid),value,revision:row.revision};
 }};
}
export async function villageNpcTrace(npcId){
 const initial=villageNpcCharacter(npcId),w=villageNpcWriter(initial);await w.edit(initial.id,()=>{});
 let live=w.row.current,writes=0;const states=[],dialogs=[],panels=[],notices=[],routes=[],ctx={masterRealm:0};
 const capture=label=>{const copy=structuredClone(live),html=campaignPanel(live,{...ctx,questPinStore:pinStore});assert.deepEqual(live,copy);states.push({label,row:w.row});panels.push({label,html});};
 const ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const result=await settleSlot(w.edit,initial.id,live.lastAt,false,fn);live=result.c;writes++;return result.value.result;},refresh(){},show:(html,kind)=>dialogs.push({html,kind}),notify:m=>notices.push(m),go:route=>routes.push(route),pinStore});
 const npc=NPC_BY_ID[npcId],quest=CAMPAIGN_QUESTS.find(q=>q.kind==='main'&&q.event==='npcTalked'&&q.targetId===npcId);
 capture('before-visit');await ui.handle('campaignVisit:'+npc.areaId);capture('after-visit');
 await ui.handle('campaignTalk:'+npcId);capture('after-talk');
 const once=structuredClone(live);await ui.handle('campaignTalk:'+npcId);assert.deepEqual(live,once);capture('after-repeat-talk');
 const stones=BigInt(live.stones);await ui.handle('campaignClaim:'+quest.id);assert.equal(BigInt(live.stones)-stones,BigInt(quest.rewardStones));capture('after-claim');
 const claimed=structuredClone(live);await ui.handle('campaignClaim:'+quest.id);assert.deepEqual(live,claimed);capture('after-claim-replay');
 return {npcId,questId:quest.id,questReward:quest.rewardStones,states,dialogs,panels,notices,routes,writes};
}

export function compactVillageNpcTrace(trace){
 return {...trace,panels:trace.panels.map(({label,html})=>({label,sha256:createHash('sha256').update(html).digest('hex'),bytes:Buffer.byteLength(html)}))};
}
