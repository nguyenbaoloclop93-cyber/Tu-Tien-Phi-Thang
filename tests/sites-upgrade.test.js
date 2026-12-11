import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {readSave,selectCopy,NewerSave} from '../dist/game/storage.js';
import {SAVE_VERSION,VERSION} from '../dist/game/data.js';

const fixture=name=>JSON.parse(readFileSync(new URL('./fixtures/'+name,import.meta.url)));
const make=()=>createCharacter({name:'Nâng cấp Site',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'sites-upgrade'},1740000000000);

test('published Site saves upgrade to v8 without losing the original progress or unknown fields',()=>{
  for(const name of ['v0.1.0.json','v0.2.0.json','v0.3.0.json','v0.4.0.json']){
    const raw=fixture(name);
    raw.extension={nested:['retain',17]};
    if(raw.journey)raw.journey.extra={source:'legacy-extension'};
    const before=structuredClone(raw),upgraded=readSave(raw);
    assert.equal(upgraded.saveVersion,SAVE_VERSION);
    assert.equal(upgraded.gameVersion,VERSION);
    for(const key of ['id','name','stage','qi','stones','rng','seed','lastAt','battle','inventory','logs','extension'])assert.deepEqual(upgraded[key],raw[key],name+': '+key);
    assert.equal(upgraded.carry,raw.carry*100);
    assert.equal(upgraded.expansion.version,1);
    if(raw.journey)assert.deepEqual(upgraded.journey.extra,raw.journey.extra);
    assert.deepEqual(raw,before,'readSave must not change the supplied save');
    assert.deepEqual(readSave(upgraded),upgraded,'migration must be idempotent');
  }
});

test('v5 and v6 carry converts once, while v7 and v8 retain exact basis point fractions',()=>{
  for(const version of [5,6,7,8]){
    const raw=make();
    raw.saveVersion=version;
    raw.gameVersion='0.4.3';
    raw.carry=version<7?997:99745;
    raw.extension={version};
    if(version<8)delete raw.expansion;
    const before=structuredClone(raw),upgraded=readSave(raw);
    assert.equal(upgraded.carry,version<7?99700:99745);
    assert.deepEqual(readSave(upgraded),upgraded);
    assert.deepEqual(raw,before);
  }
  for(const invalid of [-1,1000,1.5]){
    const raw=make();raw.saveVersion=6;raw.carry=invalid;
    assert.throws(()=>readSave(raw),/Phần lẻ tu vi/);
  }
});

test('a v8 fractional carry is identical across uninterrupted cultivation and save/reload slices',()=>{
  const whole=make();whole.carry=12345;
  let resumed=structuredClone(whole);
  const end=whole.lastAt+9731;
  advance(whole,end);
  for(const elapsed of [37,913,1701,4209,9731]){
    advance(resumed,resumed.createdAt+elapsed);
    resumed=readSave(JSON.parse(JSON.stringify(resumed)));
  }
  assert.equal(resumed.qi,whole.qi);
  assert.equal(resumed.carry,whole.carry);
  assert.equal(whole.carry%100,45,'sub-legacy precision must survive cultivation');
  assert(whole.carry>=0&&whole.carry<100000);
});

test('early v0.4.1 top realm saves retain their historical stat floor through v8 migration',()=>{
  const raw=make();
  raw.saveVersion=5;raw.gameVersion='0.4.1-rc.1';raw.stage=40;raw.realmLevel=31;
  raw.hp=stats({...raw,realmLevel:60}).hp;raw.journey.mp=0;
  delete raw.expansion;
  const upgraded=readSave(raw);
  assert.equal(upgraded.legacyStatFloor,40);
  assert.equal(upgraded.hp,raw.hp);
  assert.equal(stats(upgraded).hp,raw.hp);
  assert.deepEqual(readSave(upgraded),upgraded);
});

test('future saves are never replaced with an older backup and extension data survives v8 reads',()=>{
  const current=make();current.saveVersion=SAVE_VERSION+1;
  const row={current,backup:make()},before=structuredClone(row);
  assert.throws(()=>selectCopy(row),NewerSave);
  assert.deepEqual(row,before);
  const raw=make();
  raw.expansion.extension={futureFeature:['keep']};raw.journey.extra={keep:true};
  assert.deepEqual(readSave(raw),raw);
});
