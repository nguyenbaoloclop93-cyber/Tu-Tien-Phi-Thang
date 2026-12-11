import {expandedStorage} from '../scope.js';
import {GOODS} from './items.js';

export const BAG_TIERS=Object.freeze([
 ['Phàm Nhân Túi',100],['Tụ Linh Túi',150],['Trữ Vật Túi',200],['Huyền Không Túi',300],
 ['Địa Linh Túi',400],['Thiên Không Túi',500],['Càn Khôn Túi',650],['Tu Di Túi',800],
 ['Vạn Tượng Túi',1000],['Vô Cực Tiên Túi',1500],['Hỗn Độn Thần Túi',2000]
].map(([name,slots])=>Object.freeze({name,slots})));
export const MAX_BAG_SPACE=2000;
export const PENDING_LOOT_LIMIT=200;
export const BATTLE_LOOT_RESERVE=64;
export const BAG_PACKS=Object.freeze([10,25,50,100]);

const bounded=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const stackSlots=(n,limit)=>Math.ceil(Math.max(0,n)/limit);
const sum=values=>Object.values(values||{}).reduce((total,n)=>total+n,0);
export const bagEnabled=c=>expandedStorage()&&c.journey.bagSpace!==undefined;
export const pendingLoot=c=>c.journey.pendingLoot??[];

export function stackLimit(id){
 const item=GOODS[id];
 if(item?.category==='special'||item?.unique)return 1;
 if(item&&['material','herb','ore'].includes(item.category)&&item.rarity<=1)return 9999;
 return 999;
}

export function bagOccupancy(c){
 let total=c.journey.gear.length;
 for(const [id,quantity] of Object.entries(c.inventory)){
  if(!quantity)continue;
  const limit=stackLimit(id),grades=c.trades?.qualities[id],marks=c.trades?.marks?.[id];
  total+=stackSlots(quantity-sum(grades),limit);
  for(const [grade,count] of Object.entries(grades||{})){
   total+=stackSlots(count-sum(marks?.[grade]),limit);
   for(const n of Object.values(marks?.[grade]||{}))total+=stackSlots(n,limit);
  }
 }
 return total;
}

const capacity=state=>Math.min(MAX_BAG_SPACE,Math.max(state.floor,BAG_TIERS[state.tier-1].slots)+state.extra);
export const bagCapacity=c=>capacity(c.journey.bagSpace);
export const bagSpaceRemaining=c=>Math.max(0,bagCapacity(c)-bagOccupancy(c));
export const bagAlertPercent=c=>Math.floor(100*bagOccupancy(c)/bagCapacity(c));
const expansionKey=state=>[state.tier,state.extra,state.floor].join('-');

export function enrollmentCapacity(c,legacyGearLimit){
 return bagOccupancy(c)+Math.max(0,legacyGearLimit-c.journey.gear.length);
}

export function enrollBag(c,legacyGearLimit){
 if(!expandedStorage())throw Error('Hãy mở kho Chiến đấu mở rộng.');
 if(c.journey.bagSpace)throw Error('Túi mở rộng đã hoạt động.');
 if(c.battle||c.journey.farm.active)throw Error('Kết thúc trận và phiên săn trước khi mở túi.');
 const floor=enrollmentCapacity(c,legacyGearLimit);
 if(floor>MAX_BAG_SPACE)throw Error('Hành trang hiện cần hơn 2.000 ô theo cách đếm mới. Hãy giữ nguyên bản lưu và dọn túi trước khi mở tính năng.');
 c.journey.bagSpace={version:1,tier:2,extra:0,floor};
 c.journey.pendingLoot=[];
}

export function bagQuote(c,request){
 if(!bagEnabled(c))return null;
 const current=c.journey.bagSpace,from=bagCapacity(c),next={...current};
 if(request==='tier'){
  if(current.tier>=BAG_TIERS.length)return null;
  next.tier++;
 }else{
  const increase=Number(request);
  if(!BAG_PACKS.includes(increase)||from+increase>MAX_BAG_SPACE)return null;
  next.extra+=increase;
 }
 const to=capacity(next);
 // Each added slot has a fixed marginal price at a given capacity. Bundles,
 // single purchases and the order of tier upgrades cannot bypass that price.
 const totalPrice=slots=>60n*BigInt(slots)+BigInt(slots*(slots+1))/10n;
 const cost=totalPrice(to)-totalPrice(from)+(request==='tier'?100n*BigInt(next.tier):0n);
 return {key:expansionKey(current),from,to,cost,next};
}

export function expandBag(c,request,key){
 const quote=bagQuote(c,request);
 if(!quote||quote.key!==key)throw Error('Dung lượng đã thay đổi. Hãy mở lại bảng xác nhận.');
 const stones=BigInt(c.stones);
 if(stones<quote.cost)throw Error('Chưa đủ linh thạch.');
 c.stones=String(stones-quote.cost);
 c.journey.bagSpace=quote.next;
 return quote.to;
}

export function plainStackRoom(c,id){
 const limit=stackLimit(id),held=c.inventory[id]||0,plain=Math.max(0,held-sum(c.trades?.qualities[id]));
 const available=bagCapacity(c)-bagOccupancy(c);
 if(available<0)return 0;
 return Math.min(Number.MAX_SAFE_INTEGER-held,available*limit+(plain%limit===0?0:limit-plain%limit));
}

export function reserveLootSpace(c,slots){
 return !bagEnabled(c)||pendingLoot(c).length+slots<=PENDING_LOOT_LIMIT;
}

export function parkLoot(c,row){
 const entries=pendingLoot(c);
 if(!bagEnabled(c)||entries.length>=PENDING_LOOT_LIMIT)throw Error('Kho chiến lợi phẩm chờ nhận đã đầy.');
 const serial=(c.journey.pendingLootSerial??0)+1;
 if(!Number.isSafeInteger(serial))throw Error('Kho chiến lợi phẩm đã đạt giới hạn mã nhận.');
 c.journey.pendingLootSerial=serial;
 entries.push({...row,serial});
}

export function claimPendingLoot(c,serial){
 if(!bagEnabled(c))throw Error('Hãy mở kho Chiến đấu mở rộng.');
 const entries=pendingLoot(c),index=entries.findIndex(entry=>entry.serial===serial);
 if(index<0)throw Error('Chiến lợi phẩm đã được nhận.');
 const row=entries[index];
 if(row.kind==='gear'){
  if(bagSpaceRemaining(c)<1)throw Error('Hãy giải phóng một ô túi để nhận trang bị.');
  c.journey.gear.push(row.gear);
 }else{
  if(plainStackRoom(c,row.id)<row.count)throw Error('Túi chưa đủ chỗ cho lô chiến lợi phẩm này.');
  c.inventory[row.id]=(c.inventory[row.id]||0)+row.count;
  c.journey.received[row.id]={at:row.at,source:row.source};
 }
 entries.splice(index,1);
 return row;
}

export function validBagSpace(j){
 if(j.bagSpace===undefined)return j.pendingLoot===undefined&&j.pendingLootSerial===undefined;
 const state=j.bagSpace,rows=j.pendingLoot,serial=j.pendingLootSerial??0;
 if(!expandedStorage()||!state||state.version!==1||!bounded(state.floor,0,MAX_BAG_SPACE)||!bounded(state.tier,1,BAG_TIERS.length)||
   !bounded(state.extra,0,MAX_BAG_SPACE)||!bounded(serial,0,Number.MAX_SAFE_INTEGER)||!Array.isArray(rows)||rows.length>PENDING_LOOT_LIMIT)return false;
 const unique=new Set();
 for(const row of rows){
  if(!row||!bounded(row.serial,1,serial)||unique.has(row.serial))return false;
  unique.add(row.serial);
  if(row.kind==='gear'){if(!row.gear)return false;}
  else if(row.kind!=='stack'||typeof row.id!=='string'||!Object.hasOwn(GOODS,row.id)||!bounded(row.count,1,stackLimit(row.id))||
    !bounded(row.at,0,Number.MAX_SAFE_INTEGER)||typeof row.source!=='string'||row.source.length>500)return false;
 }
 return true;
}
