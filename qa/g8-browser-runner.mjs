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
let browser,summary={status:'BLOCKED',reason:'UNVERIFIED',checks:[],errors:[]};
try{
 await startPreview();
 const binary=process.env.CHROME_PATH;
 if(!binary)throw Error('Set CHROME_PATH to installed Chrome/Chromium');
 browser=await chromium.launch({headless:true,executablePath:binary,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'allow'});
 const page=await context.newPage(),peer=await context.newPage();
 page.on('pageerror',e=>summary.errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')summary.errors.push(m.text())});
 await peer.goto('http://127.0.0.1:4177/qa-check.html?peer=1',{waitUntil:'domcontentloaded'});
 await page.goto('http://127.0.0.1:4177/qa-check.html',{waitUntil:'domcontentloaded'});
 const started=Date.now();
 while(Date.now()-started<140000){
  const x=await page.locator('#result').textContent();
  if(x&&!x.includes('Đang chạy')){summary.result=x;break}
  if(summary.errors.some(e=>e.includes('Uncaught')||e.includes('SyntaxError')||e.includes('TypeError')))break;
  await page.waitForTimeout(600);
 }
 summary.checks=await page.locator('#checks li').allTextContents();
 if(summary.result?.includes('Đạt ')){
   summary.checks.push(...await runV3BrowserChecks(browser));
   summary.checks.push(...await runQiBrowserChecks(browser));
   summary.checks.push(...await runUx002BrowserChecks(browser));
   summary.checks.push(...await runGateHBrowser(browser,BASE,previewControl));
   summary.checks.push(...await runExp002BrowserChecks(browser));
 }
 if(!summary.result)summary.result=await page.locator('#result').textContent();
 summary.status=summary.result?.includes('Đạt ')&&summary.errors.length===0?'PASS':'FAIL';
 await page.screenshot({path:DIR+'/browser.png',fullPage:true}).catch(()=>{});
 if(summary.status!=='PASS')throw Error('Browser harness did not pass: '+summary.result);
} catch(e){summary.reason=String(e.stack||e);if(summary.status==='BLOCKED')summary.status='FAIL'}
finally{
 await writeFile(DIR+'/browser.json',JSON.stringify(summary,null,2));
 if(browser)await browser.close().catch(()=>{});
 await stopPreview().catch(e=>{console.error('Local preview cleanup failed:',String(e));process.exitCode=1});
}
if(summary.status!=='PASS'){console.error(summary);process.exitCode=1}
else console.log('Browser QA PASS',summary.result,summary.checks.length,'checks');
