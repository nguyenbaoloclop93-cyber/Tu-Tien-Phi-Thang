import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,uiCases,runProbe} from './helpers/opt-catalog-contract.mjs';

const expected=fixture('opt-lazy-gameplay-baseline.json');
test('OPT lazy catalogs: cold create, strict load and eight hours retain original state without eager family data',()=>{
 assert.deepEqual(runProbe('cold-default'),expected.coldDefault);
});
for(const row of fixture('opt-lazy-gameplay-inputs.json').rows)for(const mode of ['online','offline']){
 const key=row.name+'/'+mode;
 test('OPT lazy catalogs: cold persisted state, RNG, logs, stats and atomic replay — '+key,()=>{
  assert.deepEqual(runProbe('gameplay',key),expected.gameplay[key]);
 });
}
for(const view of uiCases)test('OPT lazy catalogs: cold UI result remains ordinary, cloneable and read-only — '+view,()=>{
 assert.deepEqual(runProbe('view',view),expected.views[view]);
});
