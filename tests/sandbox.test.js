import test from 'node:test';
import assert from 'node:assert/strict';
import {sandboxCharacter} from '../dist/game/sandbox.js';
import {readSave} from '../dist/game/storage.js';
import {REALMS} from '../dist/game/data.js';
test('sandbox fixtures validate at every progression position',()=>{
 for(let r=0;r<REALMS.length;r++)for(let l=1;l<=(r?60:1);l++){
  const c=sandboxCharacter(r,l,1700000000000);
  assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
  assert.equal(c.realmLevel,r?l:0);
 }
});
test('sandbox rejects invalid levels and creates independent characters',()=>{
 for(const args of [[-1,1],[11,1],[1,0],[1,61],[1,1.5]])assert.throws(()=>sandboxCharacter(...args));
 const a=sandboxCharacter(),b=sandboxCharacter();
 assert.notEqual(a.id,b.id);a.inventory.herb=0;assert.notEqual(a.inventory.herb,b.inventory.herb);
});
