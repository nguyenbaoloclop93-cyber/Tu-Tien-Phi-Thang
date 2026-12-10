import test from 'node:test';
import assert from 'node:assert/strict';
import {families,fixture,runProbe} from './helpers/opt-catalog-contract.mjs';

const expected=fixture('opt-lazy-public-baseline.json');
for(const name of Object.keys(families)){
 test('OPT lazy catalogs: public namespace, values, descriptors, clone and canonical identity — '+name,()=>{
  assert.deepEqual(runProbe('public',name),expected.public[name]);
 });
 test('OPT lazy catalogs: ordinary assignment, deletion, definition, seal and freeze — '+name,()=>{
  assert.deepEqual(runProbe('mutation',name),expected.mutation[name]);
 });
}
for(const order of ['forward','reverse','engineFirst','rawFirst'])test('OPT lazy catalogs: cross-family alias topology — '+order,()=>{
 assert.deepEqual(runProbe('aliases',order),expected.aliases[order]);
});
