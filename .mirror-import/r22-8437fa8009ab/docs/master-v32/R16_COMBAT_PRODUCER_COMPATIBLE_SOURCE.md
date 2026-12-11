# R16 — Compatible canonical combat producer source

## Source and result

**Scoped integration verified in Node; combined release and browser gates pending.** This component starts from root R15 `79fd8d2fac41928ad40dfb16e0d96020e7af1234`. It imports the six reviewed combat producer/reader files, their nine test/fixture/helper files, the narrow historical campaign fixture adapter, and the corrected standalone AUTO item scope. It adds a separate QA-only AUTO item browser helper and two fixture checks. No whole parallel branch was merged.

The reviewed producer originated at `592ee43b12e93aef06969cd27591124fa551982d`, with legacy completed-item compatibility from `3012bfae4b34efc86e91f856d66f5945ceef1fc9`. The pinned audit source is `4dbaa685191e9fa0aad9d9a439d90fb469590cf2`; the standalone AUTO correction is `eaeff34bb010114d68185d025280874ea45545e2`. The exact safe-port plan and original audit remain preserved in the structured evidence.

Before applying the patches, every existing target runtime and test preimage was byte-identical to the pre-producer source `987f3f94379b3698202b8e486e78eff36e29a20f`, or absent on both sides. The source-only patch SHA-256 was `b0b8cd8df6e0f57bb61e523e67f25498bbc03db5d6ed0c76e95fcf22207330b6`; the nine-file test patch was `ae9f529ff707b3ec39f51adb45afed45eb105c3cb2f255d948c788818dd91a67`.

## Runtime payload and preserved owners

| Runtime file | Change |
| --- | --- |
| `dist/game/combat-events.js` | Bounded optional journal, transient root scope and strict validation |
| `dist/game/combat.js` | Observe actual action/pulse/phase/item/spawn owners; include standalone AUTO-06/07 item use |
| `dist/game/site-master/combat-stats.js` | Annotate actual managed healing |
| `dist/game/site-master/skill-combat.js` | Annotate actual committed managed casts |
| `dist/game/storage.js` | Fence future active/completed journal versions before fallback/import compatibility handling |
| `dist/game/validate-adventure.js` | Validate optional journals on active and completed battle records |

All ten protected root files remain byte-identical to `79fd8d2`: the corrected breakthrough receipt owner, prepared-grade cultivation view, optimization automation owner containing the Qi-reserve guard, UI audio, skill effects, breakthrough effects, app, service worker, entry HTML and release metadata. No parallel engine, receipt module, audio, story, catalog, asset or app file was substituted. Save V8, DB3 and OPT6 remain unchanged.

The producer’s transient scope has no serialized pending flag and no presentation acknowledgement. The existing transaction commits optional observations with gameplay. Standalone automatic pills now get an item root; an automatic pill already inside an action stays in that action’s root. The canonical item body and its `auto` flag semantics remain unchanged.

## Executed verification

| Batch | Actual result |
| --- | --- |
| Combat, skill, summon, save/offline, budget, workflow and campaign regressions | **216/216 PASS** |
| Breakthrough receipt/correction suites | **29/29 PASS** |
| Root AUTO-02 Qi-reserve suite | **14/14 PASS** |
| Skill/glow observers and root UI audio | **33/33 PASS** |
| New AUTO item browser fixture preflight | **2/2 PASS** |
| Lint | **368 modules / 1,256 relative imports PASS** |

There were **294 passing cases across these batches**, with no failures or skipped cases. The core preservation batch contains the 29 receipt cases and 14 Qi-reserve cases together. No new full-state golden failure occurred during this port, and no immutable expected hash was changed. Root owns the subsequent full combined suite after the other R16 components are integrated.

The imported historical campaign adapter is limited to a test that models a receipt-less completed fight. It first verifies the current journal’s parent receipt, then removes both fields to represent an older writer. It checks the remaining state exactly and retains the strict rejection of a current journal whose parent receipt is removed or replaced. This is the approved `645d23ffa905879d6b03b2419f68628a3b55e6e4` fixture correction, not a production data transformation.

Original pre-fix evidence remains intact: standalone AUTO item tests returned 4 PASS / 11 FAIL on the pinned source, then 15/15 after the wrapper correction. The eleven captured golden scenarios retain all old gameplay fields and check every retained old event root before metadata projection. Structured source/test/log hashes are recorded in `evidence/r16/R16_COMBAT_PRODUCER_COMPATIBLE_QA.json`. Raw logs remain outside Git.

## Browser helper handoff

The component includes the original `qa/r15-combat-events-browser.js` with **four groups**, copied without alteration. Its existing `runR15CombatEventsBrowserGroups` interface checks canonical action/cast owners, partitioned real storage, late transaction abort/dedup, completed and legacy records, and import/future-version boundaries.

The new `qa/r16-combat-auto-item-browser.js` contributes **two groups**:

1. AUTO-06 and AUTO-07 versus actual canonical `consume(..., true)` controls, using warm real writers before the baseline. It covers direct online scheduling, the direct offline flag, and actual `settleSlot(..., forceOffline=true)`. It compares the complete current character except declared fixture identity and scheduler bookkeeping, and separately asserts item debit, action count, budget item count and unchanged spending. Repeated current state, pure preview/import and a second browser-document read are checked.
2. An actual budget rejection after the draft item root exists, followed by a late IndexedDB receipt-store failure after canonical execution. It checks the whole envelope and missing storage receipt on abort, one successful retry, and an operation-ID duplicate whose callback must not run.

The release owner should serve both helpers only through the isolated QA routes and bind their hashes in the final harness metadata. No production asset list or root harness was edited. Example composition, after the host maps the two QA routes:

```js
const producerQA = await import('/_qa/r15-combat-events-runner.js');
await producerQA.runR15CombatEventsBrowserGroups(common);
const autoItemQA = await import('/_qa/r16-combat-auto-item-runner.js');
await autoItemQA.runR16CombatAutoItemBrowserGroups({
  ...common,
  normalizeCombatFixtureOwner: producerQA.normalizeR15CombatFixtureOwner
});
```

`common` supplies `cfg`, `check`, `assert`, `equal`, `wait`, `s`, `e`, `statsModule`, `settlement`, `rpc`, `rawPut` and `openDB`, as in the existing receipt helper. The new helper uses the relevant subset. Both helpers import the runtime from `cfg.base`, not from another checkout. The R16 helper reuses the original root-ID validation/identity normalizer through the explicit callback; it additionally excludes only `optimization.automation` and `optimization.journal` for canonical manual parity. Every other expansion/gameplay field stays compared, and separate assertions check the excluded scheduler’s actual debit/count results.

The two new Node checks validate eight owner/offline fixture combinations, strict readers, canonical full-state parity, normalizer purity and rejection of malformed IDs. They are **fixture preflight**, not a claim that either browser group has run. All six source-bound browser groups remain pending for the combined candidate.

## Consumer and release boundary

This component supplies the reviewed producer dependency for R4-19-18. It does not add a combat audio consumer or certify the four-voice/mute/gesture acceptance. `strike` is an admitted attempt, `critical` may be absorbed, and the schema is not a per-hit damage/death ledger. Consumer playback must use committed state and baseline/reset on load, import, recovery, character/route/offline changes; bounded-history gaps must not be replayed as a backlog. Explicit snapshot recovery can rewind source ordinals, so IDs are not globally unique across restored histories.

Root must prepare the normal cache/manifest and build with the new module, run the combined suite and source-bound browser groups, and verify release gates before publication. This component performs no release preparation, push, Site update or player-data reset/restore.
