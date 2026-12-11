# R19 bounded QA HTTP cache artifact cleanup

Status: implementation and focused preflight only. The real browser cleanup has not been performed. Root requested code review before clicking the operation. This is not a browser acceptance receipt or a conclusion about the cause of the earlier quota failures.

## Exact scope

| Constraint | Approved value |
| --- | --- |
| Origin | `http://127.0.0.1:4173` |
| Existing cache | `tu-tien-shell-0.4.27-site-r4-r19` |
| Completed synthetic prefix | `/site-r4-qa-2264fb771fd7cd2e/` |
| Entries | 633 |
| Decoded response body bytes | 5,306,764 |
| Service-worker SHA256 | `62003d61e5a095a833f24877c2b58e96bcac78d4fd53da2ac8f5668759b61d7f` |

The earlier observation is preserved in `R19_CACHE_INVENTORY_524420D_SUMMARY.json` and `R19_STORAGE_DIAGNOSTIC_524420D_SUMMARY.json`. It is an explicit aggregate projection; the updated UI saves the entire new inventory, all 633 per-response proofs, the prepared plan and the eventual receipt into separate JSON artifacts with exclusive-create semantics.

## Guards and operation

The inventory now includes SHA256 and decoded length for each successful, readable, nonredirected HTTP response. Preparation requires the complete stable inventory, exact cache/count/byte total, exact runtime manifest URLs, a distinct active QA prefix and matching source HEAD, worker and harness hashes. Preparation does not mutate browser storage. The plan digest covers every eligible URL, asset path, response length, hash and content type.

Execution first repeats the read-only inventory and compares its digest with the saved plan. It then acquires only the named existing cache, checks every key under the old prefix for unknown or duplicate entries, reads every target again and verifies HTTP 200/readability/content type/length/SHA256. A second key-set check occurs before the first deletion. Any changed, missing or unknown target aborts before mutation. An unrelated key change before deletion also aborts.

Only `cache.delete(exactURL)` can remove entries. There is no whole-cache deletion, database access, localStorage access, service-worker removal, quota adjustment or browser protection change. The active QA prefix and all other keys are excluded. The fixed operation budget is 30 seconds; a mid-operation error stops immediately and retains a `PARTIAL_DELETE_STOPPED` receipt. Success requires 633 removals, zero remaining old-prefix entries and every previously observed unrelated key still present.

Cache APIs do not provide an atomic multi-entry delete. The existence check before `CacheStorage.open` cannot eliminate a concurrent worker removing and recreating that exact cache name. The acquired handle is therefore fully checked before mutation; a missing/replaced/empty target set aborts. A concurrent empty-cache recreation is not removed, because whole-cache deletion is forbidden. Keep the completed task's old clients closed and retain any partial receipt.

## Browser sequence after code review

1. Integrate the QA-only commit and restart the same managed preview workspace at the daemon-returned origin. The source runtime remains unchanged; the server creates a fresh synthetic run prefix.
2. Reload the dashboard. Press **Read exact QA cache inventory**. Require a complete inventory and a visible saved-evidence filename/hash. This writes a local evidence artifact only; it does not modify cache entries, IndexedDB or localStorage.
3. Press **Prepare exact completed-QA cleanup**. Require `PREPARED_NO_MUTATION`, the exact 633-entry scope and a saved plan artifact. Review that source-bound plan before the separate execution button.
4. Press **Remove only 633 completed-QA HTTP assets** once. Read `#cache-cleanup-status`, `#cache-cleanup-receipt` and the saved artifact acknowledgment. Preserve failures or partial receipts without an automatic retry.
5. Read storage diagnostics again. A later fresh 177-group browser run tests the hypothesis. Do not treat lower cache bytes or a successful cleanup as proof of the original quota cause.

The suite's 177 groups, all runtime files, Save V8, DB3, player stores and existing failed QA reports remain unchanged by this code change.
