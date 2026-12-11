import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter,advance} from '../dist/game/engine.js';
import {readSave,selectCopy,previewImport,NewerSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {ensureOptimization} from '../dist/game/optimization/state.js';
import {OPT_VERSION,CULTIVATION_RULESET} from '../dist/game/optimization/catalog.js';
const T=1740000000000;
const make=()=>createCharacter({name:'Site integration QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'site-master-fence'},T);
test('published OPT4 saves read unchanged; an explicit new write advances policy without rewriting prior fields',()=>{
 const c=make();c.optimization.version=4;c.extension={unrecognized:{retain:[1,'receipt']}};c.qi='9'.repeat(500);c.carry=98123;
 const raw=JSON.stringify(c),read=readSave(c);assert.equal(JSON.stringify(read),raw);assert.equal(JSON.stringify(c),raw);
 ensureOptimization(read);assert.equal(read.optimization.version,OPT_VERSION);read.optimization.version=4;assert.equal(JSON.stringify(read),raw);
 assert.equal(DATABASE_VERSION,3);assert.equal(c.saveVersion,8);assert.equal(OPT_VERSION,6);assert.equal(CULTIVATION_RULESET,'beta-a69dd2d');
});
for(const [name,write] of Object.entries({
 pills:c=>{c.cultivationPills={version:2,unknownReceipt:'retain'}},
 story:c=>{c.missions.story={version:3,unknownReceipt:'retain'}},
 battle:c=>{c.journey.masterBattle={version:2,unknownReceipt:'retain'}},
 rules:c=>{c.battle={masterRules:3,unknownReceipt:'retain'}},
 modifiers:c=>{c.master={version:3,unknownReceipt:'retain'}}
}))test('future '+name+' blocks read, fallback and import without touching either copy',()=>{
 const backup=make(),current=structuredClone(backup);write(current);const row={id:current.id,current,backup,revision:4,extension:'keep'},raw=JSON.stringify(row);
 assert.throws(()=>readSave(current),NewerSave);assert.throws(()=>selectCopy(row),NewerSave);assert.throws(()=>previewImport(JSON.stringify(row)),NewerSave);assert.equal(JSON.stringify(row),raw);
});
test('plain cultivation does not create or consume the optional pill namespace',()=>{
 const c=make();advance(c,T+60000);assert.equal(c.cultivationPills,undefined);assert.equal(readSave(c).cultivationPills,undefined);
});
