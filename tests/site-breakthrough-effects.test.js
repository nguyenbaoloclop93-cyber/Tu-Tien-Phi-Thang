import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCharacter,advanceInfo,breakthrough,prepareBreakthrough,attemptBreakthrough,stabilizeBreakthrough,stats} from '../dist/game/engine.js';
import {breakthroughReceiptState} from '../dist/game/breakthrough-receipts.js';
import {readSave,importCopy} from '../dist/game/storage.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {give} from '../dist/game/trades/state.js';
import {cultivation} from '../dist/ui/cultivate-view.js';
import {breakthroughForecast,breakthroughSteps} from '../dist/ui/breakthrough-steps.js';
import {createBreakthroughEffects,BREAKTHROUGH_FX_LIMIT} from '../dist/ui/breakthrough-effects.js';

const T=Date.UTC(2026,11,11,9);
function fixture(id='qa-breakthrough-fx',level=11){
 const c=createCharacter({name:'Hiệu ứng đột phá',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'receipt-effects'},T);
 c.id=id;c.training=false;c.stage=level?stageForLevel(1,level):0;c.realmLevel=level;c.qi='9'.repeat(30);c.stones='100000000';c.inventory.herb=100;c.inventory.mat01=100;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.extensionForFuture={keep:['fx',8,3,6]};return readSave(c);
}
function commit(c,grade=1){const p=prepareBreakthrough(c,{expectedRevision:breakthroughReceiptState(c).revision,minGrade:grade},T),request={transactionId:p.id,expectedRevision:p.revision};return {receipt:attemptBreakthrough(c,request,T),request};}
const hash=c=>createHash('sha256').update(JSON.stringify(c)).digest('hex');
test('confirmation forecasts the committed stat changes without modifying, spending, or rolling RNG',()=>{
 const c=fixture('forecast',0);
 const p=prepareBreakthrough(c,{expectedRevision:0,minGrade:1},T);
 const quote=advanceInfo(c),before=structuredClone(c),forecast=breakthroughForecast(c,quote);
 assert.equal(forecast.before.hp,stats(c,T).hp);
 assert.match(breakthroughSteps(c,quote),/Dự kiến khi đột phá thành công/);
 assert.match(breakthroughSteps(c,quote,{dismissed:true}),/data-act="breakReview"/);
 assert.doesNotMatch(breakthroughSteps(c,quote,{dismissed:true}),/data-act="breakAttempt:/);
 assert.deepEqual(c,before);
 const receipt=attemptBreakthrough(c,{transactionId:p.id,expectedRevision:p.revision},T);
 assert.equal(receipt.success,true);
 for(const field of ['hp','mana','atk','def','rate'])assert.equal(forecast.after[field],stats(c,T)[field],field);
});
function harness(character=fixture()){
 const listeners=new Map(),mediaListeners=new Map(),windowListeners=new Map(),timers=new Map();let serial=0;
 const node=tag=>({tagName:tag,children:[],parent:null,className:'',attributes:{},style:{},
  get isConnected(){return this===doc.body||!!this.parent?.isConnected;},setAttribute(k,v){this.attributes[k]=v;},
  append(child){child.parent=this;this.children.push(child);},remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null;}}});
 const media={matches:false,addEventListener:(k,f)=>mediaListeners.set(k,f),removeEventListener:k=>mediaListeners.delete(k)};
 const rect={left:12,top:180,width:296,height:180};
 const doc={hidden:false,documentElement:{dataset:{},clientWidth:320,clientHeight:700},body:null,querySelector:()=>({getBoundingClientRect:()=>rect}),createElement:node,
  defaultView:{matchMedia:()=>media,addEventListener:(k,f)=>windowListeners.set(k,f),removeEventListener:k=>windowListeners.delete(k)},
  addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)};doc.body=node('body');
 const state={c:character,route:'cultivate',settings:{performance:'quality',motion:false,paused:false}};
 const fx=createBreakthroughEffects({get:()=>state.c,page:()=>state.route,context:()=>state.settings,doc,
  setTimer:fn=>{const id=++serial;timers.set(id,fn);return id;},clearTimer:id=>timers.delete(id)});
 const glows=()=>doc.body.children.flatMap(x=>x.children),drain=()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn();}};
 return {fx,state,doc,media,rect,listeners,mediaListeners,windowListeners,timers,glows,drain};
}

test('one actual committed successful receipt produces one glow; replay/stale renders and acknowledgment never repeat it or change the save',()=>{
 const h=harness(),initial=structuredClone(h.state.c);assert.equal(h.fx.sync().emitted,0);
 const event=commit(h.state.c);h.state.c=readSave(h.state.c);const committed=structuredClone(h.state.c),before=hash(committed);
 assert.equal(h.fx.sync().emitted,1);assert.equal(h.glows().length,1);assert.equal(hash(h.state.c),before);assert.deepEqual(readSave(h.state.c),committed);
 assert(h.doc.body.children.every(x=>x.attributes['aria-hidden']==='true'&&Object.hasOwn(x.attributes,'inert')));
 for(let i=0;i<5;i++)assert.equal(h.fx.sync().emitted,0);h.drain();assert.equal(h.glows().length,0);
 h.state.c=initial;assert.equal(h.fx.sync().emitted,0);h.state.c=committed;assert.equal(h.fx.sync().emitted,0);
 assert(attemptBreakthrough(h.state.c,event.request,T).replayed);assert.equal(h.fx.sync().emitted,0);assert.equal(hash(h.state.c),before);
 stabilizeBreakthrough(h.state.c,{transactionId:event.receipt.id,expectedRevision:h.state.c.dao.breakthroughs.revision});const stabilized=hash(h.state.c);assert.equal(h.fx.sync().emitted,0);assert.equal(hash(h.state.c),stabilized);
 h.fx.dispose();assert.equal(h.listeners.size+h.mediaListeners.size+h.windowListeners.size,0);
});

test('initial load, import, foreign ownership and a real failed attempt cannot fabricate a success effect',()=>{
 const loaded=fixture();commit(loaded);const h=harness(loaded);assert.equal(h.fx.sync().emitted,0);
 h.state.c=importCopy(JSON.stringify(loaded));assert.notEqual(h.state.c.id,loaded.id);assert.equal(h.fx.sync().emitted,0);assert.equal(h.glows().length,0);h.fx.dispose();
 const foreign=harness(),other=fixture('another-owner');foreign.fx.sync();commit(other);other.id=foreign.state.c.id;foreign.state.c=other;assert.equal(foreign.fx.sync().emitted,0);foreign.fx.dispose();
 const c=fixture();c.stage=8;c.realmLevel=60;c.dao.ascension={completed:[2],active:null,finalComplete:false};give(c,advanceInfo(c,3).id,2,3);c.rng=1960;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const failed=harness(readSave(c));failed.fx.sync();assert.equal(commit(failed.state.c,3).receipt.success,false);const saved=hash(failed.state.c);assert.equal(failed.fx.sync().emitted,0);assert.equal(failed.glows().length,0);assert.equal(hash(failed.state.c),saved);failed.fx.dispose();
});

test('quality, balanced and disabled presentation preserve identical full character/RNG state after every real attempt and render static receipts',()=>{
 const original=fixture(),runs=['quality','balanced','economy'].map(mode=>{const h=harness(structuredClone(original));h.state.settings.performance=mode;h.fx.sync();return h;});
 for(let i=0;i<6;i++){
  for(const [index,h] of runs.entries()){
   commit(h.state.c);h.state.c=readSave(h.state.c);const before=hash(h.state.c),result=h.fx.sync();assert.equal(result.emitted,index===2?0:1);assert.equal(result.visible,index===2?0:1);assert(h.glows().length<=BREAKTHROUGH_FX_LIMIT);
   const html=cultivation(h.state.c);assert.match(html,/data-breakthrough-phase="stabilize"/);assert.match(html,/Đột phá thành công/);assert.equal(hash(h.state.c),before);
   if(index!==2)assert(h.glows()[0].className.includes(index===0?'quality':'balanced'));
  }
  assert.deepEqual(runs[0].state.c,runs[1].state.c);assert.deepEqual(runs[0].state.c,runs[2].state.c);
 }
 for(const h of runs)h.fx.dispose();
});

test('motion, OS preference, hidden, paused, economy, adaptive, route, offline reset and pagehide never queue an animation for later',()=>{
 for(const mode of ['motion','media','hidden','paused','economy','adaptive','route','offline','pagehide']){
  const h=harness();h.fx.sync();commit(h.state.c);h.fx.sync();assert.equal(h.glows().length,1,mode);
  if(mode==='motion')h.state.settings.motion=true;
  if(mode==='media'){h.media.matches=true;h.mediaListeners.get('change')();}
  if(mode==='hidden'){h.doc.hidden=true;h.listeners.get('visibilitychange')();}
  if(mode==='paused')h.state.settings.paused=true;
  if(mode==='economy')h.state.settings.performance='economy';
  if(mode==='adaptive')h.doc.documentElement.dataset.uiEffects='economy';
  if(mode==='route')h.state.route='combat';
  if(mode==='offline')h.fx.reset();
  if(mode==='pagehide')h.windowListeners.get('pagehide')();
  if(!['offline','pagehide'].includes(mode))assert.equal(h.fx.sync().visible,0,mode);assert.equal(h.glows().length,0);assert.equal(h.timers.size,0);
  commit(h.state.c);h.state.settings={performance:'quality',motion:false,paused:false};h.media.matches=false;h.doc.hidden=false;h.state.route='cultivate';h.doc.documentElement.dataset={};
  assert.equal(h.fx.sync().emitted,0,mode);commit(h.state.c);assert.equal(h.fx.sync().emitted,1,mode);h.fx.dispose();
 }
});

test('same-timestamp automatic receipts decorate only the current inline result, remain bounded, and stale timers cannot clear a later character effect',()=>{
 const h=harness(fixture('auto-fx',0));h.fx.sync();for(let i=0;i<3;i++)breakthrough(h.state.c,T);
 assert.equal(h.state.c.dao.breakthroughs.serial,3);assert(h.state.c.dao.breakthroughs.receipts.every(x=>x.at===T));const before=hash(h.state.c);
 assert.equal(h.fx.sync().emitted,1);assert.equal(h.glows().length,1);assert.equal(hash(h.state.c),before);const old=[...h.timers.values()];
 commit(h.state.c);assert.equal(h.fx.sync().emitted,1);assert.equal(h.glows().length,1);for(const fn of old)fn();assert.equal(h.glows().length,1);
 const callbacks=[...h.timers.values()];h.state.c=fixture('new-character');assert.equal(h.fx.sync().emitted,0);commit(h.state.c);assert.equal(h.fx.sync().emitted,1);
 for(const fn of callbacks)fn();assert.equal(h.glows().length,1);h.fx.dispose();assert.equal(h.glows().length,0);
});

test('missing/offscreen DOM consumes the current receipt; DOM failure, malformed metadata and missing save fail closed without a write',()=>{
 const h=harness();h.fx.sync();const selector=h.doc.querySelector;commit(h.state.c);h.doc.querySelector=()=>null;const committed=hash(h.state.c);assert.equal(h.fx.sync().emitted,0);assert.equal(hash(h.state.c),committed);
 h.doc.querySelector=selector;assert.equal(h.fx.sync().emitted,0);commit(h.state.c);h.rect.top=900;assert.equal(h.fx.sync().emitted,0);h.rect.top=180;assert.equal(h.fx.sync().emitted,0);
 const create=h.doc.createElement;commit(h.state.c);h.doc.createElement=()=>{throw Error('Detached DOM');};const before=hash(h.state.c);assert.doesNotThrow(()=>h.fx.sync());assert.equal(hash(h.state.c),before);h.doc.createElement=create;assert.equal(h.fx.sync().emitted,0);
 const valid=structuredClone(h.state.c);h.state.c.dao.breakthroughs.version=2;const future=hash(h.state.c);assert.equal(h.fx.sync().emitted,0);assert.equal(hash(h.state.c),future);h.state.c=valid;assert.equal(h.fx.sync().emitted,0);
 h.state.c=null;assert.equal(h.fx.sync().visible,0);h.fx.dispose();
});

test('the glow clips to the visible receipt, has one cleanup timer and is independent of presentation snapshot revision',()=>{
 const h=harness();h.fx.sync();Object.assign(h.rect,{left:-12,top:-10,width:500,height:500});h.doc.documentElement.clientHeight=375;commit(h.state.c);assert.equal(h.fx.sync().emitted,1);
 const glow=h.glows()[0];assert.equal(glow.style.left,'0px');assert.equal(glow.style.top,'0px');assert.equal(glow.style.width,'320px');assert.equal(glow.style.height,'360px');assert.equal(h.timers.size,1);
 const c=h.state.c;stabilizeBreakthrough(c,{transactionId:c.dao.breakthroughs.receipts[0].id,expectedRevision:c.dao.breakthroughs.revision});assert.equal(h.fx.sync().visible,0);assert.equal(h.timers.size,0);
 h.fx.reset();assert.equal(h.fx.sync().emitted,0);h.fx.dispose();assert.deepEqual(readSave(c),c);
});
