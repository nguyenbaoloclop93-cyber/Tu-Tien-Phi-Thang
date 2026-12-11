# R19 browser acceptance handoff

The current harness retains all 153 R18 groups, the seven initial R19 groups, and adds sixteen 390px route cases plus one rendered contrast group, for **177 expected groups**. The earlier 160-group run remains a separate historical attempt. This file is an execution handoff; it is not a browser PASS report. The independent scoped runtime review and Node fixture/server preflight are separate evidence.

## Integrate before starting

Apply the QA commit after these runtime changes already accepted by the integration owner:

- `1f0e8eb4a7de57cd2843ce38e91f56e85637c23f`: grouped notices and durable repeat counts.
- `500c09f879fb4616e97a23a8a669e8aaff602c95`: live enemy-sheet lifecycle and captured battle identity.
- `2c2a62f7ce740ee978f7b50d71113decd6645072`: descriptive recorded material grades.

Regenerate the release/cache/runtime manifest through the existing project workflow, then freeze the checkout. The server records the Git HEAD, complete runtime hash and every registered harness hash at the start and end. A changed source is rejected as `STALE_SOURCE_RETRY_REQUIRED`.

## Run the existing dashboard

Launch the server through the supported preview daemon, from the integrated repository:

```sh
node qa/site-r4-browser.mjs --port 4173
```

Use the port assigned by that environment if it differs. Open the resulting `/_qa/` dashboard and its **Open separate writer peer tab** link. Keep the peer as a separate top-level tab, then press **Run isolated browser QA** once. A completed or claimed scope must not be reused; a retry requires a fresh server process and its new random synthetic scope.

The default report is `docs/master-v32/SITE_R4_R19_BROWSER_QA.json`. Preserve any existing report before a new attempt by setting `TTPT_QA_RESULT_PATH` to a new evidence filename. Do not clear or reuse the database of a previous run. The suite operates on its random nonlegacy synthetic account.

Acceptance requires `status: PASS`, 177 checks, zero failed checks, no report errors, matching source metadata and an acknowledged saved final report. The route response or Node preflight alone does not satisfy this gate.

The existing separate UI-audio route now expects the R19 report kind and writes `SITE_UI_AUDIO_R19_BROWSER_QA.json`. The combat-audio harness retains its honest R16 harness kind and writes the R19 run output to `SITE_COMBAT_AUDIO_R19_BROWSER_QA.json`; neither route replaces old R18 audio evidence.

## Added coverage

| Groups | Scope |
| --- | --- |
| 1 | Mixed historical material lots, grade zero versus unrecorded grade, known/total coverage and recorded mean, actual rendered pause/resume/cancel confirmations, exact refund, import preview and real IndexedDB reread |
| 1 | Gathering/guild resource name, command and SVG identity; decode, cached redraw, fallback and widths 320/375 |
| 1 | Exact bear and three-headed boss portraits at grid32/detail64, 256px image decode, fallback crown/glyph and read-only envelopes |
| 1 | Ten repeat notices produce one history row with count10 and one visible toast slot; actual preference form and scoped localStorage; critical feedback bypasses quiet/category filters |
| 1 | Committed canonical battle damage updates an open native enemy dialog without reopening it or replacing its focused action |
| 1 | Native dialog cancel restores the current replacement opener; a committed retreat removes the old sheet and returns focus to main |
| 1 | Captured old focus/detail commands reject a new battle receipt before mutation; a changed receipt on writer reread aborts its real IndexedDB draft without changing the committed envelope |

The enemy-dialog adapter extracts `patch`, `show`, `updateEnemyDialog` and `close` unchanged from the current `dist/app.js`, rather than maintaining a second implementation. It exists only on a QA route. The source hash binds those functions to the tested runtime.

## Limits that must remain in the evidence

Image decode is explicitly eager in these focused groups. Responsive widths use same-origin iframe CSS viewports. Gameplay fixtures are provisioned; these groups do not prove naturally earned levels, bosses or recipe acquisition.

Notice queue timers are injected and the toast callback uses an isolated single DOM slot. The history and preference operations use real browser localStorage under the run-specific prefix, and the character stays in real IndexedDB without notice-driven mutations. This does not measure native app toast durations.

The native dialog test uses `HTMLDialogElement.requestClose()` to exercise the real cancel/close path. It does not claim a trusted keyboard Escape event or trusted Tab traversal. Additional native keyboard evidence must identify its own actual input path. The source adapter proves the current application dialog functions with real DOM; it does not load the entire application for those three focused groups.

## Added 390px and rendered contrast coverage

The responsive matrix retains 320, 375, 768 and 1366 CSS pixels and adds 390 to the same sixteen existing routes. The existing twenty-opponent HUD group now checks all five widths. The sixteen route cases add sixteen groups; the extra HUD width stays inside its existing group.

One additional group renders the actual settings view and existing styles at 390px in both dark and light themes. It records each measured text node, computed text color, solid ancestor background layers, composited colors, font size and weight, required ratio and observed ratio. It applies the approved 4.5:1 normal-text and 3:1 large-text thresholds. Unsupported background images, gradients, group opacity, filters, blend modes and painted pseudo elements are explicitly recorded as skipped. Transparent backgrounds are resolved through actual ancestor layers rather than guessed.

This is a settings text matrix, not a full WCAG certification or a claim about every game route, input placeholder, select popup, focused/hovered state or physical device. A failed measured ratio remains a failure. The Node color-math tests, source-render purity check and HTTP route check are preflight only; browser measurements are still required on the final frozen integrated source.

## Read-only quota diagnosis

If a prior run reports an unexpected quota exception, preserve its raw report and start the updated server without running the suite again. On the same browser origin, press **Read storage diagnostics (no changes)**. The displayed JSON records the source, `navigator.storage.estimate()` values, aggregate localStorage string length/count and native prototype identity. It does not open a database or cache, retain preference keys/values, delete scopes or request persistent storage.

A subsequent full run records bounded snapshots at start, first failed check, first unexpected quota error and end. Failed checks retain exception name/code/stack and the call-site of the rejected synthetic storage API. The QA facade preserves original promises/errors/results and does not patch runtime methods or global prototypes. Named rollback tests still inject their own exceptions and restore them in `finally`; unexpected errors remain FAIL.

An origin estimate alone does not establish the failing resource. Keep any environment explanation conditional until the measured origin state and request call-site support it. Diagnostic output is not an acceptance result, and all177 checks remain required.

## Exact failed-QA HTTP cache inventory

After a completed run and before any retry, use **Read exact QA cache inventory**. This does not start the suite. The compact summary and expandable JSON enumerate only current runtime manifest URLs in the three explicitly listed failed-run prefixes on `http://127.0.0.1:4173`, inside the `tu-tien-shell-` cache family. The policy includes current source HEAD and service-worker/module hashes.

The module uses `CacheStorage.match` with an exact cache name and URL. It never opens, creates, writes or deletes caches, never reads unrelated cache request keys, and never calls IndexedDB or localStorage. It limits lookups to 4096, decoded bodies and their SHA256 proofs to 64 MiB and elapsed time to 20 seconds. An error, reached limit or changed cache-name set marks the observation incomplete. The inventory action performs no cleanup. A separate guarded operation for the specifically approved completed scope is documented in `R19_CACHE_CLEANUP_HANDOFF.md`.

Preserve the displayed JSON before deciding whether any regenerable task-created HTTP assets warrant separate bounded cleanup. The count measures decoded response bodies, not disk quota or guaranteed freed space. Do not infer that the origin is full from an estimate, and do not clear databases, player state, whole origins or unrelated caches. All177 browser groups remain required; this inventory is not an acceptance result.
