import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance,advanceInfo,cultivationCriticalInfo} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {readSave} from '../dist/game/storage.js';
import {makeGear,equip} from '../dist/game/equipment.js';
import {masterOps,configureMasterOps,runQuickUpgrade,executeMasterAction,previewMasterAction} from '../dist/game/site-master/actions.js';
const T=1796876400233;
const make=()=>createCharacter({name:'QA Master thời gian',avatar:'kiem',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-time'},T);
const mod=(statId,value,extra={})=>({origin:'master',sourceId:'qa:'+statId,targetId:'character',statId,operation:'add',value,scope:'permanent',...extra});
const economy=c=>({qi:c.qi,carry:c.carry,stones:c.stones,inventory:c.inventory,gear:c.journey.gear,masterOps:c.masterOps,master:c.master});

test('timed cultivation modifiers expire at the same boundary online, offline, and after a save reload',()=>{
 const original=make();original.master={version:2,modifiers:[mod('absorb',.3,{expiry:T+4521}),mod('world_qi',.2,{expiry:T+8811})]};
 const batch=structuredClone(original),steps=structuredClone(original);advance(batch,T+20000);
 for(let t=T+137;t<T+20000;t+=137){advance(steps,t);if(t===T+137*17)Object.assign(steps,readSave(steps));}advance(steps,T+20000);
 assert.deepEqual(economy(steps),economy(batch));assert.equal(steps.worldMs,batch.worldMs);assert(readSave(batch));
 const plain=make();advance(plain,T+20000);assert(BigInt(batch.qi)>BigInt(plain.qi));
 const offA=structuredClone(original),offB=structuredClone(original);advance(offA,T+20000,true);for(let t=T+1000;t<=T+20000;t+=1000)advance(offB,t,true);assert.deepEqual(economy(offB),economy(offA));
});

test('cultivation, offline, breakthrough and critical stat consumers stay capped and do not multiply unrelated combat power',()=>{
 const c=make();c.stage=9;c.realmLevel=1;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 const legacy=advanceInfo(c),before=stats(c),crit=cultivationCriticalInfo(c);
 c.master={version:2,modifiers:[mod('break_cost',.3),mod('qi_crit',.5),mod('qi_crit_mult',2.5),mod('offline_eff',1),mod('absorb',.3),mod('world_absorb',.3)]};
 assert(advanceInfo(c).cost<=legacy.cost);assert.equal(cultivationCriticalInfo(c).chance,50);assert.equal(cultivationCriticalInfo(c).bonus,150);assert(crit.chance<50);
 assert.equal(stats(c).atk,before.atk);assert.equal(stats(c).def,before.def);assert(readSave(c));
});

test('shared quick handler applies the same resource transaction in manual, quick, auto and offline modes',()=>{
 const c=make();c.stones='100000';c.inventory.mat01=10000;const g=makeGear(c,'kiemTruc',0,'qa',T);equip(c,g.uid);configureMasterOps(c,{maxSpend:'10000',itemReserve:0,stoneReserve:'0',maxSteps:3});
 const request={actionId:'gear.enhance',targetId:g.uid},results=[];
 const quote=previewMasterAction(c,request,{mode:'quick'});assert(quote.ok);
 for(const mode of ['manual','quick','auto','offline']){
  const clone=structuredClone(c),result=executeMasterAction(clone,request,{transactionId:'same-operation',expectedRevision:masterOps(clone).revision,mode,now:T});assert(result.ok);results.push(economy(clone));
 }
 for(const result of results.slice(1))assert.deepEqual(result,results[0]);
});

test('automatic upgrades share the same due times, reserves and receipt ledger across step and batch settlement',()=>{
 const c=make();c.stones='10000';c.inventory.mat01=1000;const g=makeGear(c,'kiemTruc',0,'qa',T);equip(c,g.uid);configureMasterOps(c,{maxSpend:'100',stoneReserve:'9000',itemReserve:20,maxSteps:3},true);
 const a=structuredClone(c),b=structuredClone(c);advance(a,T+65000,true);
 for(let t=T+1000;t<=T+65000;t+=1000)advance(b,t,true);
 assert.deepEqual(economy(b),economy(a));assert(BigInt(a.stones)>=9000n);assert(BigInt(a.masterOps.auto.spent)<=100n);assert(readSave(a));
 const once=structuredClone(a);advance(a,a.lastAt,true);assert.deepEqual(a,once);
});

test('a bounded quick run can be cancelled and its batch receipt replays without spending a second time',()=>{
 const c=make();c.stones='10000';c.inventory.mat01=1000;const g=makeGear(c,'kiemTruc',0,'qa',T);equip(c,g.uid);configureMasterOps(c,{maxSpend:'1000',maxSteps:100});
 let checked=0;const options={transactionId:'bounded',expectedRevision:masterOps(c).revision,maxSteps:100,shouldCancel:()=>++checked>2};
 const result=runQuickUpgrade(c,options);assert(result.attempts<=2);assert(checked<=3);const copy=structuredClone(c);
 assert(runQuickUpgrade(c,options).replayed);assert.deepEqual(c,copy);assert(readSave(c));
});
