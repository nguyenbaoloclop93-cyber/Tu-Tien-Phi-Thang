import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const require=createRequire(path.resolve(HERE,'../../../tu-tien-v045/package.json'));
const {chromium}=require(process.env.TTPT_PLAYWRIGHT_MODULE||'playwright-core');
const PUBLIC=path.join(HERE,'public');
const OLD=path.resolve(process.argv[2]||path.join(HERE,'../../ci-a69dd2d/runtime-extracted/runtime/dist'));
const manifest=JSON.parse(await readFile(path.join(HERE,'manifest.json'),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const row of manifest.files)assert.equal(sha(await readFile(path.join(PUBLIC,row.path))),row.sha256,'Recovery artifact changed: '+row.path);
let mode='recovery',access=true;
const requests=[],types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.woff':'font/woff','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const pathname=decodeURIComponent(url.pathname);requests.push({mode,path:pathname});
 res.setHeader('Cache-Control','no-store');
 if(pathname==='/qa-harness'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Isolated synthetic recovery fixture</title>');return}
 if(pathname==='/access-check.json'&&!access){res.writeHead(401,{'Content-Type':'application/json'});res.end('{}');return}
 const relative=pathname==='/'?'index.html':pathname.slice(1);
 if(relative.split('/').includes('..')){res.writeHead(400);res.end();return}
 try{const bytes=await readFile(path.join(mode==='old'?OLD:PUBLIC,relative));res.setHeader('Content-Type',types[path.extname(relative)]||'application/octet-stream');res.end(bytes)}
 catch{res.writeHead(404);res.end('Not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const report={status:'RUNNING',scope:'isolated-localhost-synthetic-only',sourceCommit:manifest.sourceCommit,recoveryArtifactSha256:manifest.bundleSha256,recoveryIdentity:manifest.recoveryIdentity,cases:[],checks:[],jsErrors:[],limitations:['This smoke does not attest to a remote Vercel deployment, alias or real player storage.','The old-worker transition uses exact a69 compiled worker/assets on the same isolated localhost origin; no gameplay engine is executed.','Already running gameplay documents are not forcibly navigated by the recovery worker.'],startedAt:new Date().toISOString()};
let browser;
function check(value,label){assert(value,label);report.checks.push(label)}
async function snapshot(page,name){
 return page.evaluate(name=>new Promise((resolve,reject)=>{
  const open=indexedDB.open(name);open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
   const db=open.result,names=[...db.objectStoreNames],tx=db.transaction(names,'readonly');
   const value={version:db.version,stores:{},indexes:{}};
   for(const key of names){const store=tx.objectStore(key);value.indexes[key]=[...store.indexNames];const request=store.getAll();request.onsuccess=()=>{value.stores[key]=request.result}}
   tx.oncomplete=()=>{db.close();resolve(value)};tx.onabort=()=>{db.close();reject(tx.error)};
  };
 }),name);
}
async function seed(page,version){
 return page.evaluate(async version=>{
  const name='tu-tien-phi-thang-'+'b'.repeat(64);
  const rows=[
   {id:'a-current',revision:7,current:{id:'a-current',name:'Synthetic current',saveVersion:8,gameVersion:'0.4.5-beta.1',qi:'9'.repeat(500),stones:'90071992547409931234567890',lastAt:1740000000000,optimization:{version:1,unknown:{keep:true}}},backup:{id:'a-current',name:'Previous exact backup',saveVersion:8,qi:'123456789012345678901234567890'},unknownEnvelope:{retain:['a',1,true]}},
   {id:'b-corrupt',revision:3,current:{id:'b-corrupt',name:'Corrupt synthetic current',saveVersion:8,qi:{invalid:'do not repair'},stones:'broken'},backup:{id:'b-corrupt',name:'Available backup',saveVersion:8,qi:'98765432109876543210'},unknownEnvelope:{retain:'corrupt-current'}},
   {id:'c-future',revision:11,current:{id:'c-future',name:'<img src=x onerror=alert(1)>',saveVersion:999,gameVersion:'future-synthetic',stones:'9'.repeat(500),optimization:{version:999,unknown:{retain:'future'}}},backup:{id:'c-future',saveVersion:8,raw:'exact backup'},unknownEnvelope:{retain:'future'}},
   {id:'d-backup-only',revision:2,current:null,backup:{id:'d-backup-only',name:'Only backup survives',saveVersion:8,qi:'12345678901234567890'},unknownEnvelope:{retain:'missing current'}}
  ];
  const preserved=rows.map(row=>({id:row.id+'|original',slot:row.id,reason:'synthetic-original',record:{unknownOriginal:{keep:true},current:row.current,backup:row.backup}}));
  const receipts=version>=3?rows.map(row=>({id:[row.id,'synthetic-op'],slot:row.id,operationId:'synthetic-op',value:{exact:'90071992547409931234567890'}})):[];
  await new Promise((resolve,reject)=>{
   const open=indexedDB.open(name,version);
   open.onupgradeneeded=()=>{
    for(const key of ['characters','preserved',...(version>=3?['receipts','leases']:[]),...(version>=4?['future-unknown']:[])])open.result.createObjectStore(key,{keyPath:'id'});
    if(version===3)for(const key of ['preserved','receipts'])open.transaction.objectStore(key).createIndex('slot','slot');
   };
   open.onerror=()=>reject(open.error);
   open.onsuccess=()=>{
    const db=open.result,tx=db.transaction([...db.objectStoreNames],'readwrite');
    for(const row of rows)tx.objectStore('characters').add(row);
    for(const row of preserved)tx.objectStore('preserved').add(row);
    for(const row of receipts)tx.objectStore('receipts').add(row);
    if(version>=3)tx.objectStore('leases').add({id:'a-current',owner:'synthetic-owner',epoch:3,nonce:'unchanged'});
    if(version>=4)tx.objectStore('future-unknown').add({id:'opaque',retain:{entire:'unknown store'}});
    tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)};
   };
  });
  localStorage.setItem('ttpt-recovery-smoke-marker','untouched');
  const unrelated=await caches.open('unrelated-synthetic-cache');await unrelated.put('/unrelated-marker',new Response('untouched'));
  return {name,rows,preserved,receipts};
 },version);
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 report.browser=await browser.version();
 for(const version of [2,3,4]){
  mode=version===3?'old':'recovery';access=true;
  const context=await browser.newContext({serviceWorkers:'allow',acceptDownloads:true,viewport:{width:390,height:844}});
  try{
   const page=await context.newPage();page.on('pageerror',error=>report.jsErrors.push(String(error)));page.on('dialog',dialog=>{report.jsErrors.push('Unexpected dialog: '+dialog.type());dialog.dismiss()});
   await page.goto(base+'/qa-harness');
   const fixture=await seed(page,version),before=await snapshot(page,fixture.name);
   if(version===3){
    await page.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'});await navigator.serviceWorker.ready});
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
    check(await page.evaluate(async()=> (await caches.keys()).some(name=>name.startsWith('tu-tien-shell-'))),'Exact a69 old application worker controls the synthetic origin before recovery.');
   }
   await context.addInitScript(()=>{
    const audit=window.__recoveryAudit={opens:[],transactions:[],writeAttempts:[]};
    const open=IDBFactory.prototype.open,transaction=IDBDatabase.prototype.transaction;
    IDBFactory.prototype.open=function(...args){audit.opens.push({name:args[0],version:args[1]??null});if(args.length>1){audit.writeAttempts.push('versioned open');throw Error('Recovery requested a DB version')}return open.apply(this,args)};
    IDBFactory.prototype.deleteDatabase=function(){audit.writeAttempts.push('deleteDatabase');throw Error('Recovery attempted deleteDatabase')};
    IDBDatabase.prototype.transaction=function(stores,mode='readonly',...rest){audit.transactions.push(mode);if(mode!=='readonly'){audit.writeAttempts.push(mode);throw Error('Recovery attempted a write transaction')}return transaction.call(this,stores,mode,...rest)};
    for(const key of ['setItem','removeItem','clear'])Storage.prototype[key]=function(){audit.writeAttempts.push('Storage.'+key);throw Error('Recovery attempted web storage mutation')};
   });
   mode='recovery';const firstRequest=requests.length;
   await page.goto(base+'/');
   await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{},{timeout:25000});
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.recoveryWorker),manifest.recoveryIdentity);
   check(await page.locator('#recovery-slots article').count()===4,`DB${version}: recovery root lists current, corrupt, future and backup-only envelopes.`);
   check(await page.locator('#recovery-slots img').count()===0,`DB${version}: imported markup remains text.`);
   const buttons=page.locator('#recovery-slots button');
   const exports=[];
   for(let i=0;i<4;i++){
    const pending=page.waitForEvent('download');await buttons.nth(i).click();
    const download=await pending;exports.push(JSON.parse(await readFile(await download.path(),'utf8')));
   }
   for(const raw of exports){
    const original=fixture.rows.find(row=>row.id===raw.id);assert(original);
    for(const key of Object.keys(original))assert.deepEqual(raw[key],original[key],`DB${version}: original ${raw.id}.${key}`);
    assert.deepEqual(raw.preserved,fixture.preserved.filter(row=>row.slot===raw.id));
    assert.deepEqual(raw.receipts,fixture.receipts.filter(row=>row.slot===raw.id));
    assert.equal(raw.exportMeta.databaseVersion,version);assert.equal(raw.exportMeta.mode,'readonly-recovery');
   }
   check(true,`DB${version}: four UI downloads preserve exact current/backup, unknown fields, 500-digit values, originals and available receipts.`);
   assert.deepEqual(await snapshot(page,fixture.name),before);
   const audit=await page.evaluate(()=>({audit:window.__recoveryAudit,marker:localStorage.getItem('ttpt-recovery-smoke-marker')}));
   check(audit.audit.writeAttempts.length===0&&audit.audit.opens.every(row=>row.version===null)&&audit.audit.transactions.every(mode=>mode==='readonly')&&audit.marker==='untouched',`DB${version}: unversioned readonly access leaves all stores, indexes, DB version and localStorage unchanged.`);
   const cacheNames=await page.evaluate(()=>caches.keys());
   (report.cacheObservations||=[]).push({databaseVersion:version,caches:cacheNames,entries:await page.evaluate(async()=>Object.fromEntries(await Promise.all((await caches.keys()).map(async name=>[name,(await (await caches.open(name)).keys()).map(request=>request.url)]))))});
   check(cacheNames.includes('unrelated-synthetic-cache')&&cacheNames.some(name=>name.startsWith('tu-tien-recovery-'))&&!cacheNames.some(name=>name.startsWith('tu-tien-shell-')),`DB${version}: recovery cache is active, unrelated cache retained, old app cache removed without storage mutation.`);
   const fetched=requests.slice(firstRequest).filter(row=>row.mode==='recovery').map(row=>row.path);
   check(!fetched.some(name=>['/app.js','/start.js','/game/engine.js','/game/eager-core.js','/game/storage.js'].includes(name)),`DB${version}: recovery requests no gameplay entry, engine or writer module.`);
   if(version===3){
    access=false;await page.getByRole('button',{name:'Đọc lại danh sách'}).click();
    await page.waitForFunction(()=>document.documentElement.dataset.gate==='signin');
    check(await page.locator('#recovery-slots').textContent()===''&&!await page.locator('#recovery-main').isVisible(),'Active recovery worker does not cache access-check: HTTP 401 clears visible data and closes recovery access.');
    assert.deepEqual(await snapshot(page,fixture.name),before);
    access=true;await context.setOffline(true);
    const response=await page.goto(base+'/');
    check(response.status()===503&&(await page.locator('body').textContent()).includes('Cần kết nối mạng'),'Offline root navigation fails closed with HTTP 503 and no cached gameplay or authentication.');
    assert.deepEqual(await snapshot(page,fixture.name),before);
    await context.setOffline(false);
   }
   report.cases.push({databaseVersion:version,status:'PASS',envelopes:4,exports:exports.length,oldWorkerTransition:version===3,requests:fetched,audit:audit.audit,caches:cacheNames});
  }finally{await context.close()}
 }
 check(report.jsErrors.length===0,'All synthetic recovery scenarios finish without uncaught JavaScript errors.');
 report.status='PASS';
}catch(error){report.status='FAIL';report.error=String(error.stack||error);process.exitCode=1}
finally{
 report.completedAt=new Date().toISOString();
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
 await writeFile(path.join(HERE,'smoke-results.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({status:report.status,cases:report.cases.length,checks:report.checks.length,jsErrors:report.jsErrors,error:report.error,report:path.join(HERE,'smoke-results.json')}));
}
