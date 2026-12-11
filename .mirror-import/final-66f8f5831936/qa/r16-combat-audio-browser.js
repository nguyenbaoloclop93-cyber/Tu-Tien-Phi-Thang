// QA-only. The integration server supplies a fresh, verified synthetic scope.
// Every sound uses the real runtime owner and native AudioContext. This helper
// never synthesizes a trusted input event or writes a canonical combat journal.
export const R16_COMBAT_AUDIO_CHECK_COUNT = 5;

export function createR16CombatAudioFixture({e,s,levels,skills,companions,combat,stats}, {kind='squad',at=Date.now(),seed='r16-browser-audio'}={}) {
 const c=e.createCharacter({name:'QA R16 '+kind,avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:seed+':'+kind},at);
 c.training=false;c.autoBreak=false;c.stage=37;c.realmLevel=levels.migratedLevel(c.stage);c.stones='100000000';c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;
 companions.performCompanion(c,'petUnlock','bt_ex_0',at);
 for(const [owner,id]of [['character','v31.skill.character.01'],['pet/bt_ex_0','v31.skill.beast.01']]){
  skills.performSkill(c,owner,id,'learn','',at);skills.performSkill(c,owner,id,'equip','',at);
 }
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const count=kind==='squad'?20:1;if(count>10)c.journey.masterBattle={version:1,wins:{},unlocks:{10:true}};
 combat.startBattle(c,'wolf',at,false,count);
 if(kind!=='victory')for(const actor of c.battle.squad?.map(unit=>unit.actor)||[c.battle.e]){actor.s.hp=actor.hp=1000000;actor.s.atk=1;}
 return s.readSave(c);
}

export async function mountR16CombatAudioBrowser(cfg,host=document.body) {
 const assert=(ok,message)=>{if(!ok)throw Error(message);};
 const equal=(a,b,message)=>assert(JSON.stringify(a)===JSON.stringify(b),message);
 assert(/^[a-f0-9]{64}$/.test(cfg.scope||'')&&typeof cfg.runId==='string'&&cfg.runId,'Missing isolated QA account');
 assert(typeof cfg.base==='string'&&cfg.base.startsWith('/')&&cfg.base.endsWith('/'),'Missing isolated runtime prefix');
 const metadata=async()=>{const response=await fetch('/_qa/metadata',{cache:'no-store'});assert(response.ok,'QA metadata unavailable');return response.json();};
 const sourceStart=await metadata();assert(/^[a-f0-9]{64}$/.test(sourceStart.combatAudioHarnessSHA256||''),'Integration must bind this helper hash');
 const session=await import(cfg.base+'session.js');
 assert(await session.verifyAccess((url,options)=>fetch(cfg.base+'access-check.json',options))==='open','Synthetic session refused');
 const [scope,s,e,levels,skills,companions,combat,statsModule,eventsModule,audioModule,observerModule]=await Promise.all([
  'scope.js','game/storage.js','game/engine.js','game/realm-level.js','game/site-master/skill-state.js','game/companions.js','game/combat.js','game/stats.js','game/combat-events.js','ui/audio-ui.js','ui/combat-audio.js'
 ].map(file=>import(cfg.base+file)));
 assert(scope.accountId()===cfg.scope&&scope.accountStore()==='tu-tien-phi-thang-'+cfg.scope,'Helper would access a different account');
 const api={e,s,levels,skills,companions,combat,stats:statsModule.stats};
 const runToken=crypto.randomUUID(),prefPrefix='qa-r16-combat-audio:'+cfg.runId+':'+runToken+':',checks=[],inputs=[],identities=[];
 const fixtureAt=Date.now();let live=null,route='combat',phase='initial',busy=false,failed=false,pendingShared=null,pendingMute=null,nativeMuteEvidence=null;
 const settings={paused:false,readonly:false};let contexts=0,oscillators=0,started=0,peak=0,attempts=0,failOscillator=false;
 const active=new Set(),prefix=key=>prefPrefix+key,read=key=>s.pref(prefix(key),null),write=(key,value)=>s.setPref(prefix(key),value);
 const holder=document.createElement('main');holder.id='r16-combat-audio-qa';
 holder.innerHTML='<h1>R16 — kiểm tra âm thanh chiến đấu</h1><p>Tài khoản QA riêng, nhân vật và tài nguyên giả lập. Dùng click thật theo chỉ dẫn; thao tác script không mở âm thanh.</p><section id="r16-settings"></section><button id="r16-run" disabled>Kiểm tra giao dịch đã commit</button><p id="r16-status" role="status">Đang chuẩn bị</p><pre id="r16-view"></pre><button id="r16-native-fixture" disabled>Chuẩn bị nhân vật QA cho app thật</button><p id="r16-native-ready"></p>';
 host.append(holder);
 const area=holder.querySelector('#r16-settings'),status=holder.querySelector('#r16-status'),button=holder.querySelector('#r16-run'),view=holder.querySelector('#r16-view'),nativeButton=holder.querySelector('#r16-native-fixture');
 const mixer=audioModule.createUiAudio({read,write,createContext(){
  contexts++;const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return null;
  const context=new Context(),create=context.createOscillator.bind(context);
  context.createOscillator=()=>{
   attempts++;if(failOscillator)throw new DOMException('R16 deliberate presentation failure','InvalidStateError');
   oscillators++;const oscillator=create(),start=oscillator.start.bind(oscillator),stop=oscillator.stop.bind(oscillator);
   oscillator.addEventListener('ended',()=>active.delete(oscillator));
   oscillator.start=(...args)=>{const result=start(...args);started++;active.add(oscillator);peak=Math.max(peak,active.size);return result;};
   oscillator.stop=(...args)=>{const result=stop(...args);if(args.length===0||args[0]<=context.currentTime)active.delete(oscillator);return result;};
   return oscillator;
  };return context;
 }});
 const observer=observerModule.createCombatAudio({get:()=>live,audio:mixer,context:()=>settings,page:()=>route,doc:document});
 const metrics=()=>({contexts,oscillators,started,attempts,activeNativeNodes:active.size,peakNativeNodes:peak,audio:mixer.view()});
 const draw=()=>{
  area.innerHTML=audioModule.audioSettings(mixer.view());button.disabled=busy||phase!=='enabled';
  nativeButton.disabled=busy||phase!=='complete';
  for(const input of area.querySelectorAll('input'))input.disabled=busy||failed||(input.dataset.act==='uiSound'?!['shared-ready','ui-mute'].includes(phase):!['initial','mute','reenable','combat-mute'].includes(phase));
  view.textContent=JSON.stringify({phase,metrics:metrics(),checks,inputs},null,2);
 };
 const record=(name,details)=>{checks.push({name,status:'PASS',...details});};
 const strict=c=>{equal(s.readSave(c),c,'Committed character changed during strict validation');return c;};
 const load=async id=>{const row=await s.rawSlot(id);assert(row&&row.current,'Missing QA character');return strict(row.current);};
 const add=async kind=>{const c=createR16CombatAudioFixture(api,{kind,at:fixtureAt,seed:'r16-'+cfg.runId+'-'+runToken});assert(!await s.rawSlot(c.id),'Fixture identity collision');await s.addSlot(c);identities.push(c.id);return load(c.id);};
 const inspect=c=>{const record=c.battle||c.journey.lastFight,journal=record?.combatEvents;assert(journal&&eventsModule.validCombatEvents(journal,record),'Missing actual canonical roots');return journal;};
 const commit=async(delta,{adopt=true,operationId}={})=>{
  const result=await s.editSlot(live.id,c=>e.advance(c,c.lastAt+delta),operationId?{operationId}:{});assert(!result.recovered&&!result.duplicate,'Unexpected recovery or duplicate');strict(result.c);if(adopt)live=result.c;return result.c;
 };
 const unchanged=async(label,fn)=>{const saved=JSON.stringify(await s.rawSlot(live.id)),state=JSON.stringify(live),value=fn();assert(JSON.stringify(live)===state,label+' mutated adopted state');assert(JSON.stringify(await s.rawSlot(live.id))===saved,label+' mutated IndexedDB');return value;};
 const report=async result=>{
  const sourceEnd=await metadata();
  const stable=sourceStart.gitHead===sourceEnd.gitHead&&sourceStart.source.sha256===sourceEnd.source.sha256&&sourceStart.combatAudioHarnessSHA256===sourceEnd.combatAudioHarnessSHA256&&sourceStart.harnessSHA256===sourceEnd.harnessSHA256&&sourceStart.nativeAudioProbeSHA256===sourceEnd.nativeAudioProbeSHA256;
  const payload={kind:'SITE_R16_TRUSTED_COMBAT_AUDIO_BROWSER_QA',status:stable?result:'STALE_SOURCE_RETRY_REQUIRED',syntheticOnly:true,playerDataAccessed:false,runId:cfg.runId,runToken,runtimePrefix:cfg.base,scope:cfg.scope,sourceStart,sourceEnd,checks,expectedChecks:R16_COMBAT_AUDIO_CHECK_COUNT,inputs,metrics:metrics(),fixtureIds:identities,userAgent:navigator.userAgent,realWebAudioAPI:true,realIndexedDB:true,actualTrustedClicks:inputs.every(x=>x.isTrusted),preferenceStorage:'Distinct runtime preference keys in a fresh QA-only account preference namespace',limitations:['Native AudioContext resume/start calls, pool occupancy and stops were measured; acoustic output was not heard or measured.','Stage, resources, learned skills, enemy durability and squad unlock are provisioned QA fixtures; this is not natural progression evidence.','Device oscillator and late quota failures are deliberately injected; the WebAudio owner and IndexedDB transactions are real.','Route suppression here uses the real observer with a controlled route getter. Native app settings, route, reload and hidden behavior require the separate application click recipe.']};
  const response=await fetch(cfg.result||'/_qa/combat-audio-result',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),ack=await response.json().catch(()=>({}));
  assert(response.ok&&ack.saved===true,'Browser report was not accepted');assert(stable,'Frozen source changed during browser run');return payload;
 };
 const fail=async error=>{failed=true;phase='failed';status.textContent='FAIL — '+error.message;checks.push({name:'interactive-flow',status:'FAIL',error:error.message});draw();try{await report('FAIL');}catch(error){status.textContent+='; '+error.message;}};
 const inputEvidence=(event,action)=>{assert(event.isTrusted===true&&event.type==='click','Only native click may advance this QA flow');inputs.push({action,isTrusted:event.isTrusted,type:event.type});};

 live=await add('squad');assert(!mixer.view().enabled&&!mixer.view().combatEnabled&&contexts===0,'Fresh preferences are not muted');
 assert(await mixer.setCombatEnabled(true,new MouseEvent('click'))===false,'Untrusted input enabled combat');
 assert(!mixer.view().combatEnabled&&contexts===0&&observer.sync().played===0,'Default/untrusted flow created audio');
 record('Default mute, isolated scope and untrusted refusal',{contexts,combatDefaultOff:true,uiDefaultOff:true,schema:{save:8,database:s.DATABASE_VERSION},fixture:'Managed character/pet in a durable 20-foe battle; journal is produced only by the real engine.'});
 draw();status.textContent='Bước 1: bật Âm thanh chiến đấu bằng click thật.';

 button.addEventListener('click',async event=>{
  if(busy||failed||phase!=='enabled')return;busy=true;draw();
  try{
   inputEvidence(event,'run-committed-checks');assert(await mixer.gesture(event),'Trusted unlocked context unavailable');
   const beforeRaw=JSON.stringify(await s.rawSlot(live.id)),beforeStarts=started,operationId='r16-abort-'+runToken,oldAdd=IDBObjectStore.prototype.add;
   let ran=false,refused=false,draftSerial=0;
   IDBObjectStore.prototype.add=function(...args){if(this.name==='receipts')throw new DOMException('R16 synthetic late audio commit failure','QuotaExceededError');return oldAdd.apply(this,args);};
   try{await s.editSlot(live.id,c=>{ran=true;e.advance(c,c.lastAt+1500);draftSerial=inspect(c).serial;},{operationId});}catch(error){refused=error.name==='QuotaExceededError';}finally{IDBObjectStore.prototype.add=oldAdd;}
   assert(ran&&refused&&draftSerial>=5,'Late failure did not follow actual root ownership');assert(JSON.stringify(await s.rawSlot(live.id))===beforeRaw,'Aborted transaction survived');
   assert(observer.sync().played===0&&started===beforeStarts,'Failed transaction draft was heard');
   await commit(1500,{operationId});const journal=inspect(live),first=journal.roots.find(root=>root.kind==='action'&&root.ordinal===1);
   assert(first?.casts.some(x=>x.ownerId==='character')&&first.casts.some(x=>x.ownerId==='pet/bt_ex_0'),'Fixture did not execute two managed casts in one root');
   const sample=await unchanged('successful committed observation',()=>{const out=observer.sync();return {out,metrics:metrics()};}),out=sample.out;
   assert(out.observed>=5&&out.played===4&&sample.metrics.audio.combatActiveVoices===4&&started===beforeStarts+4&&peak<=4,'Actual five-root batch exceeded or failed the four-voice cap');
   assert(observer.sync().played===0&&started===beforeStarts+4,'Duplicate render replayed roots');
   const duplicate=await s.editSlot(live.id,()=>{throw Error('Duplicate operation re-ran combat');},{operationId});assert(duplicate.duplicate,'Storage retry was not idempotent');live=duplicate.c;
   assert(observer.sync().played===0&&started===beforeStarts+4,'Duplicate committed operation replayed audio');
   record('Commit boundary, actual canonical roots and four-voice cap',{lateAbortRolledBack:true,failedDraftStarted:0,retrySerial:journal.serial,observed:out.observed,played:out.played,managedCastsInOneRoot:first.casts,duplicateOperationSilent:true,wholeCurrentBackupRevisionUnchangedByObserver:true,metricsAtObservation:sample.metrics});

   route='bag';assert(observer.sync().active===0&&active.size===0,'Leaving combat retained voices');route='combat';assert(observer.sync().played===0,'Route return replayed history');
   const routeStarts=started;observer.reset();live=await load(live.id);assert(observer.sync().played===0&&started===routeStarts,'Reloaded journal replayed');
   const reopened=audioModule.createUiAudio({read,write,createContext(){throw Error('Remembered opt-in created an unsolicited context');}}),reloaded=observerModule.createCombatAudio({get:()=>live,audio:reopened,page:()=> 'combat',doc:document});
   assert(reopened.view().combatEnabled&&!reopened.view().enabled&&!reopened.view().unlocked&&reloaded.sync().played===0,'Saved combat opt-in autoplayed on reload');reloaded.dispose();reopened.dispose();
   await commit(1000);assert(observer.sync({offline:true}).played===0&&observer.sync().played===0&&started===routeStarts,'Explicit offline settlement replayed');
   const history=structuredClone(inspect(live)),oldId=live.id,exportText=JSON.stringify(await s.exportSlot(oldId));
   live=await s.importSlot(exportText);identities.push(live.id);assert(live.id!==oldId,'Import reused identity');equal(inspect(live),history,'Import rewrote historical root ownership');
   assert(observer.sync().played===0&&started===routeStarts,'Imported historical roots were heard');
   const beforeSerial=history.serial;await commit(600);const importedJournal=inspect(live),newRoots=importedJournal.roots.filter(root=>root.serial>beforeSerial);
   assert(newRoots.length>0&&newRoots.every(root=>root.characterId===live.id),'Imported new roots did not bind current character');
   const importedOut=await unchanged('imported current-owner observation',()=>observer.sync());assert(importedOut.played>0&&importedOut.played<=4,'Imported new roots stayed silent');assert(observer.sync().played===0,'Imported roots replayed');
   observer.reset();live=await add('victory');observer.sync();await commit(700);assert(!live.battle&&live.journey.lastFight?.result==='win','Final-fight fixture did not complete');
   const finalOut=await unchanged('completed fight observation',()=>observer.sync());assert(finalOut.played===1&&observer.sync().played===0,'Final committed root was lost or duplicated');
   observer.reset();live=await add('squad');observer.sync();await commit(1500);failOscillator=true;const beforeFailure=started,beforeAttempts=attempts;
   const deviceOut=await unchanged('failed device observation',()=>observer.sync());failOscillator=false;
   assert(deviceOut.observed>=5&&deviceOut.played===0&&attempts>beforeAttempts&&started===beforeFailure,'Device failure was not contained');assert(observer.sync().played===0&&started===beforeFailure,'Failed sound was retried after device recovery');
   await commit(600);const recoveredOut=observer.sync();assert(recoveredOut.played>0&&recoveredOut.played<=4,'New roots did not recover after device failure');
   // Keep the next already committed batch for the native mute handler. That
   // handler observes it immediately before muting, so live-node cancellation
   // does not depend on a person clicking within a 70–120 ms cue duration.
   mixer.stop('combat');assert(mixer.view().combatActiveVoices===0&&active.size===0,'Immediate stop retained native nodes');observer.sync();
   pendingMute=await commit(600,{adopt:false});
   record('History suppression, import ownership, completion and device failure',{routeReturnSilent:true,reloadedOptInSilent:true,explicitOfflineSilent:true,importHistoryUnchanged:true,newImportRoots:newRoots.length,importPlayed:importedOut.played,finalPlayed:finalOut.played,deviceFailureConsumedWithoutRetry:true,deviceFailureChangedSave:false,immediateNativeNodesStopped:true});
   phase='mute';status.textContent='Bước 3: tắt Âm thanh chiến đấu bằng click thật. Sau đó bật lại.';
  }catch(error){await fail(error);}finally{busy=false;draw();}
 });

 area.addEventListener('click',async event=>{
  const target=event.target.closest('input[data-act]');if(!target||busy||failed)return;
  const act=target.dataset.act,next=target.checked;busy=true;
  try{
   inputEvidence(event,act+':'+next);
   if(act==='combatSound'&&phase==='initial'&&next){
    const result=await mixer.setCombatEnabled(true,event);assert(result&&mixer.view().unlocked&&contexts===1&&started===0&&!mixer.view().enabled,'Trusted combat enable created a cue or did not unlock');
    assert(observer.sync().played===0,'Initial enabled state played history');phase='enabled';status.textContent='Bước 2: bấm Kiểm tra giao dịch đã commit.';
   }else if(act==='combatSound'&&phase==='mute'&&!next){
    live=pendingMute;pendingMute=null;const out=observer.sync(),beforeMute=metrics();assert(out.played>0&&beforeMute.audio.combatActiveVoices>0&&beforeMute.activeNativeNodes>0,'Native mute did not encounter live voices');
    assert(await mixer.setCombatEnabled(false,event),'Native mute failed');assert(!mixer.view().combatEnabled&&mixer.view().activeVoices===0&&active.size===0,'Native mute left voices');
    nativeMuteEvidence={playedImmediatelyBeforeNativeMute:out.played,activeBefore:beforeMute.activeNativeNodes,activeAfter:active.size};
    const before=started;await commit(600);assert(started===before,'Muted commit was heard');phase='reenable';status.textContent='Bước 4: bật lại Âm thanh chiến đấu. Lịch sử trong lúc tắt phải im lặng.';
   }else if(act==='combatSound'&&phase==='reenable'&&next){
    const before=started;assert(await mixer.setCombatEnabled(true,event),'Trusted re-enable failed');assert(observer.sync().played===0&&started===before,'Re-enable replayed muted roots');
    record('Native mute and re-enable without an intervening observer',{trustedMute:true,trustedReenable:true,...nativeMuteEvidence,mutedCommittedRootsBaseline:true,startedOnReenable:0,independentUiPreferenceStillOff:!mixer.view().enabled});
    // Adopt this already committed batch immediately after a real UI cue, so
    // the shared mixer is tested while one UI voice is actually alive.
    pendingShared=await commit(1500,{adopt:false});assert(inspect(pendingShared).serial>inspect(live).serial,'No fresh shared-pool roots');
    phase='shared-ready';status.textContent='Bước 5: bật Âm thanh giao diện. Một voice UI và các root chiến đấu phải cùng dùng pool 4.';
   }else if(act==='uiSound'&&phase==='shared-ready'&&next){
    const before=started;assert(await mixer.setEnabled(true,event),'Native UI enable failed');assert(mixer.view().activeVoices===1&&mixer.view().combatActiveVoices===0,'Expected one native UI voice before shared batch');
    live=pendingShared;pendingShared=null;const out=observer.sync();assert(out.observed>=5&&out.played===3&&mixer.view().activeVoices===4&&mixer.view().combatActiveVoices===3&&started===before+4&&contexts===1&&peak<=4,'UI and combat did not share the four-voice pool');
    assert(observer.sync().played===0,'Shared pool dropped roots became a queue');
    checks.push({name:'Shared native UI/combat pool and independent mute',status:'PENDING',observed:out.observed,combatPlayed:out.played,uiPlayed:1,contexts,maximumNativeVoices:peak});
    phase='combat-mute';status.textContent='Bước 6: tắt Âm thanh chiến đấu; Âm thanh giao diện phải vẫn bật. Rồi tắt Âm thanh giao diện để lưu báo cáo.';
   }else if(act==='combatSound'&&phase==='combat-mute'&&!next){
    assert(await mixer.setCombatEnabled(false,event),'Final native combat mute failed');assert(mixer.view().enabled&&!mixer.view().combatEnabled&&mixer.view().combatActiveVoices===0,'Combat mute changed the independent UI opt-in');
    phase='ui-mute';status.textContent='Bước 7: tắt Âm thanh giao diện để hoàn tất và lưu báo cáo.';
   }else if(act==='uiSound'&&phase==='ui-mute'&&!next){
    assert(await mixer.setEnabled(false,event),'Final native UI mute failed');assert(!mixer.view().enabled&&!mixer.view().combatEnabled&&mixer.view().activeVoices===0&&active.size===0,'Final mute retained a preference or node');
    assert(!mixer.view().persistenceFailed&&!mixer.view().combatPersistenceFailed,'Synthetic account preferences were not saved');
    assert(JSON.parse(read(audioModule.AUDIO_PREF_KEY)).enabled===false&&JSON.parse(read(audioModule.COMBAT_AUDIO_PREF_KEY)).enabled===false,'Independent stored mute preferences differ');
    const last=checks.at(-1);last.status='PASS';last.trustedIndependentMutes=true;last.finalNativeNodes=active.size;
    assert(checks.length===R16_COMBAT_AUDIO_CHECK_COUNT&&checks.every(x=>x.status==='PASS'),'Incomplete audio browser flow');
    phase='complete';await report('PASS');status.textContent='PASS — API WebAudio thật, giao dịch IndexedDB thật và các click native đã được lưu. Chưa đo âm thanh nghe được; cần recipe app thật.';
   }else throw Error('Unexpected control or step; follow the numbered native-click flow');
  }catch(error){await fail(error);}finally{busy=false;draw();}
 });
 nativeButton.addEventListener('click',async event=>{
  if(busy||failed||phase!=='complete')return;busy=true;draw();
  try{
   assert(event.isTrusted,'Native app provisioning requires an actual click');
   const c=createR16CombatAudioFixture(api,{at:Date.now(),seed:'r16-native-app-'+crypto.randomUUID()});await s.addSlot(c);strict(await load(c.id));
   // These are the real app's preferences, but the verified account is the
   // server's disposable QA scope. No legacy/player account is accessible.
   for(const key of [audioModule.AUDIO_PREF_KEY,audioModule.COMBAT_AUDIO_PREF_KEY])s.setPref(key,JSON.stringify({version:1,enabled:false}));
   s.setPref('active',c.id);assert(s.pref('active')===c.id,'Native QA active slot was not saved');
   const ready=holder.querySelector('#r16-native-ready');ready.textContent='Nhân vật app QA: '+c.id+' — ';ready.dataset.characterId=c.id;
   const link=document.createElement('a');link.href=cfg.nativeApp||cfg.base+'#settings';link.target='_blank';link.rel='noopener';link.textContent='Mở app thật trong tài khoản QA';ready.append(link);
  }catch(error){status.textContent='Native app fixture failed: '+error.message;}finally{busy=false;draw();}
 });
 const pagehide=()=>{observer.dispose();mixer.dispose();};window.addEventListener('pagehide',pagehide,{once:true});
 return Object.freeze({dispose(){window.removeEventListener('pagehide',pagehide);pagehide();},snapshot:()=>({phase,checks:structuredClone(checks),inputs:structuredClone(inputs),metrics:metrics()})});
}

if(typeof document!=='undefined'&&document.querySelector('#qa-config')){
 mountR16CombatAudioBrowser(JSON.parse(document.querySelector('#qa-config').textContent)).catch(error=>{
  const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='R16 audio QA initialization failed: '+error.message;document.body.append(p);
 });
}
