import assert from 'node:assert/strict';
import test from 'node:test';
import {bindAccount} from '../dist/scope.js';
import {advance,createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {BALANCE} from '../dist/game/adventure.js';
import {availableGear,buy,makeGear} from '../dist/game/equipment.js';
import {give} from '../dist/game/trades/state.js';
import {deposits,startGather} from '../dist/game/trades/land.js';
import {rewardFrame,settleRewardOverflow} from '../dist/game/reward-settlement.js';
import {expeditionClaimCount,performSystem} from '../dist/game/systems.js';
import {auctionQuote,bid,claimAuction,PERIOD,settleAuctions} from '../dist/game/trades/market.js';
import {catalog} from '../dist/game/trades/catalog.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {GEAR} from '../dist/game/items.js';
import {resolveItemSources} from '../dist/game/sources.js';
import {bagCapacity,bagOccupancy,bagQuote,claimPendingLoot,deferredLoot,enrollBag,expandBag,initializeNewExpandedBag,parkLoot,pendingLoot,PENDING_LOOT_LIMIT,stackLimit,stackLotCount} from '../dist/game/bag-space.js';

Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
bindAccount({site:'tu-tien-phi-thang',scope:'d'.repeat(64),legacy:true});
const T=Date.UTC(2026,11,11);
function fixture(seed){
 const c=createCharacter({name:'Nhận thưởng V2',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed},T);
 c.stones='100000';
 enrollBag(c,BALANCE.gearLimit);
 return c;
}
function fillBag(c){
 while(availableGear(c)>0)makeGear(c,'kiemTruc',0,'Mẫu QA',T);
 assert.equal(bagOccupancy(c),bagCapacity(c));
}
function fillWaiting(c){
 while(pendingLoot(c).length<PENDING_LOOT_LIMIT)parkLoot(c,{kind:'stack',id:'hpPill',at:T,source:'Mẫu QA',count:1});
}

test('chest and tower source links reflect the actual drops and gear stage requirement',()=>{
 const c=fixture('chest-source-links');
 const item=Object.values(GEAR).find(g=>g.ownerType==='puppet'&&g.stage>c.stage);
 const links=()=>resolveItemSources(c,item.id);
 assert.equal(links().find(row=>row.jump==='sysGo:expedition').unlocked,false);
 assert.ok(!links().some(row=>row.jump==='sysGo:tower'));
 c.stage=item.stage;c.realmLevel=migratedLevel(c.stage);
 assert.equal(links().find(row=>row.jump==='sysGo:expedition').unlocked,true);
 const essence=resolveItemSources(c,'essence');
 assert.match(essence.find(row=>row.jump==='sysGo:tower').detail,/chia hết cho 5/);
 assert.ok(!essence.some(row=>row.jump==='sysGo:expedition'));
});

test('graded auction bids check the awarded lot and preserve escrow on a full bag',()=>{
 const c=fixture('graded-auction');c.stage=2;c.realmLevel=migratedLevel(c.stage);
 c.trades.clock=6*PERIOD;
 const auction=auctionQuote(c);
 assert.equal(catalog[auction.item].marketGrade,2);
 const plain=structuredClone(c),graded=structuredClone(c);
 give(plain,auction.item,1);
 give(graded,auction.item,1,2);
 for(const bag of [plain,graded]){fillWaiting(bag);fillBag(bag);}
 const before=structuredClone(plain);
 assert.throws(()=>bid(plain,auction.ceiling,auction.id),/chưa bị trừ/);
 assert.deepEqual(plain,before);
 bid(graded,auction.ceiling,auction.id);
 graded.trades.clock=auction.until;
 settleAuctions(graded);
 claimAuction(graded,auction.id);
 assert.equal(stackLotCount(graded,auction.item,2),2);
 assert.equal(bagOccupancy(graded),bagCapacity(graded));
 assert.equal(BigInt(graded.stones),BigInt(before.stones)-BigInt(auction.ceiling));
 assert.throws(()=>claimAuction(graded,auction.id),/đã nhận/);
 assert.deepEqual(readSave(graded),graded);
});

test('new expanded characters can reach all eleven tiers and the existing expanded entitlement is untouched',()=>{
 const c=initializeNewExpandedBag(createCharacter({name:'Túi Phàm Nhân',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'starter-bag'},T));
 c.stones='100000000';
 assert.equal(c.journey.bagSpace.tier,1);
 assert.equal(bagCapacity(c),100);
 const extra=bagQuote(c,25);
 expandBag(c,25,extra.key);
 assert.equal(bagCapacity(c),125);
 for(let tier=2;tier<=11;tier++){
  const quote=bagQuote(c,'tier');
  expandBag(c,'tier',quote.key);
  assert.equal(c.journey.bagSpace.tier,tier);
  assert.equal(c.journey.bagSpace.extra,25);
 }
 assert.equal(bagCapacity(c),2000);
 assert.equal(bagQuote(c,10),null);
 const prior=fixture('existing-bag'),baseline=structuredClone(prior);
 assert.deepEqual(initializeNewExpandedBag(prior),baseline);
});

test('settlement parks only new items, with exact grades, marks, and gear identity',()=>{
 const c=fixture('graded');
 give(c,'hpPill',999,2,3);fillBag(c);
 const before=rewardFrame(c),old=structuredClone(c.journey.gear);
 give(c,'hpPill',1000,2,3);
 const gear=makeGear(c,'kiemTruc',1,'Rương thử',T);
 settleRewardOverflow(c,before);
 assert.deepEqual(c.journey.gear,old);
 assert.deepEqual(pendingLoot(c).find(row=>row.kind==='gear').gear,gear);
 assert.equal(stackLotCount(c,'hpPill',2,3),999);
 const lots=pendingLoot(c).filter(row=>row.kind==='stack');
 assert.deepEqual(lots.map(row=>[row.grade,row.mark,row.count]),[[2,3,999],[2,3,1]]);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 loaded.journey.gear.pop();
 claimPendingLoot(loaded,lots[0].serial);
 assert.equal(stackLotCount(loaded,'hpPill',2,3),1998);
 assert.throws(()=>claimPendingLoot(loaded,lots[0].serial),/đã được nhận/);
 assert.ok(readSave(loaded));
});

test('a full queue keeps earned excess as a receipt, but a purchase cannot debit into it',()=>{
 const c=fixture('deferred');
 give(c,'hpPill',999,2,3);fillBag(c);fillWaiting(c);
 const before=rewardFrame(c);
 give(c,'hpPill',1500,2,3);
 settleRewardOverflow(c,before);
 assert.equal(pendingLoot(c).length,PENDING_LOOT_LIMIT);
 assert.equal(deferredLoot(c)[0].count,1500);
 const loaded=readSave(JSON.parse(JSON.stringify(c))),serial=deferredLoot(c)[0].serial;
 const saved=structuredClone(loaded);
 assert.throws(()=>buy(loaded,'mpPill',1,T),/chưa bị trừ/);
 assert.throws(()=>buy(loaded,'kiemTruc',1,T),/chưa bị trừ/);
 assert.deepEqual(loaded,saved);
 loaded.journey.gear.pop();
 assert.equal(claimPendingLoot(loaded,serial,true).count,999);
 assert.equal(stackLotCount(loaded,'hpPill',2,3),1998);
 assert.equal(deferredLoot(loaded)[0].count,501);
 assert.throws(()=>claimPendingLoot(loaded,serial,true),/đã được nhận/);
 loaded.journey.gear.pop();
 claimPendingLoot(loaded,deferredLoot(loaded)[0].serial,true);
 assert.equal(stackLotCount(loaded,'hpPill',2,3),2499);
 assert.equal(deferredLoot(loaded).length,0);
 assert.ok(readSave(loaded));
});

test('the same offline settlement finishes an earned harvest once and pauses new gathering while held',async()=>{
 let c=fixture('gather-escrow');
 const id=deposits(c)[0].id;
 give(c,id,stackLimit(id));
 startGather(c,id);
 const quantity=c.trades.mine.quantity;
 fillBag(c);fillWaiting(c);
 const edit=async(slot,fn)=>{
  assert.equal(slot,c.id);
  const before=c,draft=readSave(c),value=fn(draft);
  settleRewardOverflow(draft,before);
  c=readSave(draft);
  return {c,value};
 };
 await settleSlot(edit,c.id,T+12000,true);
 assert.equal(c.trades.mine,null);
 assert.equal(deferredLoot(c).find(row=>row.id===id).count,quantity);
 assert.equal(c.inventory[id],stackLimit(id));
 const journal=structuredClone(deferredLoot(c));
 await settleSlot(edit,c.id,T+12000,true);
 assert.deepEqual(deferredLoot(c),journal);
 startGather(c,id);
 const left=c.trades.mine.left;
 await settleSlot(edit,c.id,T+30000,true);
 assert.equal(c.trades.mine.left,left);
 assert.deepEqual(deferredLoot(c),journal);
 assert.equal(c.lastAt,T+30000);
});

test('a completed expedition keeps its exact chest equipment even when both inventory and waiting storage are full',()=>{
 const c=fixture('expedition-full');
 performSystem(c,'expStart','thanhSon',T);
 advance(c,T+45000);
 assert.equal(c.systems.expedition.readyChests,1);
 fillBag(c);fillWaiting(c);
 const openBag=structuredClone(c),oldGear=structuredClone(c.journey.gear);
 openBag.journey.gear.length=0;
 performSystem(openBag,'expClaim','',c.lastAt);
 const before=rewardFrame(c);
 performSystem(c,'expClaim','',c.lastAt);
 settleRewardOverflow(c,before);
 assert.equal(c.systems.expedition.readyChests,0);
 assert.deepEqual(c.journey.gear,oldGear);
 const [held]=deferredLoot(c).filter(row=>row.kind==='gear');
 assert.deepEqual(held.gear,openBag.journey.gear[0]);
 assert.equal(c.rng,openBag.rng);
 assert.equal(c.stones,openBag.stones);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 assert.throws(()=>performSystem(loaded,'expClaim','',loaded.lastAt),/Chưa có rương/);
 loaded.journey.gear.pop();
 claimPendingLoot(loaded,held.serial,true);
 assert.deepEqual(loaded.journey.gear.at(-1),held.gear);
 assert.throws(()=>claimPendingLoot(loaded,held.serial,true),/đã được nhận/);
 loaded.systems.expedition.readyChests=PENDING_LOOT_LIMIT+1;
 assert.equal(expeditionClaimCount(loaded),PENDING_LOOT_LIMIT);
});
