import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,advance,breakthrough,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {statPosition,migratedLevel,stageForLevel} from '../dist/game/realm-level.js';
import {give} from '../dist/game/trades/state.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';

const make=()=>createCharacter({name:'QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'rc2',difficulty:'easy'},1000);
function at(realm,level){
  const c=make();Object.assign(c,{stage:stageForLevel(realm,level),realmLevel:level,stones:'20000',threshold:20});
  // Isolate retry/grade behavior from the separately tested mandatory trial.
  if(level===60)c.dao.ascension={completed:[realm],active:null,finalComplete:realm===10};
  c.qi=String(advanceInfo(c).need);return c;
}
test('GAP-01: 600 levels increase rate and preserve all 41 legacy stat anchors',()=>{
  for(let stage=0;stage<=40;stage++)assert.equal(statPosition(stage,migratedLevel(stage)),stage);
  let prev;
  for(let r=1;r<=10;r++)for(let l=1;l<=60;l++){
    const s=stats(at(r,l));if(prev){assert(s.rate>prev.rate);for(const k of ['hp','atk','def','mana','speed'])assert(s[k]>=prev[k])}
    prev=s;
  }
  const old=at(10,31);old.saveVersion=5;old.gameVersion='0.4.1-rc.1';old.hp=stats(at(10,60)).hp;
  delete old.expansion;
  const upgraded=readSave(old);assert.equal(upgraded.hp,old.hp);assert.equal(stats(upgraded).hp,old.hp);
  assert.deepEqual(readSave(upgraded),upgraded);
});
test('RV2-01: easy zero-loss failure gets one attempt per second across reload',()=>{
  const c=at(9,60),id=advanceInfo(c).id;give(c,id,20,1);c.autoBreak=true;c.rng=1960;
  advance(c,1001);assert.equal(c.failures,1);assert.equal(c.inventory[id],19);
  const rng=c.rng, reload=readSave(c);advance(reload,1999);assert.equal(reload.rng,rng);
  advance(reload,2020);advance(c,2020);assert.equal(c.inventory[id],18);assert.deepEqual(reload,c);
});
test('RV2-02/03/07: exact payable grade, marks, reserve, rejected and optional spends',()=>{
  const mortal=at(0,0);mortal.breakPlan={optionalPill:true};give(mortal,'bodyPill',1,5,7);
  breakthrough(mortal,1000);assert.equal(mortal.inventory.bodyPill,1);
  for(const min of [1,2,3,4,5]){
    const c=at(9,60),id=advanceInfo(c).id;
    give(c,id,1);for(const q of [0,1,2,4,5])give(c,id,1,q,6);
    const a=advanceInfo(c,min),expected=[0,1,2,4,4,5][min];assert.equal(a.grade,expected);
    const grades={...c.trades.qualities[id]};c.breakPlan={minGrade:min,pillReserve:a.usable};
    assert(!autoPermitted(c,a));c.breakPlan.pillReserve--;assert(autoPermitted(c,a));
    c.journey.locked[id]=true;const snapshot=structuredClone(c);
    assert.throws(()=>breakthrough(c,1000,min));assert.deepEqual(c,snapshot);delete c.journey.locked[id];
    breakthrough(c,1000,min);
    if(min>1){delete grades[expected];assert.equal(c.trades.marks[id]?.[expected],undefined)}
    assert.deepEqual(c.trades.qualities[id],grades);assert.equal(c.inventory[id],5);
  }
});

test('minor advancement preserves missing HP and MP after level interpolation', () => {
  const c = at(5, 2);
  const before = stats(c);
  c.hp = before.hp - 15;
  c.journey.mp = before.mana - 8;
  assert(breakthrough(c, 1000));
  assert.equal(c.hp, stats(c).hp - 15);
  assert.equal(c.journey.mp, stats(c).mana - 8);
});
