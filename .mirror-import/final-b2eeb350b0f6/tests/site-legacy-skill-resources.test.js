import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {startBattle,battleSlice,refreshMasterBattleStats} from '../dist/game/combat.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {ARTS} from '../dist/game/arts.js';
import {performSkill,trainedMasterSkill} from '../dist/game/site-master/skill-state.js';
import * as contract from '../dist/game/site-master/skill-contract.js';

const T=1796876400233;
const row=(statId,value,extra={})=>({origin:'master',sourceId:'qa:legacy:'+statId,targetId:'character',statId,operation:'add',value,scope:'permanent',...extra});
function make(){
 const c=createCharacter({name:'Linh lực Site',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-legacy-resources'},T);
 c.master={version:2,modifiers:[row('mana_cost',.3),row('cooldown_reduction',.4)]};
 return c;
}
function fight(c,art=false){
 startBattle(c,'wolf',T);const b=c.battle;
 b.p.mp=c.journey.mp=3;b.nextP=600;b.nextE=900;b.nextPulse=1000;b.strategy.maxPills=0;b.tactic='custom';b.strategy.priority=['slash',...b.strategy.priority.filter(id=>id!=='slash')];
 if(art)b.daoCombat.skills=[{...ARTS.swordArt1,source:'Kiếm pháp'}];
 return b;
}

test('Site legacy basic and Dao fallback select and debit one discounted price in real combat',()=>{
 for(const art of [false,true]){
  const c=make(),b=fight(c,art);battleSlice(c,600,T);
  assert.equal(b.p.mp,0,art?'Dao art spends three mana':'basic spends three mana');
  assert.equal(b.p.cd[art?'swordArt1':'slash'],600+(art?1680:1920));
  assert.equal(b.masterRuntime.casts.slash,undefined,'fallback must not become a managed cast');
 }
});

test('Site managed loadout retains its existing discount and is never charged twice',()=>{
 const c=make();performSkill(c,'character','slash','equip','',T);
 const trained=trainedMasterSkill(c,'character','slash');assert.equal(trained.resourceCost.flat,3);assert.equal(trained.cooldownMs,1920);
 const b=fight(c);battleSlice(c,600,T);
 assert.equal(b.p.mp,0);assert.equal(b.p.cd.slash,2520);assert.equal(b.masterRuntime.casts.slash,1);
 assert.equal(c.dao.masterSkills.owners.character.learned.slash.xp,2);
});

test('restored pre-Master and Master1 battles retain their exact legacy resource rules',()=>{
 for(const rules of [undefined,1])for(const art of [false,true]){
  const c=make(),b=fight(c,art);delete b.masterRuntime;
  if(rules===undefined)delete b.masterRules;else b.masterRules=rules;
  b.p.mp=c.journey.mp=4;battleSlice(c,600,T);
  assert.equal(b.p.mp,0);assert.equal(b.p.cd[art?'swordArt1':'slash'],600+(art?2800:3200));
 }
});

test('legacy price reads only live owner auras, clamps reductions and expires at cast time',()=>{
 for(const active of [true,false]){
  const c=make();c.master.modifiers=[];const b=fight(c);
  b.masterRuntime={version:1,owners:{},auras:[],pulses:[],summons:[],serial:0,charge:0,stamina:100,linkReady:0,revived:false,casts:{},effects:0};
  b.masterRuntime.auras=[
   {ownerId:'character',source:'master.skill.character.008',statId:'mana_cost',value:10,until:active?601:600},
   {ownerId:'character',source:'master.skill.character.008',statId:'cooldown_reduction',value:10,until:active?601:600},
   {ownerId:'enemy/wolf/0',source:'master.skill.character.008',statId:'mana_cost',value:10,until:10000}
  ];
  battleSlice(c,600,T);
  assert.equal(b.p.mp,active?0:3);assert.equal(b.p.cd.slash,active?2520:undefined);
 }
});

test('legacy quote preserves free skills, integer debit, existing Site cooldown floor and invalid-input rejection',()=>{
 const skill={id:'slash',mp:4,cd:3200},values={mana_cost:.3,cooldown_reduction:.4};
 const actor={hp:20,mp:3,s:{masterStats:values},cd:{}};
 assert(contract.canUseSkill(actor,skill,0,2));assert.equal(contract.canUseSkill(actor,skill,0,1),false);
 assert.equal(contract.legacySkillManaCost({mp:1},values,2),1);assert.equal(contract.legacySkillManaCost({mp:0},values,2),0);
 assert.equal(contract.legacySkillCooldown({cd:0},values,2),0);assert.equal(contract.legacySkillCooldown({cd:600},values,2),500);
 assert.equal(contract.legacySkillCooldown({cd:200},{},2),200,'no modifier preserves an existing duration');
 assert.equal(contract.legacySkillManaCost(skill,{mana_cost:Infinity},2),4);
 assert.equal(contract.legacySkillManaCost(skill,{mana_cost:-1},2),4);
 for(const bad of [{...skill,mp:NaN},{...skill,mp:-1},{...skill,cd:Infinity}])assert.equal(contract.canUseSkill(actor,bad,0,2),false);
 actor.cd.slash=100;assert.equal(contract.canUseSkill(actor,skill,99,2),false);assert(contract.canUseSkill(actor,skill,100,2));
 actor.hp=0;assert.equal(contract.canUseSkill(actor,skill,100,2),false);
});

test('new resource behavior preserves Save8, DB3, Site expansion and running-battle roundtrips',()=>{
 const c=make();c.extensions={vendor:{retained:true}};fight(c);battleSlice(c,600,T);
 const raw=JSON.stringify(c),loaded=readSave(JSON.parse(raw));
 assert.equal(loaded.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.deepEqual(loaded.expansion,c.expansion);
 assert.deepEqual(loaded.battle,c.battle);assert.deepEqual(loaded.extensions,c.extensions);assert.equal(JSON.stringify(c),raw);
});

test('expiry changes future quotes without rewriting running cooldowns and frame partitions stay equal',()=>{
 const c=make();for(const r of c.master.modifiers){r.scope='combat';r.expiry=T+1500;}
 const b=fight(c);battleSlice(c,600,T);assert.equal(b.p.cd.slash,2520);
 const expired=structuredClone(c);refreshMasterBattleStats(expired,T+1500);
 assert.equal(expired.battle.p.s.masterStats.mana_cost,0);assert.equal(expired.battle.p.cd.slash,2520);
 const a=readSave(c),other=readSave(c);advance(a,T+12000);for(let at=T+250;at<=T+12000;at+=250)advance(other,at);
 assert.deepEqual(a.battle,other.battle);assert.deepEqual(a.journey.lastFight,other.journey.lastFight);
 assert.equal(a.hp,other.hp);assert.equal(a.journey.mp,other.journey.mp);assert.equal(a.stones,other.stones);
});
