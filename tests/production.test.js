import {migratedLevel} from '../dist/game/realm-level.js';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {JOBS,learnJob,give} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,preview,enqueueJob,stepJob,queueAction} from '../dist/game/trades/production.js';
import {GEAR,GOODS} from '../dist/game/items.js';
export function maker(){const c=readSave(JSON.parse(fs.readFileSync('tests/fixtures/v0.3.0.json')));c.stage=37;c.realmLevel=migratedLevel(c.stage);c.stones='10000';for(const k of Object.keys(JOBS)){learnJob(c,k);c.trades.jobs[k].xp=3000;c.trades.jobs[k].tool=5}return c}
const id=Object.keys(RECIPES).find(k=>k.startsWith('brew_'));
test('catalogue uses reachable inventory outputs and stable equipment designs',()=>{
 assert(Object.keys(RECIPES).length>=120);
 for(const r of Object.values(RECIPES)){assert(r.stage<=40);assert(Object.keys(r.input).every(k=>GOODS[k]));assert(r.type==='gear'?GEAR[r.output]:r.type!=='stack'||GOODS[r.output])}
});
test('queue reserves once, refunds an untouched batch and rejects a repeated claim or refund',()=>{
 const c=maker(),r=RECIPES[id];for(const [k,n] of Object.entries(r.input))give(c,k,n*4,2);
 obtain(c,id);learn(c,id);const money=c.stones;const bag=structuredClone(c.inventory);enqueueJob(c,id,1);const z=c.trades.queue[0];queueAction(c,z.id,'cancel');
 assert.deepEqual(c.inventory,bag);assert.equal(money,c.stones);assert.throws(()=>queueAction(c,z.id,'cancel'));
 enqueueJob(c,id,2);const b=c.trades.queue.at(-1);stepJob(c,10);queueAction(c,b.id,'pause');const left=b.left;stepJob(c,500);assert.equal(b.left,left);queueAction(c,b.id,'resume');
 const resumed=readSave(c);stepJob(c,b.ms);stepJob(resumed,b.ms);queueAction(c,b.id,'claim');queueAction(resumed,b.id,'claim');assert.deepEqual(resumed,c);assert.throws(()=>queueAction(c,b.id,'claim'));
 assert.throws(()=>enqueueJob(c,id,NaN));assert.equal(preview(c,id).max>=0,true);
});
