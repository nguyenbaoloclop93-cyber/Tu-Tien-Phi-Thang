// Focused browser proof for awaited predicate polling. No game/player data.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {waitForAsync} from './browser-async-wait.mjs';

export async function runBrowserAsyncWaitProof(browser,playwrightVersion){
const version=playwrightVersion||JSON.parse(await readFile(createRequire(import.meta.url).resolve('playwright-core/package.json'),'utf8')).version;
const report={status:'RUNNING',kind:'QA_HARNESS_REGRESSION',syntheticOnly:true,sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,playwright:version,node:process.version,checks:[],upstream:{}};
const check=(label,ok)=>{assert(ok,label);report.checks.push(label)};
const context=await browser.newContext();
try{
 report.browser=await browser.version();
 const page=await context.newPage();await page.goto('about:blank');
 await page.evaluate(()=>{window.__calls=0});
 const premature=await page.waitForFunction(async()=>++window.__calls>=3,null,{timeout:1000});
 report.upstream={resolvedValue:await premature.jsonValue(),calls:await page.evaluate(()=>window.__calls)};
 await premature.dispose();
 check('Pinned Playwright demonstrates premature resolution of an async false predicate.',report.upstream.resolvedValue===false&&report.upstream.calls===1);

 await page.evaluate(()=>{window.__calls=0});
 check('Awaited polling continues through two false results and preserves the predicate argument.',await waitForAsync(page,async target=>++window.__calls>=target,3,{timeout:1000})===true&&await page.evaluate(()=>window.__calls)===3);

 await page.evaluate(()=>{window.__ready=false;window.__calls=0;setTimeout(()=>{window.__ready=true},90)});
 await waitForAsync(page,async()=>{window.__calls++;return window.__ready},null,{timeout:1000});
 check('A delayed browser condition is actually true before the helper resolves.',await page.evaluate(()=>window.__ready&&window.__calls>1));

 await page.evaluate(()=>{window.__calls=0});
 await assert.rejects(waitForAsync(page,async()=>{window.__calls++;throw Error('sentinel-runtime-error')},null,{timeout:1000}),/sentinel-runtime-error/);
 check('Predicate runtime errors propagate immediately without being retried or swallowed.',await page.evaluate(()=>window.__calls)===1);

 await assert.rejects(waitForAsync(page,async()=>false,null,{timeout:80}),error=>error.name==='TimeoutError');
 check('An async predicate that remains false fails with a bounded timeout.',true);
 await assert.rejects(waitForAsync(page,async()=>new Promise(()=>{}),null,{timeout:80}),error=>error.name==='TimeoutError');
 check('The timeout also bounds a browser predicate that never settles.',true);

 await page.evaluate(()=>{window.__calls=0});
 check('An explicit zero timeout retains unbounded-wait semantics until a real true result.',await waitForAsync(page,async()=>++window.__calls>=3,null,{timeout:0})===true&&await page.evaluate(()=>window.__calls)===3);

 await page.evaluate(()=>{window.__calls=0});
 const started=performance.now();await waitForAsync(page,async()=>++window.__calls>=3,null,{timeout:1000,polling:40});
 check('An explicit polling interval is observed between awaited false results.',performance.now()-started>=75&&await page.evaluate(()=>window.__calls)===3);
 report.helperSha256=createHash('sha256').update(await readFile(new URL('./browser-async-wait.mjs',import.meta.url))).digest('hex');
 report.status='PASS';
}catch(error){report.status='FAIL';report.error=String(error.stack||error);throw error}
finally{
 await context.close();await mkdir('qa/results',{recursive:true});await writeFile('qa/results/browser-async-wait-proof.json',JSON.stringify(report,null,2));
}
return report;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const modulePath=process.argv[2]?path.resolve(process.argv[2]):createRequire(import.meta.url).resolve('playwright-core');
 const dependency=JSON.parse(await readFile(path.join(path.dirname(modulePath),'package.json'),'utf8'));
 const loaded=await import(pathToFileURL(modulePath).href),{chromium}=loaded.default||loaded;
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{console.log(JSON.stringify(await runBrowserAsyncWaitProof(browser,dependency.version)))}
 catch(error){console.error(error);process.exitCode=1}
 finally{await browser.close()}
}
