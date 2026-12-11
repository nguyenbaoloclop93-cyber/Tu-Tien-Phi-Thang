import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,selectCopy,NewerSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {SAVE_VERSION} from '../dist/game/data.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {STORY_MAIN_EXPANSION,STORY_SIDE_QUESTS,STORY_NPCS as OLD_NPCS} from '../dist/game/master/story-content.js';
import {R17_MAIN_REST,R17_SIDE_REST,R17_NPC_REST} from '../dist/game/master/story-r17-full.js';
import {LEGACY_STORY_QUESTS,STORY_STATE_VERSION,STORY_QUESTS,ALL_STORY_QUESTS,STORY_NPCS,STORY_CHAPTERS,storyProgress,storyChapterComplete,validStory,reconcileStory,claimStoryQuest} from '../dist/game/master/story.js';
import {battlePackCap} from '../dist/game/master/battle-unlocks.js';

const T=1760000000000;
const make=()=>createCharacter({name:'Kiểm chứng R17 v3',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r17-full'},T);
const oldRows=[...LEGACY_STORY_QUESTS,...STORY_MAIN_EXPANSION,...STORY_SIDE_QUESTS];
function v2(rows,completedChapters,npcs={}){
 const c=make();c.stage=37;c.realmLevel=migratedLevel(37);
 c.missions.story={version:2,progress:Object.fromEntries(rows.map(q=>[q.id,q.goal])),claimed:Object.fromEntries(rows.map(q=>[q.id,true])),lastReceipt:'v2/17',lastFightNumber:17,completedChapters,npcs,extension:{nested:[1,{keep:true}]}};
 c.journey.fights=17;
 return c;
}
test('v2 full 82-record save upgrades without granting new progress, losing entitlement or replaying rewards',()=>{
 const endings=Object.fromEntries(STORY_CHAPTERS.map(ch=>[ch.realm,ch.realm===0?ch.endingQuestId:ch.legacyEndingQuestId]));
 const c=v2(oldRows,endings,Object.fromEntries(OLD_NPCS.map(n=>[n.id,true])));
 c.journey.masterBattle={version:1,wins:{18:true},unlocks:{10:true}};
 const before=structuredClone(c);
 assert.equal(SAVE_VERSION,8);assert.equal(DATABASE_VERSION,3);assert.equal(STORY_STATE_VERSION,3);
 assert(validStory(c.missions.story));assert.deepEqual(readSave(c),c);
 for(let realm=0;realm<=10;realm++)assert(storyChapterComplete(c,realm));
 assert.deepEqual(c,before);
 reconcileStory(c,T);
 assert.equal(c.missions.story.version,3);assert.equal(c.stones,before.stones);
 assert.deepEqual(c.missions.story.claimed,before.missions.story.claimed);
 assert.deepEqual(c.missions.story.progress,before.missions.story.progress);
 assert.deepEqual(c.missions.story.completedChapters,endings);
 assert.deepEqual(c.missions.story.npcs,before.missions.story.npcs);
 assert.deepEqual(c.missions.story.extension,before.missions.story.extension);
 assert.equal(battlePackCap(c),20);assert.deepEqual(c.journey.masterBattle,before.journey.masterBattle);
 for(const q of oldRows)assert.equal(claimStoryQuest(c,q.id,T).rewardStones,0);
 for(const q of [...R17_MAIN_REST,...R17_SIDE_REST])assert.equal(storyProgress(c).find(row=>row.id===q.id).claimed,false);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
});
test('unfinished v2 chapter claims .04 only after upgrading; next chapter waits for .20',()=>{
 const rows=oldRows.filter(q=>q.kind!=='side'&&(q.realm===0||q.realm===1&&q.id.endsWith('.01')||q.realm===1&&q.id.endsWith('.02')||q.realm===1&&q.id.endsWith('.03')));
 const c=v2(rows,{0:'v31.quest.00.20'});
 assert(validStory(c.missions.story));assert.equal(storyChapterComplete(c,1),false);
 assert.equal(claimStoryQuest(c,'v31.quest.01.04',T).claimed,true);
 assert.equal(c.missions.story.version,3);assert.equal(storyChapterComplete(c,1),false);
 assert.equal(storyProgress(c).find(q=>q.id==='v31.quest.02.01').unlocked,false);
 assert.equal(storyProgress(c).find(q=>q.id==='v31.quest.01.05').unlocked,true);
});
test('v2 reader contract rejects future IDs and missing historical completion evidence',()=>{
 const c=v2(oldRows,Object.fromEntries(STORY_CHAPTERS.map(ch=>[ch.realm,ch.realm===0?ch.endingQuestId:ch.legacyEndingQuestId])));
 assert(validStory(c.missions.story));
 const invalid=[
  s=>{s.progress[R17_MAIN_REST[0].id]=1;},
  s=>{s.npcs[R17_NPC_REST[0].id]=true;},
  s=>{delete s.completedChapters[1];}
 ];
 for(const mutate of invalid){const bad=structuredClone(c);mutate(bad.missions.story);assert.equal(validStory(bad.missions.story),false);assert.throws(()=>readSave(bad));}
 const newer=structuredClone(c);newer.missions.story.version=4;
 assert.throws(()=>selectCopy({current:newer,backup:c}),NewerSave);
});
test('new content has unique stable IDs, reachable local targets and a real resource drop at each gate',()=>{
 assert.equal(R17_MAIN_REST.length,160);assert.equal(R17_SIDE_REST.length,308);assert.equal(R17_NPC_REST.length,189);
 const ids=new Set(ALL_STORY_QUESTS.map(q=>q.id));assert.equal(ids.size,550);
 const npcIds=new Set(STORY_NPCS.map(n=>n.id));assert.equal(npcIds.size,200);
 assert.equal(new Set(R17_NPC_REST.map(n=>n.name)).size,189);
 for(const q of [...R17_MAIN_REST,...R17_SIDE_REST]){
  assert(AREAS[q.areaId],q.id);assert(ids.has(q.prerequisite),q.id);
  assert(npcIds.has(q.npcId),q.id);
  if(q.event==='npcTalked')assert(STORY_NPCS.some(n=>n.id===q.targetId&&n.areaId===q.areaId&&n.legacyMinStage<=q.legacyMinStage),q.id);
  if(q.event.includes('Defeated')){
   const e=ENEMIES[q.targetId];assert(e&&e.area===q.areaId&&e.stage<=q.legacyMinStage,q.id);
  }
  if(q.event==='itemDelivered'){
   assert(GOODS[q.targetId],q.id);
   assert(Object.values(ENEMIES).some(e=>e.area===q.areaId&&e.stage<=q.legacyMinStage&&e.loot.some(drop=>drop.id===q.targetId&&drop.chance>0)),q.id);
  }
 }
 for(const q of oldRows)assert.deepEqual(ALL_STORY_QUESTS.find(n=>n.id===q.id),q);
 for(const npc of OLD_NPCS)assert.deepEqual(STORY_NPCS.find(n=>n.id===npc.id),npc);
});
