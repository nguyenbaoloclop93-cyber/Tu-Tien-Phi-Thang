import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,claimCampaignQuest} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {FOREST_QUEST_TEXT} from '../dist/game/site-master/forest-story-copy.js';
import {VILLAGE_QUEST_TEXT} from '../dist/game/site-master/village-story-copy.js';
import {storyPanel} from '../dist/ui/site-master-views.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';
import {assertForestQuestPreservation,forestBaseline} from './helpers/forest-story-contract.js';

const T=1796960400000;
const occurrences=(html,text)=>html.split(text).length-1;
function claimLegacy(c,realm){
 for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert.equal(claimStoryQuest(c,q.id,T).claimed,true);}
}
function claimExtension(c,realm){
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert.equal(claimCampaignQuest(c,q.id,T).claimed,true);}
}
function make(){
 const c=createCharacter({name:'Ký sự Hắc Phong',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'forest-story-copy'},T);
 c.stage=1;c.realmLevel=1;assert.deepEqual(readSave(c),c);reconcileStory(c,T);ensureCampaign(c);
 // Synthetic earlier progress isolates prose/rendering; use actual claims and
 // the canonical village ending, not an invented chapter completion marker.
 claimLegacy(c,0);claimExtension(c,0);assert.equal(storyChapterComplete(c,0),true);assert.deepEqual(readSave(c),c);return c;
}

test('forest writing preserves all550 gameplay records, outside530 full records including village, and200 NPCs',()=>{
 assertForestQuestPreservation();
});

test('only20 existing forest main IDs receive distinct compact text and four legacy objectives stay exact',()=>{
 assert.deepEqual(Object.keys(FOREST_QUEST_TEXT),forestBaseline.scopeIds);
 const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],rows=all.filter(q=>Object.hasOwn(FOREST_QUEST_TEXT,q.id));
 assert.equal(rows.length,20);assert.equal(new Set(rows.map(q=>q.desc)).size,20);
 const villageDescs=new Set(Object.values(VILLAGE_QUEST_TEXT).map(q=>q.desc));
 for(const q of rows){assert.equal(q.realm,1);assert.equal(q.areaId,'forest');assert(!q.kind||q.kind==='main');assert(Object.isFrozen(q));assert(q.desc.length>=60&&q.desc.length<=150,q.id);assert.equal(q.desc,FOREST_QUEST_TEXT[q.id].desc);assert(!villageDescs.has(q.desc));}
 for(const before of forestBaseline.selectedBefore.filter(q=>!q.kind)){const current=rows.find(q=>q.id===before.id);assert.equal(current.objective,before.objective);assert.equal(current.nameVi,undefined);}
 for(const q of rows.filter(q=>q.kind)){assert.equal(q.nameVi,FOREST_QUEST_TEXT[q.id].nameVi);assert(q.nameVi.length<=40);assert(!q.nameVi.endsWith(' · Hắc Phong Lâm'));}
});

test('forest prose follows the real NPC locations, enemies, count goals and its own two trial targets',()=>{
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>Object.hasOwn(FOREST_QUEST_TEXT,q.id)),byId=new Map(rows.map(q=>[q.id,q]));
 for(const q of rows.filter(q=>q.event==='npcTalked')){const n=NPC_BY_ID[q.targetId];assert(q.desc.includes(n.nameVi),q.id);assert(q.desc.includes(AREAS[n.areaId].name),q.id);}
 for(const q of rows.filter(q=>q.event==='areaEntered'))assert(q.desc.includes(AREAS[q.targetId].name),q.id);
 for(const q of rows.filter(q=>q.event.includes('Defeated')))assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);
 assert.equal(byId.get('v31.quest.01.02').goal,3);assert(byId.get('v31.quest.01.02').desc.includes('ba Chu Nhện Gai'));
 for(const id of ['master.quest.01.main.08','master.quest.01.main.12']){assert.equal(byId.get(id).goal,2);assert(byId.get(id).desc.includes('hai con'));}
 for(const id of ['master.quest.01.main.15','master.quest.01.main.18']){const q=byId.get(id),t=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(ENEMIES[t.enemyId].name));assert(q.desc.includes(AREAS[t.areaId].name));}
 const swift=byId.get('master.quest.01.main.18');assert.equal(TRIAL_BY_ID[swift.targetId].timeMs,60000);assert(swift.desc.includes('một phút'));
});

test('the existing story panel renders the forest objective and prose once without mutating its valid save',()=>{
 const c=make(),q=STORY_QUESTS.find(q=>q.id==='v31.quest.01.01'),before=structuredClone(c),html=storyPanel(c);
 assert.equal(occurrences(html,q.objective),1);assert.equal(occurrences(html,q.desc),1);assert(html.includes('siteStoryClaim:'+q.id));assert(html.includes('Đến Hắc Phong Lâm'));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('the existing campaign panel keeps the forest target/reward beside the one shared catalog title and description',()=>{
 const c=make();claimLegacy(c,1);assert.equal(storyChapterComplete(c,1),false);assert.deepEqual(readSave(c),c);
 const q=CAMPAIGN_QUESTS.find(q=>q.id==='master.quest.01.main.05'),before=structuredClone(c),html=campaignPanel(c,{masterRealm:1});
 assert.equal(occurrences(html,q.nameVi),1);assert.equal(occurrences(html,q.desc),1);assert(html.includes('Trò chuyện với Tống An tại Đèo Phong Ngữ'));assert(html.includes(q.rewardStones+' linh thạch'));assert(html.includes('campaignClaim:'+q.id));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('all20 forest claims retain exact rewards and the canonical main20 proof while prose remains readable after completion',()=>{
 const c=make(),beforeReward=BigInt(c.stones);claimLegacy(c,1);assert.equal(storyChapterComplete(c,1),false);claimExtension(c,1);
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>q.realm===1&&(!q.kind||q.kind==='main'));
 assert.equal(BigInt(c.stones)-beforeReward,BigInt(rows.reduce((n,q)=>n+q.rewardStones,0)));assert.equal(storyChapterComplete(c,1),true);assert.equal(c.missions.story.completedChapters[1],'master.quest.01.main.20');assert.equal(c.missions.story.completedChapters[0],'master.quest.00.main.20');assert.deepEqual(readSave(c),c);
 const before=structuredClone(c),html=storyPanel(c)+campaignPanel(c,{masterRealm:1});for(const q of rows)assert.equal(occurrences(html,q.desc),1);
 for(const q of rows){const claim=q.kind?claimCampaignQuest:claimStoryQuest;assert.equal(claim(c,q.id,T).claimed,false);}
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
