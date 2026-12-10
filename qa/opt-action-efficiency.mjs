// Pre-registered synthetic UX workload: ten genuine 30-second calming sessions.
// Measure trusted browser clicks, including all navigation and automation setup.
// No post-fixture direct state writes or estimated click counts are used.
import {waitForAsync} from './browser-async-wait.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const WORKLOAD=Object.freeze({id:'ten-calming-sessions-v1',sessions:10,sessionMs:30000,initial:{resolve:40,mind:40,demons:100,training:false,stage:5,realmLevel:1},goal:{resolve:60,mind:60,demons:0},autoId:'AUTO-03',autoTarget:60,clockStepMs:5000});
async function digest(){const h=createHash('sha256');async function walk(dir){for(const d of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const p=dir+'/'+d.name;if(d.isDirectory())await walk(p);else if(/\.(js|css|html|webmanifest)$/.test(p))h.update(p+'\0').update(await readFile(p))}}await walk('dist');return h.digest('hex')}

export async function runOptActionEfficiency(browser,base='http://127.0.0.1:4189') {
  const evidence={status:'RUNNING',syntheticOnly:true,kind:'CONTROLLED_UX_NOT_NATURAL_PROGRESSION',workload:WORKLOAD,sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,runtimeSha256:await digest(),browser:await browser.version(),node:process.version,runs:{},checks:[],limitations:[
    'One representative repeated calming workflow with a prepared synthetic character, not a claim about all 24 actions or every player.',
    'The manual path uses the existing one-click preparationCalm shortcut on the cultivation screen, not the more expensive Dao confirmation-dialog path. Both paths use the same candidate runtime and gameplay rules.',
    'Common synthetic character creation is outside both measurements. Navigation, toggles, confirmations, and any encountered dialog dismissal after measurement begins are included.',
    'The automatic primary workload maintains the configured target with the master enabled. An actual additional master-off click is measured separately as a stop-after-goal sensitivity.',
    'Time is advanced in five-second Playwright clock steps through the real app timers. No gameplay fields are edited after the identical initial fixtures.'
  ]};
  const check=(ok,label)=>{assert(ok,label);evidence.checks.push(label)};
  await mkdir('qa/results',{recursive:true});
  try{
    for(const mode of ['manual','automatic']){
      const context=await browser.newContext({viewport:{width:1366,height:900},locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',serviceWorkers:'block'}),page=await context.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      const output={mode,errors,clockAdvancedMs:0,interactions:[],setupClicks:0,workloadClicks:0};
      evidence.runs[mode]=output;
      try{
        await page.clock.install({time:new Date('2026-01-06T01:00:00Z')});
        await page.goto(base+'/');await page.waitForFunction(()=>document.documentElement.dataset.gate==='open'&&document.querySelector('.pagehead h1'));
        const fixture=await page.evaluate(async workload=>{
          const {createCharacter,stats}=await import('./game/engine.js'),storage=await import('./game/storage.js');
          const c=createCharacter({name:'Đạo Tâm · UX QA',avatar:'son',gender:'Nam',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'same-ten-calming-sessions'},Date.now());
          Object.assign(c,{stage:workload.initial.stage,realmLevel:workload.initial.realmLevel,training:false});
          Object.assign(c.dao,{resolve:workload.initial.resolve,mind:workload.initial.mind,demons:workload.initial.demons});
          c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
          await storage.addSlot(c);storage.setPref('active',c.id);storage.setPref('guide:'+c.id,'done');
          const a=c.optimization.automation;
          return {id:c.id,seed:c.seed,stage:c.stage,realmLevel:c.realmLevel,training:c.training,heart:{resolve:c.dao.resolve,mind:c.dao.mind,demons:c.dao.demons},defaultsEnabled:Object.entries(a.actions).filter(([,a])=>a.enabled).map(([id])=>id),automationTarget:a.actions['AUTO-03'].options.target,preservedConfiguration:{offline:a.offline,budget:a.budget,weights:a.weights,options:Object.fromEntries(Object.entries(a.actions).map(([id,x])=>[id,x.options]))},resources:{stones:c.stones,qi:c.qi,inventory:c.inventory}};
        },WORKLOAD);
        output.fixture=fixture;
        await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Đạo Tâm · UX QA');
        for(let i=0;i<3&&await page.locator('#modal[open] [data-act=close]').count();i++)await page.locator('#modal[open] [data-act=close]').first().click();
        const read=()=>page.evaluate(async id=>(await (await import('./game/storage.js')).rawSlot(id)).current,fixture.id);
        const advance=async()=>{await page.clock.runFor(WORKLOAD.clockStepMs);output.clockAdvancedMs+=WORKLOAD.clockStepMs;await read()};
        await page.evaluate(()=>{
          window.__optUx={phase:'setup',events:[]};
          document.addEventListener('click',event=>{if(!event.isTrusted)return;const button=event.target.closest('[data-act],[data-nav],button,input,select,a');window.__optUx.events.push({type:'click',phase:window.__optUx.phase,tag:button?.tagName||event.target.tagName,command:button?.dataset.act||button?.dataset.nav||null,label:button?.textContent?.trim().slice(0,100)||'',at:Date.now()})},true);
        });
        if(mode==='manual'){
          await page.locator('[data-nav="cultivate"]').first().click();
          await page.evaluate(()=>{window.__optUx.phase='workload'});
          for(let round=1;round<=WORKLOAD.sessions;round++){
            await page.locator('[data-act="preparationCalm"]').click();
            await waitForAsync(page,async id=>(await (await import('./game/storage.js')).rawSlot(id)).current.dao.study?.type==='calm',fixture.id);
            let complete=false;
            for(let step=0;step<10;step++){await advance();if((await read()).dao.study===null){complete=true;break}}
            check(complete,'Manual calm session '+round+' completed through actual game timers.');
          }
        }else{
          check(fixture.automationTarget===WORKLOAD.autoTarget,'Automatic target uses the existing default 60; the workload was not retuned.');
          await page.locator('[data-nav="automation"]').first().click();
          await page.locator('#optimization-automation-form').waitFor();
          if(await page.locator('[data-act="o:calmSetup"]').count()){
            output.setupPath='reviewed-calm-preset';
            await page.locator('[data-act="o:calmSetup"]').click();
            await page.locator('#optimization-calm-form').waitFor();
            check(/Tắt cả 23 chức năng/.test(await page.locator('#modal[open]').innerText()),'The real quick-setup review explicitly discloses disabling all 23 other actions.');
            await page.locator('#optimization-calm-form button[type=submit]').click();
            await page.locator('#optimization-calm-form').waitFor({state:'hidden'});
          }else{
            output.setupPath='individual-action-toggles';
            for(const id of fixture.defaultsEnabled)await page.locator('[data-act="o:toggle:'+id+':0"]').click();
            await page.locator('[data-act="o:toggle:AUTO-03:1"]').click();
            await page.locator('[data-act="o:master:1"]').click();
          }
          await waitForAsync(page,async id=>{const a=(await (await import('./game/storage.js')).rawSlot(id)).current.optimization.automation;return a.enabled&&Object.entries(a.actions).every(([key,x])=>x.enabled===(key==='AUTO-03'))},fixture.id);
          const a=(await read()).optimization.automation;
          assert.deepEqual({offline:a.offline,budget:a.budget,weights:a.weights,options:Object.fromEntries(Object.entries(a.actions).map(([id,x])=>[id,x.options]))},fixture.preservedConfiguration,'Automation setup preserves every budget, reserve, target, weight and offline setting');
          check(true,'Measured setup preserves all budgets, reserves, action options, weights and the existing offline choice.');
          await page.evaluate(()=>{window.__optUx.phase='workload'});
          let complete=false;
          for(let step=0;step<100;step++){
            await advance();const c=await read();
            if(c.dao.resolve>=WORKLOAD.goal.resolve&&c.dao.mind>=WORKLOAD.goal.mind&&c.dao.demons===0&&c.dao.study===null){complete=true;break}
          }
          check(complete,'The real OPT scheduler reaches the same calming target with no repeated user actions.');
        }
        const c=await read();
        output.final={resolve:c.dao.resolve,mind:c.dao.mind,demons:c.dao.demons,foundation:c.dao.foundation,perfectStage:c.dao.perfectStage??null,training:c.training,stones:c.stones,qi:c.qi,inventory:c.inventory,rng:c.rng,hp:c.hp,mp:c.journey.mp};
        output.completedSessions=c.logs.filter(x=>x.text.startsWith('Tĩnh tâm viên mãn')).length;
        output.automaticExecutions=c.optimization.automation.actions['AUTO-03'].count;
        output.interactions=await page.evaluate(()=>window.__optUx.events);
        output.setupClicks=output.interactions.filter(x=>x.phase==='setup').length;
        output.workloadClicks=output.interactions.filter(x=>x.phase==='workload').length;
        output.totalClicks=output.interactions.length;
        check(output.completedSessions===WORKLOAD.sessions,mode+' completed exactly ten calming sessions.');
        check(output.final.resolve===60&&output.final.mind===60&&output.final.demons===0,mode+' reached the pre-registered heart-state target exactly.');
        check(errors.length===0,mode+' produced no unhandled JavaScript errors.');
        await page.screenshot({path:'qa/results/opt-action-efficiency-'+mode+'.png',fullPage:false});
        if(mode==='automatic'){
          const autoState=c.optimization.automation;
          check(output.automaticExecutions===10&&Object.entries(autoState.actions).every(([id,a])=>id==='AUTO-03'||a.count===0),'Only the configured calming action executed, exactly ten times.');
          await page.evaluate(()=>{window.__optUx.phase='optional-stop'});
          await page.locator('[data-act="o:master:0"]').click();
          await waitForAsync(page,async id=>!(await (await import('./game/storage.js')).rawSlot(id)).current.optimization.automation.enabled,fixture.id);
          output.withStopInteractions=await page.evaluate(()=>window.__optUx.events);
          output.withStopClicks=output.withStopInteractions.length;
        }
      }finally{await context.close()}
    }
    assert.deepEqual(evidence.runs.manual.final,evidence.runs.automatic.final,'Both actual UI paths must produce equivalent accepted gameplay outputs');
    check(true,'Manual and automatic heart state, foundation, inventory, resources, training and RNG outcomes match.');
    const manual=evidence.runs.manual.totalClicks,automatic=evidence.runs.automatic.totalClicks;
    evidence.measurement={manualClicks:manual,automaticClicks:automatic,setupIncluded:true,reduction:1-automatic/manual,requiredReduction:.60,status:1-automatic/manual>=.60?'PASS':'FAIL'};
    evidence.optionalStopSensitivity={automaticWithStopClicks:evidence.runs.automatic.withStopClicks,reduction:1-evidence.runs.automatic.withStopClicks/manual,status:1-evidence.runs.automatic.withStopClicks/manual>=.60?'PASS':'FAIL'};
    evidence.amortizationInference={measured:false,assumptions:'Manual route one navigation plus one click/session; identical auto configuration reused without new settings; goal may vary and this longer scenario was not executed.',sessionsFor60Percent:Math.max(1,Math.ceil(automatic/.4-1)),sessionsWithOptionalStopFor60Percent:Math.max(1,Math.ceil(evidence.runs.automatic.withStopClicks/.4-1))};
    check(await digest()===evidence.runtimeSha256,'Runtime source remained unchanged during both measured workflows.');
    evidence.status=evidence.measurement.status;
    await writeFile('qa/results/opt-action-efficiency.json',JSON.stringify(evidence,null,2));
    return evidence;
  }catch(error){evidence.status='FAIL';evidence.error=String(error.stack||error);await writeFile('qa/results/opt-action-efficiency.json',JSON.stringify(evidence,null,2));throw error}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.TTPT_OPT_ACTION_PORT||4189),base='http://127.0.0.1:'+port,server=spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{stdio:'ignore'});let browser;
  try{
    let ready=false;for(let n=0;n<80;n++){try{if((await fetch(base+'/access-check.json')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}if(!ready)throw Error('Action-efficiency QA server did not start');
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
    const evidence=await runOptActionEfficiency(browser,base);console.log(JSON.stringify({status:evidence.status,measurement:evidence.measurement,optionalStopSensitivity:evidence.optionalStopSensitivity,checks:evidence.checks.length}));if(evidence.status!=='PASS')process.exitCode=1;
  }catch(error){console.error(error);process.exitCode=1}
  finally{await browser?.close();server.kill('SIGTERM')}
}
