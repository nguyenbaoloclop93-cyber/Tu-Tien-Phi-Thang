import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {settleSlot} from '../dist/game/settle.js';
import {readSave} from '../dist/game/storage.js';
import {huntDefaults} from '../dist/game/hunt.js';
const T=1740000000000;
function setup(){const c=createCharacter({name:'QA',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'san',talent:'kiem',difficulty:'normal',seed:'settle-g5'},T);c.stage=13;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.visits.village=5;c.journey.farm.policy={...huntDefaults,mode:'normal'};c.journey.farm.max=10000;startFarm(c,T);return c;}
const durable=initial=>{let state=structuredClone(initial),writes=0;return {get state(){return state},get writes(){return writes},edit:async(id,fn)=>{const c=readSave(structuredClone(state)),v=fn(c);state=readSave(c);writes++;return {value:v}}}};
test('G5: eight-hour sliced credit equals one-pass simulation with one persistent log',async()=>{
 const a=setup();a.journey.farm.wait=8*3600000+1000;
 const ref=structuredClone(a),end=T+8*3600000,expected=advance(ref,end,true),db=durable(a);
 const r=await settleSlot(db.edit,a.id,end,true);
 assert(db.writes>=90);
 for(const k of ['elapsed','ms','wins','battles','pills','gain','stones','earned','spent','drops'])assert.equal(r.value.harvest[k],expected[k],k);
 for(const k of ['qi','stones','rng'])assert.equal(db.state[k],ref[k],k);
 assert.deepEqual(db.state.inventory,ref.inventory);
 assert.deepEqual(db.state.journey.farm,ref.journey.farm);
 assert.equal(db.state.logs.filter(x=>x.type==='offline').length,1);
 assert.equal(db.state.offlineRun,undefined);
 const before=structuredClone(db.state),again=await settleSlot(db.edit,a.id,end,true);
 assert.equal(again.value.harvest,null);assert.deepEqual(db.state,before);
});
test('G5: simulated crash resumes cumulative receipt after saved slices',async()=>{
 const a=setup(),ref=structuredClone(a),end=T+16*60000+3719,expected=advance(ref,end,true),db=durable(a);
 let n=0;
 await assert.rejects(()=>settleSlot(async(id,fn)=>{if(++n===3)throw Error('simulated crash');return db.edit(id,fn)},a.id,end,true));
 assert.equal(db.writes,2);assert(db.state.offlineRun?.report);
 assert.equal(db.state.logs.filter(x=>x.type==='offline').length,0);
 assert(readSave(JSON.parse(JSON.stringify(db.state))).offlineRun);
 const r=await settleSlot(db.edit,a.id,end,true);
 for(const k of ['elapsed','ms','wins','battles','pills','gain','stones','earned','spent','drops'])assert.equal(r.value.harvest[k],expected[k],k);
 assert.deepEqual(db.state.inventory,ref.inventory);
 assert.equal(db.state.qi,ref.qi);assert.equal(db.state.stones,ref.stones);
 assert.equal(db.state.logs.filter(x=>x.type==='offline').length,1);
});
test('G5: two simultaneous settlements cannot credit the same timestamp twice',async()=>{
 const a=setup(),db=durable(a),end=T+11*60000;
 const calls=await Promise.all([settleSlot(db.edit,a.id,end,true),settleSlot(db.edit,a.id,end,true)]);
 const ref=structuredClone(a);advance(ref,end,true);
 assert.equal(db.state.qi,ref.qi);assert.equal(db.state.stones,ref.stones);
 assert.deepEqual(db.state.inventory,ref.inventory);
 assert.equal(db.state.logs.filter(x=>x.type==='offline').length,1);
 assert.equal(calls.filter(x=>x.value.harvest!==null).length,1);
});
