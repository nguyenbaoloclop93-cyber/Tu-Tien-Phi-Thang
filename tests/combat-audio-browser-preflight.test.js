// QA preflight only: neither native browser execution nor physical audition.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as engine from '../dist/game/engine.js';
import * as storage from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as skills from '../dist/game/site-master/skill-state.js';
import * as combat from '../dist/game/combat.js';
import * as stats from '../dist/game/stats.js';
import {validCombatEvents} from '../dist/game/combat-events.js';
import {createUiAudio} from '../dist/ui/ui-audio.js';
import {content} from '../dist/ui/views.js';
import {audioTelemetryBootstrap} from '../qa/site-audio-browser.mjs';
import {assertCombatAudioSource,createCombatAudioErrorCollector,combatAudioQaCharacter,combatAudioTelemetryBootstrap,instrumentCombatAudioApp,installNativeCombatMixerProbe,createCombatAudioBrowserSession} from '../qa/combat-audio-browser.mjs';
import {audioMock,click,deferred,flush} from './helpers/ui-audio-mock.js';

const T=Date.UTC(2026,11,11,7),api={engine,storage,levels,skills,combat,stats};
test('quiet, active and offline QA fixtures use real owners and pass the exact current reader',()=>{
 for(const options of [{},{active:true},{active:true,count:1},{active:true,offline:true},{active:true,offline:true,count:1}]){
  const c=combatAudioQaCharacter(api,T,options),before=structuredClone(c);assert(c.id.startsWith('qa-r18-combat-audio-'));assert(c.id.length<=100);assert.equal(c.training,false);assert.equal(c.saveVersion,8);assert.deepEqual(storage.readSave(c),before);
  const html=content(options.active?'combat':'settings',c,{readonly:true,writerStatus:{mine:false,active:true},performance:'balanced',light:false,motion:false,speed:1,paused:false,uiAudio:{}});assert.match(html,/data-act="storageTakeover"/);assert.match(html,/Chơi ở thẻ này/);
  if(options.active){const record=c.battle||c.journey.lastFight;assert(record);assert(validCombatEvents(record.combatEvents,record));assert(record.combatEvents.serial>0);assert(c.lastAt<=T);if(!options.offline){assert(c.battle);assert.equal(c.battle.squad?.length||1,options.count||20);assert.match(html,/class="arena/);}}else assert.match(html,/data-combat-audio="toggle"/);
  assert.deepEqual(c,before);
 }
});

test('both telemetry injections precede actual boot and removal restores the exact source HTML',()=>{
 const original=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),wrapped=instrumentCombatAudioApp(original),injections=wrapped.match(/<script data-(?:combat-)?audio-qa-instrumentation>[\s\S]*?<\/script>/g);
 assert.equal(injections.length,2);for(const injection of injections)assert(wrapped.indexOf(injection)<wrapped.indexOf('src="./boot.js'));
 assert.equal(injections.reduce((html,injection)=>html.replace(injection,''),wrapped),original);assert.throws(()=>instrumentCombatAudioApp('<html>no head</html>'));
});

test('source/runtime/helper fence rejects missing or mismatched exact evidence',()=>{
 const expected={source:'a'.repeat(40),runtime:'b'.repeat(64),helper:'c'.repeat(64),dashboard:'d'.repeat(64)},metadata={gitHead:expected.source,source:{sha256:expected.runtime,files:650},combatAudioHelperSHA256:expected.helper,combatAudioDashboardSHA256:expected.dashboard,qaTracked:true,qaDirtyFiles:[]};assert(assertCombatAudioSource(metadata,expected));
 for(const key of Object.keys(expected)){assert.throws(()=>assertCombatAudioSource(metadata,{...expected,[key]:'f'.repeat(key==='source'?40:64)}));assert.throws(()=>assertCombatAudioSource(metadata,{...expected,[key]:undefined}));}
 for(const changed of [{qaTracked:false},{qaTracked:undefined},{qaDirtyFiles:undefined},{qaDirtyFiles:['qa/combat-audio-browser.mjs']}])assert.throws(()=>assertCombatAudioSource({...metadata,...changed},expected),/tracked and unchanged/);
});

test('errors from earlier actual documents remain in evidence after navigation and still fail the final gate',()=>{
 const collector=createCombatAudioErrorCollector(),first={__ttptAudioQa:{snapshot:()=>({errors:[{kind:'rejection',message:'first frame failure'}]})},__ttptCombatAudioQa:{snapshot:()=>({errors:['native telemetry failed']})}},last={__ttptAudioQa:{snapshot:()=>({errors:[]})},__ttptCombatAudioQa:{snapshot:()=>({errors:[]})}};
 collector.capture(first,1);collector.capture(first,1);assert.equal(collector.snapshot().length,2);collector.capture(last,2);assert.equal(collector.snapshot().length,2);assert.throws(()=>collector.assertClean(),/prior document evidence/);
 const copy=collector.snapshot();copy[0].detail.message='changed copy';assert.equal(collector.snapshot()[0].detail.message,'first frame failure');collector.capture({get __ttptAudioQa(){throw Error('unreadable prior document');}},3);assert.equal(collector.snapshot().at(-1).source,'telemetry-read');
 const source=createCombatAudioBrowserSession.toString();assert.match(source,/async function load\(route\)\{captureErrors\(\);errorCollector\.assertClean\(\)/);assert.match(source,/const detail=await run\(\);captureErrors\(\);errorCollector\.assertClean\(\)/);
});

test('all browser programs parse without starting audio, a server or a preview',()=>{
 for(const fn of [combatAudioQaCharacter,combatAudioTelemetryBootstrap,installNativeCombatMixerProbe,createCombatAudioBrowserSession,assertCombatAudioSource,createCombatAudioErrorCollector])assert.doesNotThrow(()=>new vm.Script('('+fn.toString()+')'));
 const file=fs.readFileSync(new URL('../qa/combat-audio-browser.mjs',import.meta.url),'utf8');assert(!file.includes('createServer('));assert(!file.includes('Object.defineProperty(event'));assert(!file.includes('isTrusted: true'));assert(!file.includes('isTrusted:true'));
 assert.match(file,/PREPARED_NOT_EXECUTED/);assert.match(file,/const required=9/);assert.match(file,/Final source\/runtime\/helper binding/);
});

function instrument({failStart=false,failPut=false}={}){
 const listeners={document:{},window:{}},natives=[],requests=[],failure=new Error('Original native failure');let time=10;
 class Native {
  constructor(){this.state='running';this.currentTime=7;this.oscillators=[];this.resumeReturn=Promise.resolve('resume');this.closeReturn=Promise.resolve('close');natives.push(this);}
  resume(){return this.resumeReturn;}close(){this.state='closed';return this.closeReturn;}
  createOscillator(){const events={};const voice={type:'triangle',frequency:{value:260},start(){if(failStart)throw failure;return 'native-start';},stop(){return 'native-stop';},addEventListener:(type,fn)=>events[type]=fn,events};this.oscillators.push(voice);return voice;}
 }
 class Store {
  constructor(name='characters',tx=null){this.name=name;this.events={};this.transaction=tx||{addEventListener:(type,fn)=>this.events[type]=fn};}
  put(value){if(failPut)throw failure;this.value=value;return 'native-put';}
  get(){const request={result:this.value,events:{},addEventListener(type,fn){this.events[type]=fn;}};requests.push(request);return request;}
 }
 class Database {transaction(stores,mode){const list=[];return {stores,mode,list,addEventListener:(type,fn)=>list.push([type,fn])};}}
 const sandbox={window:{AudioContext:Native,IDBObjectStore:Store,IDBDatabase:Database,addEventListener:(name,fn)=>listeners.window[name]=fn},document:{activeElement:null,addEventListener:(name,fn)=>listeners.document[name]=fn},performance:{now:()=>++time},queueMicrotask};
 vm.runInNewContext('('+audioTelemetryBootstrap.toString()+')();('+combatAudioTelemetryBootstrap.toString()+')();',sandbox);return {...sandbox,listeners,natives,Store,requests,failure};
}

test('stacked native audio passthrough preserves objects/promises/results and records successful starts only',()=>{
 const h=instrument();assert.equal(h.natives.length,0);const c=new h.window.AudioContext();assert.equal(c,h.natives[0]);assert.equal(c.resume(),c.resumeReturn);const voice=c.createOscillator();assert.equal(voice.start(7),'native-start');assert.equal(voice.stop(7.045),'native-stop');assert.equal(c.close(),c.closeReturn);
 const extra=h.window.__ttptCombatAudioQa.snapshot(),base=h.window.__ttptAudioQa.snapshot();assert.equal(extra.starts.length,1);assert.equal(extra.starts[0].wave,'triangle');assert.equal(extra.starts[0].frequency,260);assert.equal(base.contexts[0].oscillators[0].starts.length,1);
 const failed=instrument({failStart:true}),bad=new failed.window.AudioContext();assert.throws(()=>bad.createOscillator().start(),error=>error===failed.failure);assert.equal(failed.window.__ttptCombatAudioQa.snapshot().starts.length,0);
});

test('native IndexedDB passthrough marks roots committed only on complete and records actual reads separately',()=>{
 const h=instrument(),store=new h.Store(),id='qa-r18-combat-audio-test',record={id,current:{id,lastAt:T,battle:{receipt:'receipt',elapsed:1000,combatEvents:{serial:1,roots:[{id:'root-1'}]}}},revision:3};
 assert.equal(store.put(record),'native-put');assert.equal(h.window.__ttptCombatAudioQa.snapshot().commits.length,0);store.events.complete();const state=h.window.__ttptCombatAudioQa.snapshot();assert.equal(state.commits[0].status,'COMMITTED');assert.equal(state.commits[0].rows[0].serial,1);assert.equal(state.commits[0].rows[0].rootIds[0],'root-1');assert.equal(store.value,record);
 const read=store.get(id);assert.equal(read,h.requests[0]);assert.equal(h.window.__ttptCombatAudioQa.snapshot().reads.length,0);read.events.success();assert.equal(h.window.__ttptCombatAudioQa.snapshot().reads[0].revision,3);
 const aborted=new h.Store();aborted.put(record);aborted.events.abort();assert.equal(h.window.__ttptCombatAudioQa.snapshot().commits[1].status,'ABORTED');assert.equal(h.window.__ttptCombatAudioQa.snapshot().commits[1].rows.length,0);
 const foreign=new h.Store();foreign.put({...record,current:{...record.current,id:'non-QA-character'}});assert.equal(Object.keys(foreign.events).length,0);const failed=instrument({failPut:true});assert.throws(()=>new failed.Store().put(record),error=>error===failed.failure);assert.equal(failed.window.__ttptCombatAudioQa.snapshot().commits.length,0);
});

test('transaction complete observation is attached before the unchanged app resolver and has no gameplay writes',()=>{
 const h=instrument(),db=new h.window.IDBDatabase(),tx=db.transaction(['characters'],'readwrite');assert.equal(tx.mode,'readwrite');assert.deepEqual(tx.stores,['characters']);assert.equal(tx.list[0][0],'complete');assert.equal(tx.list[1][0],'abort');
 let observedBeforeApp=false;tx.addEventListener('complete',()=>{observedBeforeApp=h.window.__ttptCombatAudioQa.snapshot().commits.length===1;});
 const store=new h.Store('characters',tx);store.put({current:{id:'qa-r18-combat-audio-order',lastAt:T,battle:null},revision:1});for(const [event,fn] of tx.list)if(event==='complete')fn();
 assert(observedBeforeApp);assert.equal(h.window.__ttptCombatAudioQa.snapshot().earlyTransactionObservation,true);assert.equal(h.window.__ttptCombatAudioQa.snapshot().commits.length,1);
});

test('telemetry observes native trust/storage values and cannot promote an untrusted event',()=>{
 const h=instrument(),target={dataset:{combatAudio:'toggle'}},event={isTrusted:false,target:{closest:()=>target}};h.listeners.document.click(event);h.listeners.window.storage({key:'qa.scope.combat-audio-v1',newValue:'future',isTrusted:true});
 const events=h.window.__ttptCombatAudioQa.snapshot().events;assert.equal(events[0].trusted,false);assert.equal(event.isTrusted,false);assert.equal(events[0].channel,'combat');assert.equal(events[1].type,'storage');assert.equal(events[1].rawLength,6);assert.equal(h.natives.length,0);
});

test('native mixer operator helper rejects untrusted input and preflights one UI plus three combat voices without a queue',async()=>{
 const mock=audioMock(),listeners={},button={dataset:{},addEventListener:(name,fn)=>listeners[name]=fn,removeEventListener:name=>delete listeners[name]},results=[];
 const telemetry=()=>({contexts:mock.contexts.map(c=>({oscillators:c.oscillators.map(o=>({starts:o.starts}))}))});
 const probe=installNativeCombatMixerProbe(button,options=>createUiAudio({...options,createContext:mock.createContext}),telemetry,result=>results.push(result));
 const event=()=>click('control',{target:{dataset:button.dataset,closest(){return this;},getAttribute:()=>null}});
 listeners.click({...event(),isTrusted:false});assert.equal(probe.snapshot().status,'IGNORED_UNTRUSTED');assert.equal(mock.contexts.length,0);
 listeners.click(event());assert.equal(probe.snapshot().status,'PASS');assert.equal(mock.contexts[0].oscillators.length,4);assert.equal(mock.contexts[0].closeCalls,1);assert.equal(results.length,1);probe.dispose();assert.equal(listeners.click,undefined);
 const gate=deferred(),pending=audioMock({state:'suspended',resumeGate:gate}),handlers={},second={dataset:{},addEventListener:(name,fn)=>handlers[name]=fn,removeEventListener:name=>delete handlers[name]};
 const later=installNativeCombatMixerProbe(second,options=>createUiAudio({...options,createContext:pending.createContext}),()=>({contexts:pending.contexts.map(c=>({oscillators:c.oscillators.map(o=>({starts:o.starts}))}))}));
 const trigger=()=>click('control',{target:{dataset:second.dataset,closest(){return this;},getAttribute:()=>null}});handlers.click(trigger());assert.equal(later.snapshot().status,'WAITING_NEXT_TRUSTED_CLICK');assert.equal(pending.contexts[0].oscillators.length,0);pending.contexts[0].state='running';gate.resolve();await flush();assert.equal(pending.contexts[0].oscillators.length,0);handlers.click(trigger());assert.equal(later.snapshot().status,'PASS');assert.equal(pending.contexts[0].oscillators.length,4);later.dispose();
});
