import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave,previewImport} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {visit,startBattle} from '../dist/game/combat.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,NPC_BY_ID,TRIAL_BY_ID,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';
import {ensureCampaign,reconcileCampaign,talkToNpc,claimCampaignQuest,campaignProgress,startWorldTrial} from '../dist/game/site-master/campaign.js';
import {missionReward} from '../dist/game/site-master/mission-rewards.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {FOREST_SIDE_QUEST_TEXT,withForestSideQuestText} from '../dist/game/site-master/forest-side-story-copy.js';
import {forestSideBaseline,assertForestSidePreservation,beforeForestSideText} from './helpers/forest-side-story-contract.js';

const T=1796960400000,rows=CAMPAIGN_QUESTS.filter(q=>q.kind==='side'&&q.realm===1),all=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
const occurrences=(s,x)=>s.split(x).length-1;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function make(){
 const c=createCharacter({name:'Ký sự phụ Hắc Phong',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'forest-side-story'},T);
 c.training=false;c.stage=40;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.extensionForFuture={forestSide:true,keep:[8,3]};reconcileStory(c,T);ensureCampaign(c);
 // Earlier chapter progress is synthetic setup. Claims and ending owner are
 // canonical; this test does not claim natural progression balance.
 for(const q of STORY_QUESTS.filter(q=>q.realm===0)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,T).claimed);}
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===0&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert(claimCampaignQuest(c,q.id,T).claimed);}
 visit(c,'forest',T);reconcileStory(c,T);assert(claimStoryQuest(c,'v31.quest.01.01',T).claimed);
 assert.deepEqual(readSave(c),c);return c;
}
function beat(c,id){
 visit(c,'forest',c.lastAt);startBattle(c,id,c.lastAt);advance(c,c.lastAt+90000);reconcileCampaign(c,c.lastAt);
 assert.equal(c.battle,null);assert.equal(c.journey.lastFight.id,id);assert.equal(c.journey.lastFight.result,'win');assert.deepEqual(readSave(c),c);
}
function complete(c,q){
 if(q.event==='npcTalked'){visit(c,NPC_BY_ID[q.targetId].areaId,c.lastAt);talkToNpc(c,q.targetId,c.lastAt);}
 else if(q.event==='areaEntered'){visit(c,q.targetId,c.lastAt);reconcileCampaign(c,c.lastAt);}
 else if(q.event==='enemyDefeated')for(let i=0;i<q.goal;i++)beat(c,q.targetId);
 else if(q.event==='deliverItems'){c.inventory[q.targetId]=(c.inventory[q.targetId]||0)+q.goal;}
 else if(q.event==='trialCompleted'){
  const target=WORLD_TRIALS.findIndex(x=>x.id===q.targetId);
  for(const trial of WORLD_TRIALS.filter((x,i)=>x.realm===1&&i<=target)){
   if(c.missions.campaign.trials[trial.id]?.completed)continue;
   startWorldTrial(c,trial.id,startBattle,visit,c.lastAt);advance(c,c.lastAt+90000);reconcileCampaign(c,c.lastAt);
   assert.equal(c.missions.campaign.trials[trial.id].completed,true,trial.id);assert.deepEqual(readSave(c),c);
  }
 }
 assert.equal(campaignProgress(c).find(x=>x.id===q.id).ready,true,q.id);
}
function prepared(q){
 const c=make();let prior=q.prerequisite;
 while(prior?.startsWith('master.quest.01.side.')){const p=rows.find(x=>x.id===prior);c.missions.campaign.progress[p.id]=p.goal;c.missions.campaign.claimed[p.id]=true;prior=p.prerequisite;}
 if(q.event==='deliverItems')c.inventory[q.targetId]=q.goal+5;
 else c.missions.campaign.progress[q.id]=q.goal;
 assert.deepEqual(readSave(c),c);return c;
}

test('forest side copy changes only30 approved rows and retains550 mechanics,220 main texts,300 other sides and200 NPCs',()=>{
 assertForestSidePreservation();assert.deepEqual(beforeForestSideText(rows),forestSideBaseline.selectedBefore);
});

test('all30 forest side descriptions identify the actual target, amount, location and timed final trial',()=>{
 assert.equal(rows.length,30);assert.equal(new Set(rows.map(q=>q.nameVi)).size,30);assert.equal(new Set(rows.map(q=>q.desc)).size,30);
 for(const q of rows){
  assert.deepEqual({nameVi:q.nameVi,desc:q.desc},FOREST_SIDE_QUEST_TEXT[q.id]);assert(Object.isFrozen(q));assert(q.nameVi.length<=40);assert(q.desc.length>=100&&q.desc.length<=240,q.id);
  assert(!/[<>]|TODO|placeholder/i.test(q.desc));
  if(q.event==='npcTalked'){assert(q.desc.includes(NPC_BY_ID[q.targetId].nameVi),q.id);assert(q.desc.includes(AREAS[NPC_BY_ID[q.targetId].areaId].name),q.id);}
  if(q.event==='areaEntered')assert(q.desc.includes(AREAS[q.targetId].name),q.id);
  if(q.event==='enemyDefeated')assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);
  if(q.event==='deliverItems'){assert.equal(q.targetId,'mat03');assert(q.desc.includes(GOODS.mat03.name),q.id);}
  if(q.event==='trialCompleted'){const trial=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(trial.nameVi.split(' · ')[0]));assert(q.desc.includes(ENEMIES[trial.enemyId].name));assert(q.desc.includes(AREAS[trial.areaId].name));}
 }
 for(const [n,word] of [[3,'hai'],[9,'ba'],[15,'bốn'],[21,'năm'],[27,'sáu'],[4,'một'],[10,'hai'],[16,'ba'],[22,'bốn'],[28,'năm']])assert(rows[n-1].desc.includes(word),String(n));
 assert.equal(TRIAL_BY_ID[rows[28].targetId].timeMs,75000);assert(rows[28].desc.includes('75 giây'));
 for(const n of [6,12,18,24,30])assert.notEqual(rows[n-1].npcId,rows[n-1].targetId);
});

test('the forest text wrapper preserves unknown records and the strict historical projection rejects unreviewed changes',()=>{
 for(const id of ['unknown','__proto__','constructor','master.quest.00.side.01']){const unknown=Object.freeze({id,goal:2});assert.equal(withForestSideQuestText(unknown),unknown);}
 for(const mutate of [a=>a.find(q=>q.id===rows[0].id).rewardStones++,a=>a.find(q=>q.id===rows[0].id).desc+=' changed',a=>a.find(q=>q.id==='master.quest.00.side.01').desc='unreviewed',a=>a[0].desc+=' changed']){
  const changed=structuredClone(all);mutate(changed);assert.throws(()=>assertForestSidePreservation(changed));
 }
 const changedNPC=structuredClone(NPCS);changedNPC[0].dialogue[0]+=' changed';assert.throws(()=>assertForestSidePreservation(all,changedNPC));
});

test('all30 forest side claims use real talk, visit, battle and trial owners with exact rewards and no replay payout',()=>{
 const c=make(),costs=[],rewards=[];
 for(const q of rows){
  complete(c,q);const initial=structuredClone(c),html=campaignPanel(c,{masterRealm:1,questPinStore:{ids:()=>[]}});
  assert.equal(occurrences(html,esc(q.desc)),1,q.id+' active prose');assert.deepEqual(c,initial);
  const before=BigInt(c.stones),inventory=c.inventory[q.targetId]||0,expected=missionReward(c,q.rewardStones);
  assert.equal(claimCampaignQuest(c,q.id,c.lastAt).rewardStones,expected);assert.equal(BigInt(c.stones)-before,BigInt(expected));rewards.push(expected);
  if(q.event==='deliverItems'){assert.equal(c.inventory[q.targetId]||0,inventory-q.goal);costs.push(q.goal);}
  assert.deepEqual(readSave(c),c);const once=structuredClone(c);assert.equal(claimCampaignQuest(c,q.id,c.lastAt).claimed,false);assert.deepEqual(c,once);
 }
 assert.equal(rewards.reduce((a,b)=>a+b,0),355);assert.equal(costs.reduce((a,b)=>a+b,0),15);
 const before=structuredClone(c),html=campaignPanel(c,{masterRealm:1,questPinStore:{ids:()=>[]}});
 for(const q of rows){assert.equal(occurrences(html,esc(q.desc)),1,q.id+' completed prose');assert(c.missions.campaign.claimed[q.id]);}
 assert.deepEqual(c,before);assert.equal(c.missions.story.completedChapters[1],undefined);assert.equal(c.missions.story.completedChapters[0],'master.quest.00.main.20');
 const preview=previewImport(JSON.stringify(c));assert.deepEqual(preview.character,c);assert.equal(preview.toVersion,8);assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
});

test('future chain steps, insufficient deliveries and protected Mộc Tâm keep every state byte and RNG intact',()=>{
 for(const q of rows.filter(x=>x.prerequisite.startsWith('master.quest.01.side.'))){const c=make(),before=structuredClone(c);assert.throws(()=>claimCampaignQuest(c,q.id,T));assert.deepEqual(c,before);}
 for(const q of rows.filter(x=>x.event==='deliverItems')){
  for(const kind of ['insufficient','lock','star','reserve']){
   const c=prepared(q);if(kind==='insufficient'){if(q.goal===1)delete c.inventory.mat03;else c.inventory.mat03=q.goal-1;}
   if(kind==='lock')c.journey.locked.mat03=true;
   if(kind==='star'){c.journey.bagStars??={};c.journey.bagStars.mat03=true;}
   if(kind==='reserve')c.optimization.automation.budget.itemReserve.mat03=6;
   assert.doesNotThrow(()=>readSave(c),q.id+' '+kind+' valid fixture');assert.deepEqual(readSave(c),c);const before=structuredClone(c);assert.throws(()=>claimCampaignQuest(c,q.id,T),q.id+' '+kind);assert.deepEqual(c,before);
  }
  const boundary=prepared(q);boundary.optimization.automation.budget.itemReserve.mat03=5;assert(claimCampaignQuest(boundary,q.id,T).claimed);assert.equal(boundary.inventory.mat03,5);assert.deepEqual(readSave(boundary),boundary);
 }
 // mat03 is a base good, not a tradeGoods favorite key. Do not present an
 // invalid synthetic trade favorite as a supported player save.
 const invalidFavorite=prepared(rows[3]);invalidFavorite.trades.favorite.mat03=true;assert.throws(()=>readSave(invalidFavorite));
});

test('actual quest controller and direct canonical claims yield identical saves for every forest side event kind',async()=>{
 for(const event of ['npcTalked','areaEntered','enemyDefeated','deliverItems','trialCompleted']){
  const q=rows.find(x=>x.event===event);let c=prepared(q);const direct=structuredClone(c);claimCampaignQuest(direct,q.id,T);let writes=0;
  const ui=campaignControls({ctx:{},get:()=>c,mutate:async fn=>{const draft=structuredClone(c);fn(draft,T);c=readSave(draft);writes++;},refresh:()=>{},show:()=>{},notify:()=>{},go:()=>{}});
  assert.equal(await ui.handle('campaignClaim:'+q.id),true);assert.equal(writes,1);assert.deepEqual(c,direct);const once=structuredClone(c);await ui.handle('campaignClaim:'+q.id);assert.deepEqual(c,once);
 }
});
