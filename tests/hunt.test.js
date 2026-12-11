import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {huntDefaults,huntModes} from '../dist/game/hunt.js';
import {settleSlot} from '../dist/game/settle.js';
import {readSave} from '../dist/game/storage.js';
const T=1740000000000;
function prepare(mode='normal'){
 const c=createCharacter({name:'Đạo hữu',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'hunt-policy'},T);
 c.stage=13;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.journey.farm.policy={...huntDefaults,mode,item:'mat01'};c.journey.farm.max=10000;c.journey.visits.village=5;c.journey.farm.sell=2;c.training=false;return c;
}
test('all policies settle under the offline clock, reserves and time limits',()=>{
 for(const mode of Object.keys(huntModes)){const c=prepare(mode);c.journey.farm.policy.minutes=1;startFarm(c,T);const active=structuredClone(c);advance(c,T+120000,true);advance(active,T+120000,false);
 assert.equal(c.journey.farm.active,false);assert.deepEqual(c.journey.farm,active.journey.farm);assert.deepEqual(c.inventory,active.inventory);assert.equal(c.rng,active.rng);assert.ok(c.journey.farm.session.elapsed<=60000);readSave(c);}
 const c=prepare();c.journey.farm.needPills=true;c.journey.farm.policy.reserve=5;c.inventory.hpPill=5;startFarm(c,T);advance(c,T+10000,true);assert.equal(c.journey.farm.session.battles,0);assert.equal(c.inventory.hpPill,5);
});
test('source transaction resumes after interrupted offline farm credit and respects wake cap',async()=>{
 let c=prepare();startFarm(c,T);const reference=structuredClone(c),end=T+3600000;advance(reference,end,true);
 let writes=0;const edit=async(id,fn)=>{if(++writes===2)throw Error('interruption');const draft=structuredClone(c),value=fn(draft);c=readSave(draft);return {c,value}};
 await assert.rejects(()=>settleSlot(edit,c.id,end,true));assert.equal(c.lastAt,T+300000);
 let called=0;await settleSlot(edit,c.id,end,true,()=>called++);assert.equal(called,1);assert.deepEqual(c.journey.farm,reference.journey.farm);assert.equal(c.stones,reference.stones);assert.deepEqual(c.inventory,reference.inventory);
});

test('offline settlement includes a short final slice in time, cultivation and combat totals', async () => {
 const c=prepare();
 c.training=true;
 startFarm(c,T);
 const reference=structuredClone(c);
 const end=T+309731;
 const expected=advance(reference,end,true);
 const edit=async(id,fn)=>({value:fn(c)});
 const {value:{harvest}}=await settleSlot(edit,c.id,end,false);
 for(const key of ['elapsed','ms','wins','battles','pills','gain','stones','earned','spent','drops'])
   assert.equal(harvest[key],expected[key],key);
 assert.equal(c.qi,reference.qi);
 assert.equal(c.stones,reference.stones);
 assert.deepEqual(c.battle,reference.battle);
 assert.equal((await settleSlot(edit,c.id,end,true)).value.harvest,null);
});
