import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,selectCopy,previewImport,importCopy,NewerSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {SAVE_VERSION} from '../dist/game/data.js';
import {performSectAction,sectViewModel} from '../dist/game/sect/index.js';

const T=1796860800000;
const make=()=>createCharacter({name:'Sect compatibility QA',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'sect-save-compat'},T);
function joined(){const c=make();c.stage=5;c.realmLevel=1;performSectAction(c,'join',{sectId:'thanhvan'},{expectedRevision:0,requestId:'compat-join',now:T});return c;}

test('SECT save contract keeps save8 and DB3 with no eager extension on old saves or render',()=>{
  const c=make(),before=structuredClone(c);
  assert.equal(SAVE_VERSION,8);assert.equal(DATABASE_VERSION,3);
  assert.deepEqual(readSave(c),before);
  assert.equal(sectViewModel(c,T).member,null);
  assert.deepEqual(c,before);assert.equal(c.sect,undefined);
});

test('SECT save8 semantic roundtrip and import create new slot while retaining sect and unknown data',()=>{
  const c=joined();c.futureFeature={notes:['keep',1]};c.sect.futureFeature={origin:'unknown-addon',values:[1,2,3]};
  c.sect.memberships.thanhvan.noteForFuture={keep:true};
  const raw=JSON.stringify(c),read=readSave(JSON.parse(raw));
  assert.deepEqual(read,c);
  const envelope={id:c.id,current:c,backup:structuredClone(c)},copy=importCopy(envelope);
  assert.notEqual(copy.id,c.id);assert.deepEqual(copy.sect,c.sect);assert.deepEqual(copy.futureFeature,c.futureFeature);
  assert.equal(previewImport(envelope).migrated,false);
  assert.equal(JSON.stringify(c),raw);
});

test('SECT future subversion blocks read, fallback and import without modifying original payload',()=>{
  const prior=joined(),current=structuredClone(prior);current.sect.version=2;
  const row={id:prior.id,current,backup:prior},raw=JSON.stringify(row);
  for(const read of [()=>readSave(current),()=>selectCopy(row),()=>previewImport(row),()=>importCopy(row)])assert.throws(read,NewerSave);
  assert.equal(JSON.stringify(row),raw);
});

test('SECT malformed optional extension can recover valid backup without replacing raw record',()=>{
  const c=joined(),bad=structuredClone(c);bad.sect.memberships.thanhvan.contribution=-1;
  const row={id:c.id,current:bad,backup:c},raw=JSON.stringify(row),result=selectCopy(row);
  assert.equal(result.recovered,true);assert.deepEqual(result.c,c);assert.equal(JSON.stringify(row),raw);
});

test('SECT reader retains supported historical fixture assets and never adds sect just for migration',()=>{
  for(const file of ['v0.1.0.json','v0.2.0.json','v0.3.0.json','v0.4.0.json']){
    const fixture=JSON.parse(readFileSync(new URL('./fixtures/'+file,import.meta.url),'utf8'));
    const raw=JSON.stringify(fixture),read=readSave(fixture);
    assert.equal(read.saveVersion,8,file);assert.equal(read.sect,undefined,file);
    assert.equal(read.stones,fixture.stones,file);assert.deepEqual(read.inventory,fixture.inventory,file);
    assert.equal(JSON.stringify(fixture),raw,file);
  }
});

test('SECT current model cannot pollute prototypes through imported extension maps',()=>{
  const c=joined(),raw=JSON.stringify(c).replace('"memberships":{','"memberships":{"__proto__":{"polluted":true},');
  assert.throws(()=>readSave(JSON.parse(raw)));
  assert.equal({}.polluted,undefined);
});
