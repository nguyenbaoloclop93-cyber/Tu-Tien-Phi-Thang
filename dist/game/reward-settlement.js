import {GOODS} from './items.js';
import {buildProtectedGear,ownerAssignment} from './equipment.js';
import {adjustStackLot,bagCapacity,bagEnabled,bagOccupancy,BATTLE_LOOT_RESERVE,parkLoot,stackLimit,stackLotCount} from './bag-space.js';

export function rewardFrame(c){
 if(!bagEnabled(c))return null;
 const {gear,bagSpace}=c.journey,{qualities,marks}=c.trades;
 return {inventory:{...c.inventory},journey:{gear:gear.slice(),bagSpace:{...bagSpace}},
  trades:structuredClone({qualities,marks})};
}

function* stackLots(c,id){
 yield [null,null];
 for(const grade of Object.keys(c.trades.qualities[id]??{}).map(Number)){
  yield [grade,null];
  for(const mark of Object.keys(c.trades.marks?.[id]?.[grade]??{}).map(Number))yield [grade,mark];
 }
}

// All player actions and offline settlement slices converge here, inside the
// same IndexedDB transaction as balances, reward receipts and playtime.
export function settleRewardOverflow(c,before){
 if(!before||!bagEnabled(c))return;
 // An existing overfull save stays playable, but cannot add another occupied
 // slot. Its original equipment and inventory are not silently reclassified.
 const ceiling=Math.max(bagCapacity(c),before.journey.bagSpace?bagOccupancy(before):0);
 let excess=bagOccupancy(c)-ceiling;
 if(excess<=0)return;
 const options={reserve:c.battle?BATTLE_LOOT_RESERVE:0,defer:true};
 for(const id of Object.keys(c.inventory)){
  if(excess<=0)break;
  if(!Object.hasOwn(GOODS,id))continue;
  const limit=stackLimit(id);
  for(const [grade,mark] of stackLots(c,id)){
   const count=stackLotCount(c,id,grade,mark);
   const existing=stackLotCount(before,id,grade,mark);
   if(count<=existing)continue;
   const slots=Math.ceil(count/limit),keep=Math.max(0,slots-excess)*limit;
   const move=Math.min(count-existing,count-keep);
   const released=slots-Math.ceil((count-move)/limit);
   if(!released)continue;
   const {at,source}=c.journey.received[id]??{at:c.lastAt,source:'Thưởng đã quyết toán'};
   parkLoot(c,{kind:'stack',id,grade,mark,count:move,at,source},options);
   adjustStackLot(c,id,grade,mark,-move);
   excess-=released;
   if(excess<=0)break;
  }
 }
 if(excess>0){
  const oldGear=new Set(before.journey.gear.map(g=>g.uid)),moved=new Set();
  for(let index=c.journey.gear.length-1;index>=0&&excess>0;index--){
   const gear=c.journey.gear[index];
   if(oldGear.has(gear.uid)||ownerAssignment(c,gear.uid)||buildProtectedGear(c,gear.uid)||c.trades.relic?.uid===gear.uid)continue;
   parkLoot(c,{kind:'gear',gear},options);
   moved.add(gear.uid);
   excess--;
  }
  if(moved.size)c.journey.gear=c.journey.gear.filter(gear=>!moved.has(gear.uid));
 }
 if(excess>0)throw Error('Hành trang thiếu chỗ cho vật phẩm đang liên kết. Giao dịch chưa được quyết toán.');
}
