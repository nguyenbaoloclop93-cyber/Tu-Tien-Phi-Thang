import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {enableEconomyObservation,economicFrame,recordEconomicTransition,economyAuditView} from '../dist/game/pham-gioi/economy-observations.js';
import {renderPackageC} from '../dist/ui/pham-gioi-package-c.js';

const T=1740000000000;
const make=()=>createCharacter({name:'Observed production QA',avatar:'son',gender:'Nam',root:'kim',body:'linh',origin:'pham',talent:'kiem',difficulty:'normal',seed:'net-production'},T);
function observe(c,id,n,source='domicile',now=T+3600000,elapsedMs=0){
 const before=economicFrame(c);c.inventory[id]=(c.inventory[id]||0)+n;
 recordEconomicTransition(c,before,{source,now,elapsedMs});
}
const section=html=>html.match(/<section class="panel"><h2>Sản lượng ròng đã ghi<\/h2>(.*?)<\/section>/s)?.[1];

test('observed +3 harvest and -1 craft display net +2 with the same actual observation period',()=>{
 const c=make();enableEconomyObservation(c,T);observe(c,'herb',3,'domicile',T+3600000,3600000);observe(c,'herb',-1,'craft');
 const before=structuredClone(c),v=economyAuditView(c),html=section(renderPackageC(c));
 assert.equal(v.totals.itemNet.herb,'2');assert.ok(html);
 assert.match(html,/data-economy-net-item="herb"/);assert.match(html,/data-economy-net-value="2">\+2</);
 assert.match(html,/Động phủ: \+3/);assert.match(html,/Sản xuất: −1/);
 assert.match(html,new RegExp('data-observed-from="'+T+'"'));assert.match(html,new RegExp('data-observed-to="'+(T+3600000)+'"'));
 assert.match(html,/đơn vị vật phẩm/);assert.doesNotMatch(html,/mỗi giờ|linh thạch|data-act=/);
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('negative item changes retain their sign and are never shown as production income',()=>{
 const c=make();c.inventory.hpPill=8;enableEconomyObservation(c);observe(c,'hpPill',-4,'combat');
 const before=structuredClone(c),html=section(renderPackageC(c));
 assert.ok(html);assert.match(html,/data-economy-net-value="-4">−4</);assert.match(html,/Chiến đấu: −4/);
 assert.doesNotMatch(html,/\+4/);assert.deepEqual(c,before);
});

test('offsetting sources retain a zero total with their separately signed observations',()=>{
 const c=make();enableEconomyObservation(c);observe(c,'herb',3,'domicile');observe(c,'herb',-3,'craft');
 const html=section(renderPackageC(c));assert.ok(html);assert.match(html,/data-economy-net-value="0">0</);
 assert.match(html,/Động phủ: \+3/);assert.match(html,/Sản xuất: −3/);assert.doesNotMatch(html,/Chưa ghi nhận biến động/);
});

test('net totals use retained accounting after individual display receipts are evicted',()=>{
 const c=make();enableEconomyObservation(c);
 for(let i=0;i<180;i++)observe(c,'herb',1,'domicile',T+i,0);
 const view=economyAuditView(c),html=section(renderPackageC(c));
 assert.equal(view.events.length,160);assert.equal(view.totals.itemNet.herb,'180');assert.ok(html);
 assert.match(html,/data-economy-net-value="180">\+180</);assert.match(html,/Động phủ: \+180/);readSave(c);
});

test('large signed observation counters render exactly without Number coercion',()=>{
 const c=make(),a=enableEconomyObservation(c),large='9'.repeat(90);
 // A reader-valid accounting fixture exercises counters beyond any current
 // single inventory balance; it does not claim naturally earned production.
 a.totals.itemNet={herb:large,mat01:'-'+large};a.sources.domicile={income:'0',expense:'0',events:0,elapsedMs:0,itemNet:{...a.totals.itemNet}};
 readSave(c);const before=structuredClone(c),html=section(renderPackageC(c));assert.ok(html);
 assert.ok(html.includes('data-economy-net-value="'+large+'">+'+large+'<'));
 assert.ok(html.includes('data-economy-net-value="-'+large+'">−'+large+'<'));
 assert.doesNotMatch(html,/Infinity|NaN|e\+\d/);assert.deepEqual(c,before);
});

test('legacy read-only resources explain opt-in without initializing observation or replacing sale estimate',()=>{
 const c=make(),before=structuredClone(c),full=renderPackageC(c),html=section(full);assert.ok(html);
 assert.match(html,/Bật ghi sổ/);assert.doesNotMatch(html,/data-economy-net-value|data-act=/);
 assert.match(full,/Ước tính giá bán kho đồ/);assert.equal(c.phamGioi,undefined);assert.deepEqual(c,before);
});

test('enabled empty interval shows no invented output, rate or receipt and repeated reads remain identical',()=>{
 const c=make();enableEconomyObservation(c);const before=structuredClone(c),full=renderPackageC(c),html=section(full);assert.ok(html);
 assert.match(html,/Chưa ghi nhận biến động vật phẩm/);assert.doesNotMatch(html,/data-economy-net-value|Infinity|NaN/);
 assert.equal(renderPackageC(c),full);assert.deepEqual(c,before);
});
