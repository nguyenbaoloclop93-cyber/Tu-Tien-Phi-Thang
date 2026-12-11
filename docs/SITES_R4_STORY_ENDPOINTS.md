# R4 Site chapter endpoint adapter

Tasks: `R4-SITE-STORY-20`, `R4-SITE-CAMPAIGN-RECEIPTS`
Status: implementation and targeted source tests verified; browser persistence and integrated release gates belong to the release batch.
Base development commit: `1e4d644020b0289ae9c941108728efe9e4f8b81f`
Official Site source retained: `89f45f209d249941141a7fed73ecb0fa2028c831`
Date: 2026-12-11 (Asia/Saigon)

## Problem and resulting behavior

The Site already has all 220 main quests: 44 legacy story milestones plus 176 additional campaign quests. The previous chapter predicate stopped at `v31.quest.RR.04`, so the remaining `.05`–`.20` campaign quests did not participate in the next chapter or battle-tier chapter gate.

The new policy ends a new chapter at its existing `master.quest.RR.main.20` claim. The old `.04` remains a payable milestone and opens the existing `.05` chain. No quest, NPC, trial, target, cost or reward was replaced. The 330 side quests and their claim namespace are unchanged. The legacy story reward budget remains 2,450 stones; additional main rewards retain their existing catalog amounts.

One import-free chapter policy module supplies the metadata and shared entitlement predicate to story, campaign and battle unlocks. A character may satisfy a chapter entitlement with an earned legacy right or with the actual current `.20` receipt. The UI counts all 220 main claims and distinguishes unfinished canonical content from retained legacy rights.

## Save contract

Save version **8**, IndexedDB version **3**, optimization version **6**, campaign substate version **1**, and all 550 quest IDs are retained. Only the optional story substate moves from version 1 to version 2 on a supported mutation:

```json
{
  "version": 2,
  "progress": {"v31.quest.00.01": 1},
  "claimed": {"v31.quest.00.01": true},
  "lastReceipt": null,
  "lastFightNumber": -1,
  "completedChapters": {
    "0": "v31.quest.00.04",
    "1": "master.quest.01.main.20"
  }
}
```

The example shows possible proof values rather than a complete valid character. Each proof must reference a real claim in its corresponding existing namespace. Keys must be canonical chapter numbers from 0 through 10. The reader also validates all original quest prerequisites and completed objectives. A v2 next-chapter claim without the preceding entitlement, a canonical ending without its proof, a wrong endpoint, or a proof without its claim is invalid. These are consistency checks against the existing plaintext save receipts; this change does not add a cryptographic save-authentication system.

`readSave`, import preview, story views and entitlement queries stay pure. A v1 story remains v1 when only read. Before a new story claim or a transactional story reconciliation, the transition snapshots only `.04` claims that already exist. It preserves unknown fields, campaign state, quest receipts and prior battle unlocks, without adding currency or quest progress. A newly claimed `.04` is written after that snapshot and cannot create a legacy entitlement.

A new story starts directly at v2 with an empty proof map. A successful campaign `.20` claim records the canonical proof with its existing reward and claim marker. Repeating either legacy or campaign claims returns without changing resources or proof state. An existing legacy proof can remain after the player later claims `.20`; the canonical claim itself supplies the truthful content-completion count.

If an old v1 story already owns an unknown `completedChapters` field, the reader retains it and the transition refuses to overwrite it. The original can still be read and exported for recovery. The transition never invents a replacement value.

The reader accepts story versions 1 and 2 and refuses version 3 or later before backup fallback or import. Other namespace version limits remain unchanged. The separate development fork's story-v3 format and different quest IDs are not imported by this adapter.

## Raw-envelope preservation and rollback

On the first successful `editSlot` transition from v1 to v2, the existing `preserved` object store receives the exact pre-write slot envelope with reason `story-chapter-endpoints-upgrade`. The raw envelope includes its current copy, backup, revision and unknown envelope fields. Preservation, character mutation and operation receipt occur in the same IndexedDB transaction. If that operation already preserves the original for save recovery or an optimization upgrade, the existing archive serves the same purpose and no duplicate is added.

Later v2 writes do not create repeated migration archives. A failed transaction cannot commit its draft, reward or new proof. Source tests cover draft failure and replay; the release lane separately verifies real IndexedDB transactions, exact archive equality, revision behavior and one-time preservation.

**Rollback must retain a reader that supports story v2, or restore the preserved compatible snapshot with the user's later progress retained/exported.** The old Site reader rejects story v2 through its existing future-version fence. Returning to the old application code alone is therefore not a complete rollback for characters that have written v2. No live player save is reset by this implementation.

## Owned files

| File | Change |
| --- | --- |
| `dist/game/site-master/chapter-policy.js` | Metadata, proof checks and additive transition |
| `dist/game/site-master/story.js` | V2 initialization, upgrade before claim, shared next-chapter predicate, cross-namespace validation |
| `dist/game/site-master/campaign.js` | Atomic `.20` proof registration and completed-fight receipt deduplication |
| `dist/game/site-master/battle-unlocks.js` | Shared chapter predicate; existing earned caps remain |
| `dist/game/storage.js` | Supported-story version fence and first-transition raw-envelope preservation |
| `dist/ui/site-master-views.js` | Story panel count and wording only |
| `tests/site-story-endpoints.test.js` | Endpoint, migration, receipt, replay, active battle, UI and reader regressions |
| `tests/site-campaign-receipts.test.js` | Actual battle replay, early reward denial, legacy fallback, old counter recovery and uneven offline frame regressions |
| `tests/sites-master-progression.test.js` | Old earned-rights assertion replacing the superseded four-quest endpoint assumption |
| `tests/sites-master-combat.test.js` | Explicit v1 marker on the historical battle entitlement fixture |
| `tests/sites-master-integration.test.js` | Future-story fixture moved to version 3 |

The release lane owns `tests/sites-beta-storage-browser.js`; it is not part of this task's write ownership. Root owns release identifiers, manifests, commit, push and integrated QA.

## Verified evidence and limits

The following targeted command passed **46/46**, with no skipped, cancelled or failing tests:

```sh
node --test tests/site-campaign-receipts.test.js \
  tests/site-story-endpoints.test.js \
  tests/sites-master-progression.test.js \
  tests/sites-master-integration.test.js \
  tests/sites-master-combat.test.js tests/master-campaign.test.js
```

The new suite traverses all 11 chapters through actual area, NPC, battle, trial and claim handlers for all 220 main quests. It checks fresh `.04` gates, each actual `.20` proof, unchanged per-quest reward amounts, duplicate-claim full-state equality, save serialization after every chapter and the battle tier up to 20. The fixture supplies high permanent combat stats and prerequisite levels to isolate event binding and claim semantics; it does not establish gameplay balance or natural progression time.

The combined main/side graph is checked for cycles and resolvable IDs. Additional cases verify v1 reads and rendering do not mutate input, old rights and all receipt namespaces survive, an active battle and an actual paid trial receipt survive transactional story reconciliation, forged or contradictory references fail, future readers block fallback, unknown fields remain, and a failed draft commit followed by retry cannot pay twice. Existing campaign, story, combat and import regression suites remain in the targeted run.

The real IndexedDB preservation result, complete regression/build/CI result, final source SHA, Preview evidence and any publication outcome must be taken from the integrated release checkpoint. This document does not mark those gates passed.

## Completed-fight receipt repair

The active-battle fixture exposed an existing progress replay defect. Starting a new battle increments `journey.fights`, while `journey.lastFight` still describes the preceding completion. The old campaign reconciler treated that new counter as another completed event. A previously defeated wolf could therefore satisfy the second kill of a quest while the player was fighting an unrelated field rat. It could also move the serial ahead and then ignore the real next completion.

The six receipt regressions were run before the repair: **four failed and two passed**. The pre-fix source hash and complete failure log are retained in the scope-audit checkpoint. The repair now uses the completed fight's receipt as the event identity, returning without changing the ledger when it has already been consumed. The existing diagnostic fight counter excludes an active battle and cannot veto a genuinely new receipt if an older writer advanced the counter too soon.

For historical results without a receipt, the fallback identity uses the existing completed enemy ID and completion timestamp. A saved old `legacy:<counter>:<completion time>` marker for that same completion remains valid and unchanged. A later actual completion counts once. No new save namespace, reward or ledger reset is introduced, and previously credited progress is not retracted.

The regressions exercise actual battle start, advancement, save reload and claims. They verify that an in-progress unrelated fight cannot complete the objective or unlock its reward, a fresh result counts once, an old prematurely advanced counter does not discard the next result, old receipt-less markers remain compatible, and uneven offline partitions produce the same campaign result as one uninterrupted advance. All six pass after the repair, together with the 40 endpoint and existing targeted regressions.
