// Enforce the inherited R2 performance requirements using the original workloads.
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const read=async name=>JSON.parse(await readFile('qa/results/'+name,'utf8'));
const [baseline,candidate,browser,actions]=await Promise.all([read('v044-core-performance.json'),read('v050-core-performance.json'),read('opt-browser-performance.json'),read('opt-action-efficiency.json')]);
const sourceCommit=process.env.TTPT_SOURCE_COMMIT||process.env.GITHUB_SHA||null;
const baselineSource='e8d55847901d47d1b8a22caa79dd65c05a338165',runtimeHashScope='dist-all-files-path-size-content-v1';
const sha256=value=>createHash('sha256').update(value).digest('hex');
const canonical=value=>JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
async function runtimeHash(root,actionScope=false){
 const hash=createHash('sha256');
 async function walk(relative){for(const entry of (await readdir(path.join(root,relative),{withFileTypes:true})).sort(actionScope?(a,b)=>a.name.localeCompare(b.name):(a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const key=relative+'/'+entry.name;
  if(entry.isDirectory())await walk(key);
  else if(entry.isFile()){
   if(actionScope&&!/\.(js|css|html|webmanifest)$/.test(key))continue;
   const bytes=await readFile(path.join(root,key));
   if(actionScope)hash.update(key+'\0').update(bytes);
   else hash.update(key+'\0'+bytes.length+'\0').update(bytes).update('\0');
  }else throw Error('Unsupported runtime entry: '+key);
 }}
 await walk('dist');return hash.digest('hex');
}
const safeHash=async(root,actionScope=false)=>{try{return {sha256:await runtimeHash(root,actionScope)}}catch(error){return {sha256:null,error:String(error.message||error)}}};
const coreConfiguration={benchmark:'opt-core-performance-v1',fixtureSeed:'opt-perf-fixed',fixtureAt:1740000000123,iterations:13,warmupIterations:3,measuredSamples:10,offlineAdvanceMs:86400000,offline:true,storedLogs:180,renderPage:'log',rendersPerSample:100};
const parameters={latencyMs:40,downloadMbps:10,cpuSlowdown:4,viewport:'390x844',samples:7,coldHttpCache:true,serviceWorkers:'blocked',heap:'CDP after explicit GC, log page 180 stored entries'};
const browserConfiguration={benchmark:'opt-browser-performance-v1',parameters,fixtureSeed:'perf-browser-fixed',fixtureSource:'baseline-runtime',storedLogs:180,uploadBytesPerSecond:500000,saveWriteWindowMs:11000,route:'log',order:['baseline','candidate']};
const [coreHarness,browserHarness,currentRuntime,baselineRuntime,currentActionRuntime]=await Promise.all([
 readFile(new URL('./opt-core-performance.mjs',import.meta.url)).then(sha256),
 readFile(new URL('./opt-browser-performance.mjs',import.meta.url)).then(sha256),
 safeHash(process.cwd()),
 baseline.root?safeHash(path.resolve(baseline.root)):Promise.resolve({sha256:null,error:'Baseline report has no runtime root.'}),
 safeHash(process.cwd(),true)
]);
const coreConfigSha256=sha256(canonical({configuration:coreConfiguration,harnessSha256:coreHarness}));
const browserConfigSha256=sha256(canonical({configuration:browserConfiguration,harnessSha256:browserHarness}));
const configMatches=(report,configuration,harnessSha256,configSha256)=>report.harnessSha256===harnessSha256&&report.configSha256===configSha256&&canonical(report.configuration)===canonical(configuration);
const runtimeMatches=(report,current)=>/^[a-f0-9]{64}$/.test(current||'')&&report?.runtimeSha256Before===current&&report?.runtimeSha256After===current;
const resolvedRoot=report=>typeof report?.root==='string'?path.resolve(report.root):null;
const provenanceChecks={
 candidateSourceProvided:/^[a-f0-9]{40}$/.test(sourceCommit||''),
 explicitBaselineSource:process.env.TTPT_BASELINE_SOURCE_COMMIT===baselineSource,
 baselineCoreSource:baseline.sourceCommit===baselineSource,
 candidateCoreSource:candidate.sourceCommit===sourceCommit,
 browserSource:browser.sourceCommit===sourceCommit,
 browserBaselineSource:browser.baselineSourceCommit===baselineSource&&browser.runs?.baseline?.sourceCommit===baselineSource,
 browserCandidateSource:browser.runs?.candidate?.sourceCommit===sourceCommit,
 actionSource:actions.sourceCommit===sourceCommit,
 hashScope:baseline.runtimeHashScope===runtimeHashScope&&candidate.runtimeHashScope===runtimeHashScope&&browser.runtimeHashScope===runtimeHashScope,
 candidateRoots:resolvedRoot(candidate)===process.cwd()&&resolvedRoot(browser.runs?.candidate)===process.cwd(),
 baselineRoots:resolvedRoot(baseline)!==null&&resolvedRoot(baseline)===resolvedRoot(browser.runs?.baseline),
 baselineCoreRuntime:runtimeMatches(baseline,baselineRuntime.sha256),
 baselineBrowserRuntime:runtimeMatches(browser.runs?.baseline,baselineRuntime.sha256),
 candidateCoreRuntime:runtimeMatches(candidate,currentRuntime.sha256),
 candidateBrowserRuntime:runtimeMatches(browser.runs?.candidate,currentRuntime.sha256),
 actionRuntime:/^[a-f0-9]{64}$/.test(currentActionRuntime.sha256||'')&&actions.runtimeSha256===currentActionRuntime.sha256,
 baselineCoreConfiguration:configMatches(baseline,coreConfiguration,coreHarness,coreConfigSha256),
 candidateCoreConfiguration:configMatches(candidate,coreConfiguration,coreHarness,coreConfigSha256),
 browserConfiguration:configMatches(browser,browserConfiguration,browserHarness,browserConfigSha256)&&canonical(browser.parameters)===canonical(parameters)
};
const provenance={status:Object.values(provenanceChecks).every(Boolean)?'PASS':'FAIL',checks:provenanceChecks,failures:Object.entries(provenanceChecks).filter(([,ok])=>!ok).map(([name])=>name),runtimeHashScope,currentRuntime,baselineRuntime,actionHashScope:'dist-js-css-html-webmanifest-path-content-v1',currentActionRuntime,coreHarnessSha256:coreHarness,browserHarnessSha256:browserHarness,coreConfigSha256,browserConfigSha256};
const row=(id,b,c,target)=>({id,baseline:b,candidate:c,requiredReduction:target,reduction:b>0?1-c/b:null,status:Number.isFinite(b)&&b>0&&Number.isFinite(c)&&1-c/b>=target?'PASS':'FAIL'});
const checks=[
  row('cold-boot',browser.runs.baseline.bootMs,browser.runs.candidate.bootMs,.30),
  row('offline-settlement',baseline.offlineMs.median,candidate.offlineMs.median,.40),
  row('heavy-screen-processing',baseline.logRenderMs.median,candidate.logRenderMs.median,.40),
  row('javascript-heap',browser.runs.baseline.heapBytes,browser.runs.candidate.heapBytes,.20),
  row('redundant-save-writes',browser.runs.baseline.saveWrites,browser.runs.candidate.saveWrites,.50),
  row('repetitive-action-clicks',actions.measurement?.manualClicks,actions.measurement?.automaticClicks,.60)
];
const oracle={baseline:baseline.oracle,candidate:candidate.oracle,status:baseline.oracle&&candidate.oracle&&JSON.stringify(baseline.oracle)===JSON.stringify(candidate.oracle)?'PASS':'FAIL'};
const actionEvidenceValid=actions.status==='PASS'&&actions.syntheticOnly===true&&actions.measurement?.setupIncluded===true&&provenanceChecks.actionSource&&provenanceChecks.actionRuntime;
const output={sourceCommit,baselineSource,status:checks.every(x=>x.status==='PASS')&&oracle.status==='PASS'&&actionEvidenceValid&&provenance.status==='PASS'?'PASS':'NEEDS_REWORK',checks,oracle,provenance,clickReduction:{...actions.measurement,evidenceValid:actionEvidenceValid,workload:actions.workload,optionalStopSensitivity:actions.optionalStopSensitivity,limitations:actions.limitations},syntheticOnly:true,runAt:new Date().toISOString()};
await writeFile('qa/results/v050-performance-gate.json',JSON.stringify(output,null,2));console.log(JSON.stringify(output));
if(output.status!=='PASS')process.exitCode=1;
