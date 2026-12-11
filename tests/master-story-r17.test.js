import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter} from '../dist/game/engine.js';
import {SAVE_VERSION} from '../dist/game/data.js';
import {DATABASE_VERSION,readSave,selectCopy,NewerSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {give} from '../dist/game/trades/state.js';
import {catalog} from '../dist/game/trades/catalog.js';
import {protectedStack} from '../dist/game/bag.js';
import {battleUnlockStatus,battlePackCap} from '../dist/game/master/battle-unlocks.js';
import {executeMasterAction,previewMasterAction,masterOps} from '../dist/game/master/actions.js';
import {
 LEGACY_STORY_QUESTS,STORY_QUESTS,SIDE_QUESTS,ALL_STORY_QUESTS,STORY_NPCS,STORY_CHAPTERS,
 STORY_STATE_VERSION,STORY_REWARD_BUDGET,SIDE_REWARD_BUDGET,
 storyProgress,storyNpcProgress,storyChapterComplete,reconcileStory,claimStoryQuest,
 talkStoryNpc,deliverStoryQuest,validStory
} from '../dist/game/master/story.js';

const T=1760000000000;
const legacy=JSON.parse(readFileSync(new URL('./fixtures/story-v1-783f1c8.json',import.meta.url),'utf8'));
const quest=id=>ALL_STORY_QUESTS.find(q=>q.id===id);
const row=(c,id)=>storyProgress(c).find(q=>q.id===id);
const make=()=>createCharacter({name:'Kiểm chứng R17',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r17-contract'},T);
function place(c,q){c.stage=q.legacyMinStage;c.realmLevel=migratedLevel(c.stage);c.journey.area=q.areaId;}
function fight(c,id,{result='win',defeated=true,receipt}={}){
 c.journey.fights++;
 c.journey.lastFight={receipt:receipt??'r17/'+c.journey.fights,id,result,enemies:[{id,defeated}],at:T+c.journey.fights,elapsed:600,lines:[],loot:{stones:0,qi:'0',items:[]}};
 reconcileStory(c,T);
}
function objective(c,q){
 place(c,q);reconcileStory(c,T);
 if(q.event==='npcTalked')talkStoryNpc(c,q.targetId,T);
 else if(q.event==='itemDelivered'){
  give(c,q.targetId,q.goal);
  deliverStoryQuest(c,q.id,T);
 }else if(q.event==='enemyDefeated'||q.event==='bossDefeated'){
  for(let i=0;i<q.goal;i++)fight(c,q.targetId);
 }
 assert(row(c,q.id).ready,'objective not reachable: '+q.id);
}
function complete(c,q){if(row(c,q.id).claimed)return;objective(c,q);const out=claimStoryQuest(c,q.id,T);assert(out.claimed,q.id);}
function mainThrough(c,id){
 for(const q of [...STORY_QUESTS].sort((a,b)=>a.id.localeCompare(b.id))){
  complete(c,q);if(q.id===id)return;
 }
 if(id)throw Error('Unknown test endpoint '+id);
}
function oldCharacter(count=44){
 const c=make(),rows=legacy.quests.slice(0,count);
 c.stage=37;c.realmLevel=migratedLevel(c.stage);
 c.missions.story={version:1,progress:Object.fromEntries(rows.map(q=>[q.id,q.goal])),claimed:Object.fromEntries(rows.map(q=>[q.id,true])),lastReceipt:'legacy/17',lastFightNumber:17,extension:{vendor:'preserve',values:[1,{unknown:true}]}};
 c.journey.fights=17;
 return c;
}
function noChange(c,action){const before=structuredClone(c);assert.throws(action);assert.deepEqual(c,before);}

test('R17 preserves all 44 historical records and adds real catalog records with an acyclic dependency graph',()=>{
 assert.equal(legacy.sourceSha,'783f1c89a9573d199acda247ab352e025121b693');
 assert.deepEqual(LEGACY_STORY_QUESTS,legacy.quests);
 assert.equal(legacy.quests.reduce((n,q)=>n+q.rewardStones,0),2450);
 for(const old of legacy.quests){
  const current=STORY_QUESTS.find(q=>q.id===old.id);
  assert(current,old.id);
  for(const key of Object.keys(old))assert.deepEqual(current[key],old[key],old.id+'.'+key);
 }
 assert.equal(STORY_QUESTS.length,220);assert.equal(SIDE_QUESTS.length,330);assert.equal(STORY_NPCS.length,200);
 assert.equal(ALL_STORY_QUESTS.length,550);assert.equal(new Set(ALL_STORY_QUESTS.map(q=>q.id)).size,550);
 const quests=new Map(ALL_STORY_QUESTS.map(q=>[q.id,q])),npcs=new Map(STORY_NPCS.map(n=>[n.id,n]));
 assert.equal(npcs.size,200);
 for(const npc of STORY_NPCS){assert(AREAS[npc.areaId]);assert(npc.name&&npc.role);assert(npc.dialogue.length>0);assert(npc.dialogue.every(x=>typeof x==='string'&&x.trim()));}
 for(const q of ALL_STORY_QUESTS){
  assert(AREAS[q.areaId],q.id);assert(Number.isSafeInteger(q.goal)&&q.goal>0);assert(Number.isSafeInteger(q.rewardStones)&&q.rewardStones>=0);
  if(q.prerequisite)assert(quests.has(q.prerequisite),q.id);
  if(q.npcId)assert(npcs.has(q.npcId),q.id);
  if(q.event==='npcTalked')assert(npcs.has(q.targetId),q.id);
  if(q.event==='itemDelivered'){assert(GOODS[q.targetId],q.id);assert.equal(protectedStack(make(),q.targetId),false,q.id);}
  if(q.event.includes('Defeated'))assert(ENEMIES[q.targetId],q.id);
  const visited=new Set();let cur=q;
  while(cur?.prerequisite){assert(!visited.has(cur.id),'quest cycle at '+q.id);visited.add(cur.id);cur=quests.get(cur.prerequisite);}
 }
 for(let realm=0;realm<=10;realm++)for(const n of [1,2])assert(quests.has('v32.side.'+String(realm).padStart(2,'0')+'.'+n));
 assert.equal(STORY_CHAPTERS.length,11);
 assert.equal(STORY_CHAPTERS.find(x=>x.realm===0).endingQuestId,'v31.quest.00.20');
 for(const chapter of STORY_CHAPTERS){assert(quests.has(chapter.endingQuestId));assert(chapter.endingQuestId.endsWith('.20'));assert.equal(STORY_QUESTS.filter(q=>q.realm===chapter.realm).length,20);assert.equal(SIDE_QUESTS.filter(q=>q.realm===chapter.realm).length,30);}
 assert.equal(STORY_REWARD_BUDGET,5850);assert.equal(SIDE_REWARD_BUDGET,2508);
});

test('story, NPC, chapter and battle presentation reads leave absent and legacy story state untouched',()=>{
 for(const c of [make(),oldCharacter(4)]){
  const before=structuredClone(c);
  storyProgress(c);storyProgress(c,{kind:'main'});storyNpcProgress(c);storyChapterComplete(c,0);battleUnlockStatus(c);
  assert.deepEqual(c,before);
 }
 assert.equal(storyProgress(make()).length,550);
 assert.equal(storyProgress(make(),{kind:'main'}).length,220);
 assert.equal(storyProgress(make(),{kind:'side'}).length,330);
});

test('new characters finish chapter zero at its authored endpoint, and battle/next-chapter gates agree',()=>{
 const c=make();mainThrough(c,'v31.quest.00.04');
 assert.equal(c.missions.story.version,3);assert.equal(storyChapterComplete(c,0),false);
 assert.equal(row(c,'v31.quest.00.04').chapterEnding,false);
 assert.equal(battleUnlockStatus(c)[1].requirements.chapter,false);
 c.stage=1;c.realmLevel=migratedLevel(1);
 assert.equal(row(c,'v31.quest.01.01').unlocked,false);
 mainThrough(c,'v31.quest.00.20');
 assert.equal(storyChapterComplete(c,0),true);
 assert.equal(c.missions.story.completedChapters[0],'v31.quest.00.20');
 assert.equal(row(c,'v31.quest.00.20').chapterEnding,true);
 assert.equal(battleUnlockStatus(c)[1].requirements.chapter,true);
 c.stage=1;c.realmLevel=migratedLevel(1);assert.equal(row(c,'v31.quest.01.01').unlocked,true);
});

test('legacy .04 completion remains an entitlement without granting expansion progress or rewards',()=>{
 const c=oldCharacter(4),coins=c.stones;
 assert.equal(storyChapterComplete(c,0),true);assert.equal(row(c,'v31.quest.01.01').unlocked,true);
 const before=structuredClone(c);assert.deepEqual(readSave(c),c);assert.deepEqual(c,before);
 reconcileStory(c,T);
 assert.equal(c.missions.story.version,3);assert.equal(c.missions.story.completedChapters[0],'v31.quest.00.04');
 assert.equal(storyChapterComplete(c,0),true);assert.equal(row(c,'v31.quest.01.01').unlocked,true);
 assert.equal(row(c,'v31.quest.00.05').claimed,false);assert.equal(c.stones,coins);
 assert.deepEqual(c.missions.story.extension,before.missions.story.extension);
});

test('an unfinished v1 chapter snapshots old entitlements before the first new .04 claim',()=>{
 const c=oldCharacter(3),coins=BigInt(c.stones);
 assert.equal(storyChapterComplete(c,0),false);
 const result=claimStoryQuest(c,'v31.quest.00.04',T);
 assert(result.claimed);assert.equal(BigInt(c.stones),coins+20n);
 assert.equal(c.missions.story.version,3);assert.equal(storyChapterComplete(c,0),false);
 assert.equal(Object.hasOwn(c.missions.story.completedChapters,'0'),false);
 assert.equal(row(c,'v31.quest.01.01').unlocked,false);
});

test('complete legacy saves retain every claim, unknown extension and independent mission state',()=>{
 const c=oldCharacter();
 c.missions.main.claimed.mq_1=true;c.missions.daily.progress.wins=1;c.missions.weekly.progress.wins=2;
 const before=structuredClone(c),legacyMissions=structuredClone(c.missions);delete legacyMissions.story;
 assert.deepEqual(readSave(c),c);
 assert.equal(claimStoryQuest(c,'v31.quest.00.04',T).claimed,false);assert.deepEqual(c,before);
 reconcileStory(c,T);
 for(const q of legacy.quests){assert.equal(c.missions.story.claimed[q.id],true);assert.equal(c.missions.story.progress[q.id],q.goal);}
 for(let realm=0;realm<=10;realm++)assert.equal(storyChapterComplete(c,realm),true);
 assert.equal(Object.keys(c.missions.story.claimed).length,44);assert.equal(c.stones,before.stones);
 const other=structuredClone(c.missions);delete other.story;assert.deepEqual(other,legacyMissions);
 assert.deepEqual(c.missions.story.extension,before.missions.story.extension);assert.deepEqual(readSave(c),c);
});

test('all 550 objectives are reachable and lifetime rewards, claims and save round-trips remain bounded',()=>{
 const c=make(),start=BigInt(c.stones);
 mainThrough(c);
 for(const q of SIDE_QUESTS)complete(c,q);
 assert.equal(Object.keys(c.missions.story.claimed).length,550);
 assert.equal(Object.keys(c.missions.story.progress).length,550);
 assert.equal(validStory(c.missions.story),true);
 assert.equal(BigInt(c.stones)-start,BigInt(STORY_REWARD_BUDGET+SIDE_REWARD_BUDGET));
 assert.equal(STORY_QUESTS.reduce((sum,q)=>sum+q.rewardStones,0),STORY_REWARD_BUDGET);
 assert.equal(SIDE_QUESTS.reduce((sum,q)=>sum+q.rewardStones,0),SIDE_REWARD_BUDGET);
 const coins=c.stones;
 for(const npc of STORY_NPCS){place(c,npc);talkStoryNpc(c,npc.id,T);}
 assert.equal(Object.keys(c.missions.story.npcs).length,200);assert.equal(c.stones,coins);
 const saved=readSave(JSON.parse(JSON.stringify(c)));assert.deepEqual(saved,c);
 const before=structuredClone(saved);
 for(const q of ALL_STORY_QUESTS){const retry=claimStoryQuest(saved,q.id,T);assert.equal(retry.claimed,false);assert.equal(retry.rewardStones,0);}
 assert.deepEqual(saved,before);
});

test('unknown v1 fields that collide with v2 maps are preserved by refusing mutation',()=>{
 for(const [key,value] of [['completedChapters',{externalEntitlement:'keep'}],['npcs',{externalNpc:{dialogue:7}}]]){
  const c=oldCharacter(3);c.missions.story[key]=value;
  const before=structuredClone(c);assert.deepEqual(readSave(c),c);assert.deepEqual(c,before);
  noChange(c,()=>reconcileStory(c,T));noChange(c,()=>claimStoryQuest(c,'v31.quest.00.04',T));
  noChange(c,()=>talkStoryNpc(c,STORY_NPCS.find(n=>n.realm===0).id,T));
  c.inventory.herb=3;noChange(c,()=>deliverStoryQuest(c,'v32.side.00.1',T));
  assert.deepEqual(c.missions.story[key],value);
 }
});

test('compatible optional v1 maps survive migration and current endings require completion proof',()=>{
 const c=oldCharacter(4),npc=STORY_NPCS.find(n=>n.realm===0);
 c.missions.story.completedChapters={0:'v31.quest.00.04'};c.missions.story.npcs={[npc.id]:true};
 const oldState=c.missions.story,oldSnapshot=structuredClone(oldState);
 reconcileStory(c,T);assert.equal(c.missions.story.version,3);assert.notEqual(c.missions.story,oldState);
 assert.deepEqual(oldState,oldSnapshot);assert.deepEqual(c.missions.story.npcs,oldSnapshot.npcs);
 assert.deepEqual(c.missions.story.completedChapters,oldSnapshot.completedChapters);assert.deepEqual(readSave(c),c);
 const fresh=make();mainThrough(fresh,'v31.quest.00.20');delete fresh.missions.story.completedChapters[0];
 assert.equal(validStory(fresh.missions.story),false);assert.throws(()=>readSave(fresh));
});

test('story schema v3 keeps save8/DB3 and future-story data blocks fallback without changing originals',()=>{
 assert.equal(SAVE_VERSION,8);assert.equal(DATABASE_VERSION,3);assert.equal(STORY_STATE_VERSION,3);
 const c=make();reconcileStory(c,T);c.missions.story.extension={nested:['keep',{v:91}]};
 assert.deepEqual(readSave(c),c);
 const current=structuredClone(c);current.missions.story.version=4;
 const copies={current,backup:c},before=structuredClone(copies);
 assert.throws(()=>readSave(current),NewerSave);assert.throws(()=>selectCopy(copies),NewerSave);assert.deepEqual(copies,before);
});

test('invalid IDs, progress, claim dependencies, completion proof and NPC marks are rejected',()=>{
 const c=make();mainThrough(c,'v31.quest.00.04');
 const mutations=[
  s=>{s.progress['not-a-quest']=0;},
  s=>{s.claimed['not-a-quest']=true;},
  s=>{s.progress['v31.quest.00.02']=2;},
  s=>{s.progress['v31.quest.00.01']=-1;},
  s=>{s.progress['v31.quest.00.01']=0.5;},
  s=>{s.claimed['v31.quest.00.01']=false;},
  s=>{delete s.claimed['v31.quest.00.01'];},
  s=>{s.completedChapters[0]='v31.quest.00.20';},
  s=>{s.completedChapters[11]='v31.quest.00.04';},
  s=>{s.npcs['not-an-npc']=true;},
  s=>{s.npcs[STORY_NPCS[0].id]=false;},
  s=>{s.lastFightNumber=-2;},
  s=>{s.lastReceipt='x'.repeat(201);}
 ];
 for(const mutate of mutations){const bad=structuredClone(c);mutate(bad.missions.story);const before=structuredClone(bad);assert.equal(validStory(bad.missions.story),false);assert.throws(()=>readSave(bad));assert.deepEqual(bad,before);}
 const inherited=structuredClone(c.missions.story);inherited.claimed=Object.create(inherited.claimed);assert.equal(validStory(inherited),false);
});

test('failed claims do not initialize or migrate story state and do not debit currency',()=>{
 const fresh=make();noChange(fresh,()=>claimStoryQuest(fresh,'unknown',T));noChange(fresh,()=>claimStoryQuest(fresh,'v31.quest.00.04',T));
 const old=oldCharacter(1);noChange(old,()=>claimStoryQuest(old,'v31.quest.00.04',T));
 const broken=oldCharacter(3);broken.stones='invalid';noChange(broken,()=>claimStoryQuest(broken,'v31.quest.00.04',T));
});

test('NPC interactions require the right area, stage and idle state and never pay currency',()=>{
 const c=make(),first=STORY_NPCS.find(n=>n.realm===0),later=STORY_NPCS.find(n=>n.realm===1);
 noChange(c,()=>talkStoryNpc(c,'unknown',T));
 noChange(c,()=>talkStoryNpc(c,later.id,T));
 c.journey.area=later.areaId;noChange(c,()=>talkStoryNpc(c,later.id,T));
 c.journey.area=first.areaId;c.battle={model:2};noChange(c,()=>talkStoryNpc(c,first.id,T));delete c.battle;
 c.journey.farm.active=true;noChange(c,()=>talkStoryNpc(c,first.id,T));c.journey.farm.active=false;
 const coins=c.stones,out=talkStoryNpc(c,first.id,T);assert.equal(out.rewardStones,0);assert.equal(c.stones,coins);
 assert.equal(c.missions.story.npcs[first.id],true);assert.deepEqual(out.dialogue,first.dialogue);
 const once=structuredClone(c);const replay=talkStoryNpc(c,first.id,T);assert.equal(replay.rewardStones,0);assert.deepEqual(c,once);
});

test('talking early does not complete later locked NPC objectives, and rereading dialogue gives no reward',()=>{
 const c=make(),npc=STORY_NPCS.find(n=>n.realm===0);
 talkStoryNpc(c,npc.id,T);mainThrough(c,'v31.quest.00.04');
 assert.equal(row(c,'v31.quest.00.05').progress,0);assert.equal(row(c,'v31.quest.00.05').ready,false);
 const coins=c.stones;talkStoryNpc(c,npc.id,T);assert.equal(row(c,'v31.quest.00.05').ready,true);assert.equal(c.stones,coins);
 mainThrough(c,'v31.quest.00.09');
 assert.equal(row(c,'v31.quest.00.10').progress,0);
 const repeated=talkStoryNpc(c,npc.id,T);assert(repeated.progressed.includes('v31.quest.00.10'));
 assert.equal(repeated.rewardStones,0);
});

test('item hand-in is atomic, requires idle local access and respects locked/favorite stacks',()=>{
 const c=make();mainThrough(c,'v31.quest.00.06');const q=quest('v31.quest.00.07');place(c,q);
 c.inventory[q.targetId]=q.goal-1;noChange(c,()=>deliverStoryQuest(c,q.id,T));
 c.inventory[q.targetId]=q.goal;
 for(const flags of [c.journey.locked,c.trades.favorite,c.journey.bagStars??=( {})]){
  flags[q.targetId]=true;noChange(c,()=>deliverStoryQuest(c,q.id,T));delete flags[q.targetId];
 }
 c.journey.area='forest';noChange(c,()=>deliverStoryQuest(c,q.id,T));c.journey.area=q.areaId;
 c.battle={model:2};noChange(c,()=>deliverStoryQuest(c,q.id,T));delete c.battle;
 c.journey.farm.active=true;noChange(c,()=>deliverStoryQuest(c,q.id,T));c.journey.farm.active=false;
 noChange(c,()=>deliverStoryQuest(c,'v31.quest.00.06',T));noChange(c,()=>deliverStoryQuest(c,'unknown',T));
 const coins=c.stones,out=deliverStoryQuest(c,q.id,T);assert(out.delivered);assert.equal(out.rewardStones,0);
 assert.equal(c.inventory[q.targetId],0);assert.equal(c.stones,coins);assert.equal(row(c,q.id).ready,true);
 const once=structuredClone(c);const replay=deliverStoryQuest(c,q.id,T);assert.equal(replay.delivered,false);assert.deepEqual(c,once);
});

test('legacy material hand-in preserves unrelated quality lots and marked pills',()=>{
 const c=make();mainThrough(c,'v31.quest.00.06');const q=quest('v31.quest.00.07');place(c,q);
 c.inventory[q.targetId]=0;delete c.trades.qualities[q.targetId];delete c.trades.marks[q.targetId];
 give(c,q.targetId,q.goal+1);
 const herb=Object.values(catalog).find(x=>x.category==='herb');give(c,herb.id,3,4);
 const pill=Object.values(GOODS).find(x=>x.category==='pill');give(c,pill.id,2,3,1);
 const inventoryBefore=structuredClone(c.inventory),qualitiesBefore=structuredClone(c.trades.qualities),marksBefore=structuredClone(c.trades.marks);
 deliverStoryQuest(c,q.id,T);
 inventoryBefore[q.targetId]-=q.goal;
 assert.deepEqual(c.inventory,inventoryBefore);assert.equal(c.inventory[q.targetId],1);
 assert.deepEqual(c.trades.qualities,qualitiesBefore);assert.deepEqual(c.trades.marks,marksBefore);
 assert.deepEqual(readSave(c),c);
});

test('delivery and claim shared transactions are pure in preview and idempotent through reload/retry',()=>{
 const c=make();mainThrough(c,'v31.quest.00.06');const q=quest('v31.quest.00.07');give(c,q.targetId,q.goal);
 const request={actionId:'story.deliver',targetId:q.id},before=structuredClone(c);
 assert.equal(previewMasterAction(c,request,{mode:'manual'}).ok,true);assert.deepEqual(c,before);
 for(const mode of ['auto','quick','offline']){assert.equal(previewMasterAction(c,request,{mode}).ok,false);assert.deepEqual(c,before);}
 const options={transactionId:'r17/deliver',expectedRevision:masterOps(c).revision,mode:'manual',now:T};
 const delivered=executeMasterAction(c,request,options);assert.equal(delivered.ok,true);assert.equal(delivered.cost.items[q.targetId],q.goal);
 const reloaded=readSave(JSON.parse(JSON.stringify(c))),once=structuredClone(reloaded);
 assert.equal(executeMasterAction(reloaded,request,options).replayed,true);assert.deepEqual(reloaded,once);
 const claim={actionId:'story.claim',targetId:q.id},claimOptions={transactionId:'r17/claim',expectedRevision:masterOps(reloaded).revision,mode:'manual',now:T};
 const coins=BigInt(reloaded.stones);assert.equal(executeMasterAction(reloaded,claim,claimOptions).ok,true);assert.equal(BigInt(reloaded.stones),coins+BigInt(q.rewardStones));
 const paid=structuredClone(reloaded);assert.equal(executeMasterAction(reloaded,claim,claimOptions).replayed,true);assert.deepEqual(reloaded,paid);
 assert.equal(claimStoryQuest(reloaded,q.id,T).rewardStones,0);assert.deepEqual(reloaded,paid);
});

test('NPC shared transaction replay cannot pay or replay a newly opened objective',()=>{
 const c=make();mainThrough(c,'v31.quest.00.04');const npc=STORY_NPCS.find(n=>n.realm===0);
 const request={actionId:'story.talk',targetId:npc.id},options={transactionId:'r17/talk',expectedRevision:masterOps(c).revision,mode:'manual',now:T};
 const coins=c.stones;assert.equal(executeMasterAction(c,request,options).ok,true);assert.equal(c.stones,coins);assert.equal(row(c,'v31.quest.00.05').ready,true);
 mainThrough(c,'v31.quest.00.09');const before=structuredClone(c);
 assert.equal(executeMasterAction(c,request,options).replayed,true);assert.deepEqual(c,before);
 assert.equal(row(c,'v31.quest.00.10').progress,0);
});

test('new boss objectives reject legacy flags and stale/lost receipts but accept one fresh victorious result',()=>{
 const c=make();mainThrough(c,'v31.quest.00.15');const q=quest('v31.quest.00.16');
 c.journey.bosses[q.targetId]=true;reconcileStory(c,T);assert.equal(row(c,q.id).progress,0);
 fight(c,q.targetId,{result:'loss'});assert.equal(row(c,q.id).progress,0);
 c.journey.lastFight.result='win';reconcileStory(c,T);assert.equal(row(c,q.id).progress,0);
 fight(c,q.targetId,{defeated:false});assert.equal(row(c,q.id).progress,0);
 fight(c,q.targetId);assert.equal(row(c,q.id).progress,1);
 const once=structuredClone(c);reconcileStory(c,T);assert.deepEqual(c,once);
});

test('claiming a prerequisite consumes pending battle evidence before its successor opens',()=>{
 const c=make();mainThrough(c,'v31.quest.00.14');
 objective(c,quest('v31.quest.00.15'));
 // Simulate a result committed before the player claims the prior delivery.
 // It cannot be credited to the boss objective that is still locked.
 c.journey.fights++;
 c.journey.lastFight={receipt:'pending/boss/'+c.journey.fights,id:'rootboar',result:'win',enemies:[{id:'rootboar',defeated:true}],at:T,elapsed:600,lines:[],loot:{stones:0,qi:'0',items:[]}};
 claimStoryQuest(c,'v31.quest.00.15',T);
 assert.equal(row(c,'v31.quest.00.16').unlocked,true);assert.equal(row(c,'v31.quest.00.16').progress,0);
 assert.equal(c.missions.story.lastFightNumber,c.journey.fights);
 fight(c,'rootboar');assert.equal(row(c,'v31.quest.00.16').progress,1);
});

test('ordinary enemy counts do not carry into locked quests or reuse a consumed fight serial',()=>{
 const c=make();mainThrough(c,'v31.quest.00.10');const q=quest('v31.quest.00.11');
 assert.equal(row(c,q.id).progress,0);reconcileStory(c,T);assert.equal(row(c,q.id).progress,0);
 fight(c,q.targetId);assert.equal(row(c,q.id).progress,1);
 const old=c.journey.fights; c.journey.lastFight.receipt='changed-receipt-same-serial';reconcileStory(c,T);assert.equal(row(c,q.id).progress,1);
 c.journey.fights=old+1;c.journey.lastFight.receipt=c.missions.story.lastReceipt;reconcileStory(c,T);assert.equal(row(c,q.id).progress,1);
});

test('previously earned battle sizes stay available after story expansion',()=>{
 const c=oldCharacter();c.journey.masterBattle={version:1,wins:{18:true},unlocks:{10:true}};
 assert.equal(battlePackCap(c),20);reconcileStory(c,T);assert.equal(battlePackCap(c),20);
 const before=structuredClone(c.journey.masterBattle);mainThrough(c,'v31.quest.00.20');
 assert.equal(battlePackCap(c),20);assert.deepEqual(c.journey.masterBattle,before);
});

test('all new chapters use .20 for new players and never grant .04 entitlement',()=>{
 const c=make();
 for(const q of STORY_QUESTS){
  complete(c,q);
  if(q.id.endsWith('.04'))assert.equal(storyChapterComplete(c,q.realm),false,q.id);
  if(q.id.endsWith('.20'))assert.equal(storyChapterComplete(c,q.realm),true,q.id);
 }
});
