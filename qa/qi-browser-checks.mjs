// End-to-end Chromium confidence check for cumulative Qi and IndexedDB.
// Run only on private localhost QA preview with synthetic identity.
import {mkdir,writeFile} from 'node:fs/promises';
export async function runQiBrowserChecks(browser,base='http://127.0.0.1:4177') {
 const checks=[];
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 const page=await context.newPage(),jsErrors=[];
 page.on('pageerror',e=>jsErrors.push(e.message));
 try {
  await page.goto(base+'/',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{timeout:20000});
  const result=await page.evaluate(async()=>{
   const {createCharacter,advanceInfo,breakthrough}=await import('./game/engine.js');
   const {addSlot,rawSlot}=await import('./game/storage.js');
   const {content,preparePage}=await import('./ui/views.js');
   const {stageForLevel}=await import('./game/realm-level.js');
   const {readSave}=await import('./game/storage.js');
   const c=createCharacter({name:'Đạo hữu cộng dồn',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'exp001-browser',difficulty:'normal'},1733000000000);
   c.realmLevel=11;c.stage=stageForLevel(1,c.realmLevel);c.dao.resolve=20;c.stones='99999';c.breakPlan={qiReserve:123};
   readSave(c); // The initial fixture must itself be a legal persisted character.
   const before=advanceInfo(c).need;
   c.qi=String(before+987654n);
   await preparePage('cultivate',c);
   const html=content('cultivate',c,{offline:'',install:false});
   const ok=breakthrough(c,c.lastAt);
   await addSlot(c);
   const row=await rawSlot(c.id);
   return {id:c.id,ok,qi:c.qi,need:String(before),persisted:row.current.qi,hasReserve:html.includes('Tu vi giữ lại khi tự đột phá'),hasSurplus:html.includes('Tu vi còn sau thành công'),hasLevel:html.includes('Số cấp đủ tu vi'),width:document.documentElement.scrollWidth,viewport:innerWidth};
  });
  if(!result.ok||result.qi!=='987654'||result.persisted!==result.qi)throw Error('Qi debit or IndexedDB commit mismatch '+JSON.stringify(result));
  if(!result.hasReserve||!result.hasSurplus||!result.hasLevel)throw Error('Qi UX missing '+JSON.stringify(result));
  checks.push('UI explains total Qi, remaining after success, predicted levels and automatic reserve.');
  checks.push('Real IndexedDB stores exact surplus after breakthrough (current schema validated).');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{timeout:20000});
  const restored=await page.evaluate(async id=>{const {rawSlot,readSave}=await import('./game/storage.js');const row=await rawSlot(id);return readSave(row.current).qi},result.id);
  if(restored!=='987654')throw Error('Qi surplus lost on browser reload');
  checks.push('Qi surplus persists after full page reload.');
  // The cache assertion must run after the real worker finishes installing and
  // controls this new context; a fast JSON round trip can finish first.
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000});
  const cache=await page.evaluate(async()=>{const {VERSION}=await import('./game/data.js');const keys=await caches.keys();let urls=[];for(const k of keys)if(k.startsWith('tu-tien-shell-'+VERSION))urls=Array.from(await (await caches.open(k)).keys(),u=>new URL(u.url).pathname);return urls;});
  if(!cache.some(x=>x.endsWith('/game/qi-ledger.js')))throw Error('PWA did not cache Qi ledger');
  checks.push('PWA service worker cached the newly required Qi ledger.');
  if(jsErrors.length)throw Error('Browser JS errors: '+jsErrors.join('; '));
  await mkdir('qa/results',{recursive:true});
  await writeFile('qa/results/qi-browser.json',JSON.stringify({status:'PASS',checks,jsErrors},null,2));
  return checks;
 }catch(e){await mkdir('qa/results',{recursive:true});await writeFile('qa/results/qi-browser.json',JSON.stringify({status:'FAIL',error:String(e.stack||e),checks,jsErrors},null,2));throw e}
 finally{await context.close()}
}
