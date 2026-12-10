import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter,advance} from '../dist/game/engine.js';
import {stats} from '../dist/game/stats.js';
import {startBattle} from '../dist/game/combat.js';
import {SAVE_VERSION} from '../dist/game/data.js';
import {readSave,selectCopy,previewImport,importCopy,needsSaveMigration,NewerSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {makeLease,assertWriter,extendLease,retireLease,canResumeLease,WriterConflict} from '../dist/game/save-session.js';
const T=1740000000000;
const make=()=>createCharacter({name:'Save review',root:'hoa',avatar:'son',body:'duong',origin:'san',gender:'Không xác định',talent:'kiem',seed:'save-contract',difficulty:'normal'},T);

test('legacy v5 and v6 fractions migrate once into canonical v8 precision without modifying the input',()=>{
 for(const version of [5,6]){
  const raw=make();raw.saveVersion=version;raw.gameVersion='0.4.1-rc.2';delete raw.masterRuntime;raw.carry=729;
  raw.extensions={unknown:{nested:[1,'keep',false]}};const original=JSON.stringify(raw),migrated=readSave(raw);
  assert.equal(migrated.saveVersion,SAVE_VERSION);assert.equal(migrated.carry,72900);assert.deepEqual(migrated.masterRuntime,{version:1,carryScale:100000});
  assert.equal(JSON.stringify(raw),original);assert.deepEqual(readSave(migrated),migrated);assert.deepEqual(migrated.extensions,raw.extensions);
 }
});
test('recovery v8 old-precision marker converts once; canonical current and v7 preserve their fractions',()=>{
 const legacy=make();legacy.gameVersion='0.4.4-alpha.1';delete legacy.masterRuntime;legacy.carry=999;
 const migrated=readSave(legacy);assert.equal(migrated.carry,99900);assert.equal(readSave(migrated).carry,99900);assert.equal(legacy.carry,999);
 const canonical=make();canonical.carry=99999;assert.equal(readSave(canonical).carry,99999);
 canonical.saveVersion=7;delete canonical.masterRuntime;assert.equal(readSave(canonical).carry,99999);
 for(const carry of [-1,1000,0.5,Infinity])assert.throws(()=>readSave({...legacy,carry}));
});
test('unknown extension data and large amounts survive round-trip as independent copies',()=>{
 const raw=make();raw.stones='9'.repeat(499);raw.extensions={vendorX:{version:88,values:[null,{label:'Dữ liệu chưa biết'}]}};
 const copy=readSave(JSON.parse(JSON.stringify(raw)));assert.deepEqual(copy,raw);copy.extensions.vendorX.values[1].label='changed';assert.equal(raw.extensions.vendorX.values[1].label,'Dữ liệu chưa biết');
});
test('future current versions block fallback to an older backup, including known sub-schema versions',()=>{
 const backup=make();
 const variants=[
  {...backup,saveVersion:SAVE_VERSION+1},
  {...backup,masterRuntime:{version:2,carryScale:100000}},
  {...backup,master:{version:2}},
  {...backup,cultivationPills:{version:2}},
  {...backup,masterOps:{version:2}},
  {...backup,offlineRun:{version:2,report:{future:true}}},
  {...backup,missions:{...backup.missions,story:{version:2}}},
  {...backup,journey:{...backup.journey,masterBattle:{version:2}}},
  {...backup,battle:{masterRules:2}},
 ];
 for(const current of variants){const row={current,backup},snapshot=JSON.stringify(row);assert.throws(()=>selectCopy(row),NewerSave);assert.equal(JSON.stringify(row),snapshot);}
});
test('same-version recovery precision migration is visible to import preview and the raw-preservation predicate',()=>{
 const raw=make();delete raw.masterRuntime;raw.gameVersion='0.4.4-alpha.1';raw.carry=127;const original=JSON.stringify(raw);
 assert.equal(needsSaveMigration(raw),true);
 const preview=previewImport(raw);assert.equal(preview.fromVersion,8);assert.equal(preview.toVersion,8);assert.equal(preview.migrated,true);assert.equal(preview.character.carry,12700);
 assert.equal(needsSaveMigration(preview.character),false);assert.equal(JSON.stringify(raw),original);
 assert.equal(needsSaveMigration({...raw,saveVersion:99}),false);
});
test('corrupt current offline report recovers only from a valid backup; malformed report is never trusted for credit',()=>{
 const backup=make(),report={elapsed:1000,ms:1000,gain:'1',stones:'0',earned:'0',spent:'0',wins:0,battles:0,pills:0,drops:0,dao:{insight:0,uses:0,points:0,base:0,xp:0,channels:0},loot:[],reason:''};
 for(const patch of [{ms:1001},{gain:'NaN'},{elapsed:-1},{dao:{}},{loot:[{}]}]){
  const current={...backup,offlineRun:{version:1,report:{...report,...patch}}};assert.throws(()=>readSave(current));
  assert.equal(selectCopy({current,backup}).recovered,true);
 }
 assert.deepEqual(readSave({...backup,offlineRun:{version:1,report}}).offlineRun.report,report);
});
test('import preview is pure, identifies backup migration and copy creates a new identity',()=>{
 const raw=JSON.parse(readFileSync('tests/fixtures/v0.2.0.json','utf8')),slot={id:raw.id,current:null,backup:raw},original=JSON.stringify(slot);
 const preview=previewImport(JSON.stringify(slot));assert.equal(preview.source,'backup');assert.equal(preview.recovered,true);assert.equal(preview.migrated,true);assert.equal(preview.fromVersion,2);assert.equal(preview.toVersion,8);
 assert.equal(preview.character.id,raw.id);assert.equal(JSON.stringify(slot),original);
 const copy=importCopy(slot);assert.notEqual(copy.id,raw.id);assert.deepEqual({...copy,id:raw.id},preview.character);
 assert.throws(()=>previewImport('{invalid'));assert.throws(()=>previewImport(' '.repeat(16*1024*1024+1)));
});
test('save reload preserves canonical fractions and offline split simulation matches a single batch',()=>{
 const a=make(),b=structuredClone(a);a.carry=b.carry=73123;
 advance(a,T+17321,true);let c=b;
 for(const dt of [37,200,700,1201,3000,5252,10000,17321]){advance(c,T+dt,true);c=readSave(JSON.parse(JSON.stringify(c)));}
 for(const key of ['qi','carry','rng','stones','inventory','worldMs','lastAt'])assert.deepEqual(c[key],a[key],key);
 assert.deepEqual(c.cultivationPills,a.cultivationPills);
});
test('timed stat modifiers grant only the pre-expiry interval with equal batch and split income',()=>{
 const a=make();a.master={version:1,modifiers:[{origin:'master',sourceId:'timed-qi',targetId:'character',statId:'rate',operation:'multiplyBps',value:10000,scope:'combat',expiry:T+5000}]};
 const b=structuredClone(a);advance(a,T+10000);
 for(let t=T+1000;t<=T+10000;t+=1000)advance(b,t);
 assert.equal(a.qi,b.qi);assert.equal(a.carry,b.carry);
});
test('timed HP and ATK combat snapshots expire identically in ten-second batch and one-second steps',()=>{
 const a=make();a.training=false;a.stage=37;a.realmLevel=1;
 a.master={version:1,modifiers:['hp','atk'].map(statId=>({origin:'master',sourceId:'battle-expiry:'+statId,targetId:'character',statId,operation:'add',value:1000,scope:'combat',expiry:T+5000}))};
 a.hp=stats(a,T).hp;a.journey.mp=stats(a,T).mana;startBattle(a,'wolf',T);a.battle.e.s.hp=a.battle.e.hp=10000000;a.battle.e.s.atk=0;
 const b=structuredClone(a);advance(a,T+10000);for(let t=T+1000;t<=T+10000;t+=1000)advance(b,t);
 assert.deepEqual(a.battle,b.battle);assert.equal(a.hp,b.hp);assert.equal(a.battle.p.s.hp,stats(a,T+10000).hp);assert.equal(a.battle.p.s.atk,stats(a,T+10000).atk);
 assert.ok(a.hp<=a.battle.p.s.hp);assert.deepEqual(readSave(a),a);
});
test('modifier expiry at the same 600ms attack timestamp happens first and never heals HP',()=>{
 const a=make();a.training=false;const baselineHp=stats(a,T).hp,hp=Math.floor(baselineHp*.8);a.master={version:1,modifiers:['hp','atk'].map(statId=>({origin:'master',sourceId:'same-event:'+statId,targetId:'character',statId,operation:'add',value:statId==='hp'?baselineHp:1000,scope:'combat',expiry:T+600}))};a.hp=hp;
 const b=structuredClone(a);delete b.master;
 for(const c of [a,b]){startBattle(c,'wolf',T);c.battle.e.s.hp=c.battle.e.hp=10000000;c.battle.e.s.atk=0;advance(c,T+600);}
 assert.deepEqual(a.battle.p.s,b.battle.p.s);assert.equal(a.battle.e.hp,b.battle.e.hp);assert.equal(a.battle.rng,b.battle.rng);assert.equal(a.hp,hp);assert.ok(a.battle.damageDealt>0);
});
test('settlement resumes from its committed slice after a simulated failed transaction without crediting it twice',async()=>{
 // This test double establishes the engine/settle contract; browser QA must
 // separately validate the IndexedDB transaction implementation and quota errors.
 const base=make();
 function host(failOn=0){let current=structuredClone(base),writes=0;return {
  get current(){return current},set failOn(n){failOn=n},
  async edit(id,change){assert.equal(id,current.id);const next=readSave(current),value=change(next);if(++writes===failOn)throw Error('simulated failed commit');current=readSave(next);return {c:structuredClone(current),value};}
 };}
 const full=host(),interrupted=host(2);await settleSlot(full.edit,base.id,T+360000,true);
 await assert.rejects(()=>settleSlot(interrupted.edit,base.id,T+360000,true),/failed commit/);
 assert.equal(interrupted.current.lastAt,T+300000);assert.ok(interrupted.current.offlineRun);
 interrupted.failOn=0;await settleSlot(interrupted.edit,base.id,T+360000,true);
 assert.deepEqual(interrupted.current,full.current);
 const saved=structuredClone(interrupted.current);await settleSlot(interrupted.edit,base.id,T+360000,true);assert.deepEqual(interrupted.current,saved);
});
test('writer takeover increments epoch and rejects old, expired and retired fencing tokens',()=>{
 const first=makeLease(null,{id:'slot',owner:'tab-a',nonce:'n1',now:T});
 const token={id:'slot',owner:'tab-a',epoch:first.epoch,nonce:'n1'};
 assert.equal(assertWriter(first,token,T+1).mine,true);assert.throws(()=>makeLease(first,{id:'slot',owner:'tab-b',nonce:'n2',now:T+1}),WriterConflict);
 const next=makeLease(first,{id:'slot',owner:'tab-b',nonce:'n2',takeover:true,now:T+1});assert.equal(next.epoch,first.epoch+1);assert.throws(()=>assertWriter(next,token,T+2),WriterConflict);
 const token2={id:'slot',owner:'tab-b',epoch:next.epoch,nonce:'n2'};assert.throws(()=>assertWriter(next,token2,next.expiresAt),WriterConflict);
 const retired=retireLease(next,token2,T+2);assert.throws(()=>assertWriter(retired,token2,T+3),WriterConflict);assert.equal(retireLease(next,token,T+2),null);
});
test('writer renewal cannot move its clock backwards and only reload/back navigation accepts a current handoff',()=>{
 const lease=makeLease(null,{id:'slot',owner:'old-page',nonce:'nonce',now:T}),token={id:'slot',owner:'old-page',epoch:lease.epoch,nonce:lease.nonce};
 const renewed=extendLease(lease,token,T-5000);assert.equal(renewed.renewedAt,T);assert.equal(renewed.epoch,lease.epoch);
 const proof={...token,version:1,preparedAt:T};assert.equal(canResumeLease(lease,proof,{owner:'new-page',navigationType:'reload',now:T+1}),true);
 assert.equal(canResumeLease(lease,proof,{owner:'new-page',navigationType:'navigate',now:T+1}),false);assert.equal(canResumeLease(lease,proof,{owner:'new-page',navigationType:'reload',now:lease.expiresAt}),false);
 assert.equal(canResumeLease(lease,{...proof,nonce:'wrong'},{owner:'new-page',navigationType:'reload',now:T+1}),false);
});
