import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {GOODS} from '../dist/game/items.js';
import * as bag from '../dist/game/bag.js';
import {makeGear,equip,dispose,sellStack,saleValue} from '../dist/game/equipment.js';
import {give} from '../dist/game/trades/state.js';
import {readSave} from '../dist/game/storage.js';
import {economicAssetValue,enableEconomyObservation} from '../dist/game/pham-gioi/economy-observations.js';
import {renderPackageC} from '../dist/ui/pham-gioi-package-c.js';

const T=1740000000000;
function make(){
 const c=createCharacter({name:'Inventory value QA',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'inventory-value'},T);
 for(const id of Object.keys(c.inventory))c.inventory[id]=0;
 return c;
}
function estimate(c){return bag.inventorySaleEstimate(c);}

test('inventory sale estimate agrees with canonical stack and gear sale receipts',()=>{
 const c=make();give(c,'hpPill',3);give(c,'mpPill',2);
 const g=makeGear(c,'kiemTruc',2,'QA',T);g.plus=3;g.refine=2;
 const before=structuredClone(c),value=estimate(c),sold=structuredClone(c);
 assert.equal(value.stacks,String(3*GOODS.hpPill.price+2*GOODS.mpPill.price));
 assert.equal(value.gear,String(saleValue(g)));
 for(const row of value.rows.filter(x=>x.kind==='stack'))sellStack(sold,row.id,row.quantity,T);
 dispose(sold,value.rows.filter(x=>x.kind==='gear').map(x=>x.id),'sell',T);
 assert.equal(BigInt(sold.stones)-BigInt(c.stones),BigInt(value.total));
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),c);readSave(sold);
});

test('plain, quality and marked lots are counted once at their actual bag sale price',()=>{
 const c=make();give(c,'hpPill',2);give(c,'hpPill',3,4);give(c,'hpPill',2,4,2);
 const value=estimate(c),sold=structuredClone(c),lots=bag.bagRows(c).filter(x=>x.id==='hpPill').map(x=>({id:x.id,grade:x.grade,mark:x.mark,n:x.n,amount:x.n*GOODS[x.id].price}));
 assert.equal(lots.length,3);assert.equal(value.rows.filter(x=>x.id==='hpPill').length,1);
 assert.equal(value.total,String(7*GOODS.hpPill.price));
 assert.equal(bag.sellLots(sold,lots),BigInt(value.total));
 assert.equal(sold.inventory.hpPill,0);readSave(sold);
});

test('locked, favorite, breakthrough and all canonical gear protections are excluded separately',()=>{
 const c=make();give(c,'hpPill',3);give(c,'mpPill',2);give(c,'bodyPill',1);
 bag.markItem(c,'hpPill','locked',true);bag.markItem(c,'mpPill','favorite',true);
 const gears=Array.from({length:7},()=>makeGear(c,'kiemTruc',0,'QA',T));
 gears[0].locked=true;bag.markItem(c,gears[1].uid,'favorite',true);gears[2].protected=true;
 equip(c,gears[3].uid);c.dao.builds=[{gear:{weapon:gears[4].uid}}];
 c.ownerEquipment={version:1,revision:0,loadouts:{'pet/qa':{claw:gears[5].uid}},receipts:[]};
 c.trades.relic={uid:gears[6].uid};
 const before=structuredClone(c),value=estimate(c);
 assert.equal(value.total,'0');assert.equal(value.rows.length,0);assert.equal(value.excluded.length,10);
 assert.ok(value.excluded.every(x=>x.reason==='protected'));assert.deepEqual(c,before);
});

test('unknown catalog entries are listed without inventing prices or crediting the wallet',()=>{
 const c=make();c.inventory.futureCatalogItem=7;c.inventory.constructor=4;c.inventory.hpPill=2;
 const future=makeGear(c,'kiemTruc',0,'QA',T);future.base='futureGear';
 const before=structuredClone(c),value=estimate(c);
 assert.equal(value.total,String(2*GOODS.hpPill.price));
 assert.deepEqual(value.excluded.map(x=>[x.id,x.reason,x.quantity]),[['futureCatalogItem','unknown',7],['constructor','unknown',4],[future.uid,'unknown',1]]);
 assert.ok(value.excluded.every(x=>!Object.hasOwn(x,'amount')));assert.deepEqual(c,before);
});

test('inventory totals stay exact with maximum stacks and a very large unrelated wallet',()=>{
 const c=make();c.stones='9'.repeat(120);let expected=0n;
 for(const [id,item] of Object.entries(GOODS))if(!bag.protectedStack(c,id)){c.inventory[id]=999999999;expected+=999999999n*BigInt(item.price);}
 const before=structuredClone(c),value=estimate(c);
 assert.equal(value.total,String(expected));assert.equal(value.gear,'0');assert.deepEqual(c,before);readSave(c);
});

test('resource UI shows the estimate and escaped exclusions without changing book value or observations',()=>{
 const c=make();c.inventory.hpPill=3;bag.markItem(c,'hpPill','locked',true);c.inventory['future<img src=x>']=7;
 enableEconomyObservation(c);const book=economicAssetValue(c),before=structuredClone(c),html=renderPackageC(c);
 assert.match(html,/Ước tính giá bán kho đồ/);assert.match(html,/Chưa có trong danh mục/);
 assert.match(html,/Được bảo vệ hoặc đang sử dụng/);assert.match(html,/future&lt;img src=x&gt;/);
 assert.doesNotMatch(html,/<img src=x>/);assert.match(html,/data-inventory-sale-value="0"/);
 assert.deepEqual(economicAssetValue(c),book);assert.deepEqual(c,before);
});

test('sale estimate renders on legacy resources without starting economy observation',()=>{
 const c=make(),before=structuredClone(c),html=renderPackageC(c);
 assert.match(html,/Ước tính giá bán kho đồ/);assert.match(html,/Chưa có vật phẩm đủ điều kiện bán/);
 assert.equal(c.phamGioi,undefined);assert.deepEqual(c,before);
});
