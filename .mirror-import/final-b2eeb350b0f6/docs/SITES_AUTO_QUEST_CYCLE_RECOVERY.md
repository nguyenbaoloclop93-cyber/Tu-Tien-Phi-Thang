# AUTO-12 cycle selection — recovered component

The scratch reset removed the original `c17ba086` Git object and local evidence. This is a new commit. The runtime file and15-case test file have been reconstructed byte-for-byte against their previously observed SHA-256 hashes; the commit itself is not the original object.

The existing selector now reads `missionCycleSchedule` and skips noncurrent daily/weekly quest and chest buckets. It preserves eligible dailyquest→weeklyquest→dailychest→weeklychest→legacy-main ordering. The canonical claim owner still checks eligibility and pays existing catalog rewards. Future progress is retained until its period arrives. No costs, defaults, schema, IDs or scheduler changed.

## New executed checks

- Final baseline on recovered source plus the countdown dependency: **2/15 PASS,13FAIL**.
- Repaired candidate: **15/15 PASS**.
- Affected mission/countdown/AUTO/workflow/policy suites: **123/123 PASS**, no skipped or cancelled tests.
- Every nonscheduler gameplay field is compared with the same canonical manual action in the focused tests. Online/offline strict memory settlements, pure preview, future-only refusal, saved-progress arrival, reload and same/backward timestamp replay are covered.

The reconstructed helper dependency is root component `62fec8a143dd9ab280a5f5dfbae808f94cb08d55`, with new documented bytes and the same validated current-period API. This component does not rewrite legacy calendar or reward handlers.

## Browser qualification

Historical source475a853 had118browser groups pass and2fail: countdown equality andAUTO12canonical parity. Those failures remain recorded; this Node recovery does not supersede them. The memory writer in focused tests does not execute storage collection-synchronization hooks. Actual DB comparison needs equivalent writer hooks on the manual andAUTO controls and exact delta diagnostics, followed by a new real browser run. Root/release owns that validation.

Only structured evidence summaries and hashes are committed. Raw TAP remains outside the publishable source. See `docs/master-v32/evidence/auto-quest-recovery/RECOVERY_PROVENANCE.json` for source/test hashes, local log hashes and remaining gates. Nothing was pushed or published by this component.
