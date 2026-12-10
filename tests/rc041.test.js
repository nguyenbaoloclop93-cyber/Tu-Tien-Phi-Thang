import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {advance,advanceInfo} from '../dist/game/engine.js';
import {bagRows,sellLots} from '../dist/game/bag.js';
import {give} from '../dist/game/trades/state.js';
import {GOODS} from '../dist/game/items.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {offerList,quote,trade,listAuction} from '../dist/game/trades/market.js';
import {migratedLevel} from '../dist/game/realm-level.js';
const raw=()=>JSON.parse(fs.readFileSync(new URL('./fixtures/v0.4.0.json',import.meta.url)));
test('authentic V0.4.0 executable fixture retains every prior save field and marked lot; in-flight battle settles once',()=>{
 const old=raw(),original=structuredClone(old),c=readSave(old);assert.equal(c.realmLevel,migratedLevel(old.stage));for(const k of Object.keys(old).filter(x=>!['saveVersion','gameVersion','carry'].includes(x)))assert.deepEqual(c[k],old[k],k);
 // V7 changed the remainder denominator from 1000 to 100000; value is preserved.
 assert.equal(c.carry,old.carry*100);assert.equal(c.carry/100000,old.carry/1000);assert.equal(c.saveVersion,8);assert.deepEqual(old,original);
 assert.deepEqual(readSave(c),c);assert.equal(old.saveVersion,4);assert.ok(bagRows(c).some(x=>x.id==='hpPill'&&x.mark===5&&x.n===3));
 advance(c,c.lastAt+120000);assert.ok(c.journey.lastFight);const wallet=c.stones;advance(c,c.lastAt);assert.equal(c.stones,wallet);
});
test('every mandatory transition has repeatable merchant stock and real buy price before the gate',()=>{
 const c=readSave(raw());c.battle=null;const required=[];
 for(let realm=1;realm<=10;realm++)for(const level of [10,20,30,40,50,60]){
  c.stage=stageForLevel(realm,level);c.realmLevel=level;const a=advanceInfo(c);
  assert.equal(a.required,level===60&&realm>=2&&realm<10,realm+'/'+level);if(!a.required)continue;
  required.push([realm,level]);for(const clock of [0,600000,86400000]){c.trades.clock=clock;assert.ok(offerList(c,'thanhVan').some(x=>x.id===a.id),realm+'/'+level+' '+a.id);const q=quote(c,'thanhVan',a.id);assert.ok(q.cost>0&&q.stock>0)}
 }assert.deepEqual(required,Array.from({length:8},(_,i)=>[i+2,60]));
});
test('merchant sale and auction reject favorite before reserving any assets',()=>{
 const c=readSave(raw());c.trades.favorite.hpPill=true;const before=structuredClone(c);
 assert.throws(()=>trade(c,'thanhVan','hpPill',1,true));assert.deepEqual(c,before);
 assert.throws(()=>listAuction(c,'hpPill',1,3));assert.deepEqual(c,before);
});

test('10,000 exact-lot sales preserve every other grade/mark, stale and duplicate selections are atomic',()=>{
 const c=readSave(raw()),id='hpPill';give(c,id,1,3,1);give(c,id,4,3,3);const other=c.trades.marks[id][3][3];
 const entry={id,grade:3,mark:1,n:1,amount:GOODS[id].price};const before=JSON.stringify(c);
 assert.throws(()=>sellLots(c,[entry,entry]));assert.equal(JSON.stringify(c),before);
 for(let i=0;i<10000;i++){if(i)give(c,id,1,3,1);sellLots(c,[entry]);if(i%1000===0)readSave(c);}
 assert.equal(c.trades.marks[id][3][3],other);assert.equal(c.trades.marks[id][4][5],3);
 assert.throws(()=>sellLots(c,[entry]));assert.equal(readSave(c).inventory[id],c.inventory[id]);
});
