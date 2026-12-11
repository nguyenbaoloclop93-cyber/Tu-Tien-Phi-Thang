import test from 'node:test';
import assert from 'node:assert/strict';
import {breakthroughGuide,breakthroughRules} from '../dist/game/breakthrough-rules.js';

function character(){
  return {stage:17,realmLevel:10,difficulty:'normal',body:'pham',failures:0,
    inventory:{},journey:{locked:{}},
    dao:{foundation:1,mind:0,resolve:0,demons:0,foundationMode:'quick',primary:null,
      slots:{},library:{},awake:0,gifts:{}},
    trades:{qualities:{},poison:0,boosts:{},clock:0}};
}

test('guide reports the actual capped foundation and mind contributions without mutating the character',()=>{
  const c=character(),beforeChance=breakthroughRules(c,0).chance;
  Object.assign(c.dao,{foundation:5,mind:100,resolve:80});
  const before=structuredClone(c),guide=breakthroughGuide(c),rules=breakthroughRules(c,0);
  assert.equal(guide.foundation.bonus,5);
  assert.equal(guide.mind.bonus,3);
  assert.equal(guide.mind.resolve,80);
  assert.equal(rules.chance-beforeChance,guide.foundation.bonus+guide.mind.bonus);
  assert.equal(rules.components.build,8);
  assert.equal(rules.components.foundationBonus,guide.foundation.bonus);
  assert.equal(rules.components.mindBonus,guide.mind.bonus);
  assert(guide.foundation.tip.includes('Tĩnh tâm'));
  assert(guide.mind.tip.includes('Tĩnh tâm'));
  assert.deepEqual(c,before);
});

test('guide distinguishes a required usable pill from ruined, below-grade and locked supplies',()=>{
  const c=character();Object.assign(c,{stage:8,realmLevel:60});
  const id=breakthroughRules(c,0).id;
  c.inventory[id]=3;c.trades.qualities[id]={0:1,3:1};
  let guide=breakthroughGuide(c,3);
  assert.equal(guide.gatePill.required,true);
  assert.equal(guide.gatePill.id,id);
  assert.equal(guide.gatePill.usable,1);
  assert.equal(guide.gatePill.grade,3);
  c.journey.locked[id]=true;
  guide=breakthroughGuide(c,3);
  assert.equal(guide.gatePill.usable,0);
  assert(guide.gatePill.tip.includes('mở khóa'));
});

test('guide reports the current penalty and does not invent a pill requirement',()=>{
  const c=character();Object.assign(c.dao,{demons:50,mind:45});c.trades.poison=24;
  const guide=breakthroughGuide(c),rules=breakthroughRules(c,0);
  assert.equal(guide.demon.penalty,Math.round(rules.components.penalty*100)/100);
  assert.equal(guide.demon.poison,24);
  assert.equal(guide.mind.bonus,1.5);
  assert.equal(guide.gatePill.id,null);
  assert.equal(guide.gatePill.required,false);
  assert(guide.gatePill.tip.includes('không yêu cầu'));
});
