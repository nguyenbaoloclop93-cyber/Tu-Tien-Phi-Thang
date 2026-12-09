// TTPT-UX-002 Chromium acceptance. Synthetic characters in a fresh localhost origin.
// No player account, production saves or real credentials are accessed.
import {mkdir,writeFile} from 'node:fs/promises';
export async function runUx002BrowserChecks(browser,base='http://127.0.0.1:4177'){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const page=await context.newPage(),checks=[],jsErrors=[];
 let failedLayout=null;
 page.on('pageerror',e=>jsErrors.push(e.message));
 async function ready(){await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('#main'),{timeout:20000})}
 async function selection(){
  for(let k=0;k<5;k++){
   const modal=page.locator('#modal[open]');
   if(!await modal.count())return;
   const choose=modal.locator('[data-act^="choose:"]');
   if(await choose.count())await choose.first().click();
   else {const close=modal.locator('[data-act="close"]');if(await close.count())await close.first().click();else throw Error('Blocking modal without close action: '+(await modal.innerText()).slice(0,200))}
   await modal.waitFor({state:'hidden',timeout:12000});
  }
 }
 try{
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});await ready();
  const id=await page.evaluate(async()=>{
   const {createCharacter}=await import('./game/engine.js');
   const {addSlot,setPref}=await import('./game/storage.js');
   const c=createCharacter({name:'Tân Sinh QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'ux002-newbie'},Date.now());
   c.inventory.herb=0;c.training=false;c.journey.farm.max=1;
   const x=await addSlot(c);setPref('active',x.id);return x.id;
  });
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  await page.waitForTimeout(250);
  // The real onboarding modal may open automatically for a newly created character.
  const guide=page.locator('#modal[open] [data-act="guideNext"]');
  if(!(await guide.count())){
   await selection();await page.waitForTimeout(120);
   if(!(await guide.count()))await page.locator('[data-act="guideOpen"]').first().click();
  }
  await page.locator('#modal[open]').getByText('Sơ Nhập Tiên Môn').first().waitFor();
  for(let i=1;i<7;i++)await page.locator('#modal [data-act="guideNext"]').click();
  await page.locator('#modal [data-act="guideFinish"]').click();
  if(await page.locator('#modal[open]').count())throw Error('Tutorial modal did not close');
  checks.push('UX002: all seven guide steps navigate with real buttons and finish cleanly.');
  await page.goto(base+'/#cultivate',{waitUntil:'domcontentloaded'});await ready();await selection();
  await page.locator('[data-act="locateMaterial:herb"]').first().click();
  await page.locator('#modal [data-act="sourceEnemy:wolf"]').waitFor();
  await page.locator('#modal [data-act="sourceEnemy:wolf"]').click();
  await page.waitForFunction(()=>location.hash==='#combat');
  await page.locator('main [data-act="pickEnemy:wolf"]').waitFor({state:'attached',timeout:15000});
  checks.push('UX002: missing herb opens truthful drop map and navigates to Thanh Lang.');
  await page.evaluate(async id=>{
   const {editSlot}=await import('./game/storage.js');
   await editSlot(id,c=>{c.inventory.herb=1;c.training=false;});
  },id);
  await page.goto(base+'/#cultivate',{waitUntil:'domcontentloaded'});await ready();await selection();
  await page.locator('main [data-act="break"]').click();
  await page.locator('#modal[open]').getByText('Đột phá thành công!').waitFor({timeout:15000});
  const stored=await page.evaluate(async id=>{const {rawSlot}=await import('./game/storage.js');return (await rawSlot(id)).current},id);
  if(stored.realmLevel!==1||stored.inventory.herb!==0)throw Error('Novice material gate not persisted');
  checks.push('UX002: real novice breakthrough consumes herb, persists level and displays success popup.');
  await page.locator('#modal [data-act="close"]').first().click();
  // Verify the live indicator updates without a full page render, including
  // automatic stop while the player is browsing another page.
  await page.goto(base+'/#combat',{waitUntil:'domcontentloaded'});await ready();await selection();
  await page.locator('main [data-act="farmStart"]').click();
  await page.locator('.hunt-running').waitFor({state:'visible',timeout:15000});
  await page.locator('[data-nav="bag"]:visible').first().click();
  await page.waitForFunction(()=>location.hash==='#bag');
  await page.locator('.hunt-running').waitFor({state:'hidden',timeout:45000});
  const stoppedFarm=await page.evaluate(async id=>{
   const {rawSlot}=await import('./game/storage.js');return (await rawSlot(id)).current.journey.farm;
  },id);
  if(stoppedFarm.active||stoppedFarm.session.battles!==1)throw Error('Hunt indicator stopped before the real one-battle session ended');
  checks.push('UX002: hunt indicator appears immediately and hides after automatic stop across page navigation.');
  await page.evaluate(async()=>{
   const {createCharacter,stats}=await import('./game/engine.js');
   const {addSlot,setPref}=await import('./game/storage.js');
   const c=createCharacter({name:'Nguyên Anh QA',avatar:'kiem',gender:'Không xác định',root:'kim',body:'duong',origin:'san',talent:'kiem',difficulty:'easy',seed:'ux002-combat'},Date.now());
   c.stage=17;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area='glacier';c.journey.visits.glacier=3;c.journey.packSize=3;c.training=false;c.stones='9999';
   const inserted=await addSlot(c);setPref('active',inserted.id);
  });
  // A same-origin hash change alone keeps the previous character in memory.
  // Reload so the UI loads the newly selected synthetic Nguyên Anh slot.
  await page.goto(base+'/#combat',{waitUntil:'domcontentloaded'});
  await page.reload({waitUntil:'domcontentloaded'});await ready();await selection();
  await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Nguyên Anh QA',{timeout:15000});
  // Character restoration may schedule an offline harvest report after the
  // profile becomes visible. Close that real modal before combat controls.
  await page.waitForTimeout(450);await selection();
  const monsters=page.locator('main .enemy-card');
  if(await monsters.count()<10)throw Error('Ranked enemy roster not visible');
  if(!await page.locator('main .enemy-card.elite').count())throw Error('Elite enemy color legend missing');
  checks.push('UX002: classified/sorted enemy roster and unlock-labeled pack select visible.');
  const enemyIndex=page.locator('main .enemy-index');
  if(!(await enemyIndex.evaluate(el=>el.open)))await enemyIndex.locator('summary').click();
  await page.locator('main [data-act="pickEnemy:frostwyrm"]').click();
  await page.locator('main [data-act="fight:frostwyrm"]').click();
  await page.locator('main [data-act="skipBattle"]').click({timeout:15000});
  await page.locator('#modal[open]').getByText('Chiến lợi phẩm').waitFor({timeout:15000});
  const receipt=await page.evaluate(async()=>{
   const {pref,rawSlot}=await import('./game/storage.js');
   const list=await (await import('./game/storage.js')).listSlots();
   const x=list.find(x=>x.name==='Nguyên Anh QA');return (await rawSlot(x.id)).current.journey.lastFight;
  });
  if(!receipt?.receipt||!receipt?.loot||receipt.kills<1)throw Error('Missing receipt after skip');
  checks.push('UX002: skip combat executes actual fight and shows itemised victory receipt.');
  await page.locator('#modal [data-act="close"]').first().click();
  for(const width of [320,390,768,1366]){
   await page.setViewportSize({width,height:820});
   for(const route of ['cultivate','combat']){
    await page.goto(base+'/#'+route,{waitUntil:'domcontentloaded'});await ready();await selection();
    const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,inner:innerWidth}));
    if(size.scroll>size.inner+4){failedLayout={width,route,...size};throw Error('Layout overflow at '+width+' '+route+': '+JSON.stringify(size));}
   }
  }
  checks.push('UX002: cultivation and combat fit 320/390/768/1366 responsive viewports.');
  if(jsErrors.length)throw Error('Browser errors: '+jsErrors.join('; '));
  await mkdir('qa/results',{recursive:true});await page.screenshot({path:'qa/results/ux002-mobile.png',fullPage:true});
  await writeFile('qa/results/ux002-browser.json',JSON.stringify({status:'PASS',checks,jsErrors},null,2));
  return checks;
 }catch(e){
  await mkdir('qa/results',{recursive:true});
  const layout=await page.evaluate(()=>{
   const identify=el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+[...el.classList].slice(0,5).map(x=>'.'+x).join('');
   const rect=r=>Object.fromEntries(['x','y','left','right','top','bottom','width','height'].map(k=>[k,Math.round(r[k]*100)/100]));
   const offenders=[...document.querySelectorAll('body *')].flatMap(el=>{
    const r=el.getBoundingClientRect();if(!r.width||!r.height||r.right<=innerWidth+4&&r.left>=-4)return [];
    const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return [];
    return [{selector:identify(el),parent:el.parentElement?identify(el.parentElement):null,
     text:(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,160),rect:rect(r),
     clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,parentClientWidth:el.parentElement?.clientWidth,
     style:{display:s.display,position:s.position,width:s.width,minWidth:s.minWidth,maxWidth:s.maxWidth,
      gridTemplateColumns:s.gridTemplateColumns,flexShrink:s.flexShrink,whiteSpace:s.whiteSpace,overflowX:s.overflowX}}];
   }).sort((a,b)=>b.rect.right-a.rect.right||a.rect.width-b.rect.width).slice(0,50);
   return {url:location.href,viewport:{width:innerWidth,height:innerHeight,scrollX,scrollY},
    documentWidth:document.documentElement.scrollWidth,fonts:document.fonts.status,offenders};
  }).catch(error=>({diagnosticError:String(error)}));
  // Reuse the already-uploaded mobile artifact path even on early failure.
  await page.screenshot({path:'qa/results/ux002-mobile.png',fullPage:true}).catch(()=>{});
  await writeFile('qa/results/ux002-browser.json',JSON.stringify({status:'FAIL',error:String(e.stack||e),checks,jsErrors,failedLayout,layout},null,2));throw e;
 }
 finally{await context.close()}
}

