import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {performCompanion,tickCompanions} from '../dist/game/companions.js';
import {stats} from '../dist/game/stats.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {configureCompanionOperations} from '../dist/game/pham-gioi/companion-operations.js';
import {seedCompanionDevelopment} from '../dist/game/site-master/companion-development.js';

const T=1796954400000;
function make(){
 const c=createCharacter({name:'Hồi linh năng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-puppet-recharge'},T);
 c.stage=37;c.realmLevel=migratedLevel(37);c.stones='100000';c.inventory.mat01=100;
 performCompanion(c,'puppetUnlock','pp_01',T);c.training=true;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return readSave(c);
}
const puppet=c=>c.companions.puppets.pp_01;
const record=c=>c.phamGioi.companions.operations.puppets.pp_01;
function mode(c,name){configureCompanionOperations(c,{kind:'puppet',id:'pp_01',mode:name},c.lastAt);}

test('actual legacy recharge credits two energy per second regardless of frame count',()=>{
 const c=make(),whole=structuredClone(c),split=structuredClone(c),half=structuredClone(c);
 advance(whole,T+1000);for(let i=1;i<=10;i++)advance(split,T+i*100);advance(half,T+500);advance(half,T+1000);
 assert.equal(puppet(whole).energy,102);assert.equal(puppet(split).energy,102);assert.equal(puppet(half).energy,102);
 assert.deepEqual(split.companions,whole.companions);assert.deepEqual(half.companions,whole.companions);
 assert.equal(split.stones,c.stones);assert.deepEqual(split.inventory,c.inventory);
 assert.equal(split.phamGioi?.companions?.operations,undefined);assert.deepEqual(readSave(split),split);
});

test('fractional recharge survives a pure old-save read and reload before the next whole energy',()=>{
 const c=make();puppet(c).unknownReceipt={keep:73};const raw=structuredClone(c);assert.deepEqual(readSave(c),raw);assert.equal(puppet(c).energyCarry,undefined);
 advance(c,T+125);assert.equal(puppet(c).energy,100);
 const saved=JSON.parse(JSON.stringify(c)),copy=structuredClone(saved),loaded=readSave(saved);assert.deepEqual(saved,copy);
 advance(loaded,T+500);assert.equal(puppet(loaded).energy,101);assert.deepEqual(puppet(loaded).unknownReceipt,{keep:73});
 const once=structuredClone(loaded.companions);advance(loaded,T+500);assert.deepEqual(loaded.companions,once);
 assert.equal(loaded.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.equal(OPT_VERSION,6);
});

test('offline uneven frames and reload have the same recharge as uninterrupted advancement',()=>{
 const c=make(),whole=structuredClone(c);let parts=structuredClone(c);
 advance(whole,T+1000,true);
 for(const ms of [1,17,143,333,499,777,1000]){advance(parts,T+ms,true);parts=readSave(JSON.parse(JSON.stringify(parts)));}
 assert.equal(puppet(parts).energy,102);assert.deepEqual(parts.companions,whole.companions);
 const after=structuredClone(parts.companions);advance(parts,T+1000,true);assert.deepEqual(parts.companions,after);
});

test('the cap discards excess fractional fuel and no recharge is banked while full',()=>{
 const c=make();puppet(c).energy=999;tickCompanions(c,125);assert.equal(puppet(c).energy,999);
 tickCompanions(c,375);assert.equal(puppet(c).energy,1000);assert.equal(puppet(c).energyCarry,0);
 tickCompanions(c,1000000);assert.equal(puppet(c).energy,1000);assert.equal(puppet(c).energyCarry,0);
 // Actual energy consumption after a full interval must not reclaim discarded time.
 puppet(c).energy=998;tickCompanions(c,499);assert.equal(puppet(c).energy,998);
 tickCompanions(c,1);assert.equal(puppet(c).energy,999);assert.deepEqual(readSave(c),c);
});

test('zero or negative elapsed time, paused training and an inactive puppet add no energy',()=>{
 const c=make(),before=structuredClone(c);tickCompanions(c,0);tickCompanions(c,-500);assert.deepEqual(c,before);
 c.training=false;const paused=structuredClone(c);tickCompanions(c,1000);assert.deepEqual(c,paused);
 c.training=true;c.companions.activePuppet=null;const idle=structuredClone(c);tickCompanions(c,1000);assert.deepEqual(c,idle);
 const bad=structuredClone(before);puppet(bad).energy=-1;assert.throws(()=>readSave(bad));assert.equal(puppet(before).energy,100);
});

test('legacy to eco and back keeps one fraction without creating unobserved historical credits',()=>{
 const c=make();tickCompanions(c,250);assert.equal(puppet(c).energy,100);
 mode(c,'eco');tickCompanions(c,250);assert.equal(puppet(c).energy,101);assert.equal(record(c).energyReceived,1);
 mode(c,'legacy');tickCompanions(c,250);assert.equal(puppet(c).energy,101);assert.equal(record(c).energyReceived,1);
 mode(c,'eco');tickCompanions(c,250);assert.equal(puppet(c).energy,102);assert.equal(record(c).energyReceived,2);
 const once=structuredClone(c);readSave(c);assert.deepEqual(c,once);
});

test('historical eco chargeCarry is retained once when the player switches policy before another tick',()=>{
 const c=make();mode(c,'eco');record(c).chargeCarry=500;
 // A valid older Site save keeps this fraction only in the existing operations ledger.
 assert.equal(puppet(c).energyCarry,undefined);const input=structuredClone(c);assert.deepEqual(readSave(c),input);
 mode(c,'legacy');tickCompanions(c,250);assert.equal(puppet(c).energy,101);
 mode(c,'eco');tickCompanions(c,250);assert.equal(puppet(c).energy,101);
 const loaded=readSave(c);tickCompanions(loaded,250);assert.equal(puppet(loaded).energy,102);assert.equal(record(loaded).energyReceived,1);
});

test('existing Master cap and regeneration keep their rates and exact eco ledger observations',()=>{
 const c=make();mode(c,'eco');seedCompanionDevelopment(c,'puppet','pp_01');
 c.master={version:2,modifiers:[['puppet_energy',500],['puppet_regen',.01]].map(([statId,value])=>({sourceId:'qa:recharge:'+statId,targetId:'puppet/pp_01',statId,value,operation:'add',scope:'permanent',origin:'master'}))};
 assert(readSave(c));const split=structuredClone(c);tickCompanions(c,1000);for(let i=0;i<10;i++)tickCompanions(split,100);
 assert.equal(puppet(c).energy,117);assert.deepEqual(split.companions,c.companions);assert.deepEqual(record(split),record(c));assert.equal(record(c).energyReceived,17);
 const durability=c.companions.master.puppets.pp_01.durability;puppet(c).energy=1499;tickCompanions(c,1000);assert.equal(puppet(c).energy,1500);
 assert.equal(c.companions.master.puppets.pp_01.durability,durability);assert.equal(puppet(c).energyCarry,0);assert.equal(record(c).chargeCarry,0);assert(readSave(c));
});

test('energy already above the effective recharge cap is preserved without a negative credit',()=>{
 const c=make();mode(c,'eco');seedCompanionDevelopment(c,'puppet','pp_01');puppet(c).energy=1200;
 const coins=c.stones,inventory=structuredClone(c.inventory);assert(readSave(c));tickCompanions(c,1000);
 assert.equal(puppet(c).energy,1200);assert.equal(record(c).energyReceived,0);assert.equal(c.stones,coins);assert.deepEqual(c.inventory,inventory);
});
