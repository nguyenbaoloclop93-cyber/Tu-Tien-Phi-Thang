# V0.5.0 — QA findings and implementation decisions

All player data used in QA is synthetic. Local checks, exact-commit CI, Preview and Beta are separate stages. This document does not grant release approval.

## Current implementation

The candidate is `0.5.0-alpha.1`, **Khai Tông Lập Phái**, on `feature/ttpt-v050-khai-tong`. The complete scope is in [TTPT-V050-R1](SPEC_TTPT_V050_R1.md). The branch started at `d9f616bf8f4e0e194be50a07e3d31320a0481d41` and incorporates the relevant safety, catalog and QA changes through upstream `f5ab31f3d4daf5a0b128e315d124af488b5e701e`.

The independently reviewed v0.5.0 page/controller loaders remain the UI architecture. The alternative upstream shell/helper split was not combined with it. Upstream behavior fixes were ported explicitly: automation priority messages, unavailable targets, item name matching, resource bounds and atomic budget checks. Historical upstream QA documents are retained as evidence for their original commit; their PASS states do not certify this candidate.

## Local verification before the CI candidate

| Area | Observed result | Scope and limit |
|---|---|---|
| Complete Node suite | **674/674 PASS**, zero failures or skips | After catalog count, formatter parity and inherited verifier tests; source not yet frozen |
| Existing integrated Chromium suite | **95 checks PASS** | Legacy, V3, Qi, UX002, Gate H and EXP002; before the final count/formatter changes |
| Sect browser suite | **47 checks + 4 offline/lazy checks PASS** | Real controls and IndexedDB in isolated Chromium contexts |
| Sect layout | 320, 390, 768 and 1366 px checked | Viewport emulation; no physical Android/iOS acceptance claim |
| OPT browser suites | UI 133, storage 35, handoff 6, recovery 8 PASS | Storage includes 20,000 strict commits, 16 callers and 200 replay attempts |
| Codex interaction | 9 checks PASS | 31 claims; 90 manual clicks versus 7 automated clicks, equal result |
| Lazy navigation | 7 checks PASS | Retry, raced navigation and singleton behavior |
| PWA lifecycle | 9 checks PASS | Waiting update, cache generation and recovery after failed installation |
| Legacy encounter compatibility | 8 new unit cases and 12 browser checks PASS | Existing offers/claims survive migration, import and failed transactions |
| Same-origin recovery | **41 assertions PASS** | Game cache → reader → compatible forward gameplay; zero attempted recovery writes |
| Time formatting | 7 timezone tests, 490 comparisons PASS | Calls real `timeStr` and rendered log output, including invalid input behavior |

The final CI workflow reruns the required suites on one immutable source commit. These local counts must not be copied into an exact-commit PASS record without matching evidence.

## Defects corrected

### SECT-P2-001 — task accepted near a minute boundary

A cultivation task could count up to 59 seconds accumulated before acceptance and become claimable at 241 seconds. The task now records exact cumulative cultivation milliseconds at acceptance. Regressions reject 241,000 and 299,999 ms and accept 300,000 ms. Task rewards still pass the same revision, receipt and inventory checks.

### SECT-P2-003 — read-only sect controls

Writer fencing already rejected writes from a reader tab. The new screen now also disables all 13 groups of mutation controls in read-only mode, while navigation and explicit writer takeover remain available. The browser suite verifies no unauthorized state changes.

### FOUNDATION-D-002 — legacy encounter identity

Checkpoint d9 generated daily offers from seed, UUID and day. The newer deterministic algorithm uses seed and day so importing a character under a new ID keeps the result. The reader now recognizes an exact old-format offer set and preserves its original UUID binding for that day only. It does not reroll an offer, reset a claim or change resources. The raw original is archived atomically on the first change; subsequent edits do not create duplicate migration archives. Future extension guards remain ahead of fallback recovery.

### FOUNDATION-C-004 — confirmation context

Quick calming setup and sect actions bind confirmation to the selected character and the reviewed state. Confirmation rechecks the snapshot inside the transaction. Closing, Escape, replacing a dialog or switching a slot invalidates the pending confirmation. The quick setup retains options, weights, resource budgets and offline preferences; it enables only the selected calming policy.

### FOUNDATION-C-005 — service worker generations

A replacement worker waits for old clients to close. It no longer forces takeover. Installation failure removes only the newly created cache, and every runtime asset is covered by a content-derived cache generation. HTML and the access check stay network-only. Generated preload lists traverse static imports only, so optional screens remain lazy.

### QA-C-006 — fixture and lazy-render readiness

The V3 fixture now creates a synthetic character through the real UI, waits for the application writer and updates it through `editSlot`. Each trial step waits for its persisted result. Pure UI checks await the page preparation contract before calling a renderer whose dependencies are lazy. Assertions on resources, persistence and user actions were retained. A successful local run of an earlier harness is not used to dismiss a known CI race.

### QA-G-007 — performance report provenance

The core and browser performance producers now record the explicit source commit, complete runtime hash before/after, harness hash and measured-workload configuration hash. The gate requires these to match the current source and the fixed V0.4.4 baseline. Click evidence uses its original, separately checked hash scope. This prevents a standalone gate from attaching a new SHA to stale report files. The measurement loops, sample counts, order, oracle and thresholds are unchanged.

## Natural economy observations

Before the latest upstream safety merge, 20 NPC/solo scenarios covered five difficulties and four paths (solo plus three NPC sects), giving 15 NPC/solo comparisons over 365 simulated days. All saves remained valid, final progression matched the paired solo route, and the observed stone difference was approximately +2.6% to +3.8% for the NPC route.

The original founder driver did not reach founding because it gathered in the wrong region; its original report was preserved. A corrected driver used public travel and regional gathering, with no resource or progression grants. It founded on day 9 after 34 gathering operations and 8 visits, then reached three level-5 buildings, nine disciples and the Lão tổ rank by day 365. These are outcomes of a specified script, not a claim about every player's pace. The final CI reruns the corrected 21-case sect matrix and all inherited economy workloads.

The inherited OPT matrix remains 60 cases, 1,095 simulated days, daily active sessions and eight checkpoints. The independent verifier requires all 60 case files and all 24 offline cases to share the exact candidate SHA and runtime hash. The offline workload exercises both 8-hour and 12-hour caps; it is an accelerated synthetic test rather than a continuous real-device soak.

## Gate F — measurements and unresolved limit

The last unchanged seven-sample browser comparison before catalog count and cached Intl produced:

| Metric | V0.4.4 baseline | Candidate | Reduction | Required |
|---|---:|---:|---:|---:|
| Cold boot | 1,632.6 ms | 1,447.6 ms | 11.33% | 30% |
| Retained JS heap | 4,236,828 B | 4,123,916 B | 2.67% | 20% |
| Idle save writes | 9 | 2 | 77.78% | 50% |
| Offline settlement | 2.144061 ms | 0.561751 ms | 73.80% | 40% |
| Heavy log render | 21.973569 ms | 2.714848 ms | 87.65% | 40% |
| Ten real calming sessions | 11 clicks | 3 clicks | 72.73% | 60% |

The click workload includes navigation and setup. Including an optional real stop produces 4 automated clicks, still a 63.64% reduction. Both paths perform exactly ten 30-second sessions with equal resources and RNG results. This does not replace the pending final CI measurement.

Two narrow, reviewed improvements were subsequently accepted:

- `codexKeyCount()` computes the required count without retaining 1,375 display keys during validation. It preserves key validity, claim bounds, research checks and input immutability. The existing array is still created when a caller actually needs it.
- Cached Vietnamese date/time formatters avoid repeatedly constructing the same formatting machinery. Seven timezone processes compare real rendered output with the previous Date API, including DST, date boundaries, invalid dates and TypeError behavior. There is no reward/time calculation change.

A separate esbuild prototype, outside the candidate, reduced three-sample cold boot substantially. With cached Intl it measured 1,821.2 → 1,274.2 ms and heap 4,236,364 → 4,058,180 B. The boot result was only about 0.64 ms inside the 30% threshold, and heap improved only 4.21%. This is diagnostic evidence, not acceptance. The prototype was not added to the release build.

Independent heap review found one retained character, no repeated state or IndexedDB callback leak near the missing 0.6–0.7 MB, and approximately 59,888 B held by the avoidable key array. Large script size figures were mostly native source backing and cannot be counted as recoverable JavaScript heap. Lazy catalog variants that changed property, freeze or clone behavior were rejected. No workload, threshold or validation was weakened.

**Gate F remains NEEDS_REWORK until the unchanged benchmark on the candidate proves every target.** Passing UI, DOM, writes or simulation checks does not waive boot or heap requirements.

## First exact-source CI attempt

[Run 48460961515](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48460961515) tested source `51e18433ce1133161c857c9fceeb9bfa6931fe79`. Node 674/674, reproducible build and all 305 source-archive blob checks passed. The measured performance gate retained all six targets and valid provenance; cold boot and heap failed. Historical evidence is in [the first CI receipt](qa/v050-51e18433/README.md).

G8 exposed an async predicate wait defect in the harness after reload. The stored advancement, trial certificate and Dao-heart state were intact; the next read ran before the new page had bound its account. A real Playwright 1.56.1 reproduction confirmed that `waitForFunction` can stop polling when an async predicate returns a Promise that resolves to false. The corrected helper awaits `page.evaluate`, polls until the actual result is true and preserves runtime errors and timeouts. Twenty affected waits were converted without changing their predicates, assertions, action order or timeout values. Focused local runs with the actual Playwright 1.56.1 package passed: G8 95, OPT 186, sect 51, recovery 41, and click-efficiency 23 checks. An independent helper proof passed 8 checks; these are QA harness checks, separate from gameplay counts. The final helper cleanup and combined runner will be validated by the next exact-source CI. No game logic is changed by this correction.

## Current exact-source CI and supplemental coverage

The current candidate is `4ccf96d5e8a4ab217036884f056464a06aff50f4`, [run 48462834195](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48462834195). Runtime bytes are unchanged from 51e18433; the candidate corrects the QA waits and preserves evidence.

Node 674/674 and reproducible build passed. All 311 archived source files match their remote Git blobs. All six browser jobs passed: 392 gameplay checks plus eight separate harness proof checks. The final helper hash is `ed6ac018cd8a2b05b5418ec2ea8f18ec319a4b716f7a2092d3e0eb1046f23110`; the cleanup and combined OPT runner were actually exercised by this run.

The full run is complete: 16/17 jobs succeeded; only inherited-performance failed. All 60 OPT cases completed 1,095 days with 66,180 validation checks and 480 replay checks. The artifact verifier and independent downloaded-file review agree on all 67 files and all 60 standalone case identities. Three cases reached the final realm; 57 stopped at the configured 50% minimum breakthrough chance, with no remaining core blockers at the final checkpoint. This is safety/stability evidence under a specified policy, not universal progression completion. [Economy evidence](qa/v050-4ccf96d5/economy-review.json).

The current performance result remains NEEDS_REWORK: cold boot 1,893.6 → 2,090.6 ms (10.40% slower in this run), heap 4,150,196 → 3,963,548 B (4.50% reduction). The four other targets and provenance passed. No better result from another run substitutes for these measurements. [Current performance evidence](qa/v050-4ccf96d5/performance-gate.json).

The offline combined matrix enables all 24 policies but executes only 23 action IDs because AUTO-03 and normal Dao-time settlement reach the foundation target before AUTO-04 is needed. A separate local proof on identical runtime bytes now exercises AUTO-04 through the actual offline scheduler and IndexedDB. Five cases, 77 assertions pass: one pass, 17-second persisted slices and production five-minute settlement reach the same complete character state except presentation logs; opt-out and insufficient realm block rewards. Replay and backward time preserve reward/progression state. This is a prepared 15-minute synthetic fixture, not a natural/full-cap/priority stress test or a CI claim. [Supplemental proof](qa/v050-4ccf96d5/auto04-local/review.md).

## Recovery and release

[The recovery plan](V050_RECOVERY_PLAN.md) describes a separate read/export-only artifact with its own content identity. It preserves raw current, backup, archive and receipt data and requires closing other game/PWA tabs. It does not claim to restore gameplay. A compatible forward fix is the path back to play.

The existing v0.4.4 deployment opens database schema 2 and is not a writable rollback target for schema 3. Neither an old source SHA nor an uncreated deployment is recorded as a valid rollback.

No v0.5.0 Preview or Beta has been deployed. Beta continues to serve the previously verified v0.4.4 source. Deployment can proceed only after the required gates pass and the candidate/rollback artifacts have real deployment identities and verification.
