// Diagnostic only. The release benchmark remains opt-browser-performance.mjs.
// One matching synthetic cold-log workload per runtime, with CPU/heap profiles.
import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const baseline=path.resolve(process.argv[2]||'../v044-baseline');
const {createCharacter}=await import(pathToFileURL(path.join(baseline,'dist/game/engine.js')));
const out='qa/results/startup-diagnostic';await mkdir(out,{recursive:true});
const result={kind:'DIAGNOSTIC_NOT_RELEASE_BENCHMARK',syntheticOnly:true,parameters:{latencyMs:40,cpuSlowdown:4,downloadMbps:10,viewport:'390x844',storedLogs:180,serviceWorkers:'blocked'},runs:{}};

function summarizeCpu(profile){
 const nodes=new Map(profile.nodes.map(n=>[n.id,n])),byFrame=new Map(),byModule=new Map();
 for(let i=0;i<(profile.samples||[]).length;i++){
  const f=nodes.get(profile.samples[i])?.callFrame;if(!f)continue;
  const time=(profile.timeDeltas?.[i]||0)/1000,url=f.url?.replace(/^http:\/\/127\.0\.0\.1:\d+/,'')||'(native or idle)',key=url+' :: '+(f.functionName||'(anonymous)');
  byFrame.set(key,(byFrame.get(key)||0)+time);byModule.set(url,(byModule.get(url)||0)+time);
 }
 const top=m=>[...m].map(([name,selfMs])=>({name,selfMs})).sort((a,b)=>b.selfMs-a.selfMs).slice(0,35);
 return {durationMs:(profile.endTime-profile.startTime)/1000,topFrames:top(byFrame),topModules:top(byModule)};
}

function summarizeHeap(heap,sourceFiles){
 const {nodes,edges,strings}=heap,m=heap.snapshot.meta,nf=m.node_fields,ef=m.edge_fields,ns=nf.length,es=ef.length;
 const ti=nf.indexOf('type'),ni=nf.indexOf('name'),si=nf.indexOf('self_size'),ci=nf.indexOf('edge_count'),nt=m.node_types[ti],et=m.edge_types[0],N=nodes.length/ns;
 const offsets=new Int32Array(N+1),pred=Array.from({length:N},()=>[]),incoming=Array.from({length:N},()=>[]);
 for(let i=0;i<N;i++)offsets[i+1]=offsets[i]+nodes[i*ns+ci]*es;
 for(let from=0;from<N;from++)for(let k=offsets[from];k<offsets[from+1];k+=es){
  if(et[edges[k]]==='weak')continue;const to=edges[k+ef.indexOf('to_node')]/ns;pred[to].push(from);
  incoming[to].push({from,edge:et[edges[k]]==='element'?String(edges[k+1]):strings[edges[k+1]]});
 }
 const seen=new Uint8Array(N),post=[],stack=[{v:0,k:offsets[0]}];seen[0]=1;
 while(stack.length){const f=stack.at(-1);if(f.k>=offsets[f.v+1]){post.push(f.v);stack.pop();continue}const k=f.k;f.k+=es;if(et[edges[k]]==='weak')continue;const v=edges[k+2]/ns;if(!seen[v]){seen[v]=1;stack.push({v,k:offsets[v]})}}
 const rpo=post.slice().reverse(),rank=new Int32Array(N).fill(-1),idom=new Int32Array(N).fill(-1);rpo.forEach((v,i)=>rank[v]=i);idom[0]=0;
 const intersect=(a,b)=>{while(a!==b){while(rank[a]>rank[b])a=idom[a];while(rank[b]>rank[a])b=idom[b]}return a};
 let changed=true,passes=0;while(changed&&passes++<100){changed=false;for(const v of rpo.slice(1)){let p=-1;for(const q of pred[v])if(idom[q]!==-1)p=p===-1?q:intersect(p,q);if(p!==idom[v]){idom[v]=p;changed=true}}}
 if(changed)throw Error('Heap dominator analysis did not converge');
 const retained=Float64Array.from({length:N},(_,i)=>nodes[i*ns+si]),retainedJs=Float64Array.from({length:N},(_,i)=>nt[nodes[i*ns+ti]]==='native'?0:nodes[i*ns+si]);
 for(const v of post)if(v&&idom[v]>=0){retained[idom[v]]+=retained[v];retainedJs[idom[v]]+=retainedJs[v]}
 const type=i=>nt[nodes[i*ns+ti]],name=i=>strings[nodes[i*ns+ni]],short=s=>String(s).length>150?String(s).slice(0,150)+'…':String(s);
 const sourceByText=new Map(sourceFiles.map(x=>[x.text,x.path]));
 const children=i=>{const list=[];for(let k=offsets[i];k<offsets[i+1];k+=es)if(['property','context'].includes(et[edges[k]]))list.push({key:strings[edges[k+1]],to:edges[k+2]/ns});return list};
 const brief=i=>({index:i,type:type(i),name:sourceByText.get(name(i))||short(name(i)),selfBytes:nodes[i*ns+si],retainedBytes:retained[i],retainedJsBytes:retainedJs[i]});
 const child=(i,key)=>{for(let k=offsets[i];k<offsets[i+1];k+=es)if(et[edges[k]]!=='weak'&&strings[edges[k+1]]===key)return edges[k+2]/ns;return -1};
 const generatorSource=i=>{const f=child(i,'function'),shared=f>=0?child(f,'shared'):-1,script=shared>=0?child(shared,'script'):-1;return script>=0?name(script):''};
 function describe(i){const d=brief(i);d.owners=incoming[i].slice(0,6).map(x=>({edge:x.edge,node:brief(x.from)}));d.dominatorPath=[];let v=i;for(let j=0;j<5&&v&&idom[v]>=0;j++){v=idom[v];d.dominatorPath.push(brief(v))}return d}
 const order=Array.from({length:N},(_,i)=>i),byType=new Map(),sourceStrings=[];
 for(let i=0;i<N;i++){const t=type(i),x=byType.get(t)||{type:t,nodes:0,selfBytes:0};x.nodes++;x.selfBytes+=nodes[i*ns+si];byType.set(t,x);if(sourceByText.has(name(i)))sourceStrings.push({path:sourceByText.get(name(i)),selfBytes:nodes[i*ns+si],characters:name(i).length})}
 const objects=order.filter(i=>type(i)==='object'&&['Object','Array','Map','Set'].includes(name(i))),copies=[];
 for(const i of objects){const props=children(i),keys=props.map(x=>x.key);if(['saveVersion','id','qi','logs','inventory'].every(x=>keys.includes(x)))copies.push({...describe(i),id:name(props.find(x=>x.key==='id').to),keys})}
 return {nodes:N,edges:edges.length/es,reachableNodes:rpo.length,totalSelfBytes:nodes.filter((_,i)=>i%ns===si).reduce((a,b)=>a+b,0),dominatorPasses:passes,
  byType:[...byType.values()].sort((a,b)=>b.selfBytes-a.selfBytes),sourceStrings:sourceStrings.sort((a,b)=>b.selfBytes-a.selfBytes),
  largestSelf:order.sort((a,b)=>nodes[b*ns+si]-nodes[a*ns+si]).slice(0,35).map(describe),
  largestRetainers:order.filter(i=>!['synthetic','native'].includes(type(i))).sort((a,b)=>retained[b]-retained[a]).slice(0,35).map(describe),
  largestDataObjects:objects.sort((a,b)=>retainedJs[b]-retainedJs[a]).slice(0,80).map(i=>({...describe(i),keys:children(i).map(x=>x.key).slice(0,30)})),stateCopies:copies,
  scriptRetainers:order.filter(i=>type(i)==='code'&&name(i).includes('system / Script / http://')).map(describe),
  moduleGenerators:order.filter(i=>type(i)==='object'&&name(i)==='Generator'&&generatorSource(i).includes('http://')).map(i=>({...describe(i),source:generatorSource(i)}))};
}

if(process.argv.includes('--analyze-existing')){
 const saved=JSON.parse(await readFile(out+'/summary.json','utf8')),extra={};
 for(const [label,run] of Object.entries(saved.runs)){
  const sourceFiles=[];for(const mod of run.loadedModules){const rel=mod.path.slice(1);sourceFiles.push({path:rel,text:await readFile(path.join(run.root,'dist',rel),'utf8')})}
  const heap=summarizeHeap(JSON.parse(await readFile(out+'/'+label+'.heapsnapshot','utf8')),sourceFiles);
  extra[label]={stateCopies:heap.stateCopies,largestDataObjects:heap.largestDataObjects,scriptRetainers:heap.scriptRetainers,moduleGenerators:heap.moduleGenerators};
 }
 await writeFile(out+'/retainers.json',JSON.stringify(extra,null,2));console.log('Saved heap-retainer analysis without reopening a browser.');
}else{
for(const [label,root,port] of [['baseline',baseline,4197],['candidate',path.resolve('.'),4198]]){
 const server=spawn(process.execPath,['scripts/preview.mjs','--port',String(port)],{cwd:root,stdio:'ignore'});let browser;
 try{
  const base='http://127.0.0.1:'+port;let ready=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}if(!ready)throw Error('Diagnostic preview failed');
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/manifest.webmanifest');
  const c=createCharacter({name:'Performance QA',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'perf-browser-fixed'},Date.now());
  c.logs=Array.from({length:180},(_,i)=>({at:c.lastAt-i,type:'system',text:'Nhật ký mô phỏng kiểm thử '+i+' · nguồn dữ liệu giống nhau ở hai phiên bản.'}));
  await page.evaluate(async c=>{
   await new Promise((resolve,reject)=>{const q=indexedDB.open('tu-tien-phi-thang',2);q.onupgradeneeded=()=>{const db=q.result;db.createObjectStore('characters',{keyPath:'id'});db.createObjectStore('preserved',{keyPath:'id'}).createIndex('slot','slot')};q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction(['characters','preserved'],'readwrite');tx.objectStore('characters').add({id:c.id,current:c,backup:structuredClone(c)});tx.objectStore('preserved').put({id:'account-owner',scope:'0'.repeat(64)});tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}});
   localStorage.setItem('ttpt.active',c.id);localStorage.setItem('ttpt.guide:'+c.id,'done');
  },c);
  const session=await context.newCDPSession(page);await session.send('Network.enable');await session.send('Network.setCacheDisabled',{cacheDisabled:true});await session.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:500000});await session.send('Emulation.setCPUThrottlingRate',{rate:4});
  await session.send('Profiler.enable');await session.send('Profiler.start');await page.goto(base+'/#log',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('.profile strong')?.textContent==='Performance QA');
  const atReady=await page.evaluate(()=>({atMs:performance.now(),navigation:performance.getEntriesByType('navigation').map(x=>x.toJSON()),resources:performance.getEntriesByType('resource').map(x=>x.toJSON()),loading:!!document.querySelector('[data-view-loading]')}));
  const {profile}=await session.send('Profiler.stop');await session.send('Profiler.disable');await writeFile(out+'/'+label+'.cpuprofile',JSON.stringify(profile));
  if(await page.locator('#modal[open]').count())await page.locator('#modal[open] [data-act=close]').first().click();
  await page.evaluate(()=>document.fonts.ready);await session.send('HeapProfiler.collectGarbage');const heapUsage=await session.send('Runtime.getHeapUsage');
  const chunks=[];session.on('HeapProfiler.addHeapSnapshotChunk',x=>chunks.push(x.chunk));await session.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});
  const snapshot=chunks.join('');await writeFile(out+'/'+label+'.heapsnapshot',snapshot);
  const scripts=atReady.resources.filter(x=>new URL(x.name).pathname.endsWith('.js'));
  const files=[];for(const resource of scripts){const rel=new URL(resource.name).pathname.slice(1);try{files.push({path:rel,text:await readFile(path.join(root,'dist',rel),'utf8')})}catch{}}
  await browser.close();browser=null;
  result.runs[label]={root,browser:'Chromium',atReady,errors,heapUsage,loadedModules:scripts.map(x=>({path:new URL(x.name).pathname,startMs:x.startTime,endMs:x.responseEnd,durationMs:x.duration,bytes:x.decodedBodySize})).sort((a,b)=>a.startMs-b.startMs),cpu:summarizeCpu(profile),heap:summarizeHeap(JSON.parse(snapshot),files)};
  await writeFile(out+'/summary.json',JSON.stringify(result,null,2));console.log(JSON.stringify({label,atReadyMs:atReady.atMs,loadedModules:scripts.length,moduleBytes:scripts.reduce((sum,x)=>sum+x.decodedBodySize,0),heapBytes:heapUsage.usedSize,topModules:result.runs[label].cpu.topModules.slice(0,8),topHeapTypes:result.runs[label].heap.byType.slice(0,8)}));
 }finally{await browser?.close();server.kill('SIGTERM')}
}
}
