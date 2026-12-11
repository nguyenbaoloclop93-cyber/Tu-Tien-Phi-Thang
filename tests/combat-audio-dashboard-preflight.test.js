// Protocol/serialization preflight. These temporary synthetic reports are never
// evidence that a browser, native AudioContext or hardware audio test executed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import {Readable} from 'node:stream';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {combatAudioDashboardHtml,combatAudioDashboardProgram,createCombatAudioQaHandler} from '../qa/combat-audio-dashboard.mjs';
import {createCombatAudioBrowserSession} from '../qa/combat-audio-browser.mjs';

const owners=['qa/site-audio-browser.mjs','qa/combat-audio-browser.mjs','qa/combat-audio-dashboard.mjs'];
const groups=[...createCombatAudioBrowserSession.toString().matchAll(/check\('([^']+)'/g)].map(row=>row[1]);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

async function fixture(t){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'ttpt-combat-audio-handler-'));
 t.after(()=>fs.rm(root,{recursive:true,force:true}));
 const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:'pipe'}).trim();
 for(const file of owners){await fs.mkdir(path.dirname(path.join(root,file)),{recursive:true});await fs.copyFile(new URL('../'+file,import.meta.url),path.join(root,file));}
 const original='<!doctype html><html><head><title>Synthetic preflight</title></head><body><script type="module" src="./boot.js"></script></body></html>';
 const files={'index.html':original,'boot.js':'export const retained = "unchanged";\n','assets/probe.webp':Buffer.from([82,73,70,70,0,255,11,99]),'server/private.txt':'Synthetic excluded path','/.openai/config.json':'{"synthetic":true}'};
 for(const [file,value] of Object.entries(files)){const target=path.join(root,'dist',file);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,value);}
 git('init','--quiet');git('add','--all');git('-c','user.name=QA Preflight','-c','user.email=qa-preflight@example.invalid','commit','--quiet','-m','Synthetic source binding fixture');
 async function source(){const names=['assets/probe.webp','boot.js','index.html'],hash=createHash('sha256');for(const file of names)hash.update('dist/'+file+'\0').update(await fs.readFile(path.join(root,'dist',file))).update('\0');return {sha256:hash.digest('hex'),files:names.length};}
 const f={root,git,source,original,files,extra:{}};
 f.getMetadata=async()=>({gitHead:git('rev-parse','HEAD'),source:await source(),qaTracked:true,qaDirtyFiles:[],...f.extra});
 f.expected={source:git('rev-parse','HEAD'),runtime:(await source()).sha256};
 f.create=()=>createCombatAudioQaHandler({root,getMetadata:f.getMetadata,expected:f.expected});
 return f;
}

async function request(handler,url,{method='GET',body,chunks,pathname}={}){
 const data=chunks||(body===undefined?[]:[Buffer.from(typeof body==='string'?body:JSON.stringify(body))]);
 const req=Readable.from(data);req.url=url;req.method=method;
 const response={status:null,headers:null,bytes:null};
 const res={writeHead(status,headers){response.status=status;response.headers=headers;},end(value){response.bytes=Buffer.isBuffer(value)?value:Buffer.from(value||'');}};
 const handled=await handler(req,res,pathname);
 return {...response,handled,text:response.bytes?.toString('utf8'),json:()=>JSON.parse(response.bytes.toString('utf8'))};
}

async function wireReport(handler,status='PASS'){
 const metadata=await handler.metadata();
 return {kind:'SITE_R4_COMBAT_AUDIO_NATIVE_QA',runId:handler.namespace.runId,runtimePrefix:handler.runtimePrefix,accountScope:handler.namespace.scope,status,sourceStart:structuredClone(metadata),sourceEnd:structuredClone(metadata),checks:groups.map(name=>({name,status:'PASS',detail:{protocolPreflightOnly:true}})),errorHistory:[],syntheticOnly:true,physicalAudition:'NOT_PERFORMED'};
}

test('dashboard serialization parses, escapes a closing script and leaves positive gestures to the operator',()=>{
 const cfg={runId:'1'.repeat(16),base:'/site-combat-audio-qa-'+'1'.repeat(16)+'/',scope:'2'.repeat(64),expected:{source:'3'.repeat(40),runtime:'4'.repeat(64)},note:'</script><script>throw Error("injected")</script>'};
 const html=combatAudioDashboardHtml(cfg),scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(row=>row[1]);
 assert.equal(scripts.length,2);for(const script of scripts)assert.doesNotThrow(()=>new vm.Script(script));
 assert(!html.includes(cfg.note));assert(html.includes('\\u003c/script>'));assert.equal(JSON.parse(JSON.stringify(cfg).replace(/</g,'\\u003c')).note,cfg.note);
 assert.equal((html.match(/data-combat-phase=/g)||[]).length,9);assert.match(html,/id="combat-audio-mixer" disabled/);assert.match(html,/Physical|physical/);
 assert(!combatAudioDashboardProgram.toString().includes('.click('));assert(!combatAudioDashboardProgram.toString().includes('dispatchEvent('));assert.equal(groups.length,10);assert.equal(new Set(groups).size,10);
});

test('HTTP factory creates a fresh isolated namespace and serves exact runtime bytes without a listener',async t=>{
 const f=await fixture(t),handler=await f.create(),other=await f.create();
 assert.notEqual(handler.namespace.runId,other.namespace.runId);assert.notEqual(handler.namespace.scope,other.namespace.scope);assert.notEqual(handler.output,other.output);
 const unrelated=await request(handler,'/_qa/');assert.equal(unrelated.handled,false);assert.equal(unrelated.status,null);assert.equal((await request(handler,'/_qa/combat-audio-sibling')).handled,false);
 const metadata=(await request(handler,'/_qa/combat-audio/metadata')).json();assert.equal(metadata.gitHead,f.expected.source);assert.equal(metadata.source.sha256,f.expected.runtime);assert.equal(metadata.qaTracked,true);assert.deepEqual(metadata.qaDirtyFiles,[]);assert.deepEqual(metadata.combatAudioNamespace,handler.namespace);
 for(const row of metadata.combatAudioSources)assert.equal(row.sha256,digest(await fs.readFile(path.join(f.root,row.path))));
 const dashboard=await request(handler,handler.route);assert.equal(dashboard.status,200);assert.match(dashboard.text,/Native combat audio QA/);assert(dashboard.text.includes(handler.runtimePrefix));assert.equal(dashboard.headers['Cache-Control'],'no-store');
 const access=(await request(handler,handler.runtimePrefix+'access-check.json')).json();assert.deepEqual(access,{site:'tu-tien-phi-thang',scope:handler.namespace.scope,legacy:false});
 const app=await request(handler,handler.runtimePrefix+'qa-combat-audio-app.html'),injections=app.text.match(/<script data-(?:combat-)?audio-qa-instrumentation>[\s\S]*?<\/script>/g);assert.equal(injections.length,2);assert.equal(injections.reduce((html,value)=>html.replace(value,''),app.text),f.original);
 const image=await request(handler,handler.runtimePrefix+'assets/probe.webp');assert.deepEqual(image.bytes,f.files['assets/probe.webp']);assert.equal(image.headers['Content-Type'],'image/webp');
 for(const key of ['server/private.txt','.openai/config.json','%2e%2e/qa/site-audio-browser.mjs','missing.js'])assert.equal((await request(handler,handler.runtimePrefix+key,{pathname:handler.runtimePrefix+key})).status,404);
 assert.equal((await request(handler,'/_qa/combat-audio/unknown')).status,404);
 const source=await fs.readFile(new URL('../qa/combat-audio-dashboard.mjs',import.meta.url),'utf8');assert(!source.includes('createServer('));assert(!source.includes('.listen('));assert(!source.includes('startAudioQaServer('));
});

test('source binding refuses untracked, staged or dirty QA, upstream dirty evidence and runtime drift',async t=>{
 const f=await fixture(t),file='qa/combat-audio-browser.mjs',handler=await f.create();
 f.git('rm','--cached','--quiet','--',file);await assert.rejects(f.create(),/tracked and unchanged/);f.git('add','--',file);
 await fs.appendFile(path.join(f.root,file),'\n// Synthetic dirty preflight.\n');await assert.rejects(f.create(),/tracked and unchanged/);f.git('add','--',file);await assert.rejects(f.create(),/tracked and unchanged/);f.git('restore','--source=HEAD','--staged','--worktree','--',file);
 for(const extra of [{qaTracked:false},{qaDirtyFiles:['qa/parent.mjs']},{qaDirtyFiles:undefined},{gitHead:'f'.repeat(40)}]){f.extra=extra;await assert.rejects(f.create());}
 f.extra={};await fs.appendFile(path.join(f.root,'dist/boot.js'),'// Drift\n');assert.equal((await request(handler,handler.route)).status,400);await assert.rejects(f.create(),/binding mismatch/);
 await fs.writeFile(path.join(f.root,'dist/boot.js'),f.files['boot.js']);assert.equal((await request(handler,handler.route)).status,200);
 await assert.rejects(createCombatAudioQaHandler({root:f.root,getMetadata:f.getMetadata,expected:{source:f.expected.source}}),/main exact source\/runtime gate/);
});

test('a failed report preserves prior-document errors and Unicode across chunks and cannot be overwritten',async t=>{
 const f=await fixture(t),handler=await f.create(),report=await wireReport(handler,'FAIL');report.checks=report.checks.slice(0,2);report.checks[1].status='FAIL';report.errorHistory=[{document:1,source:'window',detail:'Lỗi lần đầu: không được bỏ mất'}];report.runnerError='Attempt failed before navigation';
 const bytes=Buffer.from(JSON.stringify(report)),split=bytes.indexOf(Buffer.from('ầ'))+1;assert(split>0);
 const result=await request(handler,'/_qa/combat-audio/result',{method:'POST',chunks:[bytes.subarray(0,split),bytes.subarray(split)]});assert.equal(result.status,200);assert.equal(result.json().saved,true);
 const target=path.join(f.root,handler.output),saved=await fs.readFile(target);assert.deepEqual(JSON.parse(saved),report);
 const repeated=await request(handler,'/_qa/combat-audio/result',{method:'POST',body:{...report,runnerError:'Do not overwrite'}});assert.equal(repeated.status,409);assert.deepEqual(await fs.readFile(target),saved);
});

test('report acceptance requires ten ordered groups, clean exact source, fresh namespace and the native-API scope',async t=>{
 const f=await fixture(t),handler=await f.create(),valid=await wireReport(handler);
 const invalid=[];
 let value=structuredClone(valid);value.runId='f'.repeat(16);invalid.push(value);
 value=structuredClone(valid);value.checks.pop();invalid.push(value);
 value=structuredClone(valid);[value.checks[0],value.checks[1]]=[value.checks[1],value.checks[0]];invalid.push(value);
 value=structuredClone(valid);value.checks[0].status='FAIL';invalid.push(value);
 value=structuredClone(valid);value.sourceEnd.combatAudioDashboardSHA256='f'.repeat(64);invalid.push(value);
 value=structuredClone(valid);value.sourceStart.qaTracked=false;invalid.push(value);
 value=structuredClone(valid);value.sourceEnd.combatAudioNamespace.scope='f'.repeat(64);invalid.push(value);
 value=structuredClone(valid);value.errorHistory.push({document:1,source:'window',detail:'old frame error'});invalid.push(value);
 value=structuredClone(valid);value.physicalAudition='PASS';invalid.push(value);
 value=structuredClone(valid);value.syntheticOnly=false;invalid.push(value);
 for(const report of invalid){const result=await request(handler,'/_qa/combat-audio/result',{method:'POST',body:report});assert.equal(result.status,400);await assert.rejects(fs.stat(path.join(f.root,handler.output)),{code:'ENOENT'});}
 f.extra={qaDirtyFiles:['qa/parent.mjs']};assert.equal((await request(handler,'/_qa/combat-audio/result',{method:'POST',body:valid})).status,400);f.extra={};
 const accepted=await request(handler,'/_qa/combat-audio/result',{method:'POST',body:valid});assert.equal(accepted.status,200);assert.deepEqual(JSON.parse(await fs.readFile(path.join(f.root,handler.output),'utf8')),valid);
});

test('bounded malformed reports are rejected before writing or replacing any evidence',async t=>{
 const f=await fixture(t),handler=await f.create();
 for(const body of ['{invalid',JSON.stringify({kind:'wrong'}),'x'.repeat(2*1024*1024+1)]){const result=await request(handler,'/_qa/combat-audio/result',{method:'POST',body});assert.equal(result.status,400);await assert.rejects(fs.stat(path.join(f.root,handler.output)),{code:'ENOENT'});}
});
