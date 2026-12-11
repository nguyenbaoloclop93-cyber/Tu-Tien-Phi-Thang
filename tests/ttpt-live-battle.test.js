import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advance,attemptBreakthrough,breakthrough,createCharacter,prepareBreakthrough,stats} from '../dist/game/engine.js';
import {enhance,equip,refineGear,refineInfo,refineQuick,unequipSlot,upgradeInfo,wornSlot} from '../dist/game/equipment.js';
import {readSave} from '../dist/game/storage.js';
import {consume,setBattlePaused,startBattle} from '../dist/game/combat.js';
import {grantBook,perform} from '../dist/game/dao-play.js';
import {performCompanion,petTrainCost} from '../dist/game/companions.js';
import {harvestDomicile,upgradeDomicile} from '../dist/game/optimization/domicile.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {bindAccount} from '../dist/scope.js';
import {GOODS} from '../dist/game/items.js';
import {battleStatusStrip,combatView} from '../dist/ui/adventure-views.js';

const fixture=JSON.parse(readFileSync(new URL('./fixtures/ttpt-expansion-r22-active.json',import.meta.url)));
assert.equal(fixture.sourceSha,'876feed5a7ab2fcd8e00513ff536dab3f79fc4d0');
assert.equal(fixture.synthetic,true);

function timeline(battle){
 const {p,...other}=structuredClone(battle);
 delete p.s;
 return {p,...other};
}
const vitals=c=>[c.hp,c.journey.mp,c.battle.p.hp,c.battle.p.mp];

test('CT-01 a manual breakthrough on a round-tripped R22 battle preserves all underway fight progress and vitals',()=>{
 const c=readSave(structuredClone(fixture.slot));
 c.battle.p.s.originalStatExtension={tag:'present'};
 const before=structuredClone(c.battle),hpmp=vitals(c),stage=c.stage;
 assert.ok(before.actionCount>0);
 assert.throws(()=>breakthrough(c,c.lastAt),/kết thúc chiến đấu/);
 const prepared=prepareBreakthrough(c,{expectedRevision:0},c.lastAt);
 const request={transactionId:prepared.id,expectedRevision:prepared.revision};
 const receipt=attemptBreakthrough(c,request,c.lastAt);
 assert.equal(receipt.success,true);
 assert.equal(c.stage,stage+1);
 assert.deepEqual(timeline(c.battle),timeline(before),'round, timers, enemy, RNG, damage history, effects and battle receipts');
 assert.deepEqual(vitals(c),hpmp);
 assert.deepEqual(c.battle.p.s,{...stats(c),originalStatExtension:{tag:'present'}});
 assert.ok(c.battle.p.s.atk>before.p.s.atk);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 assert.deepEqual(loaded.originalExtension,fixture.slot.originalExtension);
 const replay=attemptBreakthrough(loaded,request,loaded.lastAt);
 assert.equal(replay.replayed,true);
 assert.deepEqual(loaded,c);
 const delay=loaded.battle.nextP-loaded.battle.elapsed;
 advance(loaded,loaded.lastAt+delay);
 const next=loaded.battle??loaded.journey.lastFight;
 assert.ok((next.actionCount??next.actions)>before.actionCount);
 if(loaded.battle)assert.equal(loaded.battle.receipt,before.receipt);
});

test('CT-02/03/07 real equip and enhancement update existing actor stats without healing or rerolling the fight',()=>{
 const c=readSave(structuredClone(fixture.slot));
 const before=structuredClone(c.battle),hpmp=vitals(c);
 equip(c,fixture.gear.weapon);
 assert.ok(c.battle.p.s.atk>before.p.s.atk);
 assert.deepEqual(timeline(c.battle),timeline(before));
 assert.deepEqual(vitals(c),hpmp);

 const g=c.journey.gear.find(row=>row.uid===fixture.gear.weapon);
 const cost=upgradeInfo(c,g),stones=c.stones,accuracy=c.battle.p.s.accuracy;
 assert.equal(enhance(c,g.uid,0,c.lastAt),true);
 assert.equal(c.stones,String(BigInt(stones)-BigInt(cost.stones)));
 assert.ok(c.battle.p.s.accuracy>accuracy);
 assert.deepEqual(c.battle.p.s,stats(c));
 assert.deepEqual(timeline(c.battle),timeline(before));
 assert.deepEqual(vitals(c),hpmp);

 const slot=wornSlot(c,fixture.gear.armor);
 unequipSlot(c,slot);
 const capped=vitals(c);
 assert.ok(capped[0]<=hpmp[0]);
 assert.ok(capped[1]<=hpmp[1]);
 for(let i=0;i<5;i++){
  equip(c,fixture.gear.armor);
  assert.deepEqual(vitals(c),capped);
  unequipSlot(c,slot);
  assert.deepEqual(vitals(c),capped);
 }
 assert.equal(c.battle.receipt,before.receipt);
 assert.equal(c.battle.actionCount,before.actionCount);
 assert.ok(readSave(JSON.parse(JSON.stringify(c))).battle);
});

test('CT-06 using a pill during a saved fight changes only the legitimate combat vitals and consumes once',()=>{
 const c=readSave(structuredClone(fixture.slot));
 const b=c.battle;
 c.inventory.mpPill=2;
 c.journey.mp=b.p.mp=Math.min(10,b.p.s.mana-1);
 const mana=b.p.mp,count=b.pills,identity=b.receipt,turn=b.actionCount;
 const expected=Math.min(b.p.s.mana,mana+Math.ceil(b.p.s.mana*GOODS.mpPill.magnitude));
 consume(c,'mpPill',c.lastAt);
 assert.equal(c.inventory.mpPill,1);
 assert.equal(c.journey.mp,expected);
 assert.equal(b.p.mp,expected);
 assert.equal(b.pills,count+1);
 assert.equal(b.receipt,identity);
 assert.equal(b.actionCount,turn);
 assert.throws(()=>consume(c,'mpPill',c.lastAt),/hồi|giới hạn/);
 assert.equal(c.inventory.mpPill,1);
 assert.ok(readSave(JSON.parse(JSON.stringify(c))).battle);
});

test('compact battle display uses the saved actor, is observational and continues to expose the real fight page',()=>{
 const c=readSave(structuredClone(fixture.slot)),before=structuredClone(c);
 assert.equal(battleStatusStrip(c,'combat',{}),'');
 const strip=battleStatusStrip(c,'bag',{paused:false});
 assert.match(strip,/data-nav="combat"/);
 assert.match(strip,/data-act="pauseFeed"/);
 assert.match(strip,new RegExp('value="'+c.battle.p.hp+'" max="'+c.battle.p.s.hp+'"'));
 assert.doesNotMatch(battleStatusStrip(c,'cultivate',{paused:true}),/battle-strip-log/);
 assert.match(combatView(c,{speed:1}),/fighter-stats/);
 assert.deepEqual(c,before);
});

test('single and quick refinement are paid once and retain all in-flight vitals and events',()=>{
 const c=readSave(fixture.slot),g=c.journey.gear.find(row=>row.uid===fixture.gear.armor);
 const before=timeline(c.battle),hpmp=vitals(c),cost=refineInfo(c,g),stones=BigInt(c.stones),mats=c.inventory.mat01;
 assert.equal(refineGear(c,g.uid,c.lastAt),true);
 assert.equal(c.stones,String(stones-BigInt(cost.stones)));
 assert.equal(c.inventory.mat01,mats-cost.cost.mat01);
 assert.equal(refineQuick(c,g.uid,2,c.lastAt).gained,2);
 assert.equal(g.refine,3);
 assert.deepEqual(c.battle.p.s,stats(c));
 assert.deepEqual(timeline(c.battle),before);
 assert.deepEqual(vitals(c),hpmp);
 c.inventory.mat01=0;
 const rejected=structuredClone(c);
 assert.throws(()=>refineGear(c,g.uid,c.lastAt),/nguyên liệu/);
 assert.deepEqual(c,rejected);
 assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
});

function preparedFighter(){
 const c=createCharacter({name:'Kiểm thử hoạt động',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'live-work'},fixture.slot.lastAt);
 c.stage=13;c.realmLevel=migratedLevel(13);c.stones='80000';
 c.inventory.scrollPage=10;c.inventory.mat01=30;
 grantBook(c,'sword2');perform(c,'learn','sword2');perform(c,'slot','sword2','art1');perform(c,'art','swordArt1');
 performCompanion(c,'petUnlock','bt_01',c.lastAt);
 c.hp=Math.floor(stats(c).hp/2);c.journey.mp=Math.floor(stats(c).mana/2);
 startBattle(c,'wolf',c.lastAt);
 return c;
}

test('an in-flight book upgrade refreshes trained strength without resetting selection, cooldown, costs or replay',()=>{
 const c=preparedFighter(),b=c.battle;
 b.p.cd.swordArt1=4400;
 const prior=structuredClone(b),hpmp=vitals(c),pages=c.inventory.scrollPage;
 assert.equal(perform(c,'upgrade','sword2'),true);
 assert.equal(c.inventory.scrollPage,pages-1);
 assert.ok(b.daoCombat.skills[0].mul>prior.daoCombat.skills[0].mul);
 const actual=timeline(b),expected=timeline(prior);
 actual.daoCombat.skills=expected.daoCombat.skills;
 assert.deepEqual(actual,expected);
 assert.deepEqual(vitals(c),hpmp);
 assert.deepEqual(readSave(c),c);
});

test('training the deployed pet and upgrading a domicile retain the current opponent and spent HP/MP',()=>{
 const c=preparedFighter(),b=c.battle,hpmp=vitals(c),receipt=b.receipt;
 const pet=b.pet,oldAtk=pet.atk,oldHP=pet.hp,cost=petTrainCost(c,pet.id),stones=BigInt(c.stones);
 performCompanion(c,'petTrain',pet.id,c.lastAt);
 assert.equal(c.stones,String(stones-BigInt(cost)));
 assert.ok(pet.atk>oldAtk);
 assert.equal(pet.hp,oldHP);
 assert.deepEqual(vitals(c),hpmp);
 assert.equal(upgradeDomicile(c,'field',0,c.lastAt),1);
 const herbs=c.inventory.herb||0;
 assert.throws(()=>harvestDomicile(c,c.lastAt),/chiến đấu/);
 harvestDomicile(c,c.lastAt,{manual:true});
 assert.equal(c.inventory.herb,herbs+1);
 assert.throws(()=>harvestDomicile(c,c.lastAt,{manual:true}),/Đã thu hoạch/);
 assert.deepEqual(b.p.s,stats(c));
 assert.equal(b.receipt,receipt);
 assert.deepEqual(vitals(c),hpmp);
 assert.deepEqual(readSave(c),c);
});

test('the isolated workspace preserves paused combat across reload while training and clock advance',()=>{
 const c=readSave(fixture.slot);
 assert.throws(()=>setBattlePaused(c,c.battle.receipt,true),/không hỗ trợ/);
 const previousLocation=globalThis.location;
 try{
  globalThis.location=new URL('https://example.invalid/?save=expansion');
  assert.equal(bindAccount({site:'tu-tien-phi-thang',scope:'c'.repeat(64),legacy:false}),true);
 }finally{
  if(previousLocation===undefined)delete globalThis.location;
  else globalThis.location=previousLocation;
 }
 const receipt=c.battle.receipt,at=c.lastAt,qi=c.qi;
 c.training=true;
 assert.throws(()=>setBattlePaused(c,'stale',true),/đã thay đổi/);
 assert.equal(setBattlePaused(c,receipt,true),true);
 const expected=structuredClone(c.battle);
 const loaded=readSave(JSON.parse(JSON.stringify(c)));
 advance(loaded,at+12000);
 assert.ok(BigInt(loaded.qi)>BigInt(qi));
 assert.equal(loaded.lastAt,at+12000);
 assert.deepEqual(loaded.battle,expected);
 assert.match(battleStatusStrip(loaded,'bag',{}),/resumeBattle/);
 assert.equal(setBattlePaused(loaded,receipt,false),false);
 advance(loaded,loaded.lastAt+1000);
 assert.equal(loaded.battle.receipt,receipt);
 assert.ok(loaded.battle.actionCount>expected.actionCount);
});
