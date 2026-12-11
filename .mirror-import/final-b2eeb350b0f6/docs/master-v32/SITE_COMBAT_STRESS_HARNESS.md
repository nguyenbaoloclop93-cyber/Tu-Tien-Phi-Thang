# R4-05-20 — reproducible synthetic combat measurement

## Status and source

**QA helper prepared; Node fixture preflight verified; actual browser measurement pending.** This component changes no runtime, save schema, gameplay formula, release metadata, or existing browser harness.

BASE_SHA: `8d8a4bb6a5f874facdd50518735f49f93656770a`.

Owners are the five new files under `qa/combat-stress/`, `tests/site-combat-stress-fixture.test.js`, and this document/evidence. The integrated release can serve its frozen `dist/` with the helper using `--source`; its actual Git SHA, every runtime file hash, helper hashes, and start/end timestamps are recorded. Measurements must not be attributed to this base if another source was served.

The exact audited R4-05-20 contract is in `docs/master-v32/evidence/R4_SEMANTIC_01_10_R3.json`, record `R4-05-20`:

- Formula: “benchmark 1/10/20 hostile, 30/60s cùng seed, report CPU/frame/memory; không coi Node=FPS”.
- Acceptance: “20 alive+spawn+AoE, no cap violation/double settlement”.
- Guard: read, preview and render must not change gameplay state or grant rewards.
- Synthetic fixture only; `combatBench` is a QA artifact, not a player save field.
- Dependency: R4-20-19. Its V050 boot and retained-heap comparison is **NOT_VERIFIED** without a matched exact-source baseline. This helper does not manufacture that baseline.

## What the fixture exercises

All three cardinalities use seed `r4-hostile-stress-v1` and synthetic time `1796967600000`. `createCharacter`, `performSkill`, `startBattle`, `advance`, the real save reader, and real combat renderers are used. No hooks replace combat damage, RNG, targeting, admission, or settlement logic.

The provisioned character has stage37, an existing earned20-hostile unlock, learned/equipped `master.skill.character.002`, and a reader-supported +1,000,000 HP ledger entry. Native enemies also receive1,000,000 HP to keep the requested group alive while normal actions run. These are disclosed fixture edits, not naturally earned progression. ATK, defense, speed, skill costs, action cap, timeout and RNG behavior remain unchanged. The fixed altar/cloudwarden seed starts all1/10/20 native actors active, with no hostile summons in these baseline timing cases.

The actual runtime retains its300-action limit. Node preflight found:

| Requested native hostiles | First natural end | Engine battle elapsed | Tick delivering the end | Actions |
| --- | --- | ---: | ---: | ---: |
| 1 | Still active at60s | 60,000ms observed | Not ended | Below300 |
| 10 | Retreat | 13,278ms | 14,000ms | 300 |
| 20 | Retreat | 7,625ms | 8,000ms | 300 |

The30/60-second workload therefore starts a **new independent copy of the same fixture** after a natural end. It records the ending before resetting; receipts in separate copies are not persisted or combined. It never resets the action counter of an active battle. Reports distinguish single-battle duration, cycles, resets, reset time, state after the engine, and state actually rendered. A continuous60-second20-hostile battle is not claimed.

The separate cap/AoE/spawn guard uses actual `master.enemy.forest.bloom` in the existing forest road. Before timing, the valid fixture schedules the hero's first action at1,200ms. At900ms,20 living native hostiles block the enemy summon with no summon MP/cooldown charge. QA then gives one non-focus native1HP. The scheduled area skill kills that unit and damages another; the next enemy summon fills the freed slot. Forty-three reader-validated checkpoints through2,200ms keep the total at or below20. This staged setup demonstrates admission and AoE together; it does not claim a naturally occurring encounter sequence.

The reward guard starts a canonical20-wolf encounter and settles through `settleSlot` using an in-memory strict writer with collection/grade/OPT transforms. The victory has20 unique reward shares and a single receipt. Same-time settlement, reader reload followed by settlement, and a valid already-paid battle receipt replay preserve the entire current state. It is not IndexedDB or cross-tab evidence; the existing browser suites cover those separately.

## Browser measurement method

The dashboard runs six cases sequentially:1,10,20 native hostiles, each30s and60s, after a one-second warmup with the actual CSS and decoded visible images. Engine and full render cadence is1,000ms. The app's ordinary active-battle timer also runs at1,000ms, but this helper does **not** boot the whole application or execute its incremental DOM patch, writer lease,100ms feed player, session gate or DB transaction layer.

Each measured step uses the actual sidebar, topbar, combat content, mobile navigation and master-art lifecycle, then performs a complete QA `innerHTML` replacement. It checks that rendering did not mutate the synthetic character. Forced layout, save validation and resets are measured separately or explicitly identified as QA overhead. No benchmark pass threshold is invented.

Reports include:

- Actual visible `requestAnimationFrame` interval distribution, raw intervals, P50/P95/P99/max, and callback rate. This is **not GPU-presented FPS**.
- Synchronous engine, validation, reset, markup-generation, DOM insertion and forced-layout wall durations. These are **not process CPU utilization**.
- `processCPU: NOT_AVAILABLE`, because the page has no browser-process CPU counter.
- `performance.memory` start/end/samples when supported, with shared/quantized/nonstandard scope disclosed. These samples are **not retained heap, process RSS, or a20% memory improvement**.
- Supported long-task/long-animation-frame observer entries, viewport size, DPR, user agent, hardware-concurrency/device-memory hints, timestamps, seed and source hashes.
- Active native/hostile counts, unique instance IDs, cap checks, cycle endings, reset count and cost, and document overflow observations.

An iframe of375×812 or1366×900 CSS pixels is labeled as a CSS viewport. It is not labeled a real mobile device. A hidden page or off-screen iframe invalidates the run. Cancellation preserves a partial report with a non-success status. No player save is read, created or modified; the helper does not call IndexedDB, account session setup, Service Worker registration, or game preferences writes.

## Running the bounded measurement

Coordinate with the release browser owner first. Do not run this timing task concurrently with another browser QA run or reuse its server outage flags/cache namespace. The preview service may permit only one active preview.

Start the dedicated server from this component, passing the exact frozen release checkout:

```sh
node qa/combat-stress/server.mjs \
  --source /workspace/scratch/1f6a0ee39d00/site-compatible-r12 \
  --reports /workspace/scratch/1f6a0ee39d00/scope-audit/combat-stress/actual \
  --host 0.0.0.0 --port 4187
```

The example source path is a target supplied by the coordinator, not an assertion that it already exists. Use the approved preview workflow and port for the environment. The page is `/qa/combat-stress/`. Choose the viewport and press **Chạy6 trường hợp**. The six wall-time windows total270 seconds, plus warmups and guard work. Keep the page visible.

The server exposes fixed QA/public runtime files and source binding. A dedicated local `POST /__combat_stress/report` writes only a bounded structured synthetic report to the separate scratch output directory; it has no player-save or external-upload operation. Filenames are generated by the server, not supplied by the page. If source bytes, helper bytes or Git revision change, the report is marked invalid. The JSON can also be downloaded from the page.

## Verified preflight and remaining acceptance

`node --test tests/site-combat-stress-fixture.test.js`: **10/10 PASS** on the declared base with these new QA files. Tests validate all3 counts, exact30/60 seeded prefixes, natural300-action termination, actual cap/AoE/spawn behavior, reward-once state equality, pure route rendering, and isolated source-bound report storage. Syntax checks apply to all new JavaScript modules. Raw console output remains local; the committed structured summary records its hash.

The first ad-hoc draft used a synthetic name longer than the existing reader allows and was rejected. Only the QA label was shortened; no reader or runtime rule changed. No runtime defect was reproduced by this bounded preparation.

### Unit-server isolation follow-up

Review found that the first server I/O unit test passed its development checkout directly to the strict benchmark server. An ordinary uncommitted `dist/` edit therefore caused that unit test to fail before its intended I/O assertions. A separate temporary reproduction confirmed the refusal after only a trailing newline was added to `dist/release.json`.

The unit test now copies the current runtime bytes into a temporary local Git repository and commits that snapshot without network access. It compares every served file's hash, size and path with the development source, then runs the same HTTP/report assertions against the frozen snapshot. It finally edits the snapshot and verifies that the real server still rejects dirty runtime **before** serving or creating its report directory. All temporary files are removed in `finally`; no development runtime file is edited by the unit test.

The original server module and its mandatory clean-source guard remain byte-identical. There is no `allowDirty` option. The exact ten focused tests passed in a separate, deliberately dirty development-copy fixture, including this negative guard. This is a unit-test isolation correction, not a relaxation of measured-benchmark evidence requirements. `SITE_COMBAT_STRESS_PREFLIGHT.json` retains the initial result and records this later bounded reproduction and verification separately. Raw logs remain local.

Actual browser timing, heap API availability, source-bound screenshots and final interpretation remain **PENDING**. Process CPU is unavailable to this page. R4-20-19 comparative performance remains **NOT_VERIFIED**. This preparation alone does not certify the full R4-05-20 acceptance or any production release.
