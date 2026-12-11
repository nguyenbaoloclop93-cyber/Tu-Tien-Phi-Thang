# Natural main journey — command and settlement driver

This QA-only follow-up preserves the original owner-path result at commit
`ce36ca72c41e671ff0b411ab78c7fe21995e02ac`, then closes three explicit adapter gaps.
The runtime remains byte-for-byte the R15 dist tree from
`2f0efcc1f8ad90eb732c00c91eaa30b92f24b4c0`. Save8, DB3 and OPT6 are unchanged.

## Source-backed boundaries

`qa/natural-main-progression.mjs` now calls the real `cultivationControls.handle`
commands for prepare, attempt, stabilize, calm and major trials. It adopts each
successful settlement before constructing the next command's receipt/revision.
Every attempted breakthrough is followed by its actual stabilization command,
including a failed attempt. Navigation, refresh and notifications are headless
callbacks, so these executions are not native DOM or click evidence.

Guild purchases still use actual `offerList` and `quote` at the character's current
trade clock. The purchase now runs through `trades.command('buy', ...)` with the
captured revision and a fresh opaque QA receipt. The command owns its normal
price, stock, input/output and receipt mutations. A replay against the validated
reloaded character must return false with the entire character unchanged.

Every action and virtual wait uses the actual `settleSlot`. The driver passes
`forceOffline=false`; the real owner decides whether a time gap is offline.
There is no direct call to `advance` in this driver. Thus a wait exceeding 15
seconds follows the application's settlement selection instead of silently
forcing online credit. These virtual intervals are not a human pacing estimate.

`qa/natural-journey-writer.mjs` is an in-memory transaction adapter. It follows
`editSlot` pre/post collection sync, grade sync, supported policy adoption, strict
read validation, identity/schema checks, and result cloning before adoption.
Failed callbacks or invalid drafts keep the prior current/backup/revision intact.
It explicitly rejects storage operation IDs, which it does not model. It does
not provide IndexedDB, writer leases, concurrent tabs, storage recovery or quota
behavior. The real database has separate browser gates.

## Bounded verification and evidence policy

Four focused cases cover writer rollback/isolation, the actual 15,000/15,001 ms
settlement boundary, real trade command payment/replay/stale revision, and a fresh
first chapter through three-step cultivation. The market unit case spends only
fresh-origin funds. The first-chapter report does not claim to execute guild
purchases when none occurred.

The full fresh eleven-chapter run is a separate artifact. Both runtime tree and
QA file hashes are captured before and after; the source must remain identical.
A controller failure or action budget is retained as such, without changing game
formulas, adding resources, bypassing a guard or rewriting an earlier report.
The previous original owner-path JSON/log/harness remain unchanged under
`evidence/natural-main/OWNER_PATH_*`.

The policy still selects the correct ascent choice, compares eligible guilds,
uses one fixed seed/build, and runs without DOM navigation. Passing a complete
route establishes bounded reachability through these owners/controllers and
settlement. It does not certify human time-to-completion, long-term economy,
all builds, full UI/IndexedDB acceptance or all 400 Master tasks.

## Completed frozen 220-main run

The single full follow-up run completed with exit code 0 and **PASS** at QA
commit `27b5b0797bf4a8f4ad89b815f0eb8202857691e8`, runtime reference
`2f0efcc1f8ad90eb732c00c91eaa30b92f24b4c0`. Source HEAD, runtime tree and both QA
file hashes matched before and after. The exact full report SHA256 is
`61f4f5ce775a2c60f852967333d26fa97c9927b951fe42b669a63b0ec9786d6b`.

The fresh character completed **220 unique claims in catalog order and all 11
chapter endpoints**. The driver performed 6,050 headless operations and validated
writer commits within a 10,000-operation bound. These include 570 complete
prepare/attempt/stabilize sequences, 15 actual trade commands with receipt/revision
guards, and 3,623 real settlement waits. The settlement owner selected offline
handling for 3,089 waits and online handling for the remaining short intervals.
Calm and major-trial choices also used the actual cultivation controller.

Starting resources were 12 stones and one herb. The result contains 113 wins and
one recorded boss loss, ending at stage37/level1 with 5,904 stones. Every quest
reward and ordinary-shop debit in the trace was checked; the complete stone
accounting is 12 + 9,050 quest + 1,232 trial + 3,985 settlement net − 75 shop −
2,082 guild − 6,218 breakthrough = 5,904. Preparation and stabilization do not
add an unexplained stone change. The final strict reader accepts the character
unchanged, with SHA256
`0b5692f4200f64e8de54861c1683ca509e66ae7ff1df7afdd89c48b7ce61a9e2`.

The 6,316,912,000 ms elapsed value belongs to the virtual settlement clock and is
not a human completion-time or pacing estimate. The different total from the
older direct-online owner path reflects the applied settlement policy and its
clock-dependent market periods; it does not establish a balance improvement.

Exact report, console log, executed harness and writer snapshots are preserved as
`evidence/natural-main/COMMAND_PATH_220_REPORT.json`,
`COMMAND_PATH_220_RUN.log`, `COMMAND_PATH_220_HARNESS.txt` and
`COMMAND_PATH_220_WRITER.txt`. `COMMAND_PATH_220_VERIFICATION.json` records the
post-run catalog, phase-sequence, timestamp, revision, accounting and hash checks.
These checks did not execute a second full journey or replay every intermediate
state hash. The earlier focused-QA record retains its historical pending-full-run
status from the code freeze; this section and the new full artifacts record the
subsequent result. All limits above remain in force.

## Explicit runtime selection for integration tests

After the full frozen run, a QA portability issue was reproduced on the R16
runtime `b57fa3a0f9a8d6da9dd709a38efc9ec32bd3c688`: the R15 tree pin correctly
rejected a different dist tree, but that default pin also rejected the first-
chapter regression test after integration. The diagnostic is retained in
`PORTABILITY_R16_BEFORE.log`. This was a QA source-selection issue.

The exported driver now accepts `runtimeSourceSha`, resolving it to an immutable
commit before execution and comparing that exact dist tree before and after.
The CLI's optional final argument supplies the same reference. The default is
still the archived R15 reference. Regression tests explicitly select their own
checkout's `HEAD`, so the checked source remains concrete even in a shallow CI
checkout. Invalid references or mismatching runtime trees do not fall back.

Example for a deliberately selected current checkout:

```sh
node qa/natural-main-progression.mjs 11 natural-main-01 /tmp/natural-main-current.json 10000 HEAD
```

Only provenance selection and report metadata changed in this follow-up. The
writer, action policy, controller calls, costs, RNG owners and virtual settlement
behavior are unchanged. All four focused tests pass on both the R15 tree and the
separate R16 tree; the R16 first-chapter case had failed before this adjustment.
`PORTABILITY_VERIFICATION.json` records exact hashes and red/green logs.

The full 220 report remains evidence for commit `27b5b079…` and archived harness
`37ccef879…`. No second full run was performed after the provenance-only change,
and that old report is not presented as a full run of the current harness.

The raw before-log retains two whitespace-only lines emitted by Node's assertion
diff. Its bytes and hash are preserved. Authored code, documentation and the
other new artifacts pass the separate whitespace check.
