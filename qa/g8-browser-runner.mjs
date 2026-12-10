// Real Chromium UI/IndexedDB regression for private QA branch; local preview
// uses synthetic authenticated scope. NEVER a live account or deployment.
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {runV3BrowserChecks} from './v3-browser-checks.mjs';
import {runQiBrowserChecks} from './qi-browser-checks.mjs';
import {runUx002BrowserChecks} from './ux002-browser-checks.mjs';
import {runGateHBrowser} from './gateh-browser.mjs';
import {runExp002BrowserChecks} from './exp002-browser-checks.mjs';
import {runOptStorageBrowser} from './opt-storage-browser.mjs';
import {runOptUiBrowser} from './opt-ui-browser.mjs';
import {runOptInteractionBrowser} from './opt-interaction-browser.mjs';
import {runOptPwaUpdateBrowser} from './opt-pwa-update.mjs';
import {runOptBootRegression} from './opt-boot-regression.mjs';
const DIR='qa/results';
await mkdir(DIR,{recursive:true});
const BASE='http://127.0.0.1:4177';
let server=null;
async function startPreview(){
 if(!server||server.exitCode!==null||server.signalCode!==null){
  server=spawn(process.execPath,['scripts/preview.mjs','--port','4177'],{stdio:'ignore'});
 }
 const child=server;let startError=null;const onError=e=>{startError=e};child.on('error',onError);
 try{
  for(let i=0;i<80;i++){
   if(startError)throw startError;
   if(child.exitCode!==null||child.signalCode!==null)throw Error('Local QA preview exited before becoming ready');
   try{const r=await fetch(BASE+'/access-check.json',{cache:'no-store',signal:AbortSignal.timeout(1000)});if(r.ok)return {running:true};}catch{}
   await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw Error('Local QA preview did not start');
 }finally{child.off('error',onError)}
}
async function stopPreview(){
 const child=server;
 if(child&&child.exitCode===null&&child.signalCode===null){
  await new Promise((resolve,reject)=>{
   const force=setTimeout(()=>child.kill('SIGKILL'),8000);
   const timeout=setTimeout(()=>finish(Error('Local QA preview did not stop')),10000);
   const exited=()=>finish(),errored=e=>finish(e);
   function finish(error){clearTimeout(force);clearTimeout(timeout);child.off('exit',exited);child.off('error',errored);error?reject(error):resolve();}
   child.once('exit',exited);child.once('error',errored);child.kill('SIGTERM');
  });
 }
 server=null;
 // Probe with Node, outside Chromium and Service Worker caches. A response
 // means the transport outage was not established and must fail the gate.
 let response;try{response=await fetch(BASE+'/access-check.json',{cache:'no-store',signal:AbortSignal.timeout(1000)});}catch(error){return {stopped:true,networkError:error.cause?.code||error.name};}
 throw Error('Preview remains reachable after stop: HTTP '+response.status);
}
const previewControl={base:BASE,start:startPreview,stop:stopPreview};
let browser,summary={status:'BLOCKED',reason:'UNVERIFIED',checks:[],errors:[],suites:[],scope:'synthetic-data-only',sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null};
async function suite(name,run){
 const started=Date.now(),entry={name,status:'RUNNING'};summary.suites.push(entry);
 console.log('Browser QA started:',name);
 try{const checks=await run();summary.checks.push(...checks);Object.assign(entry,{status:'PASS',checks:checks.length,elapsedMs:Date.now()-started});console.log('Browser QA passed:',name,checks.length,'checks',entry.elapsedMs+'ms')}
 catch(error){Object.assign(entry,{status:'FAIL',elapsedMs:Date.now()-started,error:String(error.stack||error)});throw error}
}
try{
 await startPreview();
 const binary=process.env.CHROME_PATH;
 if(!binary)throw Error('Set CHROME_PATH to installed Chrome/Chromium');
 browser=await chromium.launch({headless:true,executablePath:binary,args:['--no-sandbox','--disable-dev-shm-usage']});
 summary.browser=await browser.version();summary.node=process.version;
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'allow'});
 const page=await context.newPage(),peer=await context.newPage();
 page.on('pageerror',e=>summary.errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())});
 await peer.goto('http://127.0.0.1:4177/qa-check.html?peer=1',{waitUntil:'domcontentloaded'});
 await page.goto('http://127.0.0.1:4177/qa-check.html',{waitUntil:'domcontentloaded'});
 const started=Date.now();
 console.log('Browser QA started: legacy application and IndexedDB harness');
 while(Date.now()-started<140000){
  const x=await page.locator('#result').textContent();
  if(x&&!x.includes('Đang chạy')){summary.result=x;break}
  if(summary.errors.some(e=>e.includes('Uncaught')||e.includes('SyntaxError')||e.includes('TypeError')))break;
  await page.waitForTimeout(600);
 }
 summary.checks=await page.locator('#checks li').allTextContents();
 summary.suites.push({name:'legacy application and IndexedDB',status:summary.result?.includes('Đạt ')?'PASS':'FAIL',checks:summary.checks.length,elapsedMs:Date.now()-started});
 if(!summary.result?.includes('Đạt '))summary.failureState=await page.evaluate(()=>{
   const frame=document.querySelector('iframe'),doc=frame?.contentDocument;
   return {frameUrl:frame?.contentWindow?.location.href,gate:doc?.documentElement.dataset.gate,readonly:doc?.documentElement.dataset.readonly,
     profile:doc?.querySelector('.profile strong')?.textContent,route:doc?.querySelector('main h1')?.textContent,
     toast:doc?.querySelector('#toast')?.textContent,storageIssue:doc?.querySelector('.storageissue')?.textContent,
     dialog:doc?.querySelector('dialog[open]')?.textContent?.slice(0,1200)};
 }).catch(()=>null);
 if(summary.result?.includes('Đạt ')){
   console.log('Browser QA passed: legacy application and IndexedDB',summary.checks.length,'checks');
   await page.screenshot({path:DIR+'/browser.png',fullPage:true});
   // End the fixture's active battle/timers before independent suites begin.
   await context.close();
   await suite('V3 compatibility',()=>runV3BrowserChecks(browser,BASE));
   await suite('Qi precision',()=>runQiBrowserChecks(browser,BASE));
   await suite('UX002 application',()=>runUx002BrowserChecks(browser,BASE));
   await suite('Gate H migration and network outage',()=>runGateHBrowser(browser,BASE,previewControl));
   await suite('OPT safe PWA replacement with open tabs',()=>runOptPwaUpdateBrowser(browser));
   await suite('EXP002 gameplay',()=>runExp002BrowserChecks(browser,BASE));
   await suite('OPT Thiên Đạo UI 2.0',()=>runOptUiBrowser(browser,BASE));
   await suite('OPT startup and responsive state preservation',()=>runOptBootRegression(browser,BASE));
   await suite('OPT measured interaction reduction',()=>runOptInteractionBrowser(browser,BASE));
   await suite('OPT storage, 20k commits, handoff and recovery',()=>runOptStorageBrowser(browser,BASE));
 }
 if(!summary.result)summary.result=await page.locator('#result').textContent();
 summary.status=summary.result?.includes('Đạt ')&&summary.errors.length===0?'PASS':'FAIL';
 if(summary.status==='PASS')delete summary.reason;
 await page.screenshot({path:DIR+'/browser.png',fullPage:true}).catch(()=>{});
 if(summary.status!=='PASS')throw Error('Browser harness did not pass: '+summary.result);
} catch(e){summary.reason=String(e.stack||e);if(summary.status==='BLOCKED')summary.status='FAIL'}
finally{
 summary.legacyResult=summary.result;
 summary.completedChecks=summary.checks.length;
 summary.result=summary.status==='PASS'?'Đạt '+summary.completedChecks+' kiểm tra trình duyệt.':'Hoàn thành '+summary.completedChecks+' kiểm tra; bộ kiểm thử chưa đạt.';
 await writeFile(DIR+'/browser.json',JSON.stringify(summary,null,2));
 if(browser)await browser.close().catch(()=>{});
 await stopPreview().catch(e=>{console.error('Local preview cleanup failed:',String(e));process.exitCode=1});
}
if(summary.status!=='PASS'){console.error(summary);process.exitCode=1}
else console.log('Browser QA PASS',summary.result,summary.checks.length,'checks');
