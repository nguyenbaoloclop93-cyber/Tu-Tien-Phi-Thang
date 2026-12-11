import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {catalog} from '../dist/game/trades/catalog.js';
import {offerList,quote} from '../dist/game/trades/market.js';
import {AREAS} from '../dist/game/world.js';
import {deposits} from '../dist/game/trades/land.js';
test('G4: all 8 mandatory major gates have timely recipe, reachable material deposits and shop quotes',()=>{
let count=0;
for(let r=1;r<=10;r++)for(const l of [40,50,60]){
const c=createCharacter({name:'QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'QA',talent:'minh',seed:'g4',difficulty:'normal'},1000);
c.stage=stageForLevel(r,l);c.realmLevel=l;
const a=advanceInfo(c);if(l!==60)assert.equal(a.required,false,'Phase gates stay optional under R2');if(!a.required)continue;count++;
const recipe=RECIPES['brew_'+a.id];assert(recipe&&recipe.stage<=c.stage,a.id);
for(const id of Object.keys(recipe.input)){assert(catalog[id].stage<=c.stage,id);assert(Object.values(AREAS).some(area=>{c.journey.area=area.id;return area.stage<=c.stage&&deposits(c).some(x=>x.id===id)}),id);}
assert(offerList(c,'thanhVan').some(x=>x.id===a.id));const q=quote(c,'thanhVan',a.id);assert(q.stock>0&&q.cost>0);
}assert.equal(count,8);
});

test('optional phase pills never block progression when the player has none',()=>{
 for(let realm=5;realm<=10;realm++)for(const level of [40,50]){
  const c=createCharacter({name:'QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'QA',talent:'minh',seed:'optional-gate',difficulty:'normal'},1000);
  Object.assign(c,{stage:stageForLevel(realm,level),realmLevel:level,failures:10});
  c.breakPlan={optionalPill:true};
  const gate=advanceInfo(c);
  assert.ok(gate.id,'The optional pill remains a player choice');
  assert.equal(gate.required,false);
  assert.equal(gate.grade,0);
  c.qi=String(gate.need);c.stones=String(gate.cost);
  const inventory=structuredClone(c.inventory);
  assert.equal(advanceInfo(c).ready,true,realm+'/'+level+' needs no optional pill');
  assert.equal(breakthrough(c,1001),true);
  assert.equal(c.realmLevel,level+1);
  assert.deepEqual(c.inventory,inventory);
 }
});
