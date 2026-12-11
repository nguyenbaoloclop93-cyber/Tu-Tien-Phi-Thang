import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCharacter} from '../../dist/game/engine.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {stats} from '../../dist/game/stats.js';
import {readSave} from '../../dist/game/storage.js';
import {VERSION} from '../../dist/game/data.js';
import {settleSlot} from '../../dist/game/settle.js';
import {give} from '../../dist/game/trades/state.js';
import {syncCollections} from '../../dist/game/expansion/codex.js';
import {syncGrades} from '../../dist/game/trades/effects.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {reconcileStory,claimStoryQuest,storyChapterComplete,STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {ensureCampaign,claimCampaignQuest} from '../../dist/game/site-master/campaign.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS} from '../../dist/game/site-master/campaign-catalog.js';
import {campaignPanel,campaignControls} from '../../dist/ui/campaign-views.js';

export const LATE_NPC_TIME=1796967600000;
export const LATE_NPC_REGIONS=Object.freeze(['battlefield','abyss','altar']);
export const LATE_NPC_IDS=Object.freeze(NPCS.filter(n=>[8,9,10].includes(n.realm)&&n.id!=='master.npc.altar.witness').map(n=>n.id));
const pinStore={ids:()=>[]};
export const lateNpcTarget=id=>CAMPAIGN_QUESTS.find(q=>q.kind==='main'&&q.event==='npcTalked'&&q.targetId===id)||CAMPAIGN_QUESTS.find(q=>q.kind==='side'&&q.event==='npcTalked'&&q.targetId===id)||null;
export function lateNpcCharacter(npcId){
 assert(LATE_NPC_IDS.includes(npcId));const npc=NPC_BY_ID[npcId],target=lateNpcTarget(npcId);
 const c=createCharacter({name:'QA hội thoại cuối',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r20-late-npc-'+npcId},LATE_NPC_TIME);
 c.id='qa-r20-'+npcId;c.training=false;c.autoBreak=false;c.stage=40;c.realmLevel=migratedLevel(40);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={lateNpc:['keep',npcId,8,3]};
 reconcileStory(c,c.lastAt);ensureCampaign(c);
 // Only setup objective progress is provisioned. Every prerequisite claim and
 // earned prior chapter ending uses its canonical owner. Target dialogue and
 // the eligible target claim are exercised by the real controller below.
 for(let realm=0;realm<=npc.realm;realm++){
  for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
  if(realm<npc.realm){for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);}assert(storyChapterComplete(c,realm));}
 }
 if(target)for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===npc.realm&&q.kind===target.kind)){
  if(q.id===target.id)break;c.missions.campaign.progress[q.id]=q.goal;if(q.event==='deliverItems')give(c,q.targetId,q.goal);assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);
 }
 assert(!storyChapterComplete(c,npc.realm));return readSave(c);
}
export function lateNpcWriter(initial){
 let row={current:readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);ensureOptimization(c,c.lastAt);const valid=readSave(c);
  row={current:valid,backup:old,revision:row.revision+1};return {c:structuredClone(valid),value,revision:row.revision};
 }};
}
export async function lateNpcTrace(npcId){
 const initial=lateNpcCharacter(npcId),npc=NPC_BY_ID[npcId],quest=lateNpcTarget(npcId),w=lateNpcWriter(initial);await w.edit(initial.id,()=>{});
 let live=w.row.current,writes=0;const states=[],dialogs=[],panels=[],notices=[],routes=[],ctx={masterRealm:npc.realm};
 const capture=label=>{const copy=structuredClone(live),html=campaignPanel(live,{...ctx,questPinStore:pinStore});assert.deepEqual(live,copy);states.push({label,row:w.row});panels.push({label,html});};
 const ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const result=await settleSlot(w.edit,initial.id,live.lastAt,false,fn);live=result.c;writes++;return result.value.result;},refresh(){},show:(html,kind)=>dialogs.push({html,kind}),notify:m=>notices.push(m),go:route=>routes.push(route),pinStore});
 capture('before-visit');await ui.handle('campaignVisit:'+npc.areaId);capture('after-visit');
 await ui.handle('campaignTalk:'+npcId);capture('after-talk');const once=structuredClone(live);await ui.handle('campaignTalk:'+npcId);assert.deepEqual(live,once);capture('after-repeat-talk');
 if(quest){const stones=BigInt(live.stones);await ui.handle('campaignClaim:'+quest.id);assert.equal(BigInt(live.stones)-stones,BigInt(quest.rewardStones));capture('after-claim');const claimed=structuredClone(live);await ui.handle('campaignClaim:'+quest.id);assert.deepEqual(live,claimed);capture('after-claim-replay');}
 assert(!storyChapterComplete(live,npc.realm));return {npcId,realm:npc.realm,questId:quest?.id||null,questReward:quest?.rewardStones||0,states,dialogs,panels,notices,routes,writes};
}
export function compactLateNpcTrace(trace){return {...trace,panels:trace.panels.map(({label,html})=>({label,sha256:createHash('sha256').update(html).digest('hex'),bytes:Buffer.byteLength(html)}))};}
