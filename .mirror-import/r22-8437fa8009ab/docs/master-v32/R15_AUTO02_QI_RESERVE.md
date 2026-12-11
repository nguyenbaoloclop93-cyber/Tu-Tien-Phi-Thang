# R15 · AUTO-02 preserves the player's Qi reserve

**Task:** `SITE-AUTO02-QI-RESERVE`
**Base:** `6b29c76c45fd0a9fb4760f4abde6d8e579cdaeb2`
**Status:** implemented and verified by the focused and affected Node tests; integration, browser verification and release are pending.

## Verified defect and governing contract

`R4-01-06` requires the automatic breakthrough quote to respect the existing reserve. The actual owner is `breakPlan.qiReserve`, exposed by `breakPlanForm` and already enforced by legacy `autoPermitted`. Both it and `qi-ledger.remainingQi` use stored **milli-Qi**. No scale conversion or new balance rule belongs in this fix.

On the exact base, a reader-valid level 1 character at stage 13 has a canonical gate requirement of `85732405` milli-Qi. With `qi = 85732905` and `qiReserve = 600`, the remaining balance after a successful gate would be `500`. Legacy `autoPermitted` correctly refuses. In contrast, AUTO-02's preview reports ready and its real scheduler increases the level to 2, deducts 3 stones and leaves only 500 milli-Qi. The resulting save remains readable. This is an ignored reserve, not proof of a corrupt or lost persisted save.

The exact contract is retained in `docs/master-v32/evidence/R4_SEMANTIC_01_10_R3.json`, record `R4-01-06`; its sample `1500 - 1000 < 600` is the same inequality, applied here to a real catalog gate.

## Runtime change

The AUTO-02 candidate now calls the existing `remainingQi(c, info.need)` and refuses when that value is below the stored reserve. The guard runs before its command is created, before `executeBudgeted` creates a spending draft, and before the canonical breakthrough handler rolls or debits anything. Read-only preview and the online/offline scheduler share this candidate, so they return the same refusal reason, `Giữ tu vi dự phòng`.

An exact remaining balance equal to the reserve is allowed. Missing and explicit zero reserves retain their previous behavior. The comparison uses BigInt throughout, including a reader-valid reserve equal to `Number.MAX_SAFE_INTEGER`.

Material-only novice breakthroughs retain the existing exemption in `autoPermitted`: they do not spend Qi or stones and must not be blocked by this Qi reserve. The tests use actual ungraded novice materials. Required gate pills, the selected minimum grade, the AUTO-02 minimum chance, shared budget controls, the offline opt-in and manual breakthrough behavior remain with their original owners. The entire legacy `autoPermitted` predicate is deliberately not substituted for AUTO-02's separate controls.

## Verification

The final 14-case regression file was run unchanged against the original runtime: **7 passed and 7 failed**, all seven failures showing the missing reserve guard. With the five-line runtime change: **14/14 passed**. The affected set, including the unchanged Beta cultivation oracle, canonical Site AUTO actions, material integrity, workflow, breakthrough rules and offline settlement tests, passed **144/144**.

The tests cover pure preview, complete saved-state equality to an idle scheduler control after denial, online/offline refusal, exact and large-number boundaries, both novice entry routes, a major gate with a selected pill and real RNG, unchanged manual behavior, independent chance/grade controls, offline opt-out, pure raw/envelope import, resume after surplus arrives, same-instant replay, and an actual six-minute `settleSlot` interrupted between five-minute slices. The settlement test uses a strict memory writer calling the real reader before and after each transaction; it is not presented as IndexedDB or browser evidence.

The idle comparison normalizes only AUTO-02's enabled flag and status text. All other saved fields, including RNG, currency, inventory, quality lots, logs, progression, optimization ledger and unknown extension data, remain compared. No historical golden was changed. An earlier test draft incorrectly assigned a quality grade to the legacy novice herb; that invalid fixture was corrected before the authoritative baseline and is excluded from runtime defect counts.

Exact source hashes, named cases and local raw-log hashes are recorded in `evidence/R15_AUTO02_QI_RESERVE_QA.json`. Raw TAP stays outside Git. Syntax checks and `git diff --check` passed.

## Compatibility and acceptance boundary

This component changes only `dist/game/optimization/automation.js`, plus its test and documentation. Save V8, DB3, OPT6, IDs, game formulas, item debits, RNG and the boolean breakthrough API are unchanged. Import and rendering do not grant anything or create a player field. A code rollback changes only which AUTO-02 attempts may run; it needs no data migration.

The **R4-01-06 AUTO Qi-reserve clause** is implemented and Node-verified on this source. This does not certify every UI clause of R4-01-06, the R4-01-07 prepare/attempt/stabilize receipt contract, the R4-19-16 presentation receipt, production IndexedDB execution or a release. No Site, main, Beta or STABLE target was changed.
