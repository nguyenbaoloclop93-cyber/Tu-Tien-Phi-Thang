// Runs inherited OPT suites which the old consolidated workflow did not invoke.
// All contexts are temporary; no public deployment or player save is touched.
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {runOptUiBrowser} from './opt-ui-browser.mjs';
import {runOptStorageBrowser} from './opt-storage-browser.mjs';
import {runOptInteractionBrowser} from './opt-interaction-browser.mjs';
import {runOptPwaUpdateBrowser} from './opt-pwa-update.mjs';
import {runBrowserAsyncWaitProof} from './browser-async-wait-proof.mjs';
const base='http://127.0.0.1:4185';
const server=spawn(process.execPath,['scripts/preview.mjs','--port','4185'],{stdio:'ignore'});
const result={sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,syntheticOnly:true,status:'IN_PROGRESS',node:process.version,suites:[]};
let browser;
try{
  for(let n=0;n<100;n++){
    if(server.exitCode!==null)throw Error('Synthetic QA server exited before readiness');
    try{if((await fetch(base+'/access-check.json')).ok)break;}catch{}
    if(n===99)throw Error('Synthetic QA server did not become ready');
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  const executablePath=process.env.CHROME_PATH;if(!executablePath)throw Error('Set CHROME_PATH to installed Chromium');
  browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});result.browser=await browser.version();
  // Harness regression is reported separately from the 186 gameplay checks.
  const proofStarted=Date.now();
  try{
    const proof=await runBrowserAsyncWaitProof(browser);
    result.harness={id:'async-predicate-polling',status:proof.status,checks:proof.checks.length,playwright:proof.playwright,durationMs:Date.now()-proofStarted};
  }catch(error){result.harness={id:'async-predicate-polling',status:'FAIL',error:String(error.stack||error)};throw error}
  for(const [id,run] of [['opt-ui',runOptUiBrowser],['opt-storage',runOptStorageBrowser],['opt-interaction',runOptInteractionBrowser],['opt-pwa-update',runOptPwaUpdateBrowser]]){
    const started=Date.now(),checks=await run(browser,base);result.suites.push({id,status:'PASS',checks:checks.length,durationMs:Date.now()-started});
  }
  result.status='PASS';
}catch(error){result.status='FAIL';result.error=String(error.stack||error);process.exitCode=1;}
finally{
  await browser?.close();server.kill('SIGTERM');await mkdir('qa/results',{recursive:true});
  await writeFile('qa/results/v050-inherited-opt-browser.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
