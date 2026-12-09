import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {perform} from '../dist/game/dao-play.js';
import {chooseHeartPath,startInnerTrial,innerTrialChoice,HEART_PATHS,DEMON_TYPES} from '../dist/game/heart-trials.js';
const make=()=>createCharacter({name:'Dao Test',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'heart',difficulty:'normal'},1000);
test('Gate C: four paths, safe switch cooldown, persistence and no change to saved character ID',()=>{
 const c=make(),id=c.id;
 for(const path of Object.keys(HEART_PATHS))assert(HEART_PATHS[path].name);
 assert.equal(chooseHeartPath(c,'resolve',1000),true);
 assert.equal(chooseHeartPath(c,'resolve',1000),false);
 assert.throws(()=>chooseHeartPath(c,'insight',1001),/thời gian/);
 assert.equal(chooseHeartPath(c,'insight',1000+7*86400000),true);
 assert.equal(c.id,id);assert.equal(c.stones,'2');assert.equal(readSave(c).dao.heartPath,'insight');
});
test('Gate C: selected path influences a real Dao meditation without infinite instant rewards',()=>{
 const c=make();chooseHeartPath(c,'resolve',1000);c.training=false;
 perform(c,'calm','','',1000);
 assert.equal(c.dao.study.left,30000);
 advance(c,31000);
 assert.equal(c.dao.resolve,3);assert.equal(c.dao.study,null);
 assert.equal(readSave(c).dao.resolve,3);
});
test('Gate D: four distinct demon trials require correct choice and can be reattempted',()=>{
 for(const [type,rules] of Object.entries(DEMON_TYPES)){
  const c=make();c.dao.demons=20;
  assert.equal(startInnerTrial(c,type).type,type);
  assert.throws(()=>startInnerTrial(c,type));
  for(let i=0;i<2;i++)assert.equal(innerTrialChoice(c,rules.solution).finished,false);
  assert.equal(innerTrialChoice(c,rules.solution).success,true);
  assert.equal(c.dao.demons,10);assert.equal(c.dao.resolve,2);
  const after=readSave(c);startInnerTrial(after,type);
  for(let i=0;i<3;i++)innerTrialChoice(after,rules.solution);
  assert.equal(after.dao.resolve,2); // no repeatable permanent reward
  assert.equal(after.dao.demons,0);
 }
});
test('Gate D: invalid inputs and malformed save extensions never grant resources',()=>{
 const c=make();c.dao.demons=12;startInnerTrial(c,'fear');
 const old=structuredClone(c);assert.throws(()=>innerTrialChoice(c,'hack'));assert.deepEqual(c,old);
 for(let i=0;i<3;i++)innerTrialChoice(c,'insight');
 assert.equal(c.dao.innerTrial,null);assert.equal(c.dao.demons,15);
 for(const bad of [{type:'__proto__',step:0,mistakes:0},{type:'fear',step:999,mistakes:0}]){
  const d=structuredClone(c);d.dao.innerTrial=bad;assert.throws(()=>readSave(d));
 }
});
