// Standalone, preview-only R22 audio QA. The functional suite is separate; audio behavior is unchanged.
// Launch only through sites-preview with --expect-source and --expect-main-harness.
// This script never changes production runtime, clears storage, or opens a real account.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomBytes,createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const here=fileURLToPath(import.meta.url),root=path.resolve(path.dirname(here),'..');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const serial=value=>JSON.stringify(value).replace(/</g,'\\u003c');

export function audioQaCharacter(createCharacter,readSave,now){
 const c=createCharacter({name:'Âm Ngọc QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'custom',seed:'r14-audio-browser'},now);
 c.training=false;c.extensionForFuture={keep:['audio-presentation',8,3]};
 return readSave(c);
}

export function assertAudioSource(metadata,expected){
 if(!/^[a-f0-9]{40}$/.test(expected.source||''))throw Error('An exact --expect-source SHA is required.');
 if(!/^[a-f0-9]{64}$/.test(expected.mainHarness||''))throw Error('An exact --expect-main-harness SHA256 is required.');
 if(metadata.gitHead!==expected.source)throw Error('Requested source differs from the checkout HEAD.');
 if(metadata.mainHarnessSHA256!==expected.mainHarness)throw Error('Requested functional harness differs from the checkout.');
 return true;
}

// Passthrough instrumentation. No mock context, event.isTrusted override, clocks,
// audio policy override, or automatic playback. Native method results are returned.
export function audioTelemetryBootstrap(){
 const contexts=[],events=[],errors=[],Native=window.AudioContext||window.webkitAudioContext;
 const push=(items,value)=>{items.push(value);if(items.length>240)items.shift();};
 const recordEvent=(kind,event,extra={})=>push(events,{kind,trusted:event.isTrusted===true,at:performance.now(),...extra});
 const describe=node=>node?.getAttribute?.('data-ui-audio')||node?.getAttribute?.('name')||node?.getAttribute?.('data-nav')||node?.tagName||null;
 document.addEventListener('click',event=>{
  const target=event.target?.closest?.('[data-ui-audio],[data-nav],[data-act]');
  if(!target)return;
  const entry={kind:'click',trusted:event.isTrusted===true,at:performance.now(),command:target.dataset.uiAudio||target.dataset.nav||target.dataset.act,focusBefore:describe(document.activeElement)};
  push(events,entry);queueMicrotask(()=>{entry.focusAfter=describe(document.activeElement);entry.defaultPrevented=event.defaultPrevented;});
 },true);
 document.addEventListener('visibilitychange',event=>recordEvent('visibility',event,{hidden:document.hidden}));
 window.addEventListener('pagehide',event=>recordEvent('pagehide',event,{persisted:event.persisted}));
 window.addEventListener('storage',event=>{if(event.key?.endsWith('.audio-v1'))recordEvent('audio-storage',event);});
 window.addEventListener('error',event=>push(errors,{kind:'error',message:String(event.message)}));
 window.addEventListener('unhandledrejection',event=>push(errors,{kind:'rejection',message:String(event.reason?.message||event.reason)}));
 if(typeof Native==='function'){
  const Wrapped=new Proxy(Native,{construct(Target,args){
   const context=Reflect.construct(Target,args),entry={id:contexts.length+1,context,createdAt:performance.now(),resumes:0,closes:0,oscillators:[]};contexts.push(entry);
   const resume=context.resume,close=context.close,createOscillator=context.createOscillator;
   context.resume=function(...args){entry.resumes++;return Reflect.apply(resume,this,args);};
   context.close=function(...args){entry.closes++;return Reflect.apply(close,this,args);};
   context.createOscillator=function(...args){
    const oscillator=Reflect.apply(createOscillator,this,args),row={starts:[],stops:[],ended:0};entry.oscillators.push(row);
    const start=oscillator.start,stop=oscillator.stop;
    oscillator.start=function(...args){const value=Reflect.apply(start,this,args);row.starts.push(args);return value;};
    oscillator.stop=function(...args){const value=Reflect.apply(stop,this,args);row.stops.push(args);return value;};
    oscillator.addEventListener('ended',()=>row.ended++);return oscillator;
   };
   return context;
  }});
  if(window.AudioContext)window.AudioContext=Wrapped;
  else window.webkitAudioContext=Wrapped;
 }
 Object.defineProperty(window,'__ttptAudioQa',{value:Object.freeze({snapshot(){return {
  available:typeof Native==='function',contexts:contexts.map(x=>({id:x.id,state:x.context.state,createdAt:x.createdAt,resumes:x.resumes,closes:x.closes,oscillators:x.oscillators.map(o=>({starts:o.starts.map(x=>[...x]),stops:o.stops.map(x=>[...x]),ended:o.ended}))})),events:events.map(x=>({...x})),errors:errors.map(x=>({...x}))
 };}}),writable:false,configurable:false});
}

export function instrumentAudioApp(index){
 if(!index.includes('<head>'))throw Error('Expected an actual app HTML head.');
 return index.replace('<head>','<head><script data-audio-qa-instrumentation>('+audioTelemetryBootstrap.toString()+')();</script>');
}

export async function audioDashboardScript(cfg,fixture){
 const status=document.querySelector('#audio-status'),instructions=document.querySelector('#audio-instructions'),results=document.querySelector('#audio-results'),reportNode=document.querySelector('#audio-report'),frame=document.querySelector('#audio-app');
 const report={kind:'SITE_R4_R22_AUDIO_REAL_BROWSER_QA',status:'PREPARED_NOT_EXECUTED',syntheticOnly:true,startedAt:null,sourceStart:null,sourceEnd:null,checks:[],limitations:[
  'Separate from the retained 134 functional groups and the new reserve group; no inherited browser PASS is claimed.',
  'Native AudioContext/oscillator calls are observed through passthrough instrumentation; no physical-device audition is claimed.',
  'A synthetic host document retains and renews the writer lease. The actual app is read-only, so raw character envelope equality can be assessed without timer or clock overrides. Lease metadata transactions still occur.',
  '320/375 widths are same-origin iframe CSS viewports, not physical mobile devices.',
  'Programmatic click is a negative case. Positive audio actions require actual trusted browser input.',
  'Foreign preference coverage uses an owned synthetic key, not a full authentication switch.'
 ]};
 let phase='prepare',modules,character,baseline,renew,refs,enabledSnapshot,previewSnapshot,visibleBaseline,oldTelemetry,foreignKey,foreignValue;
 const assert=(ok,message)=>{if(!ok)throw Error(message);};
 const equal=(a,b,message)=>assert(JSON.stringify(a)===JSON.stringify(b),message);
 const wait=async(fn,label,ms=15000)=>{const end=performance.now()+ms;while(performance.now()<end){const v=await fn();if(v)return v;await new Promise(resolve=>setTimeout(resolve,40));}throw Error('Timed out: '+label);};
 const sha=async value=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value))))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const pauseFrames=win=>new Promise(resolve=>win.requestAnimationFrame(()=>win.requestAnimationFrame(resolve)));
 const doc=()=>frame.contentDocument,win=()=>frame.contentWindow,observedErrors=[];
 const collect=t=>{for(const error of t.errors){const key=JSON.stringify(error);if(!observedErrors.some(x=>JSON.stringify(x)===key))observedErrors.push(error);}return t;};
 const telemetry=()=>collect(win().__ttptAudioQa.snapshot());
 const starts=t=>t.contexts.reduce((n,c)=>n+c.oscillators.reduce((v,o)=>v+o.starts.length,0),0);
 const closes=t=>t.contexts.reduce((n,c)=>n+c.closes,0);
 const audioState=()=>doc()?.querySelector('[data-ui-audio-state]')?.getAttribute('data-ui-audio-state');
 const preference=()=>localStorage.getItem(modules.scope.accountPref('audio-v1'));
 const raw=()=>modules.storage.rawSlot(character.id);
 const unchanged=async()=>{equal(await raw(),baseline,'Audio action changed character current, backup or revision');assert(localStorage.getItem(foreignKey)===foreignValue,'Foreign synthetic preference changed');};
 const snapshotRefs=()=>({form:doc().querySelector('#difficultyform'),select:doc().querySelector('[name="difficulty"]'),input:doc().querySelector('[name="custom_rate"]'),toggle:doc().querySelector('[data-ui-audio="toggle"]'),preview:doc().querySelector('[data-ui-audio="preview"]')});
 const sameNodes=()=>{const now=snapshotRefs();for(const name of Object.keys(refs))assert(now[name]===refs[name],'Audio patch replaced '+name);};
 const draftKept=()=>{sameNodes();assert(refs.select.value==='custom'&&refs.input.value==='1.7','Unfinished custom difficulty draft was changed');};
 const lastTrusted=(command,t=telemetry())=>t.events.findLast(x=>x.kind==='click'&&x.command===command&&x.trusted);
 const setPhase=(next,message)=>{phase=next;document.documentElement.dataset.audioQaPhase=next;status.textContent=next;instructions.textContent=message;for(const button of document.querySelectorAll('[data-phase]'))button.disabled=button.dataset.phase!==next;};
 const saveVisible=()=>{reportNode.textContent=JSON.stringify(report,null,2);};
 const check=async(name,fn)=>{const li=document.createElement('li');li.textContent='RUNNING '+name;results.append(li);try{const detail=await fn();report.checks.push({name,status:'PASS',detail});li.textContent='PASS '+name;saveVisible();return detail;}catch(error){report.checks.push({name,status:'FAIL',error:String(error.message||error)});li.textContent='FAIL '+name+': '+error.message;setPhase('failed','Preserve this attempt. Do not clear storage or retry in this namespace.');report.status='FAIL';saveVisible();throw error;}};
 const readyApp=async()=>{
  await wait(()=>doc()?.documentElement.dataset.gate==='open'&&doc().querySelector('.opt-readonly')&&doc().querySelector('[name="custom_rate"]'),'read-only actual app settings',65000);
  if('serviceWorker' in win().navigator){await Promise.race([win().navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('App service worker readiness timeout')),45000))]);await wait(()=>doc()?.body.textContent.includes('Đã tải đủ tài nguyên.'),'stable offline status');}
  await pauseFrames(win());refs=snapshotRefs();assert(refs.input&&refs.toggle&&refs.preview,'Audio/settings controls missing');await unchanged();
 };
 const negativeClicks=()=>{
  const before=telemetry(),stored=preference();refs.toggle.click();refs.preview.click();refs.toggle.dispatchEvent(new (win().MouseEvent)('click',{bubbles:true}));
  equal(telemetry().contexts,before.contexts,'Programmatic click reached native audio');assert(preference()===stored,'Programmatic click changed audio preference');
  return {nativeContexts:before.contexts.length,nativeStarts:starts(before),preferenceUnchanged:true,untrustedClickObserved:telemetry().events.some(x=>x.kind==='click'&&!x.trusted)};
 };
 const loadFrame=async()=>{const previous=doc();frame.src=cfg.base+'qa-audio-app.html#settings';await wait(()=>doc()!==previous,'new actual app document');await readyApp();};
 const meta=await(await fetch('/_qa/audio/metadata',{cache:'no-store'})).json();document.querySelector('#source-binding').textContent=JSON.stringify(meta,null,2);
 const confirmSource=()=>{
  assert(meta.gitHead===cfg.expected.source,'Live metadata source differs from the requested source');
  assert(meta.mainHarnessSHA256===cfg.expected.mainHarness,'Main functional harness does not match');
  assert(meta.audioHarnessSHA256===cfg.metadata.audioHarnessSHA256,'Audio harness changed after server start');
  assert(meta.config.runId===cfg.runId&&meta.config.base===cfg.base,'Fresh audio namespace binding mismatch');
 };
 confirmSource();
 const actions={
  async prepare(){
   report.startedAt=new Date().toISOString();report.status='RUNNING';report.sourceStart=meta;report.runtimePrefix=cfg.base;
   await check('Fresh synthetic account and real IndexedDB readonly app binding',async()=>{
    const [session,storage,engine,scope]=await Promise.all(['session.js','game/storage.js','game/engine.js','scope.js'].map(file=>import(cfg.base+file)));modules={session,storage,engine,scope};
    assert(await session.verifyAccess((url,options)=>fetch(cfg.base+'access-check.json',options))==='open','Synthetic account verification failed');assert(scope.accountId()===cfg.scope,'Account scope mismatch');equal(await storage.listSlots(),[],'Synthetic audio namespace was already populated');
    character=fixture(engine.createCharacter,storage.readSave,Date.now());await storage.addSlot(character);await storage.acquireWriter(character.id);storage.setPref('active',character.id);
    assert(preference()===null,'Audio preference is not initially absent');foreignKey=scope.accountPref('qa-audio-foreign-control');foreignValue='preserve-r14';localStorage.setItem(foreignKey,foreignValue);baseline=await raw();renew=setInterval(()=>storage.renewWriter(character.id).catch(error=>{report.leaseError=String(error.message);}),5000);
    await loadFrame();return {saveVersion:character.saveVersion,databaseVersion:storage.DATABASE_VERSION,appReadonlyBanner:true,rawEnvelopeSHA256:await sha(baseline),realIndexedDB:true,leaseMetadataExcludedFromNoWriteClaim:true};
   });
   await check('Default mute creates no native AudioContext or oscillator',async()=>{const t=telemetry();assert(t.available,'Native AudioContext unavailable');assert(t.contexts.length===0&&starts(t)===0,'Default mute created audio');assert(audioState()==='muted'&&refs.preview.disabled&&refs.toggle.getAttribute('aria-pressed')==='false','Default audio UI mismatch');await unchanged();return {phase:audioState(),nativeContexts:0,nativeStarts:0,rawEnvelopeUnchanged:true};});
   await check('Untrusted initial click cannot enable preference or create audio',async()=>{const detail=negativeClicks();await unchanged();return detail;});
   setPhase('enable','In the actual app, enter 1.7 in custom_rate without saving. Then click Bật âm thanh with a trusted browser click. Finally use Check enabled below.');
  },
  async enable(){
   await check('Trusted enable updates the actual settings panel and preserves its draft',async()=>{
    await wait(()=>audioState()==='ready','native audio ready');await pauseFrames(win());const t=telemetry(),event=lastTrusted('toggle',t);assert(event,'No trusted toggle click was observed');assert(t.contexts.length===1&&t.contexts[0].state==='running','No single running native context');assert(starts(t)<=1,'Enable replayed more than one sound');equal(JSON.parse(preference()),{version:1,enabled:true},'Enable preference mismatch');assert(refs.toggle.getAttribute('aria-pressed')==='true'&&!refs.preview.disabled,'Enabled controls stale');assert(doc().querySelector('[data-ui-audio-state]').textContent.includes('Đã bật âm báo'),'Actual status text did not refresh');assert(event.focusAfter==='toggle','Trusted toggle focus was not retained by the patch');draftKept();await unchanged();enabledSnapshot=t;return {nativeContexts:t.contexts.length,nativeStartsOnEnable:starts(t),phase:audioState(),trustedToggle:true,sameButtonNode:true,unfinishedCustomRate:'1.7',rawEnvelopeUnchanged:true};
   });
   await check('Enabled programmatic preview and toggle stay silent',async()=>{const detail=negativeClicks();draftKept();await unchanged();return detail;});
   setPhase('preview','Click Nghe thử in the actual app with a trusted browser click, then Check preview.');
  },
  async preview(){
   await check('Trusted preview starts one native oscillator without a gameplay write',async()=>{const t=telemetry();assert(lastTrusted('preview',t),'Trusted preview click missing');assert(starts(t)===starts(enabledSnapshot)+1,'Preview did not start exactly one oscillator');const oscillator=t.contexts.flatMap(c=>c.oscillators).at(-1);assert(oscillator.starts.length===1&&oscillator.stops.length===1,'Native voice schedule incomplete');assert(Math.abs(oscillator.stops[0][0]-oscillator.starts[0][0]-.12)<1e-6,'Preview voice duration differs');draftKept();await unchanged();previewSnapshot=t;return {nativeStarts:starts(t),newStarts:1,scheduledSeconds:.12,audition:'NOT_PERFORMED',rawEnvelopeUnchanged:true};});
   setPhase('mute','Click Tắt âm thanh in the actual app with a trusted browser click, then Check mute.');
  },
  async mute(){
   await check('Trusted mute closes native context and keeps settings draft',async()=>{await wait(()=>telemetry().contexts.every(x=>x.state==='closed'),'native context close');const t=telemetry();assert(audioState()==='muted'&&refs.preview.disabled,'Mute UI stale');equal(JSON.parse(preference()),{version:1,enabled:false},'Mute preference mismatch');assert(closes(t)===closes(previewSnapshot)+1,'Mute did not close its native context once');assert(starts(t)===starts(previewSnapshot),'Mute played a sound');assert(lastTrusted('toggle',t)?.focusAfter==='toggle','Mute patch replaced button focus');draftKept();negativeClicks();await unchanged();return {phase:'muted',nativeCloseCalls:closes(t),noNewSound:true,draftRetained:true,rawEnvelopeUnchanged:true};});
   setPhase('focus-arm','Click Bật âm thanh again. After it is ready, press Arm focused storage check, then click the existing custom_rate input in the actual app.');
  },
  async 'focus-arm'(){
   await wait(()=>audioState()==='ready','re-enabled audio');const before=telemetry();draftKept();setPhase('focus-wait','Now click custom_rate in the actual app. The host will change only its owned audio preference through native storage events.');
   refs.input.addEventListener('focus',async event=>{
    try{await check('Native storage changes retain focused input and never autoplay',async()=>{
     assert(event.isTrusted===true,'Focused storage case requires a native focus event');assert(doc().activeElement===refs.input,'Input was not focused');modules.storage.setPref('audio-v1',JSON.stringify({version:1,enabled:false}));await wait(()=>audioState()==='muted','storage mute');draftKept();assert(doc().activeElement===refs.input,'Mute storage callback lost input focus');await wait(()=>telemetry().contexts.every(x=>x.state==='closed'),'storage close');
     modules.storage.setPref('audio-v1',JSON.stringify({version:1,enabled:true}));await wait(()=>audioState()==='gesture','stored-enable gesture phase');await pauseFrames(win());const after=telemetry();draftKept();assert(doc().activeElement===refs.input,'Enable storage callback lost input focus');assert(after.contexts.length===before.contexts.length&&starts(after)===starts(before),'Storage sync started or replayed native audio');assert(after.events.filter(x=>x.kind==='audio-storage'&&x.trusted).length>=2,'Native audio storage events were not observed');await unchanged();return {nativeFocus:true,nativeStorageEvents:after.events.filter(x=>x.kind==='audio-storage'&&x.trusted).length,inputNodeRetained:true,inputValue:'1.7',phase:'gesture',noAutoplay:true,rawEnvelopeUnchanged:true};
    });setPhase('reload','Reload the actual app with the button below. Stored enable must wait for a new trusted gesture.');}catch(error){await finishFailed(error);}
   },{once:true});
  },
  async reload(){
   await check('Persisted enable reload is silent and preserves the character envelope',async()=>{oldTelemetry=win().__ttptAudioQa;const previous=doc();win().location.reload();await wait(()=>doc()!==previous,'actual reload new document');await readyApp();const t=telemetry();assert(audioState()==='gesture','Stored enable reload did not wait for gesture');assert(t.contexts.length===0&&starts(t)===0,'Reload autoplayed');equal(JSON.parse(preference()),{version:1,enabled:true},'Enabled preference was lost');assert(refs.input.value===String(character.custom.rate),'Unsubmitted draft leaked into saved custom settings');assert(collect(oldTelemetry.snapshot()).events.some(x=>x.kind==='pagehide'&&x.trusted),'Actual reload pagehide not observed');negativeClicks();await unchanged();return {phase:'gesture',nativeContexts:0,nativeStarts:0,unsubmittedDraftNotSaved:true,nativePagehide:true,rawEnvelopeUnchanged:true};});
   setPhase('visibility-arm','Click Nghe thử to arm native audio; if it only resumes, no queued sound is expected. After ready, press Arm visibility check, open its peer tab, then return and Check visibility.');
  },
  async 'visibility-arm'(){await wait(()=>audioState()==='ready','native audio before visibility');visibleBaseline=telemetry();assert(visibleBaseline.contexts.some(x=>x.state==='running'),'No running context before hiding');setPhase('visibility-check','Open visibility peer in a separate foreground tab, then return here and Check visibility. No app click is needed on return.');document.querySelector('#visibility-peer').hidden=false;},
  async 'visibility-check'(){
   await check('Actual hidden and visible events stop context without replay',async()=>{const t=telemetry(),events=t.events.slice(visibleBaseline.events.length).filter(x=>x.kind==='visibility'&&x.trusted);assert(events.some(x=>x.hidden===true)&&events.some(x=>x.hidden===false),'Actual hidden/visible events were not observed after arming');assert(closes(t)>closes(visibleBaseline),'Visibility did not close native context');assert(t.contexts.every(x=>x.state==='closed'),'Hidden context is still open');assert(audioState()==='gesture','Return did not wait for another gesture');assert(starts(t)===starts(visibleBaseline),'Returning replayed a sound');await unchanged();return {nativeVisibilityEvents:events,closed:true,noReplay:true,rawEnvelopeUnchanged:true};});
   setPhase('pagehide','Click Nghe thử once more and wait until ready, then Leave actual app. The navigation must produce native pagehide and close its context.');
  },
  async pagehide(){
   await wait(()=>audioState()==='ready','native audio before pagehide');
   await check('Actual pagehide closes native context without saving through the readonly app',async()=>{const old=win().__ttptAudioQa,before=collect(old.snapshot());assert(before.contexts.some(x=>x.state==='running'),'No running native context before pagehide');frame.src=cfg.base+'qa-audio-idle.html';await wait(()=>doc()?.querySelector('[data-audio-idle]'),'idle navigation');await wait(()=>old.snapshot().contexts.every(x=>x.state==='closed'),'pagehide native close');const after=collect(old.snapshot());assert(after.events.slice(before.events.length).some(x=>x.kind==='pagehide'&&x.trusted),'Native pagehide missing');assert(closes(after)>closes(before)&&starts(after)===starts(before),'Pagehide close/replay mismatch');await unchanged();return {nativePagehide:true,closed:true,noReplay:true,rawEnvelopeUnchanged:true};});
   setPhase('future','Load a future-version preference in this owned synthetic namespace to check read-only controls and mobile layout.');
  },
  async future(){
   const future=JSON.stringify({version:2,enabled:true,qa:'preserve-future-audio'});modules.storage.setPref('audio-v1',future);await loadFrame();
   await check('Future audio preference remains byte-exact with disabled actual controls',async()=>{const t=telemetry();assert(refs.toggle.disabled&&refs.preview.disabled,'Future preference controls not disabled');assert(doc().querySelector('[data-ui-audio-state]').textContent.includes('phiên bản mới hơn'),'Future preference notice missing');refs.toggle.click();refs.preview.click();assert(preference()===future&&t.contexts.length===0&&telemetry().contexts.length===0,'Future preference was changed or audio started');await unchanged();return {readOnly:true,byteExactPreference:true,nativeContexts:0,rawEnvelopeUnchanged:true};});
   await check('Audio controls and notice stay inside 320 and 375 CSS viewports',async()=>{const widths=[];for(const width of [320,375]){frame.style.width=width+'px';await pauseFrames(win());const panel=doc().querySelector('[data-ui-audio-panel]'),nodes=[panel,...panel.querySelectorAll('button,p')],boxes=nodes.map(node=>{const box=node.getBoundingClientRect();return {tag:node.tagName,left:box.left,right:box.right,width:box.width,height:box.height,fontSize:win().getComputedStyle(node).fontSize};});assert(doc().documentElement.scrollWidth<=width+1,'Audio settings viewport overflow at '+width);assert(boxes.every(x=>x.left>=-1&&x.right<=width+1&&x.width>0&&x.height>0),'Audio control/notice clipped at '+width);widths.push({width,boxes});}await unchanged();return {widths,physicalDevices:false};});
   setPhase('finish','All defined audio phases are complete. Finish to verify immutable source and save the report.');
  },
  async finish(){
   await check('Final source, retained functional harness and character bytes are unchanged',async()=>{const end=await(await fetch('/_qa/audio/metadata',{cache:'no-store'})).json();report.sourceEnd=end;for(const key of ['gitHead','audioHarnessSHA256','mainHarnessSHA256'])assert(end[key]===report.sourceStart[key],'Source binding changed: '+key);equal(end.source,report.sourceStart.source,'Runtime changed during audio QA');await unchanged();assert(!report.leaseError,'Writer lease renewal failed: '+report.leaseError);telemetry();report.windowErrors=observedErrors;equal(observedErrors,[],'Actual app reported a window error or unhandled rejection');return {sourceSHA:end.gitHead,audioHarnessSHA256:end.audioHarnessSHA256,retainedMainHarnessSHA256:end.mainHarnessSHA256,runtime:end.source,rawEnvelopeSHA256:await sha(await raw())};});
   report.status='PASS';report.finishedAt=new Date().toISOString();clearInterval(renew);await modules.storage.releaseWriter(character.id);saveVisible();const saved=await fetch('/_qa/audio/result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report)});assert(saved.ok&&(await saved.json()).saved===true,'Audio report was not saved; preserve the visible report');setPhase('done','Audio QA completed. Report records native calls, not physical audibility.');
  }
 };
 async function finishFailed(error){clearInterval(renew);report.status='FAIL';report.finishedAt=new Date().toISOString();report.runnerError=String(error.message||error);try{report.sourceEnd=await(await fetch('/_qa/audio/metadata',{cache:'no-store'})).json();}catch{}saveVisible();try{await fetch('/_qa/audio/result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(report)});}catch{}}
 for(const button of document.querySelectorAll('[data-phase]'))button.addEventListener('click',async()=>{if(button.dataset.phase!==phase)return;button.disabled=true;try{await actions[phase]();}catch(error){setPhase('failed','Preserve this attempt; no retry or clearing storage.');await finishFailed(error);}});
 setPhase('prepare','Verify the source binding below before preparing the isolated synthetic audio account.');saveVisible();
}

export function audioDashboardHtml(cfg){
 const buttons=[['prepare','Prepare isolated audio QA'],['enable','Check enabled'],['preview','Check preview'],['mute','Check mute'],['focus-arm','Arm focused storage check'],['reload','Reload actual app'],['visibility-arm','Arm visibility check'],['visibility-check','Check visibility'],['pagehide','Leave actual app'],['future','Check future preference and mobile'],['finish','Finish and save report']];
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>R22 native audio QA</title><style>body{font:16px system-ui;background:#10201c;color:#e2f2e8;margin:18px}button,a{padding:10px;font-size:16px;color:inherit}button{background:#205f49;border:1px solid #7bcaad;margin:4px}button:disabled{opacity:.45}iframe{display:block;border:2px solid #7bcaad;width:375px;height:1050px;margin:16px 0}pre{white-space:pre-wrap;overflow-wrap:anywhere}li{margin:6px}</style></head><body><h1>R22 native audio QA</h1><p>Owned synthetic account only. Native audio passthrough; trusted input required. No player data or cache is cleared.</p><p id="audio-status">Preparing metadata</p><p id="audio-instructions"></p><details open><summary>Exact source binding</summary><pre id="source-binding"></pre></details><div>'+buttons.map(([id,label])=>'<button data-phase="'+id+'" disabled>'+label+'</button>').join('')+'</div><a id="visibility-peer" hidden href="/_qa/audio/visibility-peer" target="_blank">Open visibility peer</a><ol id="audio-results"></ol><iframe id="audio-app" name="audio-app" title="Actual audio settings app"></iframe><details><summary>Audio report</summary><pre id="audio-report"></pre></details><script type="module">('+audioDashboardScript.toString()+')('+serial(cfg)+','+audioQaCharacter.toString()+').catch(error=>{document.querySelector("#audio-status").textContent="SETUP BLOCKED: "+error.message});</script></body></html>';
}

async function source(){const list=[];async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){if(e.name==='server'||e.name==='.openai'||e.name.startsWith('qa-'))continue;const file=path.join(dir,e.name);if(e.isDirectory())await walk(file);else if(e.isFile())list.push(file);}}await walk(path.join(root,'dist'));list.sort();const h=createHash('sha256');for(const file of list)h.update(path.relative(root,file)+'\0').update(await fs.readFile(file)).update('\0');return {sha256:h.digest('hex'),files:list.length};}
async function metadata(config){return {gitHead:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),source:await source(),audioHarnessSHA256:digest(await fs.readFile(here)),mainHarnessSHA256:digest(await fs.readFile(path.join(root,'qa/site-r4-browser.mjs'))),config:{runId:config.runId,base:config.base},time:new Date().toISOString()};}
async function readBody(req){let all='';for await(const part of req){all+=part;if(all.length>1024*1024)throw Error('QA result too large');}return all;}

export async function startAudioQaServer(args=process.argv.slice(2)){
 const option=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
 const expected={source:option('--expect-source'),mainHarness:option('--expect-main-harness')},port=Number(process.env.PORT||option('--port'))||4173,runId=randomBytes(8).toString('hex'),base='/site-audio-qa-'+runId+'/',scope=digest('site-r14-audio:'+runId),config={runId,base,scope,expected};
 config.metadata=await metadata(config);assertAudioSource(config.metadata,expected);
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff':'font/woff'};
 const server=http.createServer(async(req,res)=>{try{
  const pathname=new URL(req.url,'http://localhost').pathname,send=(status,type,value)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(value);};
  if(pathname==='/'||pathname==='/_qa/audio/'){send(200,'text/html; charset=utf-8',audioDashboardHtml(config));return;}
  if(pathname==='/_qa/audio/metadata'){send(200,'application/json',JSON.stringify(await metadata(config)));return;}
  if(pathname==='/_qa/audio/visibility-peer'){send(200,'text/html; charset=utf-8','<!doctype html><title>Audio visibility peer</title><h1>Visibility peer</h1><p>This page has no game, storage or audio code. Return to the audio dashboard and Check visibility.</p>');return;}
  if(pathname==='/_qa/audio/result'&&req.method==='POST'){
   const report=JSON.parse(await readBody(req));if(report.kind!=='SITE_R4_R22_AUDIO_REAL_BROWSER_QA'||report.runtimePrefix!==base||report.sourceStart?.gitHead!==expected.source)throw Error('Audio result binding mismatch');
   const output=path.join(root,'docs/master-v32/SITE_R4_R22_AUDIO_BROWSER_QA.json');try{await fs.writeFile(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});}catch(error){if(error.code==='EEXIST')throw Error('Prior audio report exists; preserve it before a new attempt.');throw error;}
   send(200,'application/json',JSON.stringify({saved:true,status:report.status}));return;
  }
  if(!pathname.startsWith(base)){send(404,'text/plain','Not found');return;}
  const key=decodeURIComponent(pathname.slice(base.length))||'index.html';
  if(key==='access-check.json'){send(200,'application/json',JSON.stringify({site:'tu-tien-phi-thang',scope,legacy:false}));return;}
  if(key==='qa-audio-app.html'){send(200,'text/html; charset=utf-8',instrumentAudioApp(await fs.readFile(path.join(root,'dist/index.html'),'utf8')));return;}
  if(key==='qa-audio-idle.html'){send(200,'text/html; charset=utf-8','<!doctype html><title>Audio QA idle</title><p data-audio-idle>Actual app has navigated away.</p>');return;}
  const file=path.resolve(root,'dist',key);if(!file.startsWith(path.join(root,'dist')+path.sep)||key.startsWith('server/')||key.includes('..')){send(404,'text/plain','Not found');return;}
  try{send(200,mime[path.extname(file)]||'application/octet-stream',await fs.readFile(file));}catch(error){if(error.code==='ENOENT')send(404,'text/plain','Not found');else throw error;}
 }catch(error){res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});res.end(String(error.message));}});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'0.0.0.0',resolve);});
 console.log('Listening on http://0.0.0.0:'+port+'/_qa/audio/ — isolated native audio QA');return server;
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url)await startAudioQaServer();
