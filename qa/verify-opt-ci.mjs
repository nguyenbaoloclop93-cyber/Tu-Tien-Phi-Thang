// Read-only, fail-closed verification of the OPT CI artifact set. This checks
// content/provenance consistency; it does not replace checking the GitHub run's
// identity, status, workflow, or the release gates outside these two workloads.
import {readdir, lstat, realpath, open} from 'node:fs/promises';
import {constants} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve, join, dirname, basename, relative, sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

const CHECKPOINTS = [1, 7, 30, 90, 180, 365, 730, 1095];
const STRATEGIES = ['cultivation', 'combat', 'hoard', 'companion', 'balanced', 'custom'];
const DIFFICULTIES = ['easy', 'normal', 'hard', 'inverse', 'destiny'];
const BUILDS = ['guardian', 'cultivator', 'merchant', 'defender'];
const SHA1 = /^[a-f0-9]{40}$/i, SHA256 = /^[a-f0-9]{64}$/i;
const obj = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const integer = value => Number.isSafeInteger(value) && value >= 0;
const decimal = value => typeof value === 'string' && /^(0|[1-9]\d{0,499})$/.test(value);
const must = (condition, message) => {if (!condition) throw Error(message);};
const exact = (actual, expected, label) => must(isDeepStrictEqual(actual, expected), label + ' does not match the required workload');
const setEqual = (actual, expected, label) => {
  must(Array.isArray(actual) && actual.length === expected.length && new Set(actual).size === actual.length, label + ' is missing, duplicated, or has the wrong length');
  exact([...actual].sort(), [...expected].sort(), label);
};
const naturalSpec = index => ({difficulty: DIFFICULTIES[Math.floor(index / 12)], strategy: STRATEGIES[Math.floor(index / 2) % 6], seed: index % 2 + 1, build: BUILDS[index % 4]});
const offlineSpec = index => ({strategy: STRATEGIES[Math.floor(index / 4)], fixture: index % 4 < 2 ? 'fresh' : 'mid', mode: index % 2 === 0 ? 'normal' : 'easy'});

export async function verifyOptCi({artifactRoot, expectedSha} = {}) {
  const report = {status: 'FAIL', kind: 'OPT_CI_ARTIFACT_VERIFICATION', expectedSourceCommit: expectedSha ?? null,
    artifactRoot: null, natural: {shards: [], caseCount: 0, caseIndices: []}, offline: null,
    runtimeSha256: null, filesRead: [], errors: [],
    scope: 'Six natural shards plus their 60 case files, and one complete offline matrix; no other artifact contents are read.',
    limitation: 'This verifier establishes artifact consistency, not GitHub run authenticity or completion of unrelated release gates.'};
  let root;
  const hashes = new Set(), allCases = [];
  const fail = (file, error) => report.errors.push({file, error: error instanceof Error ? error.message : String(error)});
  try {
    must(typeof artifactRoot === 'string' && artifactRoot.length > 0, 'Artifact root is required');
    must(typeof expectedSha === 'string' && SHA1.test(expectedSha), 'Expected release SHA must contain exactly 40 hexadecimal characters');
    expectedSha = expectedSha.toLowerCase(); report.expectedSourceCommit = expectedSha;
    root = await realpath(resolve(artifactRoot));
    must((await lstat(root)).isDirectory(), 'Artifact root must be a directory'); report.artifactRoot = root;
  } catch (error) {fail(null, error); return report;}
  const display = file => relative(root, file).split(sep).join('/');
  function provenance(value, label) {
    must(obj(value), label + ' is not an object');
    must(typeof value.sourceCommit === 'string' && SHA1.test(value.sourceCommit) && value.sourceCommit.toLowerCase() === expectedSha,
      label + ': sourceCommit does not match the requested release SHA');
    must(typeof value.runtimeSha256 === 'string' && SHA256.test(value.runtimeSha256), label + ': missing/invalid runtimeSha256');
    hashes.add(value.runtimeSha256.toLowerCase());
  }
  async function readJson(file) {
    // Never follow a selected symlink or read a file outside the requested root.
    const stat = await lstat(file);
    must(stat.isFile() && !stat.isSymbolicLink(), 'Selected evidence must be a regular file');
    must(stat.size > 0 && stat.size <= 32 * 1024 * 1024, 'Evidence JSON is empty or exceeds 32 MiB');
    const canonical = await realpath(file), rel = relative(root, canonical);
    must(rel && rel !== '..' && !rel.startsWith('..' + sep), 'Selected evidence escapes the artifact root');
    const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW || 0));
    let raw;
    try {must((await handle.stat()).isFile(), 'Evidence is not a regular file'); raw = await handle.readFile();}
    finally {await handle.close();}
    report.filesRead.push({file: display(file), bytes: raw.length, sha256: createHash('sha256').update(raw).digest('hex')});
    return JSON.parse(raw.toString('utf8'));
  }
  const naturalFiles = [], offlineFiles = [];
  async function discover(dir, depth = 0) {
    must(depth <= 32, 'Artifact directory nesting exceeds 32 levels');
    for (const entry of await readdir(dir, {withFileTypes: true})) {
      const path = join(dir, entry.name), natural = /^natural-shard-(\d+)\.json$/.test(entry.name), offline = entry.name === 'opt-offline-soak.json';
      if (entry.isSymbolicLink()) {
        if (natural || offline || /^natural-shard-\d+-cases$/.test(entry.name)) fail(display(path), 'Relevant artifact symlinks are not accepted');
        continue;
      }
      if (entry.isFile()) {
        if (natural) naturalFiles.push(path);
        else if (offline) offlineFiles.push(path);
      } else if (entry.isDirectory() && !/^natural-shard-\d+-cases$/.test(entry.name)) await discover(path, depth + 1);
    }
  }
  try {await discover(root);} catch (error) {fail(null, error);}
  naturalFiles.sort(); offlineFiles.sort();
  if (naturalFiles.length !== 6) fail(null, 'Expected exactly 6 natural-shard-N.json summaries; found ' + naturalFiles.length);
  if (offlineFiles.length !== 1) fail(null, 'Expected exactly 1 opt-offline-soak.json; found ' + offlineFiles.length);

  function validateNaturalCase(row, index, label) {
    must(obj(row), label + ': case report is missing'); provenance(row, label);
    must(row.kind === 'NATURAL_NO_GRANTS', label + ': case is not the natural no-grants workload');
    must(row.caseIndex === index, label + ': caseIndex mismatch');
    for (const [key, value] of Object.entries(naturalSpec(index))) exact(row[key], value, label + '.' + key);
    must(row.days === 1095 && row.requestedDays === 1095, label + ': incomplete 1095-day run');
    must(row.activeCadence === 1 && row.activeDays === 1095, label + ': every-day active cadence is required');
    must(row.activeSessionMs === 60000 && row.automationOffline === false, label + ': natural workload controls changed');
    must(Array.isArray(row.errors) && row.errors.length === 0, label + ': case has errors or no error array');
    must(integer(row.validationChecks) && row.validationChecks >= 1103 && row.replayChecks === 8, label + ': validation/replay checks incomplete');
    must(Array.isArray(row.snapshots), label + ': snapshots missing');
    exact(row.snapshots.map(snapshot => snapshot?.day), CHECKPOINTS, label + ': eight checkpoint days');
    for (const snapshot of row.snapshots) {
      must(decimal(snapshot.stones) && decimal(snapshot.qi), label + ': checkpoint balances are invalid');
      must(integer(snapshot.wins) && integer(snapshot.realm) && integer(snapshot.stage) && integer(snapshot.level), label + ': checkpoint progression is invalid');
    }
  }

  for (const file of naturalFiles) {
    const entry = {file: display(file), status: 'FAIL', caseIndices: []}; report.natural.shards.push(entry);
    try {
      const shard = Number(/^natural-shard-(\d+)\.json$/.exec(basename(file))[1]);
      must(integer(shard) && shard < 6 && basename(file) === 'natural-shard-' + shard + '.json', 'Shard filename must be natural-shard-0..5.json');
      const data = await readJson(file), s = data?.summary;
      provenance(s, entry.file + '.summary');
      must(s.kind === 'NATURAL_NO_GRANTS' && s.failed === 0, 'Natural shard is failed or has a different workload');
      if (s.status !== undefined) must(s.status === 'PASS', 'Natural summary status is not PASS');
      must(s.runtimeUnchanged === true, 'Natural runtime changed during the run');
      must(s.startIndex === shard && s.stride === 6, 'Shard index/stride must match six-way CI sharding');
      must(s.days === 1095 && s.activeCadence === 1, 'Natural summary duration/cadence mismatch');
      exact(s.checkpoints, CHECKPOINTS, 'Natural summary checkpoints');
      const indices = Array.from({length: 10}, (_, i) => shard + i * 6);
      setEqual(s.requestedCaseIndices, indices, 'Requested shard case indices');
      must(s.runs === 10 && Array.isArray(data.runs) && data.runs.length === 10, 'Each natural shard must contain 10 runs');
      setEqual(data.runs.map(row => row?.caseIndex), indices, 'Inline shard case indices');
      const casesDir = join(dirname(file), 'natural-shard-' + shard + '-cases');
      const casesStat = await lstat(casesDir);
      must(casesStat.isDirectory() && !casesStat.isSymbolicLink(), 'Sibling case directory is missing or is a symlink');
      const caseEntries = await readdir(casesDir, {withFileTypes: true});
      const relevant = caseEntries.filter(row => row.name.startsWith('case-'));
      setEqual(relevant.map(row => row.name), indices.map(index => 'case-' + String(index).padStart(3, '0') + '.json'), 'Standalone case file names');
      for (const index of indices) {
        const inline = data.runs.find(row => row.caseIndex === index);
        validateNaturalCase(inline, index, entry.file + ': inline case ' + index);
        const caseFile = join(casesDir, 'case-' + String(index).padStart(3, '0') + '.json');
        const standalone = await readJson(caseFile);
        validateNaturalCase(standalone, index, display(caseFile));
        exact(standalone, inline, 'Standalone case and inline case ' + index);
        allCases.push(index);
      }
      setEqual(s.difficulties, [...new Set(data.runs.map(row => row.difficulty))], 'Summary difficulties');
      setEqual(s.strategies, [...new Set(data.runs.map(row => row.strategy))], 'Summary strategies');
      setEqual(s.builds, [...new Set(data.runs.map(row => row.build))], 'Summary builds');
      entry.status = 'PASS'; entry.shard = shard; entry.caseIndices = indices;
    } catch (error) {fail(entry.file, error);}
  }
  report.natural.caseIndices = [...allCases].sort((a, b) => a - b);
  report.natural.caseCount = allCases.length;
  try {setEqual(allCases, Array.from({length: 60}, (_, index) => index), 'Natural union 0..59');}
  catch (error) {fail(null, error);}
  try {setEqual(report.natural.shards.filter(row => row.status === 'PASS').map(row => row.shard), [0, 1, 2, 3, 4, 5], 'Six successful distinct natural shards');}
  catch (error) {fail(null, error);}

  for (const file of offlineFiles) {
    try {
      const data = await readJson(file), s = data?.summary;
      provenance(s, display(file) + '.summary');
      must(s.status === 'PASS' && s.scope === 'SYNTHETIC_ONLY' && s.completeMatrix === true, 'Offline matrix did not fully pass');
      must(s.requestedCases === 24 && s.completedCases === 24 && s.runtimeUnchanged === true, 'Offline 24-case/runtime completeness mismatch');
      must(s.automationEnabled === true && s.automationOffline === true, 'Offline manager/offline policy were not enabled');
      must(Array.isArray(data.errors) && data.errors.length === 0, 'Offline artifact has errors or no error array');
      setEqual(s.capHours, [8, 12], 'Offline caps'); setEqual(s.strategies, STRATEGIES, 'Offline six strategies'); setEqual(s.fixtures, ['fresh', 'mid'], 'Offline fixtures');
      must(Array.isArray(data.runs) && data.runs.length === 24, 'Offline runs array must contain 24 cases');
      setEqual(data.runs.map(row => row?.caseIndex), Array.from({length: 24}, (_, index) => index), 'Offline case indices');
      let validations = 0, crashResumes = 0;
      for (const row of data.runs) {
        const label = 'Offline case ' + row.caseIndex, spec = offlineSpec(row.caseIndex);
        for (const [key, value] of Object.entries(spec)) exact(row[key], value, label + '.' + key);
        const cap = spec.mode === 'normal' ? 8 : 12, commits = cap * 12;
        must(row.status === 'PASS' && row.capHours === cap && row.absenceHours === 48 && row.creditedMs === cap * 3600000, label + ': capped settlement mismatch');
        must(row.stateParity === true && row.replayNoop === true && row.backwardsClockNoReward === true, label + ': parity/replay checks did not pass');
        must(typeof row.stateHash === 'string' && SHA256.test(row.stateHash), label + ': final state hash missing');
        must(row.fixtureMetadata?.automationEnabled === true && row.fixtureMetadata?.automationOffline === true && row.fixtureMetadata?.enabledActions === 24, label + ': action policies were not enabled');
        const m = row.sliceMetrics;
        must(obj(m) && m.commits === commits && m.validationChecks === commits && m.durableOfflineReceipts === commits - 1, label + ': slice/receipt coverage incomplete');
        must(integer(m.maxJournal) && m.maxJournal <= 120 && integer(m.maxDaily) && m.maxDaily <= 90, label + ': journal bounds failed');
        must(row.final?.saveVersion === 8 && decimal(row.final.stones) && decimal(row.final.qi), label + ': saveVersion/balances invalid');
        const counts = row.final.actionCounts;
        must(obj(counts) && Object.keys(counts).length === 24 && Array.from({length: 24}, (_, i) => 'AUTO-' + String(i + 1).padStart(2, '0')).every(id => integer(counts[id])), label + ': action counts incomplete');
        must(Object.values(counts).some(value => value > 0), label + ': no automation action executed');
        validations += m.validationChecks;
        if (spec.strategy === 'custom' && spec.fixture === 'mid') {
          const crash = row.crashResume;
          must(crash?.status === 'PASS' && crash.totalCommits === commits && crash.afterCommittedSlices === Math.floor(commits / 3) && crash.stateHash === row.stateHash,
            label + ': interrupted-settlement resume did not reach the same state');
          crashResumes++;
        } else must(row.crashResume === null, label + ': unexpected crash case mapping');
      }
      must(s.validationChecks === validations && validations === 2880 && crashResumes === 2, 'Offline validation/crash-resume coverage mismatch');
      report.offline = {status: 'PASS', file: display(file), cases: 24, validations, crashResumes, capHours: [8, 12]};
    } catch (error) {fail(display(file), error);}
  }
  if (hashes.size !== 1) fail(null, 'Expected one common runtimeSha256 across summaries and cases; found ' + hashes.size);
  else report.runtimeSha256 = [...hashes][0];
  report.filesRead.sort((a, b) => a.file.localeCompare(b.file));
  if (!report.errors.length) {
    must(report.filesRead.length === 67, 'Internal verifier error: unexpected evidence file count');
    report.status = 'PASS';
  }
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 4) {
    console.error('Usage: node qa/verify-opt-ci.mjs <artifact-root> <full-40-character-release-SHA>');
    process.exitCode = 2;
  } else {
    const result = await verifyOptCi({artifactRoot: process.argv[2], expectedSha: process.argv[3]});
    console.log(JSON.stringify(result, null, 2));
    if (result.status !== 'PASS') process.exitCode = 1;
  }
}
