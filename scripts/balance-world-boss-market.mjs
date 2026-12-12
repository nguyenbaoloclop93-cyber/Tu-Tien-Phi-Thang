import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {bindAccount} from '../dist/scope.js';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {AREAS} from '../dist/game/world.js';
import {EQUIP_SLOTS,GEAR} from '../dist/game/items.js';
import {cleanGear,dispose,equip,makeGear} from '../dist/game/equipment.js';
import {hasBattleLootRoom,startBattle,worldBossReason} from '../dist/game/combat.js';
import {setCombatDifficulty} from '../dist/game/monster-profiles.js';
import {localBossDay} from '../dist/game/monster-families.js';
import {bagCapacity,bagOccupancy,bagQuote,claimPendingLoot,deferredLoot,expandBag,initializeNewExpandedBag,pendingLoot,stackRoom} from '../dist/game/bag-space.js';
import {rewardFrame,settleRewardOverflow} from '../dist/game/reward-settlement.js';
import {syncGrades} from '../dist/game/trades/effects.js';
import {catalog,HERBS} from '../dist/game/trades/catalog.js';
import {auctionQuote,bid,claimAuction,quote,trade} from '../dist/game/trades/market.js';

Object.defineProperty(globalThis,'location',{value:{search:'?save=expansion'}});
bindAccount({site:'tu-tien-phi-thang',scope:'c'.repeat(64),legacy:true});

const horizon=Number(process.env.TTPT_BALANCE_DAYS??1095);
assert.ok(Number.isInteger(horizon)&&horizon>0&&horizon<=1095);
const dayMs=86_400_000, minute=60_000, epoch=Date.UTC(2026,11,12,14);
const milestones=new Set([1,7,30,90,180,365,730,horizon]);
const rows=[];
const profiles=[
 {area:'battlefield',rarity:4,plus:7},
 {area:'altar',rarity:8,plus:25}
];

function createFixture(profile){
 const c=initializeNewExpandedBag(createCharacter({name:'Boss QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',
  origin:'pham',talent:'kiem',difficulty:'normal',seed:'boss-market/'+profile.area},epoch));
 c.stage=stageForLevel(10,60);c.realmLevel=60;c.training=false;c.stones='10000';
 c.journey.area=profile.area;c.journey.visits[profile.area]=3;
 const gear=Object.values(GEAR).filter(g=>!g.ownerType&&g.stage<=c.stage).sort((a,b)=>b.stage-a.stage);
 for(const [slot,spec] of Object.entries(EQUIP_SLOTS)){
  const item=gear.find(g=>g.slot===spec.slot);
  if(!item)continue;
  const acquired=makeGear(c,item.id,profile.rarity,'Trang bị đầu kỳ QA',epoch);
  acquired.plus=profile.plus;
  equip(c,acquired.uid,false,slot);
 }
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 setCombatDifficulty(c,'tribulation');
 return readSave(c);
}

function settle(c,action){
 const before=rewardFrame(c);
 action();
 syncGrades(c);
 settleRewardOverflow(c,before);
 assert.ok(bagOccupancy(c)<=bagCapacity(c));
}

for(const profile of profiles)for(const world of [false,true]){
 let c=createFixture(profile);
 const count={attempts:0,wins:0,winsWithSameDayLock:0,auctionWins:0,auctionRefunds:0,skipped:0};
 const coins={market:0n,auction:0n,bag:0n,soldGear:0n,combatLoss:0n};
 for(let day=1;day<=horizon;day++){
  const at=epoch+(day-1)*dayMs;
  // Match the baseline's bounded daily session without overnight automation income.
  c.lastAt=at;
  const size=bagCapacity(c),used=bagOccupancy(c),expansion=bagQuote(c,25);
  if(used>=size*.9&&expansion&&expansion.cost*2n<=BigInt(c.stones)){
   expandBag(c,25,expansion.key);coins.bag+=expansion.cost;
  }
  if(bagOccupancy(c)>=bagCapacity(c)*.8){
   const sale=c.journey.gear.filter(g=>!g.bossMark&&cleanGear(c,g)).slice(0,4).map(g=>g.uid);
   if(sale.length)coins.soldGear+=BigInt(dispose(c,sale,'sell',at));
  }
  if(bagOccupancy(c)<bagCapacity(c)){
   const deferred=deferredLoot(c)[0],pending=pendingLoot(c)[0];
   if(deferred)claimPendingLoot(c,deferred.serial,true);
   else if(pending)claimPendingLoot(c,pending.serial);
  }
  const herb=HERBS[0].id,price=quote(c,'thanhVan',herb),beforeTrade=BigInt(c.stones);
  if(stackRoom(c,herb)>0&&beforeTrade>=BigInt(price.cost)){
   settle(c,()=>trade(c,'thanhVan',herb,1,false,price.day));
   settle(c,()=>trade(c,'thanhVan',herb,1,true,price.day));
   assert.ok(BigInt(c.stones)<beforeTrade,'same-quote merchant round trip must spend currency');
   coins.market+=BigInt(c.stones)-beforeTrade;
  }
  const auction=auctionQuote(c),openingCoins=BigInt(c.stones),bidAmount=day%2===0?auction.ceiling:auction.minimum;
  const placed=stackRoom(c,auction.item,catalog[auction.item].marketGrade??null)>0&&openingCoins>=BigInt(bidAmount);
  if(placed)settle(c,()=>bid(c,bidAmount,auction.id));
  if(hasBattleLootRoom(c)&&c.hp>=Math.ceil(stats(c).hp*.25)){
   if(world)assert.equal(worldBossReason(c,AREAS[profile.area],at),'');
   const priorWins=c.wins;
   startBattle(c,AREAS[profile.area].boss,at,false,1,{world});
   count.attempts++;
   settle(c,()=>advance(c,at+2*minute));
   assert.equal(c.battle,null);
   coins.combatLoss+=BigInt(c.journey.lastFight.lost);
   if(c.wins>priorWins){
    count.wins++;
    if(world){
     assert.equal(c.journey.lastWorldBossDay,localBossDay(at));
     assert.match(worldBossReason(c),/hôm nay/);
     count.winsWithSameDayLock++;
    }
   }
  }else count.skipped++;
  settle(c,()=>advance(c,at+15*minute));
  if(placed){
   const result=c.trades.market.auctions.find(a=>a.id===auction.id);
   const won=result.status==='WON';
   assert.ok(won||result.status==='LOST');
   settle(c,()=>claimAuction(c,auction.id));
   assert.throws(()=>claimAuction(c,auction.id),/đã nhận/);
   if(won)count.auctionWins++;else count.auctionRefunds++;
   // No other market operation occurs after the bid. Use escrow accounting, not combat revenue.
   if(won)coins.auction-=BigInt(bidAmount);
  }
  if(day%7===0||milestones.has(day))c=readSave(JSON.parse(JSON.stringify(c)));
  if(milestones.has(day)){
   const balance=10_000n+BigInt(c.journey.earned)-coins.combatLoss+coins.market+coins.auction-coins.bag+coins.soldGear;
   assert.equal(BigInt(c.stones),balance);
   rows.push([profile.area,world?'Thế giới':'Khu vực',day,count.attempts,count.wins,count.skipped,
    count.winsWithSameDayLock,c.journey.earned,coins.combatLoss,c.stones,count.auctionWins,count.auctionRefunds,
    coins.market,coins.auction,coins.bag,coins.soldGear,bagOccupancy(c),bagCapacity(c),pendingLoot(c).length,deferredLoot(c).length]);
  }
 }
 assert.ok(count.wins>0&&count.auctionWins>0&&count.auctionRefunds>0);
 assert.equal(Boolean(c.journey.bossMarkClaims?.world),world);
 const markCount=[...c.journey.gear,...[...pendingLoot(c),...deferredLoot(c)].filter(row=>row.kind==='gear').map(row=>row.gear)]
  .filter(g=>g.bossMark?.role==='world').length;
 assert.equal(markCount,Number(world));
 assert.equal(count.winsWithSameDayLock,world?count.wins:0);
}

const headers=['Vùng','Boss','Ngày','Trận','Thắng','Bỏ qua','Khóa cùng ngày','Thu từ trận','Mất khi thua','Số dư','Thắng đấu giá','Hoàn cọc',
 'Ròng Thương hội','Ròng đấu giá','Chi mở túi','Thu bán trang bị','Ô dùng','Sức chứa','Lô chờ','Biên nhận giữ'];
const report=[
 '# Boss thế giới và giao dịch dài hạn', '',
 'Hai cấu hình cuối game được tổng hợp từ catalog đang dùng. Mỗi cấu hình dùng cùng seed cho hai chế độ Boss tại độ khó Thiên kiếp. Mỗi ngày mô phỏng 15 phút, tối đa một trận và một lượt đấu giá. Bài kiểm chạy trận thật, kiểm khóa ngày UTC+7, giữ đúng một ấn Boss thế giới và từ chối nhận đấu giá lần hai.', '',
 'Cổ Chiến Trường dùng trang bị phẩm 4, cường hóa +7. Tiên Đài dùng trang bị phẩm 8, cường hóa +25. Vốn đầu 10.000 linh thạch. Mô phỏng có mua rồi bán một linh thảo theo cùng báo giá, luân phiên đặt giá sàn và giá thắng, bán tối đa bốn món dư khi túi đạt 80% và mua thêm 25 ô ở ngưỡng 90% khi đủ ngân sách. Không tính thu nhập ngoại tuyến qua đêm.', '',
 '| '+headers.join(' | ')+' |', '| '+headers.map((_,i)=>i<2?'---':'---:').join(' | ')+' |',
 ...rows.map(row=>'| '+row.join(' | ')+' |'),''
].join('\n');
if(process.argv[2])writeFileSync(process.argv[2],report);
else process.stdout.write(report);
