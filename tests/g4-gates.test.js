import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advanceInfo} from '../dist/game/engine.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {RECIPES} from '../dist/game/trades/production.js';
import {catalog} from '../dist/game/trades/catalog.js';
import {offerList,quote} from '../dist/game/trades/market.js';
import {AREAS} from '../dist/game/world.js';
import {deposits} from '../dist/game/trades/land.js';
test('G4: exactly eight major gates require pills; all 600 positions retain reachable recipes and merchant supply',()=>{
const expected=new Map([[2,'foundationGatePill'],[3,'goldCorePill'],[4,'nascentSoulPill'],[5,'soulGatePill'],[6,'voidGatePill'],[7,'unityGatePill'],[8,'greatVehiclePill'],[9,'thunderGatePill']]);
const observed=[];
for(let r=1;r<=10;r++)for(let l=1;l<=60;l++){
const c=createCharacter({name:'QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'QA',talent:'minh',seed:'g4',difficulty:'normal'},1000);
c.stage=stageForLevel(r,l);c.realmLevel=l;
const a=advanceInfo(c);assert.equal(a.required,l===60&&expected.has(r),'required gate at '+r+'/'+l);
if(!a.required){assert.equal(a.id,null,'nonmandatory transition has no default pill barrier');continue}
assert.equal(a.id,expected.get(r));observed.push([r,a.id]);
const recipe=RECIPES['brew_'+a.id];assert(recipe&&recipe.stage<=c.stage,a.id);
for(const id of Object.keys(recipe.input)){assert(catalog[id].stage<=c.stage,id);assert(Object.values(AREAS).some(area=>{c.journey.area=area.id;return area.stage<=c.stage&&deposits(c).some(x=>x.id===id)}),id);}
assert(offerList(c,'thanhVan').some(x=>x.id===a.id));const q=quote(c,'thanhVan',a.id);assert(q.stock>0&&q.cost>0);
}assert.deepEqual(observed,[...expected]);
});

test('optional late-phase pills stay optional when the player enables them',()=>{
 for(let r=5;r<=10;r++)for(const level of [40,50]){
  const c=createCharacter({name:'QA',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'QA',talent:'minh',seed:'g4-optional',difficulty:'normal'},1000);
  c.stage=stageForLevel(r,level);c.realmLevel=level;c.breakPlan={optionalPill:true};
  const a=advanceInfo(c);assert.equal(a.required,false);assert(a.id&&a.chance>0&&a.grade===0);
 }
});
