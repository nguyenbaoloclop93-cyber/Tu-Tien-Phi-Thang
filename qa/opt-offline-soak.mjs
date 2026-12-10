// OPT Gate E/F: deterministic offline automation at the production 8h/12h caps.
// This is an accelerated, synthetic runtime test, not a real-time device soak
// and not a natural-economy balance claim. No browser/player database is opened.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {createCharacter, advance, advanceInfo, breakthrough, setTraining, stats} from '../dist/game/engine.js';
import {VERSION, SAVE_VERSION, difficulty} from '../dist/game/data.js';
import {stageForLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {makeGear, equip} from '../dist/game/equipment.js';
import {learnJob} from '../dist/game/trades/state.js';
import {plant} from '../dist/game/trades/land.js';
import {syncGrades} from '../dist/game/trades/effects.js';
import {syncCollections, claimDiscovery, claimCodexMilestone, codexProgress, CODEX_MILESTONES} from '../dist/game/expansion/codex.js';
import {acquireArtifact, acquireFormation} from '../dist/game/expansion/artifacts.js';
import {acquireBeast, identifyCompanionEgg, advanceCompanions, hatchCompanion, craftPuppet, deployCompanion} from '../dist/game/expansion/companions.js';
import {PUPPETS} from '../dist/game/expansion/companion-catalog.js';
import {AREAS} from '../dist/game/world.js';
import * as opt from '../dist/game/optimization/index.js';

const START = Date.parse('2025-02-19T22:00:00.000Z');
const ABSENCE_MS = 48 * 3600000;
const HOOKS = {advanceInfo, breakthrough, setTraining, stats};
const CASES = Object.keys(opt.STRATEGIES).flatMap(strategy =>
  ['fresh', 'mid'].flatMap(fixture => ['normal', 'easy'].map(mode => ({strategy, fixture, mode}))));
const HASH = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const comparable = character => {const copy = structuredClone(character); delete copy.logs; return copy;};
const rounded = value => Math.round(value * 100) / 100;

function sourceDigest() {
  const hash = createHash('sha256');
  function walk(dir) {
    for (const entry of readdirSync(dir, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = dir + '/' + entry.name;
      if (entry.isDirectory()) walk(path);
      else if (path.endsWith('.js')) hash.update(path + '\0').update(readFileSync(path));
    }
  }
  walk('dist/game');
  return hash.digest('hex');
}

function validate(character, label) {
  const roundtrip = readSave(JSON.parse(JSON.stringify(character)));
  assert.equal(roundtrip.saveVersion, 8, label + ': saveVersion');
  assert.deepEqual(roundtrip, character, label + ': lossless JSON save roundtrip');
  assert(BigInt(character.stones) >= 0n && BigInt(character.qi) >= 0n, label + ': unsigned exact balances');
  assert(Object.values(character.inventory).every(n => Number.isSafeInteger(n) && n >= 0), label + ': inventory bounds');
  assert(opt.validOptimization(character), label + ': optimization schema');
  const {automation: a, journal: j} = character.optimization, ledger = a.ledger;
  assert.equal(Object.keys(a.actions).length, 24, label + ': stable action count');
  assert(j.entries.length <= opt.JOURNAL_LIMIT && j.daily.length <= 90, label + ': bounded journal');
  assert.equal(new Set(j.entries.map(row => row.id)).size, j.entries.length, label + ': unique journal receipts');
  assert.equal(new Set(character.expansion.codex.claimed).size, character.expansion.codex.claimed.length, label + ': unique codex receipts');
  assert(BigInt(ledger.spent) <= BigInt(a.budget.periodLimit), label + ': shared daily spending cap');
  for (const category of opt.categories)
    assert(BigInt(ledger.byCategory[category]) <= BigInt(a.budget.periodLimit) * BigInt(a.weights[category]) / 100n, label + ': category spending cap ' + category);
  for (const [id, count] of Object.entries(ledger.counts)) {
    const limit = a.actions[id].options.limit;
    if (limit !== undefined) assert(count <= limit, label + ': daily operation cap ' + id);
  }
  assert(ledger.farmBattles <= a.actions['AUTO-08'].options.maxBattles, label + ': daily battle cap');
  assert(Object.values(ledger.items).every(n => n <= a.budget.itemLimit), label + ': daily material cap');
  assert(Buffer.byteLength(JSON.stringify(character)) < 1048576, label + ': bounded synthetic save size');
  return roundtrip;
}

function fixtureCharacter({strategy, fixture, mode}) {
  const c = createCharacter({
    name: 'Mô phỏng ngoại tuyến', root: 'moc', avatar: 'son', body: 'pham', origin: 'pham',
    gender: 'Không xác định', talent: 'minh', seed: 'opt-offline/' + strategy + '/' + fixture + '/' + mode, difficulty: mode
  }, START);
  c.id = 'synthetic-offline-' + strategy + '-' + fixture + '-' + mode;
  const metadata = {kind: fixture === 'fresh' ? 'FRESH_NO_RESOURCE_GRANTS' : 'MID_SYNTHETIC_INJECTED_START', setup: []};
  if (fixture === 'mid') {
    // Deliberate setup grants are disclosed. There are no state grants after
    // this fixture is sealed; all offline changes use production commands.
    c.stage = stageForLevel(3, 10); c.realmLevel = 10; c.stones = '1000000';
    Object.assign(c.inventory, {spiritEssence: 1000, puppetCore: 1000, fusionSeal: 1000,
      refineDust: 1000, formationInk: 1000, mat01: 1000, herb04_hoi_xuan: 1000,
      hpPill: 20, mpPill: 20, essence: 20});
    metadata.grants = {realm: 3, level: 10, stones: '1000000', inventory: '1000 each: spiritEssence, puppetCore, fusionSeal, refineDust, formationInk, mat01, herb04_hoi_xuan; 20 each: hpPill, mpPill, essence'};
    const gear = makeGear(c, 'kiemTruc', 0, 'Synthetic offline QA', START); equip(c, gear.uid);
    makeGear(c, 'kiemTruc', 0, 'Synthetic offline spare', START);
    acquireArtifact(c, 'artifact_sword_1'); acquireFormation(c, 'formation_combat_1');
    acquireBeast(c, 'beast_exclusive_1'); identifyCompanionEgg(c);
    advanceCompanions(c, 160000); hatchCompanion(c);
    const puppet = Object.keys(PUPPETS).find(id => PUPPETS[id].realm === 3);
    craftPuppet(c, puppet); deployCompanion(c, 'puppet', puppet);
    // A low energy condition is part of the initial synthetic fixture only.
    c.expansion.companions.puppets[puppet].energy = 5;
    learnJob(c, 'garden'); plant(c, 0, 'herb04_hoi_xuan');
    opt.upgradeDomicile(c, 'field', 0, START);
    metadata.setup = ['public equipment, artifact, formation, egg/hatch, puppet/deploy, garden/plant and domicile commands', '160000ms public companion incubation before sealing', 'initial puppet energy=5 to exercise AUTO-21'];
  }
  syncCollections(c, START); syncGrades(c);
  c.hp = stats(c).hp; c.journey.mp = stats(c).mana;
  c.optimization.automation.ledger = opt.newLedger(c, START);
  validate(c, 'fixture before automation configuration');
  opt.configureAutomation(c, {enabled: true, offline: true, strategy,
    ...(strategy === 'custom' ? {weights: {cultivation: 25, combat: 25, equipment: 20, companions: 20, reserve: 10}} : {}),
    budget: {periodLimit: fixture === 'mid' ? '1500' : '300', reservePercent: 20, reserveStones: '10', protectBreakthrough: true, itemLimit: 30}
  }, START);
  const options = {
    'AUTO-01': {mode: 'steady'}, 'AUTO-02': {minChance: 85, minGrade: 1},
    'AUTO-03': {target: 60}, 'AUTO-04': {target: 3}, 'AUTO-05': {limit: 3},
    'AUTO-06': {threshold: 35, limit: 5}, 'AUTO-07': {threshold: 25, limit: 5},
    'AUTO-08': {area: 'village', maxBattles: strategy === 'combat' ? 10 : 4},
    'AUTO-09': {enemy: AREAS.village.boss, limit: 1}, 'AUTO-10': {}, 'AUTO-11': {},
    'AUTO-12': {}, 'AUTO-13': {}, 'AUTO-14': {}, 'AUTO-15': {target: 2, limit: 3},
    'AUTO-16': {target: 2, limit: 3}, 'AUTO-17': {maxRarity: 0, limit: 3},
    'AUTO-18': {artifact: 'artifact_sword_1', kind: 'level', target: 3, limit: 2},
    'AUTO-19': {limit: 3}, 'AUTO-20': {skill: 'strike', target: 2, limit: 2},
    'AUTO-21': {threshold: 25, limit: 3}, 'AUTO-22': {target: 130, limit: 3},
    'AUTO-23': {formation: 'formation_combat_1', index: 0, target: 3, limit: 2},
    'AUTO-24': {allowlist: ['hpPill', 'mpPill'], stock: 3, limit: 3}
  };
  for (const id of Object.keys(opt.AUTO_CATALOG)) opt.setAutomationAction(c, id, true, options[id], START);
  validate(c, 'sealed fixture');
  metadata.initialHash = HASH(comparable(c));
  metadata.initialStones = c.stones;
  metadata.initialQi = c.qi;
  metadata.automationEnabled = c.optimization.automation.enabled;
  metadata.automationOffline = c.optimization.automation.offline;
  metadata.enabledActions = Object.values(c.optimization.automation.actions).filter(action => action.enabled).length;
  return {c, metadata};
}

// A separate browser workload starts with the actual new-character automation
// defaults. Only synthetic setup happens here; the two UI arms receive exact
// copies and perform every subsequent reward/configuration operation in-app.
export function buildOfflineInteractionFixture(now = START) {
  const {c} = fixtureCharacter({strategy: 'balanced', fixture: 'mid', mode: 'normal'});
  c.name = 'QA tương tác đồ giám'; c.id = 'synthetic-opt-interaction';
  c.createdAt = now; c.lastAt = now; c.training = false;
  c.optimization.automation = opt.newOptimization(c, now).automation;
  c.optimization.journal = {serial: 0, entries: [], observedAt: 0, daily: []};
  c.logs = [{at: now, type: 'system', text: 'Nhân vật mô phỏng đo tương tác giao diện.'}];
  syncCollections(c, now); syncGrades(c);
  return validate(c, 'browser interaction default setup');
}

// Same synchronous preparation/validation boundaries as storage.editSlot,
// without opening IDB. Actual atomic/crash/quota/tab tests live in the browser
// storage suite (20,000 actual commits); this adapter isolates engine parity.
function memoryEditor(seed, {crashAfter = Infinity} = {}) {
  let current = structuredClone(seed), backup = structuredClone(seed), revision = 1, injected = false;
  const metrics = {commits: 0, validationChecks: 0, maxSaveBytes: 0, maxJournal: 0, maxDaily: 0,
    sampledHeapPeakBytes: process.memoryUsage().heapUsed, maxSliceMs: 0, durableOfflineReceipts: 0};
  async function edit(id, change) {
    if (!injected && metrics.commits === crashAfter) {injected = true; throw Error('SYNTHETIC_CRASH_BETWEEN_COMMITTED_SLICES');}
    assert.equal(id, current.id);
    const before = structuredClone(current), c = readSave(current), start = performance.now();
    syncCollections(c, c.lastAt);
    const value = change(c);
    assert(!value || typeof value.then !== 'function', 'Storage mutation remains synchronous');
    syncCollections(c, c.lastAt); c.gameVersion = VERSION; syncGrades(c);
    current = validate(c, 'slice ' + (metrics.commits + 1));
    backup = before; revision++; metrics.commits++; metrics.validationChecks++;
    metrics.maxSaveBytes = Math.max(metrics.maxSaveBytes, Buffer.byteLength(JSON.stringify(current)));
    metrics.maxJournal = Math.max(metrics.maxJournal, current.optimization.journal.entries.length);
    metrics.maxDaily = Math.max(metrics.maxDaily, current.optimization.journal.daily.length);
    metrics.sampledHeapPeakBytes = Math.max(metrics.sampledHeapPeakBytes, process.memoryUsage().heapUsed);
    metrics.maxSliceMs = Math.max(metrics.maxSliceMs, performance.now() - start);
    if (current.offlineRun) metrics.durableOfflineReceipts++;
    return {c: structuredClone(current), value: structuredClone(value), revision, recovered: false, duplicate: false};
  }
  return {edit, metrics, current: () => structuredClone(current), backup: () => structuredClone(backup)};
}

function assertFinal(c, initial, end, capMs, label) {
  validate(c, label);
  assert.equal(c.lastAt, end, label + ': credited endpoint');
  assert.equal(c.worldMs - initial.worldMs, capMs, label + ': exact offline cap');
  assert.equal(c.optimization.journal.daily.reduce((n, day) => n + day.elapsed, 0), capMs, label + ': journal credited time');
  assert.equal(c.offlineRun, undefined, label + ': completed receipt removed');
  assert.equal(c.optimization.automation.clock, end, label + ': automation processed endpoint');
  assert(Object.values(c.optimization.automation.actions).some(action => action.count > 0), label + ': actual automation work occurred');
  const before = JSON.stringify(c);
  assert.equal(advance(c, end, true, true), null, label + ': timestamp replay returns no award');
  assert.equal(JSON.stringify(c), before, label + ': timestamp replay changes nothing');
  const late = structuredClone(c), money = late.stones, qi = late.qi, optState = structuredClone(late.optimization);
  assert.equal(advance(late, end - 1, true, true), null, label + ': backwards clock returns no award');
  assert.equal(late.stones, money); assert.equal(late.qi, qi); assert.deepEqual(late.optimization, optState);
}

async function runCase(spec, caseIndex) {
  const {c: initial, metadata} = fixtureCharacter(spec), end = START + ABSENCE_MS;
  const capMs = difficulty(initial).hours * 3600000;
  assert([8, 12].includes(difficulty(initial).hours));
  const heapBefore = process.memoryUsage().heapUsed;
  const once = memoryEditor(initial), oneStarted = performance.now();
  const single = await once.edit(initial.id, c => ({harvest: advance(c, end, true, true)}));
  const oneMs = performance.now() - oneStarted;
  assertFinal(single.c, initial, end, capMs, 'single pass');
  const slices = memoryEditor(initial), chunkStarted = performance.now();
  const chunked = await settleSlot(slices.edit, initial.id, end, true);
  const chunkedMs = performance.now() - chunkStarted;
  assertFinal(chunked.c, initial, end, capMs, 'five-minute committed slices');
  assert.equal(slices.metrics.commits, capMs / 300000, 'All five-minute slices committed');
  assert.equal(slices.metrics.durableOfflineReceipts, slices.metrics.commits - 1, 'Every unfinished slice persisted its aggregate receipt');
  assert.deepEqual(comparable(chunked.c), comparable(single.c), 'Complete gameplay, budget, journal, clocks and receipt parity; only presentation logs excluded');
  assert.equal(chunked.value.harvest.elapsed, ABSENCE_MS, 'Offline summary retains full absence');
  assert.equal(chunked.value.harvest.ms, capMs, 'Offline summary credits only capped interval');
  let crashResume = null;
  if (spec.strategy === 'custom' && spec.fixture === 'mid') {
    const crashAfter = Math.floor(slices.metrics.commits / 3), interrupted = memoryEditor(initial, {crashAfter});
    const started = performance.now();
    await assert.rejects(settleSlot(interrupted.edit, initial.id, end, true), /SYNTHETIC_CRASH_BETWEEN_COMMITTED_SLICES/);
    const saved = interrupted.current();
    assert(saved.offlineRun, 'Interrupted state retains a valid durable aggregate');
    assert.equal(saved.lastAt, end - capMs + crashAfter * 300000, 'Crash cannot credit beyond last committed slice');
    validate(saved, 'interrupted persisted snapshot'); validate(interrupted.backup(), 'interrupted backup snapshot');
    const resumed = await settleSlot(interrupted.edit, initial.id, end, true);
    assertFinal(resumed.c, initial, end, capMs, 'crash resumed');
    assert.deepEqual(comparable(resumed.c), comparable(single.c), 'Crash resume cannot replay or skip resource grants');
    assert.deepEqual(resumed.value.harvest, chunked.value.harvest, 'Crash resume retains exact aggregate summary');
    crashResume = {status: 'PASS', afterCommittedSlices: crashAfter, totalCommits: interrupted.metrics.commits,
      durationMs: rounded(performance.now() - started), stateHash: HASH(comparable(resumed.c))};
  }
  const state = chunked.c, heapAfter = process.memoryUsage().heapUsed;
  const result = {caseIndex, ...spec, status: 'PASS', fixtureMetadata: metadata, capHours: capMs / 3600000,
    absenceHours: ABSENCE_MS / 3600000, creditedMs: state.worldMs - initial.worldMs,
    comparison: 'Full character deep equality excluding logs only; includes complete optimization, combat receipts, RNG, inventory and resource balances',
    stateHash: HASH(comparable(state)), stateParity: true, replayNoop: true, backwardsClockNoReward: true,
    singlePassMs: rounded(oneMs), chunkedMs: rounded(chunkedMs), sliceMetrics: {...slices.metrics, maxSliceMs: rounded(slices.metrics.maxSliceMs)},
    memory: {heapBeforeBytes: heapBefore, heapAfterBytes: heapAfter, endpointDeltaBytes: heapAfter - heapBefore,
      sampledHeapPeakBytes: Math.max(once.metrics.sampledHeapPeakBytes, slices.metrics.sampledHeapPeakBytes)},
    final: {saveVersion: state.saveVersion, stage: state.stage, level: state.realmLevel, stones: state.stones, qi: state.qi,
      wins: state.wins, clock: state.lastAt, ledger: state.optimization.automation.ledger,
      actionCounts: Object.fromEntries(Object.entries(state.optimization.automation.actions).map(([id, action]) => [id, action.count])),
      journalEntries: state.optimization.journal.entries.length, retainedDays: state.optimization.journal.daily.length,
      journalSerial: state.optimization.journal.serial, claimReceipts: state.expansion.codex.claimed.length,
      saveBytes: Buffer.byteLength(JSON.stringify(state))}, crashResume};
  console.log(JSON.stringify({offlineCase: caseIndex, ...spec, status: result.status, capHours: result.capHours,
    singlePassMs: result.singlePassMs, chunkedMs: result.chunkedMs, stateHash: result.stateHash}));
  return result;
}

// Count public commands needed to claim the same already-earned codex rewards.
// This is an API interaction benchmark, not timing or an invented UI click log.
function interactionBenchmark() {
  const {c: source} = fixtureCharacter({strategy: 'balanced', fixture: 'mid', mode: 'normal'});
  // Both arms start from one explicit saved user preference: only codex claims
  // are selected, master automation disabled. Setup of this preference is a
  // shared precondition, not silently charged to one arm.
  for (const [id, action] of Object.entries(source.optimization.automation.actions)) action.enabled = id === 'AUTO-14';
  source.optimization.automation.enabled = false;
  validate(source, 'interaction benchmark shared preference');
  const manual = structuredClone(source), automated = structuredClone(source);
  let manualCommands = 0;
  for (let guard = 0; guard < 1000; guard++) {
    syncCollections(manual, START);
    const key = Object.keys(manual.expansion.codex.seen).sort().find(k => !manual.expansion.codex.claimed.includes(k));
    if (key) {claimDiscovery(manual, key); manualCommands++; continue;}
    const goal = CODEX_MILESTONES.find(n => n <= codexProgress(manual).seen && !manual.expansion.codex.claimed.includes('milestone:' + n));
    if (goal) {claimCodexMilestone(manual, goal); manualCommands++; continue;}
    break;
  }
  opt.configureAutomation(automated, {enabled: true, offline: true}, START);
  let schedulerCycles = 0;
  for (let time = START; time < START + 1000 * opt.AUTOMATION_INTERVAL; time += opt.AUTOMATION_INTERVAL) {
    const result = opt.runAutomation(automated, time, true, HOOKS); schedulerCycles++;
    if (result.executed === 0) break;
  }
  assert.equal(automated.stones, manual.stones);
  assert.deepEqual(automated.inventory, manual.inventory);
  assert.deepEqual(automated.expansion.codex.claimed, manual.expansion.codex.claimed);
  const setupCommands = 1, reductionPercent = (1 - setupCommands / manualCommands) * 100;
  assert(manualCommands >= 3 && reductionPercent >= 60, 'Public-command reduction reaches 60% for specified collection workload');
  return {status: 'PASS', workload: 'Collect every already-earned codex discovery/milestone reward from one identical synthetic mid-game save',
    commonPrecondition: 'Existing saved preference selects AUTO-14 only and master is off; preference selection cost is shared and excluded',
    manualCommands, automatedUserCommands: setupCommands, schedulerCycles, reductionPercent: rounded(reductionPercent),
    matchingOutcome: {stones: manual.stones, claimed: manual.expansion.codex.claimed.length, inventoryHash: HASH(manual.inventory)},
    limitation: 'Command-count benchmark of repeated reward collection after a saved preference exists; not a universal UI-click or elapsed-time reduction claim'};
}

export async function runOptOfflineSoak({output = 'qa/results/opt-offline-soak.json', limit = CASES.length} = {}) {
  assert(Number.isSafeInteger(limit) && limit > 0 && limit <= CASES.length);
  const started = performance.now(), runtimeSha256 = sourceDigest(), runs = [], errors = [];
  for (const [caseIndex, spec] of CASES.slice(0, limit).entries()) {
    try {runs.push(await runCase(spec, caseIndex));}
    catch (error) {errors.push({caseIndex, ...spec, error: error.stack || error.message}); console.error(errors.at(-1)); break;}
  }
  let interaction = null;
  if (!errors.length) try {interaction = interactionBenchmark();} catch (error) {errors.push({benchmark: 'interactions', error: error.stack || error.message});}
  const runtimeUnchanged = sourceDigest() === runtimeSha256;
  if (!runtimeUnchanged) errors.push({error: 'Production game runtime changed while soak was running'});
  const summary = {status: errors.length ? 'FAIL' : 'PASS', scope: 'SYNTHETIC_ONLY', method: 'Accelerated production offline scheduler with manager+offline enabled and all24 actions selected. Six strategies × fresh/mid fixtures × normal8h/easy12h. One48h absence; five-minute durable slices compared to one capped pass. Two mid/custom crash-resume cases.',
    completeMatrix: limit === CASES.length && runs.length === CASES.length, requestedCases: limit, completedCases: runs.length,
    sourceCommit: process.env.GITHUB_SHA || process.env.TTPT_SOURCE_COMMIT || null, runtimeSha256, runtimeUnchanged,
    runtime: {node: process.version, platform: process.platform, arch: process.arch, gcExposed: typeof globalThis.gc === 'function'},
    capHours: [...new Set(runs.map(row => row.capHours))], strategies: [...new Set(runs.map(row => row.strategy))],
    fixtures: [...new Set(runs.map(row => row.fixture))], automationEnabled: true, automationOffline: true,
    durationMs: rounded(performance.now() - started), validationChecks: runs.reduce((n, row) => n + row.sliceMetrics.validationChecks, 0),
    caveats: ['Mid fixtures have disclosed initial progression/resources; fresh fixtures have no resource grants.',
      'Engine equality uses an in-memory transactional adapter, not IDB performance. Actual strict IDB commits are covered by opt-storage-browser.',
      'Memory is sampled at commit boundaries and process endpoints; it is not an exact peak, isolated retained-heap measurement, mobile browser result or wall-clock soak.',
      'Only display logs are excluded from state equality because settlement produces one aggregate message. Gameplay, budgets, journal, daily totals, RNG and receipt state must match.',
      'Offline efficiency remains the production80% rule; no equality against online rewards is claimed.']};
  await mkdir(output.slice(0, output.lastIndexOf('/')), {recursive: true});
  await writeFile(output, JSON.stringify({summary, runs, interaction, errors}, null, 2));
  console.log(JSON.stringify(summary));
  if (errors.length) process.exitCode = 1;
  return {summary, runs, interaction, errors};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await runOptOfflineSoak({output: process.env.TTPT_OPT_OFFLINE_OUTPUT || 'qa/results/opt-offline-soak.json',
    limit: Number(process.env.TTPT_OPT_OFFLINE_LIMIT) || CASES.length});
