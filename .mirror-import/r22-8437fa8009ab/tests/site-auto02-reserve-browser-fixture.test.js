// Reader and writer-hook preflight only. Real IndexedDB, reload and operation
// receipt behavior are asserted by the separate browser group, not this double.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as engine from '../dist/game/engine.js';
import * as opt from '../dist/game/optimization/index.js';
import {readSave,selectCopy} from '../dist/game/storage.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {syncGrades} from '../dist/game/trades/effects.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';
import {VERSION} from '../dist/game/data.js';
import {auto02ReserveBrowserFixture,reserveReadbackScript} from './helpers/auto02-reserve-browser-fixture.js';

const now=1796967600000,hooks={advanceInfo:engine.advanceInfo,breakthrough:engine.breakthrough,stats:engine.stats,setTraining:engine.setTraining};
function writer(c){
 let row={current:readSave(c),backup:structuredClone(c),revision:1};
 return {row:()=>structuredClone(row),edit(fn){const before=structuredClone(row.current),draft=readSave(row.current);syncCollections(draft,draft.lastAt);const value=fn(draft);assert(!value?.then);syncCollections(draft,draft.lastAt);draft.gameVersion=VERSION;syncGrades(draft);ensureOptimization(draft,draft.lastAt);row={current:readSave(draft),backup:before,revision:row.revision+1};return value;}};
}
const comparable=c=>{const out=structuredClone(c);out.id='same-fixture';out.name='same-fixture';const action=out.optimization.automation.actions['AUTO-02'];action.enabled=false;action.reason='same idle comparison';return out;};

for(const offline of [false,true])test('AUTO-02 browser fixtures survive actual canonical writer hooks, below/exact/resume: '+(offline?'offline':'online'),()=>{
 const base='/site-r4-qa-0123456789abcdef/',emitted=reserveReadbackScript(base,'qa-reserve-readback'),imports=[...emitted.matchAll(/import\(("[^"]+")\)/g)].map(match=>JSON.parse(match[1]));
 assert.deepEqual(imports,[base+'session.js',base+'game/storage.js']);for(const url of imports)assert(fs.existsSync(new URL('../dist/'+url.slice(base.length),import.meta.url)),url);
 assert.doesNotThrow(()=>new vm.Script('(async()=>{'+emitted+'})'));assert.throws(()=>reserveReadbackScript('/wrong-prefix/','qa'),/functional QA runtime prefix/);
 const input=auto02ReserveBrowserFixture(engine,opt,'QA reserve short',599,now),idle=structuredClone(input);idle.id='qa-reserve-idle';idle.name='QA reserve idle';idle.optimization.automation.actions['AUTO-02'].enabled=false;
 assert.deepEqual(readSave(input),input);assert.deepEqual(readSave(idle),idle);const w=writer(input),control=writer(idle);w.edit(()=>{});control.edit(()=>{});
 const before=w.row(),previewInput=structuredClone(before.current),preview=opt.previewAutomationAction(previewInput,'AUTO-02',null,now,hooks);assert.equal(preview.ready,false);assert.equal(preview.reason,'Giữ tu vi dự phòng');assert.deepEqual(previewInput,before.current);assert.equal(BigInt(before.current.qi)-engine.advanceInfo(before.current).need,599n);
 const result=w.edit(c=>opt.runAutomation(c,now,offline,hooks));control.edit(c=>opt.runAutomation(c,now,offline,hooks));let row=w.row();assert.equal(result.executed,0);assert.deepEqual(comparable(row.current),comparable(control.row().current));assert.deepEqual(row.backup,before.current);
 for(const key of ['qi','stones','inventory','rng','stage','realmLevel','failures','logs'])assert.deepEqual(row.current[key],before.current[key],key);
 const raw=structuredClone(row),loaded=selectCopy(row);assert.equal(loaded.recovered,false);assert.deepEqual(row,raw);assert.deepEqual(loaded.c,row.current);
 w.edit(c=>{c.qi=String(BigInt(c.qi)+1n);});const funded=w.row(),quote=engine.advanceInfo(funded.current);assert.equal(BigInt(funded.current.qi)-quote.need,600n);assert.equal(w.edit(c=>opt.runAutomation(c,now+5000,offline,hooks)).executed,1);row=w.row();assert.equal(row.current.qi,'600');assert.equal(row.current.realmLevel,funded.current.realmLevel+1);assert.equal(BigInt(row.current.stones),BigInt(funded.current.stones)-BigInt(quote.cost));assert.equal(row.current.rng,funded.current.rng);assert.deepEqual(row.backup,funded.current);assert.deepEqual(readSave(row.current),row.current);
 const stable=structuredClone(row.current);assert.deepEqual(w.edit(c=>opt.runAutomation(c,now+5000,offline,hooks)),{ran:false,executed:0});assert.deepEqual(w.row().current,stable);
 const exact=writer(auto02ReserveBrowserFixture(engine,opt,'QA reserve exact',600,now));exact.edit(()=>{});const prior=exact.row(),price=engine.advanceInfo(prior.current);assert.equal(exact.edit(c=>opt.runAutomation(c,now,offline,hooks)).executed,1);const after=exact.row();assert.equal(after.current.qi,'600');assert.equal(after.current.realmLevel,prior.current.realmLevel+1);assert.equal(BigInt(after.current.stones),BigInt(prior.current.stones)-BigInt(price.cost));assert.deepEqual(after.backup,prior.current);assert.deepEqual(readSave(after.current),after.current);
});
