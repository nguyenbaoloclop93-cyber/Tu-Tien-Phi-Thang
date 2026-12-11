import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {performSystem} from '../dist/game/systems.js';
import {give,take} from '../dist/game/trades/state.js';
import {queueAction} from '../dist/game/trades/production.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {systemsControls} from '../dist/ui/systems-actions.js';
import {systemsView} from '../dist/ui/systems-views.js';
import {SYSTEM_MATERIAL_TIME as T,makeSystemMaterialCharacter as make,craftedSystemEssence,strictSystemMaterialSlot} from './helpers/system-material-fixture.js';

const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const golden=JSON.parse(fs.readFileSync(new URL('./fixtures/system-material-positive-baseline.json',import.meta.url),'utf8'));
const execute=(slot,op,arg='')=>systemsControls({ctx:{},mutate:slot.mutate,refresh:()=>{},notify:()=>{}}).handle('sys:'+op+(arg?':'+arg:''));
const ready=(op)=>{const c=make();if(op==='rootRefine')give(c,'essence',1);if(op==='caveUpgrade')for(let i=0;i<3;i++)performSystem(c,op,'tuLinhTran',T);readSave(c);return c;};
const operations=[['rootRefine','essence',''],['marrowCleanse','herb',''],['caveUpgrade','mat01','tuLinhTran']];
const button=(html,id)=>[...html.matchAll(/<button\b[^>]*>/g)].map(m=>m[0]).find(s=>s.includes('data-act="'+id+'"'));

for(const grade of [null,0,1,2,3,4,5])test('root refinement debits canonical lot/marks and retains Save8/DB3 for grade '+grade,()=>{
 const c=make();give(c,'essence',1,grade,grade===null?null:7);readSave(c);
 const expected=structuredClone(c);take(expected,'essence',1);const rng=c.rng;
 performSystem(c,'rootRefine','',T);normalizeVitals(c,T);
 assert.equal(c.inventory.essence,0);assert.deepEqual(c.trades.qualities,expected.trades.qualities);assert.deepEqual(c.trades.marks,expected.trades.marks);
 assert.equal(c.stones,'99982');assert.equal(c.systems.marrow.purity,5);assert.equal(c.rng,rng);
 assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
});

test('an actually crafted four-unit lot persists after the real controller and rejects a repeated craft claim',async()=>{
 const initial=craftedSystemEssence();assert.equal(initial.inventory.essence,4);assert.deepEqual(initial.trades.qualities.essence,{'1':2,'2':2});
 assert.deepEqual(initial.trades.marks.essence,{'1':{'3':1,'6':1},'2':{'9':2}});
 const slot=strictSystemMaterialSlot(initial);await execute(slot,'rootRefine');const c=slot.get();
 assert.equal(slot.writes(),1);assert.equal(c.inventory.essence,3);assert.equal(c.stones,'99974');assert.equal(c.systems.marrow.purity,5);
 assert.deepEqual(c.trades.qualities.essence,{'1':1,'2':2});assert.deepEqual(c.trades.marks.essence,{'1':{'6':1},'2':{'9':2}});
 assert.deepEqual(c.extensionForFuture,initial.extensionForFuture);assert.equal(c.rng,initial.rng);assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),c);
 const before=structuredClone(c);assert.throws(()=>queueAction(c,'job1','claim'),/đã nhận|chưa xong/i);assert.deepEqual(c,before);
});

test('mixed lots consume ungraded first and then lower grades with their associated marks',()=>{
 const c=make();give(c,'essence',1);give(c,'essence',1,1,2);give(c,'essence',2,4,7);give(c,'essence',1,5,9);
 const expected=structuredClone(c);for(let i=0;i<3;i++){take(expected,'essence',1);performSystem(c,'rootRefine','',T);}
 assert.equal(c.inventory.essence,2);assert.deepEqual(c.trades.qualities.essence,{'4':1,'5':1});assert.deepEqual(c.trades.marks.essence,{'4':{'7':1},'5':{'9':1}});
 assert.deepEqual(c.trades.qualities,expected.trades.qualities);assert.deepEqual(c.trades.marks,expected.trades.marks);assert.equal(c.stones,'99922');assert.equal(c.systems.marrow.purity,15);readSave(c);
});

for(const [op,id,arg] of operations)test(op+' refuses an explicitly locked debit before side effects and its transaction writes zero times',async()=>{
 const c=ready(op);c.journey.locked[id]=true;readSave(c);const before=structuredClone(c);
 assert.throws(()=>performSystem(c,op,arg,T),/khóa/i);assert.deepEqual(c,before);
 const slot=strictSystemMaterialSlot(before);await assert.rejects(execute(slot,op,arg),/khóa/i);
 assert.equal(slot.writes(),0);assert.deepEqual(slot.get(),before);readSave(slot.get());
});

test('insufficient money or quantity rejects every affected operation before money, material or RNG changes',()=>{
 for(const [op,id,arg] of operations)for(const shortage of ['stones','material']){
  const c=ready(op);if(shortage==='stones')c.stones='0';else c.inventory[id]=0;readSave(c);const before=structuredClone(c);
  assert.throws(()=>performSystem(c,op,arg,T));assert.deepEqual(c,before,op+' '+shortage);
 }
});

test('manual star and favorite flags keep their established opt-in consumption semantics including rare essence',()=>{
 for(const [op,id,arg] of operations){
  const c=ready(op);c.journey.bagStars??={};c.journey.bagStars[id]=true;
  if(id==='essence'){c.inventory.essence=0;give(c,id,1,5,9);c.trades.favorite[id]=true;}
  readSave(c);const qty=c.inventory[id],rng=c.rng;performSystem(c,op,arg,T);normalizeVitals(c,T);
  assert(c.inventory[id]<qty);assert.equal(c.journey.bagStars[id],true);if(id==='essence')assert.equal(c.trades.favorite[id],true);
  assert.equal(c.rng,rng);readSave(c);
 }
});

test('zero-material cave levels 0 through2 remain available with locked empty materials; level3 requires the lock guard',()=>{
 const c=make();c.inventory.mat01=0;c.journey.locked.mat01=true;readSave(c);
 for(let lv=0;lv<3;lv++){performSystem(c,'caveUpgrade','tuLinhTran',T);assert.equal(c.systems.cave.chambers.tuLinhTran,lv+1);assert.equal(c.inventory.mat01,0);readSave(c);}
 c.inventory.mat01=1;const before=structuredClone(c);assert.throws(()=>performSystem(c,'caveUpgrade','tuLinhTran',T),/khóa/i);assert.deepEqual(c,before);
});

test('the three buttons reflect locks while zero-material cave buttons and unlocked manual controls remain usable and rendering is pure',()=>{
 const c=ready('caveUpgrade');give(c,'essence',1);for(const [,id] of operations)c.journey.locked[id]=true;const before=structuredClone(c);
 const marrow=systemsView(c,{sysTab:'marrow'}),cave=systemsView(c,{sysTab:'cave'});
 for(const [html,id] of [[marrow,'sys:rootRefine'],[marrow,'sys:marrowCleanse'],[cave,'sys:caveUpgrade:tuLinhTran']])assert.match(button(html,id),/\bdisabled\b/,id);
 assert.doesNotMatch(button(cave,'sys:caveUpgrade:linhTuyen'),/\bdisabled\b/);assert.deepEqual(c,before);
 for(const [,id] of operations)c.journey.locked[id]=false;
 const un=systemsView(c,{sysTab:'marrow'});assert.doesNotMatch(button(un,'sys:rootRefine'),/\bdisabled\b/);assert.doesNotMatch(button(un,'sys:marrowCleanse'),/\bdisabled\b/);
});

test('five full-state positive controls retain exact baseline result, RNG, currency, progress and all extension fields',()=>{
 assert.equal(golden.base_sha,'c9015d03bc3fc14dd35ce61784fc988395070a06');assert.equal(golden.rows.length,5);
 for(const row of golden.rows){
  const c=structuredClone(row.input);readSave(c);assert.equal(digest(c),row.before_sha256,row.name+' input');
  const result=performSystem(c,row.op,row.arg,row.now);normalizeVitals(c,row.now);readSave(c);
  assert.equal(result,row.result,row.name);assert.equal(c.rng,row.rng_before,row.name+' RNG');assert.equal(c.rng,row.rng_after,row.name+' baseline RNG');
  assert.equal(digest(c),row.after_sha256,row.name+' full state');
 }
});
