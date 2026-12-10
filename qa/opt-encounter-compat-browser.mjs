// Synthetic-only regression for UUID-based V0.4.5 encounters and real IndexedDB.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';

async function runtimeDigest(){
 const hash=createHash('sha256');
 async function walk(dir){for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else if(file.endsWith('.js'))hash.update(file+'\0').update(await readFile(file))}}
 await walk('dist/game');return hash.digest('hex');
}
export async function runOptEncounterCompatibility(browser,base='http://127.0.0.1:4196'){
 const evidence={status:'RUNNING',syntheticOnly:true,sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,runtimeSha256:await runtimeDigest(),driverSha256:createHash('sha256').update(await readFile(new URL(import.meta.url))).digest('hex'),browser:await browser.version(),checks:[]};
 const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();
 try{
  // A same-origin inert document keeps the game UI and passive settlement out
  // of the fixture while exercising the production storage modules directly.
  await page.goto(base+'/manifest.webmanifest');
  const result=await page.evaluate(async()=>{
   const {bindAccount,accountStore}=await import('/scope.js');bindAccount({site:'tu-tien-phi-thang',scope:'d'.repeat(64),legacy:false});
   const s=await import('/game/storage.js'),{createCharacter}=await import('/game/engine.js'),{ensureOptimization,dayAt}=await import('/game/optimization/state.js'),{stableHash,encounterOffers}=await import('/game/optimization/deterministic.js'),{ENCOUNTER_KINDS}=await import('/game/optimization/catalog.js'),{chooseDailyEncounter}=await import('/game/optimization/events.js');
   const checks=[],check=(value,label)=>{if(!value)throw Error(label);checks.push(label)},T=1733000000000;
   function legacy(id){
    const c=createCharacter({name:'Legacy IndexedDB QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'legacy-encounter-synthetic',difficulty:'normal'},T);c.id=id;c.gameVersion='0.4.5-alpha.1';c.stones='100';ensureOptimization(c);
    const day=dayAt(T),kinds=Object.keys(ENCOUNTER_KINDS);
    for(let i=0;i<20;i++){
     c.id=id+'-'+i;const seed=stableHash(c.seed+'/'+c.id+'/daily/'+day);
     const offers=Array.from({length:3},(_,index)=>({id:day+':'+index,index,kind:kinds[(seed%kinds.length+(seed&1?1:5)*index)%kinds.length],claimed:index<2,choice:index===0?'accept':index===1?'decline':null}));
     if(offers.some((x,i)=>x.kind!==encounterOffers(c,day)[i].kind)){c.optimization.encounters={day,offers};return c}
    }
    throw Error('No differentiating synthetic identity');
   }
   const resources=c=>JSON.stringify([c.stones,c.qi,c.inventory,c.dao.mind,c.rng]);
   const addedRaw=legacy('legacy-added'),addedText=JSON.stringify(addedRaw),added=await s.addSlot(addedRaw),addArchives=await s.preservedSlots(added.id);
   check(addArchives.length===1&&addArchives[0].reason==='migration'&&JSON.stringify(addArchives[0].record.current)===addedText,'addSlot archives exact legacy raw before binding provenance');
   check(resources(added)===resources(addedRaw),'addSlot migration grants no resources');
   const db=await new Promise((resolve,reject)=>{const req=indexedDB.open(accountStore());req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
   try{
    const put=row=>new Promise((resolve,reject)=>{const tx=db.transaction('characters','readwrite');tx.objectStore('characters').put(row);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
    const original=legacy('legacy-existing'),row={id:original.id,current:original,backup:structuredClone(original),revision:5,extraEnvelope:{keep:true}},originalText=JSON.stringify(row);await put(row);
    const first=await s.editSlot(original.id,()=>{}),history=await s.preservedSlots(original.id);
    check(!first.recovered&&history.length===1&&history[0].reason==='migration'&&JSON.stringify(history[0].record)===originalText,'first existing-slot write archives exact current/backup/envelope rather than recovering stale backup');
    check(first.c.optimization.encounters.legacySeed.sourceId===original.id&&JSON.stringify(first.c.optimization.encounters.offers)===JSON.stringify(original.optimization.encounters.offers)&&resources(first.c)===resources(original),'first write preserves offers, claims and balances');
    await s.editSlot(original.id,()=>{});check((await s.preservedSlots(original.id)).length===1,'second write does not repeat the legacy migration archive');
    const failed=legacy('legacy-failed'),failedRow={id:failed.id,current:failed,backup:structuredClone(failed),revision:1};await put(failedRow);
    let rejected=false;try{await s.editSlot(failed.id,c=>{c.stones='-1'})}catch{rejected=true}
    check(rejected&&JSON.stringify(await s.rawSlot(failed.id))===JSON.stringify(failedRow)&&(await s.preservedSlots(failed.id)).length===0,'failed mutation rolls back both migration archive and character atomically');
    const sourceText='\uFEFF  '+originalText+'\n',copy=await s.importSlot(sourceText),copyArchive=(await s.preservedSlots(copy.id))[0];
    check(copy.id!==original.id&&copy.optimization.encounters.legacySeed.sourceId===original.id&&JSON.stringify(copy.optimization.encounters.offers)===JSON.stringify(original.optimization.encounters.offers),'real importSlot changes UUID while retaining exact legacy decisions');
    check(copyArchive.reason==='import-original'&&copyArchive.sourceText===sourceText&&JSON.stringify(copyArchive.record)===originalText,'real import preserves original source text including BOM and whitespace');
    const before=resources(copy),prior=copy.optimization.encounters.offers[0].id,remaining=copy.optimization.encounters.offers[2].id;
    const duplicate=await s.editSlot(copy.id,c=>chooseDailyEncounter(c,prior,'accept',T));check(duplicate.value.duplicate&&resources(duplicate.c)===before,'claimed legacy offer remains a duplicate after import');
    const claim=await s.editSlot(copy.id,c=>chooseDailyEncounter(c,remaining,'accept',T));
    const afterClaim=resources(claim.c),replay=await s.editSlot(copy.id,c=>chooseDailyEncounter(c,remaining,'accept',T));check(!claim.value.duplicate&&replay.value.duplicate&&resources(replay.c)===afterClaim,'unclaimed legacy offer grants once through real persisted transactions');
    return {checks,copyId:copy.id,afterClaim,sourceId:original.id};
   }finally{db.close()}
  });
  evidence.checks=result.checks;
  await page.reload();
  const reload=await page.evaluate(async data=>{
   const {bindAccount}=await import('/scope.js');bindAccount({site:'tu-tien-phi-thang',scope:'d'.repeat(64),legacy:false});
   const s=await import('/game/storage.js'),{chooseDailyEncounter}=await import('/game/optimization/events.js');
   const c=s.readSave((await s.rawSlot(data.copyId)).current),before=JSON.stringify(c),offer=c.optimization.encounters.offers[2],result=chooseDailyEncounter(c,offer.id,'accept',1733000000000);
   return result.duplicate&&JSON.stringify(c)===before&&c.optimization.encounters.legacySeed.sourceId===data.sourceId&&JSON.stringify([c.stones,c.qi,c.inventory,c.dao.mind,c.rng])===data.afterClaim;
  },result);
  assert(reload,'Reload changed the imported legacy day or replayed a reward');evidence.checks.push('document reload preserves source binding and cannot replay the claimed offer');
  assert.equal(await runtimeDigest(),evidence.runtimeSha256,'Game runtime changed during the scenario');evidence.checks.push('runtime source remained unchanged throughout the scenario');
  evidence.status='PASS';return evidence;
 }catch(error){evidence.status='FAIL';evidence.error=String(error.stack||error);throw error}
 finally{await mkdir('qa/results',{recursive:true});await writeFile('qa/results/opt-encounter-compat-browser.json',JSON.stringify(evidence,null,2));await context.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 let chromium;try{({chromium}=await import('playwright-core'))}catch{({chromium}=await import(pathToFileURL(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright-core/index.mjs')).href))}
 const port=Number(process.env.TTPT_ENCOUNTER_QA_PORT||4196),base='http://127.0.0.1:'+port,server=spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{stdio:'ignore'});let browser;
 try{
  let ready=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/manifest.webmanifest')).ok){ready=true;break}}catch{}await new Promise(resolve=>setTimeout(resolve,100))}if(!ready)throw Error('Encounter QA preview did not start');
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
  const evidence=await runOptEncounterCompatibility(browser,base);console.log('Legacy encounter IndexedDB QA PASS',evidence.checks.length,'checks',evidence.runtimeSha256);
 }catch(error){console.error(error);process.exitCode=1}
 finally{await browser?.close();server.kill('SIGTERM')}
}
