// Temporary-origin, synthetic-only recovery deployment rehearsal. The production
// reader and access adapter are copied unchanged; only this local QA server uses
// the existing 000... preview identity contract for its simulated provider.
import {waitForAsync} from './browser-async-wait.mjs';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {buildRecovery} from '../scripts/build-recovery.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sha=value=>createHash('sha256').update(value).digest('hex');
const QA_ACCESS={site:'tu-tien-phi-thang',scope:'0'.repeat(64),legacy:true};
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.woff':'font/woff'};
async function gameDigest(){
 const hash=createHash('sha256');
 async function walk(dir){for(const entry of (await readdir(path.join(root,dir),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){if(entry.name.startsWith('.')||entry.name==='server')continue;const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else hash.update(file+'\0').update(await readFile(path.join(root,file)))}}
 await walk('dist');return hash.digest('hex');
}

// Executed before any recovery module. Every attempted write is both reported
// and refused; recording only the absence of successful writes would be weaker.
function installReadOnlyAudit(){
 const audit=window.__recoveryAudit={opens:[],transactions:[],writes:[],preferences:[],deletes:[]};
 const open=IDBFactory.prototype.open,transaction=IDBDatabase.prototype.transaction;
 IDBFactory.prototype.open=function(...args){audit.opens.push({name:args[0],version:args[1]??null});if(args[1]!==undefined)throw Error('Recovery requested a schema version');return open.apply(this,args)};
 IDBDatabase.prototype.transaction=function(stores,mode,...args){audit.transactions.push({stores:typeof stores==='string'?[stores]:Array.from(stores),mode:mode??'readonly'});if(mode!==undefined&&mode!=='readonly')throw Error('Recovery requested a write transaction');return transaction.call(this,stores,mode,...args)};
 for(const [prototype,names] of [[IDBObjectStore.prototype,['add','put','delete','clear']],[IDBCursor.prototype,['update','delete']],[IDBDatabase.prototype,['createObjectStore','deleteObjectStore']]])for(const name of names)prototype[name]=function(){audit.writes.push(name);throw Error('Recovery attempted '+name)};
 IDBFactory.prototype.deleteDatabase=function(name){audit.deletes.push(name);throw Error('Recovery attempted database deletion')};
 for(const name of ['setItem','removeItem','clear'])Storage.prototype[name]=function(...args){audit.preferences.push([name,...args]);throw Error('Recovery attempted preference mutation')};
}
async function browserSnapshot(){
 const output={databases:[],preferences:Object.fromEntries(Object.keys(localStorage).sort().map(key=>[key,localStorage.getItem(key)]))};
 for(const entry of (await indexedDB.databases()).sort((a,b)=>a.name.localeCompare(b.name))){
  const database=await new Promise((resolve,reject)=>{const request=indexedDB.open(entry.name);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});
  const names=Array.from(database.objectStoreNames).sort(),stores={};
  await new Promise((resolve,reject)=>{const tx=database.transaction(names,'readonly');for(const name of names){const request=tx.objectStore(name).getAll();request.onsuccess=()=>{stores[name]=request.result}}tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
  output.databases.push({name:entry.name,version:database.version,stores});database.close();
 }
 return output;
}
async function recoveryWorkerStatus(page){
 return page.evaluate(()=>new Promise(resolve=>{
  if(!navigator.serviceWorker.controller)return resolve(null);
  const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(null)},700);
  channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data)};
  navigator.serviceWorker.controller.postMessage({type:'TTPT_RECOVERY_STATUS'},[channel.port2]);
 }));
}
async function downloadSlot(page,name){
 const card=page.locator('#recovery-slots article').filter({has:page.getByRole('heading',{name,exact:true})});
 const promise=page.waitForEvent('download');await card.getByRole('button',{name:'Xuất toàn bộ bản nguyên gốc',exact:true}).click();
 return JSON.parse(await readFile(await (await promise).path(),'utf8'));
}
function withoutExportFields(value){const result=structuredClone(value);delete result.exportMeta;delete result.preserved;delete result.receipts;return result}

export async function runV050RecoveryBrowser(browser){
 const checks=[],errors=[],contexts=[],auditReports=[];
 const evidence={status:'RUNNING',syntheticOnly:true,originMode:'temporary-local-same-origin',deployed:false,gameplay_restored:false,checks,errors,auditReports,
  sourceCommit:process.env.GITHUB_SHA||process.env.VERCEL_GIT_COMMIT_SHA||process.env.TTPT_SOURCE_COMMIT||null,gameSourceSha256:await gameDigest(),driverSha256:sha(await readFile(fileURLToPath(import.meta.url))),browser:await browser.version()};
 const check=(value,label)=>{assert(value,label);checks.push(label)};
 const stage=name=>{evidence.stage=name;console.log(JSON.stringify({recoveryStage:name}))};
 let server,phase='game',access=QA_ACCESS,recoveryWorker,built;const requests=[];
 const watch=page=>{page.on('pageerror',error=>errors.push(error.message));page.on('dialog',async dialog=>{errors.push('Unexpected dialog: '+dialog.message());await dialog.dismiss()})};
 const auditedPage=async context=>{const page=await context.newPage();watch(page);await page.addInitScript(installReadOnlyAudit);return page};
 const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('#recovery-slots button'));
 async function audit(page,label){const value=await page.evaluate(()=>window.__recoveryAudit);check(value&&value.writes.length===0&&value.preferences.length===0&&value.deletes.length===0&&value.opens.every(x=>x.version===null)&&value.transactions.every(x=>x.mode==='readonly'),label);auditReports.push({label,...value})}
 try{
  stage('build-and-access-contract');
  await mkdir(path.join(root,'qa/results'),{recursive:true});
  const contractFile=path.join(root,'qa/results/recovery-access-fixture.json'),contractBytes=Buffer.from(JSON.stringify(QA_ACCESS)+'\n');
  await writeFile(contractFile,contractBytes);
  const beta=await buildRecovery({accessContractPath:contractFile});
  const betaWorker=(await import(pathToFileURL(path.join(beta.output,'server/index.js')).href+'?manifest='+beta.manifestSha256)).default;
  const betaResponse=await betaWorker.fetch(new Request('https://synthetic.invalid/access-check.json'));
  check(beta.manifest.auth.mode==='existing-beta-static-contract'&&betaResponse.status===200&&Buffer.from(await betaResponse.arrayBuffer()).equals(contractBytes),'Explicit static-Beta packaging retains the caller-supplied 000 preview contract byte for byte; it generates no identity.');
  built=await buildRecovery();recoveryWorker=(await import(pathToFileURL(path.join(built.output,'server/index.js')).href+'?manifest='+built.manifestSha256)).default;
  evidence.recovery={buildId:built.manifest.buildId,sourceSha256:built.manifest.sourceSha256,manifestSha256:built.manifestSha256,serverSha256:built.serverSha256,authMode:built.manifest.auth.mode};
  const authSource=await readFile(path.join(root,'server/access.js'),'utf8'),serverSource=await readFile(path.join(built.output,'server/index.js'),'utf8');
  check(serverSource.startsWith(authSource+'\n')&&built.manifest.auth.adapterSha256===sha(authSource),'Default recovery bundle retains the production Sites access adapter unchanged.');
  check((await recoveryWorker.fetch(new Request('https://synthetic.invalid/access-check.json'))).status===401,'Default Sites artifact refuses an access check without authenticated provider identity.');
  const authenticated=await recoveryWorker.fetch(new Request('https://synthetic.invalid/access-check.json',{headers:{'oai-authenticated-user-id':'synthetic-recovery-adapter-test'}}));
  check(authenticated.status===200&&(await authenticated.json()).scope===sha('ttpt-slot-owner/synthetic-recovery-adapter-test'),'Default Sites artifact derives its account scope through the existing access adapter.');
  const manifest=built.manifest,prefix=manifest.assetPrefix;
  for(const file of ['recovery.js','session.js','scope.js','game/rollback-storage.js'])check(sha(await readFile(path.join(built.output,(prefix+'/'+file).slice(1))))===sha(await readFile(path.join(root,'dist',file))),'Hashed recovery asset retains the exact source module: '+file);
  for(const url of ['/','/index.html','/recovery.html']){
   const response=await recoveryWorker.fetch(new Request('https://synthetic.invalid'+url)),html=await response.text();
   check(response.status===200&&html.includes(prefix+'/entry.js')&&html.includes('Hãy đóng tất cả các thẻ game')&&!html.includes('Về game')&&!/src=["'][^"']*(?:app|start)\.js/.test(html),'Recovery entry '+url+' serves only the reader and visible close-tabs instructions.');
  }
  for(const url of ['/app.js','/start.js','/game/engine.js'])check((await recoveryWorker.fetch(new Request('https://synthetic.invalid'+url))).status===404,'Recovery artifact excludes gameplay entry '+url);
  const workerSource=await readFile(path.join(built.output,'sw.js'),'utf8');
  check(!/\b(?:skipWaiting|clients\.claim|caches\.delete|indexedDB|localStorage|sessionStorage)\s*\(/.test(workerSource)&&workerSource.includes("cache:'no-store'"),'Recovery worker is network-only and contains no takeover, cache deletion or data mutation call.');
  server=http.createServer(async(req,res)=>{
   try{
    const url=new URL(req.url,'http://127.0.0.1'),key=url.pathname;let response;
    // Test-provider behavior only. This route is never part of recovery-dist.
    if(key==='/access-check.json')response=access?Response.json(access,{headers:{'Cache-Control':'no-store'}}):new Response('{}',{status:401,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
    else if(key==='/__qa_blank')response=new Response('<!doctype html><title>Synthetic recovery setup</title>',{headers:{'Content-Type':'text/html','Cache-Control':'no-store'}});
    else if(phase==='recovery')response=await recoveryWorker.fetch(new Request('http://127.0.0.1'+req.url,{method:req.method}));
    else{
     const filename=key==='/'?'index.html':decodeURIComponent(key.slice(1)),file=path.resolve(root,'dist',filename);
     if(!file.startsWith(path.join(root,'dist')+path.sep)||filename.startsWith('server/')||filename.includes('..'))response=new Response('Not found',{status:404});
     else try{response=new Response(await readFile(file),{headers:{'Content-Type':MIME[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}})}catch{response=new Response('Not found',{status:404})}
    }
    requests.push({phase,path:key,status:response.status});res.writeHead(response.status,{...Object.fromEntries(response.headers),'X-QA-Phase':phase});res.end(req.method==='HEAD'?undefined:Buffer.from(await response.arrayBuffer()));
   }catch(error){res.writeHead(500);res.end('Synthetic QA server error: '+error.message)}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;evidence.origin=base;
  stage('gameplay-fixture-and-cached-worker');
  const context=await browser.newContext({serviceWorkers:'allow',acceptDownloads:true,viewport:{width:390,height:844}});contexts.push(context);
  const game=await context.newPage();watch(game);await game.goto(base+'/');await game.waitForFunction(()=>document.documentElement.dataset.gate==='open');
  const fixture=await game.evaluate(async()=>{
   const s=await import('./game/storage.js'),{createCharacter,stats}=await import('./game/engine.js'),{performSectAction}=await import('./game/sect/index.js'),{grantBook}=await import('./game/dao-play.js');
   const now=Date.now();let request=0;
   const make=(name,seed)=>{const c=createCharacter({name,avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed},now);c.stage=13;c.realmLevel=1;c.training=false;c.stones='100000';c.inventory.ore04_thiet=100;c.inventory.herb04_tu_linh=100;c.inventory.ore04_dong=100;c.inventory.mat01=100;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.futurePayload={opaque:['keep',{'large':'9'.repeat(500)}]};grantBook(c,'sword3');return c};
   const act=(c,command,args={})=>performSectAction(c,command,args,{now,expectedRevision:c.sect?.revision||0,requestId:'recovery-fixture-'+(++request)});
   const npc=make('Recovery NPC','recovery-npc-synthetic');act(npc,'join',{sectId:'thanhvan'});act(npc,'acceptTask',{taskId:'cultivate'});npc.sect.futurePayload={unknown:true};await s.addSlot(npc);
   const founder=make('Recovery Founder','recovery-founder-synthetic');act(founder,'found',{name:'Sơn Môn QA'});act(founder,'upgradeBuilding',{buildingId:'hall'});act(founder,'recruit',{roleId:'herb'});act(founder,'assign',{discipleId:founder.sect.founded.disciples[0].id,assignmentId:'herbs'});founder.sect.futurePayload={unknown:true};await s.addSlot(founder);
   await s.editSlot(npc.id,()=>({result:'durable NPC receipt',exact:'90071992547409931234567890'}),{operationId:'recovery-npc-receipt'});
   const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('tu-tien-phi-thang');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
   await new Promise((resolve,reject)=>{const tx=db.transaction(['characters','preserved','receipts'],'readwrite');
    const corrupt={id:'recovery-corrupt',current:{id:'recovery-corrupt',name:'Corrupt raw QA',saveVersion:8,gameVersion:'corrupt-qa',stones:'not-a-number',sect:{version:1,opaque:'must not repair'}},backup:{...structuredClone(npc),id:'recovery-corrupt'},envelopeUnknown:{keep:'corrupt-envelope'}};
    const future={id:'recovery-future',current:{id:'recovery-future',name:'<img src=x onerror=alert(1)>',saveVersion:999,gameVersion:'future-qa',stones:'9'.repeat(500),sect:{version:999,opaque:['future']},dao:{library:{futureBook:{copies:4}}}},backup:{raw:'future backup'},envelopeUnknown:{keep:'future-envelope'}};
    tx.objectStore('characters').put(corrupt);tx.objectStore('characters').put(future);
    for(const c of [npc,founder,corrupt,future]){tx.objectStore('preserved').put({id:'recovery-preserved-'+c.id,slot:c.id,at:now,reason:'synthetic-original',record:{allFields:{marker:c.id,amount:'9'.repeat(500)}}});tx.objectStore('receipts').put({id:[c.id,'opaque-receipt'],slot:c.id,operationId:'opaque-receipt',value:{marker:c.id,unknown:['keep']}})}
    tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
   });db.close();s.setPref('active',founder.id);s.setPref('guide:'+founder.id,'done');return {npcId:npc.id,founderId:founder.id};
  });
  await game.reload();await game.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Recovery Founder'&&document.documentElement.dataset.readonly!=='true');
  await waitForAsync(game,async()=>!!(await navigator.serviceWorker.getRegistration())?.active,null,{timeout:15000});await game.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const gameCaches=await game.evaluate(()=>caches.keys());check(gameCaches.some(key=>key.startsWith('tu-tien-shell-')),'The rehearsal starts with the real gameplay Service Worker installed and its cache populated.');
  await game.close();await new Promise(resolve=>setTimeout(resolve,150));
  let page=await auditedPage(context);await page.goto(base+'/__qa_blank');const before=await page.evaluate(browserSnapshot);
  const primary=before.databases.find(db=>db.name==='tu-tien-phi-thang');check(primary?.version===3&&primary.stores.characters.length===4,'Synthetic database contains DB3 save8 NPC/founder sect states plus future and corrupt raw slots.');
  const leaseExpiry=Math.max(Date.now(),...primary.stores.leases.map(x=>x.expiresAt||0));
  stage('recovery-under-cached-gameplay-worker');phase='recovery';await page.goto(base+'/');await ready(page);
  check(await page.locator('#recovery-emergency').isVisible()&&(await page.locator('#recovery-emergency').innerText()).includes('đóng tất cả các thẻ game'),'Emergency recovery visibly asks the player to close all other game/PWA tabs.');
  check(await page.locator('#recovery-slots img').count()===0&&await page.getByRole('heading',{name:'<img src=x onerror=alert(1)>',exact:true}).count()===1,'Unknown raw names remain literal text and cannot execute imported markup.');
  for(const row of primary.stores.characters){
   const exported=await downloadSlot(page,row.current?.name||row.backup?.name),preserved=primary.stores.preserved.filter(x=>x.slot===row.id),receipts=primary.stores.receipts.filter(x=>x.slot===row.id);
   assert.deepEqual(withoutExportFields(exported),row);assert.deepEqual(exported.preserved,preserved);assert.deepEqual(exported.receipts,receipts);
   check(exported.exportMeta.mode==='readonly-recovery'&&exported.exportMeta.databaseVersion===3,'Downloaded exact envelope, books, unknown fields, originals and receipts for '+row.id+'.');
  }
  assert.deepEqual(await page.evaluate(browserSnapshot),before);check(true,'Recovery listing and actual downloads leave every database store, lease and local preference unchanged.');await audit(page,'All recovery transactions are readonly, unversioned, with zero attempted data or preference writes.');
  await waitForAsync(page,async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:10000});
  check(await recoveryWorkerStatus(page)===null,'The new recovery worker waits while the old gameplay worker still controls an open page.');
  stage('recovery-normal-worker-activation');await page.close();await new Promise(resolve=>setTimeout(resolve,150));page=await auditedPage(context);await page.goto(base+'/recovery.html');await ready(page);
  let worker=await recoveryWorkerStatus(page);
  if(!worker){await page.close();await new Promise(resolve=>setTimeout(resolve,200));page=await auditedPage(context);await page.goto(base+'/recovery.html');await ready(page);worker=await recoveryWorkerStatus(page)}
  check(worker?.mode==='readonly-recovery'&&worker.build===manifest.buildId,'Closing all prior clients allows the recovery worker to activate normally without forced takeover.');
  const recoveryCaches=await page.evaluate(()=>caches.keys());check(gameCaches.every(key=>recoveryCaches.includes(key)),'The recovery worker preserves pre-existing gameplay caches instead of deleting them.');
  await page.reload();await ready(page);assert.deepEqual(await page.evaluate(browserSnapshot),before);await audit(page,'Reloaded recovery remains readonly and preserves the complete raw database.');
  const readsBefore=await page.evaluate(()=>window.__recoveryAudit.opens.length);access=null;await page.getByRole('button',{name:'Đọc lại danh sách'}).click();await page.waitForFunction(()=>document.documentElement.dataset.gate==='signin');
  check(await page.locator('#recovery-slots').textContent()===''&&!await page.locator('#recovery-main').isVisible()&&await page.evaluate(()=>window.__recoveryAudit.opens.length)===readsBefore,'A denied live access check hides slot data and performs no additional database read.');
  access={site:'tu-tien-phi-thang',scope:'f'.repeat(64),legacy:false};await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('#recovery-status')?.textContent.includes('Chưa có nhân vật'));
  assert.deepEqual(await page.evaluate(browserSnapshot),before);check(true,'A different temporary account sees no slots and creates no database or preferences.');
  access={site:'tu-tien-phi-thang',scope:'f'.repeat(64),legacy:true};await page.reload();await page.waitForFunction(()=>document.querySelector('#recovery-status')?.textContent.includes('tài khoản đã xác minh khác'));
  check(await page.locator('#recovery-slots button').count()===0,'A mismatched legacy account owner cannot list or export the claimed legacy database.');
  access=QA_ACCESS;await page.reload();await ready(page);assert.deepEqual(await page.evaluate(browserSnapshot),before);await audit(page,'Access denial and account-isolation checks do not attempt mutations.');

  // A separate context exercises a future database schema without sacrificing
  // the DB3 fixture needed for the forward-compatible gameplay return below.
  stage('future-schema-and-account-isolation');const futureContext=await browser.newContext({serviceWorkers:'allow',acceptDownloads:true});contexts.push(futureContext);const setup=await futureContext.newPage();await setup.goto(base+'/__qa_blank');
  const futureRow=await setup.evaluate(async()=>{
   const row={id:'schema7-raw',current:{id:'schema7-raw',name:'Future schema raw',saveVersion:1000,sect:{version:1000,unknown:{keep:true}},stones:'8'.repeat(500)},backup:{unparsed:true},unknownEnvelope:['retain']};
   await new Promise((resolve,reject)=>{const request=indexedDB.open('tu-tien-phi-thang',7);request.onupgradeneeded=()=>{for(const name of ['characters','preserved','receipts','leases'])request.result.createObjectStore(name,{keyPath:'id'})};request.onsuccess=()=>{const db=request.result,tx=db.transaction(['characters','preserved','receipts'],'readwrite');tx.objectStore('characters').put(row);tx.objectStore('preserved').put({id:'account-owner',scope:'0'.repeat(64)});tx.objectStore('preserved').put({id:'schema7-original',slot:row.id,record:{opaque:'original'}});tx.objectStore('receipts').put({id:[row.id,'schema7-receipt'],slot:row.id,value:{opaque:'receipt'}});tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)};request.onerror=()=>reject(request.error)});return row;
  });const futureBefore=await setup.evaluate(browserSnapshot);await setup.close();
  const futurePage=await auditedPage(futureContext);await futurePage.goto(base+'/index.html');await ready(futurePage);const futureExport=await downloadSlot(futurePage,futureRow.current.name);
  assert.deepEqual(withoutExportFields(futureExport),futureRow);assert.deepEqual(await futurePage.evaluate(browserSnapshot),futureBefore);
  check(futureExport.exportMeta.databaseVersion===7&&futureExport.preserved.length===1&&futureExport.receipts.length===1,'The dedicated artifact exports unknown save/sect versions from schema7 without indexes, migration or fallback.');await audit(futurePage,'Future-schema reads request no database version and perform zero writes.');await futureContext.close();contexts.pop();
  const recoveryRequests=requests.filter(x=>x.phase==='recovery');
  check(!recoveryRequests.some(x=>/\/(?:app|start)\.js$|\/game\/(?!rollback-storage\.js)/.test(x.path))&&recoveryRequests.some(x=>x.path===prefix+'/recovery.js'),'With the old gameplay cache present, recovery loads only hash-scoped reader dependencies and never requests gameplay modules.');
  evidence.recoveryRequestPaths=[...new Set(recoveryRequests.map(x=>x.path))].sort();
  assert.deepEqual(await page.evaluate(browserSnapshot),before);await audit(page,'Complete recovery transition preserves every raw field before returning to gameplay.');

  // Let the old writer lease expire naturally. Recovery must not acquire or
  // retire it, and this rehearsal must not force a gameplay takeover either.
  await page.close();const remaining=Math.max(0,leaseExpiry-Date.now()+80);if(remaining)await new Promise(resolve=>setTimeout(resolve,remaining));
  stage('compatible-forward-game');phase='forward-fix';const forward=await context.newPage();watch(forward);await forward.goto(base+'/#sect');
  await forward.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('.profile strong')?.textContent==='Recovery Founder'&&document.documentElement.dataset.readonly!=='true',null,{timeout:20000});
  await forward.locator('.sect-page').waitFor();
  const progress=()=>forward.evaluate(async id=>{const s=await import('./game/storage.js'),row=await s.rawSlot(id),c=row.current;return {sect:c.sect,library:c.dao.library,unknown:c.futurePayload,stones:c.stones,saveVersion:c.saveVersion,preserved:await s.preservedSlots(id)}},fixture.founderId);
  const expected=primary.stores.characters.find(x=>x.id===fixture.founderId).current,restored=await progress();
  assert.deepEqual(restored.sect,expected.sect);assert.deepEqual(restored.library,expected.dao.library);assert.deepEqual(restored.unknown,expected.futurePayload);assert.equal(restored.stones,expected.stones);assert.equal(restored.saveVersion,8);
  check(true,'The compatible forward game resumes the founder, pending assignment, books, unknown data and wealth through normal writer acquisition.');
  await forward.reload();await forward.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Recovery Founder'&&document.documentElement.dataset.readonly!=='true');await forward.locator('.sect-page').waitFor();const reloaded=await progress();
  assert.deepEqual(reloaded.sect,expected.sect);assert.deepEqual(reloaded.library,expected.dao.library);assert.deepEqual(reloaded.unknown,expected.futurePayload);
  const finalSnapshot=await forward.evaluate(browserSnapshot),finalDb=finalSnapshot.databases.find(x=>x.name==='tu-tien-phi-thang');
  assert.deepEqual(finalDb.stores.receipts,primary.stores.receipts);assert.deepEqual(finalDb.stores.preserved,primary.stores.preserved);
  for(const row of primary.stores.characters.filter(x=>x.id!==fixture.founderId))assert.deepEqual(finalDb.stores.characters.find(x=>x.id===row.id),row);
  check(true,'Forward reload retains original receipts/preserved records and leaves NPC, future and corrupt raw slots untouched.');
  check(errors.length===0,'The complete same-origin rehearsal has no unhandled JavaScript errors or injected-name dialogs.');
  check(await gameDigest()===evidence.gameSourceSha256,'Gameplay source remained unchanged throughout recovery build and rehearsal.');
  evidence.status='PASS';evidence.phases=['game-with-cached-worker','readonly-recovery-under-old-worker','readonly-recovery-after-closing-clients','compatible-forward-game','forward-reload'];evidence.forwardGameplayVerified=true;return evidence;
 }catch(error){evidence.status='FAIL';evidence.error=String(error.stack||error);evidence.requestTail=requests.slice(-25);throw error}
 finally{
  for(const context of contexts.reverse())await context.close().catch(()=>{});
  if(server)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  await mkdir(path.join(root,'qa/results'),{recursive:true});await writeFile(path.join(root,'qa/results/v050-recovery-browser.json'),JSON.stringify(evidence,null,2));
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 let browser;
 try{
  let chromium;try{({chromium}=await import('playwright-core'))}catch{({chromium}=await import(pathToFileURL(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright-core/index.mjs')).href))}
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
  const result=await runV050RecoveryBrowser(browser);console.log('V0.5 recovery same-origin QA PASS',result.checks.length,'checks',result.recovery.manifestSha256);
 }catch(error){console.error(error);process.exitCode=1}
 finally{await browser?.close()}
}
