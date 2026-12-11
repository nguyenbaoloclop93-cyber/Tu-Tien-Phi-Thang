import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as story from '../dist/game/site-master/story.js';
import * as campaign from '../dist/game/site-master/campaign.js';
import * as catalog from '../dist/game/site-master/campaign-catalog.js';
import * as levels from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {storyChapterComplete} from '../dist/game/site-master/chapter-policy.js';
import {questGateHints} from '../dist/ui/quest-gate-hints.js';
import {R18_QUEST_GATES_GROUP_COUNT,createR18QuestGateFixture} from '../qa/r18-quest-gates-browser.js';
const api={e,s,story,campaign,catalog,levels,stats},now=1796876400000;

test('browser fixtures keep canonical next-chapter gate distinct from both historical retained rights',()=>{
 assert.equal(R18_QUEST_GATES_GROUP_COUNT,3);
 for(const [kind,expectedRight,expectedUnlocked]of [['v2-four',false,false],['v2-nineteen',false,false],['legacy-v1',true,true],['legacy-v2',true,true],['legacy-stage',true,false]]){
  const c=createR18QuestGateFixture(kind,api,now);assert.deepEqual(s.readSave(c),c);assert.equal(storyChapterComplete(c,0),expectedRight,kind);assert.equal(story.storyProgress(c).find(q=>q.id==='v31.quest.01.01').unlocked,expectedUnlocked,kind);
  assert.equal(c.stones,'12');assert.equal(c.inventory.herb,1);assert.equal(c.missions.story.version,kind==='legacy-v1'||kind==='legacy-stage'?1:2);
  if(kind==='v2-nineteen'){assert.equal(Object.keys(c.missions.story.claimed).length+Object.keys(c.missions.campaign.claimed).length,19);assert(campaign.campaignProgress(c).find(q=>q.id==='master.quest.00.main.20').ready);}
 }
});

test('fresh browser fixture has no granted claims and both valid first quest and next prerequisite hint',()=>{
 const c=createR18QuestGateFixture('fresh',api,now);assert.equal(c.stage,0);assert.equal(c.stones,'12');assert.deepEqual(c.missions.story.claimed,{});assert.deepEqual(c.missions.campaign.claimed,{});
 assert(story.storyProgress(c).find(q=>q.id==='v31.quest.00.01').ready);assert.equal(questGateHints(c)[0].id,'v31.quest.00.02');assert.deepEqual(s.readSave(c),c);
 assert.throws(()=>createR18QuestGateFixture('unknown',api,now));
});
