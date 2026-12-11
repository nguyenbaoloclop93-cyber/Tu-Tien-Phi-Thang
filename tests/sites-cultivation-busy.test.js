import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats,startBattle} from '../dist/game/engine.js';
import {startFarm} from '../dist/game/combat.js';
import {perform} from '../dist/game/dao-play.js';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob,queueAction,stepJob} from '../dist/game/trades/production.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {startGather} from '../dist/game/trades/land.js';

const T=Date.UTC(2026,11,10,3),recipe=RECIPES.forge_kiemTruc;
function make(){
  const c=createCharacter({name:'Busy entry QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'busy-entry'},T);
  c.stage=9;c.realmLevel=migratedLevel(c.stage);c.stones='100000';
  c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
  learnJob(c,'smith');
  for(const [id,n] of Object.entries(recipe.input))give(c,id,n*8);
  obtain(c,recipe.id);learn(c,recipe.id);
  return c;
}
const starters={
  study:c=>perform(c,'calm','','',T),
  mine:c=>startGather(c,HERBS[0].id),
  queued:c=>enqueueJob(c,recipe.id,1,'active'),
  running:c=>{enqueueJob(c,recipe.id,1,'active');stepJob(c,1);},
  waiting:c=>{enqueueJob(c,recipe.id,1,'auto');enqueueJob(c,recipe.id,1,'active');}
};

test('study, mining and active production cannot enter new combat or hunting, including queued work',()=>{
  for(const [name,start] of Object.entries(starters)){
    const c=make();start(c);const before=structuredClone(c);
    assert.throws(()=>startBattle(c,'wolf',T),undefined,name+' battle');
    assert.throws(()=>startFarm(c,T),undefined,name+' hunting');
    assert.deepEqual(c,before,name+' rejection must not spend, reroll or alter the active task');
  }
});

test('combat and hunting reject new preparation, mining and active craft in the reverse direction',()=>{
  for(const kind of ['combat','hunt']){
    const c=make();if(kind==='combat')startBattle(c,'wolf',T);else startFarm(c,T);
    const before=structuredClone(c);
    assert.throws(()=>perform(c,'calm','','',T));
    assert.throws(()=>startGather(c,HERBS[0].id));
    assert.throws(()=>enqueueJob(c,recipe.id,1,'active'));
    if(kind==='combat')assert.throws(()=>enqueueJob(c,recipe.id,1,'auto'));
    assert.deepEqual(c,before);
  }
});

test('resuming paused active craft cannot bypass the same activity restrictions',()=>{
  for(const kind of ['combat','hunt','study','mine']){
    const c=make();enqueueJob(c,recipe.id,1,'active');const job=c.trades.queue[0];
    queueAction(c,job.id,'pause');
    if(kind==='combat')startBattle(c,'wolf',T);
    else if(kind==='hunt')startFarm(c,T);
    else starters[kind](c);
    const before=structuredClone(c);
    assert.throws(()=>queueAction(c,job.id,'resume'));
    assert.deepEqual(c,before);
    if(kind==='study'||kind==='mine'){
      assert.throws(()=>enqueueJob(c,recipe.id,1,'active'));
      assert.deepEqual(c,before);
    }
  }
});

test('online and offline cultivation stays paused during current active production and mining',()=>{
  for(const offline of [false,true])for(const kind of ['queued','mine']){
    const c=make();c.carry=31415;starters[kind](c);
    const qi=c.qi,carry=c.carry;
    advance(c,T+500,offline);
    assert.equal(c.qi,qi);assert.equal(c.carry,carry);
    assert.deepEqual(readSave(c),c);
  }
});

test('an accepted historical farm and study finish preparation before the next encounter without losing either task',()=>{
  const c=make();startFarm(c,T);
  c.dao.study={type:'calm',target:'calm',left:2000};
  const restored=readSave(JSON.parse(JSON.stringify(c)));
  advance(restored,T+1000);
  assert.equal(restored.dao.study.left,1000);assert.equal(restored.battle,null);
  assert.equal(restored.journey.farm.active,true);
  advance(restored,T+2100);
  assert.equal(restored.dao.study,null);assert.equal(restored.dao.resolve,2);
  assert.ok(restored.battle);assert.equal(restored.battle.started,T+2000);
  assert.deepEqual(readSave(restored),restored);
});
