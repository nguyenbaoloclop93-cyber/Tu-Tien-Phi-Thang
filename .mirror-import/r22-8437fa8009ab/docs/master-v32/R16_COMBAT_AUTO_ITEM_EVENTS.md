# R16 — Standalone automatic combat item observations

## Scope and result

**Scoped fix verified; integration and browser gates pending.** This component is based on the pinned parallel source `4dbaa685191e9fa0aad9d9a439d90fb469590cf2`. It corrects a missing observation in the new canonical combat-event prerequisite for R4-19-18. It changes only the `consume` wrapper in `dist/game/combat.js`; the item body, resource rules, cooldowns, RNG, scheduler, reader and event schema are unchanged.

The parallel source is an audit/component base. It must not be merged wholesale into root R15. Root already has the corrected breakthrough selector-6 reader, prepared-grade quote, Qi-reserve guard and its own audio/presentation layers. Those must remain intact when the six reviewed combat producer/reader files are ported later.

## Reproduced defect

AUTO-06 and AUTO-07 are permitted during an active battle. Their scheduler invokes `consume(..., true)` through the existing `executeBudgeted` owner. That call may occur outside `decide`, but the original wrapper opened an item observation scope only when `auto` was false.

With strict-reader-valid synthetic characters and existing budgets, AUTO-06 consumed an HP pill, increased HP from 1,655 to 3,974 and incremented the battle pill counter from zero to one. AUTO-07 consumed an MP pill and increased MP from zero to 812. Neither generated a combat root. The subsequent action root recorded `strike` and the advanced `sourcePills` counter, but the committed history contained no item cue. This was an observation gap; the probe did not show lost persisted gameplay data or incorrect prices/rewards.

## Change

Every in-battle `consume` call now enters `withCombatRoot`. That existing owner already detects an active scope on the same battle object. Consequently:

- A pill used inside an action remains part of that action root.
- A scheduler pill used outside an action gets one standalone item root with the existing next `pills` ordinal.
- Manual in-battle use keeps its previous behavior and journal.
- Outside-battle use creates no combat journal.
- Rejected item use appends no root. A budget or storage rejection discards the draft receipt together with its draft gameplay.

The `auto` argument still reaches `consumeInternal` unchanged, so the existing log and gameplay behavior remains the same. No event is backfilled for earlier unobserved actions, and no new player preference or audio behavior is added.

## Verification

The final new test file was executed before the runtime edit: **4 PASS / 11 FAIL across 15 cases**. The eleven failures corresponded to missing standalone item observations. After the wrapper change, the same file passed **15/15**. The affected combat, managed-skill, summon, resource, storage/offline and battle-record suites passed **144/144**. Lint checked **363 modules and 1,243 imports** successfully.

`tests/fixtures/combat-auto-item-r16-baseline.json` was captured from the actual unchanged pinned source before the edit. Its eleven scenarios retain immutable input/output hashes and serialized lengths. For changed scenarios, tests first assert the complete new item root, then verify every old root unchanged except its serial shifting by one. Only after that check are the optional journal fields removed for comparison of every pre-existing gameplay field. The nested, manual and outside-battle controls compare the complete prior state, including their original journals. The baseline fixture SHA-256 is `87a2eee196b135095595e739cbf7526b9fb917f965d0fb44bb20fd673a5c3061`.

The cases exercise direct scheduler and actual engine execution, online/offline flags, exact debit/RNG/timestamp preservation, pure preview/import reading, repeated timestamps, a rejected budget draft followed by a correct retry, a late strict-memory-writer settlement abort and retry, existing item rejection guards, and legacy Master1 completed records without a `pills` field. The memory writer is explicitly not browser IndexedDB. Root still owns the combined suite and actual browser transaction gates after integration.

## Independent producer review

The preceding read-only review remains preserved in `evidence/r16/R16_COMBAT_PRODUCER_READ_ONLY_REVIEW.json`; it describes the original finding before this correction. It ran 23 existing producer/fixture cases and eleven independent successful probes, and records two compatibility boundaries. Source-bound JSON preserves the counterexample and observations. Raw execution logs stay local, outside Git.

The producer keeps admission, costs and RNG in the canonical owners. Miss, shield absorption, resisted status, lethal DoT, full summon capacity, rejected budget drafts, interrupted offline settlement and actual pre-producer reader resumption were compared against the exact earlier engine. No additional gameplay regression was reproduced in that bounded audit.

The event vocabulary has limits that an audio consumer must preserve. `strike` means an admitted attempt, including misses; `critical` does not prove HP loss after shield absorption. The journal has no death, target or per-hit damage record. Heal/status flags are bounded hints rather than a complete effect ledger. Empty roots must not cause sound. Existing cast annotations identify actual managed catalog casts and do not manufacture IDs for legacy abilities.

An old engine can read the optional metadata but omits it when constructing a completed fight. Explicit backup recovery can regenerate the same later tuple IDs. Therefore audio must baseline on load/import/recovery/character/route/offline changes, consume only committed state, discard gaps/backlogs, and avoid claiming globally unique IDs across snapshot restoration. The required independent toggle, gesture gate, mute and four-voice cap remain consumer work; this producer correction does not certify full R4-19-18 acceptance or a release.
