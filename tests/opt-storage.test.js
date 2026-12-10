import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter} from '../dist/game/engine.js';
import {DATABASE_VERSION, readSave, previewImport, importCopy, NewerSave} from '../dist/game/storage.js';
import {SAVE_VERSION} from '../dist/game/data.js';
import {MAX_QI} from '../dist/game/qi-ledger.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';
import {WriterConflict, makeLease, assertWriter, leaseStatus, extendLease, retireLease, validLease, canResumeLease} from '../dist/game/save-session.js';

const T = 1740000000000;
const make = () => createCharacter({name:'Lưu trữ mô phỏng',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'opt-storage-8'},T);
const token = lease => ({id:lease.id,owner:lease.owner,nonce:lease.nonce,epoch:lease.epoch});
const acquire = (previous, overrides={}) => makeLease(previous,{id:'synthetic-character',owner:'tab-a',nonce:'nonce-a',now:T,...overrides});

test('OPT storage fences old database clients while retaining saveVersion 8', () => {
  assert.equal(DATABASE_VERSION,3);
  assert.equal(SAVE_VERSION,8);
  assert.equal(readSave(make()).saveVersion,8);
});

test('OPT storage preserves exact BigInt decimal strings through preview and copy', () => {
  const c=make(); c.qi=MAX_QI.toString(); c.stones='9'.repeat(500);
  const source={id:c.id,current:c,backup:structuredClone(c),customEnvelope:{keep:'original'}};
  const before=JSON.stringify(source),preview=previewImport(JSON.stringify(source)),copy=importCopy(source);
  assert.equal(preview.character.qi,MAX_QI.toString()); assert.equal(preview.character.stones,'9'.repeat(500));
  assert.equal(preview.source,'current'); assert.equal(preview.toVersion,8); assert.equal(preview.migrated,false);
  assert.equal(preview.bytes,new TextEncoder().encode(before).byteLength);
  assert.equal(copy.stones,c.stones); assert.notEqual(copy.id,c.id);
  assert.equal(JSON.stringify(source),before);
});

test('OPT storage rejects noncanonical, overflowing, numeric and fractional balances', () => {
  for(const field of ['qi','stones'])for(const value of ['01','+1','-1','1e20','1.1','NaN','Infinity','', '9'.repeat(501),9007199254740992,1n]){
    const c=make();c[field]=value;assert.throws(()=>readSave(c),undefined,field+': '+String(value));
  }
  const c=make();c.qi=(MAX_QI+1n).toString();assert.throws(()=>readSave(c));
});

test('OPT import preview migrates a clone and reports recovery without changing originals', () => {
  const legacy=JSON.parse(readFileSync(new URL('./fixtures/v0.4.0.json',import.meta.url),'utf8'));
  const source={id:legacy.id,current:null,backup:legacy},before=JSON.stringify(source);
  const preview=previewImport(source);
  assert.equal(preview.source,'backup'); assert.equal(preview.recovered,true);
  assert.equal(preview.migrated,true); assert.equal(preview.fromVersion,legacy.saveVersion);
  assert.equal(preview.character.saveVersion,8); assert.equal(preview.character.stones,legacy.stones);
  assert.equal(JSON.stringify(source),before);
});

test('OPT import preview never silently downgrades a future current save to a valid backup', () => {
  const c=make(),row={current:{...c,saveVersion:999},backup:c};
  assert.throws(()=>previewImport(row),NewerSave);
  assert.throws(()=>previewImport('{broken'),/JSON/);
  assert.throws(()=>previewImport(' '.repeat(16*1024*1024+1)),/16 MiB/);
  assert.equal(previewImport('\uFEFF'+JSON.stringify(c)).character.id,c.id);
});

test('OPT additive data is optional for old save8 and a future optimization version cannot downgrade silently', () => {
  const c=make();delete c.optimization;
  const original=structuredClone(c);
  assert.deepEqual(readSave(c),original);
  ensureOptimization(c);assert.equal(readSave(c).optimization.version,1);
  c.optimization.version=2;
  assert.throws(()=>previewImport({id:c.id,current:c,backup:original}),NewerSave);
  assert.deepEqual(original.optimization,undefined);
});

test('OPT import refuses a mismatched slot identity and can recover its correctly identified backup', () => {
  const a=make(),b=make();
  const recovered=previewImport({id:a.id,current:b,backup:a});
  assert.equal(recovered.source,'backup');assert.equal(recovered.character.id,a.id);
  assert.throws(()=>previewImport({id:'another-id',current:a,backup:b}),/Mã nhân vật/);
});

test('OPT active writer rejects another tab without explicit takeover', () => {
  const a=acquire(); assert.equal(validLease(a),true);
  assert.equal(leaseStatus(a,token(a),T+1).mine,true);
  assert.throws(()=>acquire(a,{owner:'tab-b',nonce:'nonce-b',now:T+1}),error=>error instanceof WriterConflict&&error.reason==='occupied');
  assert.throws(()=>assertWriter(a,null,T+1),error=>error.reason==='occupied');
  assert.doesNotThrow(()=>assertWriter(a,token(a),T+1));
});

test('OPT takeover increments fencing epoch, rejects stale writes and cannot be released by old tab', () => {
  const a=acquire(),b=acquire(a,{owner:'tab-b',nonce:'nonce-b',takeover:true,now:T+10});
  assert.equal(b.epoch,a.epoch+1);
  assert.throws(()=>assertWriter(b,token(a),T+11),error=>error.reason==='lost');
  assert.throws(()=>extendLease(b,token(a),T+11),WriterConflict);
  assert.equal(retireLease(b,token(a),T+11),null);
  assert.equal(leaseStatus(b,token(b),T+11).mine,true);
});

test('OPT expiry cannot be renewed; explicit reacquisition creates a new fence', () => {
  const a=acquire(undefined,{ttlMs:1000});
  assert.throws(()=>extendLease(a,token(a),T+1000),error=>error.reason==='expired');
  const b=acquire(a,{token:token(a),now:T+1001});
  assert.equal(b.epoch,a.epoch+1);
  assert.throws(()=>assertWriter(b,token(a),T+1002),WriterConflict);
});

test('OPT release keeps a tombstone so epoch never resets across sessions', () => {
  const a=acquire(),released=retireLease(a,token(a),T+5);
  assert.equal(validLease(released),true); assert.equal(released.epoch,a.epoch);
  assert.equal(leaseStatus(released,token(a),T+5).active,false);
  const b=acquire(released,{owner:'tab-b',nonce:'nonce-b',now:T+6});
  assert.equal(b.epoch,a.epoch+1); assert.throws(()=>assertWriter(b,token(a),T+7),WriterConflict);
});

test('OPT lease renewal uses a nondecreasing clock and rejects malformed or overflowing fences', () => {
  const a=acquire(),b=extendLease(a,token(a),T-10000);
  assert.equal(b.renewedAt,a.renewedAt); assert.equal(b.expiresAt,a.expiresAt); assert.equal(b.epoch,a.epoch);
  for(const value of [{}, {...a,epoch:0},{...a,expiresAt:a.renewedAt},{...a,owner:null},{...a,nonce:5}])
    assert.throws(()=>assertWriter(value,token(a),T+1),error=>error.reason==='invalid');
  assert.throws(()=>acquire({...a,epoch:Number.MAX_SAFE_INTEGER},{takeover:true,owner:'tab-b',nonce:'b',now:T+1}),WriterConflict);
  assert.throws(()=>acquire(undefined,{now:Infinity}),TypeError);
});

test('OPT same-tab reload handoff rotates the fence and refuses normal new-tab or stale proofs', () => {
  const a=acquire(),proof={...token(a),version:1,preparedAt:T+1};
  assert.equal(canResumeLease(a,proof,{owner:'new-document',navigationType:'reload',now:T+2}),true);
  assert.equal(canResumeLease(a,proof,{owner:'new-document',navigationType:'back_forward',now:T+2}),true);
  assert.equal(canResumeLease(a,proof,{owner:'new-document',navigationType:'navigate',now:T+2}),false);
  assert.equal(canResumeLease(a,proof,{owner:a.owner,navigationType:'reload',now:T+2}),false);
  const b=acquire(a,{owner:'new-document',nonce:'new-document-nonce',takeover:true,now:T+2});
  assert.equal(b.epoch,a.epoch+1);assert.notEqual(b.nonce,a.nonce);
  assert.equal(canResumeLease(b,proof,{owner:'third-document',navigationType:'reload',now:T+3}),false);
  assert.equal(canResumeLease(a,{...proof,nonce:'forged'},{owner:'new-document',navigationType:'reload',now:T+2}),false);
  assert.equal(canResumeLease(a,proof,{owner:'new-document',navigationType:'reload',now:T+30000}),false);
  assert.throws(()=>assertWriter(b,token(a),T+3),WriterConflict);
});
