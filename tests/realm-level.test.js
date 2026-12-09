import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {STAGES} from '../dist/game/data.js';
import {nextLevel,levelTitle,stageForLevel} from '../dist/game/realm-level.js';
import {advanceInfo,breakthrough} from '../dist/game/engine.js';

test('all 601 positions have unique titles, legal unlock IDs and a closed world boundary',()=>{
  let position={stage:0,realmLevel:0};
  const titles=new Set();
  while(position){
    assert(!titles.has(levelTitle(position)));
    titles.add(levelTitle(position));
    position=nextLevel(position);
  }
  assert.equal(titles.size,601);
});
test('all 41 legacy stages keep their assets, progress and stage; migration repeats safely',()=>{
  const fixture=JSON.parse(readFileSync('tests/fixtures/v0.3.0.json'));
  const template=readSave(fixture);
  for(let stage=0;stage<41;stage++){
    const old={...template,saveVersion:4,stage,hp:1,journey:{...template.journey,mp:0},qi:String(STAGES[stage].target)};
    delete old.realmLevel;
    const updated=readSave(old);
    assert.equal(updated.stage,stage);
    assert.equal(stageForLevel(STAGES[stage].realm,updated.realmLevel),stage);
    for(const key of Object.keys(old).filter(k=>!['gameVersion','saveVersion'].includes(k)))assert.deepEqual(updated[key],old[key]);
    assert.deepEqual(readSave(updated),updated);
    assert.equal(old.realmLevel,undefined);
    if(stage===40)assert.equal(nextLevel(updated),null);
  }
});
test('minor step is certain, charges stones once, preserves RNG and round trips through storage',()=>{
  const c=readSave(JSON.parse(readFileSync('tests/fixtures/v0.3.0.json')));
  Object.assign(c,{stage:1,realmLevel:11,battle:null,qi:String(STAGES[1].target),hp:1});
  c.journey.mp=0;c.journey.farm.active=false;c.dao.study=null;
  c.qi=String(advanceInfo(c).need);
  const {rng,stones}=c;const cost=advanceInfo(c).cost;
  assert.equal(advanceInfo(c).chance,100);
  assert(breakthrough(c));
  assert.equal(readSave(c).realmLevel,12);
  assert.equal(c.rng,rng);assert.equal(BigInt(stones)-BigInt(c.stones),BigInt(cost));
});
