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
import {assertR16SourceBinding} from '../qa/r16-source-binding.js';
import {R16_SIDE_STORY_GROUP_COUNT} from '../qa/r16-side-story-browser.js';
import {R16_SIDE_REGIONS,r16SideManifest,createR16SideCharacter,prepareR16SideObjective,writeR16LegacyClaimTitle,projectR16SideClaimTitles,r16DeliveryGuardKind,setR16DeliveryGuard,clearR16DeliveryReserve,normalizeR16SideOwner} from '../qa/r16-side-story-fixtures.js';

const T=1796967600000,api={e,s,levels,battle,story,campaign,catalog,world,bag,masterOps,opt,stats};
const before=[JSON.parse(fs.readFileSync(new URL('./fixtures/site-village-side-baseline.json',import.meta.url))).before,JSON.parse(fs.readFileSync(new URL('./fixtures/site-forest-side-baseline.json',import.meta.url))).selectedBefore];
function writer(initial){
 let row={current:s.readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=s.readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);opt.ensureOptimization(c,c.lastAt);row={current:s.readSave(c),backup:old,revision:row.revision+1};return {c:structuredClone(row.current),value,revision:row.revision};
 }};
}

test('R16 exact source gate refuses missing, stale, dirty and foreign namespace metadata before any browser work',()=>{
 const cfg={runId:'1234567890abcdef',base:'/site-r4-qa-1234567890abcdef/',scope:'a'.repeat(64),expected:{source:'b'.repeat(40),harness:'c'.repeat(64),runtime:'d'.repeat(64)}};
 const m={runId:cfg.runId,runtimePrefix:cfg.base,accountScope:cfg.scope,gitHead:cfg.expected.source,harnessSHA256:cfg.expected.harness,source:{sha256:cfg.expected.runtime},qaTracked:true,qaDirtyFiles:[]};
 assert(assertR16SourceBinding(m,cfg));
 for(const mutate of [x=>x.gitHead='e'.repeat(40),x=>x.harnessSHA256='e'.repeat(64),x=>x.source.sha256='e'.repeat(64),x=>x.runId='abcdef1234567890',x=>x.runtimePrefix='/old/',x=>x.accountScope='0'.repeat(64),x=>x.qaTracked=false,x=>x.qaDirtyFiles=['qa/changed.js']]){const x=structuredClone(m);mutate(x);assert.throws(()=>assertR16SourceBinding(x,cfg));}
 for(const mutate of [x=>delete x.expected.source,x=>delete x.expected.harness,x=>delete x.expected.runtime,x=>x.base='/',x=>x.runId='legacy']){const x=structuredClone(cfg);mutate(x);assert.throws(()=>assertR16SourceBinding(m,x));}
});

for(const region of R16_SIDE_REGIONS)test('R16 side fixture '+region.realm+' reaches all30 real objectives, delivery guards and canonical UI claims with exact old-title-only full-state parity',async()=>{
 const manifest=r16SideManifest(region,campaign,before[region.realm]),initial=createR16SideCharacter(region,api,T),control=structuredClone(initial);control.id='r16-side-control-'+region.realm;
 const liveWriter=writer(initial),oldWriter=writer(control);await liveWriter.edit(initial.id,()=>{});await oldWriter.edit(control.id,()=>{});
 let live=liveWriter.row.current,writes=0,rewards=0,costs=0;const events=[],notices=[];
 const ui=campaignControls({ctx:{masterRealm:region.realm},get:()=>live,mutate:async fn=>{const out=await settleSlot(liveWriter.edit,initial.id,live.lastAt,false,fn);live=out.c;writes++;return out.value.result;},refresh(){},show(){},notify:m=>notices.push(m),go(){},pinStore:{ids:()=>[]}});
 const equalState=count=>{const projected=projectR16SideClaimTitles(live,manifest);assert.equal(projected.projectedIds.length,count);assert.deepEqual(normalizeR16SideOwner(projected.character,normalizeR15CombatFixtureOwner),normalizeR16SideOwner(oldWriter.row.current,normalizeR15CombatFixtureOwner));};
 const beforeFuture=liveWriter.row;await assert.rejects(ui.handle('campaignClaim:'+manifest.rows[1].id));assert.deepEqual(liveWriter.row,beforeFuture);
 for(let i=0;i<30;i++){
  const q=manifest.rows[i];
  const oldAction=fn=>settleSlot(oldWriter.edit,control.id,oldWriter.row.current.lastAt,false,fn);
  if(q.event==='npcTalked'){
   const npc=catalog.NPC_BY_ID[q.targetId];await ui.handle('campaignVisit:'+npc.areaId);await oldAction((c,t)=>battle.visit(c,npc.areaId,t));await ui.handle('campaignTalk:'+npc.id);await oldAction((c,t)=>campaign.talkToNpc(c,npc.id,t));events.push({event:q.event,id:npc.id,areaId:npc.areaId});
  }else if(q.event==='areaEntered'){
   await ui.handle('campaignVisit:'+q.targetId);await oldAction((c,t)=>battle.visit(c,q.targetId,t));events.push({event:q.event,id:q.targetId});
  }else {events.push(...(await liveWriter.edit(initial.id,c=>prepareR16SideObjective(c,q,api))).value);await oldWriter.edit(control.id,c=>prepareR16SideObjective(c,q,api));live=liveWriter.row.current;}
  equalState(i);
  const copy=structuredClone(live),html=campaignPanel(live,{masterRealm:region.realm,questPinStore:{ids:()=>[]}});assert(html.includes(q.desc));assert.deepEqual(live,copy);
  if(q.event==='deliverItems'){
   const kind=r16DeliveryGuardKind(q);
   if(kind!=='bothExact'){
    for(const [w,id] of [[liveWriter,initial.id],[oldWriter,control.id]])await w.edit(id,c=>setR16DeliveryGuard(c,q,kind,true,api));live=liveWriter.row.current;
    const guarded=liveWriter.row;await assert.rejects(ui.handle('campaignClaim:'+q.id));assert.deepEqual(liveWriter.row,guarded);
   }
   for(const [w,id] of [[liveWriter,initial.id],[oldWriter,control.id]])await w.edit(id,c=>setR16DeliveryGuard(c,q,kind,false,api));live=liveWriter.row.current;
  }
  const stones=BigInt(live.stones),stock=live.inventory[q.targetId]||0;
  await ui.handle('campaignClaim:'+q.id);const now=oldWriter.row.current.lastAt;
  await settleSlot(oldWriter.edit,control.id,now,false,(c,t)=>{const receipt=campaign.claimCampaignQuest(c,q.id,t);writeR16LegacyClaimTitle(c,q,manifest.beforeRows[i],receipt);return receipt;});
  assert.equal(BigInt(live.stones)-stones,BigInt(q.rewardStones));rewards+=q.rewardStones;
  if(q.event==='deliverItems'){
   assert.equal(stock-(live.inventory[q.targetId]||0),q.goal);costs+=q.goal;
   const kind=r16DeliveryGuardKind(q);for(const [w,id] of [[liveWriter,initial.id],[oldWriter,control.id]])await w.edit(id,c=>clearR16DeliveryReserve(c,q,kind,api));live=liveWriter.row.current;
  }
  equalState(i+1);assert.deepEqual(s.readSave(live),live);const once=liveWriter.row.current;await ui.handle('campaignClaim:'+q.id);assert.deepEqual(liveWriter.row.current,once);
 }
 assert.equal(rewards,region.rewardStones);assert.equal(costs,15);assert.equal(events.filter(x=>x.event==='enemyDefeated').length,20);assert.equal(events.filter(x=>x.event==='trialCompleted').length,9);
 assert.equal(writes,85);assert.equal(notices.filter(x=>x==='Đã ghi nhận nhiệm vụ và nhận thưởng.').length,30);
 assert.equal(story.storyChapterComplete(live,region.realm),false);if(region.realm===1)assert.equal(live.missions.story.completedChapters[0],'master.quest.00.main.20');
 assert.deepEqual(live.extensionForFuture,{keep:['side-story',region.realm,8,3]});const html=campaignPanel(live,{masterRealm:region.realm,questPinStore:{ids:()=>[]}});
 for(const q of manifest.rows)assert.equal(html.split(q.desc).length-1,1);
 const preview=s.previewImport(JSON.stringify(live));assert.deepEqual(preview.character,live);equalState(30);
});

test('R16 side projection rejects mechanics/identity/log misuse and never hides a non-text state delta',()=>{
 for(const region of R16_SIDE_REGIONS){
  const manifest=r16SideManifest(region,campaign,before[region.realm]),c=createR16SideCharacter(region,api,T),q=manifest.rows[0];prepareR16SideObjective(c,q,api);const receipt=campaign.claimCampaignQuest(c,q.id,c.lastAt);
  const beforeState=structuredClone(c),projected=projectR16SideClaimTitles(c,manifest);assert.equal(projected.projectedIds.length,1);assert.deepEqual(c,beforeState);
  for(const change of [x=>x.stones='1',x=>x.rng++,x=>x.inventory[region.item]++,x=>x.extensionForFuture.keep.push('unexpected')]){const v=structuredClone(c);change(v);assert.notDeepEqual(projectR16SideClaimTitles(v,manifest).character,projected.character);}
  const badRows=structuredClone(before[region.realm]);badRows[0].goal++;assert.throws(()=>r16SideManifest(region,campaign,badRows));
  assert.throws(()=>writeR16LegacyClaimTitle(structuredClone(c),q,manifest.beforeRows[1],receipt));const badLog=structuredClone(c);badLog.logs[0].text+=' unverified';assert.throws(()=>writeR16LegacyClaimTitle(badLog,q,manifest.beforeRows[0],receipt));
  const unclaimed=structuredClone(c);delete unclaimed.missions.campaign.claimed[q.id];assert.throws(()=>projectR16SideClaimTitles(unclaimed,manifest));
  const badReceipt=structuredClone(c);badReceipt.missions.story.lastReceipt=c.id+'/not-a-native-receipt';assert.throws(()=>normalizeR16SideOwner(badReceipt,normalizeR15CombatFixtureOwner));
 }
});

test('R16 dashboard and mounted helpers parse without launching Preview',()=>{
 const source=fs.readFileSync(new URL('../qa/site-r4-browser.mjs',import.meta.url),'utf8'),start=source.indexOf('async function browserSuite(cfg){'),end=source.indexOf('\nfunction html()',start);
 assert(start>0&&end>start);assert.doesNotThrow(()=>new vm.Script(source.slice(start,end)));
 assert.equal(R16_SIDE_STORY_GROUP_COUNT,2);assert.equal(R16_SIDE_REGIONS.length,2);
});

test('R16 emitted page starts disabled and mounts helpers at their actual relative browser URLs',()=>{
 const source=fs.readFileSync(new URL('../qa/site-r4-browser.mjs',import.meta.url),'utf8'),start=source.indexOf('async function browserSuite(cfg){'),htmlStart=source.indexOf('\nfunction html()',start),htmlEnd=source.indexOf('\nasync function body(req)',htmlStart);
 const cfg={runId:'1234567890abcdef',base:'/site-r4-qa-1234567890abcdef/',peer:'/site-r4-qa-1234567890abcdef/qa-peer.html',scope:'a'.repeat(64),expected:{source:'b'.repeat(40),harness:'c'.repeat(64),runtime:'d'.repeat(64)}};
 const context=vm.createContext({config:cfg,assertR16SourceBinding});new vm.Script(source.slice(start,htmlEnd)+'\nglobalThis.emitted=html();').runInContext(context);
 const html=context.emitted,script=/<script type="module">([\s\S]*)<\/script>/.exec(html)?.[1];assert(script);assert(html.includes('<button id="run" disabled>'));assert(script.includes('assertR16SourceBinding(metadata,cfg);button.disabled=false'));
 assert.doesNotThrow(()=>new vm.Script('(async()=>{'+script+'});'));
 const literal=/const r16Helpers=(\{[^;]+\});/.exec(source)?.[1];assert(literal);const routes=vm.runInNewContext('('+literal+')');
 assert.deepEqual(Object.keys(routes).sort(),['/_qa/r15-combat-events-runner.js','/_qa/r16-combat-auto-item-runner.js','/_qa/r16-side-story-fixtures.js','/_qa/r16-side-story-runner.js']);
 for(const file of Object.values(routes))assert(fs.existsSync(new URL('../'+file,import.meta.url)));
 const helper=fs.readFileSync(new URL('../qa/r16-side-story-browser.js',import.meta.url),'utf8');assert(helper.includes("from './r16-side-story-fixtures.js'"));assert.equal(new URL('./r16-side-story-fixtures.js','https://qa.example/_qa/r16-side-story-runner.js').pathname,'/_qa/r16-side-story-fixtures.js');
 assert(source.includes("rows:[village.before,forest.selectedBefore]"));
});
