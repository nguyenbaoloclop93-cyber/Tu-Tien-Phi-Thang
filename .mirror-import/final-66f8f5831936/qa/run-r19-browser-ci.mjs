// CI-only orchestration of the unchanged dashboard. Never run a local browser.
import fs from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {spawn,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {finished} from 'node:stream/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {validateR19CiEvidence} from './r19-browser-ci-validation.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const origin='http://127.0.0.1:4173',suiteTimeoutMs=8*60*1000;
const driverFiles=['qa/run-r19-browser-ci.mjs','qa/r19-browser-ci-validation.mjs','qa/r19-browser-ci-pins.json','qa/run-r19-browser-ci.sh','.github/workflows/r19-browser-ci.yml'];
const sha=value=>createHash('sha256').update(value).digest('hex');
const assert=(condition,message)=>{if(!condition)throw Error(message);};
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:20000,maxBuffer:1024*1024}).trim();
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function argumentsOf(args){
 const result={};for(let index=0;index<args.length;index+=2){assert(['--output','--playwright-module','--chrome'].includes(args[index])&&args[index+1],'Expected --output, --playwright-module and --chrome');result[args[index].slice(2)]=args[index+1];}return result;
}
async function freePort(){
 const probe=net.createServer();await new Promise((resolve,reject)=>probe.once('error',reject).listen(4173,'127.0.0.1',resolve));await new Promise(resolve=>probe.close(resolve));
}
async function jsonAt(route){const response=await fetch(origin+route,{signal:AbortSignal.timeout(5000)});assert(response.ok,'QA HTTP '+route+' returned '+response.status);return response.json();}
function remoteHead(ref){
 const lines=git('ls-remote','--exit-code','origin',ref).split('\n').filter(Boolean);assert(lines.length===1,'Expected one exact remote development ref');
 const [value,returnedRef]=lines[0].split(/\s+/);assert(/^[a-f0-9]{40}$/.test(value)&&returnedRef===ref,'Invalid remote development HEAD');return {sha:value,ref:returnedRef};
}
async function hashes(){return Object.fromEntries(await Promise.all(driverFiles.map(async file=>[file,sha(await fs.readFile(path.join(root,file)))])));}
const clean=()=>git('diff','--name-only','HEAD')==='';

export async function runR19HostedCi(args=process.argv.slice(2)){
 assert(process.env.GITHUB_ACTIONS==='true'&&process.env.CI==='true','This driver may launch Chrome only in GitHub Actions; local use is syntax/pure validation only.');
 const pins=JSON.parse(await fs.readFile(path.join(root,'qa/r19-browser-ci-pins.json'),'utf8'));
 assert(process.env.GITHUB_REPOSITORY===pins.repository&&process.env.GITHUB_REF===pins.branchRef,'Only the approved repository development ref may run this job');
 const expectedSha=process.env.GITHUB_SHA;assert(/^[a-f0-9]{40}$/.test(expectedSha||''),'Missing exact GitHub trigger SHA');
 const options=argumentsOf(args),runnerTemp=path.resolve(process.env.RUNNER_TEMP||''),output=path.resolve(options.output||'');
 assert(process.env.RUNNER_TEMP&&output.startsWith(runnerTemp+path.sep),'Evidence output must be inside this isolated runner temporary directory');
 assert(path.isAbsolute(options.chrome||'')&&path.isAbsolute(options['playwright-module']||''),'Explicit preinstalled Chrome and temporary playwright-core module paths are required');
 await fs.mkdir(output,{recursive:true});
 const write=(file,value)=>fs.writeFile(path.join(output,file),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n',{flag:'wx'});
 await write('driver-claim.json',{kind:'R19_HOSTED_CI_RUN_CLAIM',expectedSha,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,at:new Date().toISOString()});
 const events=createWriteStream(path.join(output,'browser-events.jsonl'),{flags:'wx'}),serverOut=createWriteStream(path.join(output,'server.stdout.log'),{flags:'wx'}),serverErr=createWriteStream(path.join(output,'server.stderr.log'),{flags:'wx'});
 let eventCount=0,eventsOmitted=0,server,serverClosed,browser,context,dashboard,peer,serverError,acceptance,driverError;
 const event=(kind,detail)=>{if(eventCount>=5000){eventsOmitted++;return;}eventCount++;events.write(JSON.stringify({at:new Date().toISOString(),kind,...detail})+'\n');};
 const observe=(page,label)=>{
  page.on('console',message=>event('console',{page:label,level:message.type(),text:message.text().slice(0,6000)}));
  page.on('pageerror',error=>event('pageerror',{page:label,name:error.name,message:error.message,stack:error.stack}));
  page.on('requestfailed',request=>event('requestfailed',{page:label,url:request.url(),failure:request.failure()}));
 };
 const evidence={kind:'R19_HOSTED_CI_BROWSER_EXECUTION',repository:pins.repository,branchRef:pins.branchRef,expectedSha,environment:'GitHub Actions hosted Chrome',freshBrowserContext:true,chromiumSandbox:true,extraLaunchArguments:0,startedAt:new Date().toISOString(),screenshots:[],artifactErrors:[]};
 try{
  evidence.gitHeadBefore=git('rev-parse','HEAD');evidence.runtimeTreeBefore=git('rev-parse','HEAD:dist');evidence.workingTreeBefore=clean();evidence.driverHashesBefore=await hashes();evidence.remoteBefore=remoteHead(pins.branchRef);
  assert(evidence.gitHeadBefore===expectedSha&&evidence.remoteBefore.sha===expectedSha&&evidence.workingTreeBefore,'Checkout or current remote development HEAD differs from the trigger');
  assert(evidence.runtimeTreeBefore===pins.runtimeTreeSha,'R19 runtime tree differs from the pinned suite source');
  const packagePath=path.join(path.dirname(options['playwright-module']),'package.json'),packageData=JSON.parse(await fs.readFile(packagePath,'utf8'));
  assert(packageData.name==='playwright-core'&&packageData.version==='1.56.1','Exactly playwright-core@1.56.1 is required');
  evidence.playwrightVersion=packageData.version;evidence.chromeExecutable=options.chrome;evidence.chromeVersion=execFileSync(options.chrome,['--version'],{encoding:'utf8',timeout:10000}).trim();evidence.nodeVersion=process.version;
  await freePort();
  const serverEnvironment={...process.env,TTPT_QA_RESULT_PATH:path.join(output,'raw-browser-report.json')};delete serverEnvironment.PORT;
  server=spawn(process.execPath,['qa/site-r4-browser.mjs'],{cwd:root,env:serverEnvironment,stdio:['ignore','pipe','pipe']});serverClosed=new Promise(resolve=>server.once('close',resolve));server.on('error',error=>{serverError=error;});server.stdout.pipe(serverOut);server.stderr.pipe(serverErr);
  const readyDeadline=Date.now()+30000;
  while(true){
   if(serverError)throw serverError;assert(server.exitCode===null,'The owned QA server exited before readiness');
   try{evidence.serverMetadataBefore=await jsonAt('/_qa/metadata');break;}catch(error){if(Date.now()>=readyDeadline)throw error;await delay(200);}
  }
  const initialStatus=await jsonAt('/_qa/status');assert(initialStatus.runLease?.state==='UNCLAIMED','A fresh, unclaimed synthetic server run is required');
  assert(evidence.serverMetadataBefore.gitHead===expectedSha,'The served source differs from the checked-out GitHub SHA');
  const {chromium}=await import(pathToFileURL(options['playwright-module']).href);
  browser=await chromium.launch({executablePath:options.chrome,headless:true,chromiumSandbox:true,timeout:30000});
  evidence.browserVersion=browser.version();context=await browser.newContext({viewport:{width:1440,height:1000}});context.setDefaultTimeout(20000);
  dashboard=await context.newPage();observe(dashboard,'dashboard');await dashboard.goto(origin+'/_qa/',{waitUntil:'domcontentloaded'});
  const observedHref=await dashboard.getByRole('link',{name:'Open separate writer peer tab',exact:true}).getAttribute('href');
  assert(observedHref===initialStatus.config.peer&&/^\/site-r4-qa-[a-f0-9]{16}\/qa-peer\.html$/.test(observedHref),'Peer href must be the current dashboard synthetic link');
  const peerURL=new URL(observedHref,origin).href;assert(new URL(peerURL).origin===origin,'Peer must remain on the same QA origin');
  peer=await context.newPage();observe(peer,'peer');await peer.goto(peerURL,{waitUntil:'domcontentloaded'});
  evidence.peer={observedHref,resolvedURL:peerURL,actualURL:peer.url(),topLevel:peer.mainFrame().parentFrame()===null,sharedFreshContext:peer.context()===dashboard.context()&&peer.context()===context,pageCountBeforeRun:context.pages().length};
  assert(evidence.peer.pageCountBeforeRun===2&&evidence.peer.topLevel,'Expected two real top-level browser pages');
  const savedResponse=dashboard.waitForResponse(response=>response.url()===origin+'/_qa/result'&&response.request().method()==='POST',{timeout:suiteTimeoutMs});
  savedResponse.catch(()=>{}); // Keep a click/setup failure from leaving an unhandled observer rejection.
  await dashboard.getByRole('button',{name:'Run isolated browser QA',exact:true}).click();
  const response=await savedResponse;evidence.finalResponseStatus=response.status();evidence.ack=await response.json();
  assert(response.status()===200&&evidence.ack.saved===true,'The final report was not acknowledged as saved');
  const raw=await fs.readFile(path.join(output,'raw-browser-report.json'));evidence.report=JSON.parse(raw);evidence.rawReportSHA256=sha(raw);evidence.rawReportBytes=raw.length;
  console.log('TTPT_R19_RAW_BROWSER_REPORT_META '+JSON.stringify({sha256:evidence.rawReportSHA256,bytes:raw.length,expectedSha}));
  console.log('TTPT_R19_RAW_BROWSER_REPORT_BEGIN');console.log(JSON.stringify(evidence.report));console.log('TTPT_R19_RAW_BROWSER_REPORT_END');
  const domRaw=await dashboard.locator('#report').textContent();
  await write('dom-browser-report.json',domRaw+'\n');evidence.rawMatchesDOM=raw.toString('utf8').trim()===domRaw.trim();
  evidence.domStatus=await dashboard.locator('#status').textContent();evidence.serverStatus=await jsonAt('/_qa/status');evidence.serverMetadataAfter=await jsonAt('/_qa/metadata');
  evidence.gitHeadAfter=git('rev-parse','HEAD');evidence.runtimeTreeAfter=git('rev-parse','HEAD:dist');evidence.workingTreeAfter=clean();evidence.driverHashesAfter=await hashes();evidence.remoteAfter=remoteHead(pins.branchRef);
  acceptance=validateR19CiEvidence(evidence,pins);await write('acceptance.json',acceptance);
 }catch(error){driverError={name:error.name,message:error.message,stack:error.stack};event('driver-error',driverError);}
 finally{
  for(const [page,label] of [[dashboard,'dashboard'],[peer,'writer-peer']])if(page&&!page.isClosed()){
   try{if(label==='dashboard')await page.locator('#status').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,label+'.png'),fullPage:false,timeout:15000});evidence.screenshots.push(label+'.png');}catch(error){evidence.artifactErrors.push({kind:'screenshot',page:label,message:error.message});}
  }
  if(dashboard&&!dashboard.isClosed()){
   try{await write('final-ui-progress.json',{status:await dashboard.locator('#status').textContent(),checks:await dashboard.locator('#results li').allTextContents()});if(!evidence.report){const partial=await dashboard.locator('#report').textContent();await write('partial-dom-report.txt',partial||'No completed report was rendered.');}}catch(error){evidence.artifactErrors.push({kind:'progress',message:error.message});}
   try{const game=dashboard.locator('#game');await game.screenshot({path:path.join(output,'game-frame.png'),timeout:15000});evidence.screenshots.push('game-frame.png');}catch(error){evidence.artifactErrors.push({kind:'game-screenshot',message:error.message});}
  }
  if(browser)try{await browser.close();}catch(error){evidence.artifactErrors.push({kind:'browser-close',message:error.message});}
  if(server){if(server.exitCode===null)server.kill('SIGTERM');await Promise.race([serverClosed,delay(3000)]);if(server.exitCode===null){server.kill('SIGKILL');await Promise.race([serverClosed,delay(2000)]);}}
  events.end();if(!serverOut.writableEnded)serverOut.end();if(!serverErr.writableEnded)serverErr.end();await Promise.all([finished(events),finished(serverOut),finished(serverErr)]);
  evidence.finishedAt=new Date().toISOString();evidence.eventsRecorded=eventCount;evidence.eventsOmitted=eventsOmitted;evidence.driverError=driverError||null;evidence.acceptanceStatus=acceptance?.status||'NO_COMPLETE_ACCEPTANCE';
  evidence.status=!driverError&&acceptance?.status==='PASS'&&evidence.artifactErrors.length===0?'PASS':'FAIL';
  console.log('TTPT_R19_ACCEPTANCE_BEGIN');console.log(JSON.stringify(acceptance||{kind:'R19_HOSTED_CI_BROWSER_ACCEPTANCE',status:'NOT_EVALUATED',expectedSha,driverError}));console.log('TTPT_R19_ACCEPTANCE_END');
  await write('driver-evidence.json',evidence);
  const artifacts=[];for(const name of (await fs.readdir(output)).sort()){if(name==='bootstrap.log')continue;const file=path.join(output,name),stat=await fs.stat(file);if(stat.isFile())artifacts.push({file:name,bytes:stat.size,sha256:sha(await fs.readFile(file))});}await write('artifact-manifest.json',{kind:'R19_CI_ARTIFACT_MANIFEST',status:evidence.status,artifacts,note:'bootstrap.log remains owned by the wrapper until the process exits; it is uploaded separately without an early hash.'});
  console.log(JSON.stringify({kind:evidence.kind,status:evidence.status,expectedSha,runId:evidence.report?.runLease?.runId,checks:acceptance?.checks,passed:acceptance?.passed,failed:acceptance?.failed,failures:acceptance?.failures,driverError:driverError?.message,output},null,2));
  if(evidence.status!=='PASS')process.exitCode=1;
 }
 return evidence;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))runR19HostedCi().catch(error=>{console.error(error.message);process.exitCode=1;});
