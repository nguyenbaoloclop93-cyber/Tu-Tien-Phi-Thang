import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {startFarm} from '../dist/game/combat.js';
import {RULES} from '../dist/game/data.js';
const T=1740000000000;
const make=()=>createCharacter({name:'Offline storage fixture',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'offline-hybrid'},T);

test('offline aggregate uses newest-first bounded logs and a repeated settlement logs nothing',async()=>{
  let c=make();
  c.logs=Array.from({length:RULES.maxLogs},(_,i)=>({at:T-i,type:'system',text:'Prior '+i}));
  const edit=async(id,change)=>{const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value}};
  await settleSlot(edit,c.id,T+1000,true);
  assert.equal(c.logs.length,RULES.maxLogs);
  assert.equal(c.logs[0].type,'offline');assert.equal(c.logs[0].at,T+1000);
  assert.equal(c.logs[1].text,'Prior 0');
  assert.equal(c.logs.at(-1).text,'Prior '+(RULES.maxLogs-2));
  const before=structuredClone(c.logs);
  assert.equal((await settleSlot(edit,c.id,T+1000,true)).value.harvest,null);
  assert.deepEqual(c.logs,before);
});

test('interrupted offline slices resume into one receipt log and preserve exact credited resources',async()=>{
  let c=make();c.stage=13;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
  c.journey.visits.village=5;c.journey.farm.max=10000;c.journey.farm.sell=2;c.training=false;
  startFarm(c,T);
  let reference=structuredClone(c),writes=0;
  const edit=async(id,change)=>{
    if(++writes===2)throw Error('Synthetic interruption');
    const draft=readSave(c),value=change(draft);c=readSave(draft);return {c,value};
  };
  const referenceEdit=async(id,change)=>{const draft=readSave(reference),value=change(draft);reference=readSave(draft);return {c:reference,value}};
  const end=T+540000;
  await assert.rejects(()=>settleSlot(edit,c.id,end,true),/Synthetic interruption/);
  assert.equal(c.lastAt,T+300000);
  assert.equal(c.logs.filter(x=>x.type==='offline').length,0,'Intermediate slices must not emit aggregate receipts');
  const resumed=await settleSlot(edit,c.id,end,true);
  const uninterrupted=await settleSlot(referenceEdit,reference.id,end,true);
  assert.deepEqual(resumed.value.harvest,uninterrupted.value.harvest);
  for(const key of ['qi','carry','stones','inventory','wins','rng','lastAt'])assert.deepEqual(c[key],reference[key],key);
  assert.equal(c.logs.filter(x=>x.type==='offline').length,1);
  assert.equal(c.logs[0].type,'offline');assert.equal(c.offlineRun,undefined);
  const before=structuredClone(c.logs);
  await settleSlot(edit,c.id,end,true);assert.deepEqual(c.logs,before);
});
