import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,cultivationCriticalInfo} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {recordCultivationSlice,validCultivationRecords,cultivationCriticalStatistics} from '../dist/game/pham-gioi/cultivation-records.js';
import {give} from '../dist/game/trades/state.js';
import {CULTIVATION_PILLS,useCultivationPill} from '../dist/game/cultivation-pills.js';

const T=Date.UTC(2026,11,10,3);
const modifier=(statId,value,extra={})=>({sourceId:'qa:'+statId,targetId:'character',statId,value,operation:'add',scope:'permanent',origin:'master',...extra});
function player(rows=[modifier('qi_crit',.2),modifier('qi_crit_mult',.2)]){
 const c=createCharacter({name:'QA bạo kích Master',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-record-integrity'},T);
 c.master={version:2,revision:0,modifiers:rows};c.phamGioi={version:1};return c;
}
const settlement=c=>({qi:c.qi,carry:c.carry,rng:c.rng,stones:c.stones,inventory:c.inventory,stage:c.stage,level:c.realmLevel,records:c.phamGioi?.cultivation,pills:c.cultivationPills});
function addPill(c,type){
 c.stage=1;c.realmLevel=1;
 const id=CULTIVATION_PILLS.find(p=>p.effectType===type&&p.realm===1).id;give(c,id,1,3);
 const result=useCultivationPill(c,id,3,{transactionId:'qa/'+type,expectedRevision:c.cultivationPills?.revision??0});assert(result.ok,result.message);
 return c;
}
function detail(key,{critical=false,start=T,ms=1000}={}){
 return {baseNumerator:String(BigInt(ms)*10000n),bonusNumerator:critical?String(BigInt(ms)*5000n):'0',carryBefore:0,carryAfter:0,
  rolls:{firstSecond:Math.floor(start/1000),lastSecond:Math.floor((start+ms-1)/1000),count:1,critical:Number(critical),firstCritical:critical,lastCritical:critical,realm:1,...(key===undefined?{}:{effectKey:key})}};
}
function observe(c,key,options={}){const {start=T,ms=1000,critical=false}=options;return recordCultivationSlice(c,{ms,criticalMs:critical?ms:0,gainedQi:'0',now:start+ms,detail:detail(key,options)});}

test('valid saved Master chance and multiplier builds advance with observation enabled',()=>{
 for(const rows of [[modifier('qi_crit',.2)],[modifier('qi_crit_mult',.2)],[modifier('qi_crit',.001),modifier('qi_crit_mult',.001)],[modifier('qi_crit',.5),modifier('qi_crit_mult',2.5)]]){
  const c=readSave(player(rows)),info=cultivationCriticalInfo(c);advance(c,T+1000);
  assert.equal(c.phamGioi.cultivation.detail.lastRoll.effectKey,info.effectKey);assert(validCultivationRecords(c.phamGioi.cultivation));assert.deepEqual(readSave(c),c);
 }
});

test('Master observation is neutral to all gameplay state online and offline',()=>{
 for(const offline of [false,true]){
  const observed=player(),plain=structuredClone(observed);delete plain.phamGioi;advance(observed,T+6137,offline);advance(plain,T+6137,offline);
  const copy=structuredClone(observed);delete copy.phamGioi;assert.deepEqual(copy,plain);assert(BigInt(observed.qi)>0n);assert.deepEqual(readSave(observed),observed);
 }
});

test('Master records agree across uneven slices, same-second reloads and offline settlement',()=>{
 for(const offline of [false,true]){
  const whole=player();let split=structuredClone(whole);advance(whole,T+2123,offline);
  for(const ms of [1,137,377,500,623,999,1000,1457,2123]){advance(split,T+ms,offline);split=readSave(JSON.parse(JSON.stringify(split)));}
  assert.deepEqual(settlement(split),settlement(whole));assert.equal(cultivationCriticalStatistics(whole).rolls,3);
 }
});

test('Master expiry within one second preserves deterministic observations and rewards',()=>{
 for(const offline of [false,true]){
  const whole=player([modifier('qi_crit',.2,{expiry:T+377}),modifier('qi_crit_mult',.2,{expiry:T+623})]);let split=structuredClone(whole);advance(whole,T+2123,offline);
  for(const ms of [1,137,377,500,623,999,1000,2123]){advance(split,T+ms,offline);split=readSave(split);}
  assert.deepEqual(settlement(split),settlement(whole));assert.equal(whole.phamGioi.cultivation.detail.lastRoll.effectKey,undefined);
 }
});

test('critical pill expiry returns to the active Master key without invalidating a save',()=>{
 const whole=addPill(player(),'crit_rate');whole.cultivationPills.critBuff.durationRemainingMs=623;let split=structuredClone(whole);
 advance(whole,T+2123);for(const ms of [1,137,500,623,999,1000,2123]){advance(split,T+ms);split=readSave(split);}
 assert.deepEqual(settlement(split),settlement(whole));assert.equal(whole.phamGioi.cultivation.detail.lastRoll.effectKey,'master:25:70');assert.deepEqual(readSave(whole),whole);
});

test('rate-only pill path accepts the unaltered Master critical signature',()=>{
 const c=addPill(player(),'time_rate');advance(c,T+1000);assert.equal(c.phamGioi.cultivation.detail.lastRoll.effectKey,'master:25:70');assert.deepEqual(readSave(c),c);
});

test('automatic novice breakthrough records its result and following Master cultivation',()=>{
 const c=player();c.autoBreak=true;c.inventory.herb=100;c.stones='100000';c.threshold=20;readSave(c);const start=c.stage;
 advance(c,T+2000);assert(c.stage>start);assert(c.phamGioi.cultivation.successes>0);assert.equal(c.phamGioi.cultivation.detail.lastRoll.effectKey,'master:25:70');assert.deepEqual(readSave(c),c);
});

test('producer and reader accept legacy and canonical Master signatures without rewriting records',()=>{
 for(const key of [undefined,'pill:0500:15000','pill:10000:99999','master:5:50','master:50:150']){
  const c=player([]);observe(c,key);const old=structuredClone(c);assert(validCultivationRecords(c.phamGioi.cultivation));assert.deepEqual(readSave(c),old);assert.deepEqual(c,old);
 }
});

test('malformed or out-of-contract Master signatures are rejected before observer mutation',()=>{
 for(const key of ['master:4:50','master:51:50','master:5:49','master:5:151','master:05:50','master:5:050','master:-5:50','master:5.1:50','master:5:50:extra','unknown:5:50','master:NaN:50',null,5]){
  const c=player([]),old=structuredClone(c);assert.throws(()=>observe(c,key));assert.deepEqual(c,old);
  observe(c,undefined);c.phamGioi.cultivation.detail.lastRoll.effectKey=key;assert.equal(validCultivationRecords(c.phamGioi.cultivation),false);assert.throws(()=>readSave(c));
 }
});

test('same-signature contradictory rolls remain rejected while legitimate state transitions remain distinct',()=>{
 const c=player([]);observe(c,'master:25:70',{ms:500,critical:true});const before=structuredClone(c);
 assert.throws(()=>observe(c,'master:25:70',{start:T+500,ms:500,critical:false}));assert.deepEqual(c,before);
 observe(c,'master:5:70',{start:T+500,ms:500,critical:false});assert.equal(c.phamGioi.cultivation.detail.rolls,2);assert.equal(c.phamGioi.cultivation.detail.criticalRolls,1);assert.deepEqual(readSave(c),c);
});
