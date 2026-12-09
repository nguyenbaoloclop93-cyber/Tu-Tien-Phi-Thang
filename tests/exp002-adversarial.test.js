import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {makeGear,equip,dispose} from '../dist/game/equipment.js';
import {manageBuild} from '../dist/game/dao-play.js';
import {GEAR} from '../dist/game/items.js';
import {REFINED} from '../dist/game/trades/catalog.js';
import {outfit} from '../dist/game/trades/artisan.js';
import {learnJob} from '../dist/game/trades/state.js';
import {acquireArtifact,assignArtifact,acquireFormation} from '../dist/game/expansion/artifacts.js';
import {fuseGear,previewReroll} from '../dist/game/expansion/gear.js';
import {acquireBeast,identifyCompanionEgg,advanceCompanions,hatchCompanion,equipCompanion} from '../dist/game/expansion/companions.js';

function make(realm=3,level=1){
 const c=createCharacter({name:'Đối kháng QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'adversarial-r2',difficulty:'normal'},1000);
 c.stage=stageForLevel(realm,level);c.realmLevel=level;c.training=false;c.stones='1000000';
 Object.assign(c.inventory,{spiritEssence:1000,formationInk:1000,fusionSeal:1000,mat01:1000,[REFINED[0].id]:1000});return c;
}

test('EXP002 adversarial: applying a saved hero loadout cannot reclaim gear already assigned to a companion',()=>{
 const c=make(),g=makeGear(c,'kiemTruc',0,'Synthetic QA',1000);equip(c,g.uid);manageBuild(c,'create','','Hero before companion');const id=c.dao.builds.at(-1).id;equip(c,g.uid,true);
 acquireBeast(c,'beast_exclusive_3');identifyCompanionEgg(c);advanceCompanions(c,160000);hatchCompanion(c);equipCompanion(c,'beast','beast_exclusive_3',g.uid);
 const missing=manageBuild(c,'apply',id);assert(missing.length>0);assert.notEqual(c.journey.equipped.weapon,g.uid);assert(readSave(c));
});

test('EXP002 adversarial: fusing legacy artisan sockets returns their gemstone before consuming donor equipment',()=>{
 const c=make(),gears=Array.from({length:3},()=>makeGear(c,'kiemTruc',0,'Synthetic QA',1000)),gem=REFINED[0].id;
 gears[1].artisan={gem,gemLevel:3,seal:0};gears[2].artisan={gem,gemLevel:1,seal:0};
 const before=c.inventory[gem];fuseGear(c,gears.map(g=>g.uid));
 assert.equal(c.inventory[gem],before+2);assert.equal(c.journey.gear.filter(g=>gears.includes(g)).length,1);assert(readSave(c));
});

test('EXP002 adversarial: dismantling upgraded legacy equipment refunds both socket systems',()=>{
 const c=make(),g=makeGear(c,'kiemTruc',0,'Synthetic QA',1000),gem=REFINED[0].id;
 g.artisan={gem,gemLevel:5,seal:1};g.gems=['gem_ruby_3'];const before=c.inventory[gem];
 dispose(c,[g.uid],'salvage',1000);assert.equal(c.inventory[gem],before+1);assert.equal(c.inventory.gem_ruby_3,1);assert(readSave(c));
});

test('EXP002 adversarial: the legacy inherit action cannot bypass the new equipment realm contract',()=>{
 const c=make(10,60),low=makeGear(c,'kiemTruc',0,'Synthetic QA',1000),highSpec=Object.values(GEAR).find(g=>g.slot==='weapon'&&g.stage>=25),high=makeGear(c,highSpec.id,0,'Synthetic QA',1000);
 high.plus=30;learnJob(c,'smith');const before=structuredClone(c);
 assert.throws(()=>outfit(c,'inherit',low.uid,high.uid));assert.deepEqual(c,before);
});

test('EXP002 adversarial: valid legacy inheritance still moves enhancement once without losing artisan sockets',()=>{
 const c=make(),from=makeGear(c,'kiemTruc',0,'Synthetic QA',1000),to=makeGear(c,'kiemTruc',0,'Synthetic QA',1000),gem=REFINED[0].id;
 learnJob(c,'smith');from.plus=10;from.artisan={gem,gemLevel:3,seal:0};to.artisan={gem:null,gemLevel:0,seal:2};
 const money=BigInt(c.stones);outfit(c,'inherit',to.uid,from.uid);
 assert.equal(to.plus,10);assert.equal(from.plus,0);assert.equal(BigInt(c.stones),money-20n);assert.equal(from.artisan.gem,gem);assert.equal(to.artisan.seal,2);assert(readSave(c));
 const settled=structuredClone(c);assert.throws(()=>outfit(c,'inherit',to.uid,from.uid));assert.deepEqual(c,settled);
});

test('EXP002 adversarial: legacy artisan actions cannot mutate companion gear or overwrite an unresolved reroll',()=>{
 for(const ownership of ['companion','reroll']){
  const c=make(),g=makeGear(c,'kiemTruc',0,'Synthetic QA',1000);learnJob(c,'smith');
  if(ownership==='companion'){
   acquireBeast(c,'beast_exclusive_3');identifyCompanionEgg(c);advanceCompanions(c,160000);hatchCompanion(c);equipCompanion(c,'beast','beast_exclusive_3',g.uid);
  }else{c.inventory.washStone=1;previewReroll(c,g.uid);}
  const before=structuredClone(c);assert.throws(()=>outfit(c,'reroll',g.uid));assert.deepEqual(c,before);assert(readSave(c));
 }
});

test('EXP002 adversarial: impossible artifact refinements, awakenings and spirits cannot be imported',()=>{
 for(const [field,value] of [['refine',25],['awakening',5],['spirit',10]]){
  const c=make();acquireArtifact(c,'artifact_sword_1');assignArtifact(c,'bound','artifact_sword_1');c.expansion.artifacts.owned.artifact_sword_1[field]=value;
  assert.throws(()=>readSave(c),field+' must respect prerequisite progression');
 }
});

test('EXP002 adversarial: future-realm artifacts and formations cannot be injected into an early save',()=>{
 const c=make(1);c.expansion.artifacts.owned.artifact_sword_6={level:1,refine:0,awakening:0,spirit:0};c.expansion.artifacts.slots.bound='artifact_sword_6';assert.throws(()=>readSave(c));
 const d=make(1);d.expansion.formations.owned.formation_combat_10={core:1,flags:[1,1,1,1]};d.expansion.formations.combat='formation_combat_10';assert.throws(()=>readSave(d));
});

test('EXP002 adversarial: a locked new equipment slot cannot bypass its realm gate through an imported loadout',()=>{
 const c=make(1),spec=Object.values(GEAR).find(g=>g.slot==='shoulder'),g=makeGear(c,spec.id,0,'Synthetic QA',1000);
 assert.throws(()=>equip(c,g.uid));c.journey.equipped.shoulder=g.uid;assert.throws(()=>readSave(c));
});

test('EXP002 adversarial: formation upgrades imported above the current realm limit are rejected',()=>{
 const c=make(2);acquireFormation(c,'formation_combat_1');c.expansion.formations.owned.formation_combat_1.core=25;assert.throws(()=>readSave(c));
});
