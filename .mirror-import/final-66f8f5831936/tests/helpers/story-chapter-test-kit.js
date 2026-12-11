import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,claimCampaignQuest} from '../../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {storyPanel} from '../../dist/ui/site-master-views.js';
import {campaignPanel} from '../../dist/ui/campaign-views.js';

// Reuse the same integration checks for separately authored chapter modules.
// Each chapter supplies its immutable pre-edit baseline and literal reward.
export function registerChapterTextTests({realm,areaId,text,baseline,preserve,reward}){
 const T=1796964300000,pad=String(realm).padStart(2,'0'),label=AREAS[areaId].name;
 const occurrences=(html,value)=>html.split(value).length-1;
 const currentRows=()=>[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>Object.hasOwn(text,q.id));
 function legacy(c,r){for(const q of STORY_QUESTS.filter(q=>q.realm===r)){c.missions.story.progress[q.id]=q.goal;assert.equal(claimStoryQuest(c,q.id,T).claimed,true);}}
 function extension(c,r){for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===r&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert.equal(claimCampaignQuest(c,q.id,T).claimed,true);}}
 function make(){
  const c=createCharacter({name:'Ký sự chương '+realm,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:areaId+'-story-copy'},T);
  c.stage=baseline.selectedBefore[0].legacyMinStage;c.realmLevel=migratedLevel(c.stage);assert.deepEqual(readSave(c),c);reconcileStory(c,T);ensureCampaign(c);
  // Synthetic prior progress; every reward and chapter proof uses its owner.
  for(let r=0;r<realm;r++){legacy(c,r);extension(c,r);assert(storyChapterComplete(c,r));}
  assert.deepEqual(readSave(c),c);return c;
 }
 test(label+': all550 mechanics,530 outside rows,prior authored texts and200 NPCs remain exact',()=>preserve());
 test(label+': twenty existing IDs have distinct compact prose and unchanged legacy objectives',()=>{
  assert.deepEqual(Object.keys(text),baseline.scopeIds);const rows=currentRows();assert.equal(rows.length,20);assert.equal(new Set(rows.map(q=>q.desc)).size,20);
  const previous=new Set([...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>q.realm<realm).map(q=>q.desc).filter(Boolean));
  for(const q of rows){assert.equal(q.realm,realm);assert.equal(q.areaId,areaId);assert(!q.kind||q.kind==='main');assert(Object.isFrozen(q));assert(q.desc.length>=60&&q.desc.length<=150,q.id);assert.equal(q.desc,text[q.id].desc);assert(!previous.has(q.desc));}
  for(const old of baseline.selectedBefore.filter(q=>!q.kind)){const q=rows.find(q=>q.id===old.id);assert.equal(q.objective,old.objective);assert.equal(q.nameVi,undefined);}
  for(const q of rows.filter(q=>q.kind)){assert.equal(q.nameVi,text[q.id].nameVi);assert(q.nameVi.length<=40);assert(!q.nameVi.endsWith(' · '+label));}
 });
 test(label+': prose follows actual NPCs,locations,enemies,counts and the two trial conditions',()=>{
  const rows=currentRows();
  for(const q of rows.filter(q=>q.event==='npcTalked')){const npc=NPC_BY_ID[q.targetId];assert(q.desc.includes(npc.nameVi),q.id);assert(q.desc.includes(AREAS[npc.areaId].name),q.id);}
  for(const q of rows.filter(q=>q.event==='areaEntered'))assert(q.desc.includes(AREAS[q.targetId].name),q.id);
  for(const q of rows.filter(q=>q.event.includes('Defeated'))){assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);if(q.goal===3)assert(q.desc.toLowerCase().includes('ba '),q.id);if(q.goal===2)assert(q.desc.toLowerCase().includes('hai '),q.id);}
  for(const q of rows.filter(q=>q.event==='trialCompleted')){const t=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(ENEMIES[t.enemyId].name));assert(q.desc.includes(AREAS[t.areaId].name));if(t.condition==='time'){assert.equal(t.timeMs,60000);assert(q.desc.includes('một phút'));}else assert.equal(t.condition,'win');}
 });
 test(label+': real story view is pure and shows the canonical objective with new prose once',()=>{
  const c=make(),q=STORY_QUESTS.find(q=>q.id==='v31.quest.'+pad+'.01'),before=structuredClone(c),html=storyPanel(c);
  assert.equal(occurrences(html,q.objective),1);assert.equal(occurrences(html,text[q.id].desc),1);assert(html.includes('siteStoryClaim:'+q.id));assert(html.includes('Đến '+label));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 });
 test(label+': real campaign view keeps the canonical target,reward and claim command',()=>{
  const c=make();legacy(c,realm);assert.equal(storyChapterComplete(c,realm),false);const q=CAMPAIGN_QUESTS.find(q=>q.id==='master.quest.'+pad+'.main.05'),npc=NPC_BY_ID[q.targetId],before=structuredClone(c),html=campaignPanel(c,{masterRealm:realm});
  assert.equal(occurrences(html,text[q.id].nameVi),1);assert.equal(occurrences(html,text[q.id].desc),1);assert(html.includes('Trò chuyện với '+npc.nameVi+' tại '+AREAS[npc.areaId].name));assert(html.includes(q.rewardStones+' linh thạch'));assert(html.includes('campaignClaim:'+q.id));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 });
 test(label+': real20 claims keep'+reward+' stones,the main20 proof,prior rights and replay refusal',()=>{
  const c=make(),stones=BigInt(c.stones);legacy(c,realm);assert.equal(storyChapterComplete(c,realm),false);extension(c,realm);const rows=currentRows();
  assert.equal(rows.reduce((n,q)=>n+q.rewardStones,0),reward);assert.equal(BigInt(c.stones)-stones,BigInt(reward));assert(storyChapterComplete(c,realm));assert.equal(c.missions.story.completedChapters[realm],'master.quest.'+pad+'.main.20');
  for(let r=0;r<realm;r++)assert.equal(c.missions.story.completedChapters[r],'master.quest.'+String(r).padStart(2,'0')+'.main.20');assert.deepEqual(readSave(c),c);
  const before=structuredClone(c),html=storyPanel(c)+campaignPanel(c,{masterRealm:realm});for(const q of rows)assert.equal(occurrences(html,text[q.id].desc),1);
  for(const q of rows)assert.equal((q.kind?claimCampaignQuest:claimStoryQuest)(c,q.id,T).claimed,false);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 });
}
