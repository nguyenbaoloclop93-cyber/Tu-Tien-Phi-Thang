import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {V050_SOURCE_PINS} from './v050-source-preflight.mjs';

const root = process.argv[2];
const read = async name => JSON.parse(await readFile(path.join(root, name + '.json'), 'utf8'));
const browser = await read('opt-browser-performance');
const [baseline, candidate] = [browser.runs.baseline, browser.runs.candidate];
assert.equal(browser.harnessSha256, 'e9e63f33b362bd3047bf7fe75e3e1b9fe45f6d96ac9698bfcc68dc87af8fd53c');
assert.equal(browser.configSha256, '24723286c6f8e656fe6f6567a4bb81a1dd67fcb51026a85d4e9d96101159b1e9');
for (const [run, pin] of [[baseline, V050_SOURCE_PINS['historical-baseline']], [candidate, V050_SOURCE_PINS['v050-candidate']]]) {
  assert.equal(run.sourceCommit, pin.commit);
  assert.equal(run.runtimeSha256Before, pin.runtime);
  assert.equal(run.runtimeSha256After, pin.runtime);
  assert.equal(run.samples.length, 7);
  for (const sample of run.samples) {
    assert.deepEqual(sample.errors, []);
    for (const metric of ['bootMs', 'heapBytes']) {
      assert.ok(Number.isFinite(sample[metric]) && sample[metric] > 0, metric);
    }
  }
}
for (const [metric, requirement] of [['bootMs', 0.30], ['heapBytes', 0.20]]) {
  const median = run => run.samples.map(sample=>sample[metric]).sort((a,b)=>a-b)[3];
  assert.equal(baseline[metric], median(baseline));
  assert.equal(candidate[metric], median(candidate));
  const reduction = 1 - candidate[metric] / baseline[metric];
  console.log(JSON.stringify({metric, baseline:baseline[metric], candidate:candidate[metric], reduction, requirement}));
  if (reduction < requirement) process.exitCode = 1;
}
