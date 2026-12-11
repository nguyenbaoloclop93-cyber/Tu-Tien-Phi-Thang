import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {content,sidebar,topbar,mobileNav} from '../dist/ui/views.js';
import {readSave} from '../dist/game/storage.js';
import {FIXTURE_SEED,createCombatFixture,createCycleDriver,validateFixture,observeBattle,runSpawnAndAoeGuard,runRewardOnceGuard} from '../qa/combat-stress/fixtures.js';
import {createStressServer,requestTarget,sourceBinding} from '../qa/combat-stress/server.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
for(const count of [1,10,20]){
 test('synthetic '+count+'-hostile fixture is deterministic, active and roundtrips through the actual reader',()=>{
  const c=createCombatFixture(count),before=structuredClone(c),obs=validateFixture(c);
  assert.equal(c.seed,FIXTURE_SEED);assert.equal(obs.aliveNative,count);assert.equal(obs.activeNative,count);assert.equal(obs.cap,20);assert.equal(obs.hostileSummons,0);
  assert.equal(new Set(obs.instanceIds).size,count);assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);assert.deepEqual(c,before);assert.deepEqual(createCombatFixture(count),c);
 });
 test('synthetic '+count+'-hostile 30/60-second runs share the exact seeded prefix and preserve natural termination',()=>{
  const a=createCycleDriver(count),b=createCycleDriver(count),prefix=[];
  for(let second=1;second<=60;second++){
   const row=a.step();validateFixture(a.current);const end=a.current.journey.lastFight;
   if(row.ended){assert.equal(end.result,'retreat');assert.equal(end.actions,300);}
   a.resetFinished();assert.equal(observeBattle(a.current).activeNative,count);
   if(second<=30){const other=b.step();validateFixture(b.current);b.resetFinished();assert.deepEqual(row,other);assert.deepEqual(a.current,b.current);prefix.push(row);}
  }
  assert.equal(prefix.length,30);assert.equal(a.totalMs,60000);assert.equal(b.totalMs,30000);
  if(count===1){assert.equal(a.endings.length,0);assert.equal(a.current.battle.elapsed,60000);}
  else {assert(a.endings.length>0);assert(a.endings.every(x=>x.actions===300));assert.equal(a.endings[0].deliveredTickMs,count===10?14000:8000);assert(a.endings[0].battleElapsedMs<30000);}
 });
}

test('actual scheduler refuses summon at20, then AoE frees one slot and enemy summon fills exactly that slot',()=>{
 const result=runSpawnAndAoeGuard();assert.equal(result.initial.activeNative,20);assert.equal(result.fullCap.hostileSummons,0);assert.equal(result.fullCapNoSummonMpOrCooldown,true);
 assert(result.damagedSlots.length>=2);assert.equal(result.afterAoe.aliveNative,19);assert.equal(result.afterSpawn.hostileSummons,1);assert.equal(result.afterSpawn.livingHostiles,20);assert.equal(result.maxLivingHostiles,20);assert.equal(result.sampledCheckpoints,43);
});

test('actual twenty-hostile victory settles once including same-time, reload and already-paid-receipt replay',async()=>{
 const result=await runRewardOnceGuard();assert.equal(result.kills,20);assert.equal(result.rewardShares,20);assert.equal(result.uniqueRewardShares,20);assert.equal(result.receiptOccurrences,1);
 assert(result.sameTimestampWholeStateEqual);assert(result.reloadWholeStateEqual);assert(result.paidReceiptReplayWholeStateEqual);assert(BigInt(result.earnedStones)>0n);
});

test('actual combat route renders each requested native grid without gameplay mutation',()=>{
 for(const count of [1,10,20]){
  const d=createCycleDriver(count);
  for(let tick=0;tick<9;tick++){
   const c=d.current,before=structuredClone(c),ctx={speed:1,paused:false,sessionLogs:[],readonly:false};
   const html=sidebar('combat',c)+topbar('combat',c,false)+content('combat',c,ctx)+mobileNav('combat');
   assert.equal([...html.matchAll(/data-act="masterEnemyDetail:/g)].length,count);assert(html.includes('Đội hình đối thủ'));assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);
   d.step();validateFixture(d.current);d.resetFinished();
  }
 }
});

test('dedicated QA server binds exact runtime and saves only a bounded structured synthetic report',async()=>{
 const temporary=await fs.mkdtemp(path.join(os.tmpdir(),'ttpt-combat-stress-')),snapshot=path.join(temporary,'source'),reportRoot=path.join(temporary,'reports');
 let server;
 try{
  // npm test must work while the developer checkout has uncommitted runtime
  // edits. Freeze its current bytes in a separate local repo for this I/O test.
  // The actual benchmark's clean-source guard is deliberately not bypassed.
  const original=await sourceBinding(root);await fs.cp(path.join(root,'dist'),path.join(snapshot,'dist'),{recursive:true});
  const gitEnv=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('GIT_')));
  gitEnv.GIT_CONFIG_NOSYSTEM='1';gitEnv.GIT_CONFIG_GLOBAL=os.devNull;
  const git=(...args)=>execFileSync('git',['-C',snapshot,'-c','core.hooksPath='+os.devNull,'-c','commit.gpgSign=false','-c','user.name=TTPT QA Snapshot','-c','user.email=ttpt-qa@example.invalid',...args],{env:gitEnv,encoding:'utf8',stdio:'pipe'});
  git('init','-q');git('add','--','dist');git('commit','-qm','Freeze synthetic server I/O runtime snapshot');
  const started=await createStressServer({sourceRoot:snapshot,reportRoot,port:0});server=started.server;
  const {address,binding}=started,base='http://127.0.0.1:'+address.port;
  assert.equal(binding.runtimeDigest,original.runtimeDigest);assert.deepEqual(binding.runtimeFiles,original.runtimeFiles,'every served runtime file must match the current development bytes');
  assert.equal(binding.dirtyRuntime,'');assert.equal(binding.gitSHA.length,40);assert.equal(binding.runtimeDigest.length,64);assert(binding.runtimeFileCount>200);
  const response=await fetch(base+'/__combat_stress/source');assert(response.ok);const observed=await response.json();assert.equal(observed.runtimeDigest,binding.runtimeDigest);assert.equal(observed.helperDigest,binding.helperDigest);
  const page=await fetch(base+'/qa/combat-stress/');assert(page.ok);assert((await page.text()).includes('Không đọc hoặc ghi ô lưu'));
  assert.equal((await fetch(base+'/qa/combat-stress/server.mjs')).status,404);assert.equal((await fetch(base+'/../package.json')).status,404);assert.equal(requestTarget('/dist/%2e%2e%2fpackage.json',snapshot),null);
  const rejected=await fetch(base+'/__combat_stress/report',{method:'POST',body:JSON.stringify({taskId:'other',cases:[]})});assert.equal(rejected.status,400);assert.deepEqual(await fs.readdir(reportRoot),[]);
  const report={taskId:'R4-05-20',status:'NODE_SERVER_IO_PROBE_NOT_BROWSER_MEASUREMENT',sourceStart:observed,cases:[]};
  const saved=await fetch(base+'/__combat_stress/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report)});assert(saved.ok);const result=await saved.json(),rows=await fs.readdir(reportRoot);assert.equal(rows.length,1);assert.equal(result.path,path.join(reportRoot,rows[0]));assert.equal(result.sourceUnchanged,true);
  const stored=JSON.parse(await fs.readFile(result.path,'utf8'));assert.equal(stored.status,report.status);assert.equal(stored.serverSourceUnchanged,true);assert.equal(stored.serverFinalBinding.runtimeDigest,binding.runtimeDigest);
  await fs.appendFile(path.join(snapshot,'dist','release.json'),'\n');
  const dirty=await sourceBinding(snapshot);assert(dirty.dirtyRuntime);assert.notEqual(dirty.runtimeDigest,binding.runtimeDigest);
  const refusedReports=path.join(temporary,'refused-reports');
  await assert.rejects(createStressServer({sourceRoot:snapshot,reportRoot:refusedReports,port:0}),/Runtime must be frozen and clean/);
  await assert.rejects(fs.stat(refusedReports),{code:'ENOENT'},'dirty source must be refused before serving or writing reports');
 }finally{if(server)await new Promise(resolve=>server.close(resolve));await fs.rm(temporary,{recursive:true,force:true});}
});
