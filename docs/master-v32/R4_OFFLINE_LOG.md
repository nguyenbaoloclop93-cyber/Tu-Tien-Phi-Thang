# R4-OFFLINE-LOG — one settlement summary

Status: **VERIFIED locally; browser integration and release pending**.

## Provenance and ownership

- Project: Tu Tiên Phi Thăng, Ultimate Completion R4.
- Branch: `development/ultimate-completion-r4`.
- BASE_SHA / inspected source: `693331cf7b78aaaf4db019cc38bd7ada1a55f5cb`.
- Candidate SOURCE_SHA: to be assigned by the root integration commit; this report describes the working changes listed below, not a published deployment.
- Date: 2026-12-11 (Asia/Saigon).
- Owner: scope audit lane, coordinated by the root agent.
- Runtime ownership: `dist/game/engine.js` slice reporting only; `dist/game/settle.js` aggregate logging only.
- Other owned files: `tests/r4-offline-settlement-log.test.js`, this report.
- Dependency: existing `advance`, `settleSlot`, canonical `readSave`, and shared `log` contracts.

## Reproduced defect

Severity: **P2 — misleading player history**. The reproduced settlement credits resources once; this is not a duplicated reward finding.

An actual `settleSlot` call covering 360 seconds, through a transaction host that validates both incoming and committed character state with `readSave`, originally produced three offline entries: the five-minute slice, the one-minute final slice, and the six-minute aggregate. A forced five-second settlement produced two entries. A failed final transaction also left the first slice's user-facing summary visible before the complete report was available.

The aggregate used `logs.push` and removed entries from the front when full, while the canonical logger uses newest-first order. At the 180-entry cap this discarded recent history and placed the aggregate at the oldest end.

The new focused regression suite ran against the unchanged runtime first: **3 passed, 4 failed**. Failures reproduced the multi-slice duplicate, interrupted slice message, forced short duplicate, and capped-history behavior.

## Changes and resulting behavior

`advance(..., reportSlice=true)` still returns the complete slice report for transactional aggregation. It now leaves the final offline summary to its caller. Standalone `advance(..., offline=true)` retains its existing threshold and summary behavior.

After all settlement slices commit, `settleSlot` emits exactly one aggregate through the shared `log` function. It is the newest entry, and the existing `RULES.maxLogs` bound retains the most recent history. The settlement transaction, offlineRun accumulator, reward calculations, timestamps, cultivation formulas, RNG, and Save V8 / DB3 schema are unchanged.

## Evidence and acceptance

Command:

```sh
node --test tests/r4-offline-settlement-log.test.js tests/master-save-contract.test.js tests/hunt.test.js
```

Result: **24 tests passed, 0 failed, 0 skipped** (7 new focused tests, 17 existing save and hunt regressions).

| Acceptance | Evidence |
| --- | --- |
| A 360-second settlement has one complete summary | Actual `settleSlot`; returned aggregate equals direct `advance`; all saved state except logs equals the direct result |
| Interrupted work stays resumable without partial summaries | Failure on the second transaction; first 300 seconds remain committed with `offlineRun`; JSON/save reload and resume with `forceOffline=false` equal uninterrupted full state |
| Replay cannot add credit or a summary | Repeat settlement at the same timestamp returns no harvest and preserves the complete saved state |
| Forced short offline interval is summarized once | Five-second forced settlement compared with an ordinary online interval |
| Direct callers retain summaries | Direct offline `advance` at and below the configured report threshold |
| Zero elapsed is a no-op | Both forced and ordinary calls preserve the entire character |
| Backward clock remains guarded | No offline summary or credited time; action receives the saved timestamp; warning does not repeat |
| Recent history survives a full log | A real settlement against 180 pre-existing entries places the aggregate first and evicts only the oldest entry |
| Existing save/hunt behavior remains valid | Migration, recovery, unknown data preservation, failed commit resume, offline hunt and short final slice tests pass |

## Checkpoint and release boundaries

- Local implementation and targeted regression: **VERIFIED**.
- Required CI and regenerated asset manifest: root integration responsibility, **PENDING** for this change.
- Actual IndexedDB/browser settlement verification: release lane, **PENDING** for the frozen integrated candidate.
- Official Site, Beta, STABLE, and production release: not modified by this task.
- Rollback: revert only the integration commit's changes to the two runtime files and this task's new test/report; no save migration or data reset is required.
- Continuation: integrate the frozen files, regenerate the shell manifest once all lanes are frozen, run required CI, and verify one summary plus full-state idempotency in the browser before release.
