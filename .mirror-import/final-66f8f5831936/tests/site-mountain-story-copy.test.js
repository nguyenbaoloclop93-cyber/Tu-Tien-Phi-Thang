import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest,storyChapterComplete} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,claimCampaignQuest} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {MOUNTAIN_QUEST_TEXT} from '../dist/game/site-master/mountain-story-copy.js';
import {storyPanel} from '../dist/ui/site-master-views.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';
import {assertMountainQuestPreservation,mountainBaseline} from './helpers/mountain-story-contract.js';

const T=1796960400000,occurrences=(html,text)=>html.split(text).length-1;
function claimLegacy(c,realm){for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert.equal(claimStoryQuest(c,q.id,T).claimed,true);}}
function claimExtension(c,realm){for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===realm&&q.kind==='main')){c.missions.campaign.progress[q.id]=q.goal;assert.equal(claimCampaignQuest(c,q.id,T).claimed,true);}}
function make(){
 const c=createCharacter({name:'Ký sự Thanh Vân',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'mountain-story-copy'},T);
 c.stage=5;c.realmLevel=migratedLevel(c.stage);assert.deepEqual(readSave(c),c);reconcileStory(c,T);ensureCampaign(c);
 // Provision prior progress, but use actual claim handlers and chapter proofs.
 // This checks integration and exact rewards, not naturally earned progression.
 for(const realm of [0,1]){claimLegacy(c,realm);claimExtension(c,realm);assert(storyChapterComplete(c,realm));}
 assert.deepEqual(readSave(c),c);return c;
}

test('mountain text preserves550 mechanical records,530 full outside records,40 earlier authored main quests and200 NPCs',()=>{
 assertMountainQuestPreservation();
});

test('twenty existing mountain IDs receive distinct compact text while all four legacy objectives remain exact',()=>{
 assert.deepEqual(Object.keys(MOUNTAIN_QUEST_TEXT),mountainBaseline.scopeIds);
 const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],rows=all.filter(q=>Object.hasOwn(MOUNTAIN_QUEST_TEXT,q.id));
 assert.equal(rows.length,20);assert.equal(new Set(rows.map(q=>q.desc)).size,20);
 const previousDescs=new Set(all.filter(q=>q.realm<2).map(q=>q.desc).filter(Boolean));
 for(const q of rows){assert.equal(q.realm,2);assert.equal(q.areaId,'mountain');assert(!q.kind||q.kind==='main');assert(Object.isFrozen(q));assert(q.desc.length>=60&&q.desc.length<=150,q.id);assert.equal(q.desc,MOUNTAIN_QUEST_TEXT[q.id].desc);assert(!previousDescs.has(q.desc));}
 for(const previous of mountainBaseline.selectedBefore.filter(q=>!q.kind)){const q=rows.find(q=>q.id===previous.id);assert.equal(q.objective,previous.objective);assert.equal(q.nameVi,undefined);}
 for(const q of rows.filter(q=>q.kind)){assert.equal(q.nameVi,MOUNTAIN_QUEST_TEXT[q.id].nameVi);assert(q.nameVi.length<=40);assert(!q.nameVi.endsWith(' · Thanh Vân Sơn'));}
});

test('mountain prose follows actual locations,NPCs,enemies,counts and the existing two trial conditions',()=>{
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>Object.hasOwn(MOUNTAIN_QUEST_TEXT,q.id)),byId=new Map(rows.map(q=>[q.id,q]));
 for(const q of rows.filter(q=>q.event==='npcTalked')){const npc=NPC_BY_ID[q.targetId];assert(q.desc.includes(npc.nameVi),q.id);assert(q.desc.includes(AREAS[npc.areaId].name),q.id);}
 for(const q of rows.filter(q=>q.event==='areaEntered'))assert(q.desc.includes(AREAS[q.targetId].name),q.id);
 for(const q of rows.filter(q=>q.event.includes('Defeated')))assert(q.desc.includes(ENEMIES[q.targetId].name),q.id);
 const duel=byId.get('v31.quest.02.02');assert.equal(duel.goal,3);assert(duel.desc.includes('Ba Kiếm Khách Áo Lục'));
 for(const id of ['master.quest.02.main.08','master.quest.02.main.12']){assert.equal(byId.get(id).goal,2);assert(byId.get(id).desc.includes('hai con'));}
 for(const id of ['master.quest.02.main.15','master.quest.02.main.18']){const q=byId.get(id),t=TRIAL_BY_ID[q.targetId];assert(q.desc.includes(ENEMIES[t.enemyId].name));assert(q.desc.includes(AREAS[t.areaId].name));}
 const swift=byId.get('master.quest.02.main.18');assert.equal(TRIAL_BY_ID[swift.targetId].timeMs,60000);assert(swift.desc.includes('một phút'));
 assert(byId.get('master.quest.02.main.19').desc.includes('Trưởng lão Vân Hạc'),'NPC name must be distinguished from the crane enemy');
});

test('the actual story panel shows mountain objective and prose once and retains the strict Save8 state',()=>{
 const c=make(),q=STORY_QUESTS.find(q=>q.id==='v31.quest.02.01'),before=structuredClone(c),html=storyPanel(c);
 assert.equal(occurrences(html,q.objective),1);assert.equal(occurrences(html,q.desc),1);assert(html.includes('siteStoryClaim:'+q.id));assert(html.includes('Đến Thanh Vân Sơn'));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('the actual campaign panel keeps the canonical target and reward beside the mountain text',()=>{
 const c=make();claimLegacy(c,2);assert.equal(storyChapterComplete(c,2),false);assert.deepEqual(readSave(c),c);
 const q=CAMPAIGN_QUESTS.find(q=>q.id==='master.quest.02.main.05'),before=structuredClone(c),html=campaignPanel(c,{masterRealm:2});
 assert.equal(occurrences(html,q.nameVi),1);assert.equal(occurrences(html,q.desc),1);assert(html.includes('Trò chuyện với Vân An tại Bậc Vân Kiều'));assert(html.includes(q.rewardStones+' linh thạch'));assert(html.includes('campaignClaim:'+q.id));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('all20 mountain claims keep508 total stones,the main20 ending proof and replay refusal',()=>{
 const c=make(),stones=BigInt(c.stones);claimLegacy(c,2);assert.equal(storyChapterComplete(c,2),false);claimExtension(c,2);
 const rows=[...STORY_QUESTS,...CAMPAIGN_QUESTS].filter(q=>q.realm===2&&(!q.kind||q.kind==='main'));
 assert.equal(rows.reduce((n,q)=>n+q.rewardStones,0),508);assert.equal(BigInt(c.stones)-stones,508n);assert(storyChapterComplete(c,2));assert.equal(c.missions.story.completedChapters[2],'master.quest.02.main.20');
 for(const realm of [0,1])assert.equal(c.missions.story.completedChapters[realm],'master.quest.0'+realm+'.main.20');assert.deepEqual(readSave(c),c);
 const before=structuredClone(c),html=storyPanel(c)+campaignPanel(c,{masterRealm:2});for(const q of rows)assert.equal(occurrences(html,q.desc),1);
 for(const q of rows)assert.equal((q.kind?claimCampaignQuest:claimStoryQuest)(c,q.id,T).claimed,false);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
