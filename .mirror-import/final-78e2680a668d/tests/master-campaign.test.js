import {DAILY_MISSIONS,claimDailyMission} from '../dist/game/missions.js';
import {missionReward} from '../dist/game/site-master/mission-rewards.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {readSave,NewerSave,selectCopy} from '../dist/game/storage.js';
import {visit,startBattle} from '../dist/game/combat.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {STORY_QUESTS,reconcileStory,claimStoryQuest} from '../dist/game/site-master/story.js';
import {CAMPAIGN_COUNTS,NPC_BY_ID,CAMPAIGN_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,ensureCampaign,campaignProgress,reconcileCampaign,talkToNpc,claimCampaignQuest,trialProgress,startWorldTrial,claimWorldTrial,validCampaign} from '../dist/game/site-master/campaign.js';
import {campaignPanel,campaignControls} from '../dist/ui/campaign-views.js';
const T=1796876400000;
const make=()=>createCharacter({name:'QA Master Sơn Hà',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-campaign'},T);
function open(c){reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);ensureCampaign(c);}

test('all world, NPC, quest and trial records have resolvable semantic targets and an acyclic reachable graph',()=>{
 assert.deepEqual(CAMPAIGN_COUNTS,{chapters:11,main:220,side:330,npc:200,areas:55,trials:110});
 const quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS],map=Object.fromEntries(quests.map(q=>[q.id,q]));assert.equal(new Set(quests.map(x=>x.id)).size,550);
 const walk=(id,seen=new Set())=>{assert(!seen.has(id),'cycle '+id);const q=map[id];assert(q,id);if(q.prerequisite){seen.add(id);walk(q.prerequisite,seen);}};
 for(const q of quests){walk(q.id);assert(AREAS[q.areaId]);if(q.event==='npcTalked')assert(NPC_BY_ID[q.targetId]);if(q.event==='deliverItems')assert(GOODS[q.targetId]);if(q.event==='trialCompleted')assert(TRIAL_BY_ID[q.targetId]);if(q.event==='enemyDefeated')assert(ENEMIES[q.targetId]);}
 for(const a of Object.values(AREAS)){assert(a.enemies.length);if(a.parentId){assert(AREAS[a.parentId]);assert(map[a.requiresQuest]);}for(const id of [...a.enemies,a.boss,a.hidden])assert(ENEMIES[id]);}
 assert.equal(new Set(NPCS.map(x=>x.id)).size,200);assert.equal(new Set(NPCS.map(x=>x.nameVi)).size,200);
 for(const n of NPCS){assert(AREAS[n.areaId]);assert(n.dialogue.length>=2);assert(n.effects[0].targetId===n.id);}
 for(const x of WORLD_TRIALS){assert(AREAS[x.areaId]);assert(ENEMIES[x.enemyId]);assert(!x.prerequisite||TRIAL_BY_ID[x.prerequisite]);assert(x.timeMs<=90000);}
});

test('opening Master panels, filters and catalog details never modifies a legacy save',()=>{
 const c=make(),copy=structuredClone(c);campaignProgress(c);trialProgress(c);campaignPanel(c);assert.deepEqual(c,copy);assert(readSave(c));
});

test('legacy area remains open, district quest gate applies only to newly authored routes, real dialogue has no repeated reward',()=>{
 const c=make();assert.throws(()=>visit(c,'master.area.village.road',T));visit(c,'village',T);open(c);
 visit(c,'master.area.village.road',T);const stones=c.stones;
 assert.throws(()=>talkToNpc(c,'master.npc.village.herbalist',T));
 talkToNpc(c,'master.npc.village.guide',T);reconcileCampaign(c,T);
 const id='master.quest.00.side.01';assert(campaignProgress(c).find(q=>q.id===id).ready);
 assert(claimCampaignQuest(c,id,T).claimed);const paid=c.stones;assert.notEqual(paid,stones);
 talkToNpc(c,'master.npc.village.guide',T);assert.equal(claimCampaignQuest(c,id,T).claimed,false);assert.equal(c.stones,paid);
 assert(validCampaign(c));assert.deepEqual(readSave(c).missions.campaign,c.missions.campaign);
});

test('a real new-district battle completes its trial exactly once; replay grants normal battle loot but no second trial payout',()=>{
 const c=make();c.stage=40;c.realmLevel=60;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;open(c);
 const id='master.trial.village.scout';startWorldTrial(c,id,startBattle,visit,T);
 assert.equal(c.battle.areaId,'master.area.village.road');const saved=readSave(c);advance(saved,T+90000);
 reconcileCampaign(saved,saved.lastAt);assert.equal(saved.journey.lastFight.result,'win');assert(saved.missions.campaign.trials[id].completed);
 const receipt=claimWorldTrial(saved,id,saved.lastAt);assert(receipt.claimed);const coins=saved.stones;
 assert.equal(claimWorldTrial(saved,id,saved.lastAt).claimed,false);assert.equal(saved.stones,coins);
 startWorldTrial(saved,id,startBattle,visit,saved.lastAt);advance(saved,saved.lastAt+90000);reconcileCampaign(saved,saved.lastAt);
 assert.equal(saved.missions.campaign.trials[id].attempts,2);assert.equal(claimWorldTrial(saved,id,saved.lastAt).claimed,false);assert(readSave(saved));
});

test('quest claim rejects incomplete objectives and locked deliveries without changing any ledger',()=>{
 const c=make();open(c);const original=structuredClone(c);
 assert.throws(()=>claimCampaignQuest(c,'master.quest.00.main.05',T));assert.deepEqual(c,original);
 const q=CAMPAIGN_BY_ID['master.quest.00.side.04'],s=c.missions.campaign;
 for(let n=1;n<=3;n++){const id='master.quest.00.side.'+String(n).padStart(2,'0');s.progress[id]=CAMPAIGN_BY_ID[id].goal;s.claimed[id]=true;}
 c.inventory[q.targetId]=10;c.journey.locked[q.targetId]=true;
 const locked=structuredClone(c);assert.throws(()=>claimCampaignQuest(c,q.id,T));assert.deepEqual(c,locked);
 delete c.journey.locked[q.targetId];claimCampaignQuest(c,q.id,T);assert.equal(c.inventory[q.targetId],10-q.goal);assert(readSave(c));
});

test('future nested Master namespaces block backup fallback and current campaign unknown metadata survives a round trip',()=>{
 const c=make();open(c);c.missions.campaign.futureMetadata={note:'preserve'};
 assert.deepEqual(readSave(c).missions.campaign.futureMetadata,{note:'preserve'});
 const newer=structuredClone(c);newer.missions.campaign.version=2;assert.throws(()=>readSave(newer),NewerSave);assert.throws(()=>selectCopy({id:c.id,current:newer,backup:c}),NewerSave);
});

test('campaign UI uses the supplied write transaction and navigates to the actual district',async()=>{
 let c=make(),writes=0,destination='';const ctx={};
 const ui=campaignControls({ctx,get:()=>c,mutate:async fn=>{const copy=structuredClone(c);fn(copy,T);c=readSave(copy);writes++;},refresh:()=>{},show:()=>{},notify:()=>{},go:x=>{destination=x;}});
 await ui.handle('campaignInit');claimStoryQuest(c,'v31.quest.00.01',T);
 await ui.handle('campaignVisit:master.area.village.road');assert.equal(destination,'world');assert.equal(c.journey.area,'master.area.village.road');
 await ui.handle('campaignTalk:master.npc.village.guide');assert.equal(writes,3);assert(c.missions.campaign.npcs['master.npc.village.guide']);
});


test('mission reward bonus reaches canonical daily and story claims once, with preview and reload parity',()=>{
 const c=make();c.master={version:2,modifiers:[{sourceId:'qa:mission',targetId:'character',statId:'mission',operation:'add',value:.2,scope:'permanent',origin:'master'}]};
 const daily=DAILY_MISSIONS[0];c.missions.daily.progress[daily.event]=daily.goal;let before=BigInt(c.stones);
 claimDailyMission(c,daily.id,T);assert.equal(BigInt(c.stones)-before,BigInt(missionReward(c,daily.stones)));
 const saved=readSave(c),once=JSON.stringify(saved);assert.throws(()=>claimDailyMission(saved,daily.id,T));assert.equal(JSON.stringify(saved),once);
 reconcileStory(c,T);const q=STORY_QUESTS.find(q=>q.id==='v31.quest.00.01');before=BigInt(c.stones);
 claimStoryQuest(c,q.id,T);assert.equal(BigInt(c.stones)-before,BigInt(missionReward(c,q.rewardStones)));assert(readSave(c));
});
