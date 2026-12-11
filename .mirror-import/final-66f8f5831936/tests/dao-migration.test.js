import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {importCopy, NewerSave, readSave} from '../dist/game/storage.js';
import {SAVE_VERSION} from '../dist/game/data.js';
test('schema 2 upgrade keeps all legacy fields and grants retroactive points once without choosing a path',()=>{
 const raw=JSON.parse(readFileSync('tests/fixtures/v0.2.0.json'));
 const c=readSave(raw);
 for(const [k,v] of Object.entries(raw))if(!['saveVersion','gameVersion'].includes(k))assert.deepEqual(c[k],k==='carry'?v*100:v,k);
 assert.equal(c.dao.primary,null);assert.deepEqual(c.dao.roots,[raw.root]);assert.equal(c.dao.points,9);
 assert.deepEqual(readSave(c),c);assert.equal(raw.saveVersion,2);
});

test('an exported slot with a null current save imports its intact backup into a new slot', () => {
  const backup = JSON.parse(readFileSync('tests/fixtures/v0.2.0.json'));
  const slot = {id: backup.id, current: null, backup};
  const imported = importCopy(slot);

  assert.notEqual(imported.id, slot.id);
  assert.deepEqual(imported, {...readSave(backup), id: imported.id});
  assert.equal(slot.current, null);
  assert.equal(backup.saveVersion, 2);
});

test('an exported slot respects a newer current save and can import a valid current without a backup', () => {
  const current = JSON.parse(readFileSync('tests/fixtures/v0.2.0.json'));

  assert.throws(() => importCopy({current: {...current, saveVersion: 999}, backup: current}), NewerSave);
  assert.equal(importCopy({current, backup: null}).saveVersion, SAVE_VERSION);
  assert.throws(() => importCopy({current: null, backup: null}));
});
