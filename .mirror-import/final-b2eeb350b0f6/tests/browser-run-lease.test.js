import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createBrowserRunLease,BrowserRunLeaseError} from '../qa/browser-run-lease.mjs';

const runId='synthetic-run',runtimePrefix='/site-r4-qa-synthetic-run/';
const first='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
const request=(ownerNonce=first)=>({runId,ownerNonce});
const report=(status='PASS')=>({runtimePrefix,runLease:{runId,claimed:true},status,checks:[{name:'fixture',status}],errors:[]});
const refused=(fn,status,code)=>assert.throws(fn,error=>error instanceof BrowserRunLeaseError&&error.status===status&&error.code===code);
const lease=()=>createBrowserRunLease({runId,runtimePrefix});

test('one dashboard claims a fresh scope; same-page replay and another dashboard both get 409',()=>{
 const run=lease();assert.deepEqual(run.snapshot(),{runId,state:'UNCLAIMED'});
 assert.deepEqual(run.claim(request()),{claimed:true,runId});
 refused(()=>run.claim(request()),409,'RUN_ALREADY_CLAIMED');
 refused(()=>run.claim(request(other)),409,'RUN_ALREADY_CLAIMED');
 assert.deepEqual(run.assertRunningOwner(request()),{owned:true,runId});
 assert(!JSON.stringify(run.snapshot()).includes(first),'Status must not expose the owner nonce');
});

test('result and peer access before claim are rejected without reserving the scope',()=>{
 const run=lease();
 refused(()=>run.acceptResult({...request(),report:report()}),409,'RUN_NOT_CLAIMED');
 refused(()=>run.assertRunningOwner(request()),409,'RUN_NOT_CLAIMED');
 assert.equal(run.snapshot().state,'UNCLAIMED');run.claim(request());
 assert.equal(run.acceptResult({...request(),report:report()}).status,'PASS');
});

test('a different dashboard cannot access the peer or submit for the owner',()=>{
 const run=lease();run.claim(request());
 refused(()=>run.assertRunningOwner(request(other)),403,'WRONG_OWNER');
 refused(()=>run.acceptResult({...request(other),report:report('FAIL')}),403,'WRONG_OWNER');
 assert.equal(run.snapshot().state,'RUNNING');assert.equal(run.acceptResult({...request(),report:report()}).status,'PASS');
});

test('final submission is accepted once; duplicate or replacement cannot overwrite the accepted report',()=>{
 const run=lease();run.claim(request());const input=report('FAIL'),accepted=run.acceptResult({...request(),report:input});
 input.status='PASS';input.checks.length=0;assert.equal(accepted.status,'FAIL');assert.equal(accepted.checks.length,1);
 refused(()=>run.acceptResult({...request(),report:report('FAIL')}),409,'RUN_FINISHED');
 refused(()=>run.acceptResult({...request(),report:report('PASS')}),409,'RUN_FINISHED');
 refused(()=>run.acceptResult({...request(other),report:report('PASS')}),403,'WRONG_OWNER');
 assert.equal(run.snapshot().state,'FINISHED');
});

test('completion never releases the scope or permits later peer mutations',()=>{
 const run=lease();run.claim(request());run.acceptResult({...request(),report:report()});
 refused(()=>run.claim(request()),409,'RUN_ALREADY_CLAIMED');
 refused(()=>run.claim(request(other)),409,'RUN_ALREADY_CLAIMED');
 refused(()=>run.assertRunningOwner(request()),409,'RUN_FINISHED');
 const fresh=lease();assert.deepEqual(fresh.claim(request(other)),{claimed:true,runId});
});

test('wrong run, malformed owner and cross-scope report do not consume the valid owner submission',()=>{
 const run=lease();refused(()=>run.claim({...request(),runId:'another-run'}),403,'WRONG_RUN');
 refused(()=>run.claim({...request(),ownerNonce:'not-a-dashboard-uuid'}),400,'INVALID_OWNER');
 assert.equal(run.snapshot().state,'UNCLAIMED');run.claim(request());
 for(const invalid of [null,{...report(),runtimePrefix:'/another-scope/'},{...report(),runLease:{runId:'another-run',claimed:true}},{...report(),checks:null}]){
  refused(()=>run.acceptResult({...request(),report:invalid}),400,'INVALID_REPORT');assert.equal(run.snapshot().state,'RUNNING');
 }
 assert.equal(run.acceptResult({...request(),report:report()}).status,'PASS');
});

test('real QA HTTP endpoints reject overlap and preserve the first owned result file',async()=>{
 const folder=await fs.mkdtemp(path.join(os.tmpdir(),'ttpt-qa-run-lease-')),output=path.join(folder,'qa-results/final.json');let child;
 try{
  await fs.mkdir(path.join(folder,'qa'));
  for(const name of ['site-r4-browser.mjs','browser-run-lease.mjs'])await fs.copyFile(new URL('../qa/'+name,import.meta.url),path.join(folder,'qa',name));
  child=spawn(process.execPath,[path.join(folder,'qa/site-r4-browser.mjs')],{cwd:folder,env:{...process.env,PORT:'0',TTPT_QA_RESULT_PATH:output},stdio:['ignore','pipe','pipe']});
  const port=await new Promise((resolve,reject)=>{
   let output='',errors='';const timer=setTimeout(()=>reject(Error('QA test server did not start: '+errors)),5000);
   child.stderr.on('data',chunk=>{errors+=chunk;});
   child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/Listening on http:\/\/0\.0\.0\.0:(\d+)\//);if(match){clearTimeout(timer);resolve(Number(match[1]));}});
   child.once('error',error=>{clearTimeout(timer);reject(error);});child.once('exit',code=>{clearTimeout(timer);reject(Error('QA test server exited '+code+': '+errors));});
  });
  const url='http://127.0.0.1:'+port,post=async(route,value)=>{const response=await fetch(url+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value),signal:AbortSignal.timeout(3000)});return {status:response.status,body:await response.json()};};
  const initial=await(await fetch(url+'/_qa/status')).json(),id=initial.config.runId,prefix=initial.config.base,owner={runId:id,ownerNonce:first},otherOwner={runId:id,ownerNonce:other};
  const candidate={runtimePrefix:prefix,runLease:{runId:id,claimed:true},status:'FAIL',checks:[],errors:[{kind:'synthetic-server-guard-test'}]};
  assert.equal((await post('/_qa/result',{...owner,report:candidate})).status,409);await assert.rejects(fs.stat(output),{code:'ENOENT'});
  assert.equal((await post('/_qa/claim-run',owner)).status,201);
  assert.equal((await post('/_qa/claim-run',owner)).status,409);assert.equal((await post('/_qa/claim-run',otherOwner)).status,409);
  assert.equal((await post('/_qa/run-owner',otherOwner)).status,403);assert.equal((await post('/_qa/run-owner',owner)).status,200);
  assert.equal((await post('/_qa/result',{...otherOwner,report:candidate})).status,403);await assert.rejects(fs.stat(output),{code:'ENOENT'});
  const accepted=await post('/_qa/result',{...owner,report:candidate});assert.equal(accepted.status,200);assert.equal(accepted.body.saved,true);
  const bytes=await fs.readFile(output,'utf8');assert.deepEqual(JSON.parse(bytes),candidate);
  await assert.rejects(fs.stat(path.join(folder,'docs')),{code:'ENOENT'},'The test must write only its explicit QA result path');
  assert.equal((await post('/_qa/result',{...owner,report:{...candidate,status:'PASS'}})).status,409);assert.equal(await fs.readFile(output,'utf8'),bytes);
  assert.equal((await post('/_qa/claim-run',otherOwner)).status,409);assert.equal((await post('/_qa/run-owner',owner)).status,409);
  const final=await(await fetch(url+'/_qa/status')).json();assert.equal(final.runLease.state,'FINISHED');assert.deepEqual(final.result,candidate);assert(!JSON.stringify(final).includes(first));
 }finally{
  if(child&&child.exitCode===null&&child.signalCode===null){const ended=once(child,'exit');child.kill();await ended;}
  await fs.rm(folder,{recursive:true,force:true});
 }
});
