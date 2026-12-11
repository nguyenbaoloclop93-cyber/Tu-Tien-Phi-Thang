import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,claimCampaignQuest} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {storyPanel,siteMasterControls} from '../dist/ui/site-master-views.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
import {SEVEN_CHAPTERS,sevenChapterBaseline as baseline,sevenChapterDigest as digest,assertSevenChapterPreservation,beforeSevenChapterText} from './helpers/seven-chapter-contract.js';
import {beforeCombinedSideText} from './helpers/combined-side-story-contract.js';

const T=1796967600000,all=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
const occurrences=(html,value)=>html.split(value).length-1;
const pad=realm=>String(realm).padStart(2,'0');
function legacy(c,realm){for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert.equal(claimStoryQuest(c,q.id,T).claimed,true);}}
function extension(c,realm){for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert.equal(claimCampaignQuest(c,q.id,T).claimed,true);}}
function make(realm){
 const c=createCharacter({name:'Ký sự bảy chương',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'seven-chapters-'+realm},T);
 c.stage=baseline.selectedBefore.find(q=>q.realm===realm&&!q.kind).legacyMinStage;c.realmLevel=migratedLevel(c.stage);c.extensionForFuture={keep:['seven-chapters',8,3]};
 assert.deepEqual(readSave(c),c);reconcileStory(c,T);ensureCampaign(c);
 // Prior progress is a synthetic prerequisite. Every chapter proof and reward
 // still uses the canonical claim owners; natural progression is not asserted.
 for(let r=0;r<realm;r++){legacy(c,r);extension(c,r);assert(storyChapterComplete(c,r));}
 assert.deepEqual(readSave(c),c);return c;
}

test('reused140 text records retain550 mechanics,410 full outside rows,our80 earlier mains and200 NPCs',()=>{
 assertSevenChapterPreservation();
 assert.equal(all.filter(q=>!q.kind||q.kind==='main').length,220);assert.equal(all.filter(q=>q.kind==='side').length,330);
});

test('seven literal modules reuse exact native-source bytes while old narrative modules and historical goldens stay immutable',()=>{
 for(const row of [...baseline.reusedModuleFiles,...baseline.historicalFixtures,...baseline.preservedSources.filter(x=>x.path.endsWith('-story-copy.js'))]){
  const bytes=fs.readFileSync(new URL('../'+row.path,import.meta.url));assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
});

test('historical projection refuses unverified gameplay,priorValley or scopedtext changes before normalization',()=>{
 const selected=all.find(q=>q.id===baseline.scopeIds[0]);
 assert.throws(()=>beforeSevenChapterText([{...selected,goal:selected.goal+1}]),/projection requires/);
 for(const mutate of [rows=>{rows.find(q=>q.id===selected.id).rewardStones++;},rows=>{rows.find(q=>q.id==='v31.quest.03.01').desc+=' changed';},rows=>{rows.find(q=>q.id===selected.id).desc+=' changed';}]){
  const changed=structuredClone(all);mutate(changed);assert.throws(()=>assertSevenChapterPreservation(changed));
 }
 const restored=beforeSevenChapterText(all),old=new Map(baseline.selectedBefore.map(q=>[q.id,q])),beforeSides=beforeCombinedSideText(all);
 for(const row of restored)assert.deepEqual(row,old.get(row.id)||beforeSides.find(q=>q.id===row.id));
});

for(const chapter of SEVEN_CHAPTERS){
 const {realm,areaId,text,reward}=chapter,label=AREAS[areaId].name,rows=all.filter(q=>Object.hasOwn(text,q.id));
 test(label+': twenty real IDs have compact distinct prose bound to canonical targets and trial conditions',()=>{
  assert.equal(rows.length,20);assert.equal(new Set(rows.map(q=>q.desc)).size,20);
  assert.deepEqual(Object.keys(text),baseline.scopeIds.filter(id=>baseline.selectedBefore.find(q=>q.id===id).realm===realm));
  const earlier=new Set(all.filter(q=>q.realm<realm).map(q=>q.desc).filter(Boolean));
  for(const q of rows){
   assert.equal(q.realm,realm);assert.equal(q.areaId,areaId);assert(!q.kind||q.kind==='main');assert(Object.isFrozen(q));assert(Object.isFrozen(text[q.id]));
   assert.equal(q.desc,text[q.id].desc);assert(q.desc.length>=60&&q.desc.length<=150,q.id);assert(!earlier.has(q.desc));
   const old=baseline.selectedBefore.find(x=>x.id===q.id);
   if(!q.kind){assert.equal(q.objective,old.objective);assert.equal(q.nameVi,undefined);}else{assert.equal(q.nameVi,text[q.id].nameVi);assert(q.nameVi.length<=40);}
   if(q.event==='npcTalked'){const n=NPC_BY_ID[q.targetId];assert(q.desc.includes(n.nameVi),q.id);assert(q.desc.includes(AREAS[n.areaId].name),q.id);}
   if(q.event==='areaEntered')assert(q.desc.includes(AREAS[q.targetId].name),q.id);
   if(q.event.includes('Defeated')){assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);if([2,3].includes(q.goal))assert(q.desc.toLowerCase().includes(q.goal===2?'hai ':'ba '),q.id);}
   if(q.event==='trialCompleted'){const trial=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(ENEMIES[trial.enemyId].name));assert(q.desc.includes(AREAS[trial.areaId].name));if(trial.condition==='time'){assert.equal(trial.timeMs,60000);assert(q.desc.includes('một phút'));}else assert.equal(trial.condition,'win');}
  }
 });
 test(label+': actual story and campaign panels render prose once with unchanged command,reward and pureSave8 state',()=>{
  const c=make(realm),first=rows.find(q=>q.id==='v31.quest.'+pad(realm)+'.01'),before=structuredClone(c),html=storyPanel(c);
  assert.equal(occurrences(html,first.objective),1);assert.equal(occurrences(html,first.desc),1);assert(html.includes('siteStoryClaim:'+first.id));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
  legacy(c,realm);assert.equal(storyChapterComplete(c,realm),false);const q=rows.find(q=>q.id==='master.quest.'+pad(realm)+'.main.05'),npc=NPC_BY_ID[q.targetId],state=structuredClone(c),panel=campaignPanel(c,{masterRealm:realm});
  assert.equal(occurrences(panel,q.nameVi),1);assert.equal(occurrences(panel,q.desc),1);assert(panel.includes('Trò chuyện với '+npc.nameVi+' tại '+AREAS[npc.areaId].name));assert(panel.includes(q.rewardStones+' linh thạch'));assert(panel.includes('campaignClaim:'+q.id));assert.deepEqual(c,state);assert.deepEqual(readSave(c),state);
 });
 test(label+': all20 canonical rewards total'+reward+' stones,main20 completes the chapter and all replays stay write-free',()=>{
  const c=make(realm),stones=BigInt(c.stones);legacy(c,realm);assert.equal(storyChapterComplete(c,realm),false);extension(c,realm);
  assert.equal(rows.reduce((n,q)=>n+q.rewardStones,0),reward);assert.equal(BigInt(c.stones)-stones,BigInt(reward));assert(storyChapterComplete(c,realm));assert.equal(c.missions.story.completedChapters[realm],'master.quest.'+pad(realm)+'.main.20');
  for(let r=0;r<realm;r++)assert.equal(c.missions.story.completedChapters[r],'master.quest.'+pad(r)+'.main.20');
  const before=structuredClone(c),html=storyPanel(c)+campaignPanel(c,{masterRealm:realm});for(const q of rows)assert.equal(occurrences(html,q.desc),1,q.id);
  for(const q of rows)assert.equal((q.kind?claimCampaignQuest:claimStoryQuest)(c,q.id,T).claimed,false);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 });
}

test('fourteen actualUI claim handlers preserve the full canonical direct-handler result across all seven chapters',async()=>{
 for(const {realm}of SEVEN_CHAPTERS){
  const c=make(realm),id='v31.quest.'+pad(realm)+'.01',q=STORY_QUESTS.find(x=>x.id===id);c.missions.story.progress[id]=q.goal;const direct=structuredClone(c);
  const api={get:()=>c,mutate:async fn=>fn(c,T),refresh(){},show(){},notify(){},isDialogOpen:()=>false,ctx:{masterRealm:realm}};
  claimStoryQuest(direct,id,T);assert(await siteMasterControls(api).handle('siteStoryClaim',id));assert.deepEqual(c,direct);assert.deepEqual(readSave(c),direct);
  for(const entry of STORY_QUESTS.filter(x=>x.realm===realm&&x.id!==id)){c.missions.story.progress[entry.id]=entry.goal;claimStoryQuest(c,entry.id,T);}
  const cid='master.quest.'+pad(realm)+'.main.05',cq=CAMPAIGN_QUESTS.find(x=>x.id===cid);c.missions.campaign.progress[cid]=cq.goal;const expected=structuredClone(c);claimCampaignQuest(expected,cid,T);
  assert(await campaignControls(api).handle('campaignClaim:'+cid));assert.deepEqual(c,expected);assert.deepEqual(readSave(c),expected);
 }
});

test('unusual canonical names retain their source morphology rather than invented enemy species',()=>{
 assert.equal(ENEMIES.snowstoat.name,'Bạch Tuyết Điêu');assert(ENEMIES.snowstoat.desc.includes('Chồn tuyết'));assert(SEVEN_CHAPTERS.find(x=>x.areaId==='glacier').text['master.quest.05.main.08'].desc.includes('hai con chồn tuyết'));
 assert.equal(ENEMIES.cloudwarden.name,'Vệ Binh Vân Ngọc');assert(ENEMIES.cloudwarden.desc.includes('Giáp ngọc tự kết'));assert(SEVEN_CHAPTERS.find(x=>x.areaId==='altar').text['v31.quest.10.02'].desc.includes('giáp ngọc tự kết'));
});
