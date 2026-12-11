import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readSave} from '../dist/game/storage.js';import {advance} from '../dist/game/engine.js';
import {learnJob,give} from '../dist/game/trades/state.js';
import {HERBS,ORES,REFINED,PETS,FORMATIONS,TALISMANS,TROPHIES,ORDERS,groups} from '../dist/game/trades/catalog.js';
import {startGather,stockNode,plant,fieldAction,formation,beast,antique,divine} from '../dist/game/trades/land.js';
import {auctionQuote,bid,claimAuction,listAuction,openOrders,orderQuote,deliver,offerList,quote,trade,trophy} from '../dist/game/trades/market.js';
import {command} from '../dist/game/trades/commands.js';import {makeGear,dispose} from '../dist/game/equipment.js';
import {outfit} from '../dist/game/trades/artisan.js';import {GEAR} from '../dist/game/items.js';
import {configureAuto} from '../dist/game/trades/time.js';import {stats} from '../dist/game/stats.js';
const raw=JSON.parse(fs.readFileSync('tests/fixtures/v0.3.0.json'));function setup(){const c=readSave(raw);c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='50000';for(const j of ['garden','formation','beast','appraise','divine','smith','talisman','alchemy'])learnJob(c,j);return c}
test('regional nodes exhaust and regrow, plants survive a capped absence and harvest only once',()=>{
 const c=setup(),id=HERBS[0].id;for(let i=0;i<5;i++){startGather(c,id);advance(c,c.lastAt+7000)}
 assert.equal(stockNode(c,id),0);assert.throws(()=>startGather(c,id));advance(c,c.lastAt+90000);assert(stockNode(c,id)>0);
 plant(c,0,id);fieldAction(c,0,'water');advance(c,c.lastAt+7*86400000,true);assert(c.trades.field[0].age>0);fieldAction(c,0,'harvest');assert.throws(()=>fieldAction(c,0,'harvest'));readSave(c);
});
test('array drains paid fuel, talismans share a cooldown and the first egg persists until tamed',()=>{
 const c=setup(),f=FORMATIONS[0],x=TALISMANS[0];give(c,f.id,1);give(c,x.id,2);
 formation(c,f.id,'place');formation(c,f.id,'fuel');formation(c,f.id,'toggle');const speed=stats(c).rate;advance(c,c.lastAt+600000);assert(!c.trades.array.active);assert(speed>stats(c).rate);
 command(c,'charm',{id:x.id},'first');assert.throws(()=>command(c,'charm',{id:x.id},'next'));assert(!command(c,'charm',{id:x.id},'first'));
 const pet=PETS[0].id;beast(c,pet,'egg');beast(c,pet,'identify');beast(c,pet,'incubate');advance(c,c.lastAt+200000,true);beast(c,pet,'tame');assert.throws(()=>beast(c,pet,'tame'));readSave(c);
});
test('sealed item and divination survive reload with no random reroll',()=>{
 const c=setup();antique(c,'find');const clone=readSave(c);antique(c,'reveal');antique(clone,'reveal');assert.deepEqual(c,clone);assert.throws(()=>antique(c,'reveal'));
 divine(c,'resource');assert.throws(()=>divine(c,'resource'));readSave(c);
});
test('gear upgrade, exchange of gems, bonded protection and spirit awakening',()=>{
 const c=setup(),g=makeGear(c,'kiemTruc',0,'Test',c.lastAt),gem=REFINED[0].id;give(c,gem,10);
 outfit(c,'socket',g.uid,gem);outfit(c,'polish',g.uid);outfit(c,'unsocket',g.uid);assert.equal(c.inventory[gem],9);g.locked=true;assert.throws(()=>outfit(c,'reroll',g.uid));
 const spec=Object.values(GEAR).find(g=>g.slot==='relic'),r=makeGear(c,spec.id,0,'Test',c.lastAt);outfit(c,'bond',r.uid);assert.throws(()=>dispose(c,[r.uid],'sell',c.lastAt));for(let i=0;i<4;i++)outfit(c,'feedRelic',r.uid);outfit(c,'awaken',r.uid);outfit(c,'feedSpirit',r.uid);readSave(c);
});
test('NPC finite stock, spread, expired order and single delivery',()=>{
 const c=setup(),id=offerList(c,'thanhVan')[0].id,q=quote(c,'thanhVan',id),money=BigInt(c.stones);trade(c,'thanhVan',id,q.stock);assert.throws(()=>trade(c,'thanhVan',id,1));trade(c,'thanhVan',id,q.stock,true);assert(BigInt(c.stones)<money);
 const o=openOrders(c,'thanhVan')[0],v=orderQuote(c,o.id);give(c,v.x.id,o.quantity,o.quality);deliver(c,o.id,v.cycle);assert.throws(()=>deliver(c,o.id,v.cycle));advance(c,c.lastAt+o.minutes*60000+1);assert.throws(()=>deliver(c,o.id,v.cycle));readSave(c);
});
test('winning, losing and outbid escrow settle exactly once through offline and save/load',()=>{
 for(const win of [true,false]){
  const c=setup(),q=auctionQuote(c),initial=BigInt(c.stones),amount=win?q.ceiling:q.minimum;
  bid(c,q.minimum,q.id);if(amount>q.minimum)bid(c,amount,q.id);assert.equal(BigInt(c.stones),initial-BigInt(amount));
  advance(c,c.lastAt+800000,true);const copy=readSave(c);claimAuction(c,q.id);claimAuction(copy,q.id);assert.deepEqual(c,copy);assert.throws(()=>claimAuction(c,q.id));
  assert.equal(win||q.minimum===q.ceiling?c.inventory[q.item]:Number(BigInt(c.stones)-initial),win||q.minimum===q.ceiling?1:0);
 }
 const c=setup(),id=HERBS[0].id;give(c,id,3,3);listAuction(c,id,3,9999);assert.equal(c.inventory[id],0);advance(c,c.lastAt+180000,true);claimAuction(c,c.trades.market.auctions[0].id);assert.equal(c.trades.qualities[id][3],3);readSave(c);
});
test('opt-in automated gathering respects reserves and bounded offline, claimed awards never repeat',()=>{
 const c=setup();configureAuto(c,{enabled:true,actions:['gather'],budget:0,reserve:0,target:2,recipe:null});advance(c,c.lastAt+7*86400000,true);const r=structuredClone(c);advance(c,c.lastAt,true);assert.deepEqual(c,r);assert(c.trades.counts.gather>0);readSave(c);
 const t=TROPHIES[0];c.trades.counts[t.counter]=t.target;trophy(c,t.id);assert.throws(()=>trophy(c,t.id));
});
test('invalid nested economy records and unsafe values are refused',()=>{
 for(const damage of [p=>p.poison=Infinity,p=>p.market.expense='-1',p=>p.queue.push({}),p=>p.nodes.fake={qty:9,at:0},p=>p.auto.actions=['oops'],p=>p.relic={uid:'gone',level:100}]){
  const c=setup();damage(c.trades);assert.throws(()=>readSave(c));
 }
});
