// Actual Chromium interactions on the player-only web UI. QA creates only a
// synthetic character inside a fresh isolated browser context.
import {mkdir,writeFile} from 'node:fs/promises';
import {waitForPageState} from './wait-for-page-state.mjs';
export async function runV3BrowserChecks(browser,base='http://127.0.0.1:4177'){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const page=await context.newPage(),checks=[],errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 async function selectedWriter(id){
  const navigation=await page.evaluate(()=>({id:performance.timeOrigin,path:location.origin+location.pathname}));
  return waitForPageState(page,async({id,navigation})=>{
   if(performance.timeOrigin!==navigation.id||location.origin+location.pathname!==navigation.path)throw Error('V3 document changed while checking selected writer');
   if(document.documentElement.dataset.gate!=='open'||document.documentElement.dataset.readonly!=='false'||document.querySelector('.profile strong')?.textContent!=='Khảo nghiệm V3')return false;
   const {accountId}=await import('./scope.js'),scope=accountId();
   if(!scope)return false;
   if(scope!=='0'.repeat(64))throw Error('V3 fixture opened an unexpected account scope');
   const s=await import('./game/storage.js'),selected=s.pref('active');
   if(!selected||id&&selected!==id)return false;
   const writer=await s.writerStatus(selected);
   if(!writer.active||!writer.mine)return false;
   const row=await s.rawSlot(selected);
   if(!row||row.current.id!==selected)return false;
   if(performance.timeOrigin!==navigation.id||location.origin+location.pathname!==navigation.path)throw Error('V3 document changed while reading selected character');
   return {id:selected,navigationId:navigation.id,scope,writer,character:{stage:row.current.stage,completed:row.current.dao.ascension?.completed,heart:row.current.dao.heartPath}};
  },{id,navigation},{timeout:15000,label:'V3 selected profile, account scope and owned writer'});
 }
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
  await page.waitForFunction(()=>document.documentElement.dataset.gate==='open',null,{timeout:15000});
  // Establish the application writer through its real creation flow before
  // preparing the synthetic realm fixture. Inserting a slot while init() was
  // still listing slots could let the old page acquire it just before reload,
  // leaving a live lease without a completed selection/reload handoff.
  await page.locator('[data-act="create"]').first().click();
  await page.locator('#createform [name="name"]').fill('Khảo nghiệm V3');
  await page.locator('#createform [type="submit"]').click();
  await page.locator('#createform [name="seed"]').fill('browser-v3');
  await page.locator('#createform [type="submit"]').click();
  await selectedWriter();
  await page.locator('#modal[open] [data-act="guideClose"]').click();
  await page.locator('#modal[open]').waitFor({state:'hidden'});
  const id=await page.evaluate(async()=>{
   const {advanceInfo,stats}=await import('./game/engine.js');
   const {editSlot,pref,writerStatus}=await import('./game/storage.js');
   const id=pref('active'),writer=await writerStatus(id);
   if(!writer.active||!writer.mine)throw Error('V3 fixture must use its selected application writer');
   await editSlot(id,c=>{
    c.stage=4;c.realmLevel=60;c.training=false;c.stones='100000';c.dao.resolve=100;c.dao.mind=100;c.dao.demons=20;c.failures=10; // Controlled QA fixture: guaranteed legal eleventh attempt, not natural economy.
    c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.qi=String(advanceInfo(c).need);
   });
   return id;
  });
  await page.reload({waitUntil:'domcontentloaded'});
  await selectedWriter(id);
  await page.goto(base+'/#dao',{waitUntil:'domcontentloaded'});
  await selectedWriter(id);
  await completeSelection();
  await page.locator('[data-act="daoTab:heart"]').click();
  await page.locator('[data-act="heartPath:resolve"]').click();
  await waitForPageState(page,async id=>{
   const {rawSlot}=await import('./game/storage.js'),c=(await rawSlot(id))?.current;
   return c?.dao.heartPath==='resolve'&&!document.querySelector('[data-act="heartPath:resolve"]')&&document.querySelector('main')?.textContent.includes('Kiên Nghị Chi Đạo');
  },id);
  checks.push('V3: choose Kiên Nghị Dao-heart path through real UI and IndexedDB transaction.');
  await page.locator('[data-act="heartTrial:fear"]').click();
  await waitForPageState(page,async id=>{
   const {rawSlot}=await import('./game/storage.js'),trial=(await rawSlot(id))?.current.dao.innerTrial;
   return trial?.type==='fear'&&trial.step===0&&!!document.querySelector('[data-act="heartTrialChoice:steady"]');
  },id);
  for(let step=1;step<=3;step++){
   await page.locator('[data-act="heartTrialChoice:steady"]').first().click();
   await waitForPageState(page,async({id,step})=>{
    const {rawSlot}=await import('./game/storage.js'),d=(await rawSlot(id))?.current.dao;
    return step<3?d?.innerTrial?.step===step&&document.querySelector('main')?.textContent.includes(step+' / 3'):
     !d?.innerTrial&&d?.innerWins?.fear===1&&!!document.querySelector('[data-act="heartTrial:fear"]');
   },{id,step});
  }
  checks.push('V3: confront and complete three-step inner-demon trial without repeated reward.');
  await page.goto(base+'/#cultivate',{waitUntil:'domcontentloaded'});
  await selectedWriter(id);
  await completeSelection();
  await page.locator('[data-act="ascStart"]').click();
  await waitForPageState(page,async id=>{
   const {rawSlot}=await import('./game/storage.js'),a=(await rawSlot(id))?.current.dao.ascension?.active;
   return a?.realm===1&&a.step===0&&!!document.querySelector('[data-act="ascChoice:purify"]');
  },id);
  for(const [index,key] of ['purify','endure','stabilize'].entries()){
   await page.locator('[data-act="ascChoice:'+key+'"]').click();
   await waitForPageState(page,async({id,step})=>{
    const {rawSlot}=await import('./game/storage.js'),a=(await rawSlot(id))?.current.dao.ascension;
    return step<3?a?.active?.step===step&&document.querySelector('main')?.textContent.includes('Giai đoạn '+(step+1)+'/3'):
     !a?.active&&a?.completed.includes(1)&&document.querySelector('main')?.textContent.includes('Đã hoàn thành');
   },{id,step:index+1});
  }
  checks.push('V3: complete all three phases of realm ascension using actual controls.');
  await page.locator('[data-act="break"]').click();
  await waitForPageState(page,async id=>{const {rawSlot}=await import('./game/storage.js');const row=await rawSlot(id);return row?.current?.stage>=5;},id,{timeout:20000,label:'V3 persisted breakthrough'});
  checks.push('V3: finished trial unlocks actual advancement without skipping resource checks.');
  await page.reload({waitUntil:'domcontentloaded'});
  const persisted=(await selectedWriter(id)).character;
  if(persisted.stage<5||!persisted.completed?.includes(1)||persisted.heart!=='resolve')throw Error('V3 state not preserved after reload: '+JSON.stringify(persisted));
  checks.push('V3: breakthrough, trial certificate and Dao-heart path persist after reload.');
  await page.setViewportSize({width:320,height:760});
  await page.goto(base+'/#dao',{waitUntil:'domcontentloaded'});
  await selectedWriter(id);
  await completeSelection();
  await page.locator('[data-act="daoTab:heart"]').click();
  const w=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
  if(w.scroll>w.viewport+4)throw Error('V3 Dao-heart page overflows mobile viewport: '+JSON.stringify(w));
  checks.push('V3: Dao-heart interactive page fits 320px mobile viewport.');
  await mkdir('qa/results',{recursive:true});
  await page.screenshot({path:'qa/results/v3-playable.png',fullPage:true});
  if(errors.length)throw Error('V3 UI page errors: '+errors.join('; '));
  return checks;
 }catch(error){
  await mkdir('qa/results',{recursive:true});
  const state=await page.evaluate(async()=>{
   const s=await import('./game/storage.js'),id=s.pref('active'),row=id?await s.rawSlot(id):null;
   return {url:location.href,gate:document.documentElement.dataset.gate,readonly:document.documentElement.dataset.readonly,
    profile:document.querySelector('.profile strong')?.textContent,toast:document.querySelector('#toast')?.textContent,
    issue:document.querySelector('.storageissue')?.textContent,writer:id?await s.writerStatus(id):null,
    character:row?{id,stage:row.current.stage,realmLevel:row.current.realmLevel,heartPath:row.current.dao.heartPath,innerTrial:row.current.dao.innerTrial,innerWins:row.current.dao.innerWins,ascension:row.current.dao.ascension}:null};
  }).catch(e=>({inspectionError:String(e)}));
  await writeFile('qa/results/v3-browser-failure.json',JSON.stringify({error:String(error.stack||error),checks,errors,state},null,2));
  await page.screenshot({path:'qa/results/v3-browser-failure.png',fullPage:true}).catch(()=>{});
  throw error;
 }finally{await context.close()}
}
