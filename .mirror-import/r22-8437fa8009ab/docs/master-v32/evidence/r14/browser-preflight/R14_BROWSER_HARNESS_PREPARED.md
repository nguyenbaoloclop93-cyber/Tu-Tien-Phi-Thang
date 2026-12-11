# R14 browser QA preparation

Status: **PREPARED — browser acceptance pending**. The managed preview returned a different source during the requested R13 run. That foreign 137 result remains excluded. No R14 browser session has been started.

## Preserved functional suite

`qa/site-r4-browser.mjs` retains all 134 R13 assertions and adds one grouped AUTO-02 reserve case, for 135 expected functional groups. The 134 assertions were compared byte for byte after removing only the new group, its preview-only fixture route and report metadata. The R13 browser status is recorded as blocked; no inherited PASS is asserted.

The new group uses actual IndexedDB transactions when eventually run. It provisions a reserve of 600 milli-Qi and a surplus of 599, confirms refusal and full saved idle parity, then provisions exactly one additional milli-Qi and verifies a single paid breakthrough. A separate fresh exact-boundary fixture succeeds immediately. Both online and offline scheduler modes are covered. Fresh iframe documents import the real save reader, perform a full reload and compare the entire envelope. Operation-ID replay must leave the whole envelope untouched; repeating the scheduler timestamp with a new transaction compares current state only.

## Separate native audio workflow

`qa/site-audio-browser.mjs` contains 14 sequential groups. It serves actual runtime bytes beneath its own random synthetic prefix. Only its preview HTML inserts passthrough instrumentation before the existing boot module; removing that script restores the exact production HTML. No runtime source, timer, clock, event trust or audio policy is replaced.

The host creates one reader-valid custom-difficulty character and retains its writer lease. The actual app therefore follows its existing read-only path. This allows audio-only actions to be checked against the full character envelope without confusion from normal autosaves. Lease renewal metadata still changes; the report does not claim zero IndexedDB transactions.

After the source is frozen, a launch must include its exact SHA and the exact main functional-harness hash. The standalone server refuses a mismatch. The operator must also inspect live browser metadata before preparing the fixture. No launch has been attempted for this candidate.

### Required actual interaction order

1. Verify source binding, then prepare the fresh synthetic account. Default mute and programmatic-click negatives run automatically.
2. In the actual app, type 1.7 into the custom cultivation-rate field without saving. Click **Bật âm thanh** using trusted browser input, then check enable. The same button node and unfinished form must remain.
3. Click **Nghe thử** using trusted browser input, then check the one native oscillator schedule. Click **Tắt âm thanh**, then check native close, state text and draft retention.
4. Enable again, arm the focused-storage check and click the existing input. Native storage events from the host update only the owned audio preference while preserving input focus and its draft. They must not autoplay.
5. Reload the actual app. Persisted enable must wait for a new trusted gesture, and the unsubmitted draft must not have entered the save.
6. Arm native audio, use a separate foreground visibility peer, return and check actual hidden/visible events and absence of replay. Arm again and navigate away to check native pagehide.
7. Load a future-format preference in this owned fixture, verify read-only controls and byte preservation, inspect 320/375 CSS viewports, then finish with source and raw-save bindings.

The actual workflow measures native context/oscillator calls, not physical audibility. Its foreign-key control does not establish a full authentication switch. It covers UI intent sounds only.

## Completed preparation checks

10/10 Node preflight cases passed, with zero failed or skipped. Both harnesses passed syntax checks; the diff check passed. Eight cases validate the audio fixture, generated scripts, source gate and telemetry passthrough using a Node surrogate. Two cases validate online/offline reserve fixtures through the actual canonical writer hooks in a memory writer. These are preparation evidence; IndexedDB, native audio, trusted clicks and responsive layout remain unverified until a correctly bound browser session runs.

No production Site, main, Beta or STABLE target was updated by this QA work.

## QA import correction after the first integration check

The initial integration lint exposed two literal iframe imports that the checker resolved from `qa/`. The generated module now receives explicit `cfg.base` URLs through the shared `reserveReadbackScript` builder. The linter was kept unchanged. Preflight parses the emitted script and checks both URLs against the existing runtime session/storage modules.

The corrected functional harness hash is `72acc5344cfc7d7174a82ed50788f0308e331099fe1e4e2b244346873ba5a934`. The audio standalone hash remains `d3185100d43ffaea9ed6352049c3a5b93ce6e21f6fda748197e87315b9a9441f`, preserving the root source review. All 134 retained assertions still restore byte for byte to the baseline.

Affected preflight rerun: **10/10 PASS**. Lint rerun: **336 modules / 1219 relative imports PASS**. The parent had completed **1197/1197** before this QA-only URL correction; that full suite was not rerun or assigned a new execution provenance. Runtime bytes were not changed by this correction. See `R14_BROWSER_HARNESS_LINT_FIX.json` for current file hashes and the preserved prior report. Actual browser acceptance remains pending.
