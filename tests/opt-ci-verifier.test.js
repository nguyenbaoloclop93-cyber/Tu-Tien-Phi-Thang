import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, rm, copyFile, symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {verifyOptCi} from '../qa/verify-opt-ci.mjs';

const SHA = 'a'.repeat(40), RUNTIME = 'b'.repeat(64);
const CHECKPOINTS = [1, 7, 30, 90, 180, 365, 730, 1095];
const STRATEGIES = ['cultivation', 'combat', 'hoard', 'companion', 'balanced', 'custom'];
const runNode = promisify(execFile);

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'ttpt-ci-verifier-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const save = async (path, data) => {await mkdir(join(path, '..'), {recursive: true}); await writeFile(path, JSON.stringify(data));};
  const edit = async (path, mutate) => {const value = JSON.parse(await readFile(path, 'utf8')); mutate(value); await save(path, value);};
  const summaries = [], cases = new Map();
  for (let shard = 0; shard < 6; shard++) {
    const dir = join(root, 'natural', 'artifact-' + shard, 'nested', 'qa', 'results');
    const indices = Array.from({length: 10}, (_, n) => shard + n * 6);
    const runs = indices.map(caseIndex => ({kind: 'NATURAL_NO_GRANTS', caseIndex, sourceCommit: SHA, runtimeSha256: RUNTIME,
      difficulty: ['easy', 'normal', 'hard', 'inverse', 'destiny'][Math.floor(caseIndex / 12)],
      strategy: STRATEGIES[Math.floor(caseIndex / 2) % 6], seed: caseIndex % 2 + 1,
      build: ['guardian', 'cultivator', 'merchant', 'defender'][caseIndex % 4],
      days: 1095, requestedDays: 1095, activeCadence: 1, activeDays: 1095, activeSessionMs: 60000,
      automationOffline: false, errors: [], validationChecks: 1103, replayChecks: 8,
      snapshots: CHECKPOINTS.map(day => ({day, stones: '100', qi: '1000', wins: 1, realm: 1, stage: 1, level: 1}))}));
    const file = join(dir, 'natural-shard-' + shard + '.json'); summaries.push(file);
    await save(file, {summary: {kind: 'NATURAL_NO_GRANTS', sourceCommit: SHA, runtimeSha256: RUNTIME, runtimeUnchanged: true,
      runs: 10, failed: 0, requestedCaseIndices: indices, startIndex: shard, stride: 6, days: 1095, activeCadence: 1,
      checkpoints: CHECKPOINTS, difficulties: [...new Set(runs.map(row => row.difficulty))],
      strategies: [...new Set(runs.map(row => row.strategy))], builds: [...new Set(runs.map(row => row.build))]}, runs});
    for (const row of runs) {
      const path = join(dir, 'natural-shard-' + shard + '-cases', 'case-' + String(row.caseIndex).padStart(3, '0') + '.json');
      cases.set(row.caseIndex, path); await save(path, row);
    }
  }
  const offline = join(root, 'offline-other-folder', 'nested', 'opt-offline-soak.json');
  const runs = Array.from({length: 24}, (_, caseIndex) => {
    const mode = caseIndex % 2 ? 'easy' : 'normal', capHours = mode === 'normal' ? 8 : 12, commits = capHours * 12;
    const strategy = STRATEGIES[Math.floor(caseIndex / 4)], kind = caseIndex % 4 < 2 ? 'fresh' : 'mid';
    return {caseIndex, status: 'PASS', strategy, fixture: kind, mode, capHours, absenceHours: 48, creditedMs: capHours * 3600000,
      stateParity: true, replayNoop: true, backwardsClockNoReward: true, stateHash: RUNTIME,
      fixtureMetadata: {automationEnabled: true, automationOffline: true, enabledActions: 24},
      sliceMetrics: {commits, validationChecks: commits, durableOfflineReceipts: commits - 1, maxJournal: 120, maxDaily: 2},
      final: {saveVersion: 8, stones: '100', qi: '1000', actionCounts: Object.fromEntries(Array.from({length: 24}, (_, n) => ['AUTO-' + String(n + 1).padStart(2, '0'), n === 0 ? 1 : 0]))},
      crashResume: strategy === 'custom' && kind === 'mid' ? {status: 'PASS', totalCommits: commits, afterCommittedSlices: Math.floor(commits / 3), stateHash: RUNTIME} : null};
  });
  await save(offline, {summary: {status: 'PASS', scope: 'SYNTHETIC_ONLY', completeMatrix: true, requestedCases: 24, completedCases: 24,
    runtimeUnchanged: true, sourceCommit: SHA, runtimeSha256: RUNTIME, automationEnabled: true, automationOffline: true,
    capHours: [8, 12], strategies: STRATEGIES, fixtures: ['fresh', 'mid'], validationChecks: 2880}, runs, errors: []});
  await writeFile(join(root, 'unrelated-player-save.json'), '{this deliberately is not JSON and must never be read');
  const verify = () => verifyOptCi({artifactRoot: root, expectedSha: SHA});
  return {root, summaries, cases, offline, save, edit, verify};
}

test('OPT CI verifier accepts six nested complete shards, separate offline artifact, and reads only 67 expected files', async t => {
  const f = await fixture(t), result = await f.verify();
  assert.equal(result.status, 'PASS', JSON.stringify(result.errors));
  assert.equal(result.runtimeSha256, RUNTIME); assert.equal(result.expectedSourceCommit, SHA);
  assert.equal(result.natural.caseCount, 60); assert.equal(result.offline.cases, 24);
  assert.equal(result.filesRead.length, 67); assert(result.filesRead.every(file => !file.file.includes('unrelated')));
  assert.deepEqual(result.natural.caseIndices, Array.from({length: 60}, (_, n) => n));
});

const invalidMutations = [
  ['summary belongs to a different release', f => f.edit(f.summaries[0], x => {x.summary.sourceCommit = 'c'.repeat(40);}), /sourceCommit/],
  ['standalone case belongs to a different release', f => f.edit(f.cases.get(0), x => {x.sourceCommit = 'c'.repeat(40);}), /sourceCommit/],
  ['runtime changed during a shard', f => f.edit(f.summaries[0], x => {x.summary.runtimeUnchanged = false;}), /runtime changed/],
  ['shard requests a duplicate case and omits another', f => f.edit(f.summaries[0], x => {x.summary.requestedCaseIndices[0] = 6;}), /duplicated/],
  ['shard uses a reduced cadence', f => f.edit(f.summaries[0], x => {x.summary.activeCadence = 7;}), /cadence/],
  ['case stops before day 1095', f => f.edit(f.summaries[0], x => {x.runs[0].days = 1094;}), /1095/],
  ['case misses a checkpoint', f => f.edit(f.summaries[0], x => {x.runs[0].snapshots.pop();}), /checkpoint/],
  ['case contains a recorded error', f => f.edit(f.summaries[0], x => {x.runs[0].errors = ['synthetic failure'];}), /case has errors/],
  ['case has a negative balance', f => f.edit(f.summaries[0], x => {x.runs[0].snapshots[0].stones = '-1';}), /balances/],
  ['standalone case does not match its inline report', f => f.edit(f.cases.get(0), x => {x.snapshots[0].stones = '101';}), /Standalone case and inline/],
  ['standalone case file is missing', f => rm(f.cases.get(0)), /Standalone case file names/],
  ['offline matrix is incomplete', f => f.edit(f.offline, x => {x.summary.completeMatrix = false;}), /did not fully pass/],
  ['offline provenance has the wrong release SHA', f => f.edit(f.offline, x => {x.summary.sourceCommit = 'd'.repeat(40);}), /sourceCommit/],
  ['offline runtime hash differs from natural shards', f => f.edit(f.offline, x => {x.summary.runtimeSha256 = 'd'.repeat(64);}), /common runtimeSha256/],
  ['offline case indices are duplicated', f => f.edit(f.offline, x => {x.runs[1].caseIndex = 0;}), /duplicated/],
  ['offline manager is disabled in a case', f => f.edit(f.offline, x => {x.runs[0].fixtureMetadata.automationEnabled = false;}), /policies were not enabled/],
  ['offline simulation grants more than its cap', f => f.edit(f.offline, x => {x.runs[0].creditedMs++;}), /capped settlement/],
  ['offline crash resume has a different final state', f => f.edit(f.offline, x => {x.runs[22].crashResume.stateHash = 'e'.repeat(64);}), /interrupted-settlement/],
  ['malformed summary JSON fails closed', f => writeFile(f.summaries[0], '{bad JSON'), /JSON/],
];
for (const [name, mutate, message] of invalidMutations) test('OPT CI verifier rejects ' + name, async t => {
  const f = await fixture(t); await mutate(f); const result = await f.verify();
  assert.equal(result.status, 'FAIL'); assert(result.errors.some(row => message.test(row.error)), JSON.stringify(result.errors));
});

test('OPT CI verifier rejects a duplicate stale summary even if its contents pass', async t => {
  const f = await fixture(t), dir = join(f.root, 'stale-copy'); await mkdir(dir);
  await copyFile(f.summaries[0], join(dir, 'natural-shard-0.json'));
  const result = await f.verify(); assert.equal(result.status, 'FAIL'); assert(result.errors.some(row => /exactly 6/.test(row.error)));
});
test('OPT CI verifier rejects two offline artifacts instead of picking one', async t => {
  const f = await fixture(t), dir = join(f.root, 'other-copy'); await mkdir(dir);
  await copyFile(f.offline, join(dir, 'opt-offline-soak.json'));
  const result = await f.verify(); assert.equal(result.status, 'FAIL'); assert(result.errors.some(row => /exactly 1/.test(row.error)));
});
test('OPT CI verifier does not follow a selected case symlink', async t => {
  const f = await fixture(t), target = join(f.root, 'case-target.json');
  await copyFile(f.cases.get(0), target); await rm(f.cases.get(0)); await symlink(target, f.cases.get(0));
  const result = await f.verify(); assert.equal(result.status, 'FAIL'); assert(result.errors.some(row => /regular file/.test(row.error)));
  assert(!result.filesRead.some(row => row.file.endsWith('case-target.json')));
});
test('OPT CI verifier rejects abbreviated or absent expected SHA before reading artifact contents', async t => {
  const f = await fixture(t);
  for (const expectedSha of [undefined, '', 'a'.repeat(7), 'not-a-sha']) {
    const result = await verifyOptCi({artifactRoot: f.root, expectedSha});
    assert.equal(result.status, 'FAIL'); assert.equal(result.filesRead.length, 0);
  }
});
test('OPT CI verifier CLI returns machine-readable PASS and nonzero FAIL without writing artifacts', async t => {
  const f = await fixture(t), args = ['qa/verify-opt-ci.mjs', f.root, SHA];
  const ok = await runNode(process.execPath, args); assert.equal(JSON.parse(ok.stdout).status, 'PASS');
  await assert.rejects(runNode(process.execPath, ['qa/verify-opt-ci.mjs', f.root, 'c'.repeat(40)]), error => {
    assert.equal(error.code, 1); assert.equal(JSON.parse(error.stdout).status, 'FAIL'); return true;
  });
});
