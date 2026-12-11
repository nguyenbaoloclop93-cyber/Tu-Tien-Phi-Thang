// QA-only HTTP handler factory. Importing/creating it never opens a socket or
// Preview. The main supported preview server calls the returned handler first.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {audioTelemetryBootstrap} from './site-audio-browser.mjs';
import {assertCombatAudioSource,createCombatAudioErrorCollector,combatAudioQaCharacter,instrumentCombatAudioApp,installNativeCombatMixerProbe,createCombatAudioBrowserSession} from './combat-audio-browser.mjs';

const hash=value=>createHash('sha256').update(value).digest('hex');
const serial=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const owners=['qa/site-audio-browser.mjs','qa/combat-audio-browser.mjs','qa/combat-audio-dashboard.mjs'];
const groupNames=[...createCombatAudioBrowserSession.toString().matchAll(/check\('([^']+)'/g)].map(match=>match[1]);

export async function combatAudioDashboardProgram(cfg,helpers){
 const frame=document.querySelector('#combat-audio-app'),statusNode=document.querySelector('#combat-audio-status'),instructions=document.querySelector('#combat-audio-instructions'),reportNode=document.querySelector('#combat-audio-report'),binding=document.querySelector('#combat-audio-binding'),nativeButton=document.querySelector('#combat-audio-mixer');
 let session=null,probe=null,phase='setup',busy=false,terminal=false,lastMetadata=null;
 const refresh=()=>{if(session)reportNode.textContent=JSON.stringify(session.snapshot(),null,2);};
 const setPhase=({phase:next,message})=>{phase=next;document.documentElement.dataset.combatAudioQaPhase=next;statusNode.textContent=next;instructions.textContent=message;for(const button of document.querySelectorAll('[data-combat-phase]'))button.disabled=button.dataset.combatPhase!==next;nativeButton.disabled=next!=='mixer';refresh();};
 const getMetadata=async()=>{const response=await fetch('/_qa/combat-audio/metadata',{cache:'no-store'});if(!response.ok)throw Error('Combat audio metadata is unavailable.');lastMetadata=await response.json();binding.textContent=JSON.stringify(lastMetadata,null,2);return lastMetadata;};
 const persist=async report=>{reportNode.textContent=JSON.stringify(report,null,2);const response=await fetch('/_qa/combat-audio/result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report)}),result=await response.json();if(!response.ok||!result.saved)throw Error('Report could not be stored: '+(result.error||response.status));document.querySelector('#combat-audio-saved').textContent=result.path;};
 async function failed(error){
  if(terminal)return;terminal=true;probe?.dispose();
  let report=session?.snapshot()||{kind:'SITE_R4_COMBAT_AUDIO_NATIVE_QA',runId:cfg.runId,runtimePrefix:cfg.base,accountScope:cfg.scope,sourceStart:lastMetadata||cfg.metadata,sourceEnd:null,checks:[],errorHistory:[],syntheticOnly:true,physicalAudition:'NOT_PERFORMED'};
  report.status='FAIL';report.finishedAt=new Date().toISOString();report.runnerError=String(error.message||error);
  try{report.sourceEnd=await getMetadata();}catch(e){report.metadataError=String(e.message||e);}
  try{await session?.dispose();}catch(e){report.cleanupError=String(e.message||e);}
  if(session)report.errorHistory=session.snapshot().errorHistory;
  setPhase({phase:'failed',message:'This attempt is stopped. Its failure is preserved; do not clear or retry this namespace.'});reportNode.textContent=JSON.stringify(report,null,2);
  try{await persist(report);}catch(e){document.querySelector('#combat-audio-saved').textContent=e.message;}
 }
 const run=async fn=>{if(busy||terminal)return;busy=true;try{await fn();refresh();}catch(error){await failed(error);}finally{busy=false;}};
 try{
  session=await helpers.createSession(cfg,{frame,getMetadata,fixture:helpers.fixture,validateSource:helpers.validateSource,errorCollectorFactory:helpers.errorCollectorFactory,onStatus:setPhase});
  const module=await import(cfg.base+'ui/ui-audio.js');
  probe=helpers.installProbe(nativeButton,module.createUiAudio,()=>window.__ttptAudioQa.snapshot(),result=>{
   document.querySelector('#combat-audio-mixer-result').textContent=JSON.stringify(result,null,2);
   if(result.status==='PASS')void run(()=>session.acceptMixer(result));
   else if(result.status==='FAIL')void failed(Error(result.error));
   else instructions.textContent='Native resume is pending. Wait until ready, then click this same mixer button genuinely; no sound was queued.';
  });
  const actions={prepare:()=>session.prepare(),enable:()=>session.checkEnabled(),preview:()=>session.checkPreview(),'prepare-live':()=>session.prepareLive(),takeover:()=>session.checkLive(),recovery:()=>session.checkRecoveryAndReload(),offline:()=>session.checkOfflineLoad(),future:()=>session.checkFuturePreference(),finish:async()=>{
   await session.finish();await session.dispose();probe.dispose();const report=session.snapshot(),errors=window.__ttptAudioQa.snapshot().errors;
   if(errors.length||report.errorHistory.length)throw Error('An actual native mixer/app document reported an error.');await persist(report);terminal=true;setPhase({phase:'done',message:'Ten native API/source-bound groups completed. Physical sound audibility is not claimed.'});
  }};
  for(const button of document.querySelectorAll('[data-combat-phase]'))button.addEventListener('click',()=>{if(button.dataset.combatPhase!==phase)return;button.disabled=true;void run(actions[phase]);});
  window.addEventListener('pagehide',()=>{probe?.dispose();void session?.dispose();});
  setPhase({phase:'prepare',message:'Confirm the exact source binding, then prepare the fresh synthetic account. Positive audio actions require real browser clicks in the app or mixer button.'});
 }catch(error){await failed(error);}
}

export function combatAudioDashboardHtml(cfg){
 const buttons=[['prepare','Prepare isolated QA'],['enable','Check trusted enable'],['preview','Check trusted preview'],['prepare-live','Prepare live duel'],['takeover','Check committed live audio'],['recovery','Check recovery and reload'],['offline','Check offline load'],['future','Check future preference'],['finish','Finish and save']];
 const helpers='{createSession:'+createCombatAudioBrowserSession.toString()+',fixture:'+combatAudioQaCharacter.toString()+',validateSource:'+assertCombatAudioSource.toString()+',errorCollectorFactory:'+createCombatAudioErrorCollector.toString()+',installProbe:'+installNativeCombatMixerProbe.toString()+'}';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Native combat audio QA</title><style>body{font:16px system-ui;background:#101e1d;color:#e4f4eb;margin:18px}button{font:inherit;color:inherit;background:#205d48;border:1px solid #80bb9a;padding:10px;margin:4px}button:disabled{opacity:.45}iframe{display:block;width:375px;max-width:100%;height:1050px;border:2px solid #80bb9a;margin:16px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere}details{margin:12px 0}</style><script data-combat-dashboard-telemetry>('+audioTelemetryBootstrap.toString()+')();</script></head><body><h1>Native combat audio QA</h1><p>Owned synthetic account only. Ten prepared groups; no player data is opened or cleared. Native calls do not certify physical audibility.</p><p id="combat-audio-status">SETUP</p><p id="combat-audio-instructions"></p><details open><summary>Exact source and clean QA binding</summary><pre id="combat-audio-binding"></pre></details><div>'+buttons.map(([id,label])=>'<button data-combat-phase="'+id+'" disabled>'+label+'</button>').join('')+'</div><button id="combat-audio-mixer" disabled>Run native UI + combat mixer — trusted click</button><pre id="combat-audio-mixer-result"></pre><iframe id="combat-audio-app" title="Actual combat audio app"></iframe><p id="combat-audio-saved"></p><details open><summary>Unmodified attempt report</summary><pre id="combat-audio-report"></pre></details><script type="module">('+combatAudioDashboardProgram.toString()+')('+serial(cfg)+','+helpers+');</script></body></html>';
}

export async function createCombatAudioQaHandler({root,getMetadata,expected}){
 root=path.resolve(root);
 if(typeof getMetadata!=='function'||!/^[a-f0-9]{40}$/.test(expected?.source||'')||!/^[a-f0-9]{64}$/.test(expected?.runtime||''))throw Error('Combat audio handler requires the main exact source/runtime gate.');
 if(groupNames.length!==10||new Set(groupNames).size!==10)throw Error('Combat audio group contract changed; review the report gate.');
 const runId=randomBytes(8).toString('hex'),base='/site-combat-audio-qa-'+runId+'/',scope=hash('site-combat-audio:'+runId),namespace={runId,base,scope};
 const outputRelative='docs/master-v32/SITE_COMBAT_AUDIO_NATIVE_'+runId+'.json',output=path.join(root,outputRelative);
 async function metadata(){
  const upstream=await getMetadata(),files=await Promise.all(owners.map(async file=>({path:file,sha256:hash(await fs.readFile(path.join(root,file)))})));
  let tracked=true;try{execFileSync('git',['ls-files','--error-unmatch','--',...owners],{cwd:root,stdio:'pipe'});}catch{tracked=false;}
  const dirty=execFileSync('git',['diff','--name-only','HEAD','--',...owners],{cwd:root,encoding:'utf8'}).trim().split('\n').filter(Boolean),byName=file=>files.find(row=>row.path===file).sha256;
  return {...upstream,combatAudioHelperSHA256:byName('qa/combat-audio-browser.mjs'),combatAudioDashboardSHA256:byName('qa/combat-audio-dashboard.mjs'),combatAudioLegacyHarnessSHA256:byName('qa/site-audio-browser.mjs'),combatAudioNamespace:namespace,combatAudioSources:files,qaTracked:upstream.qaTracked===true&&tracked,qaDirtyFiles:[...new Set([...(Array.isArray(upstream.qaDirtyFiles)?upstream.qaDirtyFiles:['upstream-qa-tracking-unavailable']),...dirty])],time:new Date().toISOString()};
 }
 const initial=await metadata(),bound={source:expected.source,runtime:expected.runtime,helper:initial.combatAudioHelperSHA256,dashboard:initial.combatAudioDashboardSHA256};
 assertCombatAudioSource(initial,bound);
 const cfg={...namespace,appUrl:base+'qa-combat-audio-app.html',expected:bound,metadata:initial};
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff'};
 async function body(req){const chunks=[];let bytes=0;for await(const chunk of req){const buffer=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);bytes+=buffer.length;if(bytes>2*1024*1024)throw Error('Combat audio report exceeds its bounded size.');chunks.push(buffer);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
 const handler=async(req,res,pathname=new URL(req.url,'http://localhost').pathname)=>{
  if(pathname!=='/_qa/combat-audio'&&!pathname.startsWith('/_qa/combat-audio/')&&!pathname.startsWith(base))return false;
  const send=(code,type,value)=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(value);};
  try{
   if(pathname==='/_qa/combat-audio/'||pathname==='/_qa/combat-audio'){
    const current=await metadata();assertCombatAudioSource(current,bound);send(200,'text/html; charset=utf-8',combatAudioDashboardHtml({...cfg,metadata:current}));return true;
   }
   if(pathname==='/_qa/combat-audio/metadata'){send(200,'application/json',JSON.stringify(await metadata()));return true;}
   if(pathname==='/_qa/combat-audio/result'&&req.method==='POST'){
    const report=await body(req);
    if(report.kind!=='SITE_R4_COMBAT_AUDIO_NATIVE_QA'||report.runId!==runId||report.runtimePrefix!==base||report.accountScope!==scope||!['PASS','FAIL'].includes(report.status))throw Error('Combat audio report namespace/status mismatch.');
    if(report.status==='PASS'){
     const current=await metadata();assertCombatAudioSource(current,bound);assertCombatAudioSource(report.sourceStart,bound);assertCombatAudioSource(report.sourceEnd,bound);
     if(report.syntheticOnly!==true||report.physicalAudition!=='NOT_PERFORMED')throw Error('Combat audio report must preserve the synthetic/native-API scope.');
     if([report.sourceStart,report.sourceEnd].some(value=>value.combatAudioNamespace?.runId!==runId||value.combatAudioNamespace?.base!==base||value.combatAudioNamespace?.scope!==scope))throw Error('Combat audio report source namespace changed.');
     if(!Array.isArray(report.checks)||report.checks.length!==10||report.checks.some((row,index)=>row.name!==groupNames[index]||row.status!=='PASS')||!Array.isArray(report.errorHistory)||report.errorHistory.length)throw Error('Combat audio report has missing/failed groups or preserved document errors.');
    }
    await fs.mkdir(path.dirname(output),{recursive:true});await fs.writeFile(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});send(200,'application/json',JSON.stringify({saved:true,status:report.status,path:outputRelative}));return true;
   }
   if(!pathname.startsWith(base)){send(404,'text/plain','Not found');return true;}
   const key=decodeURIComponent(pathname.slice(base.length))||'index.html';
   if(key==='access-check.json'){send(200,'application/json',JSON.stringify({site:'tu-tien-phi-thang',scope,legacy:false}));return true;}
   if(key==='qa-combat-audio-app.html'){send(200,'text/html; charset=utf-8',instrumentCombatAudioApp(await fs.readFile(path.join(root,'dist/index.html'),'utf8')));return true;}
   const file=path.resolve(root,'dist',key),dist=path.join(root,'dist')+path.sep;
   if(!file.startsWith(dist)||key.startsWith('server/')||key.startsWith('.openai/')||key.includes('..')){send(404,'text/plain','Not found');return true;}
   try{send(200,mime[path.extname(file)]||'application/octet-stream',await fs.readFile(file));}catch(error){if(error.code==='ENOENT')send(404,'text/plain','Not found');else throw error;}return true;
  }catch(error){send(error.code==='EEXIST'?409:400,'application/json',JSON.stringify({saved:false,error:error.code==='EEXIST'?'Prior attempt report exists and is preserved.':String(error.message||error)}));return true;}
 };
 return Object.assign(handler,{route:'/_qa/combat-audio/',runtimePrefix:base,namespace:{...namespace},output:outputRelative,metadata});
}
