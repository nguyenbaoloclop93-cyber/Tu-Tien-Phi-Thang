import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createCharacter} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {startBattle} from '../dist/game/combat.js';
import {readSave,WriterConflict} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {performSkill} from '../dist/game/site-master/skill-state.js';
import {createSkillEffects} from '../dist/ui/skill-effects.js';
import {createBreakthroughEffects} from '../dist/ui/breakthrough-effects.js';
import {createCombatAudioObserver} from '../dist/ui/combat-audio.js';

const T=Date.UTC(2026,11,11,6),skill='v31.skill.character.01';
function fixture(){
 const c=createCharacter({name:'Kiểm chứng nạp hiệu ứng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'skill-fx-real-casts'},T);
 c.id='qa-fx-slot';c.training=false;c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='100000000';
 c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 performSkill(c,'character',skill,'learn','',T);performSkill(c,'character',skill,'equip','',T);startBattle(c,'wolf',T);
 c.battle.e.s.hp=c.battle.e.hp=1000000;c.battle.e.s.atk=1;c.extensionForFuture={keep:['slot-fx',8,3]};
 return readSave(c);
}
function mount(){
 const source=fs.readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
 const selected=source.slice(source.indexOf('function remember(r) {'),source.indexOf('async function slotDialog()'));
 assert(selected.startsWith('function remember(r) {')&&selected.includes('async function selectSlot('));
 let stored=fixture(),revision=0,now=T,serial=0;const events=[],timers=new Map();
 const edit=async(id,fn)=>{
  assert.equal(id,stored.id);const draft=readSave(structuredClone(stored)),value=await fn(draft);
  stored=readSave(draft);revision++;return {c:structuredClone(stored),value,revision,recovered:false};
 };
 const node=()=>({children:[],parent:null,style:{setProperty(){}},setAttribute(){},get isConnected(){return this===doc.body||!!this.parent?.isConnected;},append(child){child.parent=this;this.children.push(child);},remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}});
 const doc={hidden:false,documentElement:{dataset:{}},createElement:node,querySelector:()=>({getBoundingClientRect:()=>({left:0,top:0,width:300,height:400})}),body:null};doc.body=node();
 const sandbox={character:structuredClone(stored),ctx:{performance:'quality',selected:new Set()},page:'combat',document:doc,modal:{open:false},sessionOpen:()=>true,combatAudio:createCombatAudioObserver(),issue:'',lastPassiveSave:0,report:null,WriterConflict,settleSlot,editSlot:edit,
  Date:{now:()=>now},assistanceUI:{onCharacterUpdate(){}},newDaoScreen:()=>({}),tradeScreen:()=>({}),notify(){},
  acquireWriter:async()=>({owner:'qa-only-surrogate'}),releaseWriter:async()=>{},writerStatus:async()=>({}),
  rawSlot:async()=>{throw Error('Unexpected read-only fallback');},selectCopy:()=>{throw Error('Unexpected read-only fallback');},
  setPref(){},showReport(){},app:{querySelector:()=>null},STAGES:[]};
 const fx=createSkillEffects({get:()=>sandbox.character,context:()=>sandbox.ctx,page:()=> 'combat',doc,setTimer:fn=>{const id=++serial;timers.set(id,fn);return id;},clearTimer:id=>timers.delete(id)});
 const breakthroughFx=createBreakthroughEffects({get:()=>sandbox.character,context:()=>sandbox.ctx,page:()=> 'combat',doc,setTimer:fn=>{const id=++serial;timers.set(id,fn);return id;},clearTimer:id=>timers.delete(id)});
 sandbox.skillEffects=fx;sandbox.breakthroughEffects=breakthroughFx;sandbox.render=()=>{breakthroughFx.sync();events.push(fx.sync());};vm.runInNewContext(selected,sandbox,{timeout:1000});
 return {sandbox,fx,breakthroughFx,events,edit,stored:()=>stored,revision:()=>revision,setNow:value=>{now=value;}};
}

test('actual selectSlot takeover baselines forced-offline casts even when character and battle receipt are unchanged',async()=>{
 const h=mount(),id=h.sandbox.character.id,receipt=h.sandbox.character.battle.receipt;
 assert.equal(h.fx.sync().emitted,0);h.setNow(T+1000);
 const manual={c:structuredClone(h.stored())};
 const expected=await settleSlot(async(_,fn)=>{const draft=readSave(structuredClone(manual.c)),value=await fn(draft);manual.c=readSave(draft);return {c:manual.c,value};},id,T+1000,true);
 await h.sandbox.selectSlot(id,{takeover:true});
 assert.equal(h.sandbox.character.battle.receipt,receipt);assert.equal(h.sandbox.character.battle.masterRuntime.casts[skill],1);
 assert.equal(h.events.at(-1).emitted,0,'Forced-offline selection must not emit historical casts');
 assert.equal(h.events.at(-1).visible,0);assert.deepEqual(h.stored(),expected.c);assert.deepEqual(h.sandbox.character,expected.c);
 // Baseline suppression must not disable a later live cast or change its state.
 h.setNow(T+10000);const before=h.sandbox.character.battle.masterRuntime.casts[skill];await h.sandbox.mutate(null,false);
 const saved=structuredClone(h.stored()),current=h.fx.sync();assert(h.sandbox.character.battle.masterRuntime.casts[skill]>before);assert(current.emitted>0);
 assert.deepEqual(h.stored(),saved);assert.deepEqual(readSave(h.sandbox.character),saved);h.fx.dispose();h.breakthroughFx.dispose();
});

test('same-slot reload at an equal timestamp clears old particles without creating a reward or a replayed effect',async()=>{
 const h=mount(),id=h.sandbox.character.id;h.fx.sync();h.setNow(T+1000);await h.sandbox.mutate(null,false);
 assert(h.fx.sync().visible>0);const before=structuredClone(h.stored());
 await h.sandbox.selectSlot(id);assert.equal(h.events.at(-1).visible,0);assert.equal(h.events.at(-1).emitted,0);
 assert.deepEqual(h.stored(),before);assert.deepEqual(readSave(h.sandbox.character),before);h.fx.dispose();h.breakthroughFx.dispose();
});
