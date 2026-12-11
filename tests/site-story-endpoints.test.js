import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {readSave,selectCopy,previewImport,NewerSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {startBattle,visit} from '../dist/game/combat.js';
import {ENEMIES} from '../dist/game/world.js';
import {STORY_QUESTS,STORY_REWARD_BUDGET,reconcileStory,claimStoryQuest,storyProgress,validStory} from '../dist/game/site-master/story.js';
import {STORY_STATE_VERSION,STORY_CHAPTERS,storyChapterComplete,canonicalChapterComplete} from '../dist/game/site-master/chapter-policy.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,ensureCampaign,reconcileCampaign,talkToNpc,claimCampaignQuest,startWorldTrial,claimWorldTrial} from '../dist/game/site-master/campaign.js';
import {battlePackCap,battleUnlockStatus,unlockBattleTier} from '../dist/game/site-master/battle-unlocks.js';
import {storyPanel} from '../dist/ui/site-master-views.js';

const T=1796876400233;
function make(){
 const c=createCharacter({name:'Chương hai mươi',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-story-endpoint'},T);
 c.stage=40;c.realmLevel=60;
 // Isolate the real event/claim routes; this fixture does not measure balance.
 c.master={version:2,modifiers:['atk','hp'].map(statId=>({sourceId:'qa:story:'+statId,targetId:'character',statId,value:1000000,operation:'add',scope:'permanent',origin:'master'}))};
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return c;
}
function legacy(count){
 const c=make();c.missions.story={version:1,progress:{},claimed:{},lastReceipt:null,lastFightNumber:-1,unknown:{retained:['receipt',73]}};
 for(const q of STORY_QUESTS.slice(0,count)){c.missions.story.progress[q.id]=q.goal;c.missions.story.claimed[q.id]=true;}
 return c;
}
function event(c,q){
 if(q.event==='areaEntered'){visit(c,q.targetId,c.lastAt);reconcileStory(c,c.lastAt);}
 else if(q.event==='npcTalked'){const npc=NPCS.find(n=>n.id===q.targetId);visit(c,npc.areaId,c.lastAt);talkToNpc(c,npc.id,c.lastAt);}
 else if(q.event==='enemyDefeated'||q.event==='bossDefeated'){
  for(let n=0;n<q.goal;n++){
   c.journey.area=ENEMIES[q.targetId].area;c.journey.visits[c.journey.area]=3;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
   startBattle(c,q.targetId,c.lastAt);advance(c,c.lastAt+90000);assert.equal(c.journey.lastFight.result,'win');reconcileStory(c,c.lastAt);
  }
 }else if(q.event==='trialCompleted'){
  const trial=WORLD_TRIALS.find(t=>t.id===q.targetId);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
  startWorldTrial(c,trial.id,startBattle,visit,c.lastAt);advance(c,c.lastAt+90000);reconcileCampaign(c,c.lastAt);
  assert.equal(c.missions.campaign.trials[trial.id].completed,true);
 }else assert.equal(q.event,'storyChoice');
}
function claim(c,q,handler){
 event(c,q);const before=BigInt(c.stones),r=handler(c,q.id,c.lastAt);
 assert.equal(r.claimed,true,q.id);assert.equal(BigInt(c.stones)-before,BigInt(q.rewardStones),q.id);
 const paid=structuredClone(c);assert.equal(handler(c,q.id,c.lastAt).claimed,false);assert.deepEqual(c,paid);
}

test('chapter metadata resolves the existing 44 plus 176 main IDs without replacing campaign or side IDs',()=>{
 assert.equal(STORY_STATE_VERSION,2);assert.equal(STORY_CHAPTERS.length,11);
 assert.equal(STORY_QUESTS.length,44);assert.equal(CAMPAIGN_QUESTS.length,506);
 assert.equal(CAMPAIGN_QUESTS.filter(q=>q.kind==='side').length,330);
 for(const ch of STORY_CHAPTERS){
  assert(STORY_QUESTS.some(q=>q.id===ch.firstQuestId&&q.realm===ch.realm));
  assert(STORY_QUESTS.some(q=>q.id===ch.legacyEndingQuestId&&q.realm===ch.realm));
  assert(CAMPAIGN_QUESTS.some(q=>q.id===ch.endingQuestId&&q.realm===ch.realm&&q.kind==='main'&&q.event==='storyChoice'));
 }
 const map=new Map([...STORY_QUESTS,...CAMPAIGN_QUESTS].map(q=>[q.id,q]));
 const visited=new Set();
 const walk=(id,seen=new Set())=>{assert(!seen.has(id),'cycle '+id);if(visited.has(id))return;const q=map.get(id);assert(q);seen.add(id);if(q.prerequisite)walk(q.prerequisite,new Set(seen));const ch=STORY_CHAPTERS.find(ch=>ch.firstQuestId===id);if(ch?.realm)walk(STORY_CHAPTERS[ch.realm-1].endingQuestId,new Set(seen));visited.add(id);};
 for(const id of map.keys())walk(id);
});

test('all eleven expanded chapters use actual target events, canonical ending proofs and once-only unchanged rewards',()=>{
 const c=make();reconcileStory(c,T);ensureCampaign(c);let legacyPaid=0,campaignPaid=0;
 c.journey.masterBattle={version:1,wins:{18:true},unlocks:{}};
 for(const ch of STORY_CHAPTERS){
  for(const q of STORY_QUESTS.filter(q=>q.realm===ch.realm)){claim(c,q,claimStoryQuest);legacyPaid+=q.rewardStones;}
  assert.equal(storyChapterComplete(c,ch.realm),false);assert.equal(canonicalChapterComplete(c,ch.realm),false);
  if(ch.realm<10)assert.equal(storyProgress(c).find(q=>q.id===STORY_CHAPTERS[ch.realm+1].firstQuestId).unlocked,false);
  if(ch.realm===9)assert.equal(battleUnlockStatus(c)[10].requirements.chapter,false);
  for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===ch.realm)){claim(c,q,claimCampaignQuest);campaignPaid+=q.rewardStones;}
  assert.equal(c.missions.story.completedChapters[ch.realm],ch.endingQuestId);
  assert.equal(storyChapterComplete(c,ch.realm),true);assert.equal(canonicalChapterComplete(c,ch.realm),true);
  assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
  if(ch.realm<10)assert.equal(storyProgress(c).find(q=>q.id===STORY_CHAPTERS[ch.realm+1].firstQuestId).unlocked,true);
 }
 assert.equal(legacyPaid,STORY_REWARD_BUDGET);assert.equal(campaignPaid,CAMPAIGN_QUESTS.filter(q=>q.kind==='main').reduce((n,q)=>n+q.rewardStones,0));
 assert.equal(Object.keys(c.missions.story.claimed).length,44);assert.equal(Object.keys(c.missions.campaign.claimed).length,176);
 assert.equal(battleUnlockStatus(c)[10].ready,true);assert.equal(unlockBattleTier(c,10),true);assert.equal(battlePackCap(c),20);
 const copy=structuredClone(c),html=storyPanel(c);assert.match(html,/220 \/ 220 nhiệm vụ chính/);assert.match(html,/11 \/ 11 chương đã hoàn tất chính tuyến/);assert.deepEqual(c,copy);
});

test('old earned rights survive a pure v1 read then an idempotent v2 transition with campaign and unknown fields intact',()=>{
 const c=legacy(4);ensureCampaign(c);c.missions.campaign.unknown={keep:'campaign receipt'};c.missions.campaign.npcs[NPCS[0].id]=true;
 c.extensions={vendor:{keep:true}};c.journey.masterBattle={version:1,wins:{18:true},unlocks:{10:true}};
 const raw=JSON.stringify(c),loaded=readSave(c);assert.equal(JSON.stringify(loaded),raw);assert.equal(JSON.stringify(c),raw);
 const before=structuredClone(c);storyPanel(c);storyProgress(c);assert.equal(storyChapterComplete(c,0),true);assert.deepEqual(c,before);
 reconcileStory(c,T);assert.equal(c.missions.story.version,2);assert.deepEqual(c.missions.story.completedChapters,{'0':'v31.quest.00.04'});
 assert.deepEqual(c.missions.story.unknown,before.missions.story.unknown);assert.deepEqual(c.missions.campaign,before.missions.campaign);
 assert.equal(c.stones,before.stones);assert.equal(battlePackCap(c),20);assert.equal(canonicalChapterComplete(c,0),false);
 const once=structuredClone(c);reconcileStory(c,T);assert.deepEqual(c,once);assert.deepEqual(readSave(c),c);
 assert.match(storyPanel(c),/Giữ quyền mở chương đã kiếm ở 1 chương/);
});

test('a previously unclaimed legacy .04 upgrades before payout and cannot mint a grandfathered right',()=>{
 const c=legacy(3),before=BigInt(c.stones);
 assert.equal(claimStoryQuest(c,'v31.quest.00.04',T).claimed,true);
 assert.equal(BigInt(c.stones)-before,20n);assert.equal(c.missions.story.version,2);
 assert.deepEqual(c.missions.story.completedChapters,{});assert.equal(storyChapterComplete(c,0),false);
 assert.equal(storyProgress(c).find(q=>q.id==='v31.quest.01.01').unlocked,false);
 const once=structuredClone(c);assert.equal(claimStoryQuest(c,'v31.quest.00.04',T).claimed,false);assert.deepEqual(c,once);assert.deepEqual(readSave(c),c);
});

test('old claimed campaign endings and all prior receipt namespaces migrate without a second payout',()=>{
 const c=legacy(44);ensureCampaign(c);
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===0)){c.missions.campaign.progress[q.id]=q.goal;c.missions.campaign.claimed[q.id]=true;}
 c.missions.campaign.npcs[NPCS[0].id]=true;c.missions.campaign.lastReceipt='previous-battle';c.missions.campaign.lastFightNumber=0;
 const before=structuredClone(c),raw=JSON.stringify(c);assert.equal(JSON.stringify(readSave(c)),raw);
 reconcileStory(c,T);assert.equal(c.missions.story.version,2);assert.equal(Object.keys(c.missions.story.completedChapters).length,11);
 assert.deepEqual(c.missions.campaign,before.missions.campaign);assert.equal(c.stones,before.stones);
 const migrated=structuredClone(c);assert.equal(claimCampaignQuest(c,'master.quest.00.main.20',T).claimed,false);assert.deepEqual(c,migrated);assert.deepEqual(readSave(c),c);
});

test('an active legacy battle and a paid trial receipt survive the chapter transition unchanged',()=>{
 const c=legacy(4);ensureCampaign(c);
 const trial=WORLD_TRIALS[0],e=Object.values(ENEMIES).find(row=>!row.boss);
 const oldStory=structuredClone(c.missions.story);
 startWorldTrial(c,trial.id,startBattle,visit,T);advance(c,T+90000);assert.equal(claimWorldTrial(c,trial.id,c.lastAt).claimed,true);
 // Keep the actual paid trial receipt while constructing the historical story policy.
 c.missions.story=oldStory;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.journey.area=e.area;c.journey.visits[e.area]=3;startBattle(c,e.id,c.lastAt);
 const before=structuredClone(c);assert.deepEqual(readSave(c),before);
 reconcileStory(c,T);assert.equal(c.missions.story.version,2);
 assert.deepEqual(c.battle,before.battle);assert.deepEqual(c.missions.campaign,before.missions.campaign);assert.equal(c.stones,before.stones);
 assert.deepEqual(readSave(c),c);
});

test('forged, contradictory and noncanonical completion proofs reject without changing the raw input',()=>{
 const c=legacy(4);reconcileStory(c,T);
 for(const proofs of [{'0':'master.quest.00.main.20'},{'1':'v31.quest.00.04'},{'00':'v31.quest.00.04'},{'11':'v31.quest.00.04'},{'0':false},[]]){
  const bad=structuredClone(c);bad.missions.story.completedChapters=proofs;const raw=JSON.stringify(bad);assert.throws(()=>readSave(bad));assert.equal(JSON.stringify(bad),raw);
 }
 const noReceipt=structuredClone(c);delete noReceipt.missions.story.claimed['v31.quest.00.04'];assert.throws(()=>readSave(noReceipt));
 const noRight=structuredClone(c);noRight.missions.story.completedChapters={};noRight.missions.story.claimed['v31.quest.01.01']=true;noRight.missions.story.progress['v31.quest.01.01']=1;assert.throws(()=>readSave(noRight));
 const missingCanonical=structuredClone(c);ensureCampaign(missingCanonical);
 for(const q of CAMPAIGN_QUESTS.filter(q=>q.realm===0&&q.kind==='main')){missingCanonical.missions.campaign.progress[q.id]=q.goal;missingCanonical.missions.campaign.claimed[q.id]=true;}
 missingCanonical.missions.story.completedChapters={};assert.throws(()=>readSave(missingCanonical));
 const blocked=make(),before=structuredClone(blocked);assert.throws(()=>claimCampaignQuest(blocked,'master.quest.00.main.20',T));assert.deepEqual(blocked,before);
});

test('future story3 refuses read, fallback and import while Save8 DB3 OPT6 remain fixed',()=>{
 const backup=legacy(4),current=structuredClone(backup);current.missions.story={version:3,unknown:'retain'};
 const row={id:current.id,current,backup,revision:8,unknown:{envelope:true}},raw=JSON.stringify(row);
 assert.throws(()=>readSave(current),NewerSave);assert.throws(()=>selectCopy(row),NewerSave);assert.throws(()=>previewImport(raw),NewerSave);assert.equal(JSON.stringify(row),raw);
 assert.equal(backup.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

test('an unknown historical completion field is preserved and cannot be overwritten by migration',()=>{
 const c=legacy(3);c.missions.story.completedChapters={vendor:'historical unknown metadata'};
 const before=structuredClone(c);assert.deepEqual(readSave(c),before);
 assert.throws(()=>claimStoryQuest(c,'v31.quest.00.04',T),/chưa nhận diện/);assert.deepEqual(c,before);
});

test('failed transactional draft cannot persist a policy change or reward; retry credits once',()=>{
 let stored=legacy(3);const before=structuredClone(stored);
 const edit=(fn,fail=false)=>{const draft=readSave(stored),value=fn(draft);if(fail)throw Error('simulated commit failure');stored=readSave(draft);return value;};
 assert.throws(()=>edit(c=>claimStoryQuest(c,'v31.quest.00.04',T),true),/commit failure/);assert.deepEqual(stored,before);
 edit(c=>claimStoryQuest(c,'v31.quest.00.04',T));assert.equal(stored.missions.story.version,2);assert.equal(storyChapterComplete(stored,0),false);
 const paid=structuredClone(stored);edit(c=>claimStoryQuest(c,'v31.quest.00.04',T));assert.deepEqual(stored,paid);
});
