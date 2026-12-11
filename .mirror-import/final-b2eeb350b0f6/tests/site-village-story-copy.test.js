import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,claimCampaignQuest} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {VILLAGE_QUEST_TEXT} from '../dist/game/site-master/village-story-copy.js';
import {storyPanel} from '../dist/ui/site-master-views.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';
import {assertVillageQuestPreservation,villageBaseline} from './helpers/village-story-contract.js';

const T=1796956800000;
const make=()=>createCharacter({name:'Ký sự Thanh Vân',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'village-story-copy'},T);
function claimLegacy(c){reconcileStory(c,T);for(const q of STORY_QUESTS.filter(q=>q.realm===0)){c.missions.story.progress[q.id]=q.goal;claimStoryQuest(c,q.id,T);}ensureCampaign(c);assert.deepEqual(readSave(c),c);}
const occurrences=(html,text)=>html.split(text).length-1;

test('the historical village contract survives the separately verified forest text delta with all550 gameplay records and200 NPCs preserved',()=>{
 assertVillageQuestPreservation();
});

test('exactly20 existing main IDs gain compact distinct prose, with all four legacy objectives unchanged',()=>{
 assert.deepEqual(Object.keys(VILLAGE_QUEST_TEXT),villageBaseline.scopeIds);
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>Object.hasOwn(VILLAGE_QUEST_TEXT,q.id));
 assert.equal(rows.length,20);assert.equal(new Set(rows.map(q=>q.desc)).size,20);
 for(const q of rows){assert.equal(q.realm,0);assert.equal(q.areaId,'village');assert(!q.kind||q.kind==='main');assert(Object.isFrozen(q));assert(q.desc.length>=60&&q.desc.length<=150,q.id);assert.equal(q.desc,VILLAGE_QUEST_TEXT[q.id].desc);}
 for(const before of villageBaseline.selectedBefore.filter(q=>!q.kind)){const current=rows.find(q=>q.id===before.id);assert.equal(current.objective,before.objective);assert.equal(current.nameVi,undefined);}
 for(const q of rows.filter(q=>q.kind)){assert.equal(q.nameVi,VILLAGE_QUEST_TEXT[q.id].nameVi);assert(q.nameVi.length<=40);assert(!q.nameVi.endsWith(' · Thanh Vân Thôn'));}
});

test('village prose names actual objective NPCs and keeps the existing timed trial and chapter endpoint',()=>{
 const selected=CAMPAIGN_QUESTS.filter(q=>Object.hasOwn(VILLAGE_QUEST_TEXT,q.id));
 for(const q of selected.filter(q=>q.event==='npcTalked'))assert(q.desc.includes(NPC_BY_ID[q.targetId].nameVi),q.id);
 const swift=selected.find(q=>q.id==='master.quest.00.main.18');assert.equal(swift.targetId,'master.trial.village.swift');assert.equal(TRIAL_BY_ID[swift.targetId].timeMs,60000);assert(swift.desc.includes('một phút'));
 const end=selected.at(-1);assert.equal(end.id,'master.quest.00.main.20');assert.equal(end.event,'storyChoice');assert.equal(end.targetId,'chapter_end');assert.equal(end.prerequisite,'master.quest.00.main.19');
});

test('legacy story panel shows its unchanged objective and new prose once without changing the character',()=>{
 const c=make();reconcileStory(c,T);const before=structuredClone(c),q=STORY_QUESTS[0],html=storyPanel(c);
 assert.equal(occurrences(html,q.objective),1);assert.equal(occurrences(html,q.desc),1);assert(html.includes('siteStoryClaim:'+q.id));assert(html.includes('Đến Thanh Vân Thôn'));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('campaign panel uses the same catalog title and prose while retaining the actual target and reward',()=>{
 const c=make();claimLegacy(c);assert.equal(storyChapterComplete(c,0),false);const before=structuredClone(c),q=CAMPAIGN_QUESTS.find(q=>q.id==='master.quest.00.main.05'),html=campaignPanel(c,{masterRealm:0});
 assert.equal(occurrences(html,q.nameVi),1);assert.equal(occurrences(html,q.desc),1);assert(html.includes('Trò chuyện với Lâm An tại Bến Trúc'));assert(html.includes(q.rewardStones+' linh thạch'));assert(html.includes('campaignClaim:'+q.id));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('completed village prose remains readable and the exact20 receipts/rewards still settle once at main20',()=>{
 const c=make();claimLegacy(c);const start=BigInt(c.stones),rows=CAMPAIGN_QUESTS.filter(q=>q.realm===0&&q.kind==='main');
 for(const q of rows){c.missions.campaign.progress[q.id]=q.goal;assert.equal(claimCampaignQuest(c,q.id,T).claimed,true);}
 assert.equal(BigInt(c.stones)-start,BigInt(rows.reduce((n,q)=>n+q.rewardStones,0)));assert.equal(storyChapterComplete(c,0),true);assert.equal(c.missions.story.completedChapters[0],'master.quest.00.main.20');assert.deepEqual(readSave(c),c);
 const before=structuredClone(c),html=storyPanel(c)+campaignPanel(c,{masterRealm:0});for(const row of Object.values(VILLAGE_QUEST_TEXT))assert.equal(occurrences(html,row.desc),1);
 assert.equal(claimCampaignQuest(c,'master.quest.00.main.20',T).claimed,false);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
