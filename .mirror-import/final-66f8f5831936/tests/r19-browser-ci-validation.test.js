import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateR19CiEvidence} from '../qa/r19-browser-ci-validation.mjs';

const pins=JSON.parse(fs.readFileSync(new URL('../qa/r19-browser-ci-pins.json',import.meta.url),'utf8'));
function fixture(){
 const expectedSha='a'.repeat(40),runId='0123456789abcdef',base='/site-r4-qa-'+runId+'/',peerPath=base+'qa-peer.html';
 const metadata={source:structuredClone(pins.runtime),gitHead:expectedSha,...pins.requiredSourceHashes,time:'2026-12-11T00:00:00.000Z'};
 const checks=pins.checkNames.map(name=>({name,status:'PASS',detail:{}}));
 checks.find(row=>row.name==='Fresh nonlegacy synthetic identity and current Save V8 / DB3').detail={saveVersion:8,databaseVersion:3};
 checks.find(row=>row.name==='Two browser documents: live writer, takeover and stale writer fencing').detail={separateTopLevelTab:true,staleWriteBlocked:true,firstEpoch:1,takeoverEpoch:2};
 const driverHashes=Object.fromEntries(Array.from({length:5},(_,index)=>['source-'+index,'c'.repeat(64)]));
 return {expectedSha,repository:pins.repository,branchRef:pins.branchRef,gitHeadBefore:expectedSha,gitHeadAfter:expectedSha,runtimeTreeBefore:pins.runtimeTreeSha,runtimeTreeAfter:pins.runtimeTreeSha,
  remoteBefore:{sha:expectedSha,ref:pins.branchRef},remoteAfter:{sha:expectedSha,ref:pins.branchRef},serverMetadataBefore:structuredClone(metadata),serverMetadataAfter:structuredClone(metadata),
  report:{kind:pins.reportKind,syntheticOnly:true,sourceSHA:expectedSha,status:'PASS',errors:[],delta:{expectedGroups:177},checks,sourceStart:structuredClone(metadata),sourceEnd:structuredClone(metadata),origin:'http://127.0.0.1:4173',runtimePrefix:base,runLease:{runId,claimed:true}},
  ack:{saved:true,status:'PASS'},finalResponseStatus:200,rawMatchesDOM:true,domStatus:'PASS — 177 passed, 0 failed',serverStatus:{runLease:{runId,state:'FINISHED'},config:{base,runId,peer:peerPath}},
  peer:{observedHref:peerPath,resolvedURL:'http://127.0.0.1:4173'+peerPath,actualURL:'http://127.0.0.1:4173'+peerPath,topLevel:true,sharedFreshContext:true,pageCountBeforeRun:2},
  freshBrowserContext:true,chromiumSandbox:true,extraLaunchArguments:0,workingTreeBefore:true,workingTreeAfter:true,driverHashesBefore:structuredClone(driverHashes),driverHashesAfter:structuredClone(driverHashes)};
}
function refused(mutate,code){const evidence=fixture();mutate(evidence);const result=validateR19CiEvidence(evidence,pins);assert.equal(result.status,'FAIL');assert(result.failures.some(row=>row.code===code),JSON.stringify(result.failures));}

test('pure acceptance validation requires the complete source-bound 177-check saved report',()=>{
 const result=validateR19CiEvidence(fixture(),pins);assert.equal(result.status,'PASS');assert.equal(result.checks,177);assert.equal(result.passed,177);assert.equal(result.failed,0);assert.deepEqual(result.failures,[]);
});
test('remote branch advance and checkout drift cannot accept an old green report',()=>{
 refused(e=>{e.remoteAfter.sha='b'.repeat(40);},'REMOTE_HEAD_end');
 refused(e=>{e.gitHeadAfter='b'.repeat(40);},'CHECKOUT_HEAD_After');
});
test('runtime tree and actual runtime byte identities are independently required',()=>{
 refused(e=>{e.runtimeTreeAfter='b'.repeat(40);},'RUNTIME_TREE_After');
 refused(e=>{e.report.sourceEnd.source.sha256='b'.repeat(64);},'RUNTIME_HASH_report_end');
});
test('changed or missing harness hashes cannot retain the source pin',()=>{
 refused(e=>{e.report.sourceEnd.harnessSHA256='b'.repeat(64);},'SOURCE_PIN_report_end_harnessSHA256');
 refused(e=>{delete e.serverMetadataAfter.cacheCleanupHarnessSHA256;},'HASH_FIELDS_server_end');
});
test('missing checks, renamed checks and reordered checks all fail',()=>{
 refused(e=>{e.report.checks.pop();},'GROUP_COUNT');
 refused(e=>{e.report.checks[20].name='replacement';},'CHECK_ORDER');
 refused(e=>{[e.report.checks[20],e.report.checks[21]]=[e.report.checks[21],e.report.checks[20]];},'CHECK_ORDER');
});
test('a forged PASS label cannot conceal failed checks or runner errors',()=>{
 refused(e=>{e.report.checks[20].status='FAIL';},'FAILED_CHECKS');
 refused(e=>{e.report.errors.push({kind:'runner'});},'REPORT_ERRORS');
 refused(e=>{e.report.status='FAIL';},'REPORT_STATUS');
});
test('an unsaved or mismatched raw result cannot satisfy browser acceptance',()=>{
 refused(e=>{e.ack.saved=false;},'SAVED_REPORT');
 refused(e=>{e.rawMatchesDOM=false;},'RAW_DOM_MATCH');
 refused(e=>{e.domStatus='RUNNING';},'DOM_STATUS');
 refused(e=>{e.serverStatus.runLease.state='RUNNING';},'FINISHED_RUN');
});
test('an iframe, wrong peer link or missing real writer fencing is rejected',()=>{
 refused(e=>{e.peer.topLevel=false;},'PEER_PAGE');
 refused(e=>{e.peer.observedHref='/old-peer.html';},'PEER_HREF');
 refused(e=>{e.report.checks.find(row=>row.name.includes('live writer, takeover')).detail.staleWriteBlocked=false;},'PEER_OWNER');
});
test('repository, branch, scope and Save V8/DB3 boundaries remain required',()=>{
 refused(e=>{e.repository='other/repository';},'REPOSITORY_REF');
 refused(e=>{e.branchRef='refs/heads/main';},'REPOSITORY_REF');
 refused(e=>{e.report.runtimePrefix='/player/';},'ORIGIN_SCOPE');
 refused(e=>{e.report.checks[0].detail.databaseVersion=2;},'SAVE_DATABASE_CONTRACT');
});
test('browser weakening, reuse and driver mutations are not accepted',()=>{
 refused(e=>{e.chromiumSandbox=false;},'BROWSER_CONTEXT');
 refused(e=>{e.extraLaunchArguments=1;},'BROWSER_CONTEXT');
 refused(e=>{e.freshBrowserContext=false;},'BROWSER_CONTEXT');
 refused(e=>{e.driverHashesAfter['source-0']='d'.repeat(64);},'DRIVER_SOURCE_STABLE');
 refused(e=>{e.workingTreeAfter=false;},'DRIVER_SOURCE_STABLE');
});
