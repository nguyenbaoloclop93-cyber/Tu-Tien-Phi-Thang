import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,stats} from '../dist/game/engine.js';
import {RECIPES,obtain,learn,preview,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {PILLS} from '../dist/game/trades/catalog.js';
import {offerList,quote,trade} from '../dist/game/trades/market.js';
import {readSave} from '../dist/game/storage.js';
const make=stage=>{const c=createCharacter({name:'QA',avatar:'son',gender:'Nam',origin:'thuong',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'g4-true-workflow'},1740000000000);c.stage=stage;c.realmLevel=60;c.stones='20000';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;learnJob(c,'alchemy');return c};
test('G4: mandatory realm-gate formula is learnable, crafted and claim-once with actual game APIs',()=>{
 for(const p of PILLS.filter(x=>x.kind==='break'&&x.stage>=8&&x.stage<40)){
  const c=make(p.stage),id='brew_'+p.id,r=RECIPES[id];
  assert.equal(r.stage,p.stage,id);assert.equal(r.source,'Thương hội',id);
  const before=BigInt(c.stones);obtain(c,id);assert(BigInt(c.stones)<before);assert(c.trades.plans[id]);learn(c,id);assert(c.trades.learned[id]);
  assert(offerList(c,'thanhVan').some(x=>x.id===p.id));assert(quote(c,'thanhVan',p.id).stock>0);
  assert.equal(preview(c,id).eligible,r.rank===0&&r.tool<=1);
  // Skill/material fixtures are explicit and NOT a natural-economy completion claim.
  c.trades.jobs.alchemy.xp=6000;c.trades.jobs.alchemy.tool=9;
  for(const [material,n] of Object.entries(r.input))give(c,material,n,2);
  assert.equal(preview(c,id).eligible,true,id);
  const old=structuredClone(c.inventory),balance=BigInt(c.stones);
  enqueueJob(c,id,1);const z=c.trades.queue[0];
  for(const [item,n] of Object.entries(r.input))assert.equal(c.inventory[item],old[item]-n);
  assert(BigInt(c.stones)<balance);
  const restored=readSave(JSON.parse(JSON.stringify(c)));
  stepJob(c,z.ms);stepJob(restored,z.ms);
  assert(['COMPLETED','FAILED'].includes(c.trades.queue[0].status));
  queueAction(c,z.id,'claim');queueAction(restored,z.id,'claim');
  assert.deepEqual(restored,c);assert.throws(()=>queueAction(c,z.id,'claim'));
 }
});
test('G4: real merchant purchase consumes correct funds/stock and refuses oversell',()=>{
 const c=make(8),id='foundationGatePill',q=quote(c,'thanhVan',id),before=BigInt(c.stones);
 trade(c,'thanhVan',id,1,false,q.day);
 assert.equal(c.inventory[id],1);assert.equal(BigInt(c.stones),before-BigInt(q.cost));
 assert.equal(quote(c,'thanhVan',id).stock,q.stock-1);
 assert.throws(()=>trade(c,'thanhVan',id,q.stock,false,q.day));
});