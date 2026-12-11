// Preflight against real game owners and strict writer hooks. No browser/IDB.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as battle from '../dist/game/combat.js';
import * as story from '../dist/game/site-master/story.js';
import * as campaign from '../dist/game/site-master/campaign.js';
import * as catalog from '../dist/game/site-master/campaign-catalog.js';
import * as world from '../dist/game/world.js';
import * as bag from '../dist/game/bag.js';
import * as masterOps from '../dist/game/site-master/actions.js';
import * as opt from '../dist/game/optimization/state.js';
import {stats} from '../dist/game/stats.js';
import {VERSION} from '../dist/game/data.js';
import {settleSlot} from '../dist/game/settle.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {syncGrades} from '../dist/game/trades/effects.js';
import {campaignControls,campaignPanel} from '../dist/ui/campaign-views.js';
import {normalizeR15CombatFixtureOwner} from '../qa/r15-combat-events-browser.js';
import {R18_SIDE_STORY_GROUP_COUNT} from '../qa/r18-side-story-browser.js';
import {R18_SIDE_REGIONS,r18SideManifest,createR18SideCharacter,prepareR18SideObjective,writeR18LegacyClaimTitle,projectR18SideClaimTitles,r18DeliveryGuardKind,setR18DeliveryGuard,clearR18DeliveryReserve,normalizeR18SideOwner,r18PriorMainProofs,R18_SIDE_BASELINE_SOURCES,assertR18SideBaselines} from '../qa/r18-side-story-fixtures.js';

const T=1796967600000,api={e,s,levels,battle,story,campaign,catalog,world,bag,masterOps,opt,stats};
const baselineEntries=Object.fromEntries(R18_SIDE_REGIONS.map(region=>[region.realm,JSON.parse(fs.readFileSync(new URL('./fixtures/site-'+region.areaId+'-side-baseline.json',import.meta.url)))]));
const before=Object.fromEntries(Object.entries(baselineEntries).map(([realm,entry])=>[realm,entry.before]));
function writer(initial){
 let row={current:s.readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=s.readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);opt.ensureOptimization(c,c.lastAt);row={current:s.readSave(c),backup:old,revision:row.revision+1};return {c:structuredClone(row.current),value,revision:row.revision};
 }};
}

for(const region of R18_SIDE_REGIONS)test('R18 side fixture '+region.realm+' reaches all30 real objectives, delivery guards and canonical UI claims with exact old-title-only full-state parity',async()=>{
 const manifest=r18SideManifest(region,campaign,before[region.realm]),initial=createR18SideCharacter(region,api,T),control=structuredClone(initial);control.id='r18-side-control-'+region.realm;
 const priorMainProofs=r18PriorMainProofs(initial,region,story);
 const liveWriter=writer(initial),oldWriter=writer(control);await liveWriter.edit(initial.id,()=>{});await oldWriter.edit(control.id,()=>{});
 let live=liveWriter.row.current,writes=0,rewards=0,costs=0;const events=[],notices=[];
 const ui=campaignControls({ctx:{masterRealm:region.realm},get:()=>live,mutate:async fn=>{const out=await settleSlot(liveWriter.edit,initial.id,live.lastAt,false,fn);live=out.c;writes++;return out.value.result;},refresh(){},show(){},notify:m=>notices.push(m),go(){},pinStore:{ids:()=>[]}});
 const equalState=count=>{assert.deepEqual(r18PriorMainProofs(live,region,story),priorMainProofs);const projected=projectR18SideClaimTitles(live,manifest);assert.equal(projected.projectedIds.length,count);assert.deepEqual(normalizeR18SideOwner(projected.character,normalizeR15CombatFixtureOwner),normalizeR18SideOwner(oldWriter.row.current,normalizeR15CombatFixtureOwner));};
 const beforeFuture=liveWriter.row;await assert.rejects(ui.handle('campaignClaim:'+manifest.rows[1].id));assert.deepEqual(liveWriter.row,beforeFuture);
 for(let i=0;i<30;i++){
  const q=manifest.rows[i];
  const oldAction=fn=>settleSlot(oldWriter.edit,control.id,oldWriter.row.current.lastAt,false,fn);
  if(q.event==='npcTalked'){
   const npc=catalog.NPC_BY_ID[q.targetId];await ui.handle('campaignVisit:'+npc.areaId);await oldAction((c,t)=>battle.visit(c,npc.areaId,t));await ui.handle('campaignTalk:'+npc.id);await oldAction((c,t)=>campaign.talkToNpc(c,npc.id,t));events.push({event:q.event,id:npc.id,areaId:npc.areaId});
  }else if(q.event==='areaEntered'){
   await ui.handle('campaignVisit:'+q.targetId);await oldAction((c,t)=>battle.visit(c,q.targetId,t));events.push({event:q.event,id:q.targetId});
  }else {events.push(...(await liveWriter.edit(initial.id,c=>prepareR18SideObjective(c,q,api))).value);await oldWriter.edit(control.id,c=>prepareR18SideObjective(c,q,api));live=liveWriter.row.current;}
  equalState(i);
  const copy=structuredClone(live),html=campaignPanel(live,{masterRealm:region.realm,questPinStore:{ids:()=>[]}});assert(html.includes(q.desc));assert.deepEqual(live,copy);
  if(q.event==='deliverItems'){
   const kind=r18DeliveryGuardKind(q);
   if(kind!=='bothExact'){
    for(const [w,id] of [[liveWriter,initial.id],[oldWriter,control.id]])await w.edit(id,c=>setR18DeliveryGuard(c,q,kind,true,api));live=liveWriter.row.current;
    const guarded=liveWriter.row;await assert.rejects(ui.handle('campaignClaim:'+q.id));assert.deepEqual(liveWriter.row,guarded);
   }
   for(const [w,id] of [[liveWriter,initial.id],[oldWriter,control.id]])await w.edit(id,c=>setR18DeliveryGuard(c,q,kind,false,api));live=liveWriter.row.current;
  }
  const stones=BigInt(live.stones),stock=live.inventory[q.targetId]||0;
  await ui.handle('campaignClaim:'+q.id);const now=oldWriter.row.current.lastAt;
  await settleSlot(oldWriter.edit,control.id,now,false,(c,t)=>{const receipt=campaign.claimCampaignQuest(c,q.id,t);writeR18LegacyClaimTitle(c,q,manifest.beforeRows[i],receipt);return receipt;});
  assert.equal(BigInt(live.stones)-stones,BigInt(q.rewardStones));rewards+=q.rewardStones;
  if(q.event==='deliverItems'){
   assert.equal(stock-(live.inventory[q.targetId]||0),q.goal);costs+=q.goal;
   const kind=r18DeliveryGuardKind(q);for(const [w,id] of [[liveWriter,initial.id],[oldWriter,control.id]])await w.edit(id,c=>clearR18DeliveryReserve(c,q,kind,api));live=liveWriter.row.current;
  }
  equalState(i+1);assert.deepEqual(s.readSave(live),live);const once=liveWriter.row.current;await ui.handle('campaignClaim:'+q.id);assert.deepEqual(liveWriter.row.current,once);
 }
 assert.equal(rewards,region.rewardStones);assert.equal(costs,15);
 assert(live.journey.lastFight?.combatEvents?.roots?.length>0,'Final combat journal must remain in the actual current runtime fixture.');
 const withoutJournal=structuredClone(live);delete withoutJournal.journey.lastFight.combatEvents;assert.notDeepEqual(projectR18SideClaimTitles(withoutJournal,manifest).character,projectR18SideClaimTitles(live,manifest).character);assert.equal(events.filter(x=>x.event==='enemyDefeated').length,20);assert.equal(events.filter(x=>x.event==='trialCompleted').length,9);
 assert.equal(writes,85);assert.equal(notices.filter(x=>x==='Đã ghi nhận nhiệm vụ và nhận thưởng.').length,30);
 assert.deepEqual(r18PriorMainProofs(live,region,story),priorMainProofs);assert.equal(Object.keys(priorMainProofs).length,region.realm);
 assert.deepEqual(live.extensionForFuture,{keep:['side-story',region.realm,8,3]});const html=campaignPanel(live,{masterRealm:region.realm,questPinStore:{ids:()=>[]}});
 for(const q of manifest.rows)assert.equal(html.split(q.desc).length-1,1);
 const preview=s.previewImport(JSON.stringify(live));assert.deepEqual(preview.character,live);equalState(30);
});

test('R18 side projection rejects mechanics/identity/log misuse and never hides a non-text state delta',()=>{
 for(const region of R18_SIDE_REGIONS){
  const manifest=r18SideManifest(region,campaign,before[region.realm]),c=createR18SideCharacter(region,api,T),q=manifest.rows[0];prepareR18SideObjective(c,q,api);const receipt=campaign.claimCampaignQuest(c,q.id,c.lastAt);
  const beforeState=structuredClone(c),projected=projectR18SideClaimTitles(c,manifest);assert.equal(projected.projectedIds.length,1);assert.deepEqual(c,beforeState);
  for(const change of [x=>x.stones='1',x=>x.rng++,x=>x.inventory[region.item]++,x=>x.extensionForFuture.keep.push('unexpected')]){const v=structuredClone(c);change(v);assert.notDeepEqual(projectR18SideClaimTitles(v,manifest).character,projected.character);}
  const badRows=structuredClone(before[region.realm]);badRows[0].goal++;assert.throws(()=>r18SideManifest(region,campaign,badRows));
  assert.throws(()=>writeR18LegacyClaimTitle(structuredClone(c),q,manifest.beforeRows[1],receipt));const badLog=structuredClone(c);badLog.logs[0].text+=' unverified';assert.throws(()=>writeR18LegacyClaimTitle(badLog,q,manifest.beforeRows[0],receipt));
  const unclaimed=structuredClone(c);delete unclaimed.missions.campaign.claimed[q.id];assert.throws(()=>projectR18SideClaimTitles(unclaimed,manifest));
  const badReceipt=structuredClone(c);badReceipt.missions.story.lastReceipt=c.id+'/not-a-native-receipt';assert.throws(()=>normalizeR18SideOwner(badReceipt,normalizeR15CombatFixtureOwner));
  const badReward=structuredClone(c);badReward.logs[0].text=q.nameVi+' · +'+(q.rewardStones+1)+' linh thạch.';assert.throws(()=>projectR18SideClaimTitles(badReward,manifest));
  const duplicate=structuredClone(c);duplicate.logs.unshift(structuredClone(duplicate.logs[0]));assert.throws(()=>projectR18SideClaimTitles(duplicate,manifest));
  const missingProof=structuredClone(c);delete missingProof.missions.story.completedChapters[region.realm-1];assert.throws(()=>r18PriorMainProofs(missingProof,region,story));
  const futureProof=structuredClone(c);futureProof.missions.story.completedChapters[region.realm]='master.quest.'+String(region.realm).padStart(2,'0')+'.main.20';assert.throws(()=>r18PriorMainProofs(futureProof,region,story));
  const scopeChange={...region,item:'mat01'};assert.throws(()=>r18SideManifest(scopeChange,campaign,before[region.realm]));
 }
});

test('R18 baseline contract pins each pre-text source and rejects stale integration or missing/extra regions before any storage action',()=>{
 const source='1ac28e46f4c8b240be152f6d707aeabfe72e4a6f',payload={source,sources:Object.fromEntries(Object.entries(baselineEntries).map(([realm,entry])=>[realm,entry.sourceSha])),rows:before};
 assert.equal(assertR18SideBaselines(payload,source),true);assert.deepEqual(payload.sources,R18_SIDE_BASELINE_SOURCES);
 for(const change of [x=>x.source='b'.repeat(40),x=>delete x.sources[10],x=>x.sources[11]=source,x=>x.sources[9]=x.sources[5],x=>x.sources[5]=x.sources[9],x=>delete x.rows[8],x=>x.rows[11]=x.rows[10],x=>x.rows[6].pop()]){
  const bad=structuredClone(payload);change(bad);assert.throws(()=>assertR18SideBaselines(bad,source));
 }
 assert.throws(()=>assertR18SideBaselines(payload,''));
});

test('R18 six-group modules parse and their exact mounted imports resolve; main wiring is parent-owned',()=>{
 assert.equal(R18_SIDE_STORY_GROUP_COUNT,6);assert.equal(R18_SIDE_REGIONS.length,6);
 const runner=fs.readFileSync(new URL('../qa/r18-side-story-browser.js',import.meta.url),'utf8');
 const fixture=fs.readFileSync(new URL('../qa/r18-side-story-fixtures.js',import.meta.url),'utf8');
 for(const source of [runner,fixture]){
  const withoutImports=source.replace(/^import .*?;\n/gm,'').replace(/^export /gm,'');assert.doesNotThrow(()=>new vm.Script(withoutImports));
 }
 assert(runner.includes("from './r18-side-story-fixtures.js'"));assert(fixture.includes("from './r16-side-story-fixtures.js'"));
 assert.equal(new URL('./r18-side-story-fixtures.js','https://qa.example/_qa/r18-side-story-runner.js').pathname,'/_qa/r18-side-story-fixtures.js');
 assert.equal(new URL('./r16-side-story-fixtures.js','https://qa.example/_qa/r18-side-story-fixtures.js').pathname,'/_qa/r16-side-story-fixtures.js');
 assert(runner.indexOf('assertR18SideBaselines(baseline,cfg.expected.source)')<runner.indexOf('await s.addSlot(c)'));
 assert(runner.includes("fetch('/_qa/r18-side-baselines.json'"));
 for(const region of R18_SIDE_REGIONS){const entry=baselineEntries[region.realm];assert.equal(entry.sourceSha,R18_SIDE_BASELINE_SOURCES[region.realm]);assert.equal(entry.before.length,30);}
});
