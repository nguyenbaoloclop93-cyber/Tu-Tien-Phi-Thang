// Independent V0.5 integration QA. All accounts, clocks and characters are synthetic.
// The exported suite uses the real application UI, IndexedDB and writer session.
import {waitForAsync} from './browser-async-wait.mjs';
import {mkdir,writeFile,readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

async function runtimeDigest(){const hash=createHash('sha256');async function walk(dir){for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else if(/\.(js|css|html|webmanifest)$/.test(file))hash.update(file+'\0').update(await readFile(file))}}await walk('dist');return hash.digest('hex')}

export async function runSectBrowser(browser,base='http://127.0.0.1:4187') {
  const checks=[],errors=[],layouts=[],dialogs=[];
  const evidence={status:'RUNNING',syntheticOnly:true,checks,errors,layouts,browser:await browser.version(),viewports:[320,390,768,1366],sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,runtimeSha256:await runtimeDigest()};
  const context=await browser.newContext({viewport:{width:1366,height:900},locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',serviceWorkers:'block',acceptDownloads:true});
  const epochOffset=Date.parse('2026-01-06T01:00:00Z')-Date.now();
  await context.addInitScript(offset=>{
    const NativeDate=Date;
    window.__sectTimeShift=Number(sessionStorage.getItem('qa-sect-time-shift')||0);
    class SyntheticDate extends NativeDate {constructor(...args){super(...(args.length?args:[NativeDate.now()+offset+window.__sectTimeShift]))}static now(){return NativeDate.now()+offset+window.__sectTimeShift}}
    window.Date=SyntheticDate;
  },epochOffset);
  const page=await context.newPage();
  const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{dialogs.push(d.message());await d.dismiss()})};watch(page);
  const check=(value,label)=>{if(!value)throw Error(label);checks.push(label)};
  const ready=p=>p.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('.pagehead h1')&&!document.querySelector('[data-view-loading]'));
  const current=async()=>page.evaluate(async id=>(await (await import('./game/storage.js')).rawSlot(id)).current,evidence.fixture.id);
  async function reports(p=page){for(let i=0;i<5;i++){const dialog=p.locator('#modal[open]');if(!await dialog.count())return;const close=dialog.locator('[data-act=close]').first();if(!await close.count())return;await close.click()} }
  async function route(id,p=page){await p.evaluate(id=>{location.hash=id},id);if(id==='sect')await p.locator('.sect-page').waitFor();else await p.waitForFunction(id=>location.hash==='#'+id&&document.querySelector('.pagehead h1')&&!document.querySelector('[data-view-loading]'),id);await reports(p)}
  async function clickCommand(command,{form,values,double=false,confirm=true}={}){
    const immediate=['acceptTask','claimTask','stipend','claimAssignment'].includes(command.split(':')[0]);
    if(immediate){
      const before=(await current()).sect?.revision||0,button=page.locator('main [data-act="sect:'+command+'"]');
      if(double)await button.evaluate(b=>{b.click();b.click()});else await button.click();
      await waitForAsync(page,async({id,before})=>(await (await import('./game/storage.js')).rawSlot(id)).current.sect?.revision===before+1,{id:evidence.fixture.id,before});
      return;
    }
    await page.locator('main [data-act="sect:'+command+'"]').click();
    if(form){await page.locator('#'+form).waitFor();for(const [name,value] of Object.entries(values||{}))await page.locator('#'+form+' [name="'+name+'"]').fill(String(value));await page.locator('#'+form+' button[type=submit]').click()}
    await page.locator('#sect-confirm-form').waitFor();
    if(!confirm)return;
    if(command==='leave')await page.locator('#sect-confirm-form [name=acknowledge]').check();
    const before=(await current()).sect?.revision||0;
    if(double)await page.locator('#sect-confirm-form').evaluate(form=>{form.requestSubmit();form.requestSubmit()});
    else await page.locator('#sect-confirm-form button[type=submit]').click();
    await waitForAsync(page,async({id,before})=>(await (await import('./game/storage.js')).rawSlot(id)).current.sect?.revision===before+1,{id:evidence.fixture.id,before});
    await page.locator('#sect-confirm-form').waitFor({state:'hidden'});
  }
  async function advanceClock(ms){
    // Simulate time away, then let the normal boot acquire a fresh writer lease
    // and run engine catch-up. Jumping Date in an active document while leaving
    // its heartbeat timers behind would correctly expire the writer lease.
    await page.evaluate(ms=>{window.__sectTimeShift+=ms;sessionStorage.setItem('qa-sect-time-shift',String(window.__sectTimeShift));location.reload()},ms);
    await page.waitForLoadState('domcontentloaded');await ready(page);await page.locator('.sect-page').waitFor();await reports();
    await page.waitForFunction(()=>document.documentElement.dataset.readonly!=='true');
  }
  async function layout(label){await page.evaluate(()=>scrollTo(0,0));for(const width of evidence.viewports){await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);const measure=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('.sect-page *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&(r.left< -1||r.right>innerWidth+1)}).slice(0,6).map(el=>({tag:el.tagName,class:String(el.className),text:el.textContent.slice(0,70)}))}));layouts.push({label,...measure});check(measure.scroll<=width+1&&!measure.overflow.length,label+' fits '+width+'px without horizontal overflow.');if([390,1366].includes(width))await page.screenshot({path:'qa/results/sect-'+label+'-'+width+'.png',fullPage:false})}}
  try {
    await mkdir('qa/results',{recursive:true});
    await page.goto(base+'/',{waitUntil:'domcontentloaded'});await ready(page);
    evidence.fixture=await page.evaluate(async()=>{
      const {createCharacter,stats}=await import('./game/engine.js');
      const {addSlot,setPref}=await import('./game/storage.js');
      const {DONATIONS}=await import('./game/sect/index.js');
      const c=createCharacter({name:'Sơn Môn · QA',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'sect-browser-synthetic'},Date.now());
      c.stage=13;c.realmLevel=1;c.stones='10000';
      for(const id of Object.keys(DONATIONS))c.inventory[id]=240;
      c.journey.locked.mat01=true;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
      c.unrelatedExtension={kept:'synthetic-only',amount:'90071992547409931234567890'};
      delete c.sect;await addSlot(c);setPref('active',c.id);setPref('guide:'+c.id,'done');
      return {id:c.id,name:c.name,kind:'SEEDED_ENTRY_PROFILE_NOT_NATURAL_ECONOMY'};
    });
    await page.evaluate(()=>{location.hash='sect'});await page.reload({waitUntil:'domcontentloaded'});await ready(page);await page.locator('.sect-page').waitFor();await reports();
    check(await page.locator('[data-sect-option]').count()===3,'Three NPC sects are visible in the actual application.');
    const pure=await page.evaluate(async id=>{const storage=await import('./game/storage.js'),sect=await import('./game/sect/index.js'),c=(await storage.rawSlot(id)).current,before=JSON.stringify(c);sect.sectViewModel(c);sect.sectOffer(c,'join',{sectId:'thanhvan'});return before===JSON.stringify(c)&&c.sect===undefined},evidence.fixture.id);
    check(pure,'Viewing an existing save and quoting admission does not add or mutate sect state.');
    await layout('visitor');await page.setViewportSize({width:1366,height:900});
    await clickCommand('join:thanhvan',{confirm:false});
    for(const width of [320,390,1366]){
      await page.setViewportSize({width,height:900});
      const modal=await page.locator('#modal[open]').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,client:el.clientWidth,scroll:el.scrollWidth}});
      check(modal.left>=0&&modal.right<=width+1&&modal.top>=0&&modal.bottom<=901&&modal.scroll<=modal.client+1,'Admission review dialog fits '+width+'px and remains scrollable within the viewport.');
      if(width===390)await page.screenshot({path:'qa/results/sect-admission-dialog-390.png',fullPage:false});
    }
    await page.keyboard.press('Escape');await page.locator('#modal[open]').waitFor({state:'hidden'});
    check((await current()).sect===undefined,'Escape dismisses an admission quote without changing the save.');
    await page.setViewportSize({width:1366,height:900});
    await clickCommand('join:thanhvan');let saved=await current();
    check(saved.sect.activeId==='thanhvan'&&saved.saveVersion===8,'Admission through the confirmation dialog persists additive saveVersion 8 sect membership.');
    const original=await page.evaluate(async id=>(await (await import('./game/storage.js')).preservedSlots(id)).find(x=>x.reason==='sect-v1-upgrade'),evidence.fixture.id);
    check(original?.record.current.sect===undefined&&original.record.current.unrelatedExtension.kept==='synthetic-only','First sect mutation retains the complete pre-upgrade original.');
    check(await page.locator('[data-act="sect:donate:mat01"]').isDisabled(),'Protected materials cannot be donated through the live UI.');
    const section=page.locator('.sect-navigation [data-act="sect:scroll:sect-tasks"]');await section.click();
    check(await page.evaluate(()=>location.hash)==='#sect'&&await page.locator('#sect-tasks').count()===1,'Section navigation scrolls within the sect page without changing the application route.');
    const beforeStipend=await current();await clickCommand('stipend',{double:true});saved=await current();
    check(BigInt(saved.stones)-BigInt(beforeStipend.stones)===5n&&saved.sect.revision===beforeStipend.sect.revision+1&&saved.sect.daily.stipendClaimed,'Clicking the same visible stipend control twice credits five stones exactly once.');
    check(await page.locator('[data-act="sect:stipend"]').isDisabled(),'Claimed stipend is visibly disabled.');

    // A stale visible quote must fail even if another valid command commits first.
    await clickCommand('donate:herb04_hoi_xuan',{form:'sect-donate-form',values:{quantity:2},confirm:false});
    const staleBefore=await page.evaluate(async id=>{const storage=await import('./game/storage.js'),sect=await import('./game/sect/index.js');await storage.editSlot(id,c=>sect.performSectAction(c,'donate',{itemId:'herb04_hoi_xuan',quantity:2},{expectedRevision:c.sect.revision,requestId:'qa-intervening-donation',now:c.lastAt}));return (await storage.rawSlot(id)).current},evidence.fixture.id);
    await page.locator('#sect-confirm-form button[type=submit]').click();
    await page.waitForFunction(()=>/Tông môn đã thay đổi|Thông tin tông môn đã thay đổi/.test(document.body.textContent));
    saved=await current();check(saved.sect.revision===staleBefore.sect.revision&&saved.inventory.herb04_hoi_xuan===staleBefore.inventory.herb04_hoi_xuan,'A stale visible donation quote cannot spend resources after an intervening revision.');
    if(await page.locator('#modal[open] [data-act="sect:cancel"]').count())await page.locator('#modal[open] [data-act="sect:cancel"]').first().click();
    await page.reload({waitUntil:'domcontentloaded'});await ready(page);await page.locator('.sect-page').waitFor();await reports();
    await clickCommand('acceptTask:cultivate');saved=await current();
    check(saved.sect.activeTask?.id==='cultivate'&&!saved.sect.daily.tasksClaimed.length,'A task starts through the live UI and grants no reward on acceptance.');
    await advanceClock(5*60000+1000);
    await clickCommand('claimTask',{double:true});saved=await current();
    check(saved.sect.activeTask===null&&saved.sect.daily.tasksClaimed.length===1&&saved.sect.memberships.thanhvan.taskClaims===1,'Five simulated minutes of real engine cultivation enable a single task reward.');
    await clickCommand('donate:herb04_hoi_xuan',{form:'sect-donate-form',values:{quantity:118}});saved=await current();
    check(saved.sect.daily.donationPoints===60&&saved.sect.memberships.thanhvan.merit===75,'Actual material donations plus the completed task produce exactly 75 merit, bounded at 60 donation points per day.');
    await clickCommand('promote');saved=await current();check(saved.sect.memberships.thanhvan.rank===1,'Earned merit enables the next membership rank through the confirmation UI.');
    const beforeBuy=await current();await clickCommand('buy:healing',{form:'sect-buy-form',values:{quantity:3}});saved=await current();
    check(saved.inventory.herb===beforeBuy.inventory.herb+3&&saved.sect.memberships.thanhvan.contribution===beforeBuy.sect.memberships.thanhvan.contribution-24&&saved.sect.memberships.thanhvan.merit===beforeBuy.sect.memberships.thanhvan.merit,'Shop purchase spends contribution, adds three items and preserves lifetime merit.');
    check(await page.locator('[data-act="sect:buy:healing"]').isDisabled(),'The daily stock is exhausted after the three-item shop purchase.');
    await layout('member');await page.setViewportSize({width:1366,height:900});
    const membership=structuredClone(saved.sect.memberships.thanhvan);await clickCommand('leave');saved=await current();
    check(saved.sect.activeId===null&&await page.locator('[data-act="sect:join:thanhvan"]').isDisabled(),'Leaving retains the profile and visibly enforces the six-hour switch cooldown.');
    await advanceClock(6*3600000+1000);await clickCommand('join:thanhvan');saved=await current();
    check(JSON.stringify(saved.sect.memberships.thanhvan)===JSON.stringify(membership)&&saved.sect.daily.stipendClaimed&&saved.sect.daily.donationPoints===60&&saved.sect.daily.purchases.healing===3&&saved.sect.daily.tasksClaimed.length===1,'Leaving and rejoining preserves membership balances and every same-day reward limit.');

    await clickCommand('leave');await advanceClock(6*3600000+1000);
    const beforeFound=await current(),foundedName='Thanh Vân QA <b>an</b>';
    await clickCommand('found',{form:'sect-found-form',values:{name:foundedName}});saved=await current();
    check(saved.sect.activeId==='founded'&&saved.sect.founded.name===foundedName&&BigInt(beforeFound.stones)-BigInt(saved.stones)===500n,'Founding a sect persists the exact entered name and charges the quoted 500 stones.');
    check(saved.inventory.ore04_thiet===beforeFound.inventory.ore04_thiet-10&&saved.inventory.herb04_tu_linh===beforeFound.inventory.herb04_tu_linh-10,'Founding also consumes both quoted material quantities exactly once.');
    check((await page.locator('#sect-founded h2').first().textContent())===foundedName&&await page.locator('#sect-founded h2 b').count()===0,'User-entered sect names render as escaped text.');
    await clickCommand('upgradeBuilding:hall');await clickCommand('recruit:herb');saved=await current();
    check(saved.sect.founded.buildings.hall===1&&saved.sect.founded.disciples.length===1,'Founder controls upgrade the hall and recruit a disciple.');
    const discipleId=saved.sect.founded.disciples[0].id,assignmentBefore=saved.inventory.herb04_hoi_xuan;
    await clickCommand('assign:'+discipleId+':herbs');saved=await current();
    check(saved.inventory.herb04_hoi_xuan===assignmentBefore&&saved.sect.founded.disciples[0].assignment!==null,'Starting an assignment charges its cost and grants no material early.');
    await advanceClock(30*60000+1000);await clickCommand('claimAssignment:'+discipleId,{double:true});saved=await current();
    check(saved.inventory.herb04_hoi_xuan===assignmentBefore+1&&saved.sect.founded.completedAssignments===1&&saved.sect.founded.disciples[0].assignment===null,'A completed disciple assignment yields its one material exactly once under duplicate clicks.');
    await layout('founder');await page.setViewportSize({width:390,height:900});
    const beforeReload=await current();await page.reload({waitUntil:'domcontentloaded'});await ready(page);await page.locator('.sect-page').waitFor();await reports();saved=await current();
    check(JSON.stringify(saved.sect)===JSON.stringify(beforeReload.sect)&&JSON.stringify(saved.unrelatedExtension)===JSON.stringify(beforeReload.unrelatedExtension),'Reload retains the entire sect state and unrelated extension data.');
    const future=await page.evaluate(async id=>{const storage=await import('./game/storage.js'),row=await storage.rawSlot(id),copy=structuredClone(row);copy.current.sect.version=999;try{storage.selectCopy(copy);return false}catch(error){return error instanceof storage.NewerSave&&JSON.stringify(row)===JSON.stringify(await storage.rawSlot(id))}},evidence.fixture.id);
    check(future,'A future sect extension is refused as NewerSave without fallback or overwriting the stored current record.');
    // A second full application tab must obey the same writer fencing as every old feature.
    const peer=await context.newPage();watch(peer);await peer.goto(base+'/manifest.webmanifest');
    const shift=await page.evaluate(()=>window.__sectTimeShift);await peer.evaluate(shift=>sessionStorage.setItem('qa-sect-time-shift',String(shift)),shift);
    await peer.goto(base+'/#sect',{waitUntil:'domcontentloaded'});await ready(peer);await peer.locator('.sect-page').waitFor();await reports(peer);
    await peer.waitForFunction(()=>document.documentElement.dataset.readonly==='true');
    check(await peer.locator('[data-act="sect:recruit:herb"]').isDisabled(),'Sect mutation controls are disabled in a second read-only application tab.');
    await peer.locator('[data-act="sect:scroll:sect-options"]').focus();await peer.keyboard.press('Enter');
    check(await peer.evaluate(()=>location.hash==='#sect'&&document.documentElement.dataset.readonly==='true')&&JSON.stringify((await current()).sect)===JSON.stringify(saved.sect),'Keyboard section navigation remains available in the read-only tab without acquiring a writer or mutating sect state.');
    await peer.setViewportSize({width:390,height:900});await peer.evaluate(()=>scrollTo(0,0));await peer.screenshot({path:'qa/results/sect-readonly-390.png',fullPage:false});
    await peer.close();
    await route('settings');const [download]=await Promise.all([page.waitForEvent('download'),page.locator('main [data-act=export]').first().click()]);const stream=await download.createReadStream(),chunks=[];
    for await(const chunk of stream)chunks.push(chunk);const bytes=Buffer.concat(chunks),exported=JSON.parse(bytes.toString('utf8'));
    check(exported.current.sect.founded.name===foundedName&&exported.current.unrelatedExtension.kept==='synthetic-only'&&exported.preserved.some(x=>x.reason==='sect-v1-upgrade'),'Normal UI export includes sect state, unrelated extensions and pre-upgrade originals.');
    const beforeImportIds=await page.evaluate(async()=>(await (await import('./game/storage.js')).listSlots()).map(row=>row.id));
    const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.locator('main [data-act=import]').first().click()]);await chooser.setFiles({name:'sect-synthetic-export.json',mimeType:'application/json',buffer:bytes});
    await page.locator('#modal [data-act=importConfirm]').waitFor();await page.locator('#modal [data-act=importConfirm]').click();
    await waitForAsync(page,async previous=>{const s=await import('./game/storage.js'),rows=await s.listSlots(),created=rows.find(row=>!previous.includes(row.id));return rows.length===previous.length+1&&created&&(await s.writerStatus(created.id)).mine},beforeImportIds);await reports();
    const imported=await page.evaluate(async previous=>{const s=await import('./game/storage.js'),created=(await s.listSlots()).find(row=>!previous.includes(row.id));return (await s.rawSlot(created.id)).current},beforeImportIds);
    evidence.importComparison={sourceId:evidence.fixture.id,createdId:imported.id,expectedSect:exported.current.sect,actualSect:imported.sect,extension:imported.unrelatedExtension};
    check(imported.id!==evidence.fixture.id&&JSON.stringify(imported.sect)===JSON.stringify(exported.current.sect)&&imported.unrelatedExtension.kept==='synthetic-only','Import through preview creates a new character slot with the complete sect state and extension data.');
    check(dialogs.length===0&&errors.length===0,'No unexpected dialogs or unhandled JavaScript errors occurred in the sect application flows.');
    check(await runtimeDigest()===evidence.runtimeSha256,'Runtime source remained unchanged throughout the browser scenario.');
    evidence.status='PASS';evidence.finalSect=saved.sect;await writeFile('qa/results/sect-browser.json',JSON.stringify(evidence,null,2));return checks;
  }catch(error){evidence.status='FAIL';evidence.error=String(error.stack||error);evidence.url=page.url();evidence.body=await page.locator('body').innerText().catch(()=>null);await page.screenshot({path:'qa/results/sect-failure.png',fullPage:false}).catch(()=>{});await writeFile('qa/results/sect-browser.json',JSON.stringify(evidence,null,2));throw error}
  finally{await context.close()}
}

export async function runSectPwaBrowser(browser,base='http://127.0.0.1:4187') {
  const checks=[],errors=[],context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));const check=(value,label)=>{if(!value)throw Error(label);checks.push(label)};
  const evidence={status:'RUNNING',syntheticOnly:true,scope:'Already-open online-authenticated page; not cold-start offline',checks,errors,sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,runtimeSha256:await runtimeDigest()};
  try{
    await mkdir('qa/results',{recursive:true});await page.goto(base+'/');await page.waitForFunction(()=>document.documentElement.dataset.gate==='open');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await page.evaluate(async()=>{const {createCharacter}=await import('./game/engine.js'),s=await import('./game/storage.js');const c=createCharacter({name:'Offline Sơn Môn',avatar:'son',gender:'Nam',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'sect-offline-only'},Date.now());c.stage=5;c.realmLevel=1;await s.addSlot(c);s.setPref('active',c.id);s.setPref('guide:'+c.id,'done')});
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Offline Sơn Môn');
    const assets=await page.evaluate(async()=>{const keys=await caches.keys(),cache=await caches.open(keys.find(x=>x.startsWith('tu-tien-shell-')));return Promise.all(['./game/sect/index.js','./game/sect/state.js','./game/sect/catalog.js','./ui/sect-views.js','./ui/sect-actions.js','./sect.css','./game/optimization/deterministic.js'].map(async url=>({url,cached:!!await cache.match(new URL(url,location.href))}))) });
    check(assets.every(x=>x.cached),'Service Worker precaches all lazy sect modules, CSS and inherited deterministic OPT dependency.');evidence.assets=assets;
    const modal=page.locator('#modal[open] [data-act=close]');if(await modal.count())await modal.first().click();
    await context.setOffline(true);await page.evaluate(()=>{location.hash='sect'});await page.locator('.sect-page').waitFor();
    check(await page.locator('[data-sect-option]').count()===3,'A previously unopened lazy sect page renders after the already-open application loses the network.');
    await page.locator('[data-act="sect:join:thanhvan"]').click();await page.locator('#sect-confirm-form button[type=submit]').click();await waitForAsync(page,async()=>{const s=await import('./game/storage.js');return (await s.rawSlot(s.pref('active'))).current.sect?.activeId==='thanhvan'});
    check(await page.locator('#sect-membership').count()===1&&errors.length===0,'The offline-open application saves a confirmed sect action locally without JavaScript errors.');
    await context.setOffline(false);check(await runtimeDigest()===evidence.runtimeSha256,'Runtime source remained unchanged throughout the PWA scenario.');evidence.status='PASS';await writeFile('qa/results/sect-pwa-browser.json',JSON.stringify(evidence,null,2));return checks;
  }catch(error){evidence.status='FAIL';evidence.error=String(error.stack||error);await writeFile('qa/results/sect-pwa-browser.json',JSON.stringify(evidence,null,2));throw error}
  finally{await context.close()}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  let chromium;try{({chromium}=await import('playwright-core'))}catch{({chromium}=await import(pathToFileURL(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright-core/index.mjs')).href))}
  const port=Number(process.env.TTPT_SECT_QA_PORT||4187),base='http://127.0.0.1:'+port,server=spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{stdio:'ignore'});let browser;
  try{let running=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/access-check.json')).ok){running=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}if(!running)throw Error('Sect QA preview failed to start');browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const checks=[...await runSectBrowser(browser,base),...await runSectPwaBrowser(browser,base)];console.log('Sect Chromium QA PASS',checks.length,'checks')}
  catch(error){console.error(error);process.exitCode=1}
  finally{await browser?.close();server.kill('SIGTERM')}
}
