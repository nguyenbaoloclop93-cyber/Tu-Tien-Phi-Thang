import test from 'node:test';import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {STAGES} from '../dist/game/data.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {ascentInfo,startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
const make=()=>createCharacter({name:'Thí Kiếp',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'ascent-v3',difficulty:'normal'},1000);
test('Gate E: nine major transitions all require their own trial and never shift 600-level identifiers',()=>{
 const names=new Set();
 for(let realm=1;realm<=9;realm++){
  const c=make(),cfg=ASCENSION_TRIALS[realm];
  c.stage=stageForLevel(realm,60);c.realmLevel=60;c.dao.resolve=100;c.dao.mind=100;
  c.stones='100000';c.failures=10;
  const before=advanceInfo(c);c.qi=String(before.need);
  assert.equal(advanceInfo(c).trialReady,false);
  assert.equal(advanceInfo(c).ready,false);
  assert.throws(()=>breakthrough(c));
  assert(!names.has(cfg.name));names.add(cfg.name);
  startAscent(c);
  for(const [label,action] of cfg.steps)ascentChoice(c,action);
  assert.equal(ascentInfo(c).done,true);
  assert.equal(advanceInfo(c).trialReady,true);
  assert.equal(readSave(c).dao.ascension.completed.includes(realm),true);
 }
 assert.equal(names.size,9);
 assert.equal(STAGES.length,41);
});
test('Gate E: wrong choices are bounded, reattempt allowed, and final trial does not unlock new world',()=>{
 const c=make();c.stage=40;c.realmLevel=60;c.dao.resolve=100;c.dao.mind=100;
 startAscent(c);
 for(let i=0;i<3;i++)ascentChoice(c,'release');
 assert.equal(c.dao.ascension.active,null);assert.equal(c.dao.demons,6);
 startAscent(c);
 for(const [,action] of ASCENSION_TRIALS[10].steps)ascentChoice(c,action);
 assert.equal(c.dao.ascension.finalComplete,true);
 assert.equal(ascentInfo(c).done,true);
 assert.equal(advanceInfo(c).final,true);
 assert.equal(c.realmLevel,60);assert.equal(c.stage,40);
 const save=readSave(c);assert.equal(save.dao.ascension.completed.length,1);
 assert.throws(()=>startAscent(c));
});
test('Gate E: invalid trial state never passes save validation',()=>{
 const c=make();for(const invalid of [{completed:[11],active:null,finalComplete:false},{completed:[],active:{realm:1,step:9,mistakes:0},finalComplete:false},{completed:[],active:null,finalComplete:true}]){
  const clone=structuredClone(c);clone.dao.ascension=invalid;assert.throws(()=>readSave(clone));
 }
});
