// Executes selected real app functions and event registrations. The strict
// reader/settlement are real; this memory writer is not an IndexedDB claim.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readSave,selectCopy,importCopy,WriterConflict} from '../../dist/game/storage.js';
import {settleSlot} from '../../dist/game/settle.js';
import {createUiAudio,uiAudioPanel,UI_AUDIO_PREF_KEY} from '../../dist/ui/ui-audio.js';
import {createCombatAudioObserver} from '../../dist/ui/combat-audio.js';
import {COMBAT_AUDIO_PREF_KEY} from '../../dist/ui/combat-audio-tokens.js';
import {audioMock} from './ui-audio-mock.js';

export function mountCombatAudioApp(initial,{combatEnabled=true,uiEnabled=false,audioOptions={}}={}){
 const source=fs.readFileSync(new URL('../../dist/app.js',import.meta.url),'utf8'),observations=[],resets=[],records=new Map(),prefWrites=[],renders=[];
 const preferences=new Map([[UI_AUDIO_PREF_KEY,JSON.stringify({version:1,enabled:uiEnabled})],[COMBAT_AUDIO_PREF_KEY,JSON.stringify({version:1,enabled:combatEnabled})]]);
 const record=c=>({id:c.id,current:readSave(structuredClone(c)),backup:null,revision:0,keepUnknownEnvelope:{v:8}});records.set(initial.id,record(initial));
 let now=initial.lastAt,beforeCommit=null,recoveredNext=false,readonlyNext=false,storageListener;
 const events={document:new Map(),window:new Map()},mock=audioMock(audioOptions);
 const listen=(kind,type,fn)=>{const list=events[kind].get(type)||[];list.push(fn);events[kind].set(type,list);};
 const document={hidden:false,documentElement:{dataset:{gate:'open'}},querySelector:()=>null,addEventListener:(type,fn)=>listen('document',type,fn)};
 const window={addEventListener:(type,fn)=>listen('window',type,fn),scrollTo(){}};
 const getRecord=id=>{const value=records.get(id);if(!value)throw Error('Missing synthetic slot');return value;};
 const editSlot=async(id,change)=>{
  const old=getRecord(id),draft=readSave(structuredClone(old.current)),value=await change(draft);if(beforeCommit)await beforeCommit({draft,value,id});
  const clean=readSave(draft),next={...old,current:clean,backup:structuredClone(old.current),revision:old.revision+1};records.set(id,next);
  const recovered=recoveredNext;recoveredNext=false;return {c:structuredClone(clean),value,revision:next.revision,recovered};
 };
 const sandbox={ctx:{selected:new Set(),readonly:false,paused:false},character:structuredClone(initial),page:'combat',issue:'',lastPassiveSave:0,report:null,screen:'',importPreview:null,recoveryPreview:null,
  document,window,modal:{open:false},Date:{now:()=>now},performance:{now:()=>0},WriterConflict,settleSlot,editSlot,readSave,selectCopy,UI_AUDIO_PREF_KEY,COMBAT_AUDIO_PREF_KEY,uiAudioPanel,
  sessionOpen:()=>document.documentElement.dataset.gate==='open',accountPref:key=>'qa-account.'+key,localStorage:{getItem:key=>preferences.get(key.replace('qa-account.',''))??null},setPref:(key,value)=>{prefWrites.push([key,value]);preferences.set(key,value);},
  createUiAudio:options=>createUiAudio({...options,createContext:mock.createContext,isVisible:()=>!document.hidden}),
  createCombatAudioObserver:options=>{const real=createCombatAudioObserver(options);return {...real,reset:c=>{resets.push(c?.id??null);return real.reset(c);},observe:(c,meta)=>{const result=real.observe(c,meta);observations.push({result,meta,id:c.id,revision:getRecord(c.id).revision});return result;}};},
  skillEffects:{reset(){}},breakthroughEffects:{reset(){}},assistanceUI:{onCharacterUpdate(){}},newDaoScreen:()=>({}),tradeScreen:()=>({}),notify(){},close(){sandbox.modal.open=false;sandbox.screen='';},
  app:{querySelector:()=>null},STAGES:[],acquireWriter:async()=>{if(readonlyNext){readonlyNext=false;throw new WriterConflict('lost',{mine:false});}return {mine:true};},releaseWriter:async()=>{},writerStatus:async()=>({mine:true}),prepareWriterHandoff(){},
  rawSlot:async id=>structuredClone(getRecord(id)),inspectSlot:async id=>({id,revision:getRecord(id).revision,writer:{mine:true}}),
  recoverSlot:async(id)=>{const old=getRecord(id);assert(old.backup);const c=readSave(structuredClone(old.backup)),next={...old,current:c,backup:structuredClone(old.current),revision:old.revision+1};records.set(id,next);return {c:structuredClone(c),revision:next.revision,recovered:false};},
  importSlot:async raw=>{const c=importCopy(raw);records.set(c.id,record(c));return structuredClone(c);},
  render:()=>renders.push(sandbox.page),refresh(){},showReport(){},optimizationUI:{handle:async()=>false},phamGioiUI:{handle:async()=>false},packageUIs:[],
  navs:{overview:{},combat:{},settings:{}},location:{hash:'#combat'},history:{replaceState(_a,_b,hash){sandbox.location.hash=hash;}},route:()=>sandbox.location.hash.slice(1),
  enqueue:fn=>Promise.resolve().then(fn),onStorageEvent:fn=>{storageListener=fn;},patch(){throw Error('Separate actual panel tests cover settings patch');}
 };
 function section(start,end){const from=source.indexOf(start),to=source.indexOf(end,from);assert(from>=0&&to>from,'App handoff location must be inspected before fixture adaptation');return source.slice(from,to);}
 const parts=[
  section('const uiAudio=createUiAudio({','function paintBattleLine()'),
  section('function remember(r) {','async function slotDialog()'),
  section('function go(id) {','function show(html, name)'),
  section('async function doAct(command) {',"document.addEventListener('click',e=>{if(uiAudio.handleClick(e))"),
  section("document.addEventListener('click',e=>{if(uiAudio.handleClick(e))","document.addEventListener('click', e =>"),
  section('let checkpoint=null;',"window.addEventListener('beforeinstallprompt'"),
  section('onStorageEvent(event=>{',"window.addEventListener('resize'")
 ];
 const context=vm.createContext(sandbox);vm.runInContext(parts.join('\n'),context,{timeout:1000});const owners=vm.runInContext('({uiAudio,combatAudio})',context);owners.combatAudio.reset(sandbox.character);
 return {sandbox,owners,mock,observations,resets,preferences,prefWrites,renders,records,now:value=>{now=value;},beforeCommit:fn=>{beforeCommit=fn;},recoverNext:()=>{recoveredNext=true;},readOnlyNext:()=>{readonlyNext=true;},stored:(id=sandbox.character.id)=>structuredClone(getRecord(id)),
  emit:(kind,type,event={})=>{for(const fn of events[kind].get(type)||[])fn(event);},storage:event=>storageListener(event),async drain(){await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));},
  endVoices(){for(const c of mock.contexts)for(const osc of c.oscillators)osc.end();}
 };
}
