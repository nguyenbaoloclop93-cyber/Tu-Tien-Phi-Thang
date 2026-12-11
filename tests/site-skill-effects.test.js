import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCharacter} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {startBattle,battleSlice,nextBattleEvent} from '../dist/game/combat.js';
import {readSave} from '../dist/game/storage.js';
import {performSkill} from '../dist/game/site-master/skill-state.js';
import {MASTER_SKILLS} from '../dist/game/site-master/skill-catalog.js';
import {createSkillEffects,skillFxBudget,SKILL_FX_TOKENS,SKILL_FX_LIMIT} from '../dist/ui/skill-effects.js';

const T=Date.UTC(2026,11,11,6),skill='v31.skill.character.01';
function fixture(id='qa-skill-fx'){
 const c=createCharacter({name:'Kiểm chứng hiệu ứng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'skill-fx-real-casts'},T);
 c.id=id;c.training=false;c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='100000000';
 c.inventory.scrollPage=10000;c.inventory.essence=10000;c.dao.insight=10000;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 performSkill(c,'character',skill,'learn','',T);performSkill(c,'character',skill,'equip','',T);startBattle(c,'wolf',T);
 // Valid synthetic long-lived enemy, as in the existing skill-runtime fixtures.
 c.battle.e.s.hp=c.battle.e.hp=1000000;c.battle.e.s.atk=1;c.extensionForFuture={keep:['fx',8,3]};
 return readSave(c);
}
function step(c,until){
 while(c.battle&&c.battle.elapsed<until){const b=c.battle,ms=Math.min(until-b.elapsed,Math.max(1,nextBattleEvent(b)-b.elapsed));battleSlice(c,ms,T+b.elapsed);}
 return readSave(c);
}
function harness(character=fixture()){
 const listeners=new Map(),mediaListeners=new Map(),timers=new Map();let serial=0;
 const node=tag=>({tagName:tag,children:[],parent:null,className:'',attributes:{},style:{setProperty(k,v){this[k]=v;}},
  get isConnected(){return this===doc.body||!!this.parent?.isConnected;},
  setAttribute(k,v){this.attributes[k]=v;},append(child){child.parent=this;this.children.push(child);},
  remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}});
 const media={matches:false,addEventListener:(k,f)=>mediaListeners.set(k,f),removeEventListener:(k)=>mediaListeners.delete(k)};
 const rect={left:14,top:80,width:290,height:400};
 const doc={hidden:false,documentElement:{dataset:{}},body:null,querySelector:()=>({getBoundingClientRect:()=>rect}),createElement:node,
  defaultView:{matchMedia:()=>media},addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)};
 doc.body=node('body');
 const state={c:character,route:'combat',settings:{performance:'quality',motion:false,paused:false}};
 const fx=createSkillEffects({get:()=>state.c,page:()=>state.route,context:()=>state.settings,doc,
  setTimer:fn=>{const id=++serial;timers.set(id,fn);return id;},clearTimer:id=>timers.delete(id)});
 const particles=()=>doc.body.children.flatMap(x=>x.children);
 const drain=()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn();}};
 return {fx,state,doc,media,listeners,mediaListeners,timers,particles,drain};
}
const hash=c=>createHash('sha256').update(JSON.stringify(c)).digest('hex');

test('all 600 existing skill IDs have a bounded presentation token; graphics budgets are explicit',()=>{
 assert.deepEqual(Object.keys(SKILL_FX_TOKENS).sort(),MASTER_SKILLS.map(x=>x.id).sort());
 assert(Object.values(SKILL_FX_TOKENS).every(x=>['summon','domain','heal','shield','fire','poison','control','strike','aura'].includes(x)));
 assert.equal(skillFxBudget({performance:'quality'}),32);assert.equal(skillFxBudget({performance:'balanced'}),16);
 for(const config of [{performance:'economy'},{motion:true},{reducedMotion:true},{enabled:false},{adaptiveMode:'economy'}])assert.equal(skillFxBudget(config),0);
 assert.equal(skillFxBudget({performance:'quality',adaptiveMode:'balanced'}),16);
});

test('actual committed skill casts produce decorative nodes once, preserve save/RNG and do not replay stale snapshots',()=>{
 const h=harness(),initial=structuredClone(h.state.c);assert.equal(h.fx.sync().emitted,0);
 h.state.c=step(h.state.c,700);assert.equal(h.state.c.battle.masterRuntime.casts[skill],1);
 const committed=structuredClone(h.state.c),before=hash(committed),event=h.fx.sync();assert.equal(event.emitted,1);assert.equal(h.particles().length,8);
 assert.equal(hash(h.state.c),before);assert.deepEqual(readSave(h.state.c),committed);
 assert(h.doc.body.children.every(x=>x.attributes['aria-hidden']==='true'&&Object.hasOwn(x.attributes,'inert')));
 h.drain();assert.equal(h.particles().length,0);assert.equal(h.fx.sync().emitted,0);
 h.state.c=initial;assert.equal(h.fx.sync().emitted,0);h.state.c=committed;assert.equal(h.fx.sync().emitted,0);
 h.fx.dispose();assert.equal(h.listeners.size,0);assert.equal(h.mediaListeners.size,0);
});

test('real engine remains byte-identical for quality, balanced and disabled FX through every event and save reload',()=>{
 const original=fixture(),runs=['quality','balanced','economy'].map(mode=>{const h=harness(structuredClone(original));h.state.settings.performance=mode;h.fx.sync();return h;});
 const peaks=[0,0,0];
 for(let until=700;until<=20000;until+=500){
  for(const [i,h] of runs.entries()){h.state.c=step(h.state.c,until);const result=h.fx.sync();peaks[i]=Math.max(peaks[i],result.visible);assert(h.particles().length<=(i===0?32:i===1?16:0));}
  assert.deepEqual(runs[0].state.c,runs[1].state.c);assert.deepEqual(runs[0].state.c,runs[2].state.c);
 }
 assert.equal(peaks[0],32);assert.equal(peaks[1],16);assert.equal(peaks[2],0);
 assert(peaks[0]<=SKILL_FX_LIMIT);for(const h of runs)h.fx.dispose();
});

test('route/character/battle changes clear particles and baseline current casts without an offscreen queue',()=>{
 const h=harness();h.fx.sync();h.state.c=step(h.state.c,700);h.fx.sync();assert(h.particles().length);
 h.state.route='codex';assert.equal(h.fx.sync().visible,0);h.state.c=step(h.state.c,9000);h.state.route='combat';assert.equal(h.fx.sync().emitted,0);
 h.state.c=step(fixture('qa-second-character'),700);assert.equal(h.fx.sync().emitted,0);assert.equal(h.particles().length,0);
 h.state.c=step(h.state.c,4000);h.fx.sync();
 h.state.c=step(fixture('qa-second-character'),700);h.state.c.battle.receipt+='-restored';assert.equal(h.fx.sync().emitted,0);assert.equal(h.particles().length,0);
 h.fx.dispose();
});

test('reduced motion, hidden document, pause, economy and offline reset consume no delayed animation',()=>{
 for(const switchMode of ['motion','media','hidden','paused','economy','adaptive','offline']){
  const h=harness();h.fx.sync();h.state.c=step(h.state.c,700);h.fx.sync();assert(h.particles().length,switchMode);
  if(switchMode==='motion')h.state.settings.motion=true;
  if(switchMode==='media'){h.media.matches=true;h.mediaListeners.get('change')();}
  if(switchMode==='hidden'){h.doc.hidden=true;h.listeners.get('visibilitychange')();}
  if(switchMode==='paused')h.state.settings.paused=true;
  if(switchMode==='economy')h.state.settings.performance='economy';
  if(switchMode==='adaptive')h.doc.documentElement.dataset.uiEffects='economy';
  if(switchMode==='offline')h.fx.reset();
  if(switchMode!=='offline')assert.equal(h.fx.sync().visible,0);
  assert.equal(h.particles().length,0);assert.equal(h.timers.size,0);
  h.state.c=step(h.state.c,9000);
  h.state.settings={performance:'quality',motion:false,paused:false};h.media.matches=false;h.doc.hidden=false;h.doc.documentElement.dataset={};
  assert.equal(h.fx.sync().emitted,0,switchMode);assert.equal(h.particles().length,0);h.fx.dispose();
 }
});

test('budget reduction immediately removes excess DOM and cleanup callbacks cannot recreate stale-character FX',()=>{
 const h=harness();h.fx.sync();for(let until=700;until<20000;until+=500){h.state.c=step(h.state.c,until);h.fx.sync();}
 assert(h.particles().length<=32);const callbacks=[...h.timers.values()];h.state.settings.performance='balanced';assert(h.fx.sync().visible<=16);
 h.fx.reset();h.state.c=fixture('another');h.fx.sync();for(const callback of callbacks)callback();assert.equal(h.particles().length,0);h.fx.dispose();
});

test('unavailable DOM or invalid counters fail closed; completed battles and missing receipts cannot fabricate events',()=>{
 const h=harness();h.fx.sync();h.state.c=step(h.state.c,700);const saved=structuredClone(h.state.c);
 h.doc.querySelector=()=>null;assert.equal(h.fx.sync().emitted,0);assert.deepEqual(h.state.c,saved);
 h.doc.querySelector=()=>{throw Error('Detached view');};assert.doesNotThrow(()=>h.fx.sync());assert.deepEqual(h.state.c,saved);
 h.doc.querySelector=()=>({getBoundingClientRect:()=>({left:0,top:0,width:200,height:100})});
 for(const battle of [null,{...saved.battle,receipt:''},{...saved.battle,masterRuntime:{casts:{missing:999,[skill]:NaN}}}]){h.state.c={...saved,battle};assert.equal(h.fx.sync().emitted,0);assert.equal(h.particles().length,0);}
 h.fx.dispose();
});
