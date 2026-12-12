import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {bindAccount,accountPref} from '../dist/scope.js';
import {readSave,setPref} from '../dist/game/storage.js';
import {advance} from '../dist/game/engine.js';
import {content} from '../dist/ui/views.js';
import {createUiAudio,decodeUiAudioPreference,uiAudioPanel,UI_AUDIO_PREF_KEY,UI_AUDIO_TOKENS,UI_AUDIO_MAX_VOICES,UI_AUDIO_MASTER_GAIN} from '../dist/ui/ui-audio.js';
import {UI_AUDIO_CASES,UI_AUDIO_TIME,uiAudioFixture} from './helpers/ui-audio-fixture.js';
import {audioMock,click,deferred,flush} from './helpers/ui-audio-mock.js';
import {mountActualAudioApp} from './helpers/ui-audio-panel-dom.js';

const encode=enabled=>JSON.stringify({version:1,enabled});
const hash=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
function rig(raw=null,options={}){
 const mock=audioMock(options),writes=[],events=[];let value=raw,visible=true,allowed=true;
 const audio=createUiAudio({read:()=>{events.push('read');return value;},write:next=>{events.push('write');writes.push(next);value=next;},createContext:()=>{events.push('create');return mock.createContext();},isVisible:()=>visible,isAllowed:()=>allowed,...options});
 return {audio,mock,writes,events,get raw(){return value;},set raw(next){value=next;},set visible(next){visible=next;},set allowed(next){allowed=next;}};
}
const stripAudio=html=>html.replace(/<section\b[^>]*data-ui-audio-panel\b[^>]*>[\s\S]*?<\/section>/g,'');
// The historical audio snapshot predates the independent action-dot switch.
const stripReadySwitch=html=>html.replace(/<label class="settingline ready-action-setting">(?:(?!<label|<\/label>)[\s\S])*?<input type="checkbox" role="switch" data-ready-action-pref aria-label="Chấm đỏ thao tác"(?: checked)?><\/label>/,'');
function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);for(const v of Object.values(value))freeze(v);}return value;}

test('default and stored-enable initialization/render never create audio or write preferences',()=>{
 for(const raw of [null,encode(false),encode(true)]){
  const r=rig(raw),before=r.audio.snapshot();uiAudioPanel(before);uiAudioPanel(before);
  for(const kind of ['toggle','preview','navigation','control'])r.audio.handleClick(click(kind,{isTrusted:false}));
  assert.deepEqual(r.audio.snapshot(),before);assert.equal(r.mock.contexts.length,0);assert.equal(r.writes.length,0);assert.equal(r.raw,raw);
 }
});

test('only a visible allowed trusted primary click can enable; preference read-back precedes context creation',()=>{
 const r=rig();
 for(const changes of [{isTrusted:false},{type:'keydown'},{type:'focus'},{button:1},{defaultPrevented:true},{disabled:true},{ariaDisabled:true}])r.audio.handleClick(click('toggle',changes));
 r.visible=false;r.audio.handleClick(click('toggle'));r.visible=true;r.allowed=false;r.audio.handleClick(click('toggle'));r.allowed=true;
 assert.equal(r.writes.length,0);assert.equal(r.mock.contexts.length,0);
 assert.equal(r.audio.handleClick(click('toggle')),true);assert.equal(r.raw,encode(true));assert.equal(r.audio.snapshot().enabled,true);
 assert.deepEqual(r.events,['read','read','write','read','create']);assert.equal(r.mock.contexts.length,1);assert.equal(r.mock.contexts[0].oscillators.length,1);
 assert.equal(r.audio.snapshot().phase,'ready');
});

test('one root click is deduplicated and the fifth concurrent voice is dropped without a backlog',()=>{
 const r=rig(encode(true)),first=click('navigation');r.audio.handleClick(first);r.audio.handleClick(first);
 assert.equal(r.audio.snapshot().activeVoices,1);
 for(let i=0;i<4;i++)r.audio.handleClick(click('control'));
 const context=r.mock.contexts[0];assert.equal(UI_AUDIO_MAX_VOICES,4);assert.equal(context.oscillators.length,4);assert.equal(r.audio.snapshot().activeVoices,4);
 context.oscillators[0].end();assert.equal(r.audio.snapshot().activeVoices,3);assert.equal(context.oscillators.length,4,'dropped voice is not replayed after capacity returns');
 r.audio.handleClick(click('navigation'));assert.equal(context.oscillators.length,5);assert.equal(r.audio.snapshot().activeVoices,4);
 context.oscillators[0].end();assert.equal(context.oscillators[0].disconnects,1);
});

test('original tokens use bounded deterministic envelopes and a fixed low master gain',()=>{
 const r=rig(encode(true));for(const type of ['navigation','control','preview'])r.audio.handleClick(click(type));
 const context=r.mock.contexts[0];assert.equal(context.gains[0].gain.value,UI_AUDIO_MASTER_GAIN);assert(UI_AUDIO_MASTER_GAIN>0&&UI_AUDIO_MASTER_GAIN*UI_AUDIO_MAX_VOICES<.2);
 assert(Object.isFrozen(UI_AUDIO_TOKENS));
 for(const [index,id] of ['navigation','control','preview'].entries()){
  const token=UI_AUDIO_TOKENS[id],osc=context.oscillators[index],envelope=context.gains[index+1].gain.calls;
  assert(Object.isFrozen(token));assert(token.duration>0&&token.duration<=.12&&token.attack>0&&token.attack<token.duration);
  assert.equal(osc.type,token.wave);assert.deepEqual(osc.starts,[10]);assert.deepEqual(osc.stops,[10+token.duration]);
  assert.deepEqual(osc.frequency.calls,[['set',token.from,10],['ramp',token.to,10+token.duration]]);
  assert.deepEqual(envelope,[['set',0,10],['ramp',1,10+token.attack],['ramp',0,10+token.duration]]);
 }
 assert.equal(r.writes.length,0);
});

test('mute immediately stops and disconnects every voice and idempotent disposal releases the context',async()=>{
 const r=rig(encode(true));for(let i=0;i<4;i++)r.audio.handleClick(click('control'));
 const context=r.mock.contexts[0],lateEnded=context.oscillators[0].onended;r.audio.handleClick(click('toggle'));
 assert.equal(r.audio.snapshot().enabled,false);assert.equal(r.audio.snapshot().activeVoices,0);assert.equal(r.raw,encode(false));assert.equal(context.closeCalls,1);
 for(const osc of context.oscillators){assert.equal(osc.disconnects,1);assert.equal(osc.stops.at(-1),undefined);assert.equal(osc.onended,null);}
 for(const gain of context.gains)assert.equal(gain.disconnects,1);
 lateEnded();r.audio.dispose();r.audio.dispose();r.audio.handleClick(click('toggle'));await flush();assert.equal(context.closeCalls,1);assert.equal(r.mock.contexts.length,1);assert.equal(r.writes.length,1);
});

test('hidden/pagehide-style stop requires a fresh trusted gesture and never restarts old voices',()=>{
 const r=rig(encode(true));r.audio.handleClick(click('control'));const first=r.mock.contexts[0];
 r.visible=false;r.audio.stop();r.audio.handleClick(click('navigation'));assert.equal(first.closeCalls,1);assert.equal(r.audio.snapshot().activeVoices,0);
 r.visible=true;r.audio.handleClick(click('navigation',{isTrusted:false}));uiAudioPanel(r.audio.snapshot());assert.equal(r.mock.contexts.length,1);
 r.audio.handleClick(click('navigation'));assert.equal(r.mock.contexts.length,2);assert.equal(r.mock.contexts[1].oscillators.length,1);assert.equal(r.writes.length,0);
});

test('a suspended context resumes in the click call stack but queues no sound while pending',async()=>{
 const gate=deferred(),r=rig(encode(true),{state:'suspended',resumeGate:gate});r.audio.handleClick(click('navigation'));r.audio.handleClick(click('control'));
 const context=r.mock.contexts[0];assert.equal(context.resumeCalls,1);assert.equal(context.oscillators.length,0);assert.equal(r.audio.snapshot().phase,'starting');
 context.state='running';gate.resolve();await flush();assert.equal(r.audio.snapshot().phase,'ready');assert.equal(context.oscillators.length,0);
 r.audio.handleClick(click('control'));assert.equal(context.oscillators.length,1);assert.equal(context.resumeCalls,1);
});

test('mute, hidden stop and dispose invalidate a pending resume without a late sound',async()=>{
 for(const how of ['mute','hidden','dispose']){
  const gate=deferred(),r=rig(encode(true),{state:'suspended',resumeGate:gate});r.audio.handleClick(click('navigation'));const context=r.mock.contexts[0];
  if(how==='mute')r.audio.handleClick(click('toggle'));else if(how==='hidden'){r.visible=false;r.audio.stop();}else r.audio.dispose();
  context.state='running';gate.resolve();await flush();assert.equal(context.oscillators.length,0,how);assert.equal(r.audio.snapshot().activeVoices,0);assert.equal(context.closeCalls,1);
 }
});

test('blocked/failed audio APIs and close rejection remain contained UI failures',async()=>{
 for(const failAt of ['constructor','master','voiceGain','oscillator','envelope','connect','start','stop','resume']){
  const r=rig(encode(true),{failAt,state:failAt==='resume'?'suspended':'running',closeReject:true});
  assert.doesNotThrow(()=>r.audio.handleClick(click('navigation')),failAt);await flush();assert.equal(r.audio.snapshot().activeVoices,0,failAt);assert.equal(r.audio.snapshot().phase,'audio-error',failAt);assert.equal(r.writes.length,0);
  for(const context of r.mock.contexts)assert.equal(context.closeCalls,1,failAt);
 }
 const unavailable=rig(encode(true),{createContext:()=>null});unavailable.audio.handleClick(click('navigation'));assert.equal(unavailable.audio.snapshot().phase,'unavailable');assert.equal(unavailable.writes.length,0);
});

test('future, oversized, corrupt and unknown preference fields are read-only and never replaced',()=>{
 const rawCases=['{','[]','null','true','42',encode(true).replace('1','0'),JSON.stringify({version:2,enabled:true,future:{keep:9}}),JSON.stringify({version:1,enabled:true,unknown:7}),JSON.stringify({version:2,enabled:true,extra:'x'.repeat(2048)}),JSON.stringify({version:1,enabled:false,extra:'x'.repeat(2048)})];
 for(const raw of rawCases){
  const r=rig(raw);assert.equal(r.audio.snapshot().readOnly,true,raw.slice(0,70));r.audio.handleClick(click('toggle'));r.audio.handleClick(click('preview'));r.audio.handleClick(click('navigation'));
  assert.equal(r.raw,raw);assert.equal(r.writes.length,0);assert.equal(r.mock.contexts.length,0);assert.equal(r.audio.snapshot().enabled,false);
  assert.match(uiAudioPanel(r.audio.snapshot()),/data-ui-audio="toggle"[^>]* disabled/);
 }
 assert.equal(decodeUiAudioPreference(null).readOnly,false);assert.equal(decodeUiAudioPreference(encode(false)).readOnly,false);
});

test('stale enabled UI rechecks a future policy before writing and unreadable storage stays silent',()=>{
 const r=rig(),future=JSON.stringify({version:2,enabled:false,keep:['new']});r.raw=future;r.audio.handleClick(click('toggle'));
 assert.equal(r.raw,future);assert.equal(r.writes.length,0);assert.equal(r.audio.snapshot().readOnly,true);assert.equal(r.mock.contexts.length,0);
 let writes=0;const blocked=rig(null,{read:()=>{throw Error('Storage denied');},write:()=>{writes++;}});blocked.audio.handleClick(click('toggle'));
 assert.equal(writes,0);assert.equal(blocked.mock.contexts.length,0);assert.equal(blocked.audio.snapshot().readOnly,true);
});

test('quota/no-op writes cannot enable audio; a failed mute remains locally muted across read-back sync',()=>{
 for(const write of [()=>{},()=>{throw Error('quota');}]){
  const r=rig(null,{write});r.audio.handleClick(click('toggle'));assert.equal(r.audio.snapshot().enabled,false);assert.equal(r.audio.snapshot().phase,'storage-error');assert.equal(r.mock.contexts.length,0);
  r.audio.handleClick(click('navigation'));assert.equal(r.mock.contexts.length,0);
 }
 let raw=encode(true),blocked=true;const mock=audioMock(),audio=createUiAudio({read:()=>raw,write:value=>{if(!blocked)raw=value;},createContext:mock.createContext});
 audio.handleClick(click('navigation'));audio.handleClick(click('toggle'));assert.equal(raw,encode(true));assert.equal(audio.snapshot().enabled,false);assert.equal(mock.contexts[0].closeCalls,1);
 audio.syncPreference();audio.handleClick(click('navigation'));assert.equal(audio.snapshot().enabled,false);assert.equal(mock.contexts.length,1);
 blocked=false;audio.handleClick(click('toggle'));assert.equal(audio.snapshot().enabled,true);assert.equal(mock.contexts.length,2);
});

test('remote preference updates can mute but never create or resume a context',()=>{
 const r=rig();r.raw=encode(true);r.audio.syncPreference();assert.equal(r.audio.snapshot().enabled,true);assert.equal(r.mock.contexts.length,0);
 r.audio.handleClick(click('navigation'));const context=r.mock.contexts[0];r.raw=encode(false);r.audio.syncPreference();assert.equal(context.closeCalls,1);assert.equal(r.audio.snapshot().enabled,false);
 r.raw=encode(true);r.audio.syncPreference();assert.equal(r.mock.contexts.length,1);assert.equal(r.audio.snapshot().phase,'gesture');
 r.audio.handleClick(click('signout'));assert.equal(r.mock.contexts.length,1);assert.equal(r.audio.snapshot().activeVoices,0);
});

test('account preference writes use the existing scope and preserve foreign/user/character data',()=>{
 const previous=globalThis.localStorage,data=new Map(),writes=[];globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{writes.push([key,value]);data.set(key,value);}};
 try{
  assert(bindAccount({site:'tu-tien-phi-thang',scope:'b'.repeat(64),legacy:false}));
  const key=accountPref(UI_AUDIO_PREF_KEY),foreign='ttpt.tu-tien-phi-thang-'+'c'.repeat(64)+'.'+UI_AUDIO_PREF_KEY,characterKey=accountPref('map-pins-v1:qa-other');
  data.set(foreign,encode(true));data.set(characterKey,'{"version":1,"ids":["village"]}');data.set(accountPref('uir3'),'{"version":1,"fontScale":120}');const baseline=new Map(data),mock=audioMock();
  const audio=createUiAudio({read:()=>localStorage.getItem(key),write:value=>setPref(UI_AUDIO_PREF_KEY,value),createContext:mock.createContext});audio.handleClick(click('toggle'));audio.handleClick(click('toggle'));
  assert.deepEqual(writes.map(row=>row[0]),[key,key]);assert.equal(data.get(key),encode(false));for(const [name,value] of baseline)assert.equal(data.get(name),value);
  assert(!key.includes('qa-other'));audio.dispose();
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});

test('actual settings rendering is pure and preserves every pre-existing settings byte for five reader-valid contexts',()=>{
 const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/ui-audio-settings-baseline.json',import.meta.url),'utf8'));
 for(const kind of UI_AUDIO_CASES){
  const {c,ctx}=uiAudioFixture(kind),before=structuredClone(c),r=rig(),state=r.audio.snapshot();ctx.uiAudio=state;freeze(c);freeze(state);
  const html=content('settings',c,ctx),expected=baseline.cases.find(row=>row.case===kind);
  const effectSelector='<label for="breakthrough-effect">Hiệu ứng đột phá<select id="breakthrough-effect" data-breakthrough-effect><option value="system" selected>Theo chất lượng hiển thị</option><option value="quality">Đầy đủ</option><option value="balanced">Rút gọn</option><option value="off">Tắt</option></select></label>';
  assert.equal(html.split(effectSelector).length,2);
  assert.equal(hash(c?asR22(c):c),expected.stateSHA256,kind);assert.equal(hash(stripReadySwitch(stripAudio(html.replace(effectSelector,'')))),expected.htmlSHA256,kind);assert.equal((html.match(/data-ui-audio-panel/g)||[]).length,1);
  assert.equal((html.match(/data-ready-action-pref/g)||[]).length,1);
  assert.match(html,/data-ui-audio="toggle" aria-pressed="false"/);assert.match(html,/data-ui-audio="preview" disabled/);assert.deepEqual(c,before);if(c)assert.deepEqual(readSave(c),before);
  assert.equal(r.writes.length,0);assert.equal(r.mock.contexts.length,0);
 }
 const escaped=uiAudioPanel({enabled:true,message:'<img src=x onerror=x>',phase:'" onclick="x'});assert(!escaped.includes('<img'));assert(!escaped.includes('state="" onclick'));assert.doesNotThrow(()=>uiAudioPanel(null));
});

test('UI earcons and settings renders leave full battle/offline state, RNG and receipts equal to canonical advancement',()=>{
 const {c,ctx}=uiAudioFixture('battle'),control=structuredClone(c),r=rig(encode(true)),before=structuredClone(c);
 for(let i=0;i<12;i++){r.audio.handleClick(click(i%2?'navigation':'control'));content('settings',c,{...ctx,uiAudio:r.audio.snapshot()});}
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 advance(c,UI_AUDIO_TIME+5000,true);advance(control,UI_AUDIO_TIME+5000,true);assert.deepEqual(c,control);assert.deepEqual(readSave(c),control);
 r.audio.stop();r.audio.dispose();assert.deepEqual(c,control);assert.equal(r.writes.length,0);
});

test('actual app callback patches only the audio panel and retains focused nodes and the unfinished difficulty form',()=>{
 const initial={enabled:false,readOnly:false,phase:'muted',message:'Đang tắt.'},view=mountActualAudioApp(initial),toggle=view.panel.querySelector('[data-ui-audio="toggle"]'),preview=view.panel.querySelector('[data-ui-audio="preview"]');
 const form=view.form,input=view.input,children=[...view.main.childNodes];
 const enabled={enabled:true,readOnly:false,phase:'starting',message:'Đang mở âm thanh.'};view.document.activeElement=toggle;view.emit(enabled);
 assert.equal(view.sandbox.ctx.uiAudio,enabled);assert.equal(view.panel.querySelector('[data-ui-audio="toggle"]'),toggle);assert.equal(view.document.activeElement,toggle);
 assert.equal(toggle.getAttribute('aria-pressed'),'true');assert.equal(toggle.textContent,'Tắt âm thanh');assert.equal(preview.hasAttribute('disabled'),false);assert.equal(view.panel.querySelector('[data-ui-audio-state]').getAttribute('data-ui-audio-state'),'starting');
 view.document.activeElement=input;view.emit({...enabled,phase:'ready',message:'Đã bật âm báo.'});
 assert.equal(view.document.activeElement,input);assert.equal(view.form,form);assert.equal(input.value,'734.50');assert.equal(input.selectionStart,2);assert.equal(input.selectionEnd,5);assert.deepEqual(view.main.childNodes,children);
 assert.deepEqual(view.document.queries,['[data-ui-audio-panel]','[data-ui-audio-panel]']);assert.equal(view.document.created,2);
 const before=view.panel.textContent;view.sandbox.page='combat';view.emit(initial);assert.equal(view.panel.textContent,before);assert.equal(view.document.created,2);assert.equal(view.sandbox.ctx.uiAudio,initial);
 view.sandbox.page='settings';view.panel.remove();assert.doesNotThrow(()=>view.emit(enabled));assert.equal(view.document.created,2);assert.equal(view.form.childNodes[0],input);
});
