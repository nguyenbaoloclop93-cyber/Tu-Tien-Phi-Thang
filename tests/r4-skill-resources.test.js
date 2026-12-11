import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {startBattle,battleSlice,refreshMasterBattleStats} from '../dist/game/combat.js';
import {skillManaCost,skillCooldown,canUseSkill} from '../dist/game/master/skill-contract.js';
import {validBattle} from '../dist/game/validate-adventure.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {ARTS} from '../dist/game/arts.js';

const T=1760000000000;
const make=()=>createCharacter({name:'Linh lực',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r4-skill-resources'},T);
const row=(statId,value,extra={})=>({origin:'master',sourceId:'qa:'+statId,targetId:'character',statId,operation:'add',value,scope:'permanent',...extra});
function active(){const c=make();c.master={version:1,modifiers:[row('mana_cost',.3),row('cooldown_reduction',.4),row('mana_regen',.1)]};return c;}

test('one resource quote drives affordability, integer mana debit and capped cooldown; legacy is exact',()=>{
 const s={mana_cost:.3,cooldown_reduction:.4},skill={id:'slash',mp:4,cd:3200},actor={hp:20,mp:3,s,cd:{}};
 assert.equal(skillManaCost(skill,s,1),3);assert.equal(skillCooldown(skill,s,1),1920);
 assert.equal(canUseSkill(actor,skill,0,1),true);assert.equal(canUseSkill(actor,skill,0,0),false);
 assert.equal(skillManaCost(skill,s,0),4);assert.equal(skillCooldown(skill,s,0),3200);
 assert.equal(skillManaCost({mp:1},s,1),1);assert.equal(skillManaCost({mp:0},s,1),0);
 assert.equal(skillCooldown({cd:500},s,1),1000);assert.equal(skillCooldown({cd:500},{},1),500);
 assert.equal(skillManaCost(skill,{mana_cost:Infinity},1),4);
 actor.cd.slash=100;assert.equal(canUseSkill(actor,skill,99,1),false);assert.equal(canUseSkill(actor,skill,100,1),true);
});

test('basic and trained art casts use the same discounted quote in actual combat',()=>{
 for(const art of [false,true]){
  const c=active();startBattle(c,'wolf',T);const b=c.battle;
  b.p.mp=3;b.nextP=600;b.nextE=900;b.nextPulse=1000;b.strategy.maxPills=0;b.tactic='custom';b.strategy.priority=['slash'];
  if(art)b.daoCombat.skills=[{...ARTS.swordArt1,source:'Kiếm pháp'}];
  battleSlice(c,600,T);
  assert.equal(b.p.mp,0);assert.equal(b.p.cd[art?'swordArt1':'slash'],600+(art?1680:1920));
 }
});

test('mana regeneration applies once per real pulse, stops at maximum and does not revive dead actors',()=>{
 const c=active();startBattle(c,'wolf',T);const b=c.battle;
 b.nextP=b.nextE=5000;b.p.mp=0;
 battleSlice(c,1000,T);assert.equal(b.p.mp,1+Math.floor(b.p.s.mana*.1));
 b.p.mp=b.p.s.mana-1;battleSlice(c,1000,T+1000);assert.equal(b.p.mp,b.p.s.mana);
 b.p.mp=0;b.p.hp=1;b.p.fx.poison={until:10000,value:2,stacks:1,source:'QA'};
 battleSlice(c,1000,T+2000);assert.equal(b.p.hp,0);assert.equal(b.p.mp,1);assert.equal(c.battle,null);
});

test('skill resource fields are bounded, optional in old snapshots and round-trip through Save V8/DB3',()=>{
 const c=active();c.master.modifiers.push(row('mana_regen',1,{sourceId:'qa:extra'}));
 assert.equal(stats(c).mana_regen,.1);assert.equal(stats(c).cooldown_reduction,.4);assert.equal(stats(c).mana_cost,.3);
 c.extensions={vendor:{retained:true}};startBattle(c,'wolf',T);
 const original=JSON.stringify(c),loaded=readSave(JSON.parse(original));
 assert.equal(loaded.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.deepEqual(loaded.extensions,c.extensions);assert.equal(JSON.stringify(c),original);
 for(const [key,cap] of [['mana_regen',.1],['cooldown_reduction',.4],['mana_cost',.3]]){
  const bad=structuredClone(c);bad.battle.p.s[key]=cap+.01;assert.equal(validBattle(bad.battle,bad),false);
  const old=structuredClone(c);delete old.battle.p.s[key];assert.equal(validBattle(old.battle,old),true);
 }
});

test('timed resource bonuses expire without rewriting existing cooldowns and remain partition invariant',()=>{
 const c=active();for(const r of c.master.modifiers){r.scope='combat';r.expiry=T+1500;}
 startBattle(c,'wolf',T);c.battle.p.cd.slash=4000;
 const expired=structuredClone(c);refreshMasterBattleStats(expired,T+1500);
 assert.equal(expired.battle.p.s.mana_cost,0);assert.equal(expired.battle.p.s.mana_regen,0);assert.equal(expired.battle.p.cd.slash,4000);
 const d=structuredClone(c);advance(c,T+12000);for(let at=T+250;at<=T+12000;at+=250)advance(d,at);
 assert.deepEqual(c.battle,d.battle);assert.equal(c.hp,d.hp);assert.equal(c.journey.mp,d.journey.mp);assert.equal(c.stones,d.stones);
});
