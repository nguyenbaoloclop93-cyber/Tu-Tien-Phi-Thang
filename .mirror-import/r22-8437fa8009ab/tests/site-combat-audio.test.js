import test from 'node:test';
import assert from 'node:assert/strict';
import {bindAccount,accountPref} from '../dist/scope.js';
import {advance} from '../dist/game/engine.js';
import {readSave,importCopy,setPref} from '../dist/game/storage.js';
import {COMBAT_CUES,validCombatEvents} from '../dist/game/combat-events.js';
import {createUiAudio,UI_AUDIO_PREF_KEY,UI_AUDIO_MAX_VOICES,UI_AUDIO_MASTER_GAIN,uiAudioPanel} from '../dist/ui/ui-audio.js';
import {COMBAT_AUDIO_PREF_KEY,COMBAT_AUDIO_TOKENS,COMBAT_AUDIO_PREVIEW,combatAudioCue} from '../dist/ui/combat-audio-tokens.js';
import {createCombatAudioObserver,COMBAT_AUDIO_LIVE_SPAN_MS} from '../dist/ui/combat-audio.js';
import {combatEventCharacter,combatEventBattle,learnCombatEventSkill,COMBAT_EVENT_TIME as T} from './helpers/combat-event-fixture.js';
import {audioMock,click,deferred,flush} from './helpers/ui-audio-mock.js';
import {mountActualAudioApp} from './helpers/ui-audio-panel-dom.js';

const encode=enabled=>JSON.stringify({version:1,enabled});
const combatClick=(command='toggle',options={})=>{const e=click(command,options);delete e.target.dataset.uiAudio;e.target.dataset.combatAudio=command;return e;};
function rig({ui=null,combat=null,...options}={}){
 const mock=audioMock(options),writes=[];let uiRaw=ui,combatRaw=combat,visible=true,allowed=true;
 const audio=createUiAudio({read:()=>uiRaw,write:value=>{writes.push(['ui',value]);uiRaw=value;},readCombat:()=>combatRaw,writeCombat:value=>{writes.push(['combat',value]);combatRaw=value;},createContext:mock.createContext,isVisible:()=>visible,isAllowed:()=>allowed,...options});
 return {audio,mock,writes,get ui(){return uiRaw;},get combat(){return combatRaw;},set combat(value){combatRaw=value;},set visible(value){visible=value;},set allowed(value){allowed=value;}};
}
function fixture({count=1,durable=true,seed='audio'}={}){
 const c=combatEventCharacter(seed);learnCombatEventSkill(c,'v31.skill.character.01');combatEventBattle(c,{count,durable});c.audioFutureField={keep:[8,3,'presentation']};return readSave(c);
}
function observer(c,{ready=()=>true,play=()=>true,...options}={}){
 const emitted=[],audio=createCombatAudioObserver({ready,play:cue=>{emitted.push(cue);return play(cue);},...options});audio.reset(c);
 const observe=(value,extra={})=>audio.observe(value,{checkpoint:audio.checkpoint(),live:true,elapsedMs:1000,...extra});return {audio,observe,emitted};
}
const endAll=mock=>{for(const c of mock.contexts)for(const voice of c.oscillators)voice.end();};

test('combat initialization, rendering and untrusted clicks do not arm or create sound',()=>{
 for(const combat of [null,encode(false),encode(true)]){
  const r=rig({combat}),before=r.audio.snapshot();uiAudioPanel(before);
  for(const event of [combatClick('toggle',{isTrusted:false}),combatClick('preview',{isTrusted:false}),click('navigation',{isTrusted:false})])r.audio.handleClick(event);
  assert.equal(r.audio.playCombat('strike'),false);assert.deepEqual(r.audio.snapshot(),before);assert.equal(r.mock.contexts.length,0);assert.equal(r.writes.length,0);
 }
 const r=rig();assert.equal(r.audio.handleClick(combatClick()),true);assert.equal(r.ui,null);assert.equal(r.combat,encode(true));assert.equal(r.audio.snapshot().enabled,false);assert.equal(r.audio.combatReady(),true);assert.equal(r.mock.contexts[0].oscillators.length,1);
 assert.deepEqual(r.writes,[['combat',encode(true)]]);
});

test('UI and combat share exactly four concurrent voices with immediate drop and no backlog',()=>{
 const r=rig({ui:encode(true),combat:encode(true)}),first=click('navigation');r.audio.handleClick(first);r.audio.handleClick(first);
 assert.equal(r.mock.contexts.length,1);assert.equal(r.audio.snapshot().activeVoices,1);
 assert(r.audio.playCombat('strike'));assert(r.audio.playCombat('skill'));r.audio.handleClick(click('control'));
 assert.equal(r.audio.snapshot().activeVoices,UI_AUDIO_MAX_VOICES);assert.equal(r.audio.playCombat('critical'),false);assert.equal(r.audio.playCombat('toString'),false);assert.equal(r.mock.contexts[0].oscillators.length,4);
 r.mock.contexts[0].oscillators[0].end();assert.equal(r.audio.snapshot().activeVoices,3);assert.equal(r.mock.contexts[0].oscillators.length,4);
 assert(r.audio.playCombat('item'));assert.equal(r.mock.contexts[0].oscillators.length,5);assert.equal(r.audio.snapshot().activeVoices,4);r.audio.dispose();
});

test('each mute retires its own voices and preserves the other channel, while both muted closes the shared context',()=>{
 for(const muted of ['ui','combat']){
  const r=rig({ui:encode(true),combat:encode(true)});r.audio.handleClick(click('navigation'));r.audio.playCombat('strike');const context=r.mock.contexts[0];
  r.audio.handleClick(muted==='ui'?click('toggle'):combatClick());
  assert.equal(r.audio.snapshot().activeVoices,1);assert.equal(context.closeCalls,0);assert.equal(context.oscillators[muted==='ui'?0:1].disconnects,1);assert.equal(context.oscillators[muted==='ui'?1:0].disconnects,0);
  assert.equal(r.audio.snapshot().enabled,muted!=='ui');assert.equal(r.audio.snapshot().combat.enabled,muted!=='combat');
  r.audio.handleClick(muted==='ui'?combatClick():click('toggle'));assert.equal(context.closeCalls,1);assert.equal(r.audio.snapshot().activeVoices,0);
 }
});

test('combat future/corrupt/oversized policies are preserved independently of working UI audio',()=>{
 for(const raw of ['{','[]',JSON.stringify({version:2,enabled:true,keep:'future'}),JSON.stringify({version:2,enabled:true,keep:'x'.repeat(2048)}),JSON.stringify({version:1,enabled:true,extra:1})]){
  const r=rig({ui:encode(true),combat:raw});r.audio.handleClick(click('navigation'));assert.equal(r.mock.contexts.length,1);
  assert.equal(r.audio.snapshot().combat.readOnly,true);assert.equal(r.audio.combatReady(),false);r.audio.handleClick(combatClick());r.audio.handleClick(combatClick('preview'));
  assert.equal(r.combat,raw);assert.equal(r.writes.length,0);assert.equal(r.audio.playCombat('strike'),false);assert.equal(r.audio.snapshot().enabled,true);
  assert.match(uiAudioPanel(r.audio.snapshot()),/data-combat-audio="toggle"[^>]* disabled/);r.audio.dispose();
 }
 const r=rig();r.combat=JSON.stringify({version:2,enabled:false,keep:['newer']});r.audio.handleClick(combatClick());assert.equal(r.writes.length,0);assert.equal(r.mock.contexts.length,0);
});

test('combat quota/no-op write and failed mute never enable or re-enable the channel through read-back',()=>{
 for(const writeCombat of [()=>{},()=>{throw Error('quota');}]){
  const r=rig({ui:encode(true),writeCombat});r.audio.handleClick(click('control'));r.audio.handleClick(combatClick());
  assert.equal(r.audio.snapshot().combat.enabled,false);assert.equal(r.audio.snapshot().combat.phase,'storage-error');assert.equal(r.mock.contexts[0].closeCalls,0);assert.equal(r.audio.playCombat('strike'),false);
 }
 const r=rig({combat:encode(true),writeCombat:()=>{throw Error('quota');}});r.audio.handleClick(click('navigation'));r.audio.playCombat('strike');r.audio.handleClick(combatClick());
 assert.equal(r.combat,encode(true));assert.equal(r.audio.snapshot().combat.enabled,false);assert.equal(r.mock.contexts[0].closeCalls,1);r.audio.syncPreference();r.audio.handleClick(click('navigation'));assert.equal(r.audio.combatReady(),false);assert.equal(r.mock.contexts.length,1);
});

test('pending resume, cross-tab enable and lifecycle stops cannot schedule historical combat voices',async()=>{
 const gate=deferred(),r=rig({combat:encode(true),state:'suspended',resumeGate:gate});r.audio.handleClick(click('navigation'));const context=r.mock.contexts[0];
 assert.equal(context.resumeCalls,1);assert.equal(r.audio.playCombat('skill'),false);assert.equal(context.oscillators.length,0);
 context.state='running';gate.resolve();await flush();assert.equal(r.audio.combatReady(),true);assert.equal(context.oscillators.length,0);
 assert(r.audio.playCombat('strike'));r.visible=false;r.audio.stop();assert.equal(context.closeCalls,1);assert.equal(r.audio.snapshot().activeVoices,0);
 r.visible=true;r.audio.syncPreference();assert.equal(r.mock.contexts.length,1);assert.equal(r.audio.playCombat('strike'),false);
 r.audio.handleClick(click('navigation',{isTrusted:false}));assert.equal(r.mock.contexts.length,1);r.audio.dispose();
 const remote=rig({ui:encode(true)});remote.audio.handleClick(click('control'));remote.combat=encode(true);remote.audio.syncPreference();assert.equal(remote.audio.snapshot().combat.enabled,true);assert.equal(remote.audio.combatReady(),false);assert.equal(remote.mock.contexts.length,1);
 remote.audio.handleClick(click('navigation'));assert.equal(remote.mock.contexts.length,2);assert.equal(remote.audio.combatReady(),true);remote.audio.dispose();
});

test('combat cue tokens are original bounded deterministic hints with no damage/death/target mapping',()=>{
 assert.deepEqual(Object.keys(COMBAT_AUDIO_TOKENS).sort(),[...COMBAT_CUES].sort());assert(Object.isFrozen(COMBAT_AUDIO_TOKENS));
 const r=rig({combat:encode(true)});r.audio.handleClick(click('navigation'));const context=r.mock.contexts[0];
 for(const [cue,token] of Object.entries(COMBAT_AUDIO_TOKENS)){
  assert(Object.isFrozen(token));assert(['sine','triangle'].includes(token.wave));assert(token.from>=150&&token.from<=800&&token.to>=150&&token.to<=800);assert(token.duration>0&&token.duration<=.1&&token.attack>0&&token.attack<token.duration);
  assert(r.audio.playCombat(cue));const osc=context.oscillators.at(-1);assert.equal(osc.type,token.wave);assert.deepEqual(osc.frequency.calls,[['set',token.from,10],['ramp',token.to,10+token.duration]]);assert.deepEqual(osc.starts,[10]);assert.deepEqual(osc.stops,[10+token.duration]);osc.end();
 }
 assert(Object.isFrozen(COMBAT_AUDIO_PREVIEW));assert.equal(context.gains[0].gain.value,UI_AUDIO_MASTER_GAIN);assert(UI_AUDIO_MASTER_GAIN*UI_AUDIO_MAX_VOICES<.2);
 assert.equal(combatAudioCue({cues:[]}),null);assert.equal(combatAudioCue({cues:['strike','skill','critical']}),'critical');assert.equal(combatAudioCue({cues:['hit','death','damage','target']}),null);
 r.audio.dispose();
});

test('combat preference uses the existing account scope and never writes character/UI/foreign settings',()=>{
 const previous=globalThis.localStorage,data=new Map(),writes=[];globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{writes.push([key,value]);data.set(key,value);}};
 try{
  bindAccount({site:'tu-tien-phi-thang',scope:'d'.repeat(64),legacy:false});const key=accountPref(COMBAT_AUDIO_PREF_KEY),other='ttpt.tu-tien-phi-thang-'+'e'.repeat(64)+'.'+COMBAT_AUDIO_PREF_KEY;
  data.set(other,encode(true));data.set(accountPref(UI_AUDIO_PREF_KEY),encode(false));data.set(accountPref('map-pins-v1:qa-character'),'{"version":1,"ids":["village"]}');const before=new Map(data),mock=audioMock();
  const audio=createUiAudio({readCombat:()=>localStorage.getItem(key),writeCombat:value=>setPref(COMBAT_AUDIO_PREF_KEY,value),createContext:mock.createContext});audio.handleClick(combatClick());audio.handleClick(combatClick());
  assert.deepEqual(writes.map(row=>row[0]),[key,key]);for(const [name,value] of before)assert.equal(data.get(name),value);assert.equal(data.get(key),encode(false));audio.dispose();
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});

test('actual app panel patch retains both combat controls, focus and a draft outside the audio panel',()=>{
 const initial={enabled:false,readOnly:false,phase:'muted',message:'Đang tắt.',combat:{enabled:false,readOnly:false,phase:'muted',message:'Đang tắt.',epoch:0}},h=mountActualAudioApp(initial);
 const toggle=h.panel.querySelector('[data-combat-audio="toggle"]'),preview=h.panel.querySelector('[data-combat-audio="preview"]'),uiToggle=h.panel.querySelector('[data-ui-audio="toggle"]'),children=[...h.main.childNodes];h.document.activeElement=toggle;
 const starting={...initial,combat:{...initial.combat,enabled:true,phase:'starting',epoch:1}};h.emit(starting);
 assert.equal(h.panel.querySelector('[data-combat-audio="toggle"]'),toggle);assert.equal(h.document.activeElement,toggle);assert.equal(toggle.getAttribute('aria-pressed'),'true');assert.equal(preview.hasAttribute('disabled'),false);assert.equal(h.panel.querySelector('[data-ui-audio="toggle"]'),uiToggle);
 h.document.activeElement=h.input;h.emit({...starting,combat:{...starting.combat,phase:'ready',epoch:2}});
 assert.equal(h.document.activeElement,h.input);assert.equal(h.input.value,'734.50');assert.equal(h.input.selectionStart,2);assert.equal(h.input.selectionEnd,5);assert.deepEqual(h.main.childNodes,children);assert.equal(h.panel.querySelector('[data-combat-audio-state]').getAttribute('data-combat-audio-state'),'ready');
});

test('real typed committed roots emit once per root, empty roots are silent, repeated observation is pure',()=>{
 const c=fixture(),o=observer(c);advance(c,T+1000);const before=structuredClone(c),roots=c.battle.combatEvents.roots;
 assert(roots.some(row=>row.cues.length>1));assert(roots.some(row=>!row.cues.length));const expected=roots.map(combatAudioCue).filter(Boolean);
 const result=o.observe(c);assert.deepEqual(o.emitted,expected);assert.equal(result.emitted,expected.length);assert.equal(o.observe(c).emitted,0);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 o.audio.dispose();assert.deepEqual(c,before);
});

test('a live twenty-actor commit uses the same four-voice cap and drops surplus roots without queueing',()=>{
 const c=fixture({count:20}),r=rig({combat:encode(true)});r.audio.handleClick(click('navigation'));const o=observer(c,{play:cue=>r.audio.playCombat(cue),ready:()=>r.audio.combatReady()});
 advance(c,T+1000);o.observe(c);endAll(r.mock);advance(c,T+2000);const before=structuredClone(c),result=o.observe(c);
 assert(result.observed>4);assert.equal(result.emitted,4);assert.equal(r.audio.snapshot().activeVoices,4);const total=r.mock.contexts[0].oscillators.length;endAll(r.mock);assert.equal(o.observe(c).emitted,0);assert.equal(r.mock.contexts[0].oscillators.length,total);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);r.audio.dispose();
});

test('route/checkpoint changes, muted/unarmed observation and bulk settlements baseline without later replay',()=>{
 for(const reason of ['route','inactive','unarmed','bulk']){
  const c=fixture({seed:'suppression-'+reason});let ready=true;const o=observer(c,{ready:()=>ready}),stamp=o.audio.checkpoint();advance(c,T+1000);
  if(reason==='route')o.audio.reset(c);if(reason==='unarmed')ready=false;
  const result=o.observe(c,{checkpoint:stamp,live:reason!=='inactive',elapsedMs:reason==='bulk'?COMBAT_AUDIO_LIVE_SPAN_MS+1:1000});assert.equal(result.emitted,0,reason);
  ready=true;assert.equal(o.observe(c).emitted,0,reason);advance(c,T+1500);assert(o.observe(c,{elapsedMs:500}).emitted>0,reason);assert.deepEqual(readSave(c),c);
 }
});

test('bounded history gaps, stale revisions and future/invalid journals remain silent',()=>{
 const c=fixture({count:20}),o=observer(c);advance(c,T+1000);o.observe(c);const older=structuredClone(c);advance(c,T+5000);
 const bulk=o.observe(c,{elapsedMs:4000});assert.equal(bulk.emitted,0);assert.equal(bulk.reason,'bulk');const count=o.emitted.length;
 assert.equal(o.observe(older).reason,'stale');assert.equal(o.observe(c).emitted,0);assert.equal(o.emitted.length,count);advance(c,T+5500);assert(o.observe(c,{elapsedMs:500}).emitted>0);
 const synthetic=fixture({seed:'gap'}),g=observer(synthetic);synthetic.battle.elapsed=1000;synthetic.battle.actionCount=100;synthetic.battle.combatEvents={version:1,battleId:synthetic.battle.receipt,serial:100,sourcePills:0,roots:Array.from({length:64},(_,i)=>{const n=i+37;return {id:JSON.stringify([synthetic.id,synthetic.battle.receipt,'action',n]),characterId:synthetic.id,serial:n,kind:'action',ordinal:n,actor:'character',at:1000,cues:['strike'],casts:[]};})};
 assert(validCombatEvents(synthetic.battle.combatEvents,synthetic.battle),'Synthetic metadata fixture exercises a valid journal gap, not a claimed gameplay save');assert.equal(g.observe(synthetic).reason,'gap');assert.equal(g.emitted.length,0);
 for(const corrupt of [journal=>journal.version=2,journal=>journal.roots[0].id+='forged']){const invalid=structuredClone(c);corrupt(invalid.battle.combatEvents);assert.equal(o.observe(invalid).emitted,0);assert.throws(()=>readSave(invalid));}
});

test('root identity remains deduplicated even if a later structurally valid journal reuses an evicted ID',()=>{
 const c=fixture({seed:'repeated-root'}),o=observer(c);const b=c.battle;
 function rows(serial,entries){b.elapsed=1000;b.actionCount=100;b.pills=1;b.combatEvents={version:1,battleId:b.receipt,serial,sourcePills:1,roots:entries.map(([n,kind,ordinal])=>({id:JSON.stringify([c.id,b.receipt,kind,ordinal]),characterId:c.id,serial:n,kind,ordinal,actor:'character',at:1000,cues:[kind==='item'?'item':'strike'],casts:[]}))};assert(validCombatEvents(b.combatEvents,b));}
 rows(1,[[1,'item',1]]);assert.equal(o.observe(c).emitted,1);
 for(let n=2;n<=66;n++){const entries=Array.from({length:Math.min(n,64)},(_,i)=>{const serial=n-Math.min(n,64)+i+1;return serial===1?[1,'item',1]:[serial,'action',serial-1];});rows(n,entries);o.observe(c,{elapsedMs:0});}
 const count=o.emitted.length;rows(67,[...Array.from({length:63},(_,i)=>[i+4,'action',i+3]),[67,'item',1]]);assert.equal(o.observe(c,{elapsedMs:0}).emitted,0);assert.equal(o.emitted.length,count);
});

test('import keeps old root IDs silent and accepts only new current-owner roots after an explicit reset',()=>{
 const c=fixture({seed:'import-audio'});advance(c,T+700);const original=structuredClone(c),copy=importCopy(JSON.stringify(c));assert.notEqual(copy.id,c.id);assert.deepEqual(copy.battle.combatEvents,c.battle.combatEvents);
 const o=observer(c);o.audio.reset(copy);assert.equal(o.observe(copy).emitted,0);advance(copy,T+1000);const current=copy.battle.combatEvents.roots.filter(row=>row.characterId===copy.id&&row.cues.length);
 assert(current.length>0);assert.equal(o.observe(copy,{elapsedMs:300}).emitted,current.length);assert.deepEqual(c,original);assert.deepEqual(readSave(copy),copy);
});

test('a real finishing root can sound once without inferring a death cue, while an empty retreat root stays silent',()=>{
 const c=fixture({durable:false,seed:'victory-audio'}),o=observer(c);advance(c,T+700);
 assert(c.battle&&c.battle.damageDealt===0,'This fixed seed exercises an admitted missed attempt');assert(o.observe(c,{elapsedMs:700}).emitted>0);
 let finishing;for(let ms=1200;c.battle&&ms<=5000;ms+=500){advance(c,T+ms);finishing=o.observe(c,{elapsedMs:500});}
 assert.equal(c.battle,null);assert.equal(c.journey.lastFight.result,'win');assert(finishing.emitted>0);assert.equal(o.observe(c).emitted,0);assert(!o.emitted.includes('death'));
 const retreat=fixture({seed:'retreat-audio'});retreat.battle.strategy.retreat=100;const r=observer(retreat);advance(retreat,T+700);assert.equal(retreat.journey.lastFight.result,'retreat');assert.equal(r.observe(retreat,{elapsedMs:700}).emitted,0);
});

test('sound enabled/disabled, failed playback and rendering leave full online/offline state and RNG identical',()=>{
 for(const count of [1,20]){
  const audible=fixture({count,seed:'parity-'+count}),silent=structuredClone(audible),r=rig({combat:encode(true)});r.audio.handleClick(click('navigation'));const o=observer(audible,{play:cue=>r.audio.playCombat(cue),ready:()=>r.audio.combatReady()});
  for(let ms=500;ms<=6000;ms+=500){advance(audible,T+ms);advance(silent,T+ms);const before=structuredClone(audible);o.observe(audible,{elapsedMs:500});uiAudioPanel(r.audio.snapshot());assert.deepEqual(audible,before);assert.deepEqual(readSave(audible),silent);endAll(r.mock);}
  advance(audible,T+90000,true);advance(silent,T+90000,true);assert.equal(o.observe(audible,{elapsedMs:84000,live:false}).emitted,0);assert.deepEqual(audible,silent);r.audio.dispose();assert.deepEqual(audible,silent);
 }
 const c=fixture({seed:'failed-audio'}),o=observer(c,{play:()=>{throw Error('Synthetic presentation failure');}});advance(c,T+1000);const before=structuredClone(c);assert.doesNotThrow(()=>o.observe(c));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});
