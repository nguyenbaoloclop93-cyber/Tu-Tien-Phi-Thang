import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,claimCampaignQuest} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {VALLEY_QUEST_TEXT} from '../dist/game/site-master/valley-story-copy.js';
import {storyPanel} from '../dist/ui/site-master-views.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';
import {assertValleyQuestPreservation,valleyBaseline} from './helpers/valley-story-contract.js';

const T=1796964300000,occurrences=(html,text)=>html.split(text).length-1;
function claimLegacy(c,realm){for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert.equal(claimStoryQuest(c,q.id,T).claimed,true);}}
function claimExtension(c,realm){for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert.equal(claimCampaignQuest(c,q.id,T).claimed,true);}}
function make(){
 const c=createCharacter({name:'Ký sự Vạn Thú',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'valley-story-copy'},T);
 c.stage=9;c.realmLevel=migratedLevel(c.stage);assert.deepEqual(readSave(c),c);reconcileStory(c,T);ensureCampaign(c);
 // Prior progress is provisioned; every payout and ending proof uses the real
 // handler. This fixture is not evidence of naturally earned progression.
 for(const realm of [0,1,2]){claimLegacy(c,realm);claimExtension(c,realm);assert(storyChapterComplete(c,realm));}
 assert.deepEqual(readSave(c),c);return c;
}

test('valley text preserves550 mechanical records,530 full outside records,60 authored main quests and200 NPCs',()=>{
 assertValleyQuestPreservation();
});

test('twenty existing valley quests receive distinct compact text and keep all four legacy objective labels',()=>{
 assert.deepEqual(Object.keys(VALLEY_QUEST_TEXT),valleyBaseline.scopeIds);
 const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],rows=all.filter(q=>Object.hasOwn(VALLEY_QUEST_TEXT,q.id));
 assert.equal(rows.length,20);assert.equal(new Set(rows.map(q=>q.desc)).size,20);
 const earlier=new Set(all.filter(q=>q.realm<3).map(q=>q.desc).filter(Boolean));
 for(const q of rows){assert.equal(q.realm,3);assert.equal(q.areaId,'valley');assert(!q.kind||q.kind==='main');assert(Object.isFrozen(q));assert(q.desc.length>=60&&q.desc.length<=150,q.id);assert.equal(q.desc,VALLEY_QUEST_TEXT[q.id].desc);assert(!earlier.has(q.desc));}
 for(const previous of valleyBaseline.selectedBefore.filter(q=>!q.kind)){const q=rows.find(q=>q.id===previous.id);assert.equal(q.objective,previous.objective);assert.equal(q.nameVi,undefined);}
 for(const q of rows.filter(q=>q.kind)){assert.equal(q.nameVi,VALLEY_QUEST_TEXT[q.id].nameVi);assert(q.nameVi.length<=40);assert(!q.nameVi.endsWith(' · Vạn Thú Cốc'));}
});

test('valley prose agrees with canonical NPC locations,enemies,counts and actual trial requirements',()=>{
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>Object.hasOwn(VALLEY_QUEST_TEXT,q.id)),byId=new Map(rows.map(q=>[q.id,q]));
 for(const q of rows.filter(q=>q.event==='npcTalked')){const npc=NPC_BY_ID[q.targetId];assert(q.desc.includes(npc.nameVi),q.id);assert(q.desc.includes(AREAS[npc.areaId].name),q.id);}
 for(const q of rows.filter(q=>q.event==='areaEntered'))assert(q.desc.includes(AREAS[q.targetId].name),q.id);
 for(const q of rows.filter(q=>q.event.includes('Defeated')))assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);
 const snakes=byId.get('v31.quest.03.02');assert.equal(snakes.goal,3);assert(snakes.desc.includes('Ba Xà Rêu Lục'));
 for(const id of ['master.quest.03.main.08','master.quest.03.main.12']){assert.equal(byId.get(id).goal,2);assert(byId.get(id).desc.includes('hai con'));}
 for(const id of ['master.quest.03.main.15','master.quest.03.main.18']){const q=byId.get(id),t=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(ENEMIES[t.enemyId].name));assert(q.desc.includes(AREAS[t.areaId].name));}
 const scout=TRIAL_BY_ID[byId.get('master.quest.03.main.15').targetId];assert.equal(scout.condition,'win');
 const swift=byId.get('master.quest.03.main.18');assert.equal(TRIAL_BY_ID[swift.targetId].timeMs,60000);assert.equal(TRIAL_BY_ID[swift.targetId].condition,'time');assert(swift.desc.includes('một phút'));
});

test('actual story rendering shows the valley objective and description once without altering Save8',()=>{
 const c=make(),q=STORY_QUESTS.find(q=>q.id==='v31.quest.03.01'),before=structuredClone(c),html=storyPanel(c);
 assert.equal(occurrences(html,q.objective),1);assert.equal(occurrences(html,VALLEY_QUEST_TEXT[q.id].desc),1);assert(html.includes('siteStoryClaim:'+q.id));assert(html.includes('Đến Vạn Thú Cốc'));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('actual campaign rendering retains the canonical valley target,reward and claim command',()=>{
 const c=make();claimLegacy(c,3);assert.equal(storyChapterComplete(c,3),false);assert.deepEqual(readSave(c),c);
 const q=CAMPAIGN_QUESTS.find(q=>q.id==='master.quest.03.main.05'),before=structuredClone(c),html=campaignPanel(c,{masterRealm:3});
 assert.equal(occurrences(html,VALLEY_QUEST_TEXT[q.id].nameVi),1);assert.equal(occurrences(html,VALLEY_QUEST_TEXT[q.id].desc),1);assert(html.includes('Trò chuyện với Mạc An tại Bờ Trạch Lộ'));assert(html.includes(q.rewardStones+' linh thạch'));assert(html.includes('campaignClaim:'+q.id));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('all20 valley claims keep612 stones,the main20 ending proof,earlier rights and replay refusal',()=>{
 const c=make(),stones=BigInt(c.stones);claimLegacy(c,3);assert.equal(storyChapterComplete(c,3),false);claimExtension(c,3);
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>q.realm===3&&(!q.kind||q.kind==='main'));
 assert.equal(rows.reduce((n,q)=>n+q.rewardStones,0),612);assert.equal(BigInt(c.stones)-stones,612n);assert(storyChapterComplete(c,3));assert.equal(c.missions.story.completedChapters[3],'master.quest.03.main.20');
 for(const realm of [0,1,2])assert.equal(c.missions.story.completedChapters[realm],'master.quest.0'+realm+'.main.20');assert.deepEqual(readSave(c),c);
 const before=structuredClone(c),html=storyPanel(c)+campaignPanel(c,{masterRealm:3});for(const q of rows)assert.equal(occurrences(html,VALLEY_QUEST_TEXT[q.id].desc),1);
 for(const q of rows)assert.equal((q.kind?claimCampaignQuest:claimStoryQuest)(c,q.id,T).claimed,false);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
