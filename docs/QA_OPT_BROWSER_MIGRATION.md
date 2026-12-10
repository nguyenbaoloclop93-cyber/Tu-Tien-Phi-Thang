# Browser regression fixtures for V0.4.5

All fixtures use synthetic accounts and isolated browser contexts. This document
explains the harness changes required by writer leases and import preview; it is
not permission to reduce a release gate or bypass production validation.

## Preserve the original regression checks

The original browser suite has 92 workflow checks. The migrated suites preserve
their assertions and add import-preview and suspended-tab lease checks:

| Suite | Original | Migrated | Change |
| --- | ---: | ---: | --- |
| Legacy application/IndexedDB | 54 | 55 | Import must preview before creating a new slot. |
| V3 compatibility | 6 | 6 | Wait for the authenticated scope after reload before reading a slot. |
| Qi precision | 4 | 4 | Wait for a controlling Service Worker before inspecting its cache. |
| UX002 | 7 | 7 | Assertions unchanged. |
| Gate H migration/outage | 9 | 9 | Open the current IDB version; old schema 2 is now intentionally fenced. |
| EXP002 | 12 | 14 | Two long suspended-time jumps now verify read-only mode and explicit takeover before resuming gameplay. |

### Writer-aware fixture mutations

Once the game iframe has acquired a writer lease, setup actions use the iframe's
own imported storage module. They therefore pass through the same token and
transaction as a player action. A parent-page module has a different owner and
must not silently overwrite the live character.

A full navigation away and back is not a reload handoff. The legacy harness
checks persistence after that navigation, then uses the visible takeover button
before later mutations. Reload handoff itself has independent positive, stale
proof, copied-proof, and takeover-fencing checks in `opt-storage-handoff.json`.

### UI synchronization

The DAO confirmation helper waits for an **open** confirmation dialog and then
waits for that dialog to close after commit. Selecting a residual confirmation
button in a closed dialog previously let the fixture read an unfinished gear
mutation. The assertions about gear identity and values remain unchanged.

EXP002's 80-second and 32-second browser clock jumps deliberately represent a
suspended tab. They exceed the 30-second writer lease, so the correct application
behavior is read-only until explicit takeover. The fixture now asserts that
behavior, resumes through the actual UI, closes the resulting offline report,
and continues all original incubation, combat, recovery and equipment checks.
No assertions were converted to unconditional success and no gameplay state is
injected after the initial setup.

## Additional release evidence

`qa/g8-browser-runner.mjs` runs the migrated original suites together with the
new PWA update, Thiên Đạo UI, interaction-count, and storage suites. Each suite
records its own result and elapsed time in `qa/results/browser.json`. A thrown
assertion or browser exception fails the run. The completed legacy browser
context is closed before independent suites so its background gameplay cannot
affect later measurements.

The storage suite contains 134 detailed scenarios and 20,000 actual strict IDB
commits with 16 concurrent callers, plus 200 duplicate replays. It checks exact
current/backup balances, revisions and receipts, atomic failure after a write
has been queued, schema upgrades, two-tab fencing, recovery and raw export.
Those scenario/commit counts are separate from the workflow-check count and
must not be added together as if they were one kind of test.

The interaction suite records every UI click and search-input call for two
isolated copies of the same synthetic character. It starts from real default
automation settings with the manager disabled. Manual reward collection and
automatic reward collection must produce identical money, inventory and ordered
unique claim receipts. First setup includes navigation, four unrelated default
switches, saving the policy, and enabling the manager. Clock advances are at
most 5 seconds and wait for durable revision changes, preserving normal lease
renewal. Its percentage applies only to this repeated reward-collection workload;
it is not a universal gameplay or elapsed-time reduction claim.

## Commands and result boundaries

```sh
CHROME_PATH=/path/to/chromium node qa/g8-browser-runner.mjs
node qa/opt-offline-soak.mjs
```

The second command is an accelerated engine test: six strategies × fresh/mid
synthetic fixtures × normal 8h/easy 12h offline caps. It enables the manager and
offline policies, selects all 24 actions, and compares one capped pass against
five-minute committed slices. Only display logs are excluded from full-state
equality. Budgets, journals, daily totals, combat receipts, random state,
resources and inventory must match. Two additional interrupted-settlement
cases resume from durable aggregate receipts and must reach that same state.

This engine test uses an in-memory adapter with the real save validation and
pre/post mutation preparation. It does not replace the actual IDB stress suite.
The mid-game fixtures disclose initial stage/resource grants. Runtime and memory
measurements disclose the Node version, source hash, wall time, sampling points
and limitations. Do not describe them as physical-device or continuous
wall-clock soak results. Read the JSON result's status, completeMatrix and
runtimeUnchanged fields before treating the matrix as release evidence.

## Verify downloaded CI artifacts against the release commit

After obtaining artifacts from the successful GitHub run for the intended
release commit, place all six natural artifacts and the offline artifact under
one directory. Their wrapper directories may be nested arbitrarily. Keep each
`natural-shard-N.json` beside its `natural-shard-N-cases` directory; those are
the names uploaded by `player-beta-ci.yml`. Do not mix artifacts from older runs.

```sh
node qa/verify-opt-ci.mjs "$TTPT_ARTIFACT_DIR" "$TTPT_RELEASE_SHA"
```

Pass the artifact directory and the full 40-character expected release SHA as
the two arguments. The command prints a JSON report and returns exit code 0
only for PASS, 1 for evidence failure, or 2 for incorrect CLI usage. It does not
modify artifacts. Redirect stdout to a report file if a checkpoint needs to
retain the verification result.

The verifier reads exactly six named natural summaries, their 60 individual
case reports, and one `opt-offline-soak.json`. It does not read unrelated JSON
contents or follow evidence symlinks. Missing or duplicate artifacts fail;
there is no newest-file fallback. It verifies the union of case indices 0–59,
the expected difficulty/strategy/seed/build mapping, 1,095 days with daily active
sessions, all eight checkpoint days, zero recorded errors, and matching
standalone/inline case reports. Every natural summary and case must identify
the expected release SHA and the same runtime hash.

Offline evidence must contain all 24 mapped cases, both caps and both fixture
types, enabled manager/offline settings, valid slice and replay checks, and
both successful crash-resume results. Its release SHA and runtime hash must
match the natural evidence. A successful result also includes the SHA-256 and
size of each of the 67 files read, so the exact artifact set can be referenced
in the checkpoint.

This is a consistency verifier. The caller still verifies the GitHub run's
identity, success, workflow and release SHA through GitHub; a PASS here does
not independently authenticate a downloaded file or pass other release gates.
