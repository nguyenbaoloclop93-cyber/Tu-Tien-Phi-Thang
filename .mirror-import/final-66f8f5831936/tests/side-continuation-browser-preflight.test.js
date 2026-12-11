import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as s from '../dist/game/storage.js';
import * as campaign from '../dist/game/site-master/campaign.js';
import * as catalog from '../dist/game/site-master/campaign-catalog.js';
import * as story from '../dist/game/site-master/story.js';
import * as combat from '../dist/game/combat.js';
import * as world from '../dist/game/world.js';
import {stats} from '../dist/game/stats.js';
import {campaignControls} from '../dist/ui/campaign-views.js';
import {settleSlot} from '../dist/game/settle.js';
import {createNaturalJourneyWriter} from '../qa/natural-journey-writer.mjs';
import {R18_SIDE_CONTINUATION_GROUP_COUNT,R18_CONTINUATION_INPUTS,R18_FIRST_SIDE_IDS,verifyR18ContinuationPayload,r18CharacterSha256,r18EarnedCounts,earnR18FirstSideQuests} from '../qa/r18-side-continuation-browser.js';

const api={campaign,catalog,story,combat,world,stats},root=new URL('../',import.meta.url),sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const retained=kind=>{const spec=R18_CONTINUATION_INPUTS[kind],bytes=fs.readFileSync(new URL(spec.report,root));assert.equal(sha(bytes),spec.reportSha256);const report=JSON.parse(bytes);assert.equal(report.status,'PASS');assert.equal(report.sourceStable,true);return {spec,report,payload:{reportSha256:spec.reportSha256,characterSha256:spec.characterSha256,character:report.character}};};
function headless(initial){
 const writer=createNaturalJourneyWriter(initial);let live=writer.get();const commands=[],ctx={};
 const apply=async(fn,at=live.lastAt)=>{const result=await settleSlot(writer.edit,live.id,at,false,fn);live=result.c;return result.value.result;};
 const controller=campaignControls({ctx,get:()=>live,mutate:apply,refresh(){},notify(){},show(){},go(){}});
 const command=async(name,options)=>{assert.equal(await controller.handle(name),true);commands.push({name,replay:!!options?.replay});};
 return {get:()=>live,apply,command,writer,commands};
}

test('exact retained report bytes and browser payload hashes agree; forged or modified continuation is refused',async()=>{
 assert.equal(R18_SIDE_CONTINUATION_GROUP_COUNT,3);
 for(const kind of ['main','world']){
  const {spec,payload}=retained(kind),before=JSON.stringify(payload.character),checked=await verifyR18ContinuationPayload(kind,payload,s.readSave);
  assert.equal(await r18CharacterSha256(checked),spec.characterSha256);assert.equal(JSON.stringify(payload.character),before);assert.deepEqual(checked,payload.character);
  const changed=structuredClone(payload);changed.character.stones=String(BigInt(changed.character.stones)+1n);
  await assert.rejects(verifyR18ContinuationPayload(kind,changed,s.readSave),/character bytes changed/);
  await assert.rejects(verifyR18ContinuationPayload(kind,{...payload,reportSha256:'0'.repeat(64)},s.readSave),/provenance hash mismatch/);
  await assert.rejects(verifyR18ContinuationPayload(kind,{...payload,characterSha256:'0'.repeat(64)},s.readSave),/provenance hash mismatch/);
 }
 await assert.rejects(verifyR18ContinuationPayload('unknown',{},s.readSave),/Unknown continuation/);
});

test('first six browser-driver objectives are feasible from the exact earned main save without grants or overrides',async()=>{
 const {payload,spec}=retained('main'),source=await verifyR18ContinuationPayload('main',payload,s.readSave),initial=s.importCopy(JSON.stringify(source)),h=headless(initial),before=structuredClone(initial),ready=[];
 assert.notEqual(initial.id,source.id);assert.deepEqual({...initial,id:source.id},source);
 const result=await earnR18FirstSideQuests({...h,api,assert,beforeClaim:async q=>{ready.push({id:q.id,event:q.event,ready:q.ready,at:h.get().lastAt});}});
 const c=h.get();assert.deepEqual(s.readSave(c),c);assert.deepEqual(result.claims.map(q=>q.id),R18_FIRST_SIDE_IDS);assert(ready.every(q=>q.ready));
 assert.equal(result.battles,2);assert.equal(c.lastAt-before.lastAt,180000);assert(result.trace.filter(row=>row.settleMs).every(row=>row.settleMs===90000&&row.at>before.lastAt));
 assert.equal(c.stones,'5961');assert.equal(c.stage,before.stage);assert.equal(c.realmLevel,before.realmLevel);assert.equal(c.wins-before.wins,2);assert.equal(c.training,before.training);assert.equal(c.autoBreak,before.autoBreak);
 const {lastReceipt:oldReceipt,lastFightNumber:oldFight,...oldStory}=before.missions.story,{lastReceipt:newReceipt,lastFightNumber:newFight,...newStory}=c.missions.story;
 assert.deepEqual(newStory,oldStory);assert.equal(newFight,oldFight+2);assert.equal(newReceipt,c.journey.lastFight.receipt);assert.notEqual(newReceipt,oldReceipt);
 for(const q of catalog.CAMPAIGN_QUESTS.filter(q=>q.kind==='main')){assert.equal(c.missions.campaign.claimed[q.id],before.missions.campaign.claimed[q.id]);assert.equal(c.missions.campaign.progress[q.id],before.missions.campaign.progress[q.id]);}
 assert.deepEqual(r18EarnedCounts(c,api),{main:220,side:6,total:226,completedChapters:11,trials:22,rewardedTrials:22,npcs:89,areas:22});
 assert.deepEqual(result.claims.find(q=>q.event==='deliverItems').delivery,{id:'mat01',count:1,before:3,after:2});
 assert.equal(h.commands.filter(row=>row.replay).length,6);assert(result.claims.every(q=>q.currentUnchangedOnOwnerReplay));
 assert.equal(c.journey.lastFight.combatEvents.roots.at(-1).characterId,c.id);assert.deepEqual(c.dao.breakthroughs,before.dao.breakthroughs);
 assert.equal(await r18CharacterSha256(payload.character),spec.characterSha256);
 assert.equal(h.writer.metrics().realIndexedDB,false,'This test must remain labelled headless preflight');
});

test('the separate rollback fixture reaches an unpaid real delivery after only the first three earned claims',async()=>{
 const {payload}=retained('main'),initial=s.importCopy(JSON.stringify(await verifyR18ContinuationPayload('main',payload,s.readSave))),h=headless(initial);
 const result=await earnR18FirstSideQuests({...h,api,assert},{limit:3});assert.equal(result.claims.length,3);assert.equal(result.battles,2);
 const c=h.get(),q=campaign.campaignProgress(c,{kind:'side'}).find(row=>row.id===R18_FIRST_SIDE_IDS[3]);
 assert.equal(q.event,'deliverItems');assert.equal(q.ready,true);assert.equal(q.claimed,false);assert.equal(c.inventory.mat01,3);assert.equal(c.stones,'5940');assert(c.journey.lastFight.receipt.startsWith(c.id+'/'));
 assert.equal(r18EarnedCounts(c,api).main,220);assert.equal(r18EarnedCounts(c,api).side,3);assert.deepEqual(s.readSave(c),c);
 await assert.rejects(earnR18FirstSideQuests({...h,api,assert},{limit:7}),/Only the first six/);
});

test('world earned-save copies retain all550 claims and every historical owner while only the top-level ID changes',async()=>{
 const {payload,spec}=retained('world'),original=await verifyR18ContinuationPayload('world',payload,s.readSave),first=s.importCopy(JSON.stringify(original)),second=s.importCopy(JSON.stringify(first));
 assert.notEqual(first.id,original.id);assert.notEqual(second.id,first.id);assert.deepEqual({...first,id:original.id},original);assert.deepEqual({...second,id:original.id},original);
 const expected={main:220,side:330,total:550,completedChapters:11,trials:110,rewardedTrials:110,npcs:200,areas:55};
 for(const c of [first,second]){assert.deepEqual(s.readSave(c),c);assert.deepEqual(r18EarnedCounts(c,api),expected);assert(c.dao.breakthroughs.receipts.every(r=>r.ownerId===original.id));assert(c.journey.lastFight.combatEvents.roots.every(r=>r.characterId===original.id));}
 assert.equal(await r18CharacterSha256(original),spec.characterSha256);
});
