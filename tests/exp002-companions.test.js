import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {PETS} from '../dist/game/trades/materials.js';
import {BEASTS,PUPPETS,BEAST_SLOTS,PUPPET_SLOTS,COMPANION_SKILLS} from '../dist/game/expansion/companion-catalog.js';
import {newExpansion} from '../dist/game/expansion/state.js';
import {makeGear,equip,cleanGear} from '../dist/game/equipment.js';
import {acquireBeast,identifyCompanionEgg,hatchCompanion,craftPuppet,deployCompanion,adoptLegacyCompanion,advanceCompanions,companionLevelCap,companionQiNeed,trainCompanion,feedCompanion,chargePuppet,refineCompanionSkill,evolveCompanion,equipCompanion,companionGearOwner,createBattleAllies,nextAllyEvent,tickAllies,absorbAllyDamage,finishAllies,validCompanions,validBattleAllies,startCompanionExpedition,claimCompanionExpedition} from '../dist/game/expansion/companions.js';

// Synthetic resources deliberately isolate ownership, combat and migration rules;
// these fixtures are not evidence of naturally earned balance progression.
function character(realm=10){
 const c=createCharacter({name:'Khảo nghiệm đồng hành',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'companion-fixture',difficulty:'normal'},1733000000000);
 c.stage=realm?1+(realm-1)*4:0;c.realmLevel=realm?1:0;c.stones='10000000';c.expansion=newExpansion(c);
 Object.assign(c.inventory,{spiritEssence:10000,puppetCore:10000,fusionSeal:10000,refineDust:10000,herb04_hoi_xuan:10000,mat01:10000});return c;
}
function beast(c,id='beast_exclusive_1'){acquireBeast(c,id);identifyCompanionEgg(c);advanceCompanions(c,160000);return hatchCompanion(c)}
const hero={hp:10000,mana:1000,atk:1000,def:150,speed:40,crit:.1,critDamage:1.6,accuracy:.96,dodge:.04,pierce:.02,resist:.02,leech:0,regen:0,statusResist:.06,elemental:.05};
function battle(c){return {elapsed:0,p:{s:{...hero},hp:10000,mp:1000,fx:{},cd:{},element:'moc'},e:{s:{...hero,hp:1000000},hp:1000000,mp:1000,fx:{},cd:{},element:'tho'},allies:createBattleAllies(c,hero),rng:12345,lines:[],damageDealt:0,damageTaken:0}}
test('EXP002 companions: 40 species include every legacy pet, ten unique realm signatures and twenty later puppets',()=>{
 assert.equal(Object.keys(BEASTS).length,40);assert(Object.keys(BEASTS).length<=50);assert.equal(new Set(Object.values(BEASTS).map(x=>x.name)).size,40);
 for(const old of PETS)assert.equal(BEASTS[old.id].name,old.name);
 assert.deepEqual(Object.values(BEASTS).filter(x=>x.exclusiveRealm).map(x=>x.exclusiveRealm),Array.from({length:10},(_,i)=>i+1));
 assert.equal(Object.keys(PUPPETS).length,20);assert(Math.min(...Object.values(PUPPETS).map(x=>x.realm))>Math.min(...Object.values(BEASTS).map(x=>x.realm)));
 assert.equal(Object.keys(BEAST_SLOTS).length,10);assert.equal(Object.keys(PUPPET_SLOTS).length,12);
});
test('EXP002 companions: realm gates, egg identification and duplicate acquisition are atomic',()=>{
 const c=character(0),before=structuredClone(c);assert.throws(()=>acquireBeast(c,'beast_exclusive_1'));assert.deepEqual(c,before);
 c.stage=1;c.realmLevel=1;acquireBeast(c,'beast_exclusive_1');const paid=c.stones;assert.throws(()=>acquireBeast(c,'beast_wild_1'));assert.equal(c.stones,paid);
 advanceCompanions(c,160000);assert(c.expansion.companions.egg.remaining>0);assert.throws(()=>hatchCompanion(c));identifyCompanionEgg(c);advanceCompanions(c,69999);assert.throws(()=>hatchCompanion(c));advanceCompanions(c,1);
 hatchCompanion(c);assert.equal(Object.keys(c.expansion.companions.beasts).length,1);assert.throws(()=>hatchCompanion(c));assert.throws(()=>acquireBeast(c,'beast_exclusive_1'));assert(validCompanions(c));
});
test('EXP002 companions: independent single deployment per kind and puppet energy gate',()=>{
 const c=character();beast(c);beast(c,'beast_wild_1');const p=craftPuppet(c,'puppet_1');deployCompanion(c,'beast','beast_exclusive_1');deployCompanion(c,'beast','beast_wild_1');deployCompanion(c,'puppet',p.id);
 assert.equal(createBattleAllies(c,hero).length,2);assert.equal(c.expansion.companions.activeBeast,'beast_wild_1');p.energy=0;assert.equal(createBattleAllies(c,hero).length,1);assert.throws(()=>deployCompanion(c,'puppet',p.id));chargePuppet(c,p.id);assert.equal(p.energy,100);
 c.battle={};assert.throws(()=>deployCompanion(c,'beast',null));
});
test('EXP002 companions: legacy pet migration preserves original fields and never resets progress',()=>{
 const c=character();c.trades.pet={id:PETS[0].id,uid:'beast7',element:PETS[0].element,bloodline:PETS[0].name,quality:4,level:8,bond:72,xp:141};const old=structuredClone(c.trades.pet);
 const p=adoptLegacyCompanion(c);assert.equal(p.id,old.id);assert.equal(p.quality,old.quality);assert.equal(p.bond,old.bond);assert.equal(p.xp,old.xp);assert.deepEqual(c.trades.pet,old);
 p.bond=80;adoptLegacyCompanion(c);assert.equal(p.bond,80);assert.equal(Object.keys(c.expansion.companions.beasts).length,1);assert(validCompanions(c));
});
test('EXP002 companions: passive cultivation and incubation partition exactly with no wall clock injection',()=>{
 const c=character();beast(c);deployCompanion(c,'beast','beast_exclusive_1');c.expansion.companions.beasts.beast_exclusive_1.health=0;
 const a=structuredClone(c),b=structuredClone(c);for(let i=0;i<300;i++)advanceCompanions(a,100);advanceCompanions(b,30000);
 assert.deepEqual(a.expansion.companions,b.expansion.companions);const before=structuredClone(b.expansion.companions);advanceCompanions(b,0);assert.deepEqual(b.expansion.companions,before);assert.throws(()=>advanceCompanions(b,-1));assert.throws(()=>advanceCompanions(b,.5));
});
test('EXP002 companions: tu vi debits exact levels and cannot exceed the owner',()=>{
 const c=character(1);c.realmLevel=5;const p=beast(c);p.qi='100000';const amount=companionQiNeed(p);const before=p.qi;trainCompanion(c,'beast',p.id);assert.equal(BigInt(p.qi),BigInt(before)-BigInt(amount));
 assert.equal(trainCompanion(c,'beast',p.id,20),3);assert.equal(p.level,companionLevelCap(c));assert.throws(()=>trainCompanion(c,'beast',p.id));
 const state=structuredClone(c);assert.throws(()=>trainCompanion(c,'beast',p.id,0));assert.deepEqual(c,state);
});
test('EXP002 companions: skills, evolution, food and equipment enforce independent progression',()=>{
 const c=character();const p=beast(c);assert.throws(()=>refineCompanionSkill(c,'beast',p.id,'ultimate'));assert.throws(()=>evolveCompanion(c,'beast',p.id));
 p.level=60;p.bond=100;refineCompanionSkill(c,'beast',p.id,'ultimate');assert.equal(p.skills.ultimate,1);evolveCompanion(c,'beast',p.id);assert.equal(p.evolution,1);assert.equal(p.quality,2);
 p.health=0;feedCompanion(c,'beast',p.id);assert.equal(p.health,2500);
 const gear=makeGear(c,'kiemTruc',1,'QA fixture',c.lastAt);equip(c,gear.uid);assert.throws(()=>equipCompanion(c,'beast',p.id,gear.uid));equip(c,gear.uid,true);equipCompanion(c,'beast',p.id,gear.uid);assert.equal(companionGearOwner(c,gear.uid).id,p.id);
 const other=beast(c,'beast_wild_1');assert.throws(()=>equipCompanion(c,'beast',other.id,gear.uid));equipCompanion(c,'beast',p.id,gear.uid,true);assert.equal(companionGearOwner(c,gear.uid),null);assert(validCompanions(c));
});
test('EXP002 companions: actors use independent HP, mana, cooldowns, energy and conservative power caps',()=>{
 const c=character();const p=beast(c),q=craftPuppet(c,'puppet_1');p.level=q.level=companionLevelCap(c);for(const k of Object.keys(COMPANION_SKILLS)){p.skills[k]=5;q.skills[k]=5}deployCompanion(c,'beast',p.id);deployCompanion(c,'puppet',q.id);
 const b=battle(c);assert(b.allies[0].s.atk<=hero.atk*.16);assert(b.allies[1].s.atk<=hero.atk*.24);assert(b.allies[1].s.atk>b.allies[0].s.atk);
 b.elapsed=nextAllyEvent(b);tickAllies(c,b);assert(b.allyDamage>0);assert(b.allies.every(a=>a.mp<a.s.mana));assert(b.allies.every(a=>a.cd.ultimate>b.elapsed));assert(b.allies[1].energy<100);assert.equal(b.p.mp,1000);assert(validBattleAllies(b,c));
 const old=structuredClone(b);tickAllies(c,b);assert.deepEqual(b,old,'repeated event cannot recast skill');
 b.elapsed=nextAllyEvent(b);tickAllies(c,b);assert(validBattleAllies(b,c));
});
test('EXP002 companions: protection conserves damage and dead allies serialize throughout later combat',()=>{
 const c=character();const p=beast(c),q=craftPuppet(c,'puppet_1');p.strategy=q.strategy='defense';deployCompanion(c,'beast',p.id);deployCompanion(c,'puppet',q.id);const b=battle(c);
 const before=b.allies.reduce((n,a)=>n+a.hp,0);const remain=absorbAllyDamage(c,b,1000);const lost=before-b.allies.reduce((n,a)=>n+a.hp,0);assert.equal(remain+lost,1000);assert(lost<=400);
 b.allies[0].hp=0;b.elapsed=1100;tickAllies(c,b);assert(validBattleAllies(b,c));const hp=b.allies[0].hp;absorbAllyDamage(c,b,100);assert.equal(b.allies[0].hp,hp);
});
test('EXP002 companions: energy exhaustion and finishing rewards are durable and idempotent',()=>{
 const c=character(),q=craftPuppet(c,'puppet_1');deployCompanion(c,'puppet',q.id);const b=battle(c);b.allies[0].energy=1;b.elapsed=800;tickAllies(c,b);assert.equal(b.allies[0].energy,0);
 const damage=b.allyDamage||0;for(let t=1000;t<=10000;t+=1000){b.elapsed=t;tickAllies(c,b)}assert.equal(b.allyDamage||0,damage);
 finishAllies(c,b,'win');const after=structuredClone(q);finishAllies(c,b,'win');assert.deepEqual(q,after);assert.equal(q.energy,0);assert(BigInt(q.qi)>0n);
});
test('EXP002 companions: expedition uses a benched beast and collection is once only',()=>{
 const c=character(),p=beast(c);deployCompanion(c,'beast',p.id);assert.throws(()=>startCompanionExpedition(c,p.id));deployCompanion(c,'beast',null);startCompanionExpedition(c,p.id);assert.throws(()=>deployCompanion(c,'beast',p.id));assert.throws(()=>claimCompanionExpedition(c));
 advanceCompanions(c,3600000);const before=c.inventory.spiritEssence;claimCompanionExpedition(c);assert.equal(c.inventory.spiritEssence,before+3);assert.throws(()=>claimCompanionExpedition(c));assert(validCompanions(c));
});
test('EXP002 companions: malformed inventories, duplicate actors and cooldowns fail validation',()=>{
 const c=character(),p=beast(c);deployCompanion(c,'beast',p.id);assert(validCompanions(c));const b=battle(c);assert(validBattleAllies(b,c));
 p.qi=1;assert.equal(validCompanions(c),false);p.qi='0';p.health=10001;assert.equal(validCompanions(c),false);p.health=10000;
 b.allies.push(structuredClone(b.allies[0]));assert.equal(validBattleAllies(b,c),false);b.allies.pop();b.allies[0].cd.exploit=1;assert.equal(validBattleAllies(b,c),false);
});
test('EXP002 companions: save validation rejects future species, underlevel species and future expedition rewards',()=>{
 const c=character(),p=beast(c,'beast_exclusive_10');assert(validCompanions(c));
 p.level=1;assert.equal(validCompanions(c),false);p.level=541;c.stage=1;c.realmLevel=1;assert.equal(validCompanions(c),false);
 delete c.expansion.companions.beasts[p.id];c.expansion.companions.egg={id:'beast_exclusive_10',remaining:1,identified:true};assert.equal(validCompanions(c),false);
 c.expansion.companions.egg=null;const one=beast(c);startCompanionExpedition(c,one.id);assert(validCompanions(c));c.expansion.companions.expedition.realm=10;assert.equal(validCompanions(c),false);
});
test('EXP002 companions: old valid pet records retain migration compatibility without granting future new species',()=>{
 const c=character(0),old=PETS.at(-1);c.trades.pet={id:old.id,uid:'legacy-guard',element:old.element,bloodline:old.name,quality:4,level:8,bond:72,xp:141};
 const source=structuredClone(c.trades.pet),p=adoptLegacyCompanion(c);assert.equal(p.level,1);assert(validCompanions(c));assert.deepEqual(c.trades.pet,source);
 p.legacy.uid='forged-origin';assert.equal(validCompanions(c),false);
});
