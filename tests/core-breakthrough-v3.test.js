import test from 'node:test';
import assert from 'node:assert/strict';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';
test('minor automatic breakthrough preserves stone reserve',()=>{
 const c={stage:1,realmLevel:1,qi:'999999999999999999999',stones:'10',threshold:0,breakPlan:{stoneReserve:8}};
 assert.equal(autoPermitted(c,{minor:true,ready:true,chance:100,cost:3}),false);
 assert.equal(autoPermitted(c,{minor:true,ready:true,chance:100,cost:2}),true);
 assert.equal(autoPermitted(c,{minor:true,ready:false,chance:100,cost:2}),false);
});
import {createCharacter,advanceInfo,breakthrough,advance} from '../dist/game/engine.js';
import {perform} from '../dist/game/dao-play.js';
import {give} from '../dist/game/trades/state.js';
import {readSave} from '../dist/game/storage.js';
function make(){return createCharacter({name:'Gate QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'gate-b',difficulty:'normal'},1000)}
test('EXP002 replaces the hidden minor preparation gate with free optional Dao training',()=>{
 const c=make();c.stage=5;c.realmLevel=3;c.stones='500';c.training=false;c.qi=String(advanceInfo(c).need);
 assert.equal(advanceInfo(c).foundationReady,true);
 assert.equal(breakthrough(c,1000),true); // level 3 -> 4 is a normal entry step
 c.qi=String(advanceInfo(c).need);
 assert.equal(advanceInfo(c).foundationReady,true);
 assert.equal(advanceInfo(c).ready,true);
 for(let i=0;i<5;i++){
  perform(c,'calm','', '',c.lastAt);
  advance(c,c.lastAt+30000);
 }
 assert(c.dao.resolve>=10);
 assert.equal(c.dao.foundation,2);
 assert(advanceInfo(c).foundationReady);
 assert.equal(breakthrough(c,c.lastAt),true);
 assert.equal(readSave(c).realmLevel,5);
});
test('automatic pity honors ten legal failures without skipping mandatory pills or reserve',()=>{
 const c=make();c.stage=8;c.realmLevel=60;c.dao.resolve=20;c.stones='10000';c.threshold=100;
 c.qi=String(advanceInfo(c).need);c.failures=10;c.breakPlan={maxRetries:10};
 c.dao.ascension={completed:[2],active:null,finalComplete:false};
 const unavailable=advanceInfo(c);
 assert.equal(unavailable.required,true);
 assert.equal(unavailable.ready,false);
 assert.equal(autoPermitted(c,unavailable),false);
 give(c,unavailable.id,1);
 const info=advanceInfo(c);
 assert.equal(info.chance,100);
 assert.equal(info.ready,true);
 assert.equal(autoPermitted(c,info),true);
 c.breakPlan.stoneReserve=10000;
 assert.equal(autoPermitted(c,info),false);
});
