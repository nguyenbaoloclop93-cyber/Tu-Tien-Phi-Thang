import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {mkdir,writeFile,readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const baseRoot=path.resolve(process.argv[2]||'../recovery/recovered-source');
const candidateRoot=path.resolve('.'),sourceCommit=process.env.TTPT_SOURCE_COMMIT||process.env.GITHUB_SHA||null,baselineSourceCommit=process.env.TTPT_BASELINE_SOURCE_COMMIT||null;
if(!/^[a-f0-9]{40}$/.test(sourceCommit||'')||!/^[a-f0-9]{40}$/.test(baselineSourceCommit||''))throw Error('Set explicit candidate TTPT_SOURCE_COMMIT/GITHUB_SHA and TTPT_BASELINE_SOURCE_COMMIT.');
const sha256=value=>createHash('sha256').update(value).digest('hex');
const canonical=value=>JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
const runtimeHashScope='dist-all-files-path-size-content-v1';
async function runtimeHash(root){
 const hash=createHash('sha256');
 async function walk(relative){for(const entry of (await readdir(path.join(root,relative),{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const key=relative+'/'+entry.name;
  if(entry.isDirectory())await walk(key);
  else if(entry.isFile()){const bytes=await readFile(path.join(root,key));hash.update(key+'\0'+bytes.length+'\0').update(bytes).update('\0')}
  else throw Error('Unsupported runtime entry: '+key);
 }}
 await walk('dist');return hash.digest('hex');
}
const parameters={latencyMs:40,downloadMbps:10,cpuSlowdown:4,viewport:'390x844',samples:7,coldHttpCache:true,serviceWorkers:'blocked',heap:'CDP after explicit GC, log page 180 stored entries'};
const configuration={benchmark:'opt-browser-performance-v1',parameters,fixtureSeed:'perf-browser-fixed',fixtureSource:'baseline-runtime',storedLogs:180,uploadBytesPerSecond:500000,saveWriteWindowMs:11000,route:'log',order:['baseline','candidate']};
const harnessSha256=sha256(await readFile(new URL(import.meta.url))),configSha256=sha256(canonical({configuration,harnessSha256}));
const before={baseline:await runtimeHash(baseRoot),candidate:await runtimeHash(candidateRoot)};
const {createCharacter}=await import(pathToFileURL(path.join(baseRoot,'dist/game/engine.js')));
const {VERSION:baselineVersion}=await import(pathToFileURL(path.join(baseRoot,'dist/game/data.js')));
const {VERSION:candidateVersion}=await import('../dist/game/data.js');
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const executablePath=process.env.CHROME_PATH||'/tmp/chromium';
const results={kind:'synthetic-only',baselineVersion,candidateVersion,sourceCommit,baselineSourceCommit,runtimeHashScope,configuration,harnessSha256,configSha256,parameters,runs:{}};
for(const [name,root,port] of [['baseline',baseRoot,4191],['candidate',path.resolve('.'),4192]]){
 const server=spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{cwd:root,stdio:'ignore'});
 let browser;
 try{
  for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:'+port+'/')).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  results.browser=await browser.version();const samples=[];
  for(let n=0;n<7;n++){
   const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await context.newPage();
   const base='http://127.0.0.1:'+port;
   await page.goto(base+'/manifest.webmanifest');
   const c=createCharacter({name:'Performance QA',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'perf-browser-fixed'},Date.now());
   c.logs=Array.from({length:180},(_,i)=>({at:c.lastAt-i,type:'system',text:'Nhật ký mô phỏng kiểm thử '+i+' · nguồn dữ liệu giống nhau ở hai phiên bản.'}));
   await page.evaluate(async c=>{
    await new Promise((resolve,reject)=>{const q=indexedDB.open('tu-tien-phi-thang',2);q.onupgradeneeded=()=>{const db=q.result;db.createObjectStore('characters',{keyPath:'id'});db.createObjectStore('preserved',{keyPath:'id'}).createIndex('slot','slot')};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction(['characters','preserved'],'readwrite');tx.objectStore('characters').add({id:c.id,current:c,backup:structuredClone(c)});tx.objectStore('preserved').put({id:'account-owner',scope:'0'.repeat(64)});tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}});
    localStorage.setItem('ttpt.active',c.id);localStorage.setItem('ttpt.guide:'+c.id,'done');
   },c);
   await page.addInitScript(()=>{window.__perfWrites=0;const original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){if(this.name==='characters')window.__perfWrites++;return original.apply(this,args)}});
   const session=await context.newCDPSession(page);await session.send('Network.enable');await session.send('Network.setCacheDisabled',{cacheDisabled:true});
   await session.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:500000});await session.send('Emulation.setCPUThrottlingRate',{rate:4});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/#log',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Performance QA',{timeout:30000});
   const bootMs=await page.evaluate(()=>performance.now());
   if(await page.locator('#modal[open]').count())await page.locator('#modal [data-act=close]').first().click().catch(()=>{});
   await page.evaluate(()=>document.fonts.ready);await session.send('HeapProfiler.collectGarbage');
   const heap=await session.send('Runtime.getHeapUsage'),dom=await session.send('Memory.getDOMCounters');
   let saveWrites=null;
   if(n===6){const before=await page.evaluate(()=>window.__perfWrites);await page.waitForTimeout(11000);saveWrites=await page.evaluate(()=>window.__perfWrites)-before;await page.screenshot({path:'qa/results/opt-perf-'+name+'.png',fullPage:true})}
   samples.push({bootMs,heapBytes:heap.usedSize,domNodes:dom.nodes,saveWrites,errors});
   if(errors.length)throw Error(name+' runtime errors: '+errors.join(';'));
   await context.close();
  }
  results.runs[name]={root,sourceCommit:name==='baseline'?baselineSourceCommit:sourceCommit,runtimeSha256Before:before[name],samples,bootMs:median(samples.map(x=>x.bootMs)),heapBytes:median(samples.map(x=>x.heapBytes)),domNodes:median(samples.map(x=>x.domNodes)),saveWrites:samples.at(-1).saveWrites};
 }finally{await browser?.close();server.kill('SIGTERM')}
}
results.runs.baseline.runtimeSha256After=await runtimeHash(baseRoot);results.runs.candidate.runtimeSha256After=await runtimeHash(candidateRoot);
const b=results.runs.baseline,c=results.runs.candidate;
results.improvement=Object.fromEntries(['bootMs','heapBytes','domNodes','saveWrites'].map(k=>[k,1-c[k]/b[k]]));
await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-browser-performance.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
if([b,c].some(run=>run.runtimeSha256Before!==run.runtimeSha256After))throw Error('Runtime changed during the browser performance measurement.');
