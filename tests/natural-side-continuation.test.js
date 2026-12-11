import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSideContinuationInput,runNaturalSideContinuation,SIDE_INPUT_SHA256,SIDE_INPUT_COMPATIBLE_GAME_TREES,assertSideInputGameTree} from '../qa/natural-side-continuation.mjs';
import {readSave} from '../dist/game/storage.js';

test('side continuation admits only explicitly reviewed gameplay trees',()=>{
 assert(Object.isFrozen(SIDE_INPUT_COMPATIBLE_GAME_TREES));
 for(const tree of SIDE_INPUT_COMPATIBLE_GAME_TREES)assert.doesNotThrow(()=>assertSideInputGameTree(tree));
 for(const tree of ['0'.repeat(40),'e98a60bde0ec4892f59af7270d550bb7a2833f2d','',null,undefined])assert.throws(()=>assertSideInputGameTree(tree),/Unknown gameplay tree/);
});

test('six side objectives continue the proven main character, debit once and preserve failed transactions',async()=>{
 const original=await loadSideContinuationInput(),report=await runNaturalSideContinuation({limit:6,maxActions:300});
 assert.equal(report.status,'PASS');assert.equal(report.sourceStable,true);assert.equal(report.input.sha256,SIDE_INPUT_SHA256);
 assert.deepEqual(report.claims.map(x=>x.id),Array.from({length:6},(_,n)=>'master.quest.00.side.'+String(n+1).padStart(2,'0')));
 assert.equal(report.initial.stateSha256,original.input.characterSha256);assert.equal(report.scope.resourceGrants,0);
 assert.equal(report.final.wins-original.character.wins,2);assert.equal(report.writer.writes,report.trace.length);
 const delivery=report.claims.find(x=>x.event==='deliverItems');assert.equal(delivery.delivery.id,'mat01');assert.equal(delivery.delivery.count,1);
 assert.equal(delivery.delivery.before-delivery.delivery.after,1);assert(report.claims.every(x=>x.currentUnchangedOnReplay));
 assert.equal(report.rollback.length,2);assert(report.rollback.every(x=>x.entireEnvelopeUnchanged&&!x.realIndexedDB));
 assert.deepEqual(readSave(report.character),report.character);assert.deepEqual((await loadSideContinuationInput()).character,original.character);
});

test('a bounded continuation records incomplete work and cannot certify all330 from a partial trace',async()=>{
 const report=await runNaturalSideContinuation({limit:6,maxActions:2});
 assert.equal(report.status,'ERROR');assert.equal(report.error.message,'ACTION_BUDGET');assert.equal(report.trace.length,2);
 assert.equal(report.claims.length,1);assert.equal(report.character.missions.campaign.claimed['master.quest.00.side.01'],true);
 assert.equal(report.character.missions.campaign.claimed['master.quest.00.side.02'],undefined);assert.equal(report.scope.requestedSideQuests,6);
 assert.equal(report.scope.totalCatalogSide,330);assert.equal(report.sourceStable,true);assert.deepEqual(readSave(report.character),report.character);
});

// ore is gated by clear, an actual trial omitted by the side quest targets.
test('side trial progression earns intermediate trial prerequisites through the existing controller',async()=>{
 const report=await runNaturalSideContinuation({limit:18,maxActions:500});
 assert.equal(report.status,'PASS');assert.equal(report.claims.length,18);
 for(const id of ['clear','ore']){const trial=report.character.missions.campaign.trials['master.trial.village.'+id];assert.equal(trial.completed,true);assert.equal(trial.rewarded,true);assert(trial.attempts>=1);}
 const starts=report.trace.filter(x=>x.action==='campaignCommand'&&x.args[0].startsWith('campaignTrial:')).map(x=>x.args[0]);
 assert(starts.indexOf('campaignTrial:master.trial.village.clear')<starts.indexOf('campaignTrial:master.trial.village.ore'));
 assert.equal(report.final.wins-report.initial.wins,12);assert.equal(report.rollback.length,4);assert.equal(report.sourceStable,true);
});
