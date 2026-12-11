import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter,advance,advanceInfo,breakthrough,stats,cultivationCriticalInfo,masterCultivationRate} from '../dist/game/engine.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
import {perform} from '../dist/game/dao-play.js';
import {startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {readSave} from '../dist/game/storage.js';

// The expected results below come from the immutable running Beta a69dd2d,
// independently executed before the Site transfer. This file never calculates
// expected critical rolls, rates, gate costs or breakthrough outcomes.
const fixture=JSON.parse(readFileSync(new URL('./fixtures/sites-beta-cultivation-a69dd2d.json',import.meta.url)));
assert.equal(fixture.sourceSha,'a69dd2daa50a2fb6d41175583e40cd285f788cd6');
assert.equal(fixture.syntheticOnly,true);
assert.equal(fixture.rows.length,38);
const normalized=x=>JSON.parse(JSON.stringify(x??null,(_k,v)=>typeof v==='bigint'?String(v):v));
function info(c,min=1){
 const a=advanceInfo(c,min);
 return normalized({chance:a.chance,novice:a.novice,materials:a.materials,minor:a.minor,next:a.next,cost:a.cost,need:a.need,final:a.final,prepared:a.prepared,ready:a.ready,trialReady:a.trialReady,id:a.id??null,grade:a.grade,usable:a.usable,required:a.required,loss:a.loss,components:Object.fromEntries(['base','build','pill','difficulty','penalty','pity'].map(k=>[k,a.components[k]])),blockers:a.blockers.map(x=>({id:x.id,met:x.met,current:x.current,target:x.target})),preparationSessions:a.guidance.preparationSessions,pity:a.guidance.pity,autoPermitted:autoPermitted(c,a)});
}
function core(c){
 return normalized({qi:c.qi,carry:c.carry,rng:c.rng,worldMs:c.worldMs,lastAt:c.lastAt,stage:c.stage,realmLevel:c.realmLevel,hp:c.hp,mp:c.journey.mp,healCarry:c.healCarry,mpCarry:c.journey.mpCarry,stones:c.stones,training:c.training,autoBreak:c.autoBreak,failures:c.failures,autoRetryAt:c.autoRetryAt??null,inventory:c.inventory,quality:c.quality,rate:stats(c).rate,critical:cultivationCriticalInfo(c),foundation:c.dao.foundation,resolve:c.dao.resolve,mind:c.dao.mind,demons:c.dao.demons,perfectStage:c.dao.perfectStage??null,ascension:c.dao.ascension??null,study:c.dao.study});
}
function make(row){
 const c=createCharacter(row.options,row.startAt);
 const {farmActive,...state}=structuredClone(row.initial);
 Object.assign(c,state);c.journey.farm.active=farmActive;
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 return c;
}
function apply(c,a){
 if(a.kind==='advance')return advance(c,c.lastAt+a.ms,!!a.offline);
 if(a.kind==='breakthrough')return breakthrough(c,c.lastAt,a.minGrade??1);
 if(a.kind==='calm')return perform(c,'calm','','',c.lastAt);
 if(a.kind==='mode')return perform(c,'mode',a.id,'',c.lastAt);
 if(a.kind==='ascent'){
  startAscent(c);let result;
  for(const [,choice] of ASCENSION_TRIALS[a.realm].steps)result=ascentChoice(c,choice);
  return result;
 }
 throw Error('Unknown oracle action');
}
// V8 versions produce two adjacent observed representations for this one
// raw rate. The Beta fixture and every other state field stay immutable.
const portableRawRates=new Set([14.885212305594763,14.885212305594756]);
function assertExactStepState(rowName,stepIndex,kind,actual,expected){
 const label=kind+' exact state';
 if(rowName!=='minor-level-17'||stepIndex!==0||kind!=='breakthrough'){
  assert.deepEqual(actual,expected,label);
  return;
 }
 assert.equal(expected.rate,14.885212305594763,'frozen Beta raw rate');
 assert(portableRawRates.has(actual.rate),'unexpected raw rate for pinned snapshot');
 const {rate:actualRate,...actualRest}=actual,{rate:expectedRate,...expectedRest}=expected;
 assert.deepEqual(actualRest,expectedRest,label);
}
for(const row of fixture.rows)test('Beta a69dd2d exact cultivation: '+row.name,()=>{
 const c=make(row);
 assert.deepEqual(core(c),row.before.state,'same initial cultivation state and rate');
 assert.deepEqual(info(c,row.minGrade),row.before.info,'same initial gate contract');
 for(const [stepIndex,step] of row.steps.entries()){
  const before=structuredClone(c);let result=null,rejected=false;
  try{result=apply(c,step.action);}catch{rejected=true;}
  assert.equal(rejected,step.rejected,step.action.kind+' rejection');
  if(rejected)assert.deepEqual(c,before,'a rejected gate cannot consume resources or RNG');
  assert.deepEqual(normalized(result),step.result,step.action.kind+' result/report');
  assertExactStepState(row.name,stepIndex,step.action.kind,core(c),step.state);
  if(row.name==='minor-level-17'&&stepIndex===0){
   assert.equal(masterCultivationRate(c,false),14885n,'exact foreground milli-rate');
   assert.equal(masterCultivationRate(c,true),11908n,'exact offline milli-rate');
  }
  assert.deepEqual(info(c,row.minGrade),step.info,step.action.kind+' next gate contract');
 }
});

const portabilityState=fixture.rows.find(row=>row.name==='minor-level-17').steps[0].state;
test('Beta Node portability accepts only the known raw-rate representations',()=>{
 for(const rate of portableRawRates){
  assertExactStepState('minor-level-17',0,'breakthrough',{...portabilityState,rate},portabilityState);
 }
 assert.throws(()=>assertExactStepState('minor-level-17',0,'breakthrough',
  {...portabilityState,rate:14.885212305594762},portabilityState),/unexpected raw rate/);
});
test('Beta Node portability rejects changed save or cultivation state',()=>{
 const actual={...portabilityState,rate:14.885212305594756,carry:portabilityState.carry+1};
 assert.throws(()=>assertExactStepState('minor-level-17',0,'breakthrough',actual,portabilityState),/exact state/);
});
test('Beta Node portability cannot relax another row, step, or action',()=>{
 const actual={...portabilityState,rate:14.885212305594756};
 for(const [name,index,kind] of [['minor-level-18',0,'breakthrough'],['minor-level-17',1,'breakthrough'],['minor-level-17',0,'advance']]){
  assert.throws(()=>assertExactStepState(name,index,kind,actual,portabilityState),/exact state/);
 }
});
for(const row of fixture.rows.filter(x=>x.name.startsWith('boundary-')))test('Beta wall-second boundary slicing and reload: '+row.name,()=>{
 const c=make(row),start=c.lastAt;
 // The fixture starts 300.5 seconds before the signed/unsigned 32-bit
 // wall-second boundary. Settle immediately before, at and after it, including
 // reloads inside both partial seconds. The oracle remains the frozen Beta
 // bulk output, not a second calculation using the transferred Site formula.
 for(const elapsed of [137,500,999,1000,299999,300499,300500,300501,300999,301000,600000,600999]){
  advance(c,start+elapsed,row.steps[0].action.offline);
  if(elapsed===300499||elapsed===300501)Object.assign(c,readSave(c));
 }
 assert.deepEqual(core(c),row.steps.at(-1).state,'slices/reloads retain exact Qi, carry, RNG and clocks');
 assert.deepEqual(info(c,row.minGrade),row.steps.at(-1).info,'slices/reloads retain the same next gate');
});

for(const row of fixture.rows.filter(x=>x.name.startsWith('automatic-')))test('Beta automatic gate partitions and reload: '+row.name,()=>{
 const c=make(row),start=c.lastAt;
 for(let elapsed=100;elapsed<=20000;elapsed+=100){
  advance(c,start+elapsed,true);
  if(elapsed===10300){const restored=readSave(c);Object.assign(c,restored);}
 }
 assert.deepEqual(core(c),row.steps.at(-1).state,'100ms slices match the independent Beta bulk result');
 const settled=structuredClone(c);assert.equal(advance(c,c.lastAt,true),null);
 assert.deepEqual(c,settled,'same time does not issue a second reward');
});

test('Beta novice missing materials blocks manual and automatic gates without touching the slot',()=>{
 const row=fixture.rows.find(x=>x.name==='novice-6'),c=make(row);
 c.inventory={herb:0,essence:0,mat01:0};c.qi='999999999';c.stones='999999999';
 const before=structuredClone(c),a=advanceInfo(c);
 assert.equal(a.novice,true);assert.equal(a.ready,false);assert.equal(autoPermitted(c,a),false);
 assert(a.blockers.every(x=>['herb','mat01'].includes(x.id)));
 assert.throws(()=>breakthrough(c,c.lastAt));assert.deepEqual(c,before);
});

test('Beta natural foundation route is free and keeps inherited stronger foundation',()=>{
 const row=fixture.rows.find(x=>x.name==='minor-level-11');
 const c=make(row);c.training=false;c.dao.resolve=0;c.dao.mind=0;c.dao.foundation=1;
 const inventory=structuredClone(c.inventory),stones=c.stones,roots=structuredClone(c.dao.roots),root=c.root;
 for(let i=0;i<4;i++){perform(c,'calm');advance(c,c.lastAt+30000);}
 assert.equal(c.dao.foundation,2);assert.equal(c.dao.resolve,8);assert.equal(c.dao.mind,8);
 assert.equal(c.stones,stones);assert.deepEqual(c.inventory,inventory);assert.equal(c.root,root);assert.deepEqual(c.dao.roots,roots);
 c.dao.foundation=5;perform(c,'calm');advance(c,c.lastAt+30000);assert.equal(c.dao.foundation,5);
 assert.equal(readSave(c).dao.foundation,5);
});
