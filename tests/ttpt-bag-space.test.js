import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,createCharacter,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {BALANCE} from '../dist/game/adventure.js';
import {GEAR,GOODS} from '../dist/game/items.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {readSave} from '../dist/game/storage.js';
import {hasBattleLootRoom,startBattle} from '../dist/game/combat.js';
import {give} from '../dist/game/trades/state.js';
import {availableGear,makeGear} from '../dist/game/equipment.js';
import {bagCapacity,bagOccupancy,bagQuote,enrollBag,expandBag,claimPendingLoot,pendingLoot,parkLoot,BAG_TIERS,BATTLE_LOOT_RESERVE,PENDING_LOOT_LIMIT,stackLimit} from '../dist/game/bag-space.js';
import {MAX_EXTRA_DRAWS} from '../dist/game/encounter-rewards.js';
import {bindAccount} from '../dist/scope.js';
import {bagView} from '../dist/ui/bag-view.js';

const T=Date.UTC(2026,11,11),GEAR_ID=Object.keys(GEAR)[0];
function fixture(){
 const c=createCharacter({name:'Hành trang thử',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'large-bag'},T);
 c.stage=17;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 c.stones='99999999999';
 return c;
}
const extend=(c,request)=>{
 const quote=bagQuote(c,request);
 return expandBag(c,request,quote.key);
};

test('capacity follows exact lots, keeps existing gear room and rejects stale quotes',()=>{
 const c=fixture();
 assert.throws(()=>enrollBag(c,BALANCE.gearLimit),/kho Chiến đấu/);
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?save=expansion'}});
 assert(bindAccount({site:'tu-tien-phi-thang',scope:'b'.repeat(64),legacy:true}));
 const before=bagOccupancy(c);
 give(c,'hpPill',999,2,1);give(c,'hpPill',1,2,2);give(c,'hpPill',1,3);
 assert.equal(bagOccupancy(c),before+3);
 const preserved=structuredClone(c.inventory),legacy=availableGear(c);
 enrollBag(c,BALANCE.gearLimit);
 assert.equal(BAG_TIERS.length,11);
 assert.equal(availableGear(c),legacy);
 assert.deepEqual(c.inventory,preserved);
 const q=bagQuote(c,25),money=BigInt(c.stones);
 assert.equal(expandBag(c,25,q.key),q.from+25);
 assert.equal(BigInt(c.stones),money-q.cost);
 assert.throws(()=>expandBag(c,25,q.key),/đã thay đổi/);
 assert.equal(BigInt(c.stones),money-q.cost);
 const capacity=bagCapacity(c);
 extend(c,'tier');
 assert.equal(c.journey.bagSpace.extra,25);
 assert.ok(bagCapacity(c)>capacity);
 const large=fixture();large.inventory.hpPill=3_000_000;
 const saved=structuredClone(large);
 assert.throws(()=>enrollBag(large,BALANCE.gearLimit),/2.000/);
 assert.deepEqual(large,saved);
});

test('a winning battle keeps overflow lots and gear IDs, with a bounded wait list and one claim',()=>{
 const c=fixture();c.journey.visits.village=3;
 const enemy=ENEMIES.rootboar;
 for(const row of enemy.loot)if(GOODS[row.id])c.inventory[row.id]=stackLimit(row.id);
 enrollBag(c,BALANCE.gearLimit);
 while(availableGear(c))makeGear(c,GEAR_ID,0,'Kiểm tra',T);
 assert.equal(bagOccupancy(c),bagCapacity(c));
 assert(hasBattleLootRoom(c));
 startBattle(c,enemy.id,T);
 advance(c,T+120000);
 assert.equal(c.journey.lastFight.result,'win');
 const overflow=pendingLoot(c);
 assert(overflow.length>0);
 assert.equal(c.journey.lastFight.loot.parked,overflow.reduce((n,row)=>n+(row.count??1),0));
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 assert.deepEqual(loaded,c);
 const row=pendingLoot(loaded)[0];
 assert.throws(()=>claimPendingLoot(loaded,row.serial),/ô túi|đủ chỗ/);
 extend(loaded,10);
 const claimed=claimPendingLoot(loaded,row.serial);
 assert.deepEqual(claimed,row);
 assert.throws(()=>claimPendingLoot(loaded,row.serial),/đã được nhận/);
 if(row.kind==='gear')assert.equal(loaded.journey.gear.filter(g=>g.uid===row.gear.uid).length,1);
 else assert.equal(loaded.inventory[row.id],c.inventory[row.id]+row.count);
 while(pendingLoot(loaded).length<PENDING_LOOT_LIMIT-BATTLE_LOOT_RESERVE+1)
  parkLoot(loaded,{kind:'stack',id:'hpPill',count:1,at:T,source:'Kiểm tra'});
 assert.equal(hasBattleLootRoom(loaded),false);
 assert.throws(()=>startBattle(loaded,'wolf',loaded.lastAt),/Giải phóng kho chờ/);
 assert.deepEqual(readSave(loaded).journey.pendingLoot,loaded.journey.pendingLoot);
});

test('a 2,000-slot character keeps all gear through the reader and the paginated bag',()=>{
 const c=fixture();enrollBag(c,BALANCE.gearLimit);
 for(let tier=2;tier<BAG_TIERS.length;tier++)extend(c,'tier');
 assert.equal(bagCapacity(c),2000);
 assert.equal(bagQuote(c,10),null);
 while(availableGear(c)>0)makeGear(c,GEAR_ID,0,'Kiểm tra',T);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 assert.equal(bagOccupancy(loaded),2000);
 assert.deepEqual(loaded.journey.gear,c.journey.gear);
 assert.match(bagView(loaded,{selected:new Set(),bagPage:40}),/data-capacity-warning="full"/);
 assert.ok((bagView(loaded,{selected:new Set()}).match(/data-pick=/g)||[]).length<=48);
});

test('existing loot tables can reserve room for their maximum combat grant',()=>{
 for(const enemy of Object.values(ENEMIES)){
  const area=AREAS[enemy.area],group=['boss','hidden'].includes(enemy.rank)?1.35:20**.65;
  const upper=enemy.loot.reduce((n,row)=>{
   if(['qi','stones'].includes(row.id))return n;
   const items=row.id===area.resource?Math.round(row.max*group):row.max;
   return n+(GOODS[row.id]?Math.ceil(items/stackLimit(row.id)):items);
  },0);
  assert.ok(upper+MAX_EXTRA_DRAWS<=BATTLE_LOOT_RESERVE,enemy.id);
 }
});
