import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readSave,selectCopy,NewerSave} from '../dist/game/storage.js';
import {learnJob} from '../dist/game/trades/state.js';
import {SAVE_VERSION} from '../dist/game/data.js';
const raw=JSON.parse(fs.readFileSync('tests/fixtures/v0.3.0.json'));
test('schema 3 upgrades once without changing inventory, preferences or original bytes',()=>{
 const before=structuredClone(raw),c=readSave(raw);
 assert.equal(c.saveVersion,SAVE_VERSION);
 for(const k of Object.keys(raw))if(!['gameVersion','saveVersion'].includes(k))assert.deepEqual(c[k],k==='carry'?raw[k]*100:raw[k]);
 assert.deepEqual(raw,before);assert.deepEqual(readSave(c),c);assert.equal(c.trades.poison,0);
 assert.deepEqual(selectCopy({current:null,backup:raw}).c,c);
 assert.throws(()=>selectCopy({current:{...raw,saveVersion:99},backup:raw}),NewerSave);
});
test('craft professions follow realm gates and each can only be learned once',()=>{
 const c=readSave(raw);assert.throws(()=>learnJob(c,'alchemy'));c.stage=5;c.realmLevel=migratedLevel(c.stage);learnJob(c,'alchemy');
 assert.throws(()=>learnJob(c,'alchemy'));assert.equal(c.trades.counts.professions,1);assert.equal(c.dao.primary,null);
});
