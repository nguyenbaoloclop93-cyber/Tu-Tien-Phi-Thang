import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {perform} from '../dist/game/dao-play.js';
import {readSave} from '../dist/game/storage.js';
import {ascentInfo,startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {cultivationPracticeGuide,foundationTrainingInfo,chooseHeartPath} from '../dist/game/heart-trials.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {autoPermitted} from '../dist/game/breakthrough-rules.js';

function make(realm=1,level=11){
 const c=createCharacter({name:'Tâm Cơ QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'exp002-cultivation',difficulty:'normal'},1000);
 c.stage=stageForLevel(realm,level);c.realmLevel=level;c.training=false;return c;
}
function meditate(c){perform(c,'calm','','',c.lastAt);advance(c,c.lastAt+30000);}

test('EXP002: all ten mortal realms allow small levels with Qi and stones alone, retaining surplus',()=>{
 for(let realm=1;realm<=10;realm++)for(const level of [11,14,17,54,59]){
  const c=make(realm,level);c.stones='1000000000';
  const a=advanceInfo(c);c.qi=String(a.need+123456789n);c.carry=87654;
  assert.equal(advanceInfo(c).ready,true,`realm ${realm} level ${level}`);
  assert.equal(advanceInfo(c).blockers.length,0);
  assert.equal(breakthrough(c,c.lastAt),true);
  assert.equal(c.realmLevel,level+1);assert.equal(c.qi,'123456789');assert.equal(c.carry,87654);
  assert.equal(c.dao.resolve,0);assert.equal(c.dao.mind,0);assert.equal(c.dao.foundation,1);
 }
});

test('EXP002: free timed meditation earns foundation without changing innate root or consuming material',()=>{
 const c=make(1,4),root=c.root,roots=[...c.dao.roots],stones=c.stones,inventory=structuredClone(c.inventory);
 const guide=cultivationPracticeGuide(c);assert.equal(guide.free,true);assert.equal(guide.foundation.sessions,4);
 perform(c,'calm');assert.equal(c.dao.foundation,1);
 advance(c,c.lastAt+29999);assert.equal(c.dao.resolve,0);assert.equal(c.dao.foundation,1);
 advance(c,c.lastAt+1);for(let n=0;n<3;n++)meditate(c);
 assert.equal(c.dao.foundation,2);assert.equal(c.dao.resolve,8);assert.equal(c.dao.mind,8);
 assert.equal(c.root,root);assert.deepEqual(c.dao.roots,roots);assert.equal(c.stones,stones);assert.deepEqual(c.inventory,inventory);
 assert.equal(readSave(c).dao.foundation,2);
 const saved=structuredClone(c);advance(c,c.lastAt);assert.deepEqual(c,saved,'same timestamp must not grant twice');
 assert.equal(foundationTrainingInfo(c).realmReady,false,'further foundation follows realm unlock');
});

test('EXP002: earned foundation is bounded by realm and never lowers a stronger migrated foundation',()=>{
 for(const [realm,expected] of [[1,2],[3,3],[5,4],[8,5]]){
  const c=make(realm);c.dao.resolve=100;c.dao.mind=100;meditate(c);
  assert.equal(c.dao.foundation,expected);assert(readSave(c));
 }
 const c=make(1);c.dao.foundation=5;meditate(c);assert.equal(c.dao.foundation,5);
});

test('EXP002: every major trial has a bounded free preparation route with visible targets',()=>{
 let previousResolve=0,previousMind=0;
 for(let realm=1;realm<=10;realm++){
  const c=make(realm,60);c.stones='0';c.inventory={herb:0,essence:0};c.dao.demons=100;
  const cfg=ASCENSION_TRIALS[realm];assert(cfg.minResolve>=previousResolve);assert(cfg.minMind>=previousMind);
  previousResolve=cfg.minResolve;previousMind=cfg.minMind;
  let sessions=0;
  while(!ascentInfo(c).ready){meditate(c);assert(++sessions<=35,`realm ${realm} should have a finite free route`);}
  assert.equal(c.stones,'0');assert.deepEqual(c.inventory,{herb:0,essence:0});
  startAscent(c);for(const [,action] of cfg.steps)ascentChoice(c,action);
  assert.equal(ascentInfo(c).done,true);assert(readSave(c));
 }
});

test('EXP002: blockers explain required stats and route to free actions without hiding unavailable sources',()=>{
 const c=make(3,60);const a=advanceInfo(c);
 assert(a.blockers.some(x=>x.id==='resolve'&&x.target===22&&x.source.action==='calm'));
 assert(a.blockers.some(x=>x.id==='mind'&&x.target===8&&x.source.action==='calm'));
 assert(a.blockers.some(x=>x.id==='pill'&&x.source.item===a.id));
 assert.equal(a.guidance.preparationSessions,11);assert.equal(a.guidance.preparationSeconds,330);
 assert.equal(a.guidance.pity.remaining,10);
 assert.throws(()=>breakthrough(c),/Tĩnh tâm|điều kiện/);
});

test('EXP002: perfect preparation can use free meditation and survives split time and reload',()=>{
 const c=make(1,10);c.stones='10000';c.qi=String(advanceInfo(c).need+123n);perform(c,'mode','perfect');
 assert.equal(advanceInfo(c).prepared,false);perform(c,'calm');
 const copy=readSave(c),start=c.lastAt;
 advance(c,start+30000);advance(copy,start+12345);const restored=readSave(copy);advance(restored,start+30000);
 assert.deepEqual(restored,c);assert.equal(advanceInfo(c).prepared,true);assert.equal(advanceInfo(c).ready,true);
 c.failures=10;assert.equal(breakthrough(c,c.lastAt),true);assert.equal(c.qi,'123');
 assert.equal(c.dao.foundation,2);assert.equal(c.dao.perfectStage,undefined);
});

test('EXP002: steady mode halves gate-relative failure loss and respects automatic reserve',()=>{
 const c=make(2,10);c.stones='10000';perform(c,'mode','steady');c.threshold=20;
 const need=advanceInfo(c).need;c.qi=String(need+7654321n);
 assert.equal(advanceInfo(c).loss,.025);c.breakPlan={qiReserve:7654322};assert.equal(autoPermitted(c,advanceInfo(c)),false);
 c.breakPlan.qiReserve=7654321;assert.equal(autoPermitted(c,advanceInfo(c)),true);
 let failed;
 for(let seed=1;seed<500&&!failed;seed++){
  const copy=structuredClone(c);copy.rng=seed*7919;
  if(!breakthrough(copy,copy.lastAt))failed=copy;
 }
 assert(failed);assert.equal(BigInt(failed.qi),BigInt(c.qi)-need*250n/10000n);assert.equal(failed.failures,1);
 assert(readSave(failed));
});

test('EXP002: high-tier phase pills are optional, major pills and locked inventory remain enforced',()=>{
 const c=make(5,40);c.stones='1000000';c.qi=String(advanceInfo(c).need);c.failures=10;
 assert.equal(advanceInfo(c).required,false);assert.equal(advanceInfo(c).ready,true);
 const major=make(5,60);major.stones='1000000';major.qi=String(advanceInfo(major).need);major.failures=10;
 major.dao.resolve=100;major.dao.mind=100;major.dao.ascension={completed:[5],active:null,finalComplete:false};
 const id=advanceInfo(major).id;assert.equal(advanceInfo(major).ready,false);
 major.inventory[id]=1;major.journey.locked[id]=true;const locked=structuredClone(major);
 assert.throws(()=>breakthrough(major));assert.deepEqual(major,locked);
 major.journey.locked[id]=false;assert.equal(advanceInfo(major).ready,true);
});

test('EXP002: resolve cap does not lock out mind recovery and heart paths remain distinct',()=>{
 const c=make();c.dao.resolve=100;c.dao.mind=0;meditate(c);assert.equal(c.dao.resolve,100);assert.equal(c.dao.mind,2);
 const d=make();chooseHeartPath(d,'insight');const guide=cultivationPracticeGuide(d);assert.equal(guide.resolveGain,2);assert.equal(guide.mindGain,3);
 meditate(d);assert.equal(d.dao.mind,3);assert.equal(d.dao.resolve,2);
});
