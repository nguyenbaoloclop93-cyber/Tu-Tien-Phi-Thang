import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {readSave} from '../dist/game/storage.js';
import {formatN} from '../dist/game/data.js';
import {GOODS} from '../dist/game/items.js';
import {protectedStack} from '../dist/game/bag.js';
import {catalog,GUILDS,CLUES} from '../dist/game/trades/catalog.js';
import {give} from '../dist/game/trades/state.js';
import {quote,saleTotal,saleUnitPrice,trade,offerList,PERIOD} from '../dist/game/trades/market.js';
import {command} from '../dist/game/trades/commands.js';
import {configureAutomation} from '../dist/game/optimization/state.js';
import {resourcePolicy,configureResourceReserves,saveResourceGoal,cappedTradeQuote,executeCappedTrade} from '../dist/game/pham-gioi/resources.js';
import {economicAssetValue} from '../dist/game/pham-gioi/economy-observations.js';
import {inventorySaleEstimate} from '../dist/game/pham-gioi/inventory-value.js';
import {tradeView,tradeScreen} from '../dist/ui/trade-views.js';
import {inventoryValueCharacter,inventoryValuePills,frozenTree} from './helpers/inventory-value-fixture.js';

const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const raw=fs.readFileSync(new URL('./fixtures/site-inventory-value-before.json.gz',import.meta.url));
assert.equal(hash(raw),'411b31451c2a6850dc062bd313988c0ab30a9e8d06fed058e8be07ce6e5d499a');
const decoded=zlib.gunzipSync(raw);assert.equal(hash(decoded),'64db26d9786d6746e06abafb45474b955741e117e23d2d2fab6004c935bc7484');
const before=frozenTree(JSON.parse(decoded));
const valid=c=>assert.deepEqual(readSave(c),c);
function account(x){return BigInt(x.included.quantity)+Object.values(x.excluded).reduce((n,v)=>n+BigInt(v.quantity),0n);}
function mixed(){
 const c=inventoryValueCharacter();give(c,'rootPill',2);
 for(let grade=0;grade<=5;grade++)give(c,'rootPill',2,grade,grade===0?0:grade+2);
 return c;
}
function render(c,guild='thanhVan',market='trade'){return tradeView(c,{trade:{...tradeScreen(),guild,market}},true);}

test('all 2,724 frozen quotes and 19,068 unit prices keep their pre-extraction rounding and guild/period behavior',()=>{
 assert.equal(before.baseSha,'15ff5b16cb0ed98dada6617830829379fdfa58fd');assert.equal(before.quoteRows.length,2724);
 for(const row of before.quoteRows){
  const c=inventoryValueCharacter();c.trades.clock=row.period*PERIOD;
  assert.deepEqual(quote(c,row.guild,row.id),row.quote);
  for(const [index,grade] of [null,0,1,2,3,4,5].entries())assert.equal(saleUnitPrice(row.quote.bid,grade),row.unitPrices[index]);
 }
});
test('84 frozen canonical sales retain every gameplay, quality, mark, RNG, reputation and history field',()=>{
 assert.equal(before.transactions.length,84);
 for(const row of before.transactions){
  const c=structuredClone(row.before);valid(c);assert.deepEqual(quote(c,row.guild,row.id),row.quote);
  assert.equal(String(saleTotal(c,row.id,row.n,row.quote.bid)),row.payout);
  trade(c,row.guild,row.id,row.n,true,row.quote.day);valid(c);assert.deepEqual(c,row.after);
 }
});

for(const guild of GUILDS)test('quoted surplus matches actual capped payout and exact low-first lots at '+guild.id,()=>{
 const c=mixed();configureResourceReserves(c,{stones:'0',items:{rootPill:7}},c.lastAt);valid(c);
 const snapshot=structuredClone(c),x=inventorySaleEstimate(frozenTree(c),guild.id),request={guild:guild.id,id:'rootPill',target:0,side:'sell'},q=cappedTradeQuote(c,request);
 assert.equal(q.n,7);assert.equal(x.total,q.total);assert.equal(x.included.quantity,'7');assert.equal(x.excluded.reserved.quantity,'7');assert.equal(account(x),14n);assert.deepEqual(c,snapshot);
 const sold=structuredClone(c),money=BigInt(sold.stones);executeCappedTrade(sold,request,q.token,sold.lastAt);valid(sold);
 assert.equal(BigInt(sold.stones)-money,BigInt(x.total));assert.equal(sold.inventory.rootPill,7);
 assert.deepEqual(sold.trades.qualities.rootPill,{2:1,3:2,4:2,5:2});assert.deepEqual(sold.trades.marks.rootPill,{2:{4:1},3:{5:2},4:{6:2},5:{7:2}});
 assert.equal(sold.rng,c.rng);assert.equal(sold.trades.revision,c.trades.revision+1);assert.deepEqual(resourcePolicy(sold).items,resourcePolicy(c).items);
});

test('locked, trade favorite and bag-star stacks are excluded once even when also fully reserved',()=>{
 for(const flag of ['locked','favorite','bagStars']){
  const c=inventoryValuePills(4,8),map=flag==='locked'?c.journey.locked:flag==='favorite'?c.trades.favorite:(c.journey.bagStars??={});map.hpPill=true;
  configureResourceReserves(c,{stones:'0',items:{hpPill:8}},c.lastAt);valid(c);const snapshot=structuredClone(c),x=inventorySaleEstimate(frozenTree(c),'bachThao');
  assert.equal(x.total,'0');assert.deepEqual(x.excluded.protected,{stacks:1,quantity:'8'});assert.equal(x.excluded.reserved.quantity,'0');assert.equal(account(x),8n);
  assert.equal(cappedTradeQuote(c,{guild:'bachThao',id:'hpPill',target:0,side:'sell'}).n,0);assert.deepEqual(c,snapshot);
 }
});
test('inherent breakthrough-input and treasure protection comes from the existing owner, not from a new type list',()=>{
 const c=inventoryValueCharacter(),gate=Object.values(catalog).find(x=>x.kind==='break'),treasure=Object.values(catalog).find(x=>x.category==='treasure');
 const material=Object.values(catalog).find(x=>x.category==='herb'&&protectedStack(c,x.id));assert(gate&&treasure&&material);
 for(const x of [gate,treasure,material])give(c,x.id,3,2);valid(c);
 const x=inventorySaleEstimate(c,'tuHai');assert.equal(x.total,'0');assert.deepEqual(x.excluded.protected,{stacks:3,quantity:'9'});assert.equal(account(x),9n);
 for(const item of [gate,treasure,material])assert.equal(cappedTradeQuote(c,{guild:'tuHai',id:item.id,target:0,side:'sell'}).available,false);
});
test('global and OPT item floors use their maximum; separate named funds allocate only the remaining stock',()=>{
 const c=mixed();configureResourceReserves(c,{stones:c.stones,items:{rootPill:2}},c.lastAt);
 configureAutomation(c,{budget:{reservePercent:100,reserveStones:c.stones,protectBreakthrough:false,itemReserve:{rootPill:3}}},c.lastAt);
 saveResourceGoal(c,{name:'Dành một lô',items:{rootPill:2},priority:100},c.lastAt);saveResourceGoal(c,{name:'Dành thêm một lô',items:{rootPill:3},priority:50},c.lastAt);valid(c);
 assert.equal(resourcePolicy(c).items.rootPill,8);const x=inventorySaleEstimate(c,'vanBao'),q=cappedTradeQuote(c,{guild:'vanBao',id:'rootPill',target:0,side:'sell'});
 assert.equal(x.included.quantity,'6');assert.equal(x.excluded.reserved.quantity,'8');assert.equal(x.total,q.total);assert(BigInt(x.total)>0n,'cash reserves do not remove an item sale from this existing manual scope');
 const snapshot=structuredClone(c);inventorySaleEstimate(frozenTree(c),'vanBao');assert.deepEqual(c,snapshot);
});
test('a named fund larger than stock excludes exactly held stock and no negative quantity or phantom credit',()=>{
 const c=inventoryValuePills(2,4);saveResourceGoal(c,{name:'Quỹ chưa đủ',items:{hpPill:20}},c.lastAt);valid(c);
 const x=inventorySaleEstimate(c,'thanhVan');assert.equal(x.total,'0');assert.equal(x.included.quantity,'0');assert.equal(x.excluded.reserved.quantity,'4');assert.equal(account(x),4n);
});
test('unknown, known nonmarket and stage-unavailable stock stay distinct from protected and reserved quantities',()=>{
 const c=inventoryValueCharacter(1);give(c,'hpPill',3,2);give(c,'herb',4);give(c,'wild04_trucThanhVan',5);
 c.journey.locked.wild04_trucThanhVan=true;valid(c);c.inventory['future:<img src=x onerror=bad()>']=6;
 const snapshot=structuredClone(c),x=inventorySaleEstimate(c,'tuHai');assert.equal(x.guild.id,'thanhVan');assert.equal(x.total,'0');
 assert.deepEqual(x.excluded.unavailable,{stacks:2,quantity:'7'});assert.deepEqual(x.excluded.unknown,{stacks:1,quantity:'6'});assert.deepEqual(x.excluded.protected,{stacks:1,quantity:'5'});assert.equal(account(x),18n);
 const html=render(c,'tuHai');assert(!html.includes('onerror=bad'));assert.match(html,/Loại trừ · không rõ vật phẩm<\/dt><dd>6 vật phẩm · 1 loại/);assert.deepEqual(c,snapshot);
 assert.deepEqual(readSave(c),c,'the existing non-Beta reader retains unknown positive inventory; the display must leave it intact and unpriced');
});
test('the selected eligible guild follows the existing screen fallback at every guild unlock',()=>{
 for(const guild of GUILDS){
  const c=inventoryValueCharacter(guild.stage);give(c,'wild04_trucThanhVan',3);valid(c);
  const x=inventorySaleEstimate(c,guild.id);assert.equal(x.guild.id,guild.id);assert.equal(x.total,String(saleTotal(c,'wild04_trucThanhVan',3,quote(c,guild.id,'wild04_trucThanhVan').bid)));
  const locked=GUILDS.find(g=>g.stage>c.stage);if(locked)assert.equal(inventorySaleEstimate(c,locked.id).guild.id,'thanhVan');
  assert.equal(inventorySaleEstimate(c,'missing-guild').guild.id,'thanhVan');
 }
});
test('sellable stock need not appear in the guild buy offers and high grades do not acquire an AUTO-only restriction',()=>{
 const c=inventoryValueCharacter(),offers=new Set(offerList(c,'tuHai').map(x=>x.id));
 const item=Object.values(catalog).find(x=>!offers.has(x.id)&&!protectedStack(c,x.id)&&x.price>50);assert(item);
 give(c,item.id,2,4);give(c,item.id,3,5);valid(c);const x=inventorySaleEstimate(c,'tuHai'),sold=structuredClone(c),money=BigInt(c.stones);
 trade(sold,'tuHai',item.id,5,true,x.period);assert.equal(BigInt(sold.stones)-money,BigInt(x.total));assert.equal(x.included.quantity,'5');valid(sold);
});
test('quote-period rollover refreshes the snapshot while the canonical stale-quote rejection remains atomic',()=>{
 const c=mixed();c.trades.clock=PERIOD-1;valid(c);const first=inventorySaleEstimate(c,'thienCo'),oldQuote=quote(c,'thienCo','rootPill');
 c.trades.clock=PERIOD;const snapshot=structuredClone(c),next=inventorySaleEstimate(c,'thienCo');assert.equal(first.period,0);assert.equal(first.remainingMs,1);assert.equal(next.period,1);assert.equal(next.remainingMs,PERIOD);
 assert.equal(next.total,String(saleTotal(c,'rootPill',14,quote(c,'thienCo','rootPill').bid)));assert.deepEqual(c,snapshot);
 assert.throws(()=>command(c,'sell',{arg:'thienCo',id:'rootPill',n:1,day:oldQuote.day},'stale-quote'),/làm mới/);assert.deepEqual(c,snapshot);
});
test('current trade expertise, reputation, merchant forecast and sold stock use the canonical quote unchanged',()=>{
 const c=mixed(),clue=CLUES.find(x=>x.kind==='merchant');assert(clue);
 c.master={version:2,modifiers:[{sourceId:'qa:trade',targetId:'character',statId:'trade',value:.3,operation:'add',scope:'permanent',origin:'master'}]};
 c.trades.market.rep=9999;c.trades.forecast={id:clue.id,success:true,kind:clue.kind,until:60000};c.trades.market.stock.tuHai_rootPill={day:0,used:4};valid(c);
 const x=inventorySaleEstimate(c,'tuHai'),q=quote(c,'tuHai','rootPill'),copy=structuredClone(c),money=BigInt(c.stones);assert.equal(x.total,String(saleTotal(c,'rootPill',14,q.bid)));
 trade(copy,'tuHai','rootPill',14,true,q.day);assert.equal(BigInt(copy.stones)-money,BigInt(x.total));valid(copy);
});
test('accepted legacy billion and maximum safe stock aggregate exactly with BigInt while each sale remains capped at twenty',()=>{
 for(const n of [999999999,1000000000,Number.MAX_SAFE_INTEGER]){
  const c=inventoryValueCharacter();c.inventory.wild04_daiVan=n;c.inventory.wild04_loiMoc=n;valid(c);const snapshot=structuredClone(c),x=inventorySaleEstimate(c,'tuHai');
  const expected=BigInt(n)*BigInt(quote(c,'tuHai','wild04_daiVan').bid)+BigInt(n)*BigInt(quote(c,'tuHai','wild04_loiMoc').bid);
  assert.equal(x.total,String(expected));assert.equal(x.included.quantity,String(2n*BigInt(n)));assert.deepEqual(c,snapshot);
  const q=cappedTradeQuote(c,{guild:'tuHai',id:'wild04_daiVan',target:0,side:'sell'});assert.equal(q.n,20);
  const sold=structuredClone(c),money=BigInt(c.stones);executeCappedTrade(sold,{guild:'tuHai',id:'wild04_daiVan',target:0,side:'sell'},q.token);assert.equal(BigInt(sold.stones)-money,BigInt(q.total));assert.equal(sold.inventory.wild04_daiVan,n-20);valid(sold);
  for(const amount of [0,21]){const rejected=structuredClone(c);assert.throws(()=>command(rejected,'sell',{arg:'tuHai',id:'wild04_daiVan',n:amount,day:0},'invalid-quantity-'+amount));assert.deepEqual(rejected,c);}
 }
});
test('invalid quantities are reported without rounding, overflow, coercion or a hidden change to the reader',()=>{
 for(const value of [-1,.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'4',4n,null,{},[]]){
  const c=inventoryValueCharacter();c.inventory.rootPill=value;const snapshot=structuredClone(c),x=inventorySaleEstimate(c,'thanhVan');
  assert.equal(x.total,'0');assert.deepEqual(x.excluded.invalid,{stacks:1,quantity:'0'});assert.equal(x.unquantifiedStacks,1);assert.deepEqual(c,snapshot);assert.throws(()=>readSave(c));
 }
});
test('malformed quality or mark partitions are never assigned a sale price or repaired during inspection',()=>{
 const damages=[c=>c.trades.qualities.hpPill={6:1},c=>c.trades.qualities.hpPill={0:9},c=>c.trades.qualities.hpPill={1:.5},c=>c.trades.qualities.hpPill={1:'2'},c=>c.trades.qualities.hpPill=[],c=>c.trades.qualities.hpPill=null,c=>c.trades.marks.hpPill={2:{4:9}},c=>c.trades.marks.hpPill={2:{10:1}},c=>c.trades.marks.hpPill={2:{4:-1}}];
 for(const damage of damages){const c=inventoryValuePills(2,8);damage(c);const snapshot=structuredClone(c),x=inventorySaleEstimate(c,'bachThao');assert.equal(x.total,'0');assert.deepEqual(x.excluded.invalid,{stacks:1,quantity:'8'});assert.equal(account(x),8n);assert.deepEqual(c,snapshot);assert.throws(()=>readSave(c));}
});
test('all market subpages render a current quoted surplus with separate exclusions and leave state and UI choices untouched',()=>{
 const c=mixed();give(c,'hpPill',3,2);c.trades.favorite.hpPill=true;configureResourceReserves(c,{stones:'0',items:{rootPill:7}},c.lastAt);valid(c);
 const snapshot=structuredClone(c),book=economicAssetValue(c),x=inventorySaleEstimate(c,'vanBao');frozenTree(c);
 for(const market of ['trade','orders','auctions','auto']){
  const ctx=frozenTree({trade:{...tradeScreen(),guild:'vanBao',market}}),old=structuredClone(ctx),html=tradeView(c,ctx,true);
  assert.match(html,/data-inventory-sale-estimate data-guild="vanBao" data-quote-period="0"/);assert(html.includes('Ước giá bán phần dư</dt><dd>'+formatN(x.total)+' LT'));
  assert(html.includes('Loại trừ · bảo vệ'));assert(html.includes('Loại trừ · dự trữ'));assert(html.includes('Loại trừ · chưa thể giao thương'));assert(html.includes('Loại trừ · không rõ vật phẩm'));assert(html.includes('Vạn Bảo Các'));assert(html.includes('Ước tính không cộng linh thạch; mỗi giao dịch vẫn từ 1 đến 20 vật phẩm.'));
  assert(!html.includes('Ước giá bán tồn kho'));assert.deepEqual(ctx,old);assert.deepEqual(c,snapshot);assert.deepEqual(economicAssetValue(c),book);
 }
});
test('empty and legacy characters gain no resource namespace, money, log, receipt, revision or gameplay field from display',()=>{
 const c=inventoryValueCharacter();assert.equal(c.phamGioi,undefined);valid(c);const snapshot=structuredClone(c),x=inventorySaleEstimate(frozenTree(c),'thanhVan');
 assert.equal(x.total,'0');assert.equal(x.included.quantity,'0');assert.equal(account(x),0n);render(c);assert.deepEqual(c,snapshot);
});
test('the conservative display does not change explicit manual-sale reserves, exact receipts or existing rejection protections',()=>{
 const c=inventoryValuePills(5,3);configureResourceReserves(c,{stones:'0',items:{hpPill:3}},c.lastAt);valid(c);assert.equal(inventorySaleEstimate(c,'thanhVan').total,'0');
 const expected=saleTotal(c,'hpPill',1,quote(c,'thanhVan','hpPill').bid),money=BigInt(c.stones);assert.equal(command(c,'sell',{arg:'thanhVan',id:'hpPill',n:1,day:0},'explicit-manual-sale'),true);valid(c);
 assert.equal(BigInt(c.stones)-money,BigInt(expected));const once=structuredClone(c);assert.equal(command(c,'sell',{arg:'thanhVan',id:'hpPill',n:1,day:0},'explicit-manual-sale'),false);assert.deepEqual(c,once);
 c.journey.locked.hpPill=true;const locked=structuredClone(c);assert.throws(()=>command(c,'sell',{arg:'thanhVan',id:'hpPill',n:1,day:0},'explicit-locked-sale'));assert.deepEqual(c,locked);
});
