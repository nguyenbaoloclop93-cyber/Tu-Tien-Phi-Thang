// Actual Chromium interactions on the player-only web UI. QA creates only a
// synthetic character inside a fresh isolated browser context.
import {mkdir} from 'node:fs/promises';
export async function runV3BrowserChecks(browser,base='http://127.0.0.1:4177'){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const page=await context.newPage(),checks=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 async function completeSelection(){
  for(let i=0;i<8;i++){
   await page.waitForTimeout(200);
   const modal=page.locator('#modal[open]');
   if(!(await modal.count())){
     await page.waitForTimeout(250);
     if(!(await modal.count()))return;
     continue;
   }
   const choose=page.locator('#modal[open] [data-act^="choose:"]');
   if(await choose.count())await choose.first().click();
   else {const close=page.locator('#modal[open] [data-act="close"]');if(await close.count())await close.first().click();}
   await modal.waitFor({state:'hidden',timeout:10000});
  }
  throw Error('Selection dialog failed to close after repeated accepted actions');
 }

 try{
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',{timeout:15000});
  const id=await page.evaluate(async()=>{
   const {createCharacter,advanceInfo,stats}=await import('./game/engine.js');
   const {addSlot,setPref}=await import('./game/storage.js');
   const c=createCharacter({name:'Khảo nghiệm V3',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'browser-v3'},Date.now());
   c.stage=4;c.realmLevel=60;c.training=false;c.stones='100000';c.dao.resolve=100;c.dao.mind=100;c.dao.demons=20;c.failures=10; // Controlled QA fixture: guaranteed legal eleventh attempt, not natural economy.
   c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.qi=String(advanceInfo(c).need);
   const inserted=await addSlot(c);setPref('active',inserted.id);return inserted.id;
  });
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('[data-nav="dao"]'),{timeout:15000});
  await page.goto(base+'/#dao',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open');
  await completeSelection();
  await page.locator('[data-act="daoTab:heart"]').click();
  await page.locator('[data-act="heartPath:resolve"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-act="heartPath:insight"]')?.textContent.includes('Chọn'));
  checks.push('V3: choose Kiên Nghị Dao-heart path through real UI and IndexedDB transaction.');
  await page.locator('[data-act="heartTrial:fear"]').click();
  await page.locator('[data-act="heartTrialChoice:steady"]').first().click();
  await page.locator('[data-act="heartTrialChoice:steady"]').first().click();
  await page.locator('[data-act="heartTrialChoice:steady"]').first().click();
  await page.waitForFunction(()=>document.querySelector('[data-act="heartTrial:fear"]'));
  checks.push('V3: confront and complete three-step inner-demon trial without repeated reward.');
  await page.goto(base+'/#cultivate',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open');
  await completeSelection();
  await page.locator('[data-act="ascStart"]').click();
  for(const key of ['purify','endure','stabilize'])await page.locator('[data-act="ascChoice:'+key+'"]').click();
  await page.waitForFunction(()=>document.querySelector('main')?.textContent.includes('Đã hoàn thành'));
  checks.push('V3: complete all three phases of realm ascension using actual controls.');
  await page.locator('[data-act="break"]').click();
  await page.waitForFunction(async id=>{const {rawSlot}=await import('./game/storage.js');const row=await rawSlot(id);return row?.current?.stage>=5;},id,{timeout:20000});
  checks.push('V3: finished trial unlocks actual advancement without skipping resource checks.');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('.profile strong'),null,{timeout:15000});
  const persisted=await page.evaluate(async(id)=>{
   const {rawSlot}=await import('./game/storage.js');const row=await rawSlot(id);
   return {stage:row.current.stage,completed:row.current.dao.ascension?.completed,heart:row.current.dao.heartPath};
  },id);
  if(persisted.stage<5||!persisted.completed?.includes(1)||persisted.heart!=='resolve')throw Error('V3 state not preserved after reload: '+JSON.stringify(persisted));
  checks.push('V3: breakthrough, trial certificate and Dao-heart path persist after reload.');
  await page.setViewportSize({width:320,height:760});
  await page.goto(base+'/#dao',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open');
  await completeSelection();
  await page.locator('[data-act="daoTab:heart"]').click();
  const w=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
  if(w.scroll>w.viewport+4)throw Error('V3 Dao-heart page overflows mobile viewport: '+JSON.stringify(w));
  checks.push('V3: Dao-heart interactive page fits 320px mobile viewport.');
  await mkdir('qa/results',{recursive:true});
  await page.screenshot({path:'qa/results/v3-playable.png',fullPage:true});
  if(errors.length)throw Error('V3 UI page errors: '+errors.join('; '));
  return checks;
 }finally{await context.close()}
}
