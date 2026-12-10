// Real responsive navigation and draft preservation after the boot optimization.
// The caller owns the browser/server. Fixtures remain inside an isolated context.
import {mkdir,readFile,writeFile} from 'node:fs/promises';

export async function runOptBootRegression(browser,base='http://127.0.0.1:4177'){
  const checks=[],errors=[];
  const evidence={status:'RUNNING',scope:'synthetic-data-only',sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,checks,errors};
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:'vi-VN'});
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  const check=(value,message)=>{if(!value)throw Error(message);checks.push(message);};
  async function closeDialogs(){
    for(let i=0;i<6;i++){
      if(!await page.locator('#modal[open]').count())return;
      const close=page.locator('#modal[open] [data-act=close]').first();
      if(!await close.count())throw Error('Unexpected blocking dialog in boot regression');
      await close.click();await page.waitForTimeout(25);
    }
    throw Error('Dialog did not close');
  }
  async function slotState(id){
    return page.evaluate(async id=>{
      const storage=await import('./game/storage.js');
      return{record:await storage.rawSlot(id),writer:await storage.writerStatus(id),active:storage.pref('active'),profiles:window.qaBootProfiles,commits:window.qaBootProfileCommits,quotaAttempts:window.qaBootQuotaAttempts};
    },id);
  }
  async function rawDownload(id){
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#modal [data-act="raw:'+id+'"]').click()]);
    return JSON.parse(await readFile(await download.path(),'utf8'));
  }
  try{
    await page.goto(base+'/#automation',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('main h1'));
    check(await page.locator('.profile strong').textContent()==='Khách vãng lai'&&!await page.locator('#modal[open]').count(),'A new empty account renders the normal guest view without a broken slot dialog.');
    const fixture=await page.evaluate(async()=>{
      const {createCharacter}=await import('./game/engine.js');
      const {stageForLevel}=await import('./game/realm-level.js');
      const {addSlot,setPref}=await import('./game/storage.js');
      const {stats}=await import('./game/stats.js');
      const c=createCharacter({name:'Boot UI Regression',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'boot-ui-fixed'},Date.now());
      c.stage=stageForLevel(2,20);c.realmLevel=20;c.stones='123450';c.training=false;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
      await addSlot(c);setPref('active',c.id);setPref('guide:'+c.id,'done');
      return{id:c.id,name:c.name};
    });
    evidence.fixture=fixture;
    await page.addInitScript(()=>{
      window.qaBootProfiles=[];window.qaBootProfileCommits=[];window.qaBootCommittedSlots=[];window.qaBootQuotaAttempts=0;
      // Observe completion before application callbacks are registered. A later
      // listener could run after their promise microtasks and misreport order.
      const pending=new WeakMap(),transaction=IDBDatabase.prototype.transaction,put=IDBObjectStore.prototype.put;
      IDBDatabase.prototype.transaction=function(...args){
        const tx=transaction.apply(this,args);
        tx.addEventListener('complete',()=>{const id=pending.get(tx);if(id)window.qaBootCommittedSlots.push(id);},{once:true});
        return tx;
      };
      IDBObjectStore.prototype.put=function(value,...args){
        if(this.name==='characters'){
          if(value?.id===sessionStorage.getItem('qa.boot.quota')){
            window.qaBootQuotaAttempts++;
            throw new DOMException('Synthetic quota failure during startup settlement','QuotaExceededError');
          }
          pending.set(this.transaction,value.id);
        }
        return put.call(this,value,...args);
      };
      new MutationObserver(()=>{
        const name=document.querySelector('.profile strong')?.textContent;
        if(name&&!window.qaBootProfiles.includes(name)){
          window.qaBootProfiles.push(name);
          window.qaBootProfileCommits.push({name,committed:window.qaBootCommittedSlots.slice()});
        }
      }).observe(document,{childList:true,subtree:true});
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(name=>document.querySelector('.profile strong')?.textContent===name&&document.querySelector('#optimization-automation-form'),fixture.name);
    await closeDialogs();
    check(await page.locator('.mobile-nav button').count()===5,'Cold mobile boot retains all five primary navigation controls.');
    check(await page.locator('.sidebar .navitem').count()===0,'Cold mobile boot omits the hidden desktop navigation.');
    check(await page.locator('.profile strong').textContent()===fixture.name,'Cold boot profile represents the loaded synthetic character.');
    check(await page.evaluate(name=>qaBootProfiles.includes(name)&&!qaBootProfiles.includes('Khách vãng lai'),fixture.name),'A valid active character reaches first render after settlement without flashing a guest profile.');
    check(await page.evaluate(({name,id})=>qaBootProfileCommits.find(item=>item.name===name)?.committed.includes(id),fixture),'The first active profile is rendered only after its character transaction has committed.');

    await page.locator('#optimization-automation-form [name=periodLimit]').fill('321');
    await page.locator('#optimization-automation-form [name=reserveStones]').fill('77');
    await page.locator('.topbar [data-act=guideOpen]').click();
    await page.locator('#modal[open]').waitFor();
    await page.evaluate(()=>{
      window.qaBootMain=document.querySelector('main');window.qaBootForm=document.querySelector('#optimization-automation-form');
      window.qaBootDialog=document.querySelector('#modal');window.qaBootDialogHtml=window.qaBootDialog.innerHTML;
    });
    const routes=await page.evaluate(async()=>Object.keys((await import('./ui/shell.js')).navs));
    for(const width of [761,760,1366,390]){
      await page.setViewportSize({width,height:844});
      await page.waitForFunction(({width,count})=>innerWidth===width&&document.querySelectorAll('.sidebar .navitem').length===(width>760?count:0),{width,count:routes.length});
      const preserved=await page.evaluate(()=>({
        main:document.querySelector('main')===window.qaBootMain,
        form:document.querySelector('#optimization-automation-form')===window.qaBootForm,
        dialog:document.querySelector('#modal')===window.qaBootDialog&&window.qaBootDialog.open&&window.qaBootDialog.innerHTML===window.qaBootDialogHtml,
        budget:window.qaBootForm.elements.periodLimit.value,
        reserve:window.qaBootForm.elements.reserveStones.value,
        active:document.querySelector('.sidebar [aria-current=page]')?.getAttribute('data-nav')
      }));
      check(preserved.main&&preserved.form&&preserved.dialog&&preserved.budget==='321'&&preserved.reserve==='77','Resize to '+width+'px preserves main, unsaved budget/reserve and the open dialog.');
      if(width>760)check(preserved.active==='automation','Desktop rail restored at '+width+'px marks the current route.');
    }
    await closeDialogs();
    await page.locator('.mobile-nav [data-act=more]').click();
    await page.locator('#modal[open] .listenmenu').waitFor();
    const menuRoutes=await page.locator('#modal .listenmenu [data-nav]').evaluateAll(elements=>elements.map(element=>element.dataset.nav));
    check(JSON.stringify(menuRoutes)===JSON.stringify(routes),'Mobile More exposes every route in the original navigation order.');
    await page.locator('#modal .listenmenu [data-nav=log]').click();
    await page.waitForFunction(()=>location.hash==='#log'&&document.querySelector('main h1')?.textContent==='Nhật ký'&&!document.querySelector('#modal[open]'));
    check(await page.locator('main h1').textContent()==='Nhật ký'&&!await page.locator('#modal[open]').count(),'Mobile More opens a lazy screen and closes its navigation dialog.');
    await page.locator('.mobile-nav [data-act=more]').click();
    await page.locator('#modal[open] [data-act=slots]').click();
    await page.waitForFunction(name=>document.querySelector('#modal[open] .slot')?.textContent.includes(name),fixture.name);
    check((await page.locator('#modal[open] .slot').first().textContent()).includes(fixture.name),'Mobile More retains access to the actual saved character slot.');
    await closeDialogs();
    await page.setViewportSize({width:1366,height:844});
    await page.waitForFunction(()=>document.querySelectorAll('.sidebar .navitem').length>0);
    await page.locator('.sidebar .profile').click();
    await page.waitForFunction(name=>document.querySelector('#modal[open] .slot')?.textContent.includes(name),fixture.name);
    check((await page.locator('#modal[open] .slot').first().textContent()).includes(fixture.name),'Restored desktop profile opens the same character slot.');
    await closeDialogs();

    const peer=await context.newPage();peer.on('pageerror',error=>errors.push(error.message));
    await peer.goto(base+'/#automation',{waitUntil:'domcontentloaded'});
    await peer.waitForFunction(name=>document.querySelector('.profile strong')?.textContent===name&&document.documentElement.dataset.readonly==='true',fixture.name);
    check(await peer.locator('[role=switch]').first().isDisabled(),'A second startup remains read-only when another tab owns the saved character.');
    const owner=await page.evaluate(async id=>(await import('./game/storage.js')).writerStatus(id),fixture.id);
    const follower=await peer.evaluate(async id=>(await import('./game/storage.js')).writerStatus(id),fixture.id);
    check(owner.mine&&!follower.mine,'Startup preserves the existing writer lease instead of taking ownership from another tab.');
    await peer.close();

    const future=await page.evaluate(async()=>{
      const id='boot-future-fixture',record={id,current:{id,saveVersion:999,original:'preserve-this-future-record'},backup:{id,saveVersion:999,original:'preserve-this-future-backup'}};
      await new Promise((resolve,reject)=>{const request=indexedDB.open('tu-tien-phi-thang',3);request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,transaction=db.transaction('characters','readwrite');transaction.objectStore('characters').add(record);transaction.oncomplete=()=>{db.close();resolve();};transaction.onabort=()=>{db.close();reject(transaction.error);};};});
      (await import('./game/storage.js')).setPref('active',id);return record;
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(id=>!!document.querySelector('#modal[open] [data-act="raw:'+id+'"]'),future.id);
    check(await page.locator('.profile strong').textContent()==='Khách vãng lai'&&await page.locator('#modal .slot').count()===2,'An unreadable active save opens the recovery-capable slot chooser alongside valid saves.');
    const preservedFuture=await page.evaluate(async id=>(await import('./game/storage.js')).rawSlot(id),future.id);
    check(JSON.stringify(preservedFuture)===JSON.stringify(future),'Failed active-save validation preserves both original future records byte-for-byte as JSON.');
    const futureState=await slotState(future.id);
    check(!futureState.writer.active&&!futureState.writer.mine&&futureState.active===future.id,'A future-version startup releases only its acquired lease and preserves the active preference.');

    const missing='boot-missing-fixture';
    await page.evaluate(async id=>(await import('./game/storage.js')).setPref('active',id),missing);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(id=>!!document.querySelector('#modal[open] [data-act="choose:'+id+'"]'),fixture.id);
    const missingState=await slotState(missing);
    check(await page.locator('.profile strong').textContent()==='Khách vãng lai'&&missingState.active===missing&&!missingState.writer.active&&missingState.record===undefined,'A missing remembered slot keeps its preference, creates no lease or save, and offers the other valid character.');
    await page.locator('#modal [data-act="choose:'+fixture.id+'"]').click();
    await page.waitForFunction(name=>document.querySelector('.profile strong')?.textContent===name&&document.documentElement.dataset.readonly==='false',fixture.name);
    await closeDialogs();
    const alternateState=await slotState(fixture.id);
    check(alternateState.writer.mine&&alternateState.active===fixture.id,'Choosing an existing valid character from missing-slot recovery acquires its lease and updates the preference after success.');

    const corrupt=await page.evaluate(async()=>{
      const id='boot-corrupt-fixture',record={id,current:{id,saveVersion:8,original:'preserve-corrupt-current'},backup:{id,saveVersion:8,original:'preserve-corrupt-backup'},revision:12};
      await new Promise((resolve,reject)=>{const request=indexedDB.open('tu-tien-phi-thang',3);request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,transaction=db.transaction('characters','readwrite');transaction.objectStore('characters').add(record);transaction.oncomplete=()=>{db.close();resolve();};transaction.onabort=()=>{db.close();reject(transaction.error);};};});
      (await import('./game/storage.js')).setPref('active',id);return record;
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(id=>!!document.querySelector('#modal[open] [data-act="raw:'+id+'"]'),corrupt.id);
    const corruptState=await slotState(corrupt.id);
    check(JSON.stringify(corruptState.record)===JSON.stringify(corrupt)&&!corruptState.writer.active&&!corruptState.writer.mine&&corruptState.active===corrupt.id,'Corrupt current and backup records remain intact, their acquired lease is released, and the active preference is retained.');
    check(JSON.stringify(await rawDownload(corrupt.id))===JSON.stringify(corrupt),'The corrupt-slot recovery action downloads the exact original record.');

    const quota=await page.evaluate(async id=>{
      const storage=await import('./game/storage.js'),source=await storage.rawSlot(id),c=structuredClone(source.current);
      c.id='boot-quota-fixture';c.name='Boot Quota Regression';
      await storage.addSlot(c);storage.setPref('active',c.id);storage.setPref('guide:'+c.id,'done');
      sessionStorage.setItem('qa.boot.quota',c.id);
      return storage.rawSlot(c.id);
    },fixture.id);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(id=>!!document.querySelector('#modal[open] [data-act="raw:'+id+'"]'),quota.id);
    const quotaState=await slotState(quota.id);
    check(quotaState.quotaAttempts===1&&JSON.stringify(quotaState.record)===JSON.stringify(quota),'A quota error during first settlement rolls back both saved copies and the revision.');
    check(!quotaState.writer.active&&!quotaState.writer.mine&&quotaState.active===quota.id&&!quotaState.profiles.includes(quota.current.name),'Quota failure releases the owned lease, retains the preference, and never renders an uncommitted character profile.');
    check(JSON.stringify(await rawDownload(quota.id))===JSON.stringify(quota),'A valid but unwritable active save still exposes an exact raw export in the recovery chooser.');
    await page.evaluate(()=>sessionStorage.removeItem('qa.boot.quota'));
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(name=>document.querySelector('.profile strong')?.textContent===name&&document.documentElement.dataset.readonly==='false',quota.current.name);
    await closeDialogs();
    const retried=await slotState(quota.id);
    check(retried.writer.mine&&retried.record.revision>quota.revision&&retried.commits.find(item=>item.name===quota.current.name)?.committed.includes(quota.id),'A later startup can acquire the released lease and render the character after a successful retry commits.');

    const foreign=await page.evaluate(async()=>{
      const id='boot-foreign-corrupt-fixture',record={id,current:{id,saveVersion:8,original:'foreign-corrupt-current'},backup:{id,saveVersion:8,original:'foreign-corrupt-backup'}};
      await new Promise((resolve,reject)=>{const request=indexedDB.open('tu-tien-phi-thang',3);request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,transaction=db.transaction('characters','readwrite');transaction.objectStore('characters').add(record);transaction.oncomplete=()=>{db.close();resolve();};transaction.onabort=()=>{db.close();reject(transaction.error);};};});
      const storage=await import('./game/storage.js');await storage.acquireWriter(id);storage.setPref('active',id);
      const lease=await new Promise((resolve,reject)=>{const request=indexedDB.open('tu-tien-phi-thang',3);request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,transaction=db.transaction('leases','readonly'),read=transaction.objectStore('leases').get(id);transaction.oncomplete=()=>{db.close();resolve(read.result);};transaction.onabort=()=>{db.close();reject(transaction.error);};};});
      return{record,lease};
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(id=>!!document.querySelector('#modal[open] [data-act="raw:'+id+'"]'),foreign.record.id);
    const foreignState=await slotState(foreign.record.id);
    const foreignLease=await page.evaluate(id=>new Promise((resolve,reject)=>{const request=indexedDB.open('tu-tien-phi-thang',3);request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,transaction=db.transaction('leases','readonly'),read=transaction.objectStore('leases').get(id);transaction.oncomplete=()=>{db.close();resolve(read.result);};transaction.onabort=()=>{db.close();reject(transaction.error);};};}),foreign.record.id);
    check(foreignState.writer.active&&!foreignState.writer.mine&&JSON.stringify(foreignLease)===JSON.stringify(foreign.lease),'Failure to validate a slot owned by another page leaves its foreign lease unchanged.');
    check(JSON.stringify(foreignState.record)===JSON.stringify(foreign.record)&&foreignState.active===foreign.record.id,'Foreign-writer recovery also preserves both raw copies and the remembered slot.');
    check(await page.locator('.profile strong').textContent()==='Khách vãng lai'&&!await page.locator('[data-act=storageTakeover]').count(),'An unreadable foreign-owned slot shows recovery actions without a takeover control for an unloaded character.');
    check(errors.length===0,'No runtime page errors occurred during startup, breakpoint changes or navigation.');
    evidence.status='PASS';
    return checks;
  }catch(error){evidence.status='FAIL';evidence.reason=String(error.stack||error);throw error;}
  finally{await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-boot-regression.json',JSON.stringify(evidence,null,2)+'\n');await context.close();}
}
