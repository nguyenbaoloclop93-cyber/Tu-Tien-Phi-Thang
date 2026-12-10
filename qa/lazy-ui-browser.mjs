// Real browser checks for failure recovery and navigation races introduced by
// loading optional pages/controllers on demand. Synthetic local profiles only.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

export async function runLazyUiBrowser(browser,base='http://127.0.0.1:4193'){
  const checks=[],errors=[],evidence={status:'RUNNING',syntheticOnly:true,sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,checks,errors};
  const check=(value,label)=>{assert(value,label);checks.push(label)};
  const contexts=[];
  async function fixture(context){
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/#log');await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('.pagehead h1'));
    const id=await page.evaluate(async()=>{const {createCharacter}=await import('./game/engine.js'),storage=await import('./game/storage.js');const c=createCharacter({name:'Lazy View · QA',avatar:'son',gender:'Nam',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'lazy-view-only'},Date.now());c.stage=5;c.realmLevel=1;c.qaPreserved={marker:'keep-across-retry'};await storage.addSlot(c);storage.setPref('active',c.id);storage.setPref('guide:'+c.id,'done');return c.id});
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Lazy View · QA'&&!document.querySelector('[data-view-loading]'));
    for(let i=0;i<3&&await page.locator('#modal[open] [data-act=close]').count();i++)await page.locator('#modal[open] [data-act=close]').first().click();
    return {page,id};
  }
  try{
    await mkdir('qa/results',{recursive:true});
    const context=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'});contexts.push(context);
    let failures=0;
    await context.route('**/ui/dao-actions.js*',async route=>{if(failures++===0)await route.abort('failed');else await route.continue()});
    const {page,id}=await fixture(context);
    const before=await page.evaluate(async id=>(await (await import('./game/storage.js')).rawSlot(id)).current,id);
    await page.locator('[data-nav="dao"]').first().click();
    await page.locator('[data-view-loading="dao"] [data-act="pageRetry:dao"]').waitFor();
    check(failures===1,'One real network failure is injected into the cold Dao controller import.');
    check(await page.locator('[data-view-loading="dao"]').getAttribute('aria-busy')==='false','The failed route shows a completed error state and a visible retry control.');
    await context.unroute('**/ui/dao-actions.js*');
    await page.locator('[data-act="pageRetry:dao"]').click();
    await page.locator('#dao-search').waitFor({timeout:10000});
    check(!await page.locator('[data-view-loading]').count()&&await page.evaluate(()=>location.hash)==='#dao','The advertised retry recovers the real Dao page after the network is restored.');
    const after=await page.evaluate(async id=>(await (await import('./game/storage.js')).rawSlot(id)).current,id);
    check(after.id===before.id&&after.saveVersion===before.saveVersion&&JSON.stringify(after.inventory)===JSON.stringify(before.inventory)&&after.qaPreserved.marker==='keep-across-retry','Lazy-module failure and retry preserve character identity, inventory and unknown extension data.');
    await page.locator('[data-act="daoTab:roots"]').first().click();await page.locator('[data-act="daoOp:calm::"]').click();
    await page.locator('#modal [data-act=daoConfirm]').waitFor();
    check(await page.locator('#modal').getAttribute('open')!==null,'A recovered lazy controller can open the actual Dao action dialog.');
    await page.locator('#modal [data-act=close]').click();
    await context.close();contexts.pop();

    const raceContext=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'});contexts.push(raceContext);
    let release,blockedResolve;const blocked=new Promise(resolve=>{blockedResolve=resolve});
    await raceContext.route('**/ui/trade-views.js*',async route=>{await new Promise(resolve=>{release=resolve;blockedResolve()});await route.continue()});
    const race=await fixture(raceContext);
    await race.page.locator('[data-nav="professions"]').first().click();
    await Promise.race([blocked,new Promise((_,reject)=>setTimeout(()=>reject(Error('Expected trade-view network request was not observed')),8000))]);
    await race.page.locator('[data-nav="log"]').first().click();
    release();await race.page.evaluate(async()=>{await import('./ui/trade-views.js')});
    await race.page.waitForFunction(()=>location.hash==='#log'&&document.querySelector('.pagehead h1')?.textContent==='Nhật ký'&&!document.querySelector('[data-view-loading]'));
    check(true,'A delayed former route does not overwrite the log page selected while it was loading.');
    check(errors.length===0,'Handled module failure, recovery and the navigation race produce no unhandled JavaScript errors.');
    evidence.status='PASS';await writeFile('qa/results/lazy-ui-browser.json',JSON.stringify(evidence,null,2));return checks;
  }catch(error){evidence.status='FAIL';evidence.error=String(error.stack||error);await writeFile('qa/results/lazy-ui-browser.json',JSON.stringify(evidence,null,2));throw error}
  finally{for(const context of contexts)await context.close()}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.TTPT_LAZY_UI_PORT||4193),base='http://127.0.0.1:'+port,server=spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{stdio:'ignore'});let browser;
  try{let ready=false;for(let n=0;n<80;n++){try{if((await fetch(base+'/access-check.json')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}if(!ready)throw Error('Lazy UI QA server did not start');browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const checks=await runLazyUiBrowser(browser,base);console.log('Lazy UI Chromium QA PASS',checks.length,'checks')}
  catch(error){console.error(error);process.exitCode=1}
  finally{await browser?.close();server.kill('SIGTERM')}
}
