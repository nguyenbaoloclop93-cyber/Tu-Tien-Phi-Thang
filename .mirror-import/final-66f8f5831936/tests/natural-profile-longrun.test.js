import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {journeyBuilds} from '../qa/natural-main-progression.mjs';
import {LONGRUN_PROFILES,LONGRUN_MILESTONES,classifyProfileOrigin,runNaturalProfileLongrun} from '../qa/natural-profile-longrun.mjs';

test('profile diagnostic distinguishes a canonical fresh origin from provisioned fixtures',()=>{
  const profile=LONGRUN_PROFILES.find(x=>x.id==='balanced'),at=Date.UTC(2026,11,11);
  const c=createCharacter({name:'Profile diagnostic',avatar:'son',gender:'Nam',...journeyBuilds[profile.build],seed:profile.seed},at);
  assert.equal(classifyProfileOrigin(c,profile).injected,false);
  const injected=structuredClone(c);injected.stones='100000000';injected.inventory.herb=1000000;injected.stage=40;
  const classification=classifyProfileOrigin(injected,profile);
  assert.equal(classification.kind,'INJECTED_OR_MODIFIED_ORIGIN');assert.equal(classification.injected,true);
  assert.deepEqual(new Set(classification.differences),new Set(['stones','inventory','stage']));
  assert.equal(c.stones,'12');assert.equal(c.stage,0);assert.equal(c.inventory.herb,1);
});

test('daily scheduled commands earn real outcomes and account for capped offline time at exact day milestones',async()=>{
  const r=await runNaturalProfileLongrun({profileId:'balanced',days:2,runtimeSourceSha:'HEAD'});
  assert.equal(r.status,'COMPLETED_DIAGNOSTIC',JSON.stringify(r.stopped));
  assert.equal(r.completedDays,2);assert.deepEqual(r.snapshots.map(x=>x.day),[1,2]);
  assert.deepEqual(LONGRUN_MILESTONES,[1,7,30,90,180,365,730,1095]);
  assert.equal(r.clock.calendarMs,2*86400000);assert.equal(r.clock.creditedOfflineMs,2*8*3600000);
  assert.equal(r.clock.onlineMs,2*120000);
  assert.equal(r.clock.uncreditedOfflineMs,r.clock.calendarMs-r.clock.creditedOfflineMs-r.clock.onlineMs);
  assert.equal(r.clock.offlineCalls,2);
  for(const row of r.snapshots){assert.equal(row.at,r.policy.start+row.day*86400000);assert.equal(row.elapsedMs,row.day*86400000);}
  assert(r.final.mainClaims>0);assert(r.final.autoCounts['AUTO-08']>0);assert(r.actionCounts.cultivationCommand>0);
  assert(r.character.optimization.automation.enabled===false&&r.character.optimization.automation.offline===false);
  assert.equal(r.final.autoCounts['AUTO-02'],0,'Breakthroughs belong to the explicit three-phase controller in this policy');
  assert.deepEqual(readSave(r.character),r.character);assert.equal(r.sourceStable,true);
  assert.equal(r.scope.resourceGrants,0);assert.equal(r.scope.realIndexedDB,false);
  assert.equal(r.scope.originalSixProfilesRecovered,false);assert.equal(r.scope.humanPacingVerified,false);
  assert.equal(r.scope.wholeGameBalanceCertified,false);assert.equal(r.scope.fullR4Acceptance,false);
});

test('a bounded diagnostic retains partial evidence and does not fabricate missing milestones',async()=>{
  const r=await runNaturalProfileLongrun({profileId:'hoard',days:7,maxCommands:45,runtimeSourceSha:'HEAD'});
  assert.equal(r.status,'INCOMPLETE_BUDGET');assert.equal(r.stopped.reason,'QA_COMMAND_BUDGET');
  assert.equal(r.commands,45);assert(r.completedDays<7);assert(!r.snapshots.some(x=>x.day===7));
  assert.equal(r.scope.wholeGameBalanceCertified,false);assert.equal(r.sourceStable,true);
  assert.deepEqual(readSave(r.character),r.character);
});
