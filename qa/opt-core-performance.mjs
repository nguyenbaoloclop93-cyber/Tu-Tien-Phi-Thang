// Reproducible synthetic CPU benchmark; run baseline and candidate in fresh processes.
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
const root=path.resolve(process.argv[2]||'.');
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
const result={version:VERSION,kind:'synthetic-no-player-data',root,node:process.version,offlineMs:{median:median(samples),samples},logRenderMs:{median:median(screen),samples:screen},htmlCharacters:bytes,oracle};
await mkdir('qa/results',{recursive:true});const output=process.argv[3]||'qa/results/opt-core-performance.json';await writeFile(output,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
