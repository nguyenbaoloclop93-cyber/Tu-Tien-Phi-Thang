import assert from 'node:assert/strict';
import {createCharacter} from '../../dist/game/engine.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {stats} from '../../dist/game/stats.js';
import {readSave} from '../../dist/game/storage.js';
import {VERSION} from '../../dist/game/data.js';
import {settleSlot} from '../../dist/game/settle.js';
import {visit} from '../../dist/game/combat.js';
import {syncCollections} from '../../dist/game/expansion/codex.js';
import {syncGrades} from '../../dist/game/trades/effects.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {reconcileStory,claimStoryQuest,storyChapterComplete,STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {ensureCampaign,claimCampaignQuest} from '../../dist/game/site-master/campaign.js';
import {CAMPAIGN_QUESTS,NPC_BY_ID,NPCS} from '../../dist/game/site-master/campaign-catalog.js';
import {campaignPanel,campaignControls} from '../../dist/ui/campaign-views.js';

export const NORTH_SEA_TIME=1796971200000;
export const NORTH_SEA_REGIONS=Object.freeze(['glacier','shadow','sea']);
export const NORTH_SEA_NPC_IDS=Object.freeze(NPCS.filter(n=>NORTH_SEA_REGIONS.includes(n.id.split('.')[2])).map(n=>n.id));
const pinStore={ids:()=>[]};
export function northSeaTargetQuest(id){return CAMPAIGN_QUESTS.find(q=>q.kind==='main'&&q.event==='npcTalked'&&q.targetId===id)||CAMPAIGN_QUESTS.find(q=>q.kind==='side'&&q.event==='npcTalked'&&q.targetId===id)||null;}
export function northSeaNpcCharacter(id){
 assert(NORTH_SEA_NPC_IDS.includes(id));const npc=NPC_BY_ID[id],region=id.split('.')[2],role=id.split('.')[3],quest=northSeaTargetQuest(id);
 const c=createCharacter({name:'Ghi chép phương bắc',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'npc-north-sea-r20-'+region+'-'+role},NORTH_SEA_TIME);
 c.id='qa-npc-north-sea-r20-'+region+'-'+role;c.training=false;c.autoBreak=false;c.stage=40;c.realmLevel=migratedLevel(40);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={northSeaNpc:['keep',id,8,3]};
 reconcileStory(c,c.lastAt);ensureCampaign(c);
 // Provision earlier objective progress, then use each canonical claim to
 // earn prerequisite/chapter proofs. This is fixture setup, not natural play.
 for(let realm=0;realm<npc.realm;realm++){
  for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
  for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===realm)){c.missions.campaign.progress[q.id]=q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);}
  assert(storyChapterComplete(c,realm));
 }
 visit(c,region,c.lastAt);
 for(const q of STORY_QUESTS.filter(q=>q.realm===npc.realm)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
 if(quest)for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind===quest.kind&&q.realm===npc.realm)){
  if(q.id===quest.id)break;c.missions.campaign.progress[q.id]=q.goal;if(q.event==='deliverItems')c.inventory[q.targetId]=(c.inventory[q.targetId]||0)+q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);
 }
 return readSave(c);
}
export function northSeaNpcWriter(initial){
 let row={current:readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);ensureOptimization(c,c.lastAt);const valid=readSave(c);row={current:valid,backup:old,revision:row.revision+1};return {c:structuredClone(valid),value,revision:row.revision};
 }};
}
export async function northSeaNpcTrace(id){
 const initial=northSeaNpcCharacter(id),npc=NPC_BY_ID[id],quest=northSeaTargetQuest(id),writer=northSeaNpcWriter(initial);await writer.edit(initial.id,()=>{});
 let live=writer.row.current,writes=0;const states=[],dialogs=[],panels=[],notices=[],routes=[],ctx={masterRealm:npc.realm};
 const capture=label=>{const before=structuredClone(live),html=campaignPanel(live,{...ctx,questPinStore:pinStore});assert.deepEqual(live,before);states.push({label,row:writer.row});panels.push({label,html});};
 const ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const out=await settleSlot(writer.edit,initial.id,live.lastAt,false,fn);live=out.c;writes++;return out.value.result;},refresh(){},show:(html,kind)=>dialogs.push({html,kind}),notify:message=>notices.push(message),go:route=>routes.push(route),pinStore});
 capture('before-visit');await ui.handle('campaignVisit:'+npc.areaId);capture('after-visit');await ui.handle('campaignTalk:'+id);capture('after-talk');
 const once=structuredClone(live);await ui.handle('campaignTalk:'+id);assert.deepEqual(live,once);capture('after-repeat-talk');
 let questReward=0;
 if(quest){const stones=BigInt(live.stones);await ui.handle('campaignClaim:'+quest.id);questReward=Number(BigInt(live.stones)-stones);assert.equal(questReward,quest.rewardStones);capture('after-claim');const claimed=structuredClone(live);await ui.handle('campaignClaim:'+quest.id);assert.deepEqual(live,claimed);capture('after-claim-replay');}
 return {npcId:id,questId:quest?.id||null,questReward,states,dialogs,panels,notices,routes,writes};
}
