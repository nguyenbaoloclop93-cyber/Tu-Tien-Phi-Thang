// Thiên Đạo UI 2.0: real application controls in an isolated synthetic account.
// The caller owns Chromium and the preview server. No external player state is read.
import {waitForAsync} from './browser-async-wait.mjs';
import {mkdir,writeFile} from 'node:fs/promises';

export async function runOptUiBrowser(browser,base='http://127.0.0.1:4177') {
  const checks=[],errors=[],layouts=[];
  const evidence={status:'RUNNING',scope:'simulated-data-only',viewports:[320,390,768,1366],checks,layouts,errors};
  const context=await browser.newContext({viewport:{width:1366,height:900},locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',serviceWorkers:'block',acceptDownloads:true});
  const a=await context.newPage();
  const watch=page=>page.on('pageerror',error=>errors.push(error.message));watch(a);
  const check=(condition,message)=>{if(!condition)throw Error(message);checks.push(message)};
  // A title is visible while a lazy route is loading. Wait for the actual view
  // before measuring the unchanged viewport/action workload below.
  const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('.pagehead h1')&&!document.querySelector('[data-view-loading]'));
  const read=(page,id)=>page.evaluate(async id=>(await import('./game/storage.js')).rawSlot(id),id);
  const changeRoute=async(page,route)=>{await page.evaluate(route=>{location.hash=route},route);await page.waitForFunction(route=>location.hash==='#'+route&&document.querySelector('.pagehead h1')?.textContent===window.qaNavLabels[route]&&!document.querySelector('[data-view-loading]'),route)};
  const labels=async page=>page.evaluate(async()=>{window.qaNavLabels=Object.fromEntries(Object.entries((await import('./ui/views.js')).navs).map(([key,[label]])=>[key,label]));return window.qaNavLabels});
  async function closeReports(page) {
    for(let i=0;i<5;i++){
      const open=page.locator('#modal[open]');if(!(await open.count()))return;
      const close=page.locator('#modal[open] [data-act=close]').first();
      if(!(await close.count()))throw Error('Unexpected blocking dialog during synthetic UI QA.');
      await close.click();await page.waitForTimeout(60);
    }
    if(await page.locator('#modal[open]').count())throw Error('Report dialogs failed to close.');
  }
  try {
    await mkdir('qa/results',{recursive:true});
    await a.goto(base+'/',{waitUntil:'domcontentloaded'});await ready(a);
    const fixture=await a.evaluate(async()=>{
      const {createCharacter}=await import('./game/engine.js');
      const {stageForLevel}=await import('./game/realm-level.js');
      const {addSlot,setPref}=await import('./game/storage.js');
      const {ensureOptimization,appendJournal}=await import('./game/optimization/index.js');
      const {GOODS,GEAR}=await import('./game/items.js');
      const {makeGear}=await import('./game/equipment.js');
      const {stats}=await import('./game/stats.js');
      const c=createCharacter({name:'Thanh Vân · UI QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'opt-ui-simulated-only',difficulty:'normal'},Date.now());
      c.stage=stageForLevel(2,20);c.realmLevel=20;c.stones='123450';c.qi='7123000';c.training=false;c.dao.foundation=3;c.dao.resolve=50;c.dao.mind=50;
      for(const id of Object.keys(GOODS).slice(0,180))c.inventory[id]=30;
      Object.assign(c.inventory,{mat01:30,hpPill:12,mpPill:12,herb:30});
      for(let i=0;i<75;i++)makeGear(c,Object.keys(GEAR)[i%20],i%4,'Dữ liệu mô phỏng QA',c.lastAt+i);
      c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
      const o=ensureOptimization(c);o.domicile.levels={meditation:1,field:1,forge:1,array:1};
      for(let i=0;i<55;i++)appendJournal(c,'automation','Hoàn thành thu hoạch '+i,'Đã nhận linh dược từ hoạt động mô phỏng.',c.lastAt);
      await addSlot(c);setPref('active',c.id);setPref('guide:'+c.id,'done');
      return {id:c.id,name:c.name,gear:c.journey.gear.length,items:Object.keys(c.inventory).length};
    });
    evidence.fixture=fixture;
    await a.reload({waitUntil:'domcontentloaded'});await ready(a);
    await a.waitForFunction(name=>document.querySelector('.profile strong')?.textContent===name,fixture.name);await closeReports(a);
    const routes=await labels(a);
    for(const width of evidence.viewports){
      await a.setViewportSize({width,height:900});
      for(const route of Object.keys(routes)){
        await changeRoute(a,route);
        await a.evaluate(()=>document.fonts.ready);
        const measure=await a.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main *')].filter(element=>{
          const r=element.getBoundingClientRect();return r.width>0&&r.height>0&&(r.right>innerWidth+1||r.left< -1);
        }).slice(0,8).map(element=>({tag:element.tagName,class:String(element.className),text:element.textContent.slice(0,70),right:Math.round(element.getBoundingClientRect().right)}))}));
        layouts.push({route,...measure});
        check(measure.scroll<=width+1&&!measure.overflow.length,'UI route '+route+' has no horizontal overflow at '+width+'px.');
        if([390,1366].includes(width)&&['overview','cultivate','automation','domicile','tower','bag','settings'].includes(route))await a.screenshot({path:'qa/results/opt-ui-'+route+'-'+width+'.png',fullPage:false});
      }
    }

    await a.setViewportSize({width:390,height:900});await changeRoute(a,'automation');
    check(await a.locator('[role=switch][data-act^="o:toggle:"]').count()===24,'Automation has exactly 24 named controls.');
    check(await a.locator('.opt-profile').count()===6,'All six automation strategies are available.');
    check(await a.locator('.mobile-nav button').count()===5,'The established five-button mobile navigation is preserved.');
    await a.locator('[name=periodLimit]').fill('321');await a.locator('[name=reserveStones]').fill('77');
    await a.locator('[name=reserveStones]').focus();await a.waitForTimeout(5500);
    check(await a.locator('[name=periodLimit]').inputValue()==='321'&&await a.locator('[name=reserveStones]').inputValue()==='77','Background progress preserves a focused automation draft.');
    await a.locator('#optimization-automation-form button[type=submit]').click();
    await waitForAsync(a,async id=>(await (await import('./game/storage.js')).rawSlot(id)).current.optimization.automation.budget.periodLimit==='321',fixture.id);
    const budget=(await read(a,fixture.id)).current.optimization.automation.budget;
    check(budget.periodLimit==='321'&&budget.reserveStones==='77','Default balanced strategy saves the exact entered budget and reserve.');
    evidence.budget=budget;
    await a.locator('[data-act="o:configure:AUTO-24"]').click();
    await a.locator('#optimization-targets-form input[value=herb]').check();
    await a.locator('#optimization-targets-form input[name=stock]').fill('8');
    await a.locator('#optimization-targets-form button[type=submit]').click();
    await a.locator('#modal[open]').waitFor({state:'hidden'});
    const purchase=(await read(a,fixture.id)).current.optimization.automation.actions['AUTO-24'];
    check(purchase.options.allowlist.includes('herb')&&purchase.options.stock===8,'Friendly purchase allowlist and stock target persist through the real dialog.');
    await a.locator('[data-act="o:toggle:AUTO-06:1"]').click();
    await a.waitForFunction(()=>document.querySelector('[data-act="o:toggle:AUTO-06:0"]')?.getAttribute('aria-checked')==='true');
    check((await read(a,fixture.id)).current.optimization.automation.actions['AUTO-06'].enabled,'An individual automation switch writes its own saved policy.');

    await changeRoute(a,'domicile');await a.locator('[data-act="o:upgrade:meditation:1"]').click();
    await waitForAsync(a,async id=>(await (await import('./game/storage.js')).rawSlot(id)).current.optimization.domicile.levels.meditation===2,fixture.id);
    check((await read(a,fixture.id)).current.optimization.domicile.levels.meditation===2,'Domicile upgrade uses the visible expected level and persists the next level.');
    await changeRoute(a,'encounters');const encounterButton=a.locator('[data-act^="o:encounter:"][data-act$=":decline"]').first();
    const datedCommand=await encounterButton.getAttribute('data-act');await encounterButton.click();
    await a.waitForFunction(()=>document.querySelector('.opt-claim'));
    const offers=(await read(a,fixture.id)).current.optimization.encounters.offers;
    check(offers.some(offer=>'o:encounter:'+offer.id+':decline'===datedCommand&&offer.claimed&&offer.choice==='decline'),'A real daily choice records the full dated encounter receipt.');
    await changeRoute(a,'journal');await a.locator('[data-act="o:journalPeriod:monthly"]').click();
    check(await a.locator('[data-act="o:journalPeriod:monthly"]').getAttribute('aria-pressed')==='true','Journal switches to the actual monthly summary without a save mutation.');
    check(await a.locator('.opt-timeline li').count()<=50,'Journal renders at most 50 visible history rows.');

    await changeRoute(a,'settings');await a.locator('#optimization-performance').selectOption('economy');
    await a.waitForFunction(()=>document.documentElement.dataset.performance==='economy');
    check(await a.evaluate(async()=>(await import('./game/storage.js')).pref('performance'))==='economy','Economy rendering mode is applied and persisted.');
    await a.locator('main [data-act=theme]').click();await a.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    await changeRoute(a,'overview');await a.screenshot({path:'qa/results/opt-ui-light-390.png',fullPage:false});
    check(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The light theme remains within the mobile viewport.');
    await a.emulateMedia({reducedMotion:'reduce'});
    check(await a.locator('.panel').first().evaluate(element=>getComputedStyle(element).animationName)==='none','Reduced-motion preference disables decorative animation.');
    await changeRoute(a,'settings');await a.locator('main [data-act=theme]').click();
    await a.locator('[data-act=storageInspect]').click();
    await a.waitForFunction(()=>document.querySelector('.opt-storage-status b')?.textContent==='Bản lưu hiện tại đọc được');
    check((await a.locator('.opt-storage-status').textContent()).includes('Bản lưu hiện tại đọc được'),'The data health panel reports a real successful storage inspection.');

    // Same browser account, separate tabs. Both boot the full application.
    const b=await context.newPage();watch(b);await b.goto(base+'/#automation',{waitUntil:'domcontentloaded'});await ready(b);await labels(b);await closeReports(b);
    await b.waitForFunction(()=>document.documentElement.dataset.readonly==='true');
    check(await b.locator('[role=switch]').first().isDisabled(),'A second application tab opens read-only while the first tab owns the save.');
    await b.locator('[data-act=storageTakeover]').first().click();await b.waitForFunction(()=>document.documentElement.dataset.readonly==='false');await closeReports(b);
    await a.waitForFunction(()=>document.documentElement.dataset.readonly==='true');
    const ownership=await b.evaluate(async id=>(await import('./game/storage.js')).writerStatus(id),fixture.id);
    check(ownership.mine&&ownership.active,'Explicit takeover transfers the live application writer to the second tab.');
    await changeRoute(a,'cultivate');const beforeAttempt=(await read(a,fixture.id)).current.training;
    const train=a.locator('[data-act=train]');
    if(!(await train.isDisabled())){await train.click();await a.waitForTimeout(150)}
    check((await read(a,fixture.id)).current.training===beforeAttempt,'The previous application tab cannot mutate the training state after takeover.');
    await changeRoute(a,'settings');
    const downloadPromise=a.waitForEvent('download');await a.locator('main [data-act=export]').first().click();const download=await downloadPromise;
    const stream=await download.createReadStream();if(!stream)throw Error('Read-only export did not provide a download stream.');
    const chunks=[];for await(const chunk of stream)chunks.push(chunk);const exportedText=Buffer.concat(chunks).toString('utf8'),exported=JSON.parse(exportedText);
    check(exported.current?.id===fixture.id&&exported.backup?.id===fixture.id&&Array.isArray(exported.preserved),'The read-only application exports the complete original save envelope.');
    await a.reload({waitUntil:'domcontentloaded'});await ready(a);await labels(a);await closeReports(a);
    await a.waitForFunction(()=>document.documentElement.dataset.readonly==='true');
    check((await read(a,fixture.id)).current.optimization.automation.budget.periodLimit==='321','Reloading the same application preserves policy data and remains read-only while another tab owns it.');

    // The normal file chooser must show a preview before creating a new slot.
    await changeRoute(b,'settings');const beforeImport=(await read(b,fixture.id)).current;
    const beforeIds=await b.evaluate(async()=>(await (await import('./game/storage.js')).listSlots()).map(row=>row.id));
    const beforeSlots=beforeIds.length;
    const chooserPromise=b.waitForEvent('filechooser');await b.locator('main [data-act=import]').first().click();const chooser=await chooserPromise;
    await chooser.setFiles({name:'opt-ui-simulated-export.json',mimeType:'application/json',buffer:Buffer.from(exportedText)});
    await b.locator('#modal [data-act=importConfirm]').waitFor();
    const previewCount=await b.evaluate(async()=>(await (await import('./game/storage.js')).listSlots()).length);
    check(previewCount===beforeSlots&&(await b.locator('#modal').innerText()).includes('Xem trước bản nhập'),'Import previews the simulated save without writing a new slot yet.');
    await b.locator('#modal [data-act=importConfirm]').click();
    await waitForAsync(b,async previous=>{const s=await import('./game/storage.js'),rows=await s.listSlots(),created=rows.find(row=>!previous.includes(row.id));return rows.length===previous.length+1&&created&&(await s.writerStatus(created.id)).mine},beforeIds);await closeReports(b);
    const importState=await b.evaluate(async ({originalId,beforeIds})=>{
      const s=await import('./game/storage.js'),slots=await s.listSlots(),created=slots.find(row=>!beforeIds.includes(row.id)),row=await s.rawSlot(created.id),old=await s.rawSlot(originalId);
      return {created:created.id,count:slots.length,current:row.current,original:old.current,writer:await s.writerStatus(created.id),archive:(await s.exportSlot(created.id)).preserved};
    },{originalId:fixture.id,beforeIds});
    evidence.importIds={source:fixture.id,created:importState.created,current:importState.current?.id,original:importState.original?.id,count:importState.count};
    check(importState.created!==fixture.id&&importState.current.id===importState.created&&importState.original.id===fixture.id&&importState.writer.mine,'Confirming import creates a distinct character ID, selects its writer and retains the original slot.');
    check(JSON.stringify(importState.original.inventory)===JSON.stringify(beforeImport.inventory)&&JSON.stringify(importState.original.journey.gear)===JSON.stringify(beforeImport.journey.gear)&&JSON.stringify(importState.original.optimization.automation.budget)===JSON.stringify(beforeImport.optimization.automation.budget),'Import leaves the original inventory, all equipment and automation budgets intact.');
    check(importState.archive.length>0,'Imported character retains its untouched source envelope for recovery.');
    evidence.applicationMultiTab={takeover:true,oldWriterFenced:true,readonlyExport:true,reloadPreserved:true,importPreview:true,newIdPreservedOriginal:true};
    evidence.purchase=purchase;evidence.routeCount=Object.keys(routes).length;
    check(errors.length===0,'The full UI and multi-tab scenarios produce no unhandled JavaScript errors.');
    evidence.status='PASS';await writeFile('qa/results/opt-ui-browser.json',JSON.stringify(evidence,null,2));return checks;
  } catch(error) {
    evidence.status='FAIL';evidence.error=String(error.stack||error);
    evidence.url=a.url();evidence.text=await a.locator('body').innerText().catch(()=>null);
    await a.screenshot({path:'qa/results/opt-ui-failure.png',fullPage:false}).catch(()=>{});
    await writeFile('qa/results/opt-ui-browser.json',JSON.stringify(evidence,null,2));throw error;
  } finally {await context.close()}
}
