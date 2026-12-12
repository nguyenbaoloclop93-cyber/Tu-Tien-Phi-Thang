import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const modulePath=process.env.TTPT_PLAYWRIGHT_MODULE;
const {chromium}=await import(modulePath?pathToFileURL(resolve(modulePath)).href:'playwright');
const url=new URL(process.argv[2]||'http://127.0.0.1:3621/');
assert.ok(['localhost','127.0.0.1','[::1]'].includes(url.hostname));
url.searchParams.set('save','expansion');
const browser=await chromium.launch({executablePath:process.env.TTPT_CHROMIUM,args:['--no-sandbox']});
try{
 const reports=[];
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url.href);await page.locator('main .hero').waitFor();
  const prepared=await page.evaluate(async()=>{
   const {createCharacter}=await import('/game/engine.js'),store=await import('/game/storage.js');
   const {BAG_TIERS,bagOccupancy,bagQuote,enrollBag,expandBag}=await import('/game/bag-space.js');
   const {BALANCE}=await import('/game/adventure.js'),{availableGear,makeGear}=await import('/game/equipment.js');
   const c=createCharacter({name:'Túi 2000 QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'qa-bag-2000'},Date.now());
   c.stones='999999999';enrollBag(c,BALANCE.gearLimit);
   for(let tier=2;tier<BAG_TIERS.length;tier++){const quote=bagQuote(c,'tier');expandBag(c,'tier',quote.key);}
   while(availableGear(c)>0)makeGear(c,'kiemTruc',0,'Kiểm thử',c.lastAt);
   await store.addSlot(c);store.setPref('active',c.id);
   return {id:c.id,used:bagOccupancy(c)};
  });
  assert.equal(prepared.used,2000);
  await page.goto(url+'#bag');await page.reload();
  const filter=page.getByRole('searchbox');await filter.waitFor();
  const dismiss=page.locator('dialog[open] [data-act=close]').first();if(await dismiss.isVisible())await dismiss.click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  await filter.fill('không-có-vật-phẩm-này');
  await page.locator('[data-pick]').first().waitFor({state:'detached'});
  assert.equal(await page.locator('[data-pick]').count(),0);
  await filter.fill('truc');
  await page.locator('[data-pick]').first().waitFor();
  const measures=await page.evaluate(async id=>{
   const {rawSlot}=await import('/game/storage.js'),{bagView}=await import('/ui/bag-view.js');
   const c=(await rawSlot(id)).current,root=document.createElement('div');root.style.cssText='position:fixed;opacity:0;inset:0;pointer-events:none';document.body.append(root);
   function measure(character){
    const samples=[];
    for(let i=0;i<25;i++){
     const now=performance.now();root.innerHTML=bagView(character,{selected:new Set(),search:i%2?'truc':'',bagPage:i%2+1});void root.offsetHeight;
     if(i>=5)samples.push(performance.now()-now);
    }
    return samples.sort((a,b)=>a-b)[18];
   }
   const small={...c,journey:{...c.journey,gear:c.journey.gear.slice(0,150)}};const p150=measure(small),p2000=measure(c);root.remove();
   const sw=await navigator.serviceWorker.ready;
   return {p150,p2000,gear:c.journey.gear.length,workerState:sw.active?.state};
  },prepared.id);
  assert.equal(measures.workerState,'activated');
  assert.deepEqual(errors,[]);
  reports.push({width,...measures});
  await context.close();
 }
 console.log(JSON.stringify(reports));
}finally{await browser.close()}
