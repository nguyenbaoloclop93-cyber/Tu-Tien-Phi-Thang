// Enforce the approved R2 thresholds independently. A miss is a release hold,
// even if the gameplay/storage regression jobs have passed.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const read=async name=>JSON.parse(await readFile('qa/results/'+name,'utf8'));
const [baseline,candidate,browser,interaction]=await Promise.all([
 read('opt-core-baseline.json'),read('opt-core-candidate.json'),read('opt-browser-performance.json'),read('opt-interaction-browser.json')
]);
assert.equal(baseline.version,'0.4.4-alpha.1');assert.equal(candidate.version,'0.4.5-beta.1');
assert.deepEqual(candidate.oracle,baseline.oracle,'Performance cannot change Qi, carries, offline clock or deterministic RNG');
assert.equal(browser.baselineVersion,baseline.version);assert.equal(browser.candidateVersion,candidate.version);
assert.equal(browser.parameters.samples,7);assert.equal(browser.parameters.coldHttpCache,true);
for(const arm of Object.values(browser.runs)){
 assert.equal(arm.samples.length,7);assert(arm.samples.every(s=>s.errors.length===0));
 assert(arm.bootMs>0&&arm.heapBytes>0&&arm.saveWrites>0);
}
assert.equal(interaction.status,'PASS');assert.equal(interaction.errors.length,0);
const metric=(id,label,before,after,target,unit)=>{
 assert(Number.isFinite(before)&&before>0&&Number.isFinite(after)&&after>=0,label+' missing measured inputs');
 const reduction=1-after/before;
 return {id,label,before,after,unit,targetReduction:target,reduction,status:reduction>=target?'PASS':'HOLD'};
};
const metrics=[
 // Owner-approved adjustment on 2026-12-10: cold boot 30% -> 20%.
 // Workload, readiness and the other five thresholds remain unchanged.
 metric('coldBoot','Cold application ready',browser.runs.baseline.bootMs,browser.runs.candidate.bootMs,.20,'ms'),
 metric('offline','Eight-hour deterministic offline cultivation',baseline.offlineMs.median,candidate.offlineMs.median,.40,'ms'),
 metric('heavyScreen','Heavy log screen processing',baseline.logRenderMs.median,candidate.logRenderMs.median,.40,'ms'),
 metric('memory','Whole retained JavaScript heap after explicit GC',browser.runs.baseline.heapBytes,browser.runs.candidate.heapBytes,.20,'bytes'),
 metric('redundantWrites','Character autosave writes during eleven idle seconds',browser.runs.baseline.saveWrites,browser.runs.candidate.saveWrites,.50,'character writes'),
 metric('clicks','Collection workload including first-time automation setup',interaction.measurement.manualClicks,interaction.measurement.automaticFirstSetupClicks,.60,'visible clicks')
];
const report={spec:'TTPT-OPT-001-R2',gate:'F',status:metrics.every(m=>m.status==='PASS')?'PASS':'HOLD',sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,baselineVersion:baseline.version,candidateVersion:candidate.version,syntheticOnly:true,metrics,protocol:browser.parameters,browser:browser.browser,limits:['Chromium emulation; no physical Android/iOS or Safari/Firefox claim','Heap is the whole measured JavaScript heap, not DOM node count or peak allocation','The idle write metric counts character data writes; lease metadata is separate','Click reduction is specific to the disclosed collection workload; search inputs recorded separately','The offline baseline comparison has manager disabled in both versions; the separate 24-action soak has no absent-feature baseline'],blockedMetrics:metrics.filter(m=>m.status!=='PASS').map(m=>m.id)};
await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-performance-gate.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));
if(report.status!=='PASS')process.exitCode=1;
