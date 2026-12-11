import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../dist/game/engine.js';
import * as s from '../dist/game/storage.js';
import * as levels from '../dist/game/realm-level.js';
import * as trade from '../dist/game/trades/state.js';
import {createR14BreakthroughFixture,normalizeR14FixtureOwner} from '../qa/r14-breakthrough-browser.js';

const T=Date.UTC(2026,11,11,9),api={e,s,levels,trade,stats:e.stats};

test('the exact browser fixtures reach novice/minor/marked-gate success and failure through the real owner',()=>{
 for(const kind of ['novice','minor','gate-success','gate-failure']){
  const c=createR14BreakthroughFixture(kind,api,T),before=structuredClone(c),quote=e.advanceInfo(c);
  assert.deepEqual(s.readSave(c),c);assert(quote.ready);
  const result=e.breakthrough(c,T),receipt=c.dao.breakthroughs.receipts[0];
  assert.equal(result,kind!=='gate-failure',kind);assert.equal(receipt.success,result);assert.equal(receipt.serial,1);
  assert.equal(BigInt(before.qi)-BigInt(c.qi),BigInt(receipt.spent.qi));assert.equal(BigInt(before.stones)-BigInt(c.stones),BigInt(receipt.spent.stones));
  if(kind.startsWith('gate-')){assert.deepEqual(receipt.spent.inputs,[{id:quote.id,count:1,pool:'graded',grade:3,mark:4}]);assert.deepEqual(c.trades.marks[quote.id][3],{5:1});}
  if(kind==='novice')assert.deepEqual(receipt.spent.inputs,[{id:'herb',count:1,pool:'counted',grade:null,mark:null}]);
  if(kind==='minor')assert.deepEqual(receipt.spent.inputs,[]);
  assert.deepEqual(s.readSave(c),c);assert.deepEqual(c.extensionForFuture,before.extensionForFuture);
 }
});

test('the browser automatic fixture stops after three same-time receipts and normalizes only clone owner identity',()=>{
 const whole=createR14BreakthroughFixture('novice',api,T);whole.training=true;whole.autoBreak=true;whole.inventory.herb=3;whole.inventory.mat01=0;
 const split=structuredClone(whole);split.id='r14-browser-partition-copy';
 for(const c of [whole,split])e.prepareBreakthrough(c,{expectedRevision:0},T);
 e.advance(whole,T+1000);for(const elapsed of [1,137,500,1000])e.advance(split,T+elapsed);
 const originals=[structuredClone(whole),structuredClone(split)];assert.deepEqual(normalizeR14FixtureOwner(whole),normalizeR14FixtureOwner(split));assert.deepEqual([whole,split],originals);
 for(const c of [whole,split]){assert.equal(c.realmLevel,3);assert.equal(c.dao.breakthroughs.serial,3);assert.equal(c.dao.breakthroughs.prepared,null);assert.equal(new Set(c.dao.breakthroughs.receipts.map(r=>r.id)).size,3);assert(c.dao.breakthroughs.receipts.every(r=>r.at===T&&r.spent.items.herb===1));assert.deepEqual(s.readSave(c),c);}
});
