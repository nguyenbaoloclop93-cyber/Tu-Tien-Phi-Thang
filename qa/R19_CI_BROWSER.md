# R19 hosted CI browser acceptance

This workflow runs the existing 177-group dashboard without changing its assertions, count, runtime, synthetic identities or source pins. It adds orchestration and evidence validation only. The previous cloud-interactive failures remain FAIL; a hosted CI result is separate evidence from a fresh browser context.

## Source and execution boundaries

The source basis is native commit `0e1536b750a285a87280ec203ab8c3b1a4b4e880`. `r19-browser-ci-pins.json` fixes its runtime tree, complete runtime byte hash, all 21 registered harness/earned-fixture hashes and exact ordered 177 check names. The basis receipt was a failed cloud run and is used only to identify that unchanged suite. A passing CI report must identify the actual new GitHub commit, not the native basis SHA.

Only `nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang`, ref `refs/heads/development/site-compatible-resume`, can execute the workflow. It checks out the event's full SHA and verifies the remote branch HEAD at the beginning and end. A branch advance or source mutation fails acceptance. Checkout credentials have repository read permission and are retained only for the two read-only `git ls-remote` checks; no push or deployment command exists.

The job uses preinstalled Google Chrome and temporary `playwright-core@1.56.1`, matching the existing historical CI dependency. Chrome runs with its sandbox enabled and no added launch arguments. A new nonpersistent browser context contains two real top-level pages. The peer URL is read from the actual dashboard link and checked against the fresh server scope. The driver clicks **Run isolated browser QA** once. No cloud browser profile, provider login or player account is opened; no quota, security, storage or browser protection setting is changed.

The server remains the existing `qa/site-r4-browser.mjs`, default port 4173. An occupied port aborts; the job does not kill an unknown process or select another origin. Reports go to a new runner temporary output path through the already supported `TTPT_QA_RESULT_PATH` variable. The local managed preview and its package configuration are unchanged.

## Trigger and local preflight

Push the integrated source to the already approved development branch. `.github/workflows/r19-browser-ci.yml` triggers there; it never writes main, Beta, STABLE or the official Site. The workflow also exposes `workflow_dispatch` for repository-controlled invocation when available. The parent executor owns upload and trigger.

Do not launch this driver locally. Both entry points require GitHub Actions and the exact repository/ref. Local verification is limited to:

```sh
node --check qa/run-r19-browser-ci.mjs
node --check qa/r19-browser-ci-validation.mjs
bash -n qa/run-r19-browser-ci.sh
node --test tests/r19-browser-ci-validation.test.js
```

The workflow has a 15-minute job limit, an 8-minute dashboard result wait and 14-day artifact retention. A new branch update cancels an older in-progress job for that ref. It does not retry a failed browser scope.

## Acceptance and preserved evidence

The driver waits for the actual `POST /_qa/result` response with `saved: true`, reads the server-written raw report, and compares it to the DOM report. Acceptance requires all 177 original checks PASS, zero report errors, exact source hashes at all four metadata observations, a finished run lease, the real peer takeover/fencing receipt, Save V8 / DB3, matching current GitHub HEAD at both ends and unchanged driver sources.

The always-uploaded artifact is named `r19-browser-177-<GitHub SHA>-<attempt>`. Inspect `acceptance.json` and `driver-evidence.json` first. The artifact also retains the raw browser report, DOM report, final UI progress, dashboard/peer/game screenshots, browser console/page errors/request failures, server stdout/stderr, dependency/bootstrap log and byte-hash manifest. If setup or execution fails before a full report exists, the available logs, partial DOM evidence and screenshots are preserved; absence of a full report cannot pass.

Screenshot or evidence-capture errors make the driver fail even if the underlying browser report passed. Expected deliberate outage/quota scenarios may emit console errors; they remain visible and are assessed by the original harness assertions, not erased or silently reclassified. Logs are bounded to 5000 events; omitted events are counted explicitly. The wrapper-owned bootstrap log is uploaded but omitted from the earlier driver's hash manifest because the wrapper is still writing it.

A CI PASS means the unchanged synthetic suite passed in hosted Chrome. It does not rewrite the prior cloud profile's quota failures, prove their cause, establish performance improvements, certify human pacing, or itself publish the official Site. The existing report limitations remain in the raw receipt.

For connector-only recovery, job logs contain the actual saved report as compact JSON between `TTPT_R19_RAW_BROWSER_REPORT_BEGIN` and `TTPT_R19_RAW_BROWSER_REPORT_END`, with its original file SHA256 and byte count on the preceding `TTPT_R19_RAW_BROWSER_REPORT_META` line. The compact serialization changes whitespace only. Reformat with `JSON.stringify(parsed, null, 2) + '\n'` and verify the original hash before treating it as a byte-exact recovery. The acceptance object is printed between `TTPT_R19_ACCEPTANCE_BEGIN` and `TTPT_R19_ACCEPTANCE_END`; an incomplete execution is explicitly `NOT_EVALUATED`. Files and artifact hashes remain primary evidence.

These pins deliberately cover R19. Before a later runtime batch becomes the branch's active acceptance target, replace or supersede this workflow through that batch's reviewed change; do not relax the R19 hashes to make a different runtime appear to pass this receipt.
