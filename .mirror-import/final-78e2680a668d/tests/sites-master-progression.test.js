import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {startBattle,visit} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {MERIDIANS,PRIMARY_MERIDIAN_IDS,EXTRAORDINARY_MERIDIAN_IDS} from '../dist/game/traits.js';
import {offer,perform} from '../dist/game/dao-play.js';
import {sources} from '../dist/game/dao-rules.js';
import {STORY_QUESTS,STORY_REWARD_BUDGET,reconcileStory,storyProgress,claimStoryQuest,storyChapterComplete,validStory} from '../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {siteMasterPanel,siteMasterDialog,siteMasterStats,siteMasterControls} from '../dist/ui/site-master-views.js';

const T=1796876400233;
const make=()=>createCharacter({name:'Hành trình Site',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'sites-master-progression'},T);
function ready(stage=40){const c=make();c.stage=stage;c.realmLevel=migratedLevel(stage);c.stones='100000';Object.assign(c.inventory,{channelEssence:1000,channelPill:1000});c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;}

test('twelve primary meridians form a reachable DAG while eight legacy meridians keep their costs and completion',()=>{
 const c=ready();assert.equal(Object.keys(MERIDIANS).length,20);assert.equal(PRIMARY_MERIDIAN_IDS.length,12);
 assert.deepEqual(EXTRAORDINARY_MERIDIAN_IDS,['ren','du','chong','dai','yinWei','yangWei','yinQiao','yangQiao']);
 const original=structuredClone(c);assert(offer(c,'channel','main_liver').condition);assert.throws(()=>perform(c,'channel','main_liver'));assert.deepEqual(c,original);
 const prices=[];
 for(const id of PRIMARY_MERIDIAN_IDS){const quote=offer(c,'channel',id);assert.equal(quote.condition,'',id);prices.push(quote.stones);perform(c,'channel',id);}
 assert(PRIMARY_MERIDIAN_IDS.every(id=>c.dao.channels[id]===1));assert(prices.every((n,i)=>i===0||n>prices[i-1]));
 for(const id of EXTRAORDINARY_MERIDIAN_IDS)c.dao.channels[id]=3;
 const before=sources(c).filter(row=>row.label==='Chu Thiên Viên Mãn');assert.equal(before.length,1);
 c.dao.channels.main_lung=3;assert.deepEqual(sources(c).filter(row=>row.label==='Chu Thiên Viên Mãn'),before);
 const plain=ready(1);assert.equal(offer(plain,'channel','ren').stones,5);perform(plain,'channel','main_lung');perform(plain,'channel','main_largeIntestine');assert(offer(plain,'channel','main_stomach').condition.includes('Cần'));
 assert.deepEqual(readSave(c).dao.channels,c.dao.channels);
});

test('story catalog uses live IDs and all UI reads leave the player untouched',()=>{
 const c=make(),before=structuredClone(c);storyProgress(c);siteMasterPanel(c,'world');siteMasterPanel(c,'codex');siteMasterPanel(c,'combat');siteMasterDialog(c);siteMasterStats(c);assert.deepEqual(c,before);
 const ids=new Set(STORY_QUESTS.map(q=>q.id));assert.equal(ids.size,44);assert.equal(STORY_QUESTS.reduce((sum,q)=>sum+q.rewardStones,0),STORY_REWARD_BUDGET);
 for(const q of STORY_QUESTS){assert(AREAS[q.areaId]);assert(!q.prerequisite||ids.has(q.prerequisite));if(q.event.includes('Defeated'))assert(ENEMIES[q.targetId]);}
 const legacy=structuredClone(c);delete legacy.missions;const copy=structuredClone(legacy);assert.equal(reconcileStory(legacy,T),undefined);assert.deepEqual(legacy,copy);
});

test('story reward claim commits once and does not reuse original main mission receipts',()=>{
 const c=make();c.missions.main.claimed.mq_1=true;reconcileStory(c,T);
 const stones=BigInt(c.stones),receipt=claimStoryQuest(c,'v31.quest.00.01',T);
 assert(receipt.claimed);assert.equal(BigInt(c.stones),stones+10n);assert(c.missions.main.claimed.mq_1);
 const once=structuredClone(c);assert.equal(claimStoryQuest(c,receipt.id,T).rewardStones,0);assert.deepEqual(c,once);
 assert.throws(()=>claimStoryQuest(c,'v31.quest.00.04',T));assert.deepEqual(c,once);
 assert.deepEqual(readSave(c).missions.story,c.missions.story);
});

test('story counts only defeated targets in a victorious receipt and consumes every fight serial once',()=>{
 const c=make();reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);
 c.journey.fights=1;c.journey.lastFight={receipt:'q1',id:'wolf',result:'loss',enemies:[{id:'wolf',defeated:true}],at:T};reconcileStory(c,T);assert.equal(c.missions.story.progress['v31.quest.00.02'],undefined);
 c.journey.lastFight.result='win';reconcileStory(c,T);assert.equal(c.missions.story.progress['v31.quest.00.02'],undefined);
 c.journey.fights=2;c.journey.lastFight.receipt='q2';c.journey.lastFight.enemies[0].defeated=false;reconcileStory(c,T);assert.equal(c.missions.story.progress['v31.quest.00.02'],undefined);
 c.journey.fights=3;c.journey.lastFight.receipt='q3';c.journey.lastFight.enemies[0].defeated=true;reconcileStory(c,T);assert.equal(c.missions.story.progress['v31.quest.00.02'],1);
 const once=structuredClone(c.missions.story);reconcileStory(c,T);assert.deepEqual(c.missions.story,once);
});

test('real visit and combat settlement advance the story without automatically granting its reward',()=>{
 const c=ready();visit(c,'village',T);assert(storyProgress(c)[0].ready);claimStoryQuest(c,'v31.quest.00.01',T);
 const stones=c.stones;startBattle(c,'wolf',T);advance(c,T+60000);
 assert.equal(c.journey.lastFight.result,'win');assert.equal(c.missions.story.progress['v31.quest.00.02'],1);assert.equal(c.missions.story.claimed['v31.quest.00.02'],undefined);
 assert.equal(BigInt(c.stones)-BigInt(stones),BigInt(c.journey.lastFight.loot.stones));assert(validStory(c.missions.story));
});

test('all eleven earned legacy chapter rights and their reward receipts survive the endpoint policy upgrade',()=>{
 const c=make(),initial=BigInt(c.stones);
 c.missions.story={version:1,progress:{},claimed:{},lastReceipt:null,lastFightNumber:-1};
 for(const q of STORY_QUESTS){
  c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;
 }
 assert.equal(STORY_QUESTS.reduce((sum,q)=>sum+q.rewardStones,0),STORY_REWARD_BUDGET);
 reconcileStory(c,T);assert.equal(c.missions.story.version,2);assert.equal(BigInt(c.stones),initial);for(let realm=0;realm<=10;realm++)assert(storyChapterComplete(c,realm));
 c.missions.story.extension={note:'preserve'};assert(validStory(c.missions.story));
 const before=structuredClone(c);for(const q of STORY_QUESTS)assert.equal(claimStoryQuest(c,q.id,T).claimed,false);assert.deepEqual(c,before);
 const forged=structuredClone(c.missions.story);delete forged.claimed['v31.quest.00.01'];assert.equal(validStory(forged),false);
});

test('story UI routes a real claim through one supplied slot transaction and repeated clicks are idempotent',async()=>{
 const c=make();reconcileStory(c,T);let transactions=0,opened='',notifications=0;
 const controls=siteMasterControls({get:()=>c,show:html=>{opened=html;},mutate:fn=>{transactions++;return fn(c,T);},refresh:()=>{},notify:()=>{notifications++;}});
 const before=structuredClone(c);assert(await controls.handle('siteStory'));assert.deepEqual(c,before);assert.equal(transactions,0);
 const stones=BigInt(c.stones);assert(await controls.handle('siteStoryClaim','v31.quest.00.01'));assert.equal(transactions,1);assert.equal(BigInt(c.stones),stones+10n);
 assert(await controls.handle('siteStoryClaim','v31.quest.00.01'));assert.equal(BigInt(c.stones),stones+10n);assert.equal(notifications,2);assert.match(opened,/Hành trình và chiến trận/);
});
