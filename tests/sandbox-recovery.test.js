import test from 'node:test';
import assert from 'node:assert/strict';
import {sandboxCharacter} from '../dist/game/sandbox.js';
import {selectCopy,importCopy,readSave} from '../dist/game/storage.js';
test('sandbox backup recovery preserves identity and resources; import creates a copy',()=>{
 for(const [realm,level] of [[0,1],[1,1],[5,30],[10,60]]){
  const backup=sandboxCharacter(realm,level,1700000000000);
  const current=structuredClone(backup);current.stones='invalid';
  const row=JSON.parse(JSON.stringify({id:backup.id,current,backup}));
  const restored=selectCopy(row);
  assert.equal(restored.recovered,true);
  assert.deepEqual(restored.c,backup);
  const imported=importCopy(row);
  assert.notEqual(imported.id,backup.id);
  assert.deepEqual({...readSave(imported),id:backup.id},backup);
  assert.equal(row.current.stones,'invalid');
 }
});
test('both invalid copies must fail rather than fabricate a save',()=>{
 const c=sandboxCharacter();c.stones='invalid';
 assert.throws(()=>selectCopy({id:c.id,current:c,backup:structuredClone(c)}));
});
