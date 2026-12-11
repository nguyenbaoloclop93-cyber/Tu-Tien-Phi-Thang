import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter,advance,advanceInfo,breakthrough,stats,cultivationCriticalInfo} from '../dist/game/engine.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
import {perform} from '../dist/game/dao-play.js';
import {startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {readSave} from '../dist/game/storage.js';
import {RULES} from '../dist/game/data.js';

// The expected results below come from the immutable running Beta a69dd2d,
// independently executed before the Site transfer. This file never calculates
// expected critical rolls, rates, gate costs or breakthrough outcomes.
const fixture=JSON.parse(readFileSync(new URL('./fixtures/sites-beta-cultivation-a69dd2d.json',import.meta.url)));
assert.equal(fixture.sourceSha,'a69dd2daa50a2fb6d41175583e40cd285f788cd6');
assert.equal(fixture.syntheticOnly,true);
assert.equal(fixture.rows.length,38);
const normalized=x=>JSON.parse(JSON.stringify(x??null,(_k,v)=>typeof v==='bigint'?String(v):v));
// Fractional exponentiation in referenceRate can differ in its last bits
// between V8's custom pow and std::pow (4 ULP in the frozen level-17 row).
// This allowance applies only to the derived floating-point rate. The entire
// persisted state and both integer settlement rates must still match exactly.
const rateBits=new DataView(new ArrayBuffer(8));
function positiveBits(value){rateBits.setFloat64(0,value);return rateBits.getBigUint64(0);}
function assertCultivationState(actual,expected,message){
 const {rate:actualRate,...actualState}=actual,{rate:expectedRate,...expectedState}=expected;
 assert.deepEqual(actualState,expectedState,message);
 assert(Number.isFinite(actualRate)&&actualRate>0&&Number.isFinite(expectedRate)&&expectedRate>0,message+' finite positive rate');
 const distance=positiveBits(actualRate)-positiveBits(expectedRate);
 assert(distance>=-4n&&distance<=4n,message+' derived rate within 4 ULP');
 for(const efficiency of [1,RULES.offlineEfficiency])assert.equal(
  Math.round(actualRate*efficiency*1000),Math.round(expectedRate*efficiency*1000),
  message+' exact integer cultivation rate at efficiency '+efficiency);
}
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
for(const row of fixture.rows)test('Beta a69dd2d cultivation parity: '+row.name,()=>{
 const c=make(row);
 assertCultivationState(core(c),row.before.state,'same initial cultivation state and rate');
 assert.deepEqual(info(c,row.minGrade),row.before.info,'same initial gate contract');
 for(const step of row.steps){
  const before=structuredClone(c);let result=null,rejected=false;
  try{result=apply(c,step.action);}catch{rejected=true;}
  assert.equal(rejected,step.rejected,step.action.kind+' rejection');
  if(rejected)assert.deepEqual(c,before,'a rejected gate cannot consume resources or RNG');
  assert.deepEqual(normalized(result),step.result,step.action.kind+' result/report');
  assertCultivationState(core(c),step.state,step.action.kind+' exact state');
  assert.deepEqual(info(c,row.minGrade),step.info,step.action.kind+' next gate contract');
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
 assertCultivationState(core(c),row.steps.at(-1).state,'slices/reloads retain exact Qi, carry, RNG and clocks');
 assert.deepEqual(info(c,row.minGrade),row.steps.at(-1).info,'slices/reloads retain the same next gate');
});

for(const row of fixture.rows.filter(x=>x.name.startsWith('automatic-')))test('Beta automatic gate partitions and reload: '+row.name,()=>{
 const c=make(row),start=c.lastAt;
 for(let elapsed=100;elapsed<=20000;elapsed+=100){
  advance(c,start+elapsed,true);
  if(elapsed===10300){const restored=readSave(c);Object.assign(c,restored);}
 }
 assertCultivationState(core(c),row.steps.at(-1).state,'100ms slices match the independent Beta bulk result');
 const settled=structuredClone(c);assert.equal(advance(c,c.lastAt,true),null);
 assert.deepEqual(c,settled,'same time does not issue a second reward');
});

test('Beta rate comparison rejects changed ledgers, larger drift and settlement-boundary changes',()=>{
 const expected=fixture.rows.find(x=>x.name==='minor-level-17').steps[0].state;
 assertCultivationState({...expected,rate:14.885212305594756},expected,'observed V8 pow variant');
 assert.throws(()=>assertCultivationState({...expected,carry:expected.carry+1},expected,'changed carry'));
 rateBits.setBigUint64(0,positiveBits(expected.rate)+5n);
 const fiveUlps=rateBits.getFloat64(0);
 assert.throws(()=>assertCultivationState({...expected,rate:fiveUlps},expected,'five ULP drift'));
 rateBits.setBigUint64(0,positiveBits(1.0005)-1n);
 const belowBoundary=rateBits.getFloat64(0);
 assert.throws(()=>assertCultivationState({rate:belowBoundary},{rate:1.0005},'integer boundary'));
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
