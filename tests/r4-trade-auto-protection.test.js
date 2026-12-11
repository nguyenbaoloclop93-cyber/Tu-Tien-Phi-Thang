import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {stats} from '../dist/game/stats.js';
import {JOBS,learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn} from '../dist/game/trades/production.js';
import {HERBS,FORMATIONS} from '../dist/game/trades/catalog.js';
import {openOrders,orderQuote} from '../dist/game/trades/market.js';
import {formation} from '../dist/game/trades/land.js';
import {configureAuto,tickTrades} from '../dist/game/trades/time.js';
import {command} from '../dist/game/trades/commands.js';

function fixture(){
 const c=readSave(JSON.parse(fs.readFileSync('tests/fixtures/v0.3.0.json')));
 c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='10000';
 for(const job of Object.keys(JOBS)){learnJob(c,job);c.trades.jobs[job].xp=3000;c.trades.jobs[job].tool=5;}
 c.journey.mp=stats(c).mana;
 return c;
}
function setup(action){
 const c=fixture();let item,recipe=null;
 if(action==='craft'){
  recipe='brew_hpPill';const r=RECIPES[recipe];
  for(const [id,n] of Object.entries(r.input))give(c,id,n*4,2);
  obtain(c,recipe);learn(c,recipe);item=Object.keys(r.input)[0];
 }else if(action==='order'){
  const order=openOrders(c,'thanhVan').find(o=>o.category==='herb');
  assert(order);item=orderQuote(c,order.id).x.id;give(c,item,order.quantity+4,order.quality);
 }else if(action==='plant'){
  item=HERBS[0].id;give(c,item,4,2);
 }
 configureAuto(c,{enabled:true,actions:[action],budget:1000,reserve:0,target:20,recipe});
 return {c,item};
}
function protect(c,id,flag,on=true){
 const map=flag==='favorite'?c.trades.favorite:flag==='bagStars'?(c.journey.bagStars??={}):c.journey.locked;
 if(on)map[id]=true;else delete map[id];
}
function economy(c){
 return structuredClone({inventory:c.inventory,stones:c.stones,mp:c.journey.mp,seed:c.seed,rng:c.rng,
  qualities:c.trades.qualities,marks:c.trades.marks,queue:c.trades.queue,
  field:c.trades.field,serial:c.trades.serial,market:c.trades.market,
  jobs:c.trades.jobs,counts:c.trades.counts,revision:c.trades.revision,
  receipts:c.trades.receipts,spent:c.trades.auto.spent});
}
const minute=(c,offline)=>tickTrades(c,offline?75000:60000,offline);

for(const action of ['craft','order','plant'])for(const offline of [false,true]){
 test(`AUTO ${action} protects both favorite stores and locked stacks ${offline?'offline':'online'}`,()=>{
  for(const flag of ['favorite','bagStars','locked']){
   const {c,item}=setup(action);protect(c,item,flag);const before=economy(c);
   minute(c,offline);
   assert.deepEqual(economy(c),before,`${flag} must reject the whole draft transaction`);
   const restored=readSave(JSON.parse(JSON.stringify(c)));protect(restored,item,flag,false);
   const quantity=restored.inventory[item];minute(restored,offline);
   assert(restored.inventory[item]<quantity,'Removing protection restores a legitimate opt-in action');
   readSave(restored);
  }
 });
}

test('AUTO craft keeps reserves and budgets; untouched input does not create a receipt or escrow',()=>{
 for(const constraint of ['budget','reserve']){
  const {c,item}=setup('craft');
  configureAuto(c,{...c.trades.auto,budget:constraint==='budget'?0:1000,reserve:constraint==='reserve'?c.inventory[item]:0});
  const before=economy(c);minute(c,false);assert.deepEqual(economy(c),before);
 }
 const {c,item}=setup('craft'),copy=structuredClone(c),before=c.inventory[item];
 minute(c,false);tickTrades(copy,30000,false);tickTrades(copy,30000,false);
 assert.deepEqual(c,copy);assert(c.inventory[item]<before);assert.equal(c.trades.queue.length,1);
 const once=economy(c);tickTrades(c,0,false);assert.deepEqual(economy(c),once,'Zero elapsed time cannot replay a debit');
});

test('AUTO fuel remains currency-budgeted and does not mistake owned favorite assets for consumed inputs',()=>{
 for(const [budget,reserve,allowed] of [[0,0,false],[1000,10000,false],[4,0,true]]){
  const c=fixture(),id=FORMATIONS[0].id;give(c,id,2);formation(c,id,'place');protect(c,id,'favorite');
  configureAuto(c,{enabled:true,actions:['fuel'],budget,reserve,target:1,recipe:null});
  const before=BigInt(c.stones),inventory=structuredClone(c.inventory),receipts=[...c.trades.receipts];
  minute(c,true);
  assert.equal(BigInt(c.stones),before-(allowed?4n:0n));assert.equal(c.trades.auto.spent,allowed?4:0);
  assert.equal(c.trades.array.fuel>0,allowed);assert.deepEqual(c.inventory,inventory);assert.deepEqual(c.trades.receipts,receipts);
  if(allowed){const once=economy(c);minute(c,true);assert.deepEqual(economy(c),once,'A fueled array is not charged again');}
  readSave(c);
 }
});

test('AUTO refuses rare-quality consumption atomically online and offline; manual crafting stays explicit',()=>{
 for(const offline of [false,true])for(const grade of [4,5])for(const low of [0,1]){
  const {c,item}=setup('craft'),total=c.inventory[item];
  c.trades.qualities[item]={...(low?{2:low}:{}),[grade]:total-low};
  const before=economy(c);minute(c,offline);
  assert.deepEqual(economy(c),before,'No serial, RNG, resources, receipt or partial low-grade debit may escape');
  const restored=readSave(JSON.parse(JSON.stringify(c))),rareBefore=restored.trades.qualities[item][grade];
  assert(command(restored,'queue',{id:'brew_hpPill',n:1,arg:'auto'},'manual-rare-'+grade));
  assert.equal(restored.trades.queue.length,1);assert(restored.trades.qualities[item][grade]<rareBefore);
  const applied=economy(restored);assert.equal(command(restored,'queue',{id:'brew_hpPill',n:1,arg:'auto'},'manual-rare-'+grade),false);
  assert.deepEqual(economy(restored),applied,'Manual receipt remains once-only');readSave(restored);
 }
});

test('AUTO uses sufficient ordinary lots in a mixed stack and preserves both rare grades',()=>{
 for(const ordinary of [0,1,2,3])for(const offline of [false,true]){
  const {c,item}=setup('craft'),required=RECIPES.brew_hpPill.input[item],total=c.inventory[item];
  c.trades.qualities[item]={[ordinary]:required,4:1,5:total-required-1};
  const rare={4:c.trades.qualities[item][4],5:c.trades.qualities[item][5]};
  minute(c,offline);assert.equal(c.trades.queue.length,1);assert.equal(c.inventory[item],total-required);
  assert.equal(c.trades.qualities[item][ordinary]||0,0);
  for(const q of [4,5])assert.equal(c.trades.qualities[item][q],rare[q]);
  readSave(c);
 }
});

test('AUTO order and planting apply the same rare-lot guard without debiting rewards, fees or inputs',()=>{
 for(const action of ['order','plant'])for(const grade of [4,5]){
  const {c,item}=setup(action);c.trades.qualities[item]={[grade]:c.inventory[item]};
  const before=economy(c);minute(c,true);assert.deepEqual(economy(c),before);readSave(c);
 }
});
