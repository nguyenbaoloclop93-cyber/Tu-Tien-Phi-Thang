// Enforce the inherited R2 performance requirements using the original workloads.
import {readFile,writeFile} from 'node:fs/promises';
const read=async name=>JSON.parse(await readFile('qa/results/'+name,'utf8'));
const [baseline,candidate,browser,actions]=await Promise.all([read('v044-core-performance.json'),read('v050-core-performance.json'),read('opt-browser-performance.json'),read('opt-action-efficiency.json')]);
const row=(id,b,c,target)=>({id,baseline:b,candidate:c,requiredReduction:target,reduction:b>0?1-c/b:null,status:Number.isFinite(b)&&b>0&&Number.isFinite(c)&&1-c/b>=target?'PASS':'FAIL'});
const checks=[
  row('cold-boot',browser.runs.baseline.bootMs,browser.runs.candidate.bootMs,.30),
  row('offline-settlement',baseline.offlineMs.median,candidate.offlineMs.median,.40),
  row('heavy-screen-processing',baseline.logRenderMs.median,candidate.logRenderMs.median,.40),
  row('javascript-heap',browser.runs.baseline.heapBytes,browser.runs.candidate.heapBytes,.20),
  row('redundant-save-writes',browser.runs.baseline.saveWrites,browser.runs.candidate.saveWrites,.50),
  row('repetitive-action-clicks',actions.measurement?.manualClicks,actions.measurement?.automaticClicks,.60)
];
const sourceCommit=process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null;
const oracle={baseline:baseline.oracle,candidate:candidate.oracle,status:JSON.stringify(baseline.oracle)===JSON.stringify(candidate.oracle)?'PASS':'FAIL'};
const actionEvidenceValid=actions.status==='PASS'&&actions.syntheticOnly===true&&actions.measurement?.setupIncluded===true&&(!sourceCommit||actions.sourceCommit===sourceCommit);
const output={sourceCommit,baselineSource:'e8d55847901d47d1b8a22caa79dd65c05a338165',status:checks.every(x=>x.status==='PASS')&&oracle.status==='PASS'&&actionEvidenceValid?'PASS':'NEEDS_REWORK',checks,oracle,clickReduction:{...actions.measurement,evidenceValid:actionEvidenceValid,workload:actions.workload,optionalStopSensitivity:actions.optionalStopSensitivity,limitations:actions.limitations},syntheticOnly:true,runAt:new Date().toISOString()};
await writeFile('qa/results/v050-performance-gate.json',JSON.stringify(output,null,2));console.log(JSON.stringify(output));
if(output.status!=='PASS')process.exitCode=1;
