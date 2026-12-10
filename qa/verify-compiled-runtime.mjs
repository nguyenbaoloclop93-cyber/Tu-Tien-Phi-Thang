// Supplemental bundle ABI guard. It does not edit sources, fixtures or runtime.
// Usage: node guard-emitted-runtime.mjs SOURCE_ROOT RUNTIME_ROOT [MANIFEST_PATH]
// RUNTIME_ROOT contains dist/ and build-manifest.json. Run the unchanged 53
// portable runtime cases separately with TTPT_CATALOG_TEST_ROOT=RUNTIME_ROOT.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';

const self=fileURLToPath(import.meta.url);
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const load=(root,file)=>import(pathToFileURL(path.join(root,'dist',file)).href);
const sourceOnly=file=>/(?:-factory|-metadata|-eager)\.js$/.test(file)||file==='game/items-meta.js';
const browserOnly=new Set(['app.js','start.js','sw.js','recovery.js']);

async function modulePaths(root){
 const found=[];
 async function walk(relative=''){
  for(const entry of await fs.readdir(path.join(root,'dist',relative),{withFileTypes:true})){
   if(entry.name.startsWith('.')||/^(qa-|server$)/.test(entry.name))continue;
   const file=path.posix.join(relative,entry.name);
   if(entry.isDirectory())await walk(file);
   else if(file.endsWith('.js')&&!sourceOnly(file)&&!browserOnly.has(file))found.push(file);
  }
 }
 await walk();return found.sort();
}

function descriptorShape(descriptor){
 return {enumerable:descriptor.enumerable,configurable:descriptor.configurable,
  writable:descriptor.writable??null,get:typeof descriptor.get,set:typeof descriptor.set};
}
function namespaceShape(module){
 return {prototype:Object.getPrototypeOf(module)===null?'null':'other',
  extensible:Object.isExtensible(module),sealed:Object.isSealed(module),
  keys:Reflect.ownKeys(module).map(key=>typeof key==='symbol'?String(key):key),
  exports:Object.fromEntries(Object.keys(module).map(key=>{
   const value=module[key],item={descriptor:descriptorShape(Object.getOwnPropertyDescriptor(module,key)),
    type:value===null?'null':typeof value};
   if(typeof value==='function')Object.assign(item,{name:value.name,length:value.length,
    nameDescriptor:descriptorShape(Object.getOwnPropertyDescriptor(value,'name')),
    lengthDescriptor:descriptorShape(Object.getOwnPropertyDescriptor(value,'length'))});
   return [key,item];
  }))};
}

async function aliases(root,contracts,corePath){
 const core=await load(root,corePath),modules=new Map();
 const expected=Object.values(contracts).flatMap(contract=>Object.values(contract.aliases)).sort();
 assert.deepEqual(Object.keys(core),expected,'Core exports must exactly match the manifest aliases');
 for(const [file,contract] of Object.entries(contracts)){
  assert(file.startsWith('game/')&&!sourceOnly(file),'Only runtime game modules may be aggregated: '+file);
  const module=await load(root,file);modules.set(file,module);
  assert.deepEqual(Object.keys(module),contract.names,'Compatibility facade export names: '+file);
 }
 let comparisons=0;
 const check=()=>{
  for(const [file,contract] of Object.entries(contracts))for(const name of contract.names){
   const alias=contract.aliases[name];assert.equal(typeof alias,'string');
   assert(Object.hasOwn(core,alias),'Missing core alias '+file+':'+name);
   assert.strictEqual(modules.get(file)[name],core[alias],'Facade/core binding identity: '+file+':'+name);
   comparisons++;
  }
 };
 check();return {core,modules,check,get comparisons(){return comparisons;}};
}

async function reflectionProbe({root,files}){
 const results={};let functions=0;
 for(const file of files){
  const module=await load(root,file);results[file]=namespaceShape(module);
  functions+=Object.values(module).filter(value=>typeof value==='function').length;
 }
 return {modules:files.length,functions,results};
}

async function catalogProbe({root,sourceRoot,contracts,corePath,compiled}){
 const {families,graph,data}=await import(pathToFileURL(path.join(sourceRoot,'tests/helpers/opt-catalog-contract.mjs')).href);
 const linked=compiled?await aliases(root,contracts,corePath):null;
 const internal={},publics={},cold={},warm={};
 for(const [name,family] of Object.entries(families)){
  internal[name]=await load(root,family.private);
  cold[name]=internal[name][family.flag]();
  assert.equal(cold[name],false,'Private imports must remain cold: '+name);
  if(compiled)assert(contracts[family.private],'Private catalog needs a manifest alias: '+family.private);
 }
 // Capture namespace objects before any public facade is evaluated. Their
 // exported table bindings must update to the same materialized core objects.
 for(const [name,family] of Object.entries(families)){
  publics[name]=await load(root,family.public);
  warm[name]=internal[name][family.flag]();
  assert.equal(warm[name],true,'Public facade did not materialize: '+name);
  for(const key of family.tables){
   assert.strictEqual(publics[name][key],internal[name][key],'Public/private live identity: '+name+':'+key);
   if(compiled)assert.strictEqual(publics[name][key],linked.core[contracts[family.private].aliases[key]],
    'Public/core live identity: '+name+':'+key);
  }
 }
 linked?.check();
 const publicData=Object.fromEntries(Object.entries(publics).map(([name,module])=>[name,data(module)]));
 const topology=graph(publicData); // Rejects any Proxy or changed public prototype.
 const clone=structuredClone(publicData);
 const mutations={};let tables=0;
 for(const [name,family] of Object.entries(families)){
  mutations[name]={};
  for(const key of family.tables){
   const table=publics[name][key],marker={family:name,table:key};
   assert(!Object.hasOwn(table,'__bundleIdentityProbe__'));
   const defined=Reflect.defineProperty(table,'__bundleIdentityProbe__',{
    value:marker,enumerable:true,configurable:true,writable:true});
   if(defined){
    assert.strictEqual(internal[name][key].__bundleIdentityProbe__,marker);
    if(compiled)assert.strictEqual(linked.core[contracts[family.private].aliases[key]].__bundleIdentityProbe__,marker);
    assert(Reflect.deleteProperty(table,'__bundleIdentityProbe__'));
   }
   Object.freeze(table);
   assert(Object.isFrozen(internal[name][key]));
   if(compiled)assert(Object.isFrozen(linked.core[contracts[family.private].aliases[key]]));
   const writeAfterFreeze=Reflect.defineProperty(table,'__bundleIdentityProbe__',{value:marker});
   assert.equal(writeAfterFreeze,false);
   mutations[name][key]={defined,frozen:Object.isFrozen(table),writeAfterFreeze};tables++;
  }
 }
 linked?.check();
 return {families:Object.keys(families).length,tables,cold,warm,mutations,
  graphNodes:topology.length,graphSHA256:digest(topology),cloneSHA256:digest(clone),
  bindingComparisons:linked?.comparisons??0};
}

async function scopeProbe({root,contracts,corePath,compiled}){
 const scope=await load(root,'scope.js'),session=await load(root,'session.js');
 const storage=await load(root,'game/storage.js'),lease=await load(root,'game/save-session.js');
 const core=compiled?await load(root,corePath):null;
 assert.equal(scope.accountId(),undefined);assert.throws(()=>scope.accountStore());
 const synthetic={site:'tu-tien-phi-thang',scope:'a'.repeat(64),legacy:false};
 const calls=[],preferences=new Map();
 globalThis.localStorage={getItem:key=>preferences.get(key)??null,setItem:(key,value)=>preferences.set(key,String(value))};
 assert.equal(await session.verifyAccess(async(url,options)=>{
  calls.push([url,options]);return new Response(JSON.stringify(synthetic),{headers:{'content-type':'application/json'}});
 }),'open');
 assert.deepEqual(calls,[['./access-check.json',{credentials:'same-origin',cache:'no-store',redirect:'manual'}]]);
 assert.equal(scope.accountId(),synthetic.scope,'Session namespace must bind the same external scope');
 storage.setPref('bundle-singleton','synthetic-only');
 assert.deepEqual([...preferences],[[scope.accountPref('bundle-singleton'),'synthetic-only']],
  'Bundled storage must use the external scope bound by session');
 assert.equal(storage.pref('bundle-singleton'),'synthetic-only');
 assert.strictEqual(storage.WriterConflict,lease.WriterConflict);
 assert.strictEqual(storage.RevisionConflict,lease.RevisionConflict);
 if(compiled)for(const name of ['setPref','pref','NewerSave','WriterConflict','RevisionConflict'])
  assert.strictEqual(storage[name],core[contracts['game/storage.js'].aliases[name]],'Storage/core identity: '+name);
 const raw={saveVersion:999,marker:{synthetic:'preserve-future-raw'}},before=JSON.stringify(raw);
 assert.throws(()=>storage.selectCopy({id:'qa-only',current:raw,backup:{saveVersion:0}}),storage.NewerSave);
 assert.equal(JSON.stringify(raw),before,'Future raw save must not change or fall back to an older backup');
 const queryA=await import(pathToFileURL(path.join(root,'dist/scope.js')).href+'?bundle-scope-a');
 const queryB=await import(pathToFileURL(path.join(root,'dist/scope.js')).href+'?bundle-scope-b');
 assert.notStrictEqual(scope,queryA);assert.notStrictEqual(queryA,queryB);
 assert.equal(queryA.accountId(),undefined);assert.equal(queryB.accountId(),undefined);
 assert(queryA.bindAccount({...synthetic,scope:'b'.repeat(64)}));
 assert(queryB.bindAccount({...synthetic,scope:'c'.repeat(64)}));
 assert.equal(scope.accountId(),'a'.repeat(64));
 assert.equal(queryA.accountId(),'b'.repeat(64));assert.equal(queryB.accountId(),'c'.repeat(64));
 return {sessionExternalScope:true,storageExternalScope:true,errorClassIdentity:true,
  futureRawPreserved:true,scopeQueryIsolation:true};
}

function probe(mode,input){
 const result=spawnSync(process.execPath,[self,'--probe',mode],{
  input:JSON.stringify(input),encoding:'utf8',timeout:60000,maxBuffer:32*1024*1024});
 assert.equal(result.error,undefined,String(result.error));
 assert.equal(result.status,0,result.stderr||result.stdout||'Probe ended without output');
 return JSON.parse(result.stdout);
}

async function treeIdentity(root,files){
 const hash=createHash('sha256');
 for(const file of [...files].sort())hash.update(file+'\n').update(await fs.readFile(path.join(root,'dist',file))).update('\n');
 return hash.digest('hex');
}

async function main(){
 const [sourceArg,runtimeArg,manifestArg,...extra]=process.argv.slice(2);
 assert(sourceArg&&runtimeArg&&!extra.length,'Usage: node guard-emitted-runtime.mjs SOURCE_ROOT RUNTIME_ROOT [MANIFEST_PATH]');
 const sourceRoot=path.resolve(sourceArg),runtimeRoot=path.resolve(runtimeArg);
 const manifestPath=path.resolve(manifestArg||path.join(runtimeRoot,'build-manifest.json'));
 const manifest=JSON.parse(await fs.readFile(manifestPath,'utf8'));
 const diagnostics=manifest.compilerDiagnostics||manifest;
 const contracts=diagnostics.contracts;
 assert(contracts&&Object.keys(contracts).length>0,'Manifest needs compilerDiagnostics.contracts');
 const corePath=diagnostics.corePath||'game/eager-core.js';
 assert(corePath.startsWith('game/')&&!corePath.includes('..')&&corePath.endsWith('.js'));
 const files=await modulePaths(sourceRoot),emittedFiles=await modulePaths(runtimeRoot);
 assert.deepEqual(emittedFiles.filter(file=>file!==corePath),files,'Emitted runtime must preserve every public module path');
 const common={sourceRoot,contracts,corePath};
 const canonical=probe('reflection',{root:sourceRoot,files});
 const emitted=probe('reflection',{root:runtimeRoot,files});
 for(const file of files)assert.deepEqual(emitted.results[file],canonical.results[file],
  'Emitted namespace/function ABI differs from canonical: '+file);
 const canonicalCatalogs=probe('catalogs',{...common,root:sourceRoot,compiled:false});
 const emittedCatalogs=probe('catalogs',{...common,root:runtimeRoot,compiled:true});
 assert.deepEqual({...emittedCatalogs,bindingComparisons:0},canonicalCatalogs,
  'Materialization, aliases, clone or mutation/freeze behavior changed');
 const canonicalScope=probe('scope',{...common,root:sourceRoot,compiled:false});
 const emittedScope=probe('scope',{...common,root:runtimeRoot,compiled:true});
 assert.deepEqual(emittedScope,canonicalScope);
 console.log(JSON.stringify({passed:true,node:process.version,sourceRoot,runtimeRoot,manifestPath,
  sourceModuleSHA256:await treeIdentity(sourceRoot,files),
  emittedModuleSHA256:await treeIdentity(runtimeRoot,emittedFiles),
  modules:emitted.modules,functions:emitted.functions,reflectionSHA256:digest(emitted.results),
  selectedModules:Object.keys(contracts).length,catalogs:emittedCatalogs,scope:emittedScope,
  isolation:'Canonical and emitted reflection, catalog and scope probes run in separate fresh Node processes.',
  limits:['Supplemental ABI guard; the 53 immutable portable runtime cases and browser regressions remain required.',
   'Browser-only entry points are exercised by browser regressions, not by this Node import guard.']},null,2));
}

try{
 if(process.argv[2]==='--probe'){
  let input='';for await(const chunk of process.stdin)input+=chunk;
  const config=JSON.parse(input),mode=process.argv[3];
  const result=mode==='reflection'?await reflectionProbe(config):mode==='catalogs'?await catalogProbe(config):
   mode==='scope'?await scopeProbe(config):assert.fail('Unknown probe: '+mode);
  console.log(JSON.stringify(result));
 }else await main();
}catch(error){console.error(error.stack||error);process.exitCode=1;}
