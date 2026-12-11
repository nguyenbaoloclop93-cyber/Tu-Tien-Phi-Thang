# R19 integration review

## Current candidate

Release `0.4.27-site-r4-r19` keeps application 0.4.27, Save V8, IndexedDB 3, optimization version 6 and the Beta cultivation ruleset. Runtime manifest SHA-256: `242a4a1fe4fc04aacd8ecf9e3558f6fca773d916556091eb7529829a607e4749`.

This review covers the R19 candidate, not a declaration that every historical 400 upgrade is complete. The master checkpoint retains all 12 development lanes, their dependencies and scoped evidence. The historical semantic index remains unchanged; current overlays distinguish old classifications from current findings.

## Behavior changed

- 330 side quest narratives now reflect their region and actual targets; objective IDs, requirements, reward quantities and progression gates remain the same.
- Existing AUTO02 Qi reserves and traceable automatic combat-item settlement are retained from the recovered R19 source.
- The two catalog boss portraits and gathering/guild resource artwork use exact existing IDs. The original 377 SVG assets remain intact; runtime raster inventory is 52 WebP.
- Enemy detail dialogs retain the selected character, battle receipt and enemy instance. Committed damage updates the open dialog without replacing focused controls. Stale queued focus/detail actions cannot act on a replacement battle. Ending combat closes the old sheet and restores a current safe focus target.
- Repeated notices share one history row and visible toast with a count. Critical errors bypass quiet/category preferences and remain preferred in bounded history. Replaying old logs does not create additional notices.
- The economy view estimates manual bag sale value using canonical prices and protection rules, lists excluded protected/unknown holdings and leaves the wallet untouched. Market book values are explicitly labelled as NPC references.
- Production input details distinguish recorded grade 0 from unknown grade, show known/total coverage and a quantity-weighted recorded mean. They do not change output quality.
- Observed item production shows exact signed cumulative net quantities, per-source changes and the actual recorded interval. It neither invents gross production nor treats item counts as currency.

## Verification and retained failures

The corrected Node run at `dfdeef9cc36fa74fb423ae34556c482ebe96d796` passed 1,386/1,386 with zero skips. The generated Worker at the unchanged runtime passed 8,692 checks, including exact asset bytes, routing, account isolation and cache coverage. Both receipts are in `evidence/r19/`.

The first browser run at `7cf3d74bb19fd64a1eb3c40a288c41c9f9d89a7c` passed 157/160 and failed 3 newly added fixture groups. It remains recorded as FAIL. The fixes correct delegated summary default behavior, a fixture name exceeding the production reader limit and order-sensitive comparison of preference objects. Exact player state and IndexedDB envelope comparisons remain strict. The source-tree precondition failure in the first clean Node run is also preserved; the repaired guard accepts only explicitly verified gameplay tree hashes and continues rejecting unknown trees.

A separate full-app native keyboard smoke confirmed writer takeover on the synthetic account, a real locked opponent gate, an actual two-opponent battle, Tab inside the native enemy dialog and Escape returning focus to the current enemy button. It is one scoped keyboard check, not an exhaustive accessibility audit.

The final browser/CI/Preview results must be read from the latest checkpoint and exact-source receipts. Pending results must never be inferred from the passing Node run.

## Reused earned progression evidence

The original source-bound reports for swordsman, scholar and merchant each earned 220 main claims; the side continuation earned 330 side claims. The four raw reports are retained byte-for-byte under `evidence/r19/earned-builds/`. They use real controller/settlement commands, virtual time and an in-memory writer with no resource, level or enemy-stat grants. These reports do not measure human play pacing, all builds or native IndexedDB throughput.

## Data and release boundary

No player account, save, database or production alias was changed by this batch. Tests use isolated synthetic accounts. GitHub main, native official main, Beta and the current official/STABLE deployment remain protected pending the explicit release decision required by the conflicting target instructions. Development pushes and the existing owner-only Preview are authorized independently.

Code rollback does not reset player data. The known prior public Site uses Save V8/DB3; any promotion must preserve the compatible reader and unknown fields, retain the previous version/deployment identifiers and use a forward repair if a reader incompatibility is discovered. No database downgrade or reset is part of the release procedure.
