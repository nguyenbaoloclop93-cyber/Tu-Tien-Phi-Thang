import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {advance} from '../dist/game/engine.js';
import {perform} from '../dist/game/dao-play.js';
import {makeGear,availableGear} from '../dist/game/equipment.js';
import {give,learnJob,sample} from '../dist/game/trades/state.js';
import {command} from '../dist/game/trades/commands.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {RECIPES,stepJob,preview} from '../dist/game/trades/production.js';
const source=JSON.parse(fs.readFileSync('tests/fixtures/v0.3.0.json'));
function player(){const c=readSave(source);c.stage=9;c.realmLevel=migratedLevel(c.stage);c.stones='2000';return c}
function denied(c,fn,message){const before=structuredClone(c);assert.throws(fn,message);assert.deepEqual(c,before)}
test('listing rolls back partial escrow, fees, counters and receipts on every rejection',()=>{
 const c=player(),id=HERBS[0].id;give(c,id,2,3);
 const list=(n,price)=>command(c,'list',{id,n,price},'same-form');
 denied(c,()=>list(3,1),/Thiếu hàng/);
 c.stones='0';denied(c,()=>list(2,500),/linh thạch/);
 c.stones='2000';c.journey.locked[id]=true;denied(c,()=>list(2,2),/khóa/);
 c.journey.locked[id]=false;const revision=c.trades.revision;assert(list(2,500));
 const saved=readSave(c);
 assert.equal(list(2,500),false);assert.deepEqual(c,saved);
 denied(c,()=>command(c,'favorite',{id},'new-form',revision),/thẻ khác/);
});
test('returning an unsold auction preserves every marked and unmarked pill, also after reload',()=>{
 const c=player(),id='hpPill';c.inventory[id]=0;
 give(c,id,1,2);give(c,id,1,2,0);give(c,id,1,2,7);give(c,id,2,3,9);
 const marks=structuredClone(c.trades.marks),grades=structuredClone(c.trades.qualities);
 command(c,'list',{id,n:5,price:9999},'post');advance(c,c.lastAt+180000,true);
 const d=readSave(c),lot=d.trades.market.auctions[0];assert.equal(lot.status,'LOST');
 command(d,'auctionClaim',{id:lot.id},'receive');assert.deepEqual(d.trades.marks,marks);assert.deepEqual(d.trades.qualities,grades);
 assert.equal(d.inventory[id],5);denied(d,()=>command(d,'auctionClaim',{id:lot.id},'retry'),/đã nhận/);readSave(d);
});
test('a full gear bag keeps a completed batch claimable and awards it once after making room',()=>{
 const c=player(),r=RECIPES.forge_kiemTruc;learnJob(c,'smith');
 for(const [id,n] of Object.entries(r.input))give(c,id,n);
 for(const op of ['obtain','learn'])command(c,op,{id:r.id},op);
 command(c,'queue',{id:r.id,n:1,arg:'auto'},'forge');const z=c.trades.queue[0];assert(z.outcomes[0].ok);
 stepJob(c,z.ms);while(availableGear(c)>0)makeGear(c,'kiemTruc',0,'QA',c.lastAt);
 const params={id:z.id,arg:'claim'};denied(c,()=>command(c,'queueAction',params,'claim'),/đầy/);
 const d=readSave(c);d.journey.gear.pop();command(d,'queueAction',params,'claim');assert.equal(availableGear(d),0);
 const saved=readSave(d);assert.equal(command(d,'queueAction',params,'claim'),false);assert.deepEqual(d,saved);
});
test('meditation cannot overlap gathering or active crafting',()=>{
 const c=player();c.dao.resolve=80;command(c,'gather',{id:HERBS[0].id},'gather');
 denied(c,()=>perform(c,'calm'),/nghề chủ động/);advance(c,c.lastAt+15000);
 assert.equal(c.trades.mine,null);
 const recipe=RECIPES.forge_kiemTruc;learnJob(c,'smith');
 for(const [id,n] of Object.entries(recipe.input))give(c,id,n);
 for(const op of ['obtain','learn'])command(c,op,{id:recipe.id},op);
 command(c,'queue',{id:recipe.id,arg:'active',n:1},'active');
 denied(c,()=>perform(c,'calm'),/nghề chủ động/);
 command(c,'queueAction',{id:c.trades.queue[0].id,arg:'cancel'},'cancel');
 perform(c,'calm');assert.equal(c.dao.study.type,'calm');
 denied(c,()=>command(c,'gather',{id:HERBS[0].id},'again'),/./);
});
test('selling an ordinary stack beside crafted stock cannot earn crafted reputation',()=>{
 const c=player(),id=HERBS[0].id;give(c,id,1);give(c,id,1,4);
 command(c,'sell',{id,n:1,arg:'thanhVan'},'base');assert.equal(c.trades.market.rep,0);
 command(c,'sell',{id,n:1,arg:'thanhVan'},'crafted');assert.equal(c.trades.market.rep,1);readSave(c);
});

test('failed crafting survives reload and cannot duplicate a refund or award',()=>{
 const c=player(),r=RECIPES.forge_kiemTruc;learnJob(c,'smith');
 for(const [id,n] of Object.entries(r.input))give(c,id,n);
 for(const op of ['obtain','learn'])command(c,op,{id:r.id},op);
 const chance=preview(c,r.id).chance;
 const seed=Array.from({length:2000},(_,i)=>'failure-'+i).find(x=>sample(x+'/craft/1/0/success')*100>=chance);
 assert(seed);c.seed=seed;
 command(c,'queue',{id:r.id,n:1,arg:'auto'},'queue');
 const z=c.trades.queue[0];assert.equal(z.outcomes[0].ok,false);stepJob(c,z.ms);
 assert.equal(z.status,'FAILED');const d=readSave(c),money=d.stones,gear=d.journey.gear.length;
 command(d,'queueAction',{id:z.id,arg:'claim'},'settle');assert.equal(d.trades.jobs.smith.failed,1);
 assert.equal(d.journey.gear.length,gear);assert.equal(d.stones,money);
 denied(d,()=>command(d,'queueAction',{id:z.id,arg:'claim'},'second'),/đã nhận/);readSave(d);
});
