import test from 'node:test';
import assert from 'node:assert/strict';
import {formatN} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {quote,saleTotal} from '../dist/game/trades/market.js';
import {configureResourceReserves,cappedTradeQuote} from '../dist/game/pham-gioi/resources.js';
import {tradeView,tradeScreen} from '../dist/ui/trade-views.js';
import {inventoryValuePills} from './helpers/inventory-value-fixture.js';

function shownEstimate(c,guild='thanhVan'){
 const html=tradeView(c,{trade:{...tradeScreen(),guild}},true);
 const match=html.match(/Ước giá bán (?:tồn kho|phần dư)<\/dt><dd>([^<]*)<\/dd>/);
 assert(match,'the existing ledger must expose its sale estimate');return match[1];
}
test('inventory sale estimate uses the selected guild quote and actual grade payout, not catalog book price',()=>{
 const c=inventoryValuePills(5),before=structuredClone(c);assert.deepEqual(readSave(c),c);
 const q=quote(c,'tuHai','hpPill'),expected=saleTotal(c,'hpPill',7,q.bid);
 assert.equal(shownEstimate(c,'tuHai'),formatN(expected)+' LT');assert.deepEqual(c,before);
});
test('inventory sale estimate excludes a protected favorite stack even while the ledger still owns it',()=>{
 const c=inventoryValuePills(2);c.trades.favorite.hpPill=true;assert.deepEqual(readSave(c),c);
 assert.equal(cappedTradeQuote(c,{guild:'thanhVan',id:'hpPill',target:0,side:'sell'}).available,false);
 assert.equal(shownEstimate(c),'0 LT');
});
test('inventory sale estimate values only the surplus remaining above the existing shared reserve',()=>{
 const c=inventoryValuePills(3);configureResourceReserves(c,{stones:'0',items:{hpPill:5}},c.lastAt);assert.deepEqual(readSave(c),c);
 const q=cappedTradeQuote(c,{guild:'thanhVan',id:'hpPill',target:0,side:'sell'});assert.equal(q.n,2);
 assert.equal(shownEstimate(c),formatN(q.total)+' LT');
});
