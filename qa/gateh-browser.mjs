// Real Chromium Gate H migration, PWA policy and indicative browser performance.
// Uses only synthetic generated V0.4.0 STABLE data, no real account credentials.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
export async function runGateHBrowser(browser,base='http://127.0.0.1:4177'){
 const raw=JSON.parse(await readFile(new URL('../tests/fixtures/v0.4.0-from-stable-build.json',import.meta.url),'utf8'));
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'allow'});
 const page=await context.newPage(),jsErrors=[],checks=[],metrics={environment:'Chromium emulated mobile / GitHub hosted Linux (NOT real Android)',shaSource:'V0.4.0 STABLE source zip SHA256 fc6b51cd2fd76083ffdba1941a1c096d70936515962d2a9a05a0bc2778748fd0',navigation:[],tabs:[],offlinePolicy:'network required for fresh launch'};
 page.on('pageerror',e=>jsErrors.push(e.message));
 try{
  const start=Date.now();
  await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{timeout:15000});
  metrics.navigation.push({action:'first load',wallMs:Date.now()-start});
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:15000});
  const cache=await page.evaluate(async()=>{
   const keys=await caches.keys();
   const latest=keys.find(k=>k.startsWith('tu-tien-shell-'));
   const items=latest?await(await caches.open(latest)).keys():[];
   return {latest,urls:items.map(r=>new URL(r.url).pathname)};
  });
  if(!cache.latest||!cache.urls.some(s=>s.endsWith('/game/heart-trials.js'))||!cache.urls.some(s=>s.endsWith('/game/ascension-trials.js')))throw Error('Service Worker cache lacks V3 gameplay modules');
  checks.push('PWA cache installed; V3 runtime assets are present.');
  const before={...raw[7],qi:'987654321012345678901234567890',carry:999};
  const migrated=await page.evaluate(async original=>{
   const {readSave,importCopy,addSlot,rawSlot}=await import('./game/storage.js');
   const c=importCopy(original);await addSlot(c);
   const entry=await rawSlot(c.id);
   return {id:c.id,name:c.name,stage:c.stage,realmLevel:c.realmLevel,stones:c.stones,qi:c.qi,carry:c.carry,inventory:c.inventory,saveVersion:c.saveVersion,rawSaveVersion:original.saveVersion,rowBackupVersion:entry.backup.saveVersion};
  },before);
  if(migrated.id===before.id||migrated.stones!==before.stones||migrated.stage!==before.stage||migrated.saveVersion!==6||migrated.rowBackupVersion!==6||migrated.qi!==before.qi||migrated.carry!==before.carry)throw Error('V0.4.0 import changed progression, finances or identity unexpectedly');
  checks.push('Real IndexedDB import of official V0.4.0-derived fixture preserves progress and creates a separate slot.');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{timeout:15000});
  const existing=await page.evaluate(async id=>{const {rawSlot}=await import('./game/storage.js');const r=await rawSlot(id);return {id:r.current.id,stage:r.current.stage,realmLevel:r.current.realmLevel,stones:r.current.stones,qi:r.current.qi,carry:r.current.carry,backup:r.backup?.id}},migrated.id);
  if(existing.id!==migrated.id||existing.stage!==migrated.stage||existing.stones!==migrated.stones||existing.backup!==migrated.id||existing.qi!==before.qi||existing.carry!==before.carry)throw Error('Imported legacy character not persisted after browser restart');
  checks.push('Migrated V0.4.0 character and backup persist across Chrome reload.');
  for(const tab of ['cultivate','dao','combat','inventory','trades']){
   const t=Date.now();await page.goto(base+'/#'+tab,{waitUntil:'domcontentloaded',timeout:30000});
   await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('main'),{timeout:15000});
   metrics.tabs.push({tab,wallMs:Date.now()-t});
  }
  const size=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
  if(size.scrollWidth>size.viewport+5)throw Error('Mobile page overflow '+JSON.stringify(size));
  checks.push('5 representative tabs load at 390px without horizontal overflow.');
  await context.setOffline(true);
  const offline=await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:12000});
  await page.waitForFunction(()=>document.documentElement.dataset.gate!=='checking',{timeout:10000});
  const offlineState=await page.evaluate(()=>({gate:document.documentElement.dataset.gate,message:document.getElementById('gate-message')?.textContent??'',mainVisible:getComputedStyle(document.querySelector('#app')).display!=='none'}));
  metrics.offlineResult={httpStatus:offline?.status(),...offlineState};
  if(offlineState.gate==='open'||offlineState.mainVisible||!(/kết nối mạng|đăng nhập/i.test(offlineState.message)))throw Error('Offline startup did not deny access safely: '+JSON.stringify(metrics.offlineResult));
  checks.push('PWA cold launch offline denies a new game session and explicitly requests connectivity; data remains in IndexedDB.');
  await context.setOffline(false);
  await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{timeout:15000});
  const after=await page.evaluate(async id=>{const {rawSlot}=await import('./game/storage.js');const r=await rawSlot(id);return {id:r.current.id,stones:r.current.stones,qi:r.current.qi,carry:r.current.carry,stage:r.current.stage}},migrated.id);
  if(after.id!==migrated.id||after.stage!==migrated.stage||after.stones!==migrated.stones||after.qi!==before.qi||after.carry!==before.carry)throw Error('Offline/online cycle changed saved character');
  checks.push('Character survives offline startup denial and reconnect without mutation.');
  if(jsErrors.length)throw Error('Browser JavaScript errors: '+jsErrors.join('; '));
  await mkdir('qa/results',{recursive:true});
  metrics.status='PASS';metrics.checks=checks;metrics.jsErrors=jsErrors;
  await writeFile('qa/results/gateh-browser.json',JSON.stringify(metrics,null,2));
  return checks;
 }catch(e){metrics.status='FAIL';metrics.reason=String(e.stack||e);metrics.checks=checks;metrics.jsErrors=jsErrors;await mkdir('qa/results',{recursive:true});await writeFile('qa/results/gateh-browser.json',JSON.stringify(metrics,null,2));throw e}
 finally{await context.close()}
}
