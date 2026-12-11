# Dao presets preserve all 38 existing character equipment slots

Task: `SITE-R4-DAO-38-SLOTS-01`  
Base: `8d376b1f4469d6c0f70e56008c9c4104fc43f0be`  
Scope: the gear-reference count bound in `validate-dao.js#validBuild`; focused tests and this document.

## Observed blocker

The maintained `SLOTS`/`EQUIP_SLOTS` catalog contains 38 character equipment slots: 30 legacy slots plus eight existing Master slots. `AGENTS.md` requires their preservation. The live equipment reader and `equip` action accept a character wearing all 38.

However, `validBuild` still limited a Dao preset to 30 gear references. The real `manageBuild` save/create action copies the current equipment map. Thus a valid character wearing 31 or 38 slots produced a preset that its own save reader rejected. A strict mutation writer would reject the action instead of saving the requested configuration. This is a writer/reader mismatch, not a new equipment system.

## Change and boundaries

The preset count limit now uses `Object.keys(SLOTS).length`, the same catalog whose keys the validator already requires. No slot ID, UID format, owner, stage gate or gameplay action changed. Unknown slot names still fail even below the count bound; a 39th reference is invalid; non-map gear values and malformed UIDs remain invalid.

Existing 30-slot presets, optional legacy `autoArts`, unknown metadata and the 12-preset cap retain their behavior. The real atomic apply action from the preceding component works with all 38 refs. Historical missing refs remain readable so they can be repaired through existing UI; applying such a preset still refuses without partially changing the active configuration.

## Verification

Every valid fixture uses actual character creation, catalog gear patterns, `makeGear` and `equip`, and passes `readSave` before saving a preset. Tests do not fabricate replacement gear IDs or expand the catalog.

The final focused suite has 10 cases. On unchanged base source it produces **4 PASS / 6 FAIL**, including save at 31/38 slots, round-trip/apply, create/copy, import and a stale 38-ref preset. All failures are the existing reader rejection caused by the hardcoded bound. After the one-line fix, the affected command passes **81/81**:

```sh
node --test --test-reporter=tap tests/site-dao-build-slots.test.js tests/site-dao-build-atomic.test.js tests/dao.test.js tests/dao-migration.test.js tests/dao-integration.test.js tests/master-owner-economy.test.js
```

Checks cover exact gear maps and unknown metadata, whole-state preservation outside the saved build, all 38 refs through actual apply, old 30-slot behavior, raw/envelope/copied import, max-12 presets, unknown/oversized slots, malformed UIDs and the preceding atomic refusal guarantee. Modified/new modules pass syntax checks; `git diff --check` passes. Full combined QA and real IndexedDB/browser remain integration gates.

| Evidence | SHA-256 |
| --- | --- |
| `dao-build-slots-baseline.tap` | `d10b94729126e9d4ccd54f0f3c7f3e96b9f3b09ad03fbbe995a9c42e853ab4fe` |
| `dao-build-slots-affected.tap` | `cbcca715eb0d822f9e6ddacad0f7ead8ab3612eae79b699f25dc45754251c466` |
| `tests/site-dao-build-slots.test.js` | `f7c058f3aa80eed67cbd75548c44289f7e9b93bc226cad0685911e5d63339caa` |
| `dist/game/validate-dao.js` | `2c28f4f654864662eb32b3c5fe1c75b961d4acceafa74b376b0e746069ca6607` |

## Compatibility and rollback

Save V8, DB3, OPT6, existing IDs and state shapes are unchanged. This extends the preset reader's outdated numeric limit to the current catalog; it does not grant items, add slots, change balance or mutate imports. RNG, costs, rewards and release metadata are untouched.

A reader that still hardcodes 30 cannot read a newly saved preset containing 31–38 refs. Once those presets have been persisted, a rollback must retain this compatible reader fix or restore an explicitly selected earlier snapshot. A plain revert to the old validator is therefore not a safe general rollback. Do not drop the extra refs to make an old client accept a save.

This component makes no deployment or main/Beta/STABLE changes. It verifies this reader/writer acceptance only, not the full 400-record backlog.
