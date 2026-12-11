// Preflight of the QA harness, not browser/audio feature acceptance.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {content} from '../dist/ui/views.js';
import {uiAudioFixture} from './helpers/ui-audio-fixture.js';
import {audioQaCharacter,assertAudioSource,audioTelemetryBootstrap,instrumentAudioApp,audioDashboardScript,audioDashboardHtml} from '../qa/site-audio-browser.mjs';

const time=Date.UTC(2026,11,11,5),freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);for(const child of Object.values(value))freeze(child);}return value;};
const metadata={gitHead:'a'.repeat(40),mainHarnessSHA256:'b'.repeat(64),audioHarnessSHA256:'c'.repeat(64),source:{sha256:'d'.repeat(64),files:628}};
const config={runId:'0123456789abcdef',base:'/site-audio-qa-0123456789abcdef/',scope:'e'.repeat(64),expected:{source:metadata.gitHead,mainHarness:metadata.mainHarnessSHA256},metadata};

test('audio QA synthetic custom fixture is reader-valid and actual settings render is pure',()=>{
 const c=audioQaCharacter(createCharacter,readSave,time),before=structuredClone(c),{ctx}=uiAudioFixture('readonly');
 assert.equal(c.saveVersion,8);assert.equal(c.training,false);assert.equal(c.difficulty,'custom');assert.equal(c.custom.rate,1);assert(c.name.length<=26);
 assert.deepEqual(c.extensionForFuture,{keep:['audio-presentation',8,3]});assert.deepEqual(readSave(c),before);
 ctx.uiAudio={enabled:false,readOnly:false,phase:'muted',message:'Đang tắt.'};const html=content('settings',freeze(c),ctx);
 assert.equal((html.match(/data-ui-audio-panel/g)||[]).length,1);assert.match(html,/name="custom_rate"/);assert.match(html,/opt-readonly/);assert.deepEqual(c,before);
});

test('instrumentation injects before actual boot and removal restores exact app HTML bytes',()=>{
 const original=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),wrapped=instrumentAudioApp(original);
 const injection=wrapped.match(/<script data-audio-qa-instrumentation>[\s\S]*?<\/script>/g);
 assert.equal(injection.length,1);assert.equal(wrapped.replace(injection[0],''),original);
 assert(wrapped.indexOf(injection[0])<wrapped.indexOf('src="./boot.js'));
 assert.throws(()=>instrumentAudioApp('<html>missing head</html>'),/actual app HTML head/);
});

test('browser programs and dashboard inline module parse without running DOM or audio',()=>{
 for(const fn of [audioTelemetryBootstrap,audioDashboardScript,audioQaCharacter])assert.doesNotThrow(()=>new vm.Script('('+fn.toString()+')'));
 const html=audioDashboardHtml(config),scripts=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,1);
 assert.doesNotThrow(()=>new vm.Script(scripts[0][1]));assert.match(html,/Actual audio settings app/);assert.match(html,/data-phase="prepare" disabled/);
 assert.match(html,/PREPARED_NOT_EXECUTED/);assert.match(html,/Separate from the retained 134 functional groups/);
});

test('exact source fence refuses missing or conflicting source and functional harness hashes',()=>{
 const before=structuredClone(metadata);assert.equal(assertAudioSource(metadata,config.expected),true);
 for(const expected of [{},{source:'a'.repeat(39),mainHarness:'b'.repeat(64)},{source:'f'.repeat(40),mainHarness:'b'.repeat(64)},{source:'a'.repeat(40),mainHarness:'f'.repeat(64)}])assert.throws(()=>assertAudioSource(metadata,expected));
 assert.deepEqual(metadata,before);
});

function instrument(Native){
 const listeners={document:{},window:{}},sandbox={window:{AudioContext:Native,addEventListener:(name,fn)=>listeners.window[name]=fn},document:{activeElement:null,addEventListener:(name,fn)=>listeners.document[name]=fn},performance:{now:()=>17},queueMicrotask};
 vm.runInNewContext('('+audioTelemetryBootstrap.toString()+')()',sandbox);return {...sandbox,listeners};
}

test('passthrough instrument returns native objects, promises and successful native call results',async()=>{
 const natives=[];
 class Native {
  constructor(options){this.options=options;this.state='running';this.calls=[];this.resumeReturn=Promise.resolve('native-resume');this.closeReturn=Promise.resolve('native-close');natives.push(this);}
  resume(){this.calls.push(['resume']);return this.resumeReturn;}
  close(){this.calls.push(['close']);this.state='closed';return this.closeReturn;}
  createOscillator(){this.calls.push(['create']);const listeners={};return {listeners,start(...args){this.started=args;return 'native-start';},stop(...args){this.stopped=args;return 'native-stop';},addEventListener(name,fn){listeners[name]=fn;}};}
 }
 const env=instrument(Native);assert.equal(natives.length,0);assert.equal(env.window.__ttptAudioQa.snapshot().contexts.length,0);
 const context=new env.window.AudioContext({latencyHint:'interactive'});assert(context instanceof Native);assert.equal(context,natives[0]);assert.equal(context.options.latencyHint,'interactive');
 assert.equal(context.resume(),context.resumeReturn);const oscillator=context.createOscillator();assert.equal(oscillator.start(.5),'native-start');assert.equal(oscillator.stop(.62),'native-stop');oscillator.listeners.ended();assert.equal(context.close(),context.closeReturn);
 const observed=JSON.parse(JSON.stringify(env.window.__ttptAudioQa.snapshot()));assert.equal(observed.contexts[0].state,'closed');assert.equal(observed.contexts[0].resumes,1);assert.equal(observed.contexts[0].closes,1);assert.deepEqual(observed.contexts[0].oscillators,[{starts:[[.5]],stops:[[.62]],ended:1}]);
 assert.deepEqual(context.calls,[['resume'],['create'],['close']]);
});

test('native failure remains the same exception and is not counted as a successful voice start',()=>{
 const failure=new Error('Native start rejected');
 class Native {constructor(){this.state='running';}resume(){return Promise.resolve();}close(){return Promise.resolve();}createOscillator(){return {start(){throw failure;},stop(){},addEventListener(){}};}}
 const env=instrument(Native),context=new env.window.AudioContext(),voice=context.createOscillator();assert.throws(()=>voice.start(0),error=>error===failure);
 assert.equal(env.window.__ttptAudioQa.snapshot().contexts[0].oscillators[0].starts.length,0);
});

test('unavailable browser audio is reported without replacement or synthetic playback',()=>{
 const env=instrument(undefined),snapshot=env.window.__ttptAudioQa.snapshot();assert.equal(snapshot.available,false);assert.equal(snapshot.contexts.length,0);assert.equal(env.window.AudioContext,undefined);
});

test('telemetry retains native event trust and cannot turn an untrusted click into a trusted event',async()=>{
 const env=instrument(undefined),target={dataset:{uiAudio:'toggle'}},event={isTrusted:false,target:{closest:()=>target},defaultPrevented:false};env.listeners.document.click(event);await Promise.resolve();
 const observed=env.window.__ttptAudioQa.snapshot();assert.equal(observed.events[0].trusted,false);assert.equal(event.isTrusted,false);assert.equal(observed.contexts.length,0);
});
