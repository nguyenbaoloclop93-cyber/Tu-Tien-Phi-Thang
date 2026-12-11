// Read-only preparation for the recovered historical performance workload.
// This module does not launch a browser, open player storage or certify metrics.
import {readFile,readdir,lstat} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

export const V050_SOURCE_PINS=Object.freeze({
 'v050-candidate':{commit:'752fbf90a3311b277dba637ae391ad3c1696ada7',tree:'842b1dd5e3a1a60e27fbc9281dbd86509a4b39c7',runtime:'b7461ddfb7ac63c3ca44a0dba7a505bfa5e8abcdb3fcc9e45e4eb88adae8ef43'},
 'historical-baseline':{commit:'e8d55847901d47d1b8a22caa79dd65c05a338165',tree:'ea9af03dfbe30be7637a23394344c64fae5670d3',runtime:'76d95c58fa297e2347f9cfb734539657c2ee9a23db97481659b60f3664b9415e'}
});
export const V050_BROWSER_REQUIREMENTS=Object.freeze([
 'Fresh isolated browser context per sample',
 '390x844 CSS viewport and seven samples for each source',
 'HTTP cache disabled and service workers blocked',
 'Network latency40ms, download1250000bytes/s, upload500000bytes/s',
 'Browser CPU throttling rate4',
 'Explicit garbage collection followed by Runtime.getHeapUsage',
 'The same baseline-created fixture and 180 stored logs at route log',
 'Exact source, runtime, harness and configuration hashes before and after'
]);
const requireThat=(ok,message)=>{if(!ok)throw Error(message);};
const hash=(algorithm,bytes)=>createHash(algorithm).update(bytes).digest('hex');
const gitHash=(kind,bytes)=>hash('sha1',Buffer.concat([Buffer.from(kind+' '+bytes.length+'\0'),bytes]));
const json=async file=>JSON.parse(await readFile(file,'utf8'));
const contained=(root,relative)=>{const p=path.resolve(root,relative);requireThat(p.startsWith(root+path.sep),'Source path escaped the artifact: '+relative);return p;};

export function verifyV050Blob(row,bytes){
 requireThat(bytes.length===row.bytes,'Source size mismatch: '+row.path);
 requireThat(gitHash('blob',bytes)===row.gitBlobSHA,'Git blob mismatch: '+row.path);
 requireThat(hash('sha256',bytes)===row.sha256,'SHA256 mismatch: '+row.path);
}
function verifyTree(tree,pin){
 requireThat(tree.truncated===false&&tree.sha===pin.tree,'Unexpected or truncated Git tree');
 const directories=new Map([['',[]]]);
 for(const row of tree.tree){
  const parent=path.posix.dirname(row.path)==='.'?'':path.posix.dirname(row.path);
  if(!directories.has(parent))directories.set(parent,[]);directories.get(parent).push(row);
  if(row.type==='tree'&&!directories.has(row.path))directories.set(row.path,[]);
 }
 const computed=new Map();
 for(const [directory,children] of directories){
  const sorted=[...children].sort((a,b)=>Buffer.compare(Buffer.from(path.posix.basename(a.path)+(a.type==='tree'?'/':'')),Buffer.from(path.posix.basename(b.path)+(b.type==='tree'?'/':''))));
  const bytes=Buffer.concat(sorted.flatMap(row=>[Buffer.from(row.mode.replace(/^0+/,'')+' '+path.posix.basename(row.path)+'\0'),Buffer.from(row.sha,'hex')]));
  computed.set(directory,gitHash('tree',bytes));
 }
 requireThat(computed.get('')===pin.tree,'Git root tree does not match its immutable source');
 for(const row of tree.tree)if(row.type==='tree')requireThat(computed.get(row.path)===row.sha,'Git subtree mismatch: '+row.path);
 return computed.get('dist');
}
async function runtimeHash(root){
 const digest=createHash('sha256'),paths=[];
 async function walk(relative){
  for(const entry of (await readdir(path.join(root,relative),{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
   const key=relative+'/'+entry.name;
   if(entry.isDirectory())await walk(key);
   else{requireThat(entry.isFile(),'Unsupported runtime entry: '+key);const bytes=await readFile(path.join(root,key));digest.update(key+'\0'+bytes.length+'\0').update(bytes).update('\0');paths.push(key);}
  }
 }
 await walk('dist');return {sha256:digest.digest('hex'),paths};
}

export async function verifyV050Sources(inputRoot){
 const root=path.resolve(inputRoot),manifest=await json(path.join(root,'manifest/recovered-runtime-manifest.json')),results=[];
 requireThat(manifest.variants.length===2&&new Set(manifest.variants.map(x=>x.role)).size===2,'Expected the two distinct recovered historical source roles');
 for(const variant of manifest.variants){
  const pin=V050_SOURCE_PINS[variant.role];requireThat(pin&&variant.commit===pin.commit&&variant.rootTreeSHA===pin.tree,'Unexpected source role or commit');
  const tree=await json(contained(root,variant.remoteTreeManifest)),distTree=verifyTree(tree,pin),directory=contained(root,variant.directory);
  requireThat(distTree===variant.distTreeSHA,'Wrong recorded dist subtree');
  const required=tree.tree.filter(row=>row.type==='blob'&&(row.path.startsWith('dist/')||row.path==='package.json'));
  requireThat(JSON.stringify(required.map(x=>x.path).sort())===JSON.stringify(variant.files.map(x=>x.path).sort()),'Required source files are missing from the manifest');
  for(const row of [...variant.files,...variant.supportFiles||[]]){
   const original=tree.tree.find(x=>x.path===row.path);requireThat(original?.sha===row.gitBlobSHA&&original.size===row.bytes&&original.mode===row.mode,'Manifest diverges from Git tree: '+row.path);
   const file=contained(directory,row.path);requireThat((await lstat(file)).isFile(),'Expected a regular source file: '+row.path);verifyV050Blob(row,await readFile(file));
  }
  const runtime=await runtimeHash(directory),expectedPaths=required.filter(x=>x.path.startsWith('dist/')).map(x=>x.path).sort();
  requireThat(JSON.stringify([...runtime.paths].sort())===JSON.stringify(expectedPaths),'Unexpected or omitted runtime files');
  requireThat(runtime.sha256===pin.runtime&&runtime.sha256===variant.runtimeSHA256,'Historical runtime digest changed');
  const pkg=await json(path.join(directory,'package.json'));results.push({role:variant.role,sourceCommit:pin.commit,rootTreeSHA:pin.tree,distTreeSHA:distTree,runtimeSha256:runtime.sha256,runtimeFiles:runtime.paths.length,packageVersion:pkg.version,exactBytesVerified:true});
 }
 const archive=await json(contained(root,manifest.provenance.archivedGateReport));
 requireThat(archive.baselineSource===V050_SOURCE_PINS['historical-baseline'].commit&&archive.provenance.baselineRuntime.sha256===V050_SOURCE_PINS['historical-baseline'].runtime,'Recovered baseline does not match the archived gate');
 const core=hash('sha256',await readFile(path.join(root,'source-752/qa/opt-core-performance.mjs'))),browser=hash('sha256',await readFile(path.join(root,'source-752/qa/opt-browser-performance.mjs')));
 requireThat(core===archive.provenance.coreHarnessSha256&&browser===archive.provenance.browserHarnessSha256,'Original workload harness bytes changed');
 return {variants:results,runtimeHashScope:manifest.variants[0].runtimeHashScope,archivedGate:{sourceCommit:archive.sourceCommit,baselineSource:archive.baselineSource,status:archive.status,baselineRuntimeMatches:true,currentDeviceMeasurement:false},originalHarness:{coreSha256:core,browserSha256:browser}};
}

export async function createV050StartupFixture(inputRoot){
 const root=path.resolve(inputRoot),engine=await import(pathToFileURL(path.join(root,'source-e8d558/dist/game/engine.js')));
 const at=1740000000123,c=engine.createCharacter({name:'Performance QA',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'perf-browser-fixed'},at);
 c.id='00000000-0000-4000-8000-000000000050';
 c.logs=Array.from({length:180},(_,i)=>({at:c.lastAt-i,type:'system',text:'Nhật ký mô phỏng kiểm thử '+i+' · nguồn dữ liệu giống nhau ở hai phiên bản.'}));
 return c;
}
export async function probeV050StartupFixture(inputRoot){
 const root=path.resolve(inputRoot),bytes=await readFile(path.join(root,'shared-startup-fixture.json')),fixture=JSON.parse(bytes),unchanged=JSON.stringify(fixture),runs=[];
 const regenerated=await createV050StartupFixture(root);requireThat(JSON.stringify(regenerated)===unchanged,'The stored shared fixture no longer matches its baseline generator');
 const projection=c=>({id:c.id,stage:c.stage,realmLevel:c.realmLevel,qi:c.qi,carry:c.carry,worldMs:c.worldMs,rng:c.rng,stones:c.stones,hp:c.hp,logs:c.logs});
 for(const directory of ['source-e8d558','source-752']){
  const mod=relative=>import(pathToFileURL(path.join(root,directory,relative)));
  const [storage,views,bag,stats]=await Promise.all(['dist/game/storage.js','dist/ui/views.js','dist/game/bag.js','dist/game/stats.js'].map(mod));
  const c=storage.readSave(fixture);requireThat(JSON.stringify(fixture)===unchanged,'Reading a fixture mutated the shared input');
  const before=JSON.stringify(c),ctx={...bag.bagDefaults,selected:new Set(),dao:{tab:'overview'},trade:{tab:'overview'},filter:'all',logPage:1};
  const render=()=>views.content('log',c,ctx),html=stats.withStatsSnapshot?stats.withStatsSnapshot(c,render):render();
  requireThat(typeof html==='string'&&html.length>0,'The historical log view did not render');requireThat(JSON.stringify(c)===before,'The historical view mutated the fixture');
  runs.push({directory,saveReadable:true,saveVersion:c.saveVersion,storedLogs:c.logs.length,gameplayProjectionSha256:hash('sha256',JSON.stringify(projection(c))),htmlCharacters:html.length,viewPure:true});
 }
 requireThat(runs[0].gameplayProjectionSha256===runs[1].gameplayProjectionSha256,'Shared fixture changes gameplay across source readers');
 return {fixtureSha256:hash('sha256',bytes),fixtureSeed:'perf-browser-fixed',fixtureAt:fixture.lastAt,route:'log',storedLogs:180,runs,browserStorageOpened:false,timingMeasured:false,scope:'Reader and pure-render readiness only. A browser driver must instantiate the same paired fresh fixture with the approved clock policy; this fixed-time preflight is not a cold-boot measurement.'};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(process.argv[2]||fileURLToPath(new URL('./fixtures/v050',import.meta.url)));
 const source=await verifyV050Sources(root),fixture=await probeV050StartupFixture(root);
 console.log(JSON.stringify({status:'SOURCE_AND_FIXTURE_READY_BROWSER_GATE_NOT_VERIFIED',source,fixture,requiredBrowserCapabilities:V050_BROWSER_REQUIREMENTS,unavailableInCurrentCUA:['CPU throttling','Explicit GC','CDP retained heap counters'],notEstablishedInThisRun:['Matched fresh-context/cache/network profile control'],performanceAcceptance:'NOT_VERIFIED',browserRun:false},null,2));
}
