// QA-only integration helper. It never starts a server/preview or plays sound on
// import. The parent dashboard supplies exact source metadata and trusted input.
import {instrumentAudioApp} from './site-audio-browser.mjs';

export function assertCombatAudioSource(metadata,expected){
 for(const [key,length] of [['source',40],['runtime',64],['helper',64],['dashboard',64]])if(typeof expected?.[key]!=='string'||expected[key].length!==length||!/^[a-f0-9]+$/.test(expected[key]))throw Error('Exact combat audio '+key+' binding is required.');
 if(metadata.gitHead!==expected.source||metadata.source?.sha256!==expected.runtime||metadata.combatAudioHelperSHA256!==expected.helper||metadata.combatAudioDashboardSHA256!==expected.dashboard)throw Error('Combat audio source/runtime/helper/dashboard binding mismatch.');
 if(metadata.qaTracked!==true||!Array.isArray(metadata.qaDirtyFiles)||metadata.qaDirtyFiles.length)throw Error('Combat audio QA owners must be tracked and unchanged at the requested source.');
 return true;
}

export function createCombatAudioErrorCollector(){
 const history=[],seen=new Set();
 function add(documentId,source,value){
  const detail=typeof value==='string'?value:JSON.parse(JSON.stringify(value)),key=JSON.stringify([documentId,source,detail]);
  if(!seen.has(key)){seen.add(key);history.push({document:documentId,source,detail});}
 }
 function capture(win,documentId){
  for(const [source,key] of [['window','__ttptAudioQa'],['telemetry','__ttptCombatAudioQa']]){
   try{for(const error of win?.[key]?.snapshot?.().errors||[])add(documentId,source,error);}
   catch(error){add(documentId,'telemetry-read',String(error.message||error));}
  }
 }
 return {capture,snapshot:()=>history.map(row=>({...row,detail:typeof row.detail==='string'?row.detail:JSON.parse(JSON.stringify(row.detail))})),assertClean(){if(history.length)throw Error('An actual QA document reported an error; prior document evidence is preserved.');}};
}

export function combatAudioQaCharacter({engine,storage,levels,skills,combat,stats},now,{active=false,count=20,offline=false}={}){
 const start=active?now-(offline?30000:5000):now;
 const c=engine.createCharacter({name:'Âm Trận QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'custom',seed:'r18-combat-audio-'+(active?'active':'quiet')},start);
 c.id='qa-r18-combat-audio-'+c.id;c.training=false;c.autoBreak=false;c.stage=37;c.realmLevel=levels.migratedLevel(37);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;
 skills.performSkill(c,'character','v31.skill.character.01','learn','',start);skills.performSkill(c,'character','v31.skill.character.01','equip','',start);
 c.hp=stats.stats(c).hp;c.journey.mp=stats.stats(c).mana;c.extensionForFuture={keep:['combat-audio-native',8,3]};
 if(active){
  if(count>10)c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
  combat.startBattle(c,'wolf',start,false,count);
  for(const actor of c.battle.squad?.map(unit=>unit.actor)||[c.battle.e]){actor.s.hp=actor.hp=1000000;actor.s.atk=1;}
  engine.advance(c,offline?now:start+1000,offline);
 }
 return storage.readSave(c);
}

// Additional passive telemetry after the existing native AudioContext wrapper.
// Every wrapped operation returns the original native object/result/promise.
// No event trust, clock, gain, oscillator scheduling or transaction is changed.
export function combatAudioTelemetryBootstrap(){
 const starts=[],commits=[],reads=[],events=[],errors=[],transactions=new WeakMap();let sequence=0;
 const keep=(list,value)=>{list.push(value);if(list.length>64)list.shift();};
 const safe=fn=>{try{fn();}catch(error){keep(errors,String(error.message||error));}};
 document.addEventListener('click',event=>{
  const target=event.target?.closest?.('[data-combat-audio],[data-ui-audio],[data-act],[data-nav]');if(!target)return;
  keep(events,{type:'click',trusted:event.isTrusted===true,at:performance.now(),channel:target.dataset.combatAudio?'combat':target.dataset.uiAudio?'ui':'app',command:target.dataset.combatAudio||target.dataset.uiAudio||target.dataset.act||target.dataset.nav});
 },true);
 window.addEventListener('storage',event=>{if(event.key?.endsWith('.combat-audio-v1'))keep(events,{type:'storage',channel:'combat',trusted:event.isTrusted===true,at:performance.now(),rawLength:event.newValue?.length??0});});
 const Native=window.AudioContext||window.webkitAudioContext;
 if(typeof Native==='function'){
  const Wrapped=new Proxy(Native,{construct(Target,args){
   const context=Reflect.construct(Target,args),create=context.createOscillator;
   context.createOscillator=function(...parameters){
    const oscillator=Reflect.apply(create,this,parameters),start=oscillator.start;
    oscillator.start=function(...values){const result=Reflect.apply(start,this,values);safe(()=>keep(starts,{at:performance.now(),audioTime:context.currentTime,scheduled:values[0]??context.currentTime,wave:oscillator.type,frequency:oscillator.frequency?.value,state:context.state}));return result;};
    return oscillator;
   };return context;
  }});
  if(window.AudioContext)window.AudioContext=Wrapped;else window.webkitAudioContext=Wrapped;
 }
 const Database=window.IDBDatabase,earlyTransactionObservation=typeof Database?.prototype?.transaction==='function';
 function pendingFor(tx){
  let pending=transactions.get(tx);if(pending)return pending;
  pending={id:++sequence,rows:[]};transactions.set(tx,pending);
  // Register before the app installs its completion/Promise resolver. Native
  // event dispatch may perform a microtask checkpoint between listeners.
  tx.addEventListener('complete',()=>safe(()=>{if(pending.rows.length)keep(commits,{transaction:pending.id,status:'COMMITTED',at:performance.now(),rows:pending.rows});}));
  tx.addEventListener('abort',()=>safe(()=>{if(pending.rows.length)keep(commits,{transaction:pending.id,status:'ABORTED',at:performance.now(),rows:[]});}));
  return pending;
 }
 if(earlyTransactionObservation){
  const transaction=Database.prototype.transaction;
  Database.prototype.transaction=function(...args){const tx=Reflect.apply(transaction,this,args);if(args[1]==='readwrite')safe(()=>pendingFor(tx));return tx;};
 }
 const Store=window.IDBObjectStore;
 if(Store?.prototype?.get){
  const get=Store.prototype.get;
  Store.prototype.get=function(...args){const request=Reflect.apply(get,this,args);if(this.name==='characters'&&typeof args[0]==='string'&&args[0].startsWith('qa-r18-combat-audio-'))safe(()=>request.addEventListener('success',()=>safe(()=>keep(reads,{id:args[0],revision:request.result?.revision??null,at:performance.now()}))));return request;};
 }
 if(Store?.prototype?.put){
  const put=Store.prototype.put;
  Store.prototype.put=function(...args){
   const result=Reflect.apply(put,this,args);
   safe(()=>{
    const row=args[0],c=row?.current;if(this.name!=='characters'||typeof c?.id!=='string'||!c.id.startsWith('qa-r18-combat-audio-'))return;
    const pending=pendingFor(this.transaction);
    const record=c.battle||c.journey?.lastFight,journal=record?.combatEvents;
    pending.rows.push({id:c.id,revision:row.revision,lastAt:c.lastAt,battleId:record?.receipt||null,elapsed:record?.elapsed??null,serial:journal?.serial||0,rootIds:journal?.roots.map(root=>root.id)||[]});
   });return result;
  };
 }
 Object.defineProperty(window,'__ttptCombatAudioQa',{value:Object.freeze({snapshot(){return {earlyTransactionObservation,starts:starts.map(row=>({...row})),commits:commits.map(row=>({...row,rows:row.rows.map(value=>({...value,rootIds:[...value.rootIds]}))})),reads:reads.map(row=>({...row})),events:events.map(row=>({...row})),errors:[...errors]};}}),writable:false,configurable:false});
}

export function instrumentCombatAudioApp(index){
 const wrapped=instrumentAudioApp(index),injection='<script data-combat-audio-qa-instrumentation>('+combatAudioTelemetryBootstrap.toString()+')();</script>';
 return wrapped.replace('</script>','</script>'+injection);
}

// A native API test of the exact shared owner, distinct from actual-app live
// journal observation. Call only in an instrumented QA dashboard document.
export function installNativeCombatMixerProbe(button,createUiAudio,telemetry,onResult=()=>{}){
 if(!button||typeof createUiAudio!=='function'||typeof telemetry!=='function')throw Error('Native mixer probe dependencies are required.');
 const enabled=JSON.stringify({version:1,enabled:true});let latest={status:'WAITING_TRUSTED_CLICK'},mixer=null,ui=enabled,combat=enabled;
 button.dataset.act='qa-combat-audio-mixer';
 const listener=event=>{
  if(event.isTrusted!==true){latest={status:'IGNORED_UNTRUSTED'};return;}
  try{
   if(!mixer)mixer=createUiAudio({read:()=>ui,write:value=>{ui=value;},readCombat:()=>combat,writeCombat:value=>{combat=value;}});
   const before=telemetry(),count=t=>t.contexts.reduce((n,c)=>n+c.oscillators.reduce((sum,o)=>sum+o.starts.length,0),0);
   mixer.handleClick(event);
   if(!mixer.combatReady()){latest={status:'WAITING_NEXT_TRUSTED_CLICK',reason:'Native resume is pending; no sound was queued.'};onResult(latest);return;}
   let combatStarts=0;for(const cue of ['strike','skill','item','critical','heal','status','dot','phase','spawn'])if(mixer.playCombat(cue))combatStarts++;
   const after=telemetry(),newStarts=count(after)-count(before),active=mixer.snapshot().activeVoices;
   if(newStarts!==4||combatStarts!==3||active!==4||after.contexts.length-before.contexts.length>1)throw Error('Native shared mixer did not admit one UI plus three combat voices.');
   latest={status:'PASS',trusted:true,scope:'native exact-owner mixer probe, separate from actual-app integration',uiVoices:1,combatVoices:3,sharedActiveVoices:4,newNativeStarts:newStarts,overflowCallsRefused:6,physicalAudition:'NOT_PERFORMED'};mixer.stop();onResult(latest);
  }catch(error){latest={status:'FAIL',error:String(error.message||error)};mixer?.dispose();onResult(latest);}
 };
 button.addEventListener('click',listener);
 return {snapshot:()=>({...latest}),dispose(){button.removeEventListener('click',listener);mixer?.dispose();}};
}

// Browser controller, serialized by the integration dashboard like the existing
// UI-audio runner. Positive actions are deliberately not automated by click().
export async function createCombatAudioBrowserSession(cfg,{frame,getMetadata,fixture,validateSource,errorCollectorFactory,onStatus=()=>{}}){
 if(!frame||typeof getMetadata!=='function'||typeof fixture!=='function'||typeof validateSource!=='function'||typeof errorCollectorFactory!=='function'||!/^\/site-(?:combat-)?audio-qa-[a-f0-9]{16}\/$/.test(cfg.base)||!cfg.appUrl.startsWith(cfg.base))throw Error('A fresh source-bound combat-audio dashboard is required.');
 const source=await getMetadata();validateSource(source,cfg.expected);
 const namespaceMatches=value=>value.combatAudioNamespace?.runId===cfg.runId&&value.combatAudioNamespace?.base===cfg.base&&value.combatAudioNamespace?.scope===cfg.scope;
 if(!namespaceMatches(source))throw Error('Combat audio metadata belongs to a different fresh namespace.');
 const assert=(value,message)=>{if(!value)throw Error(message);},equal=(a,b,message)=>assert(JSON.stringify(a)===JSON.stringify(b),message);
 const wait=async(fn,label,ms=15000)=>{const end=performance.now()+ms;while(performance.now()<end){const value=await fn();if(value)return value;await new Promise(resolve=>setTimeout(resolve,40));}throw Error('Timed out: '+label);};
 const names=['session','game/storage','game/engine','scope','game/realm-level','game/site-master/skill-state','game/combat','game/stats'];
 const loaded=await Promise.all(names.map(name=>import(cfg.base+name+'.js'))),api={session:loaded[0],storage:loaded[1],engine:loaded[2],scope:loaded[3],levels:loaded[4],skills:loaded[5],combat:loaded[6],stats:loaded[7]};
 assert(await api.session.verifyAccess((url,options)=>fetch(cfg.base+'access-check.json',options))==='open','Synthetic account access failed');assert(api.scope.accountId()===cfg.scope,'Synthetic account scope mismatch');
 const report={kind:'SITE_R4_COMBAT_AUDIO_NATIVE_QA',runId:cfg.runId,runtimePrefix:cfg.base,accountScope:cfg.scope,status:'PREPARED_NOT_EXECUTED',sourceStart:source,sourceEnd:null,checks:[],errorHistory:[],syntheticOnly:true,physicalAudition:'NOT_PERFORMED',limitations:['Native passthrough is not physical-device audition.','Positive enable, preview, takeover and shared mixer require genuine browser clicks.','Live battle stats are synthetic provisioning; natural progression is not tested.','The native mixer probe is an exact-owner test, separate from the actual-app committed-journal check.','Recovery here uses the real host storage owner while the actual app is a read-only spectator; actual app recovery-command handoff is covered by the component Node tests.']};
 let character=null,baseline=null,renew=null,leaseId=null,enabledSnapshot=null,mixerAccepted=false,documentNumber=0;
 const errorCollector=errorCollectorFactory();
 const doc=()=>frame.contentDocument,win=()=>frame.contentWindow,audio=()=>win().__ttptAudioQa.snapshot(),combatTrace=()=>win().__ttptCombatAudioQa.snapshot();
 const count=t=>t.contexts.reduce((n,c)=>n+c.oscillators.reduce((sum,o)=>sum+o.starts.length,0),0),pref=()=>localStorage.getItem(api.scope.accountPref('combat-audio-v1')),uiPref=()=>localStorage.getItem(api.scope.accountPref('audio-v1'));
 const raw=()=>api.storage.rawSlot(character.id),unchanged=async()=>equal(await raw(),baseline,'Audio-only phase changed the complete raw character envelope');
 const state=()=>doc().querySelector('[data-combat-audio-state]')?.dataset.combatAudioState;
 const status=(phase,message)=>onStatus({phase,message});
 function captureErrors(){errorCollector.capture(win(),documentNumber);errorCollector.capture(window,'dashboard');report.errorHistory=errorCollector.snapshot();}
 const check=async(name,run)=>{try{const detail=await run();captureErrors();errorCollector.assertClean();report.checks.push({name,status:'PASS',detail});return detail;}catch(error){captureErrors();clearInterval(renew);renew=null;report.status='FAIL';report.checks.push({name,status:'FAIL',error:String(error.message||error)});status('failed','Preserve this namespace and attempt. No retry/clear is performed.');throw error;}};
 async function hold(id){clearInterval(renew);if(leaseId&&leaseId!==id)await api.storage.releaseWriter(leaseId);await api.storage.acquireWriter(id,{takeover:true});leaseId=id;renew=setInterval(()=>api.storage.renewWriter(id).catch(error=>{report.leaseError=String(error.message);}),5000);}
 async function load(route){captureErrors();errorCollector.assertClean();const previous=doc();documentNumber++;frame.src=cfg.appUrl+'?qaDocument='+documentNumber+'#'+route;await wait(()=>doc()!==previous,'new actual app document');await wait(()=>doc()?.documentElement?.dataset.gate==='open'&&doc().querySelector('.opt-readonly')&&(route==='settings'?doc().querySelector('[data-combat-audio="toggle"]'):doc().querySelector('[data-nav="combat"][aria-current="page"]')),'read-only actual app',65000);assert(win().__ttptAudioQa&&win().__ttptCombatAudioQa,'Native telemetry was not injected before app boot');captureErrors();errorCollector.assertClean();}
 const trusted=command=>combatTrace().events.some(event=>event.type==='click'&&event.trusted&&event.channel==='combat'&&event.command===command);
 const verifyQuiet=()=>{const t=audio();assert(t.available,'Native AudioContext is unavailable');assert(t.contexts.length===0&&count(t)===0,'Passive load created native audio');return t;};
 return {
  async prepare(){
   report.status='RUNNING';report.startedAt=new Date().toISOString();
   await check('Fresh source-bound account, default combat mute and untrusted negatives',async()=>{
    equal(await api.storage.listSlots(),[],'Synthetic namespace already has slots');assert(pref()===null&&uiPref()===null,'Synthetic audio preferences are not fresh');character=fixture(api,Date.now());await api.storage.addSlot(character);await hold(character.id);api.storage.setPref('active',character.id);baseline=await raw();await load('settings');verifyQuiet();assert(state()==='muted','Combat setting is not muted');
    const toggle=doc().querySelector('[data-combat-audio="toggle"]'),preview=doc().querySelector('[data-combat-audio="preview"]');toggle.click();preview.click();toggle.dispatchEvent(new (win().MouseEvent)('click',{bubbles:true}));verifyQuiet();assert(pref()===null&&uiPref()===null,'Untrusted control changed a preference');await unchanged();return {realIndexedDB:true,appReadonly:true,defaultMute:true,nativeContexts:0,untrustedClicksObserved:combatTrace().events.some(event=>!event.trusted),saveVersion:8,databaseVersion:api.storage.DATABASE_VERSION};
   });status('enable','Click Bật âm chiến đấu in the actual app using genuine browser input, then checkEnabled(). UI audio stays muted.');
  },
  async checkEnabled(){await check('Actual trusted independent combat enable and native readiness',async()=>{await wait(()=>state()==='ready','combat native ready');assert(trusted('toggle'),'Trusted combat toggle was not observed');const t=audio();assert(t.contexts.length===1&&t.contexts[0].state==='running','No single running native context');equal(JSON.parse(pref()),{version:1,enabled:true},'Combat preference mismatch');assert(uiPref()===null,'Combat enable changed UI preference');await unchanged();enabledSnapshot=t;return {trustedToggle:true,nativeContexts:1,nativeStarts:count(t),uiPreferenceUnchanged:true,rawEnvelopeUnchanged:true};});status('preview','Click Nghe thử âm chiến đấu with genuine browser input, then checkPreview().');},
  async checkPreview(){await check('Actual trusted combat preview starts one native procedural voice',async()=>{assert(enabledSnapshot,'Enable must be checked first');assert(trusted('preview'),'Trusted preview was not observed');const t=audio();assert(count(t)===count(enabledSnapshot)+1,'Preview did not start exactly one native oscillator');const voice=t.contexts.flatMap(c=>c.oscillators).at(-1);assert(voice.starts.length===1&&voice.stops.length===1&&Math.abs(voice.stops[0][0]-voice.starts[0][0]-.08)<1e-6,'Native preview envelope duration mismatch');await unchanged();return {newNativeStarts:1,durationSeconds:.08,rawEnvelopeUnchanged:true};});status('mixer','Use installNativeCombatMixerProbe on an instrumented dashboard button and click it genuinely. If resume is pending, click again only after ready.');},
  async acceptMixer(result){await check('One shared native mixer admits UI plus combat at the four-voice ceiling',async()=>{assert(result?.status==='PASS'&&result.trusted&&result.sharedActiveVoices===4&&result.uiVoices===1&&result.combatVoices===3,'A successful trusted native mixer result is required');await unchanged();mixerAccepted=true;return result;});status('prepare-live','Call prepareLive() to provision a fresh active synthetic battle before a trusted actual-app takeover.');},
  async prepareLive(){
   assert(mixerAccepted,'Shared mixer evidence is required first');character=fixture(api,Date.now(),{active:true,count:1});await api.storage.addSlot(character);await hold(character.id);api.storage.setPref('active',character.id);baseline=await raw();await load('combat');
   await check('Loaded historical journal stays silent with a persisted combat-enable preference',async()=>{verifyQuiet();assert(pref()===JSON.stringify({version:1,enabled:true}),'Stored combat preference changed');assert(character.battle.combatEvents.serial>0,'Historical journal fixture missing');await unchanged();return {historicalSerial:character.battle.combatEvents.serial,nativeContexts:0,storedEnableDoesNotArm:true};});
   clearInterval(renew);renew=null;status('takeover','Within 30 seconds, click Chơi ở thẻ này ([data-act="storageTakeover"]) in the actual app with genuine browser input. Stay on the combat route, then call checkLive(). The first forced-offline selection must remain silent.');
  },
  async checkLive(){await check('Actual app native combat starts follow committed live roots, excluding takeover backlog',async()=>{
   await wait(()=>!doc().querySelector('.opt-readonly'),'actual app writer takeover');leaseId=null;
   await wait(()=>combatTrace().starts.length>0&&combatTrace().commits.filter(tx=>tx.status==='COMMITTED').length>=2,'live committed root and native sound');
   const trace=combatTrace(),committed=trace.commits.filter(tx=>tx.status==='COMMITTED').flatMap(tx=>tx.rows.filter(row=>row.id===character.id).map(row=>({...row,at:tx.at}))),first=committed[0];assert(first,'No observed takeover commit');assert(trace.earlyTransactionObservation,'Commit observer must be attached before app Promise resolution');
   assert(trace.events.some(event=>event.trusted&&event.command==='storageTakeover'),'No trusted actual-app takeover');
   const live=committed.filter((row,index)=>index>0&&row.battleId===committed[index-1].battleId&&row.serial>committed[index-1].serial&&row.lastAt-committed[index-1].lastAt>=0&&row.lastAt-committed[index-1].lastAt<=1500);
   assert(live.length>0,'No eligible committed live journal delta');assert(trace.starts.every(start=>live.some(row=>row.at<=start.at&&start.at-row.at<1000)),'Native start preceded its live committed root or replayed takeover backlog');
   const stored=await raw();equal(api.storage.readSave(stored.current),stored.current,'Live writer save failed strict reader');assert(stored.current.battle,'Live fixture expired; preserve attempt instead of claiming a runtime failure');assert(uiPref()===null,'Live test enabled unrelated UI audio');
   return {realIndexedDB:true,appWriter:true,earlyTransactionObservation:true,firstTakeoverSerial:first.serial,liveCommitCount:live.length,nativeStarts:trace.starts.length,allStartsAfterLiveCommit:true,strictReader:true,battleReceipt:stored.current.battle.receipt,fixture:'Provisioned durable duel, not natural progression; 20-actor state/cap parity is separately covered by Node tests.',fullGameParity:'Component Node tests compare entire states; this native case verifies commit-before-play ordering.'};
  });status('recovery','Call checkRecoveryAndReload() to reclaim the synthetic lease, restore its actual backup and reload read-only.');},
  async checkRecoveryAndReload(){await check('Real recovery plus same-slot readonly load never replays a previous root',async()=>{
   await hold(character.id);await wait(()=>doc().querySelector('.opt-readonly'),'lost writer spectator');const row=await raw();assert(row.backup,'Live fixture has no real backup');const startsBefore=count(audio());await api.storage.recoverSlot(character.id,{source:'backup',expectedRevision:row.revision});baseline=await raw();equal(api.storage.readSave(baseline.current),baseline.current,'Recovered save invalid');await wait(()=>combatTrace().reads.some(read=>read.id===character.id&&read.revision===baseline.revision),'actual readonly recovery read',8000);await new Promise(resolve=>win().requestAnimationFrame(()=>win().requestAnimationFrame(resolve)));assert(count(audio())===startsBefore,'Readonly recovery replayed sound');
   await load('combat');verifyQuiet();await unchanged();return {realRecoverSlot:true,expectedRevision:row.revision,readonlyObserver:true,sameSlotReload:true,rootIdsRetained:(baseline.current.battle||baseline.current.journey.lastFight).combatEvents?.roots.map(root=>root.id)||[],nativeContextsAfterReload:0,appRecoveryCommand:'Covered separately by actual-source Node handoff, not this browser host recovery'};
  });status('offline','Call checkOfflineLoad() for a separately provisioned real offline journal.');},
  async checkOfflineLoad(){await check('Actual offline-advanced journal loads silently and remains reader-valid',async()=>{
   character=fixture(api,Date.now(),{active:true,offline:true});await api.storage.addSlot(character);await hold(character.id);api.storage.setPref('active',character.id);baseline=await raw();await load('combat');verifyQuiet();await unchanged();equal(api.storage.readSave(baseline.current),baseline.current,'Offline fixture invalid');const journal=(baseline.current.battle||baseline.current.journey.lastFight).combatEvents;assert(journal?.serial>0,'Offline journal missing');return {realAdvanceOffline:true,serial:journal.serial,nativeContexts:0,rawEnvelopeUnchanged:true};
  });await load('settings');status('future','Call checkFuturePreference() for current/future/oversized preservation on the actual panel.');},
  async checkFuturePreference(){await check('Actual future and oversized combat settings remain read-only without changing the save',async()=>{
   const cases=[];for(const rawValue of [JSON.stringify({version:2,enabled:true,keep:['future']}),JSON.stringify({version:2,enabled:true,keep:'x'.repeat(2048)})]){
    api.storage.setPref('combat-audio-v1',rawValue);await wait(()=>combatTrace().events.some(event=>event.type==='storage'&&event.rawLength===rawValue.length),'actual combat preference storage event');await wait(()=>doc().querySelector('[data-combat-audio="toggle"]')?.disabled,'future combat setting fence');assert(pref()===rawValue,'Future preference was replaced');assert(state()!=='ready','Future preference armed the channel');const before=count(audio());doc().querySelector('[data-combat-audio="toggle"]').click();assert(pref()===rawValue&&count(audio())===before,'Disabled future setting produced a write or sound');await unchanged();cases.push({bytes:rawValue.length,preserved:true,disabled:true});
   }assert(uiPref()===null,'Future combat preference changed UI setting');return {cases,rawEnvelopeUnchanged:true,uiPreferenceUnchanged:true};
  });status('finish','Call finish() after preserving any independent real visibility/mobile evidence; this helper does not claim those steps automatically.');},
  async finish(){
   const required=9;assert(report.checks.length===required&&report.checks.every(row=>row.status==='PASS'),'All nine behavior groups must execute before the final binding check');
   await check('Final source/runtime/helper binding and actual-page errors',async()=>{const end=await getMetadata();validateSource(end,cfg.expected);report.sourceEnd=end;equal(end.source,source.source,'Runtime changed during native audio QA');assert(namespaceMatches(end),'Final metadata namespace changed');assert(!report.leaseError,'Host lease renewal failed');captureErrors();errorCollector.assertClean();return {source:end.gitHead,runtime:end.source,helper:end.combatAudioHelperSHA256,dashboard:end.combatAudioDashboardSHA256,documentsObserved:documentNumber,pageErrors:0,physicalAudition:'NOT_PERFORMED'};});
   clearInterval(renew);renew=null;if(leaseId)await api.storage.releaseWriter(leaseId);leaseId=null;report.status='PASS';report.finishedAt=new Date().toISOString();status('done','Native API/commit evidence complete; physical sound audibility is not certified.');return structuredClone(report);
  },
  snapshot:()=>{captureErrors();return structuredClone(report);},
  async dispose(){captureErrors();clearInterval(renew);renew=null;if(leaseId)await api.storage.releaseWriter(leaseId);leaseId=null;}
 };
}
