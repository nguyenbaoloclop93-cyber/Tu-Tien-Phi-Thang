import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter,advance,startBattle,stats,setTraining} from '../dist/game/engine.js';
import {readSave,importCopy} from '../dist/game/storage.js';
import {SAVE_VERSION} from '../dist/game/data.js';
import {SKILLS,STRATEGIES,EFFECTS,BALANCE,STAT_NAMES,achievements,claim} from '../dist/game/adventure.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GEAR,GOODS,SLOTS,EQUIP_SLOTS,slotsOf,RARITIES} from '../dist/game/items.js';
import {foeStats,visit,gate,startFarm,retreat,consume} from '../dist/game/combat.js';
import {makeGear,gearValues,equip,unequipSlot,unequipAll,allBonuses,buy,sellStack,dispose,enhance,upgradeInfo,shopPrice,quickEquip,findGear} from '../dist/game/equipment.js';
import {normalizeVitals} from '../dist/game/stats.js';
const T=1740000000000;
const make=(over={})=>createCharacter({name:'Tu sĩ',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'test-a',...over},T);
const copy=c=>readSave(JSON.parse(JSON.stringify(c)));
function resolve(c,ms=120000){advance(c,c.lastAt+ms,true);readSave(c);return c.journey.lastFight}
function funded(){const c=make();c.stones='9999999';for(const k of Object.keys(GOODS))c.inventory[k]=1000;return c}
test('linked content catalog contains distinct enemies, rolls, equipment profiles and all target counts',()=>{
 assert.equal(Object.keys(AREAS).length,55);assert.equal(Object.values(AREAS).filter(a=>!a.parentId).length,11);assert.equal(Object.values(ENEMIES).filter(e=>e.source!=='master-v32').length,241);assert.equal(new Set(Object.values(ENEMIES).map(e=>e.kind)).size,10);
 assert.equal(Object.keys(GEAR).length,992);assert.equal(Object.values(GEAR).filter(g=>!g.ownerType).length,112);assert.equal(Object.keys(SLOTS).length,38);assert.equal(Object.keys(EQUIP_SLOTS).length,38);assert.equal(Object.values(GEAR).filter(g=>!g.ownerType&&g.slot==='relic').length,8);assert.equal(new Set(Object.values(GEAR).filter(g=>!g.ownerType&&g.slot==='weapon').map(g=>g.kind)).size,9);
 assert.equal(Object.keys(EFFECTS).length,10);assert.equal(Object.keys(STRATEGIES).length,4);assert.equal(Object.values(GOODS).filter(g=>g.category==='pill'&&!g.rite).length,7);assert.equal(Object.keys(GOODS).filter(k=>/^mat\d+$/.test(k)).length,20);assert.equal(achievements.length,11);assert.equal(RARITIES.length,10);
 for(const a of Object.values(AREAS)){assert.ok(a.enemies.length>=18);assert.equal(ENEMIES[a.boss].rank,'boss');assert.equal(ENEMIES[a.hidden].rank,'hidden')}
 for(const e of Object.values(ENEMIES)){assert(AREAS[e.area]);assert(e.skills.every(id=>SKILLS[id]));for(const r of e.loot){assert(GOODS[r.id]||['qi','stones','gear','relic'].includes(r.id));assert(r.max>=r.min&&r.chance>0&&r.chance<=1)}}
});
test('migrated in-flight release fixture remains intact and can finish without duplicate credit',()=>{
 const raw=JSON.parse(readFileSync('tests/fixtures/v0.1.0.json','utf8')),c=readSave(raw);assert.equal(c.saveVersion,SAVE_VERSION);for(const k of ['stage','qi','hp','difficulty','stones','inventory','battle','training','rng','logs','lastAt'])assert.deepEqual(c[k],raw[k]);assert.equal(raw.saveVersion,1);assert.equal(raw.journey,undefined);resolve(c);const mark=JSON.stringify(c);advance(c,c.lastAt,true);assert.equal(JSON.stringify(c),mark);assert.equal(c.wins,1);assert.equal(importCopy(c).journey.earned,'6')
});
test('fight resume, seeded randomness and advance partitioning reproduce exact battle and loot',()=>{
 const a=make();startBattle(a,'wolf',T);advance(a,T+1400);const b=copy(a);
 for(let t=T+1500;t<=T+50100;t+=100)advance(a,t,true);advance(b,T+50100,true);
 assert.equal(a.qi,b.qi);assert.equal(a.carry,b.carry);assert.equal(a.journey.rewardQi,b.journey.rewardQi);assert.deepEqual(a.journey.lastFight,b.journey.lastFight);assert.deepEqual(a.journey.gear,b.journey.gear);assert.equal(a.stones,b.stones);assert.equal(a.hp,b.hp);assert.equal(a.journey.mp,b.journey.mp);const old=b.stones;advance(b,b.lastAt,true);assert.equal(b.stones,old)
});
test('manual fight and farming continue cultivation and respect manual pause',()=>{
 const c=make();assert.equal(c.training,true);startBattle(c,'wolf',T);
 advance(c,T+300);assert(BigInt(c.qi)>0n);retreat(c,c.lastAt);
 startFarm(c,c.lastAt);const before=BigInt(c.qi);advance(c,T+600);assert(BigInt(c.qi)>before);
 setTraining(c,c.lastAt);assert.equal(c.training,false);
});
test('enemy and loss/reward rules snapshot when difficulty is changed mid-fight',()=>{
 const a=make(),b=structuredClone(a);startBattle(a,'wolf',T);startBattle(b,'wolf',T);b.difficulty='inverse';assert.deepEqual(a.battle.factor,b.battle.factor);resolve(a);resolve(b);assert.deepEqual(a.journey.lastFight,b.journey.lastFight);startBattle(b,'wolf',b.lastAt);assert.equal(b.battle.factor.enemy,1.45)
});
test('worn and locked gear cannot be dismantled, bulk change is atomic, item rolls persist',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',3,'Thử',T);const bare=stats(c).atk;equip(c,g.uid);assert(stats(c).atk>bare);const withGear=stats(c).atk;equip(c,g.uid);assert.equal(stats(c).atk,withGear);assert.deepEqual(copy(c).journey.gear,c.journey.gear);assert.throws(()=>dispose(c,[g.uid],'sell',T));equip(c,g.uid,true);assert.equal(stats(c).atk,bare);g.locked=true;const h=makeGear(c,'aoVai',1,'Thử',T);assert.throws(()=>dispose(c,[h.uid,g.uid],'salvage',T));assert.equal(c.journey.gear.length,2);g.locked=false;const old=c.inventory.mat01;assert(dispose(c,[h.uid,g.uid],'salvage',T)>0);assert(c.inventory.mat01>old);assert.equal(c.journey.gear.length,0)
});
test('purchase and sale charge exact integer balances, refusal and resale eliminate arbitrage',()=>{
 const c=make(),initial=c.stones;assert.throws(()=>buy(c,'kiemTruc',99,T));assert.equal(c.stones,initial);assert.throws(()=>buy(c,'hpPill',-1,T));c.stones='1000';buy(c,'hpPill',3,T);assert.equal(c.inventory.hpPill,3);sellStack(c,'hpPill',2,T);assert.equal(c.inventory.hpPill,1);assert.equal(BigInt(c.stones),1000n-BigInt(shopPrice('hpPill')*3-GOODS.hpPill.price*2));
 for(const [k,m] of Object.entries(GOODS)){if(m.buy===null)assert.throws(()=>buy(c,k,1,T));else assert(shopPrice(k)>m.price)}for(const v of Object.values(GEAR))assert(shopPrice(v.id)>v.price)
});
test('enhancement levels 0–50, success and failure, cost preview and no item destruction',()=>{
 const c=funded(),g=makeGear(c,'kiemTruc',1,'Thử',T);for(let i=0;i<50;i++){const a=upgradeInfo(c,g);if(i<15)assert.equal(a.chance,[1,.85,.65,.45,.25][Math.floor(i/3)]);c.rng=1972;assert(enhance(c,g.uid,i,T));assert.equal(g.plus,i+1);assert.throws(()=>enhance(c,g.uid,i,T))}
 assert.throws(()=>enhance(c,g.uid,50,T));const h=makeGear(c,'aoVai',0,'Thử',T);h.plus=12;const initial=BigInt(c.stones),a=upgradeInfo(c,h);c.rng=1000;assert.equal(enhance(c,h.uid,12,T),false);assert.equal(h.plus,12);assert.equal(BigInt(c.stones),initial-BigInt(a.stones));assert(findGear(c,h.uid))
});
test('equipment and relics have real stat and combat effects; quick equip honors slot/quality filters',()=>{
 const c=funded();c.stage=40;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;const base=stats(c).rate;const orb=makeGear(c,'tuLinhChau',1,'Thử',T);equip(c,orb.uid);assert(stats(c).rate>base);const mirror=makeGear(c,'hoTamKinh',2,'Thử',T);equip(c,mirror.uid);startBattle(c,'wolf',T);advance(c,T+600);assert(c.battle?.p.fx.shield||c.journey.lastFight?.result==='win');retreat(c,c.lastAt);const plain=makeGear(c,'kiemTruc',0,'Thử',T),rare=makeGear(c,'kiemTruc',2,'Thử',T);quickEquip(c,2,'weapon');assert.equal(c.journey.equipped.weapon,rare.uid);assert.notEqual(plain.uid,rare.uid)
});
test('boss condition, two phases, rewards, cooldown, early unlock and elite combat are executable',()=>{
 const c=funded();c.stage=8;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.visits.village=3;const a=AREAS.village;startBattle(c,'golem',T);assert.equal(resolve(c).result,'win');startBattle(c,a.boss,c.lastAt);assert.equal(resolve(c).result,'win');assert(c.journey.bosses[a.boss].next>c.lastAt);assert.throws(()=>startBattle(c,a.boss,c.lastAt));c.stage=0;c.realmLevel=migratedLevel(c.stage);normalizeVitals(c);visit(c,'forest',c.lastAt);assert.equal(c.journey.area,'forest')
});
test('loss, withdrawal and deadline do not generate win loot or negative balances',()=>{
 const c=make({difficulty:'inverse'});c.journey.visits.village=3;const id=AREAS.village.boss;startBattle(c,id,T);c.battle.e.s.atk=100000;c.battle.e.s.hp=c.battle.e.hp=10000;const result=resolve(c);assert.equal(result.result,'loss');assert.equal(c.wins,0);assert(BigInt(c.stones)>=0n);c.hp=stats(c).hp;startBattle(c,'wolf',c.lastAt);const old=c.stones;retreat(c,c.lastAt);assert.equal(c.journey.lastFight.result,'retreat');assert.equal(c.stones,old);
 startBattle(c,'wolf',c.lastAt);const b=c.battle;b.elapsed=89999;b.nextE=b.nextP=b.nextPulse=91000;advance(c,c.lastAt+1);assert.equal(c.journey.lastFight.result,'retreat')
});
test('automatic medicine respects HP threshold, stock, cooldown and maximum per encounter',()=>{
 const c=funded();c.hp=45;c.journey.strategy.hp=100;c.journey.strategy.maxPills=1;c.journey.visits.village=3;startBattle(c,AREAS.village.boss,T);const old=c.inventory.hpPill;advance(c,T+600);assert.equal(c.inventory.hpPill,old-1);assert.equal(c.battle.pills,1);assert.throws(()=>consume(c,'hpPill',T+5000));resolve(c);assert.equal(c.inventory.hpPill,old-1)
});
test('harmful statuses cleanse, independent cooldown and bounded stacking',()=>{
 const c=funded();startBattle(c,'wolf',T);const p=c.battle.p;p.fx.poison={until:4000,value:2,stacks:3,source:'Độc Vân'};consume(c,'antidote',T);assert(!p.fx.poison);p.fx.weak={until:5000,value:1,stacks:1,source:'Tán Khí'};consume(c,'clearPill',T);assert(!p.fx.weak);assert.equal(c.battle.pills,2);readSave(c)
});
test('farm caps fights, disallows autonomous bosses, honors reserves and offline idempotency',()=>{
 const c=make();c.journey.farm.max=3;startFarm(c,T);const report=advance(c,T+72*3600000,true);assert.equal(report.ms,8*3600000);assert.equal(c.journey.farm.session.battles,3);assert.equal(c.journey.farm.active,false);assert.equal(Object.keys(c.journey.bosses).length,0);assert.equal(report.wins,c.journey.farm.session.wins);assert.equal(report.gain,c.qi);assert(BigInt(report.gain)>BigInt(c.journey.farm.session.qi));assert.equal(advance(c,c.lastAt,true),null);assert.equal(c.journey.farm.session.battles,3);
 c.journey.farm.needPills=true;c.inventory.hpPill=0;startFarm(c,c.lastAt);advance(c,c.lastAt+1000);assert.equal(c.journey.farm.active,false);assert.match(c.journey.farm.session.reason,/Hết/)
});
test('gear capacity blocks ordering and new fights, guarantees the last drop and stops farm',()=>{
 const c=funded();for(let i=0;i<BALANCE.gearLimit-1;i++)makeGear(c,'kiemTruc',0,'Thử',T);assert.throws(()=>buy(c,'kiemTruc',2,T));c.stage=20;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.visits.village=3;startBattle(c,AREAS.village.boss,T);resolve(c);assert(c.journey.gear.length>=BALANCE.gearLimit);assert.throws(()=>startFarm(c,c.lastAt));assert.throws(()=>startBattle(c,'wolf',c.lastAt));readSave(c)
});
test('long offline highest realm farms produce finite valid survivors across all four tactics',()=>{
 for(const tactic of Object.keys(STRATEGIES)){const c=funded();c.stage=40;c.realmLevel=migratedLevel(c.stage);c.journey.tactic=tactic;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;visit(c,'altar',T);for(const g of Object.values(GEAR).filter(g=>!g.ownerType&&g.stage>20))makeGear(c,g.id,3,'Thử',T);quickEquip(c);c.journey.farm.max=8;startFarm(c,T);resolve(c,365*86400000);assert(!c.journey.farm.active);assert(c.journey.farm.session.battles<=8);assert(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));assert(BigInt(c.stones)>=0n)}
});
test('achievement rewards are claimed once and equipment stat forgery is rejected',()=>{
 const c=make();startBattle(c,'wolf',T);retreat(c,T);const old=BigInt(c.stones);claim(c,'first',T);assert.equal(BigInt(c.stones),old+6n);assert.throws(()=>claim(c,'first',T));assert.throws(()=>claim(c,'plus15',T));const g=makeGear(c,'kiemTruc',1,'Thử',T);c.journey.gear.push({...g});assert.throws(()=>readSave(c));c.journey.gear.pop();g.affix.pierce=Infinity;assert.throws(()=>readSave(c))
});

test('offline report counts a single manual fight and item rewards exactly once',()=>{
 const c=make();startBattle(c,'wolf',T);
 const result=advance(c,T+60000,true);
 assert.equal(result.battles,1);assert.equal(result.wins,1);
 assert.equal(result.drops,c.journey.lastFight.loot.count);
 assert.equal(result.earned,String(c.journey.lastFight.loot.stones));
 assert.equal(advance(c,T+60000,true),null);
});

test('hidden boss drops a usable protected relic token that cannot be sold or bought',()=>{
 const c=funded();c.stage=40;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;
 c.journey.visits.village=3;c.journey.hidden.village=true;
 const prior=c.inventory.bossJade;
 startBattle(c,AREAS.village.hidden,T);resolve(c);
 assert.equal(c.journey.lastFight.result,'win');assert.equal(c.inventory.bossJade,prior+1);
 assert.throws(()=>sellStack(c,'bossJade',1,c.lastAt));assert.throws(()=>buy(c,'bossJade',1,c.lastAt));
 const qi=BigInt(c.qi);consume(c,'bossJade',c.lastAt);assert(BigInt(c.qi)>qi);assert.equal(c.inventory.bossJade,prior);readSave(c)
});

test('38 distinct equipment slot types support full loadout, explicit slot swapping, allBonuses summation, and duplicate/mismatch validation',()=>{
 const c=funded();c.stage=40;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;
 for(const slotKey of Object.keys(EQUIP_SLOTS)){
  const sample=Object.values(GEAR).find(g=>g.slot===slotKey);
  assert(sample,'missing sample gear for '+slotKey);
  makeGear(c,sample.id,1,'Thử',T);
 }
 assert.equal(c.journey.gear.length,38);
 quickEquip(c);
 assert.equal(Object.keys(c.journey.equipped).length,38);
 assert.equal(new Set(Object.values(c.journey.equipped)).size,38);
 const bonus30=allBonuses(c);
 assert(bonus30.atk>0&&bonus30.def>0&&bonus30.hp>0&&bonus30.rate>0);
 readSave(c);
 const extraWeapon=makeGear(c,'kiemTruc',2,'Thử',T);
 equip(c,extraWeapon.uid,false,'weapon');
 assert.equal(c.journey.equipped.weapon,extraWeapon.uid);
 assert.equal(new Set(Object.values(c.journey.equipped)).size,38);
 const dupSave=copy(c);dupSave.journey.equipped.ring=extraWeapon.uid;
 assert.throws(()=>readSave(dupSave));
 const wrongSlotSave=copy(c);wrongSlotSave.journey.equipped.armor=extraWeapon.uid;
 assert.throws(()=>readSave(wrongSlotSave));
 unequipSlot(c,'ring');
 assert.equal(Object.keys(c.journey.equipped).length,37);
 unequipAll(c);
 assert.equal(Object.keys(c.journey.equipped).length,0);
 assert.equal(slotsOf('ring').length,1);
 assert.equal(Object.keys(SLOTS).length,38);
});
