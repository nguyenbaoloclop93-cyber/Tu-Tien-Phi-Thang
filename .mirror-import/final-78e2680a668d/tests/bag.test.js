import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {bagRows,queryBag,markItem,protectedStack} from '../dist/game/bag.js';
import {sellStack,makeGear,dispose} from '../dist/game/equipment.js';
import {give} from '../dist/game/trades/state.js';
const start=()=>createCharacter({name:'Thử túi',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'bag'},1740000000000);
test('separate quality balances, favorite/lock survive storage and block disposal',()=>{
 const c=start();give(c,'hpPill',4,4);give(c,'hpPill',2,2);
 const stacks=bagRows(c).filter(x=>x.id==='hpPill');assert.equal(stacks.reduce((n,x)=>n+x.n,0),c.inventory.hpPill);
 assert.equal(queryBag(stacks,{grade:'4',search:'hoi xuan'}).length,1);
 const g=makeGear(c,'kiemTruc',3,'Thử',c.lastAt);markItem(c,g.uid,'favorite',true);markItem(c,'hpPill','locked',true);
 const saved=readSave(JSON.parse(JSON.stringify(c)));assert.throws(()=>dispose(saved,[g.uid],'sell',saved.lastAt));assert.throws(()=>sellStack(saved,'hpPill',1,saved.lastAt));assert.ok(protectedStack(saved,'bodyPill'));
});
test('stable multi-sort, combined filters and large inventory projections',()=>{
 const sample=bagRows(start())[0];
 for(const size of [100,1000,10000]){
  const rows=Array.from({length:size},(_,i)=>({...sample,key:'k'+i,name:'Ngọc '+i,q:i%5,grade:i%3,source:'Thung lũng',favorite:true,level:i%60}));
  const at=performance.now();const out=queryBag(rows,{search:'ngoc',rarity:'3',grade:'1',source:'thung lung',flags:'favorite',order:'level',direction:'asc',second:'name'});
  assert.ok(out.length);assert.equal(new Set(out.map(x=>x.key)).size,out.length);assert.ok(out.every((x,i)=>x.q===3&&x.grade===1&&(!i||x.level>=out[i-1].level)));
  console.log(size+' → '+out.length+' mục, '+(performance.now()-at).toFixed(2)+' ms');
 }
});
