import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {JOBS,learnJob,give,take} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,preview} from '../dist/game/trades/production.js';
import {HERBS,FORMATIONS} from '../dist/game/trades/catalog.js';
import {plant,formation} from '../dist/game/trades/land.js';
import {openOrders,orderQuote} from '../dist/game/trades/market.js';
import {configureAuto,tickTrades} from '../dist/game/trades/time.js';
import {command} from '../dist/game/trades/commands.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {configureResourceReserves,saveResourceGoal,removeResourceGoal,resourcePolicy,productionTargetQuote} from '../dist/game/pham-gioi/resources.js';

const T=1796967600000,recipe='brew_hpPill';
function setup(action='craft'){
 const c=createCharacter({name:'QA shared reserves',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'shared-trade-reserves'},T);
 c.stage=37;c.realmLevel=migratedLevel(37);c.stones='10000';c.training=false;
 for(const job of Object.keys(JOBS)){learnJob(c,job);c.trades.jobs[job].xp=3000;c.trades.jobs[job].tool=5;}
 c.journey.mp=stats(c).mana;const r=RECIPES[recipe];
 for(const [id,n] of Object.entries(r.input))give(c,id,n*4,2);
 obtain(c,recipe);learn(c,recipe);
 configureAutomation(c,{enabled:false,budget:{reservePercent:0,reserveStones:'0',protectBreakthrough:false}},T);
 configureAuto(c,{enabled:true,actions:[action],budget:1000,reserve:0,target:20,recipe});
 return {c,r,item:Object.keys(r.input)[0]};
}
const minute=(c,offline)=>tickTrades(c,offline?75000:60000,offline);
function idleReference(c,run){
 const idle=structuredClone(c),actions=[...idle.trades.auto.actions];idle.trades.auto.actions=[];run(idle);idle.trades.auto.actions=actions;return idle;
}
function reserve(c,item,kind){
 if(kind==='global currency')configureResourceReserves(c,{stones:c.stones,items:{}},c.lastAt);
 if(kind==='global item')configureResourceReserves(c,{stones:'0',items:{[item]:c.inventory[item]}},c.lastAt);
 if(kind==='named fund')saveResourceGoal(c,{name:'Giữ nguyên liệu đã dành',stones:'0',items:{[item]:c.inventory[item]},priority:100},c.lastAt);
 if(kind==='OPT item')configureAutomation(c,{budget:{itemReserve:{[item]:c.inventory[item]}}},c.lastAt);
 if(kind==='OPT currency')configureAutomation(c,{budget:{reserveStones:c.stones}},c.lastAt);
 if(kind==='OPT percentage')configureAutomation(c,{budget:{reservePercent:100}},c.lastAt);
}

for(const kind of ['global currency','global item','named fund','OPT item','OPT currency','OPT percentage'])for(const offline of [false,true]){
 test(`legacy trade AUTO respects ${kind} through actual ${offline?'offline':'online'} advance with full rejected-state parity`,()=>{
  const {c,item}=setup();reserve(c,item,kind);assert.deepEqual(readSave(c),c);
  assert.equal(productionTargetQuote(c,recipe,20).available,false,'the existing canonical production quote enforces this same policy');
  const run=z=>advance(z,T+(offline?75000:60000),offline),idle=idleReference(c,run);
  run(c);assert.deepEqual(c,idle,'only normal elapsed-time progress may persist; no escrow, fee, MP, serial, receipt or item debit');assert.equal(c.trades.queue.length,0);assert.deepEqual(readSave(c),c);
 });
}

test('AUTO may spend exactly the unreserved surplus without changing rates, costs or original protection rules',()=>{
 for(const offline of [false,true]){
  const {c,r,item}=setup(),q=preview(c,recipe),before=structuredClone(c);
  configureResourceReserves(c,{stones:String(BigInt(c.stones)-BigInt(q.fee)),items:{[item]:c.inventory[item]-r.input[item]}},T);
  minute(c,offline);assert.equal(c.trades.queue.length,1);assert.equal(c.inventory[item],before.inventory[item]-r.input[item]);assert.equal(c.stones,String(BigInt(before.stones)-BigInt(q.fee)));assert.equal(c.trades.auto.spent,q.fee);assert.deepEqual(readSave(c),c);
 }
});

test('the shared reserve guard applies to plant, order, buy and fuel debits, including an order that earns currency',()=>{
 for(const action of ['plant','order','buy','fuel']){
  const {c}=setup(action);let item;
  if(action==='plant'){item=HERBS[0].id;give(c,item,4,2);}
  if(action==='order'){const o=openOrders(c,'thanhVan').find(o=>o.category==='herb'),q=orderQuote(c,o.id);item=q.x.id;give(c,item,o.quantity+4,o.quality);}
  if(action==='buy'){const id=Object.keys(RECIPES[recipe].input)[0];take(c,id,c.inventory[id]);}
  if(action==='fuel'){const id=FORMATIONS[0].id;give(c,id,1);formation(c,id,'place');}
  configureResourceReserves(c,{stones:item?'0':c.stones,items:item?{[item]:c.inventory[item]}:{}},T);assert.deepEqual(readSave(c),c);
  const idle=idleReference(c,z=>minute(z,true));minute(c,true);assert.deepEqual(c,idle,action+' must reject its complete draft');assert.deepEqual(readSave(c),c);
 }
});

test('free AUTO harvesting still credits its existing output when the wallet and existing stack are reserved',()=>{
 const {c}=setup('harvest'),item=HERBS[0].id;give(c,item,1);plant(c,0,item);c.trades.field[0].age=c.trades.field[0].ms;
 configureResourceReserves(c,{stones:c.stones,items:{[item]:c.inventory[item]}},T);
 const money=c.stones,owned=c.inventory[item];assert.deepEqual(readSave(c),c);minute(c,false);
 assert.equal(c.stones,money);assert(c.inventory[item]>owned);assert.equal(c.trades.field[0],null);assert.equal(c.trades.auto.spent,0);assert.deepEqual(readSave(c),c);
});

test('paused AUTO stays idle; releasing an existing named fund and resuming permits one canonical debit',()=>{
 const {c,item}=setup(),fund=saveResourceGoal(c,{name:'Dành nguyên liệu',items:{[item]:c.inventory[item]}},T);
 configureAuto(c,{...c.trades.auto,enabled:false});minute(c,false);assert.equal(c.trades.queue.length,0);
 removeResourceGoal(c,fund.id,c.lastAt);const loaded=readSave(c),q=preview(loaded,recipe);
 minute(loaded,false);assert.equal(loaded.trades.queue.length,0);configureAuto(loaded,{...loaded.trades.auto,enabled:true});
 const stones=BigInt(loaded.stones);minute(loaded,false);assert.equal(loaded.trades.queue.length,1);assert.equal(BigInt(loaded.stones),stones-BigInt(q.fee));assert.deepEqual(readSave(loaded),loaded);
});

test('offline settlement respects the resource floor after reload and replaying the same settlement pays no new fee',async()=>{
 const {c,item}=setup();configureResourceReserves(c,{stones:'0',items:{[item]:c.inventory[item]}},T);
 let stored=readSave(c);const edit=async(_id,fn)=>{const draft=readSave(stored),result=fn(draft);stored=readSave(draft);return result;};
 await settleSlot(edit,c.id,T+75000,true);assert.equal(stored.trades.queue.length,0);const before=structuredClone(stored);
 await settleSlot(edit,c.id,T+75000,true);assert.deepEqual(stored,before);
 configureResourceReserves(stored,{stones:'0',items:{}},stored.lastAt);const paidBefore=BigInt(stored.stones),fee=preview(stored,recipe).fee;
 await settleSlot(edit,c.id,T+150000,true);assert.equal(stored.trades.queue.length,1);assert.equal(BigInt(stored.stones),paidBefore-BigInt(fee));
 const once=structuredClone(stored);await settleSlot(edit,c.id,T+150000,true);assert.deepEqual(stored,once);assert.deepEqual(readSave(stored),stored);
});

test('explicit manual queue commands retain their existing costs and once-only receipt even with an AUTO reserve',()=>{
 const {c,r,item}=setup(),q=preview(c,recipe);configureResourceReserves(c,{stones:c.stones,items:{[item]:c.inventory[item]}},T);
 assert.equal(resourcePolicy(c).availableStones,'0');assert.deepEqual(readSave(c),c);const before=structuredClone(c);
 assert.equal(command(c,'queue',{id:recipe,n:1,arg:'auto'},'explicit-reserved-craft'),true);
 assert.equal(c.trades.queue.length,1);assert.equal(BigInt(c.stones),BigInt(before.stones)-BigInt(q.fee));assert.equal(c.inventory[item],before.inventory[item]-r.input[item]);assert.deepEqual(readSave(c),c);
 const once=structuredClone(c);assert.equal(command(c,'queue',{id:recipe,n:1,arg:'auto'},'explicit-reserved-craft'),false);assert.deepEqual(c,once);
});
