# R4 mission calendar and cultivation time

Task: SITE-R4-MISSION-CLOCK-01. Base: `050db89d6a1aa706c4e8124d13b5f7376e2ef5b0`.

## Verified defects and scope

The R4-12-16 contract requires UTC+7 daily boundaries and Monday weekly boundaries. The previous mission owner used UTC. Opening the daily codex view also called both `codexSummary` and `ensureMissions` on the real character using wall time, so navigation could discover entries or reset mission claims without a writer transaction. Finally, `advanceInternal` credited its entire elapsed duration as cultivation at the final timestamp whenever the final training switch was true. This assigned pre-midnight seconds to the next day and credited mining or active crafting despite zero cultivation gain.

Eight focused cases failed on the unchanged base. The implemented suite has 24 passing cases. The full suite passes 823/823, with no skipped tests. Lint passes 270 modules / 1,163 relative imports. Build passes 1,257 local references / 612 packaged files. Existing Site7 golden assertions and the immutable Beta cultivation oracle are unchanged.

## Calendar and one-time adoption

`dayKey` uses fixed UTC+7; `weekKey` uses the ISO Monday week in the same offset. No browser timezone or daylight-saving setting participates.

Save8 and DB3 stay unchanged. The optional `missions.clock` object contains `policy: "utc+7"`, a monotonic mission `at`, the processed cultivation cursor `cultivatedAt`, and `dailyCarryMs` / `weeklyCarryMs` in the range 0–999. It is part of the existing missions namespace and does not add a new namespace version.

Old saves with no marker remain readable and exportable without mutation. At the first authorized mutation, the bucket which was current in UTC at the original saved `lastAt` is relabelled to the UTC+7 period containing that anchor. Its progress, claims, chest receipts and activity remain intact. Expired periods reset normally. Future legacy periods are held until their clock arrives and cannot be credited or claimed early. Permanent main/extra receipts and unrelated mission extensions are retained.

The next UTC+7 boundary performs the normal reset. This does not prolong a legacy week for an extra week. In particular, adopting at 18:00 UTC must not reopen the same daily or weekly reward merely because the local date/week has a different label. Adoption before 17:00 UTC still observes the next 17:00 UTC daily boundary under the new contract.

The engine adopts before assigning the target `lastAt`. `settleSlot` also adopts in its existing draft transaction before capped replay shifts `lastAt`; otherwise a long offline interval can lose the correct migration anchor. Neither read, preview, import-copy inspection nor UI rendering adopts into the original raw data. Existing transactional backup behavior is retained; this batch does not add or rewrite an archive store.

An unknown string calendar policy raises `NewerSave` before generic validation. Import compatibility checks give that refusal precedence, and `selectCopy` therefore cannot silently recover a future primary policy from an older backup. Malformed supported-policy cursor/carry/period fields fail validation. Unknown fields elsewhere in the save remain intact.

## Actual cultivation intervals

The canonical `cultivate` wrapper reports the interval it actually processed. The old end-of-advance `worldMs` counter is removed. Mining and active crafting never enter that wrapper; passive crafting retains its existing concurrent cultivation behavior. Cultivation rates, Qi, combat RNG, resources, companion formulas and existing reward amounts are untouched.

For each retained period, the credited milliseconds are the intersection of the actual interval, the unprocessed time after `cultivatedAt`, and the current daily or weekly period. Whole seconds are `floor((carryMs + creditedMs) / 1000)`; the remainder is retained in that bucket's carry. The cursor makes repeated/overlapping interval reports idempotent. Midnight resets daily carry; Monday resets both daily and weekly carry. Weekly carry can correctly include a fraction from the previous day while that week remains open.

The authoritative mission clock uses its own event cursor. It is not clamped to the engine's final target `lastAt` during replay. Endpoints belong to the newly opened period, while `[start,end)` cultivation immediately before midnight belongs to the preceding period. At exact midnight the new daily bucket is empty, and the preceding second remains in the still-open weekly bucket.

## Rendering and claims

`codexView` computes discovery and mission projections on a disposable structured clone using the character's stored clock. All three tabs are pure with respect to the live character. Actual claim handlers still run through the existing mutation interface.

Daily/weekly mission IDs, goals, activity and payouts, daily/weekly chest contracts, main quests and extra achievements are byte-identical when serializing their data and function bodies against the base. Existing claims are not replayed or reissued by this change.

## Evidence and practical limits

The handoff contains source hashes, baseline/targeted/full/lint/build log hashes, and an independent raw-state delta for six scenarios. That delta permits only mission clock/period state changes; all other character state matches the exact base. Six mission catalogs also match exactly. No historical golden fixture was regenerated or weakened.

Node evidence covers local day/week/year edges, fractional partitions, training pauses, mining, active/passive craft, online/offline agreement, capped multi-transaction settlement, valid save round-trips, legacy claim retention, backward clocks, pure render and future-policy refusal. The shared integration browser/IndexedDB run remains the release coordinator's gate after merge.

This development commit does not publish a Site, change `main`, modify Beta/STABLE, or update release/cache metadata. An old UTC implementation does not understand the new optional clock marker; do not infer downgrade safety from Save8 alone. Existing Site source/reader fences and the release rollback review remain applicable.
