import assert from 'node:assert/strict';
import {createCharacter,advance} from '../../dist/game/engine.js';
import {stats} from '../../dist/game/stats.js';
import {readSave} from '../../dist/game/storage.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {visit,startBattle} from '../../dist/game/combat.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPC_BY_ID,WORLD_TRIALS} from '../../dist/game/site-master/campaign-catalog.js';
import {ensureCampaign,reconcileCampaign,talkToNpc,startWorldTrial,claimCampaignQuest,campaignProgress} from '../../dist/game/site-master/campaign.js';
import {ENEMIES} from '../../dist/game/world.js';

export const ALTAR_SIDE_TIME=1796967600000;
export const ALTAR_SIDE_REGION=Object.freeze({realm:10,areaId:'altar',materialId:'mat20',firstQuestId:'v31.quest.10.01',rewardStones:1075});
export const ALTAR_SIDE_ROWS=CAMPAIGN_QUESTS.filter(q=>q.kind==='side'&&q.realm===ALTAR_SIDE_REGION.realm);
export function altarSideCharacter(){
 const c=createCharacter({name:'Việc nhỏ trước đài',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'altar-side-r18'},ALTAR_SIDE_TIME);
 c.id='qa-altar-side-r18';c.training=false;c.autoBreak=false;c.stage=40;c.realmLevel=migratedLevel(40);c.inventory.mat20=100;c.stones='10000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={altarSide:['keep',8,3]};
 reconcileStory(c,c.lastAt);ensureCampaign(c);
 // Prior chapter objectives are provisioned setup, but every claim and earned
 // chapter proof comes from the canonical owner. No side claim is prefilled.
 for(const realm of [0,1,2,3,4,5,6,7,8,9]){
  for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
  for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===realm)){c.missions.campaign.progress[q.id]=q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);}
  assert(storyChapterComplete(c,realm));
 }
 visit(c,ALTAR_SIDE_REGION.areaId,c.lastAt);assert(claimStoryQuest(c,ALTAR_SIDE_REGION.firstQuestId,c.lastAt).claimed);return readSave(c);
}
function finishFight(c){
 const receipt=c.battle.receipt;let steps=0;
 while(c.battle&&steps++<90)advance(c,c.lastAt+1000,false);
 assert(!c.battle,'Provisioned altar fight exceeded90steps');assert.equal(c.journey.lastFight.result,'win');assert.equal(c.journey.lastFight.receipt,receipt);
 reconcileCampaign(c,c.lastAt);assert.deepEqual(readSave(c),c);return receipt;
}
export function prepareAltarSideObjective(c,q){
 const events=[];
 if(q.event==='npcTalked'){const npc=NPC_BY_ID[q.targetId];visit(c,npc.areaId,c.lastAt);talkToNpc(c,npc.id,c.lastAt);events.push({event:q.event,id:npc.id,areaId:npc.areaId});}
 else if(q.event==='areaEntered'){visit(c,q.targetId,c.lastAt);reconcileCampaign(c,c.lastAt);events.push({event:q.event,id:q.targetId});}
 else if(q.event==='enemyDefeated'){
  visit(c,ENEMIES[q.targetId].area,c.lastAt);for(let i=0;i<q.goal;i++){startBattle(c,q.targetId,c.lastAt);events.push({event:q.event,id:q.targetId,receipt:finishFight(c)});}
 }else if(q.event==='trialCompleted'){
  for(const trial of WORLD_TRIALS.filter(x=>x.realm===ALTAR_SIDE_REGION.realm)){
   if(!c.missions.campaign.trials[trial.id]?.completed){startWorldTrial(c,trial.id,startBattle,visit,c.lastAt);events.push({event:q.event,id:trial.id,receipt:finishFight(c)});}
   if(trial.id===q.targetId)break;
  }
  reconcileCampaign(c,c.lastAt);
 }else assert.equal(q.event,'deliverItems');
 assert.deepEqual(readSave(c),c);assert(campaignProgress(c).find(x=>x.id===q.id).ready,q.id+' should be ready after its canonical objective');return events;
}
export function completeAltarSideThrough(stop=30){
 const c=altarSideCharacter(),receipts=[],events=[];
 for(const q of ALTAR_SIDE_ROWS.slice(0,stop)){events.push(...prepareAltarSideObjective(c,q));const quote=campaignProgress(c).find(x=>x.id===q.id),before=BigInt(c.stones),receipt=claimCampaignQuest(c,q.id,c.lastAt);assert(receipt.claimed);assert.equal(receipt.rewardStones,quote.rewardStones);assert.equal(BigInt(c.stones)-before,BigInt(quote.rewardStones));receipts.push(receipt);assert.deepEqual(readSave(c),c);}
 return {c,receipts,events};
}
