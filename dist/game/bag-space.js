import {expandedStorage} from '../scope.js';
import {GOODS} from './items.js';
import {catalog} from './trades/catalog.js';

export const BAG_TIERS=Object.freeze([
 ['Phàm Nhân Túi',100],['Tụ Linh Túi',150],['Trữ Vật Túi',200],['Huyền Không Túi',300],
 ['Địa Linh Túi',400],['Thiên Không Túi',500],['Càn Khôn Túi',650],['Tu Di Túi',800],
 ['Vạn Tượng Túi',1000],['Vô Cực Tiên Túi',1500],['Hỗn Độn Thần Túi',2000]
].map(([name,slots])=>Object.freeze({name,slots})));
export const MAX_BAG_SPACE=2000;
export const PENDING_LOOT_LIMIT=200;
const DEFERRED_LOOT_LIMIT=4096;
export const BATTLE_LOOT_RESERVE=64;
export const BAG_PACKS=Object.freeze([10,25,50,100]);

const bounded=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const stackSlots=(n,limit)=>Math.ceil(Math.max(0,n)/limit);
const sum=values=>Object.values(values||{}).reduce((total,n)=>total+n,0);
export const bagEnabled=c=>expandedStorage()&&c.journey.bagSpace!==undefined;
export const pendingLoot=c=>c.journey.pendingLoot??[];
export const deferredLoot=c=>c.journey.deferredLoot??[];
export const rewardsHeld=c=>bagEnabled(c)&&deferredLoot(c).length>0;
export const allHeldLoot=j=>[...(j.pendingLoot??[]),...(j.deferredLoot??[])];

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

export function initializeNewExpandedBag(c){
 if(expandedStorage()&&!c.journey.bagSpace){
  c.journey.bagSpace={version:1,tier:1,extra:0,floor:0};
  c.journey.pendingLoot=[];
 }
 return c;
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

export function stackLotCount(c,id,grade=null,mark=null){
 const grades=c.trades?.qualities[id],marks=c.trades?.marks?.[id]?.[grade];
 if(grade===null)return Math.max(0,(c.inventory[id]||0)-sum(grades));
 if(mark===null)return Math.max(0,(grades?.[grade]||0)-sum(marks));
 return marks?.[mark]||0;
}

export function stackRoom(c,id,grade=null,mark=null){
 const limit=stackLimit(id),held=c.inventory[id]||0,lot=stackLotCount(c,id,grade,mark);
 const gradeRoom=grade===null?Number.MAX_SAFE_INTEGER:999999999-(c.trades.qualities[id]?.[grade]||0);
 const available=bagCapacity(c)-bagOccupancy(c);
 if(available<0)return 0;
 return Math.max(0,Math.min(gradeRoom,Number.MAX_SAFE_INTEGER-held,available*limit+(lot%limit===0?0:limit-lot%limit)));
}
export const plainStackRoom=(c,id)=>stackRoom(c,id);

export function reserveLootSpace(c,slots){
 return !bagEnabled(c)||!rewardsHeld(c)&&pendingLoot(c).length+slots<=PENDING_LOOT_LIMIT;
}

function saveHeldLoot(c,list,row){
 const serial=(c.journey.pendingLootSerial??0)+1;
 if(!Number.isSafeInteger(serial))throw Error('Kho chiến lợi phẩm đã đạt giới hạn mã nhận.');
 c.journey.pendingLootSerial=serial;
 list.push({...row,serial});
}

export function parkLoot(c,row,{reserve=0,defer=false}={}){
 if(!bagEnabled(c))throw Error('Kho chiến lợi phẩm chờ nhận chưa mở.');
 const entries=pendingLoot(c),free=Math.max(0,PENDING_LOOT_LIMIT-entries.length-reserve);
 const limit=row.kind==='gear'?1:stackLimit(row.id);
 const count=row.kind==='gear'?1:row.count;
 if(Math.ceil(count/limit)>free&&!defer)throw Error('Kho chiến lợi phẩm chờ nhận đã đầy.');
 if(Math.ceil(count/limit)>free&&deferredLoot(c).length>=DEFERRED_LOOT_LIMIT)throw Error('Cần nhận chiến lợi phẩm đã giữ trước khi tiếp tục.');
 if(row.kind==='gear'){
  saveHeldLoot(c,free?entries:(c.journey.deferredLoot??=[]),row);
  return;
 }
 let remaining=count;
 for(let i=0;remaining&&i<free;i++){
  const part=Math.min(limit,remaining);
  saveHeldLoot(c,entries,{...row,count:part});
  remaining-=part;
 }
 if(remaining)saveHeldLoot(c,c.journey.deferredLoot??=[],{...row,count:remaining});
}

export function claimPendingLoot(c,serial,fromDeferred=false){
 if(!bagEnabled(c))throw Error('Hãy mở kho Chiến đấu mở rộng.');
 const entries=fromDeferred?deferredLoot(c):pendingLoot(c),index=entries.findIndex(entry=>entry.serial===serial);
 if(index<0)throw Error('Chiến lợi phẩm đã được nhận.');
 const row=entries[index];
 let claimed=row;
 if(row.kind==='gear'){
  if(bagSpaceRemaining(c)<1)throw Error('Hãy giải phóng một ô túi để nhận trang bị.');
  c.journey.gear.push(row.gear);
 }else{
  const {id,grade=null,mark=null,at,source}=row,room=stackRoom(c,id,grade,mark);
  const count=fromDeferred?Math.min(row.count,stackLimit(id),room):row.count;
  if(count===0||room<count)throw Error('Túi chưa đủ chỗ cho lô chiến lợi phẩm này.');
  claimed={...row,count};
  adjustStackLot(c,id,grade,mark,count);
  if(!c.journey.received[id]||c.journey.received[id].at<=at)c.journey.received[id]={at,source};
  if(count<row.count){
   entries.splice(index,1);
   saveHeldLoot(c,entries,{...row,count:row.count-count});
   return claimed;
  }
 }
 entries.splice(index,1);
 if(fromDeferred&&!entries.length)delete c.journey.deferredLoot;
 return claimed;
}

export function adjustStackLot(c,id,grade,mark,change){
 c.inventory[id]=(c.inventory[id]||0)+change;
 if(grade===null)return;
 const grades=c.trades.qualities[id]??={};
 grades[grade]=(grades[grade]||0)+change;
 if(!grades[grade])delete grades[grade];
 if(mark===null)return;
 const marked=c.trades.marks[id]??={},marks=marked[grade]??={};
 marks[mark]=(marks[mark]||0)+change;
 if(!marks[mark])delete marks[mark];
}

export function ensurePurchaseRoom(c,kind,id,count,grade=null,mark=null){
 if(!bagEnabled(c))return;
 const room=kind==='gear'?bagSpaceRemaining(c):stackRoom(c,id,grade,mark);
 if(count<=room)return;
 const spill=Math.ceil((count-room)/(kind==='gear'?1:stackLimit(id)));
 if(!reserveLootSpace(c,spill+(c.battle?BATTLE_LOOT_RESERVE:0)))throw Error('Cần chỗ trong túi hoặc kho chờ trước khi mua. Linh thạch chưa bị trừ.');
}

export function receivePurchaseStack(c,id,count,at,source,grade=null){
 const available=Math.min(count,stackRoom(c,id,grade));
 if(available){
  adjustStackLot(c,id,grade,null,available);
  c.journey.received[id]={at,source};
 }
 if(available<count)parkLoot(c,{kind:'stack',id,grade,count:count-available,at,source},{
  reserve:c.battle?BATTLE_LOOT_RESERVE:0
 });
}

export function validBagSpace(j){
 if(j.bagSpace===undefined)return j.pendingLoot===undefined&&j.pendingLootSerial===undefined&&j.deferredLoot===undefined;
 const state=j.bagSpace,rows=j.pendingLoot,serial=j.pendingLootSerial??0,deferred=j.deferredLoot??[];
 if(!expandedStorage()||!state||state.version!==1||!bounded(state.floor,0,MAX_BAG_SPACE)||!bounded(state.tier,1,BAG_TIERS.length)||
   !bounded(state.extra,0,MAX_BAG_SPACE)||!bounded(serial,0,Number.MAX_SAFE_INTEGER)||!Array.isArray(rows)||rows.length>PENDING_LOOT_LIMIT||
   !Array.isArray(deferred)||deferred.length>DEFERRED_LOOT_LIMIT)return false;
 const unique=new Set();
 function validRow(row,deferredRow){
  if(!row||!bounded(row.serial,1,serial)||unique.has(row.serial))return false;
  unique.add(row.serial);
  if(row.kind==='gear')return !!row.gear;
  const max=deferredRow?Number.MAX_SAFE_INTEGER:stackLimit(row.id);
  if(row.kind!=='stack'||typeof row.id!=='string'||!Object.hasOwn(GOODS,row.id)||!bounded(row.count,1,max)||
    !bounded(row.at,0,Number.MAX_SAFE_INTEGER)||typeof row.source!=='string'||row.source.length>500)return false;
  const {grade=null,mark=null}=row;
  return (grade===null||Object.hasOwn(catalog,row.id)&&bounded(grade,0,5))&&
   (mark===null||grade!==null&&catalog[row.id]?.category==='pill'&&bounded(mark,0,9));
 }
 return rows.every(row=>validRow(row,false))&&deferred.every(row=>validRow(row,true));
}
