import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter} from '../dist/game/engine.js';
import {DATABASE_VERSION,readSave,selectCopy,previewImport,importCopy,importSlot,ImportCompatibilityError,NewerSave} from '../dist/game/storage.js';
import {OPT_VERSION} from '../dist/game/optimization/catalog.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';
import {makeLease,assertWriter,extendLease,retireLease,canResumeLease,WriterConflict} from '../dist/game/save-session.js';

const T=1740000000000;
const make=()=>createCharacter({name:'Storage hybrid fixture',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'hybrid-storage'},T);
const token=x=>({id:x.id,owner:x.owner,epoch:x.epoch,nonce:x.nonce});
const report=()=>({elapsed:1000,ms:1000,wins:0,battles:0,pills:0,drops:0,gain:'0',stones:'0',earned:'0',spent:'0',dao:{insight:0,uses:0,points:0,base:0,xp:0,channels:0},loot:[],reason:''});
const betaFixture=name=>readFileSync(new URL('./fixtures/sites-beta-a69dd2d-'+name+'.json',import.meta.url),'utf8');

test('hybrid storage keeps save8 and all Site v049 subsystems through optional optimization reads',()=>{
  assert.equal(DATABASE_VERSION,3);
  const c=make();delete c.optimization;c.carry=12345;
  c.extension={unknown:['keep',42]};c.expansion.extension={keep:true};
  const before=structuredClone(c),read=readSave(c);
  assert.equal(read.saveVersion,8);
  for(const key of ['systems','companions','codex','missions','expansion','extension','carry'])assert.deepEqual(read[key],before[key],key);
  assert.equal(read.optimization,undefined);
  assert.deepEqual(c,before);
  ensureOptimization(c);
  assert.equal(readSave(c).optimization.version,OPT_VERSION);
});

test('legacy Site4 preview changes carry units once and retains raw source and long decimal strings',()=>{
  const raw=JSON.parse(readFileSync(new URL('./fixtures/v0.4.0.json',import.meta.url)));
  raw.stones='9'.repeat(500);raw.extension={source:'old'};
  const envelope={id:raw.id,current:raw,backup:structuredClone(raw),unknownEnvelope:{keep:true}};
  const before=structuredClone(envelope),preview=previewImport('\uFEFF'+JSON.stringify(envelope));
  assert.equal(preview.fromVersion,4);assert.equal(preview.toVersion,8);assert.equal(preview.migrated,true);
  assert.equal(preview.character.carry,raw.carry*100);
  assert.equal(preview.character.stones,raw.stones);
  assert.deepEqual(readSave(preview.character),preview.character);
  assert.deepEqual(envelope,before);
  const current=make();current.qi='9'.repeat(500);current.stones='8'.repeat(500);
  const copy=importCopy(current);
  assert.notEqual(copy.id,current.id);assert.equal(copy.qi,current.qi);assert.equal(copy.stones,current.stones);
});

test('actual Beta a69dd2d basic save previews intact without changing its original source',()=>{
  const text=betaFixture('base'),raw=JSON.parse(text),before=structuredClone(raw);
  const preview=previewImport(text);
  assert.equal(preview.source,'character');assert.equal(preview.recovered,false);assert.equal(preview.migrated,false);
  assert.deepEqual(preview.character,raw);
  assert.equal(preview.character.gameVersion,'0.4.5-beta.1');
  assert.equal(preview.character.fixtureSource.commit,'a69dd2daa50a2fb6d41175583e40cd285f788cd6');
  assert.deepEqual(raw,before);assert.equal(betaFixture('base'),text);
});

test('actual Beta independent loadout reports catalog and attribute incompatibility before any storage access',async()=>{
  const text=betaFixture('loadout'),raw=JSON.parse(text),before=structuredClone(raw);
  const check=error=>{
    assert.ok(error instanceof ImportCompatibilityError);assert.equal(error.code,'IMPORT_INCOMPATIBLE');
    assert.match(error.message,/spiritEssence/);assert.match(error.message,/pháp bảo.*trận pháp.*linh thú.*khôi lỗi/);
    assert.match(error.message,/HP 441 vượt mức 436/);assert.match(error.message,/tệp gốc và các ô lưu hiện có được giữ nguyên/);
    return true;
  };
  assert.throws(()=>previewImport(text),check);
  const backup=JSON.parse(betaFixture('base'));backup.id=raw.id;
  assert.throws(()=>previewImport({id:raw.id,current:raw,backup}),check,'An incompatible current Beta copy must not fall back silently');
  let access=0;const previous=Object.getOwnPropertyDescriptor(globalThis,'indexedDB');
  Object.defineProperty(globalThis,'indexedDB',{configurable:true,get(){access++;throw Error('Unexpected IndexedDB access')}});
  try{await assert.rejects(()=>importSlot(text),check);assert.equal(access,0,'Rejected import opened persistent storage')}
  finally{if(previous)Object.defineProperty(globalThis,'indexedDB',previous);else delete globalThis.indexedDB}
  assert.deepEqual(raw,before);assert.equal(betaFixture('loadout'),text);
  const future=structuredClone(raw);future.optimization.version=OPT_VERSION+1;
  assert.throws(()=>previewImport(future),NewerSave);
});

test('future save or optimization data never falls back to an older primary or backup',()=>{
  const old=make();delete old.optimization;
  const future=structuredClone(old);future.optimization={version:OPT_VERSION+1,unknown:'preserve'};
  const envelope={id:old.id,current:future,backup:old},before=structuredClone(envelope);
  assert.throws(()=>selectCopy(envelope),NewerSave);
  assert.throws(()=>previewImport(envelope),NewerSave);
  future.optimization=undefined;future.saveVersion=9;
  assert.throws(()=>selectCopy(envelope),NewerSave);
  assert.equal(before.current.optimization.unknown,'preserve');
  assert.equal(old.saveVersion,8);
});

test('malformed durable offline reports select a valid backup without touching originals',()=>{
  const backup=make();
  const brokenReports=[{gain:'invalid'},{...report(),gain:'01'},{...report(),ms:1001},{...report(),dao:{unknown:1}}, {...report(),loot:[null]}];
  for(const value of brokenReports){
    const current={...structuredClone(backup),offlineRun:{version:1,report:value}};
    const row={id:backup.id,current,backup},before=structuredClone(row);
    const result=selectCopy(row);
    assert.equal(result.recovered,true);assert.deepEqual(result.c,backup);assert.deepEqual(row,before);
  }
  const valid={...structuredClone(backup),offlineRun:{version:1,report:report()}};
  assert.deepEqual(readSave(valid),valid);
});

test('slot identity validation refuses cross-character data and recovers only its own backup',()=>{
  const a=make(),b=make(),row={id:a.id,current:b,backup:a};
  const result=selectCopy(row);assert.equal(result.recovered,true);assert.equal(result.c.id,a.id);
  assert.throws(()=>selectCopy({id:'wrong-id',current:a,backup:b}),/Mã nhân vật/);
});

test('lease takeover fences previous writers and a released token cannot resume queued writes',()=>{
  const a=makeLease(null,{id:'slot',owner:'tab-a',nonce:'a',now:T});
  assert.throws(()=>makeLease(a,{id:'slot',owner:'tab-b',nonce:'b',now:T+1}),WriterConflict);
  const b=makeLease(a,{id:'slot',owner:'tab-b',nonce:'b',now:T+2,takeover:true});
  assert.equal(b.epoch,a.epoch+1);
  assert.throws(()=>assertWriter(b,token(a),T+3),WriterConflict);
  assert.equal(retireLease(b,token(a),T+3),null);
  const retired=retireLease(b,token(b),T+3);
  assert.throws(()=>assertWriter(retired,token(b),T+4),WriterConflict);
});

test('reload handoff is one-time proof and normal new tabs cannot reuse it',()=>{
  const a=makeLease(null,{id:'slot',owner:'old-document',nonce:'a',now:T});
  const proof={...token(a),version:1,preparedAt:T+1};
  assert.equal(canResumeLease(a,proof,{owner:'new-document',navigationType:'reload',now:T+2}),true);
  assert.equal(canResumeLease(a,proof,{owner:'new-document',navigationType:'navigate',now:T+2}),false);
  const b=makeLease(a,{id:'slot',owner:'new-document',nonce:'b',takeover:true,now:T+2});
  assert.equal(canResumeLease(b,proof,{owner:'third-document',navigationType:'reload',now:T+3}),false);
  assert.throws(()=>extendLease(a,token(a),T+30000),WriterConflict);
});
