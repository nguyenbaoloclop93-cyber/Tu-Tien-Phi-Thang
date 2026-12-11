# Native combat audio QA dashboard and helper

This is a **QA-only, PREPARED** helper for the committed combat-audio component `fbd05585595b9e085011f4f270c5db14a0dd55c5`. It does not launch a server, open Preview, alter production runtime, or establish a browser PASS merely by being imported. The existing main functional and standalone UI-audio harnesses remain unchanged.

## Exports and integration

`qa/combat-audio-browser.mjs` exports the browser functions:

| Export | Purpose |
|---|---|
| `assertCombatAudioSource(metadata, expected)` | Requires exact Git SHA, direct runtime SHA256, helper SHA256 and dashboard SHA256, plus `qaTracked === true` and an empty `qaDirtyFiles` array. |
| `createCombatAudioErrorCollector()` | Preserves and deduplicates errors from every actual iframe document and the host dashboard; a later clean document cannot erase an earlier failure. |
| `combatAudioQaCharacter(api, now, options)` | Creates a strictly readable synthetic fixture using the real game owners. Options select a quiet character, an active durable duel/20 actors, or an actually offline-advanced journal. |
| `combatAudioTelemetryBootstrap()` | Adds passive native oscillator-start and IndexedDB transaction/read observations after the existing audio telemetry. |
| `instrumentCombatAudioApp(index)` | Injects both instrumentation scripts before the original boot module. Removing the two scripts restores exact original HTML bytes. |
| `installNativeCombatMixerProbe(button, createUiAudio, telemetry, onResult)` | Attaches an operator-driven native test to a dashboard button. One trusted click uses the actual shared mixer for one UI and three combat voices. Six extra requests are refused. |
| `createCombatAudioBrowserSession(cfg, dependencies)` | Creates the ten-group actual-app/native controller, with explicit operator stops and a source-bound final report. |

`qa/combat-audio-dashboard.mjs` supplies the new HTTP handler and operator dashboard. It exports `createCombatAudioQaHandler({root, getMetadata, expected})`, `combatAudioDashboardHtml(cfg)` and `combatAudioDashboardProgram(cfg, helpers)`. Importing the module or creating the handler does not open a socket or start Preview. The existing standalone UI-audio server remains unchanged; it exports `startAudioQaServer`, not a handler factory.

The parent main server wires the handler **after the integration is committed and its expected source/runtime values are frozen**:

```js
import {createCombatAudioQaHandler} from './combat-audio-dashboard.mjs';

const combatAudioQa = await createCombatAudioQaHandler({
  root,
  getMetadata: metadata,
  expected: {source: expected.source, runtime: expected.runtime}
});

// At the beginning of the existing server request handler:
const pathname = new URL(req.url, 'http://localhost').pathname;
if (await combatAudioQa(req, res, pathname)) return;
// Continue existing routes unchanged.
```

The parent `metadata()` must read the current `gitHead`, direct `source: {sha256, files}`, `qaTracked` and `qaDirtyFiles` using its normal source gate. The factory adds SHA256 values for the unchanged legacy instrumentation owner and both new QA files. It verifies that all three are tracked and unchanged at HEAD, then binds the fresh run to those exact helper/dashboard hashes. It refuses a dirty or untracked setup immediately. It also exposes `handler.route`, `handler.runtimePrefix`, `handler.namespace`, `handler.output` and `handler.metadata()` for integration/read-only diagnostics.

| Route | Contract |
|---|---|
| `/_qa/combat-audio/` | Source-gated operator dashboard; add a link from the main QA page. |
| `/_qa/combat-audio/metadata` | Fresh parent metadata plus `combatAudioHelperSHA256`, `combatAudioDashboardSHA256`, `combatAudioLegacyHarnessSHA256`, `combatAudioSources` and the dedicated namespace. |
| `/_qa/combat-audio/result` | Bounded POST, exclusive-create report; refuses duplicate attempts. A PASS report needs all ten ordered groups, unchanged clean metadata, matching namespace and no preserved errors. |
| `/site-combat-audio-qa-<16 hex>/access-check.json` | Fresh synthetic scope, separate from the main runner and older UI-audio run. |
| The same prefix plus `qa-combat-audio-app.html` | Original HTML with passive instrumentation injected before boot. |
| The same prefix plus a runtime path | Original `dist/` bytes and MIME type; traversal, server and private configuration paths are refused. |

An unrelated path returns `false` without responding. The handler returns `true` after handling one of its routes. Each factory instance creates a fresh run ID/account scope and a unique report path `docs/master-v32/SITE_COMBAT_AUDIO_NATIVE_<runId>.json`. This is separate evidence, not a replacement for any earlier report. UTF-8 split across HTTP chunks remains intact; a report exceeding 2 MiB is refused before writing. A failed attempt is preserved even if its final source changed, while a PASS attempt is bound to the exact clean source at both ends.

The dashboard serializes the browser controller with these dependencies, rather than browser-importing its Node-side module:

```js
const session = await createCombatAudioBrowserSession(cfg, {
  frame: document.querySelector('#combat-audio-app'),
  getMetadata,
  fixture: combatAudioQaCharacter,
  validateSource: assertCombatAudioSource,
  errorCollectorFactory: createCombatAudioErrorCollector,
  onStatus
});
```

The generated configuration includes `expected = {source, runtime, helper, dashboard}`, `runId`, `base`, `scope` and `appUrl`. The browser verifies the metadata namespace as well as all four hashes. The real `createUiAudio` module is imported under the same verified runtime prefix for the native mixer probe. The host document runs the existing `audioTelemetryBootstrap()` before that probe, observing its native calls separately from the iframe. The helper refuses a populated account or existing audio settings; neither the server nor browser clears a namespace.

The report kind is `SITE_R4_COMBAT_AUDIO_NATIVE_QA`. Host and iframe errors are collected before and after navigation, after every check, during teardown, and at the final gate. Teardown errors are also copied into the failed report. A clean final iframe cannot convert an earlier document error to PASS. The generated dashboard stops on failure, saves the attempt without overwriting, and requires a fresh namespace for a subsequent run.

## Operator sequence

Use the labelled phase buttons on `/_qa/combat-audio/`; they call the methods below in order. They do not automate any positive gesture in the app.

1. Click **Prepare isolated QA**, which calls `session.prepare()`. It verifies the synthetic scope, creates a quiet fixture, retains/renews the host's real writer lease, and loads the real app read-only. It verifies default mute and programmatic-click negatives with complete raw-envelope equality.
2. In the actual iframe, genuinely click `[data-combat-audio="toggle"]`, then call `session.checkEnabled()`. The independent combat preference and native running context are checked; UI audio stays unset/muted.
3. Genuinely click `[data-combat-audio="preview"]`, then call `session.checkPreview()`. The check requires one new native oscillator with the original 80ms envelope.
4. Click the enabled **Run native UI + combat mixer — trusted click** dashboard button genuinely. If its result is `WAITING_NEXT_TRUSTED_CLICK`, allow native resume to finish and click again. **No delayed click or audio is queued by the probe.** Its actual `PASS` result is sent to `session.acceptMixer(...)`. This is labelled an exact-owner native mixer test, separate from the actual app's live-commit test.
5. Call `session.prepareLive()`. It provisions a new durable duel with historical roots, holds its lease and reloads the actual combat route. Persisted enablement must create no context and sound no history.
6. Within 30 seconds, genuinely click the actual `[data-act="storageTakeover"]` button, labelled **Chơi ở thẻ này**, and stay on the combat route. Then call `session.checkLive()`. The forced-offline selection is excluded; native starts must follow subsequent eligible committed live roots. The fixture must still be active and reader-valid. An expired fixture is preserved as an unsuccessful attempt, not silently recreated.
7. Call `session.checkRecoveryAndReload()`. The host reclaims the real lease, waits for the actual app's read-only state, recovers the real backup with its observed revision and waits for an observed native read of that recovered revision. No sound may be added. The same slot is then reloaded; its stored enabled preference still cannot arm audio on load.
8. Call `session.checkOfflineLoad()`. A separate synthetic character is advanced by the real offline engine. Its journal may be active or completed; the actual combat route must load silently. An offline 20-actor fixture can correctly retreat before 30 seconds, so readiness uses the active navigation route rather than assuming an arena is still present.
9. Call `session.checkFuturePreference()`. Real cross-document storage events deliver future and oversized preferences; the actual controls must become disabled, preserve the raw value and leave the complete character envelope and UI-audio preference unchanged.
10. Click **Finish and save**, which calls `session.finish()`. It requires all nine behavior checks, verifies the final source/runtime/helper/dashboard binding, clean tracked QA owners and errors from all documents, then produces the tenth check and releases the host lease. The dashboard disposes both the session and mixer probe, rechecks errors and exclusively saves the report. It also disposes on failure/pagehide. Do not clear the synthetic namespace or retry over its evidence.

## Instrumentation boundaries

The existing AudioContext proxy is reused. The additional wrappers return each native context, oscillator method result, IDB request and transaction unchanged. They never override event trust, timers, clocks, RNG, audio schedules, gain, data, or transaction callbacks. A failed native operation throws its original exception and is not counted as a successful start/commit.

The completion observer is attached immediately after the **native** `IDBDatabase.transaction()` returns, before the app installs its Promise resolver. This avoids a false ordering result if the browser runs microtasks between completion listeners. Native `put()` telemetry only records writes whose selected character ID starts with the synthetic fixture prefix. Roots are counted as committed only on the real `complete` event; abort observations contain no committed row. Native `get()` success observations establish that the read-only app actually received the recovered revision.

Positive actions require genuine browser/OS input. The helper never manufactures `event.isTrusted`. Programmatic `.click()` and `dispatchEvent()` are used only as negative cases. Native mixer tests can be preflighted with a clearly identified test double, but such a preflight is not browser/native API acceptance.

## Executed evidence and remaining gates

New preflight: **16/16 PASS**: ten helper/fixture/instrumentation cases and six dashboard/source/report protocol cases. Including the unchanged standalone UI-audio harness, the affected run is **24/24 PASS**. Lint passes for **391 modules / 1,268 relative imports**. The dashboard cases use temporary committed synthetic Git fixtures and an in-process request/response adapter; no HTTP listener, Preview or native audio is started. Five real game fixture variants pass the strict current reader and actual views. Native-shape surrogate tests verify return identities, original exceptions, early transaction-listener ordering and trusted-input boundaries. Original HTML bytes, all `dist/` bytes and both existing main/UI-audio harnesses remain unchanged by this QA-only follow-up.

The initial helper preflight was **7/8** because it assumed the offline 20-actor battle remained active. The actual game correctly ended it by retreat. The helper now accepts completed journals and uses a durable duel for operator-driven live timing; no runtime rule was changed. The early-listener ordering test became the ninth preflight; the subsequent root review added the tenth case for retained errors and strengthened the tracked/clean source gate. Six further cases cover the new dashboard's delivery and evidence contracts.

**Actual Preview/native browser execution is NOT_EXECUTED.** No hardware audibility is asserted. Same-slot recovery in this helper is driven by the real host storage owner while the app observes read-only; the actual app's recovery-command handoff has separate Node evidence. Full state/RNG parity and rejected-writer silence are proven in the component's actual-source Node tests; this native helper specifically adds native gesture/API and commit-order proof. It does not automatically certify mobile devices, native visibility/freeze behavior, or a new actual IndexedDB abort with sound enabled. Those remain explicit integration/browser coverage decisions rather than inherited PASS labels.
