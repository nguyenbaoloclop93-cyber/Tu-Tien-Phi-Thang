import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
import {offerList} from '../dist/game/trades/market.js';
import {GUILDS} from '../dist/game/trades/catalog.js';

function atGate() {
  const c=createCharacter({name:'QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'gate',difficulty:'normal'},1000);
  Object.assign(c,{stage:8,realmLevel:60,stones:'3000',threshold:20});
  c.dao.resolve=20; // Prepare a valid major-gate fixture; the test isolates pill grade and reserve.
  c.dao.ascension={completed:[2],active:null,finalComplete:false};
  c.qi=String(advanceInfo(c).need);
  return c;
}
test('missing, ruined and locked pills cannot mutate the slot or advance RNG',()=>{
  const c=atGate(),id=advanceInfo(c).id;
  assert(offerList(c,GUILDS.find(g=>g.stage<=8).id).some(x=>x.id===id));
  for(const variant of ['missing','ruined','locked']){
    if(variant!=='missing'){c.inventory[id]=1;c.trades.qualities[id]={[variant==='ruined'?0:2]:1}}
    if(variant==='locked')c.journey.locked[id]=true;
    const before=structuredClone(c);
    assert.equal(advanceInfo(c).ready,false);
    assert.throws(()=>breakthrough(c));assert.deepEqual(c,before);
  }
});
test('grade selection, reserves and deterministic failure survive a reload',()=>{
  const c=atGate(),id=advanceInfo(c).id;
  c.inventory[id]=4;c.trades.qualities[id]={0:1,3:1,5:1};
  c.breakPlan={minGrade:3,pillReserve:4};const gate=advanceInfo(c,3);
  assert.equal(gate.grade,3);assert(!autoPermitted(c,gate));
  c.breakPlan.pillReserve=2;assert(!autoPermitted(c,gate));
  c.breakPlan.pillReserve=1;assert(autoPermitted(c,gate));
  c.rng=1960;
  const copy=readSave(c);
  assert.equal(breakthrough(c,1001,3),false);
  assert.equal(breakthrough(copy,1001,3),false);
  assert.deepEqual(copy,c);assert.equal(c.inventory[id],3);
  assert.deepEqual(c.trades.qualities[id],{0:1,5:1});
  assert.equal(advanceInfo(c).components.pity,2);
  assert.equal(BigInt(c.qi),gate.need-(gate.need*500n/10000n));
});
