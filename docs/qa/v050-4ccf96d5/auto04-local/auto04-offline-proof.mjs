// Supplemental LOCAL proof. Synthetic fixtures only; never a CI or natural-economy claim.
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const ROOT=path.resolve(process.argv[2]||path.join(HERE,'../ttpt-v050'));
const PW=path.resolve(process.argv[3]||path.join(HERE,'../playwright-1.56.1/package/index.mjs'));
const SOURCE='4ccf96d5e8a4ab217036884f056464a06aff50f4';
const EXPECTED_GAME='3821daa11e51128de05703ae3379e75128a115e0e8641da7943b1972912e89ee';
const EXPECTED_RUNTIME='28197d27a29c47375d9e66811488c2854d4305c99993ecde884a68e1d73f2437';
const sha=value=>createHash('sha256').update(value).digest('hex');
const config={start:Date.parse('2026-01-06T01:00:00Z'),absenceMs:15*60000,fineSliceMs:17000,target:3,realm:3,foundation:1,resolve:0,mind:0};
const cases=[{id:'one-shot',mode:'once'},{id:'fine-slices',mode:'fine'},{id:'production-settle',mode:'settle'},{id:'offline-opt-out',mode:'settle',offlineEnabled:false},{id:'insufficient-realm',mode:'settle',realm:0}];
async function digest(gameOnly){
 const hash=createHash('sha256');
 async function walk(relative){for(const entry of (await readdir(path.join(ROOT,relative),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  const key=relative+'/'+entry.name;
  if(entry.isDirectory())await walk(key);
  else if(entry.isFile()&&(gameOnly?key.endsWith('.js'):/\.(js|css|html|webmanifest)$/.test(key)))hash.update(key+'\0').update(await readFile(path.join(ROOT,key)));
 }}
 await walk(gameOnly?'dist/game':'dist');return hash.digest('hex');
}
const report={status:'RUNNING',scope:'LOCAL_SUPPLEMENTAL_SYNTHETIC_AUTO04_OFFLINE',ciExecuted:false,naturalProgression:false,sourceCommit:SOURCE,
 sourceBinding:{method:'Exact runtime digests matched to downloaded and SHA256-verified source4cc CI artifacts',ciRun:48462834195,
  gameEvidence:path.resolve(HERE,'../ci-readonly-48462834195/16362191097/opt-encounter-compat-browser.json'),
  runtimeEvidence:path.resolve(HERE,'../ci-readonly-48462834195/16360894664/sect-browser.json'),
  expectedGameRuntimeSha256:EXPECTED_GAME,expectedRuntimeSha256:EXPECTED_RUNTIME,
  gameHashScope:'dist/game .js, localeCompare paths + NUL + file bytes',runtimeHashScope:'dist .js/.css/.html/.webmanifest, localeCompare paths + NUL + file bytes'},
 runtimeRoot:ROOT,scriptSha256:sha(await readFile(fileURLToPath(import.meta.url))),node:process.version,config,configSha256:sha(JSON.stringify(config)),cases:[],checks:[],
 command:'CHROME_PATH=/tmp/chromium node '+fileURLToPath(import.meta.url)+' '+ROOT+' '+PW,
 limitations:['Local supplemental proof executed after CI source4cc; the original 24-action matrix and CI results are not relabeled.',
 'Prepared synthetic realm/foundation/heart-state fixture; no claim of natural player progression or economy balance.',
 'Tests AUTO-04 in isolation over a 15-minute absence, below the existing offline cap; no cross-action priority, full-cap or long-soak claim.',
 'The static localhost transport serves unchanged runtime bytes. The game UI is not initialized; production engine, storage and settlement modules run directly in isolated real Chromium IndexedDB contexts.',
 'Full character parity excludes presentation logs only. Backward-time checks additionally permit the intended clockWarn flag; all reward/progress/automation state must remain unchanged.']};
const check=(value,label)=>{assert(value,label);report.checks.push(label)};
let browser,server;
try{
 await mkdir(path.join(HERE,'states'),{recursive:true});
 const [gameEvidence,runtimeEvidence]=await Promise.all([report.sourceBinding.gameEvidence,report.sourceBinding.runtimeEvidence].map(p=>readFile(p,'utf8').then(JSON.parse)));
 assert.equal(gameEvidence.sourceCommit,SOURCE);assert.equal(gameEvidence.runtimeSha256,EXPECTED_GAME);
 assert.equal(runtimeEvidence.sourceCommit,SOURCE);assert.equal(runtimeEvidence.runtimeSha256,EXPECTED_RUNTIME);
 report.gameRuntimeSha256Before=await digest(true);report.runtimeSha256Before=await digest(false);
 check(report.gameRuntimeSha256Before===EXPECTED_GAME&&report.runtimeSha256Before===EXPECTED_RUNTIME,'Runtime bytes match the actual source4cc CI evidence before execution.');
 const dependency=JSON.parse(await readFile(path.join(path.dirname(PW),'package.json'),'utf8'));report.playwright=dependency.version;
 const loaded=await import(pathToFileURL(PW).href),{chromium}=loaded.default||loaded;
 server=http.createServer(async(req,res)=>{
  try{
   const pathname=new URL(req.url,'http://localhost').pathname;
   if(pathname==='/proof.html'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><meta charset="utf-8"><title>Synthetic AUTO-04 proof</title>');return}
   const key=decodeURIComponent(pathname.slice(1)),file=path.resolve(ROOT,'dist',key),allowed=path.resolve(ROOT,'dist')+path.sep;
   if(!file.startsWith(allowed)||key.startsWith('server/')||key.includes('..')){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(file));
  }catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});report.browser=await browser.version();
 const finals={};
 for(const spec of cases){
  const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try{
   await page.goto(base+'/proof.html');
   const result=await page.evaluate(async({spec,config})=>{
    const {bindAccount}=await import('/scope.js');bindAccount({site:'tu-tien-phi-thang',scope:'c'.repeat(64),legacy:false});
    const storage=await import('/game/storage.js'),{createCharacter,advance,stats}=await import('/game/engine.js');
    const {settleSlot}=await import('/game/settle.js'),{stageForLevel}=await import('/game/realm-level.js');
    const {foundationTrainingInfo}=await import('/game/heart-trials.js'),opt=await import('/game/optimization/index.js');
    const {syncCollections}=await import('/game/expansion/codex.js'),{syncGrades}=await import('/game/trades/effects.js');
    const checks=[],trace=[],check=(value,label)=>{if(!value)throw Error(label);checks.push(label)};
    const stable=value=>JSON.stringify(value,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
    const comparable=(value,allowClockWarning=false)=>{const c=structuredClone(value);delete c.logs;if(allowClockWarning)delete c.clockWarn;return c};
    const START=config.start,END=START+config.absenceMs,realm=spec.realm??config.realm;
    const c=createCharacter({name:'AUTO-04 offline proof',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'v050-isolated-auto04-offline',difficulty:'normal'},START);
    c.id='synthetic-v050-auto04';c.stage=stageForLevel(realm,1);c.realmLevel=realm?1:0;c.training=false;c.autoBreak=false;
    Object.assign(c.dao,{foundation:config.foundation,resolve:config.resolve,mind:config.mind,demons:0,study:null,heartPath:null});
    for(const key of Object.keys(c.dao.auto))c.dao.auto[key]=false;
    for(const id of Object.keys(opt.AUTO_CATALOG))opt.setAutomationAction(c,id,id==='AUTO-04',id==='AUTO-04'?{target:config.target}:{},START);
    opt.configureAutomation(c,{enabled:true,offline:spec.offlineEnabled!==false},START);
    syncCollections(c,START);syncGrades(c);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
    const initial=storage.readSave(JSON.parse(JSON.stringify(c))),trainingInfo=foundationTrainingInfo(initial);
    check(stable(initial)===stable(c),'Initial synthetic fixture passes a lossless JSON/readSave roundtrip.');
    check(initial.optimization.automation.enabled&&Object.entries(initial.optimization.automation.actions).every(([id,a])=>a.enabled===(id==='AUTO-04')),'Only master and AUTO-04 are enabled; all 23 other OPT actions are disabled.');
    check(Object.values(initial.dao.auto).every(x=>x===false)&&initial.dao.study===null&&!initial.training,'Legacy Dao automation, active study and cultivation are absent from the sealed fixture.');
    check(trainingInfo.realmReady===(realm>=1),'The fixture explicitly verifies the next foundation realm requirement.');
    await storage.addSlot(initial);await storage.acquireWriter(initial.id);
    let roundtrips=0;
    const edit=async(id,operation)=>{
     const result=await storage.editSlot(id,operation),row=await storage.rawSlot(id),saved=storage.readSave(JSON.parse(JSON.stringify(row.current)));
     if(stable(saved)!==stable(row.current))throw Error('Committed current changed during JSON/readSave roundtrip');
     storage.readSave(JSON.parse(JSON.stringify(row.backup)));roundtrips++;
     trace.push({lastAt:saved.lastAt,foundation:saved.dao.foundation,resolve:saved.dao.resolve,mind:saved.dao.mind,studyLeft:saved.dao.study?.left??null,action04Count:saved.optimization.automation.actions['AUTO-04'].count,offlineReceipt:!!saved.offlineRun,revision:row.revision});
     return result;
    };
    let settled;
    if(spec.mode==='once')settled=await edit(initial.id,c=>({harvest:advance(c,END,true,true)}));
    else if(spec.mode==='fine'){
     for(let at=START;at<END;){at=Math.min(END,at+config.fineSliceMs);settled=await edit(initial.id,c=>({harvest:advance(c,at,true,true)}))}
    }else settled=await settleSlot(edit,initial.id,END,true);
    const primaryCommits=trace.length,final=storage.readSave(JSON.parse(JSON.stringify((await storage.rawSlot(initial.id)).current))),a=final.optimization.automation;
    check(final.lastAt===END&&final.worldMs-initial.worldMs===config.absenceMs,'Production offline settlement credits the exact 15-minute interval.');
    check(Object.entries(a.actions).every(([id,x])=>id==='AUTO-04'||x.count===0),'No disabled OPT action executes.');
    check(final.stones===initial.stones&&final.qi===initial.qi&&stable(final.inventory)===stable(initial.inventory)&&a.ledger.spent==='0','The free foundation practice preserves wallet, Qi, inventory and budget spending.');
    check(final.dao.study===null&&final.offlineRun===undefined,'Settlement finishes without a pending practice or durable offline aggregate.');
    if(spec.id==='offline-opt-out'){
     check(a.offline===false&&a.actions['AUTO-04'].count===0&&final.dao.foundation===initial.dao.foundation&&final.dao.resolve===0&&final.dao.mind===0,'Offline opt-out prevents AUTO-04 and every foundation/heart reward.');
    }else if(spec.id==='insufficient-realm'){
     check(!trainingInfo.realmReady&&a.actions['AUTO-04'].count===0&&final.dao.foundation===initial.dao.foundation&&final.dao.resolve===0&&final.dao.mind===0&&a.actions['AUTO-04'].reason.includes('cảnh giới'),'Insufficient realm blocks AUTO-04 with the production reason and grants no practice reward.');
    }else{
     check(a.offline===true&&a.actions['AUTO-04'].count>0&&final.dao.foundation===config.target,'AUTO-04 executes through the real offline scheduler and reaches its configured foundation target.');
     check(final.logs.filter(x=>x.text.startsWith('Tĩnh tâm viên mãn')).length===a.actions['AUTO-04'].count,'Every counted AUTO-04 practice completes through the existing 30-second Dao-time activity.');
    }
    if(spec.mode==='settle')check(primaryCommits===3,'Production settleSlot uses three genuine five-minute IndexedDB commits.');
    if(spec.mode==='fine')check(trace.some(x=>x.studyLeft>0),'The fine-sliced path saves and restores a practice while its timer is still running.');
    const replayClone=structuredClone(final);check(advance(replayClone,END,true,true)===null&&stable(replayClone)===stable(final),'Direct advance timestamp replay returns no reward and leaves the complete character unchanged.');
    const backwardClone=structuredClone(final);check(advance(backwardClone,END-1000,true,true)===null&&stable(comparable(backwardClone,true))===stable(comparable(final,true))&&backwardClone.lastAt===END,'Direct advance rejects backward time without changing rewards, progression, RNG or automation state.');
    const replay=await settleSlot(edit,initial.id,END,true),afterReplay=(await storage.rawSlot(initial.id)).current;
    check(replay.value.harvest===null&&stable(afterReplay)===stable(final),'Persisted settleSlot replay returns no harvest and cannot duplicate an AUTO-04 reward.');
    const backward=await settleSlot(edit,initial.id,END-1000,true),afterBackward=(await storage.rawSlot(initial.id)).current;
    check(backward.value.harvest===null&&afterBackward.clockWarn===true&&stable(comparable(afterBackward,true))===stable(comparable(final,true)),'Persisted settleSlot backward time changes only the intended clock warning/log, never reward state.');
    await storage.releaseWriter(initial.id);
    return {status:'PASS',id:spec.id,checks,trace,primaryCommits,readSaveRoundtrips:roundtrips,initial,final,harvest:settled.value.harvest,trainingInfo,
     summary:{foundation:final.dao.foundation,resolve:final.dao.resolve,mind:final.dao.mind,action04Count:a.actions['AUTO-04'].count,otherActionExecutions:Object.entries(a.actions).filter(([id])=>id!=='AUTO-04').reduce((sum,[,x])=>sum+x.count,0),spent:a.ledger.spent,clock:a.clock,nextAt:a.nextAt,reason:a.actions['AUTO-04'].reason}};
   },{spec,config});
   assert.equal(errors.length,0,'Unhandled browser errors');
   const {initial,final,...evidence}=result;finals[spec.id]=final;
   await writeFile(path.join(HERE,'states',spec.id+'-initial.json'),JSON.stringify(initial,null,2));
   await writeFile(path.join(HERE,'states',spec.id+'-final.json'),JSON.stringify(final,null,2));
   evidence.initialSha256=sha(JSON.stringify(initial));evidence.finalSha256=sha(JSON.stringify(final));evidence.errors=errors;report.cases.push(evidence);
   console.log(JSON.stringify({case:spec.id,status:result.status,...result.summary,primaryCommits:result.primaryCommits,checks:result.checks.length}));
  }finally{await context.close()}
 }
 const comparable=c=>{const copy=structuredClone(c);delete copy.logs;return copy};
 assert.deepEqual(comparable(finals['fine-slices']),comparable(finals['one-shot']));report.checks.push('One-shot and 17-second save/readSave slicing have exact full-character parity, excluding presentation logs only.');
 assert.deepEqual(comparable(finals['production-settle']),comparable(finals['one-shot']));report.checks.push('Production settleSlot five-minute commits match one-shot gameplay, budgets, journal, RNG and clocks exactly.');
 report.parity={oneShot:sha(JSON.stringify(comparable(finals['one-shot']))),fineSlices:sha(JSON.stringify(comparable(finals['fine-slices']))),productionSettle:sha(JSON.stringify(comparable(finals['production-settle']))),excludedFields:['logs']};
 report.gameRuntimeSha256After=await digest(true);report.runtimeSha256After=await digest(false);report.scriptSha256After=sha(await readFile(fileURLToPath(import.meta.url)));
 check(report.gameRuntimeSha256After===report.gameRuntimeSha256Before&&report.runtimeSha256After===report.runtimeSha256Before,'Game and full runtime hashes are unchanged after every scenario.');
 check(report.scriptSha256After===report.scriptSha256,'The supplemental proof script is unchanged during execution.');
 report.status='PASS';report.totalChecks=report.checks.length+report.cases.reduce((n,c)=>n+c.checks.length,0);
}catch(error){report.status='FAIL';report.error=String(error.stack||error);process.exitCode=1;console.error(error)}
finally{
 await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));
 report.finishedAt=new Date().toISOString();await mkdir(HERE,{recursive:true});await writeFile(path.join(HERE,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,totalChecks:report.totalChecks,report:path.join(HERE,'report.json')}));
}
