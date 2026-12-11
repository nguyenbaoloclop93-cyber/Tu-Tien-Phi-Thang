import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,stats} from '../dist/game/engine.js';
import {MAX_QI} from '../dist/game/qi-ledger.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {give,learnJob} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,enqueueJob} from '../dist/game/trades/production.js';
import {startGather} from '../dist/game/trades/land.js';
import {HERBS} from '../dist/game/trades/catalog.js';
import {CULTIVATION_PILLS,useCultivationPill,configureCultivationPillAuto} from '../dist/game/cultivation-pills.js';
import {validCultivationRecords} from '../dist/game/pham-gioi/cultivation-records.js';

const T=Date.UTC(2026,11,10,3);
function player({realm=1,level=11,now=T,seed='site-pill-engine'}={}){
 const c=createCharacter({name:'Đan Các engine QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed},now);
 c.stage=stageForLevel(realm,level);c.realmLevel=level;c.stones='1000000';c.qi='0';c.carry=0;c.journey.mp=stats(c).mana;c.hp=stats(c).hp;
 return c;
}
const pill=(family,realm=1)=>CULTIVATION_PILLS.find(p=>p.effectType===family&&p.realm===realm).id;
function add(c,family,grade=5,n=1,realm=1){give(c,pill(family,realm),n,grade);return c;}
function dose(c,family,grade=5,realm=1){
 const result=useCultivationPill(c,pill(family,realm),grade,{transactionId:'setup/'+family,expectedRevision:c.cultivationPills?.revision??0});
 assert(result.ok,result.message);return c;
}
const units=c=>BigInt(c.qi)*100000000000n+BigInt(c.carry)*1000000n+BigInt(c.cultivationPills?.qiRemainder||'0');
const settled=c=>({qi:c.qi,carry:c.carry,pills:c.cultivationPills,inventory:c.inventory,poison:c.trades.poison,clock:c.trades.clock,tradeCarry:c.trades.carry||0,rng:c.rng,records:c.phamGioi?.cultivation});

test('active rate pill increases real engine income by its exact rational multiplier at equal poison',()=>{
 for(const offline of [false,true]){
  const boosted=dose(add(player(),'time_rate'),'time_rate'),plain=structuredClone(boosted),bonus=boosted.cultivationPills.rateBuff.bonusBps;
  plain.cultivationPills.rateBuff=null;
  assert.equal(stats(boosted).rate,stats(plain).rate,'the base rate is the same before applying the pill');
  const rng=boosted.rng;advance(boosted,T+1000,offline);advance(plain,T+1000,offline);
  assert.equal(units(boosted)*10000n,units(plain)*BigInt(10000+bonus));
  assert(BigInt(boosted.qi)>BigInt(plain.qi));assert.equal(boosted.rng,rng);assert.equal(plain.rng,rng);
  assert.equal(boosted.cultivationPills.rateBuff.durationRemainingMs,1799000);
 }
});

test('critical pill improves actual income while reusing the existing seeded cultivation stream',()=>{
 const boosted=dose(add(player(),'crit_rate'),'crit_rate'),plain=structuredClone(boosted),rng=boosted.rng;
 plain.cultivationPills.critBuff=null;advance(boosted,T+60000);advance(plain,T+60000);
 assert(BigInt(boosted.qi)>BigInt(plain.qi));assert.equal(boosted.rng,rng);assert.equal(plain.rng,rng);
 assert.equal(boosted.trades.poison,plain.trades.poison);
});

test('rate and crit expiries within a second preserve R3 accounting across uneven slices and reload',()=>{
 for(const offline of [false,true]){
  const whole=player();add(whole,'time_rate',3);add(whole,'crit_rate',2);dose(whole,'time_rate',3);dose(whole,'crit_rate',2);
  whole.cultivationPills.rateBuff.durationRemainingMs=377;whole.cultivationPills.critBuff.durationRemainingMs=623;whole.carry=31415;
  whole.phamGioi={version:1};let split=structuredClone(whole);
  advance(whole,T+2123,offline);
  for(const ms of [1,137,377,500,623,999,1000,1457,2123]){
   advance(split,T+ms,offline);split=readSave(JSON.parse(JSON.stringify(split)));
  }
  assert.deepEqual(settled(split),settled(whole));
  assert.equal(whole.cultivationPills.rateBuff,null);assert.equal(whole.cultivationPills.critBuff,null);
  assert.equal(whole.phamGioi.cultivation.observedMs,2123);assert.equal(whole.phamGioi.cultivation.gainedQi,whole.qi);
  assert(validCultivationRecords(whole.phamGioi.cultivation));assert.deepEqual(readSave(whole),whole);
 }
});

test('a crit threshold that changes inside one wall second is recorded without a reroll or invalid save',()=>{
 let candidate=null;
 for(let i=0;i<100;i++){
  const c=dose(add(player({seed:'crit-boundary-'+i}),'crit_rate'),'crit_rate');c.phamGioi={version:1};
  const without=structuredClone(c);without.cultivationPills.critBuff=null;
  const withOne=structuredClone(c);advance(withOne,T+1);advance(without,T+1);
  if(withOne.phamGioi.cultivation.criticalMs===1&&without.phamGioi.cultivation.criticalMs===0){candidate=c;break;}
 }
 assert(candidate,'a deterministic seed exercises the boosted-only critical interval');
 candidate.cultivationPills.critBuff.durationRemainingMs=500;const split=structuredClone(candidate),rng=candidate.rng;
 advance(candidate,T+1000);advance(split,T+500);advance(split,T+1000);
 assert.equal(candidate.phamGioi.cultivation.criticalMs,500);assert.equal(candidate.rng,rng);
 assert.deepEqual(settled(candidate),settled(split));assert(validCultivationRecords(candidate.phamGioi.cultivation));
 assert.deepEqual(readSave(candidate),candidate);
});

test('AUTO and poison decay agree across the Saigon day boundary for online and offline partitions',()=>{
 const now=Date.UTC(2026,11,10,16,59,59,500);
 for(const offline of [false,true]){
  const whole=add(player({now}),'time_rate',2,3);add(whole,'fixed_exp',2,3);
  whole.trades.clock=59900;whole.trades.poison=30;configureCultivationPillAuto(whole,{enabled:true});
  const split=structuredClone(whole);advance(whole,now+2500,offline);
  for(const ms of [1,100,125,499,500,501,999,1000,1777,2500])advance(split,now+ms,offline);
  assert.deepEqual(settled(whole),settled(split));assert.equal(whole.inventory[pill('time_rate')],2);
  assert.equal(whole.inventory[pill('fixed_exp')],3);assert.equal(whole.trades.poison,36);
  assert.deepEqual(readSave(whole),whole);
 }
});

test('mining and active crafting pause pill duration, resistance, AUTO and all qi fractions',()=>{
 for(const offline of [false,true])for(const work of ['mine','craft']){
  const c=player({realm:3,level:1});add(c,'time_rate',5,2,3);dose(c,'time_rate',5,3);add(c,'fixed_exp',2,2,3);
  configureCultivationPillAuto(c,{enabled:true});c.carry=31415;c.cultivationPills.qiRemainder='987654';
  if(work==='mine')startGather(c,HERBS[0].id);
  else{
   const r=RECIPES.forge_kiemTruc;learnJob(c,'smith');for(const [id,n] of Object.entries(r.input))give(c,id,n);
   obtain(c,r.id);learn(c,r.id);enqueueJob(c,r.id,1,'active');
  }
  const before=structuredClone(c);advance(c,T+500,offline);
  assert.equal(c.qi,before.qi);assert.equal(c.carry,before.carry);assert.deepEqual(c.cultivationPills,before.cultivationPills);
  assert.deepEqual(c.inventory,before.inventory);assert.deepEqual(readSave(c),c);
 }
});

test('AUTO persists its wall-second cursor across reload and cannot consume twice in that second',()=>{
 const continuous=add(player(),'fixed_exp',5,6);configureCultivationPillAuto(continuous,{enabled:true,allowRare:true});
 advance(continuous,T+1);assert.equal(continuous.inventory[pill('fixed_exp')],5);
 const restored=readSave(JSON.parse(JSON.stringify(continuous))),before=structuredClone(restored);
 advance(restored,T+1);assert.deepEqual(restored,before);
 advance(continuous,T+999);advance(restored,T+499);advance(restored,T+999);
 assert.equal(restored.inventory[pill('fixed_exp')],5);assert.deepEqual(settled(continuous),settled(restored));
 advance(continuous,T+1001);advance(restored,T+1001);
 assert.equal(restored.inventory[pill('fixed_exp')],4);assert.deepEqual(settled(continuous),settled(restored));
});

test('pill income clips only at the established cap and preserves already larger legacy balances and fractions',()=>{
 for(const initial of [MAX_QI-1n,MAX_QI,MAX_QI+10n,10n**200n]){
  const c=dose(add(player(),'time_rate'),'time_rate');c.qi=String(initial);c.carry=99999;c.cultivationPills.qiRemainder='777777';
  const before=structuredClone(c);advance(c,T+1);
  if(initial<MAX_QI){assert.equal(c.qi,String(MAX_QI));assert.equal(c.carry,0);assert.equal(c.cultivationPills.qiRemainder,'0');}
  else{assert.equal(c.qi,before.qi);assert.equal(c.carry,before.carry);assert.equal(c.cultivationPills.qiRemainder,before.cultivationPills.qiRemainder);}
  assert.deepEqual(readSave(c),c);
 }
});
