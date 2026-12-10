import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,previewImport,importCopy,selectCopy,NewerSave} from '../dist/game/storage.js';
import {ensureOptimization,dayAt,validOptimization} from '../dist/game/optimization/state.js';
import {encounterOffers,stableHash} from '../dist/game/optimization/deterministic.js';
import {chooseDailyEncounter,dailyEncounterView,syncDailyEncounters} from '../dist/game/optimization/events.js';
import {ENCOUNTER_KINDS,DAY_MS} from '../dist/game/optimization/catalog.js';

const T=1733000000000;
function legacy(){
 const c=createCharacter({name:'Legacy encounter QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'legacy-encounter-synthetic',difficulty:'normal'},T);
 c.id='legacy-encounter-original-slot';c.gameVersion='0.4.5-alpha.1';c.stones='100';
 ensureOptimization(c);
 // Recorded output of the d9 seed/UUID/day algorithm for this synthetic identity.
 const day=dayAt(T);
 c.optimization.encounters={day,offers:['merchant','phenomenon','beast'].map((kind,index)=>({id:day+':'+index,index,kind,claimed:index<2,choice:index===0?'accept':index===1?'decline':null}))};
 return c;
}
const snapshot=c=>({stones:c.stones,qi:c.qi,inventory:structuredClone(c.inventory),mind:c.dao.mind,rng:c.rng});

test('OPT encounter compatibility: old seed fixture reproduces d9 output and differs from the fixed algorithm',()=>{
 const c=legacy(),e=c.optimization.encounters,kinds=Object.keys(ENCOUNTER_KINDS),seed=stableHash(c.seed+'/'+c.id+'/daily/'+e.day);
 assert.deepEqual(e.offers.map(x=>x.kind),Array.from({length:3},(_,i)=>kinds[(seed%kinds.length+(seed&1?1:5)*i)%kinds.length]));
 assert.notDeepEqual(e.offers.map(x=>x.kind),encounterOffers(c,e.day).map(x=>x.kind));
});

test('OPT encounter compatibility: read migrates only provenance, preserving exact offers, claims, balances and original bytes',()=>{
 const c=legacy();c.extra={keep:['unchanged']};c.optimization.encounters.offers[2].extra={keep:true};
 const bytes=JSON.stringify(c),before=snapshot(c),read=readSave(c);
 assert.equal(JSON.stringify(c),bytes);assert.deepEqual(snapshot(read),before);
 assert.deepEqual(read.optimization.encounters.legacySeed,{day:dayAt(T),sourceId:c.id});
 const withoutBinding=structuredClone(read);delete withoutBinding.optimization.encounters.legacySeed;
 assert.deepEqual(withoutBinding,c);assert(validOptimization(read));
 assert.deepEqual(readSave(read),read);
 assert.equal(previewImport(bytes).migrated,true);
 assert.equal(previewImport(read).migrated,false);
});

test('OPT encounter compatibility: valid legacy primary remains primary instead of falling back to an older backup',()=>{
 const current=legacy(),backup=structuredClone(current);backup.optimization.encounters={day:-1,offers:[]};backup.stones='7';
 const row={id:current.id,current,backup},bytes=JSON.stringify(row),result=selectCopy(row);
 assert.equal(result.recovered,false);assert.equal(result.c.stones,'100');assert.deepEqual(result.c.optimization.encounters.offers,current.optimization.encounters.offers);
 assert.equal(JSON.stringify(row),bytes);
});

test('OPT encounter compatibility: importing a new UUID retains legacy offers and once-only decisions across repeated imports',()=>{
 const c=legacy(),before=snapshot(c),one=importCopy(c),two=importCopy(one);
 assert.notEqual(one.id,c.id);assert.notEqual(two.id,one.id);
 for(const copy of [one,two]){
  assert.deepEqual(copy.optimization.encounters.offers,c.optimization.encounters.offers);
  assert.equal(copy.optimization.encounters.legacySeed.sourceId,c.id);
  assert.deepEqual(snapshot(copy),before);assert(validOptimization(copy));assert.deepEqual(readSave(copy),copy);
  const saved=structuredClone(copy);
  assert.equal(chooseDailyEncounter(copy,c.optimization.encounters.offers[0].id,'accept',T).duplicate,true);
  assert.equal(chooseDailyEncounter(copy,c.optimization.encounters.offers[1].id,'accept',T).choice,'decline');
  assert.deepEqual(copy,saved);
 }
 const id=c.optimization.encounters.offers[2].id,previous=one.inventory.spiritEssence||0;
 assert.equal(chooseDailyEncounter(one,id,'accept',T).duplicate,false);
 assert.equal(one.inventory.spiritEssence,previous+1);
 const after=readSave(JSON.parse(JSON.stringify(one)));
 assert.equal(chooseDailyEncounter(after,id,'accept',T).duplicate,true);assert.deepEqual(after,one);
});

test('OPT encounter compatibility: next day uses the fixed seed without rewriting the saved day or backfilling rewards',()=>{
 const c=readSave(legacy()),before=structuredClone(c),day=c.optimization.encounters.day;
 const next=structuredClone(c);delete next.optimization.encounters.legacySeed;
 assert.deepEqual(dailyEncounterView(c,T+DAY_MS).offers.map(x=>x.kind),encounterOffers(next,day+1).map(x=>x.kind));
 assert.deepEqual(c,before,'view remains pure');
 const resources=snapshot(c);syncDailyEncounters(c,T+DAY_MS);
 assert.deepEqual(c.optimization.encounters.offers,encounterOffers(next,day+1));assert.deepEqual(snapshot(c),resources);
 const saved=structuredClone(c);syncDailyEncounters(c,T);assert.deepEqual(c,saved);
 assert.throws(()=>chooseDailyEncounter(c,day+':2','accept',T+DAY_MS));assert.deepEqual(c,saved);
 assert.deepEqual(readSave(c),c);
 const copy=importCopy(c);assert.deepEqual(copy.optimization.encounters,c.optimization.encounters);assert(validOptimization(copy));
});

test('OPT encounter compatibility: nonmatching, mixed and malformed unbound sets are rejected without a migration grant',()=>{
 const changes=[
  c=>{c.optimization.encounters.offers[0].kind='herb'},
  c=>{c.optimization.encounters.offers[2].id='another-day:2'},
  c=>{c.optimization.encounters.offers[1].choice=null},
  c=>{c.optimization.encounters.offers[2].claimed=true},
  c=>{c.optimization.encounters.offers.reverse()},
  c=>{c.id='unbound-imported-slot'},
 ];
 for(const change of changes){const c=legacy();change(c);const bytes=JSON.stringify(c);assert.throws(()=>readSave(c));assert.equal(JSON.stringify(c),bytes)}
});

test('OPT encounter compatibility: forged legacy day, source identity, shape or offer cannot bypass deterministic validation',()=>{
 const changes=[
  c=>{c.optimization.encounters.legacySeed.day--},
  c=>{c.optimization.encounters.legacySeed.day++},
  c=>{c.optimization.encounters.legacySeed.day=-1},
  c=>{c.optimization.encounters.legacySeed.sourceId='forged-source-id'},
  c=>{c.optimization.encounters.legacySeed.sourceId=''},
  c=>{c.optimization.encounters.legacySeed.sourceId=42},
  c=>{delete c.optimization.encounters.legacySeed.sourceId},
  c=>{c.optimization.encounters.legacySeed.any=true},
  c=>{c.optimization.encounters.legacySeed=null},
  c=>{c.optimization.encounters.offers[2].kind='cultivation'},
 ];
 for(const change of changes){const c=readSave(legacy());change(c);const bytes=JSON.stringify(c);assert.equal(validOptimization(c),false);assert.throws(()=>readSave(c));assert.equal(JSON.stringify(c),bytes)}
});

test('OPT encounter compatibility: a fixed-seed save keeps its exact shape and future extensions still block fallback',()=>{
 const c=legacy();c.optimization.encounters.offers=encounterOffers(c,c.optimization.encounters.day);
 const before=structuredClone(c);assert.deepEqual(readSave(c),before);assert.equal(previewImport(c).migrated,false);
 const copy=importCopy(c);assert.deepEqual(copy.optimization,c.optimization);assert(validOptimization(copy));
 const future=legacy();future.optimization.version=2;const row={id:future.id,current:future,backup:c},bytes=JSON.stringify(row);
 assert.throws(()=>selectCopy(row),NewerSave);assert.equal(JSON.stringify(row),bytes);
});
