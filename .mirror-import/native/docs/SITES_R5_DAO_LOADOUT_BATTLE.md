# R5: keep legacy Dao combat loadout edits outside active battles

Task: `SITE-R5-DAO-LOADOUT-BATTLE-01`  
Base: `8d376b1f4469d6c0f70e56008c9c4104fc43f0be`  
Contract: R4-03-18, “quote apply refs atomic, không thay in-flight skill snapshot”, with acceptance “đang battle => reject”.

## Reproduced behavior

The existing Master skill owner rejects reconfiguration during battle. The legacy Dao `offer`/`perform` path only enforced this gate for `primary` and `secondary`; `slot`, `unslot`, `art`, `first` and `rule` could still change the current combat loadout while `c.battle` existed. The actual Dao confirmation and rule-selector routes could commit those changes and add a receipt.

The battle's existing `daoCombat` skill snapshot was already preserved. This patch does not claim that those five edits rewrote the in-flight snapshot; it closes the direct-handler gate discrepancy against the approved outside-battle reconfiguration acceptance. It also prevents the active owner configuration from changing separately from the battle snapshot through these five routes.

## Bounded change

The existing battle check inside `offer` now includes exactly five additional operations: `slot`, `unslot`, `art`, `first`, `rule`. `perform` already validates this quote before debiting or mutating state, so previews and execution share the same rejection condition. The prior `primary`/`secondary` check is retained.

No other action receives a new restriction. Cultivation focus, automation toggles and book favorites remain available during battle. Legacy edits between farm encounters, when no active battle exists, retain their prior behavior. No upgrade, learning, cost, RNG, snapshot, reader, schema or UI dispatch code changes are included.

## Tests and evidence

The new suite creates characters through actual runtime APIs, learns real scrolls, equips two real Dao arts and starts a real battle. Input fixtures are accepted by `readSave` before each relevant action. Failure cases require exact equality of the entire character/store, including the battle snapshot, resources, RNG, gear, receipts, backup and revision.

The final 16-case suite produces **8 PASS / 8 FAIL** on unchanged base source. The expected failures are five direct operations, the reloaded-battle route, actual stale confirmation and actual rule-selector dispatch. All failures are missing expected exception/rejection assertions: baseline accepted the operation. Existing outside-battle and unrelated-action controls pass on that baseline.

After the one-line guard change, the affected command passes **67/67**:

```sh
node --test --test-reporter=tap tests/site-dao-loadout-battle.test.js tests/site-dao-build-atomic.test.js tests/dao.test.js tests/dao-integration.test.js tests/dao-migration.test.js tests/master-skills-runtime.test.js
```

The new suite verifies:

- Each of the five operations refuses during an active battle, while `offer` reports the matching condition without mutation.
- Each operation still works outside battle; only its intended configuration fields and existing log behavior change.
- A save/load round trip preserves the battle gate and the in-flight skill snapshot.
- A farm waiting between encounters keeps its previous editing behavior.
- Cultivation focus, auto-art toggle and favorite actions still work during battle.
- Actual `daoControls` confirmation opened before battle rejects when the current quote changes, without committing a write or receipt.
- Actual rule-selector dispatch rejects an active battle without committing state.
- Valid confirmation outside battle still commits once; a repeated confirmation with no pending ticket is a no-op.

The controller tests use a strict transaction double with the actual `readSave` input/output checks. They do not claim real IndexedDB or browser execution. Full combined QA, browser and deployment remain the integration pipeline's responsibility. Syntax checks and `git diff --check` pass.

| Evidence | SHA-256 |
| --- | --- |
| `dao-loadout-battle-baseline.tap` | `9be9739c18ec942ae6b11e84b17bceb6d58ae5b8b2b972f3875770a342122107` |
| `dao-loadout-battle-affected.tap` | `597b933c4c46fd80795441498c068170aa66d75c49abd2a12011dabb381d3da1` |
| `tests/site-dao-loadout-battle.test.js` | `63a5b3260b44bbf6bc592d12a5523c06e41f375c7b0a16609a388fdab126575f` |
| `dist/game/dao-play.js` | `73f03b590bce6f2b86a9634294094b34c13ba07c2c13179420caeb6537c79b3e` |

## Compatibility and handoff

Save V8, DB3, OPT6, IDs, state shapes, RNG and all prices remain unchanged. No persisted player state is migrated. The patch can be reverted independently without a data migration, restoring the prior ability to edit those five loadout settings during battle. It does not revert or replace the separate 38-slot Dao preset reader fix.

This component is developed separately from the R4 release freeze. No shared integration worktree, release metadata, QA harness, main/Beta/STABLE branch or live Site was changed. The verified scope is the five-operation battle gate; the full R4-03-18 feature and all 400 records are not marked complete by these tests.
