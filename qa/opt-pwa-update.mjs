// Real Service Worker lifecycle, using the shipped worker with a two-asset
// synthetic manifest. No player database, authentication bypass or live host.
import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {validateRuntime} from '../scripts/client-artifact.mjs';
import {waitForPageState} from './wait-for-page-state.mjs';
export async function runOptPwaUpdateBrowser(browser){
 const {clientRoot}=await validateRuntime(path.resolve('.'));
 const source=await readFile(path.join(clientRoot,'sw.js'),'utf8'),sourceSha256=createHash('sha256').update(source).digest('hex');
 let generation=1,fail=false;const prefix='tu-tien-shell-opt-update-';
 const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  res.setHeader('Cache-Control','no-store');
  if(path==='/sw.js'){
   res.setHeader('Content-Type','text/javascript');
   res.end(source.replace(/const CACHE = ['"][^'"]+['"];/,'const CACHE = '+JSON.stringify(prefix+generation)+';')
    .replace(/const ASSETS = \[[\s\S]*?\];/,'const ASSETS = ["./panel.js", "./theme.css"];'));return;
  }
  if(path==='/panel.js'){res.setHeader('Content-Type','text/javascript');res.statusCode=fail?503:200;res.end(fail?'unavailable':'export const generation='+generation+';');return}
  if(path==='/theme.css'){res.setHeader('Content-Type','text/css');res.end('body { color: rgb('+generation+', 10, 20) }');return}
  if(path==='/'||path==='/index.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="vi"><meta charset="utf-8"><title>Synthetic update QA</title><body>Kiểm thử cập nhật</body></html>');return}
  res.writeHead(404);res.end();
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const context=await browser.newContext({serviceWorkers:'allow'}),checks=[],result={kind:'synthetic-service-worker-only',sourceSha256,status:'RUNNING',checks,errors:[]};
 const check=(label,ok)=>{assert(ok,label);checks.push(label)};
 try{
  const first=await context.newPage();first.on('pageerror',e=>result.errors.push(e.message));await first.goto(base);
  await first.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready});
  await first.waitForFunction(()=>!!navigator.serviceWorker.controller);
  check('A first installation activates and controls its current page',true);
  await first.evaluate(async()=>{
   localStorage.setItem('opt-pwa-preserve','synthetic-'+ '9'.repeat(500));
   await new Promise((resolve,reject)=>{const q=indexedDB.open('opt-pwa-synthetic',1);q.onupgradeneeded=()=>q.result.createObjectStore('records');q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction('records','readwrite');tx.objectStore('records').put({version:8,qi:'9'.repeat(500),receipts:['keep']},'save');tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}});
   window.__changes=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.__changes++);
  });
  check('Initial lazy module comes from generation 1',(await first.evaluate(()=>import('/panel.js').then(m=>m.generation)))===1);
  generation=2;
  await first.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
  await waitForPageState(first,async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{label:'replacement worker waiting behind existing clients'});
  const during=await first.evaluate(async()=>({changes:window.__changes,panel:await fetch('/panel.js').then(r=>r.text()),keys:await caches.keys()}));
  check('Replacement waits while an old client is open',during.changes===0&&during.keys.includes(prefix+1)&&during.keys.includes(prefix+2));
  check('Existing page keeps generation 1 for a newly requested lazy asset',during.panel.includes('generation=1'));
  const second=await context.newPage();await second.goto(base);
  check('Another tab is kept on the same active generation',(await second.evaluate(()=>import('/panel.js').then(m=>m.generation)))===1);
  let replacement;
  for(const worker of context.serviceWorkers())if(await worker.evaluate(()=>typeof CACHE==='string'&&CACHE.endsWith('-2')).catch(()=>false))replacement=worker;
  assert(replacement,'The waiting replacement worker must be observable');
  await first.close();await second.close();
  let activated=false;
  for(let i=0;i<100;i++){
   activated=await replacement.evaluate(async()=>!(await caches.keys()).some(k=>k.endsWith('-1'))).catch(()=>false);
   if(activated)break;await new Promise(r=>setTimeout(r,100));
  }
  check('Replacement activates only after every old client closes',activated);
  const next=await context.newPage();next.on('pageerror',e=>result.errors.push(e.message));await next.goto(base);
  await next.waitForFunction(()=>!!navigator.serviceWorker.controller);
  check('Reopened page receives generation 2',(await next.evaluate(()=>import('/panel.js').then(m=>m.generation)))===2);
  const preserved=await next.evaluate(async()=>({local:localStorage.getItem('opt-pwa-preserve'),record:await new Promise((resolve,reject)=>{const q=indexedDB.open('opt-pwa-synthetic');q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,t=db.transaction('records'),r=t.objectStore('records').get('save');r.onsuccess=()=>resolve(r.result);t.oncomplete=()=>db.close()}})}));
  check('Activation preserves synthetic local preferences and save data byte for byte',preserved.local==='synthetic-'+'9'.repeat(500)&&JSON.stringify(preserved.record)===JSON.stringify({version:8,qi:'9'.repeat(500),receipts:['keep']}));
  generation=3;fail=true;
  await next.evaluate(async()=>{window.__updates=[];const r=await navigator.serviceWorker.getRegistration();r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>window.__updates.push(w.state))});await r.update()});
  await next.waitForFunction(()=>window.__updates.includes('redundant'),null,{timeout:20000});
  const failed=await next.evaluate(async()=>({keys:await caches.keys(),panel:await fetch('/panel.js').then(r=>r.text()),waiting:!!(await navigator.serviceWorker.getRegistration()).waiting}));
  check('Failed replacement preserves the active shell and removes only its new cache',failed.keys.includes(prefix+2)&&!failed.keys.includes(prefix+3)&&!failed.waiting&&failed.panel.includes('generation=2'));
  assert.equal(result.errors.length,0);result.status='PASS';return checks;
 }catch(error){result.status='FAIL';result.error=String(error.stack||error);throw error}
 finally{await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-pwa-update.json',JSON.stringify(result,null,2));await context.close();await new Promise(r=>server.close(r))}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const {chromium}=await import('playwright-core');const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{console.log('OPT PWA update PASS', (await runOptPwaUpdateBrowser(browser)).length)}finally{await browser.close()}
}
