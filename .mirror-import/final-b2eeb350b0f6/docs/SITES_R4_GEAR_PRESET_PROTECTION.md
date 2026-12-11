# Saved-build gear protection across destructive paths

Task: `SITE-R4-GEAR-PRESET-01`. Related reviewed scope: `R4-06-15`, `R4-06-17`, `R4-06-19`.

Base: `78370c40b8357c69716cdc3082459953cfe67a97`.

## Reproduced problem

A valid character can retain a gear UID in an inactive Dao build after removing that gear from the current loadout. The newer Phàm Giới disposal quote protects this saved reference, but the shared legacy `cleanGear` eligibility check did not. Direct sell, salvage, manual fusion and quick fusion could therefore remove that gear while leaving its UID in the saved build. Both the input and the resulting character passed `readSave`.

The real legacy `forgeControls.handle` path reproduced the same loss through a strict transaction test double: the handler executed, the post-action reader accepted its result, and the transaction double committed once. The owner inheritance command also accepted a saved-build donor and reset its enhancement from +5 to zero. These reproductions used synthetic characters; no real player's saved data was read or changed.

## Change and resulting behavior

`equipment.js` now supplies one `buildProtectedGear` predicate over the union of all Dao builds, including inactive builds. `cleanGear` uses that predicate before gear can be sold, salvaged, consumed by fusion, selected by quick fusion, or used as a donor by the legacy artisan inheritance path. Existing bag and forge callers already use `cleanGear`, so their previews and donor selectors apply the same rule.

The Phàm Giới module preserves its existing `buildProtectedGear` export by re-exporting the shared predicate. Owner equipment quotes also check the same union for fusion and inheritance donors. The owner command recomputes its quote before acting, so creating a saved-build reference after preview invalidates the pending destructive action before resources, gear, metadata or receipts change.

The rule protects the donor or consumed item. It does not prevent explicitly upgrading a retained main item: enhancement, manual fusion with unreserved donors, and applying the saved build remain available. Removing every saved reference explicitly releases the item for the normal destructive action. Removing one of several references does not release it.

No cost, reward, success rate, stat formula, catalog ID, Save V8 field, DB3 store or namespace version changes. Existing favorite, lock, owner assignment and relic protections remain in place. Error messages for fusion and inheritance identify saved-build protection.

## Evidence

The exact final 15-case regression file produces **3 passes and 12 failures** on a separate clean checkout of the base. The final component produces **141 passes, zero failures and zero skips** across the new cases and affected adventure, bag, forge, owner equipment, Phàm Giới, economy and Dao suites.

The new cases cover multi-build union membership, atomic refusal of mixed sell/salvage batches, manual and quick fusion, the real legacy forge and bag handlers, donor selector rendering, owner and artisan inheritance, stale owner quotes, valid unchanged saves, normal free-item economics, receipt replay, and retained-main upgrade controls. All fixture names and input saves pass the existing reader before the relevant operation.

Syntax checks for all three changed runtime modules and `git diff --check` pass. Exact file and log hashes are recorded in `master-v32/SITE_GEAR_PRESET_PROTECTION_QA.json`.

The transaction double used by the Node UI tests is explicitly not IndexedDB. Real browser, full integration, release manifest, Worker, CI and publication gates remain for the later integrated candidate. These 15 cases do not establish that all equipment features or the complete Master backlog are finished.

## Compatibility and rollback

This component adds no saved fields and rewrites no existing presets. Existing build IDs and gear UIDs remain unchanged. No repair or reset is applied to historical missing-gear references. Reverting the guard needs no migration but reopens the reproduced destructive paths; retain this protection in any rollback build, together with the independently required compatible story and Master observation readers.
