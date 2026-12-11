# R4 Dao preset application: atomic validation

Task: `SITE-R4-DAO-BUILD-ATOMIC-01`  
Base: `78370c40b8357c69716cdc3082459953cfe67a97`  
Scope: `manageBuild(..., 'apply', ...)` in `dist/game/dao-play.js` only; existing Dao test expectation and a new focused regression suite. No catalog, economy, save schema, reader or release target changes.

## Approved behavior and old behavior

R4-02-19 defines: “preset refs validate ownership+gate; apply atomically outside fight”. Its concrete acceptance is “mất 1 gear ref => preset lỗi, build cũ giữ”. R4-06-17 separately requires UID, slot and owner validation, and protection of all saved presets. The latter destructive-action protection is implemented in a separate component; this change applies the first acceptance through the existing Dao preset action, without introducing another preset system.

The old `manageBuild` implementation assigned Dao slots, arts, auto-art preference, rules, focus, tactic and strategy before validating gear. It then replaced the equipped gear with only the compatible references, returned the missing slot names and let the controller commit a successful receipt. Thus a readable historical preset with one stale UID silently changed the active configuration and equipped only its surviving subset.

`tests/dao.test.js` explicitly encoded that older behavior: `assert.deepEqual(manageBuild(c,'apply',b.id),['Vũ khí'])`. The test now requires a useful error and exact equality of the entire character before and after refusal. This is an intentional behavior change to satisfy the approved R4 atomic-apply contract, not a test-only adjustment. The tests still exercise create, copy, rename, delete and the battle restriction.

## Runtime change

The action builds the prospective gear assignment first. Every saved UID must exist, appear once, satisfy the existing `ownerCompatible(c,'character',gear,slot)` stage/slot/owner rules and either be unassigned or assigned to the character. `ownerAssignment` and `ownerCompatible` are the same canonical owner helpers used by existing equipment routes.

If any reference fails, the action throws with the affected slot names before changing any character field. With all references valid, it applies the complete saved configuration and returns the existing success value `[]`. A deliberately empty gear configuration remains valid and removes the current equipment assignment without removing inventory items. Locked and favorite items remain eligible for explicit manual application; their destructive-action safeguards are unaffected.

Historical presets with stale refs remain readable and importable. This patch does not remove refs, edit saved builds or grant replacement gear. Unknown fields and preset metadata are preserved. Users can repair a stale preset by selecting the intended live configuration and using the existing save/update action.

The UI already routes the action through its confirmation ticket and mutation writer. A failed validation now throws before receipt creation and before the writer can commit. Existing stale-record confirmation checks, character-slot checks and battle/farm/study restrictions remain in force. No UI or writer changes are included.

## Evidence

All synthetic character fixtures pass the actual `readSave` before the attempted action. Refusal cases compare the whole character, covering RNG, currencies, HP/MP, inventory, gear, active/saved configuration, activity and receipts. Positive cases compare the entire result against only the intended configuration changes.

The new focused suite has 14 cases:

- Missing UID, incompatible slot, duplicate UID and stage-gated gear all refuse the complete application.
- Valid and explicitly empty presets apply exactly, with no saved-object aliasing or unrelated state changes.
- Explicit application of locked/favorite gear remains available.
- Raw/envelope reads and copied imports preserve stale refs and unknown metadata; applying the stale copied preset still refuses without mutation.
- Battle, farming and Dao study each refuse before changing the existing activity.
- The actual Dao controller rejects gear disappearance after confirmation preview without committing a character, backup, receipt or success notice.
- The actual controller retains its changed-preset refusal and its successful one-receipt behavior.

The controller cases use a strict transaction double that validates both input and output through `readSave`, then commits only after a successful callback. They are not a claim of real IndexedDB or browser validation. That remains the integration gate.

On the unchanged base, the final new test file produced **8 PASS / 6 FAIL**. All six failures were expected missing-exception/rejection assertions: the old action accepted and partially applied invalid gear references. After the runtime change, the new suite plus the existing Dao suite passed **26/26**.

Affected regression command:

```sh
node --test --test-reporter=tap tests/site-dao-build-atomic.test.js tests/dao.test.js tests/dao-integration.test.js tests/dao-migration.test.js tests/master-owner-economy.test.js tests/master-quick-transactions.test.js
```

Result: **75/75 PASS**. Source lint passed: **271 JavaScript modules**, **1,163 relative imports**. `git diff --check` passed. No full suite was rerun for this component; the combined integration candidate still requires the parent pipeline.

Evidence SHA-256:

| Artifact | SHA-256 |
| --- | --- |
| `dao-build-atomic-baseline.tap` | `7b26b0ec1bb4b9a8480e6cfc1111428720ad65d945c4da5c0f2e33192bf291d3` |
| `dao-build-atomic-focused.tap` | `deb8f3fdd30bba13708aa2d3273850b1b41f2fdb9705ae6d38de046c269addbe` |
| `dao-build-atomic-affected.tap` | `97f9b15a3981f4d6befef4ae2da1677e56f69f099527c78db539b67af9582bd4` |
| `tests/site-dao-build-atomic.test.js` | `eed472db21efc23891aa09b7f5955a5a7c7072724c0ae2c400cdd20a8cc95a0b` |
| `dist/game/dao-play.js` | `324f235aca320e24b26dbc3f1dcdce72fbc574e89786443dfe8f850d46135398` |

## Compatibility, scope and handoff

Save V8, DB3 and OPT6 are unchanged. Pure imports, legacy optional fields and all existing IDs remain compatible. This component introduces no migration, cost, reward, RNG draw, new scheduler, schema toggle, cache version or deployment action. Its code rollback restores the old partial-apply behavior; it requires no data migration.

Component logic and affected regressions are verified. Integration CI, real browser/IndexedDB, preview and publication are pending the parent pipeline. This focused acceptance does not certify all of R4-02-19, R4-06-17 or the 400-record backlog. Main, Beta, STABLE and the live Site were not changed by this component.
