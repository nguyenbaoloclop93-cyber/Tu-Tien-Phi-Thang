// Reproducible synthetic CPU benchmark; run baseline and candidate in fresh processes.
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {mkdir,writeFile,readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
const root=path.resolve(process.argv[2]||'.');
const sourceCommit=process.env.TTPT_SOURCE_COMMIT||process.env.GITHUB_SHA||null;
if(!/^[a-f0-9]{40}$/.test(sourceCommit||''))throw Error('Set TTPT_SOURCE_COMMIT or GITHUB_SHA to the explicit source commit being measured.');
const sha256=value=>createHash('sha256').update(value).digest('hex');
const canonical=value=>JSON.stringify(value,(_,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
const runtimeHashScope='dist-all-files-path-size-content-v1';
async function runtimeHash(){
 const hash=createHash('sha256');
 async function walk(relative){for(const entry of (await readdir(path.join(root,relative),{withFileTypes:true})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const key=relative+'/'+entry.name;
  if(entry.isDirectory())await walk(key);
  else if(entry.isFile()){const bytes=await readFile(path.join(root,key));hash.update(key+'\0'+bytes.length+'\0').update(bytes).update('\0')}
  else throw Error('Unsupported runtime entry: '+key);
 }}
 await walk('dist');return hash.digest('hex');
}
const configuration={benchmark:'opt-core-performance-v1',fixtureSeed:'opt-perf-fixed',fixtureAt:1740000000123,iterations:13,warmupIterations:3,measuredSamples:10,offlineAdvanceMs:86400000,offline:true,storedLogs:180,renderPage:'log',rendersPerSample:100};
const harnessSha256=sha256(await readFile(new URL(import.meta.url))),configSha256=sha256(canonical({configuration,harnessSha256}));
const runtimeSha256Before=await runtimeHash();
const mod=p=>import(pathToFileURL(path.join(root,p)));
const {createCharacter,advance}=await mod('dist/game/engine.js');
const {readSave}=await mod('dist/game/storage.js');
const {VERSION}=await mod('dist/game/data.js');
const {content}=await mod('dist/ui/views.js');
const {bagDefaults}=await mod('dist/game/bag.js');
const st=await mod('dist/game/stats.js');
const render=(c,fn)=>st.withStatsSnapshot?st.withStatsSnapshot(c,fn):fn();
const base=()=>createCharacter({name:'Synthetic performance',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'opt-perf-fixed'},1740000000123);
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const samples=[];let oracle;
for(let n=0;n<13;n++){
 const c=base(),start=performance.now();advance(c,c.lastAt+86400000,true);const ms=performance.now()-start;
 if(n>=3)samples.push(ms);oracle={qi:c.qi,carry:c.carry,worldMs:c.worldMs,rng:c.rng};readSave(c);
}
const c=base();for(let i=0;i<180;i++)c.logs.push({at:c.lastAt-i,type:'system',text:'Synthetic benchmark entry '+i});c.logs=c.logs.slice(0,180);
const ctx={...bagDefaults,selected:new Set(),dao:{tab:'overview'},trade:{tab:'overview'},filter:'all',logPage:1};
const screen=[];let bytes;
for(let n=0;n<13;n++){const start=performance.now();for(let k=0;k<100;k++)bytes=render(c,()=>content('log',c,ctx)).length;const ms=(performance.now()-start)/100;if(n>=3)screen.push(ms)}
const runtimeSha256After=await runtimeHash();
const result={version:VERSION,kind:'synthetic-no-player-data',root,node:process.version,sourceCommit,runtimeHashScope,runtimeSha256Before,runtimeSha256After,configuration,harnessSha256,configSha256,offlineMs:{median:median(samples),samples},logRenderMs:{median:median(screen),samples:screen},htmlCharacters:bytes,oracle};
await mkdir('qa/results',{recursive:true});const output=process.argv[3]||'qa/results/opt-core-performance.json';await writeFile(output,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
if(runtimeSha256Before!==runtimeSha256After)throw Error('Runtime changed during the core performance measurement.');
