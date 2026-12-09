// Real Chromium Gate H with synthetic official-STABLE-derived saves.
// No credentials, real player saves, published host, or physical-device claims.
import {readFile,writeFile,mkdir} from 'node:fs/promises';

export async function runGateHBrowser(browser,base='http://127.0.0.1:4177',previewControl=null){
 const raw=JSON.parse(await readFile(new URL('../tests/fixtures/v0.4.0-from-stable-build.json',import.meta.url),'utf8'));
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'allow'});
 const page=await context.newPage(),jsErrors=[],checks=[];
 const metrics={environment:'Real headless Chromium on Linux with emulated mobile viewport; NOT physical Android',
   stableSourceZipSha256:'fc6b51cd2fd76083ffdba1941a1c096d70936515962d2a9a05a0bc2778748fd0',
   navigation:[],tabs:[],offlinePolicy:'network required for fresh launch'};
 page.on('pageerror',e=>jsErrors.push(e.message));
 const ready=()=>page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('#main'),null,{timeout:20000});
 async function closeModal(){
  for(let i=0;i<5;i++){
   const modal=page.locator('#modal[open]');if(!await modal.count())return;
   const close=modal.locator('[data-act="close"],[data-act="guideClose"],[data-act="guideFinish"]');
   if(await close.count())await close.first().click();
   else throw Error('Unexpected blocking modal: '+(await modal.innerText()).slice(0,120));
   await modal.waitFor({state:'hidden',timeout:12000});
  }
 }
 try{
  const start=Date.now();await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:30000});await ready();
  metrics.navigation.push({action:'first load',wallMs:Date.now()-start});
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:20000});
  const cache=await page.evaluate(async()=>{
   const keys=await caches.keys(),latest=keys.find(k=>k.startsWith('tu-tien-shell-'));
   const items=latest?await(await caches.open(latest)).keys():[];
   return {latest,urls:items.map(r=>new URL(r.url).pathname)};
  });
  for(const module of ['heart-trials.js','ascension-trials.js','qi-ledger.js'])
   if(!cache.latest||!cache.urls.some(s=>s.endsWith('/game/'+module)))throw Error('PWA cache lacks '+module);
  checks.push('Gate H: service worker caches ascension, Dao-heart and EXP001 Qi modules.');

  const before={...raw[7],name:'Gate H Migration QA',qi:'987654321012345678901234567890',carry:999,training:false,lastAt:Date.now()};
  const migrated=await page.evaluate(async original=>{
   const {readSave,importCopy,addSlot,rawSlot,setPref,listSlots,editSlot,preservedSlots}=await import('./game/storage.js');
   const {SAVE_VERSION}=await import('./game/data.js');
   const {accountStore}=await import('./scope.js');
   const c=importCopy(original);await addSlot(c);setPref('active',c.id);setPref('guide:'+c.id,'done');
   const entry=await rawSlot(c.id),twice=readSave(readSave(c));
   if(JSON.stringify(twice)!==JSON.stringify(c))throw Error('Migration replay changed saved character');
   const copy=importCopy(c);await addSlot(copy);
   if(copy.id===c.id||copy.carry!==c.carry||copy.qi!==c.qi)throw Error('Reimport changed Qi or reused slot id');
   const count=(await listSlots()).length;
   let refused=false;try{await addSlot({...c,id:crypto.randomUUID(),saveVersion:SAVE_VERSION+1})}catch{refused=true}
   if(!refused||(await listSlots()).length!==count)throw Error('Future-schema addSlot modified IndexedDB');

   // Exercise storage-level migration from a real raw legacy row, not just addSlot(readSave()).
   const legacy={...structuredClone(original),id:crypto.randomUUID()};
   const row={id:legacy.id,current:legacy,backup:{...structuredClone(legacy),qi:'123456789'}};
   await new Promise((resolve,reject)=>{
    const open=indexedDB.open(accountStore(),2);open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{const db=open.result,tx=db.transaction('characters','readwrite');tx.objectStore('characters').add(row);
      tx.oncomplete=()=>{db.close();resolve()};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error)}};
   });
   await editSlot(legacy.id,()=>{});
   const kept=await preservedSlots(legacy.id),expected=JSON.stringify(row);
   if(kept.length!==1||JSON.stringify(kept[0].record)!==expected)throw Error('Original current/backup pair not preserved');
   await editSlot(legacy.id,()=>{});
   if((await preservedSlots(legacy.id)).length!==1||(await rawSlot(legacy.id)).current.carry!==original.carry*100)
     throw Error('Repeated storage migration changed carry or repeated preservation');
   return {id:c.id,name:c.name,stage:c.stage,realmLevel:c.realmLevel,stones:c.stones,qi:c.qi,carry:c.carry,
     inventory:c.inventory,saveVersion:c.saveVersion,rowBackupVersion:entry.backup.saveVersion,expectedVersion:SAVE_VERSION};
  },before);
  if(migrated.id===before.id||migrated.stones!==before.stones||migrated.stage!==before.stage||
     migrated.saveVersion!==migrated.expectedVersion||migrated.rowBackupVersion!==migrated.expectedVersion||
     migrated.qi!==before.qi||migrated.carry!==before.carry*100)throw Error('Legacy import changed protected values');
  checks.push('Gate H: import preserves exact large Qi, money, progress and converts legacy carry once.');
  checks.push('Gate H: import creates distinct slots; future-schema insertion is rejected atomically.');
  checks.push('Gate H: editSlot preserves the exact original current/backup pair once before migration.');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  await page.waitForFunction(name=>document.querySelector('.profile strong')?.textContent===name,migrated.name,{timeout:20000});
  await closeModal();
  const existing=await page.evaluate(async id=>{
   const {rawSlot}=await import('./game/storage.js');const r=await rawSlot(id);
   return {id:r.current.id,stage:r.current.stage,stones:r.current.stones,qi:r.current.qi,carry:r.current.carry,backup:r.backup?.id};
  },migrated.id);
  if(existing.id!==migrated.id||existing.stage!==migrated.stage||existing.stones!==migrated.stones||
     existing.backup!==migrated.id||existing.qi!==before.qi||existing.carry!==migrated.carry)
    throw Error('Imported character not preserved across reload');
  checks.push('Gate H: selected migrated character and backup persist across reload.');

  const routes={cultivate:'Tu luyện',dao:'Tu đạo',combat:'Chiến đấu',bag:'Túi đồ',professions:'Bách Nghệ'};
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:844});
   for(const [tab,title] of Object.entries(routes)){
    const t=Date.now();await page.goto(base+'/#'+tab,{waitUntil:'domcontentloaded',timeout:30000});await ready();await closeModal();
    await page.waitForFunction(title=>document.querySelector('main h1')?.textContent===title,title,{timeout:15000});
    const size=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
    if(size.scrollWidth>size.viewport+4)throw Error('Layout overflow '+width+' '+tab+': '+JSON.stringify(size));
    metrics.tabs.push({width,tab,title,wallMs:Date.now()-t});
   }
  }
  checks.push('Gate H: selected legacy character renders five real routes at 320/390/768/1366px without overflow.');
  const closedState=()=>page.evaluate(()=>{
   const app=document.querySelector('#app');
   return {gate:document.documentElement.dataset.gate??null,message:document.getElementById('gate-message')?.textContent??document.body.textContent,
    mainVisible:!!app&&getComputedStyle(app).display!=='none'};
  });
  const isClosed=s=>s.gate!=='open'&&!s.mainVisible&&/kết nối mạng|đăng nhập/i.test(s.message);
  // Chromium network emulation is context-scoped: the Service Worker's fetch
  // can still obtain the shell from localhost. The client access probe must
  // nevertheless fail closed, including when that shell has HTTP status 200.
  await context.setOffline(true);
  const offline=await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:15000});
  if(offline?.status()===200)await page.waitForFunction(()=>document.documentElement.dataset.gate==='unavailable',null,{timeout:15000});
  const offlineState=await closedState();
  metrics.offlineResult={mode:'client network emulation',httpStatus:offline?.status(),fromServiceWorker:offline?.fromServiceWorker(),...offlineState};
  if(![200,503].includes(offline?.status())||!isClosed(offlineState)||offline?.status()===200&&offlineState.gate!=='unavailable')
   throw Error('Client offline fresh launch did not fail closed with the documented network requirement');
  checks.push('Gate H: client offline fresh launch blocks authentication and playable UI, including a network-delivered shell.');
  await context.setOffline(false);await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:30000});await ready();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:20000});await closeModal();
  // Establish a real transport outage for the separate 503 contract. Killing
  // only this runner's localhost preview process avoids browser/SW emulation
  // differences; the runner verifies that an independent Node fetch fails.
  if(previewControl?.base!==base||typeof previewControl.stop!=='function'||typeof previewControl.start!=='function')
   throw Error('Gate H requires control of its isolated localhost preview to verify the real Service Worker 503 fallback');
  try{
   metrics.previewOutage=await previewControl.stop();
   const fallback=await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:15000});
   const unavailable=await closedState();
   metrics.serviceWorkerFallback={mode:'preview transport unavailable; client online',httpStatus:fallback?.status(),fromServiceWorker:fallback?.fromServiceWorker(),...unavailable};
   if(fallback?.status()!==503||!fallback.fromServiceWorker()||!isClosed(unavailable))
    throw Error('Real network outage did not return the Service Worker 503 fallback without playable UI');
   checks.push('Gate H: stopping the actual preview transport returns a Service Worker 503, connectivity explanation and no playable UI.');
  }finally{metrics.previewRestart=await previewControl.start();}
  await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:30000});await ready();
  const after=await page.evaluate(async id=>{
   const {rawSlot}=await import('./game/storage.js');const r=await rawSlot(id);
   return {id:r.current.id,stones:r.current.stones,qi:r.current.qi,carry:r.current.carry,stage:r.current.stage};
  },migrated.id);
  if(after.id!==migrated.id||after.stage!==migrated.stage||after.stones!==migrated.stones||after.qi!==before.qi||after.carry!==migrated.carry)
   throw Error('Offline/reconnect altered protected saved values');
  checks.push('Gate H: reconnect preserves the selected legacy character and exact resources.');
  if(jsErrors.length)throw Error('Browser JavaScript errors: '+jsErrors.join('; '));
  metrics.status='PASS';metrics.checks=checks;metrics.jsErrors=jsErrors;
  await mkdir('qa/results',{recursive:true});await writeFile('qa/results/gateh-browser.json',JSON.stringify(metrics,null,2));
  return checks;
 }catch(e){
  metrics.status='FAIL';metrics.reason=String(e.stack||e);metrics.checks=checks;metrics.jsErrors=jsErrors;
  await mkdir('qa/results',{recursive:true});await writeFile('qa/results/gateh-browser.json',JSON.stringify(metrics,null,2));throw e;
 }finally{await context.close()}
}

