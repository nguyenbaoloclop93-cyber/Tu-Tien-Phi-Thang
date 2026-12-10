import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,runProbe} from './helpers/opt-catalog-contract.mjs';

test('OPT lazy catalogs: every canonical item name retains its label, lookup, rarity, escaping and longest literal match',()=>{
 const expected=fixture('opt-lazy-label-baseline.json'),actual=runProbe('labels');
 assert.equal(actual.count,expected.count);
 const inputs=fixture('opt-lazy-label-inputs.json').cases;
 for(let i=0;i<inputs.length;i++)assert.equal(actual.outputs[i],expected.outputs[i],'Label vector '+i+': '+JSON.stringify(inputs[i]));
});
