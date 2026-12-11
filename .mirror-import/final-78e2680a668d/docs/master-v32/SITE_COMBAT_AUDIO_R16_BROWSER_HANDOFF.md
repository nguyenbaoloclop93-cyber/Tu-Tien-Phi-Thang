# R16 — native browser audio handoff

## Acceptance remains pending

This is executable QA source and a native application recipe. It is not a
browser result and does not mark R4-19-18 DONE. The runtime commit is
`b57fa3a0f9a8d6da9dd709a38efc9ec32bd3c688`; the integration branch supplies its
final source hash and release/CI gate. No main browser harness or release file
is changed by this follow-up.

`qa/r16-combat-audio-browser.js` imports the real runtime audio owner, canonical
event validator, engine and account-scoped IndexedDB storage. It exports
`createR16CombatAudioFixture`, `mountR16CombatAudioBrowser` and
`R16_COMBAT_AUDIO_CHECK_COUNT = 5`. Two Node preflight tests verify that the
fixture and exact elapsed-time schedule actually reach the intended owners,
including two managed casts in one root, imported mixed ownership, a final
success root and a shared-pool batch that does not have a retained-history gap.
Those preflights use an audio double and do not certify browser trust or audio.

## Integration server wiring

Use a fresh synthetic QA server identity. All accesses must resolve to
`tu-tien-phi-thang-<cfg.scope>` where `cfg.scope` is the server's 64-character
synthetic scope. The helper refuses the legacy/player store. It creates new
UUID fixtures without scanning or deleting existing slots. It does not change
the main harness lease or run the main suite.

Add these QA routes in the integration branch:

| Route | Content |
| --- | --- |
| `/_qa/combat-audio` | A minimal HTML page with `#qa-config` JSON and a module script for the helper. The helper creates its own controls. |
| `/_qa/combat-audio-runner.js` | Exact bytes of `qa/r16-combat-audio-browser.js`. |
| `/_qa/combat-audio-result` | Accept the result for this server's `runId`, save a distinct R16 audio report, and respond with JSON `{ "saved": true }`. |
| `/_qa/r16-native-audio-probe.js` | Exact bytes of the QA-only classic probe script. |
| `<cfg.base>qa-r16-native-audio.html` | Current `dist/index.html`, with a classic `<script src="/_qa/r16-native-audio-probe.js"></script>` inserted immediately after `<head>`, before the module `boot.js` script. All other runtime bytes come from the frozen checkout. |

The configuration extends the existing synthetic server config:

```js
{
  runId, scope, base,
  result: '/_qa/combat-audio-result',
  nativeApp: base + 'qa-r16-native-audio.html#settings'
}
```

`/_qa/metadata` must include `combatAudioHarnessSHA256`, computed from the
helper source. Include `nativeAudioProbeSHA256` for the separate app recipe.
Retain the existing `source.sha256` and `gitHead`. The helper requires its hash
and verifies the runtime, HEAD and helper hash again before reporting PASS.
Keep the standalone five-check report separate from the retained 141 main
browser groups; neither group count substitutes for the other.

The native app route is a QA HTML wrapper. Do not inject the probe into
production `dist/index.html`, service-worker assets or official published
HTML. Do not use a real player's scope or point this helper at the Site's
normal account endpoint.

## Seven native interactions

Open `/_qa/combat-audio` and follow the numbered status text. Native automation
input is suitable; DOM `.click()`, `dispatchEvent`, and fabricated event objects
are not suitable. The only synthetic MouseEvent in the source is the negative
test which must be refused without creating a context.

1. Click **Âm thanh chiến đấu** on. One real context resumes; UI feedback stays
   off and zero oscillators start. The observer establishes its initial cursor.
2. Click **Kiểm tra giao dịch đã commit**. This runs the bounded IndexedDB and
   root tests below. Wait until the status asks for the next step.
3. Click **Âm thanh chiến đấu** off. A batch already committed to the QA slot is
   adopted immediately before mute, guaranteeing that native nodes are alive
   when the same trusted handler mutes them. All combat nodes must stop. The
   helper then commits another batch while muted without running the observer.
4. Click **Âm thanh chiến đấu** on again. The remembered muted roots must remain
   silent. The helper prepares another committed batch for the next step.
5. Click **Âm thanh giao diện** on. Its actual UI cue starts one voice; the helper
   then adopts the prepared batch with at least five eligible canonical roots.
   Only three combat voices may join it. The real context count remains one and
   the total native-node peak remains four.
6. Click **Âm thanh chiến đấu** off. UI opt-in must remain on independently.
7. Click **Âm thanh giao diện** off. Both preferences must persist independently,
   no nodes may remain, and the source-bound report must be accepted by the
   server. A failure to save or a changed source is not PASS.

The prepared observations in steps 3 and 5 are explicit QA scheduling. The
database transaction has already succeeded before the snapshot is adopted.
This avoids depending on a human clicking within a 70–120 ms cue and does not
add any queue to the application or audio owner.

### Five reported checks

| Check | Evidence required |
| --- | --- |
| Default mute and trust boundary | Both distinct account preference keys default off; script input creates no context; only native click unlocks. |
| Committed canonical roots and cap | A deliberately injected late receipt-store quota failure rolls back the complete slot. Its draft produces zero starts. Retry commits actual roots once; at least five eligible roots admit exactly four voices. Duplicate render and duplicate storage operation stay silent. The complete persisted envelope remains unchanged by the observer. |
| Suppressed history and failure | Route leave stops native nodes; route return and reloaded opt-in do not replay. Forced offline observation stays silent. Actual import preserves historical owners and only new current-owner roots play. The final root plays once after battle completion. Injected oscillator refusal leaves the committed save intact, consumes the failed roots, and never retries them later. |
| Native mute and re-enable | Actual native mute stops live native nodes, a new committed batch while muted remains unheard, and re-enable baselines it even though no observer ran between mute and re-enable. |
| Shared pool and independent channels | One real UI voice plus three combat voices fill the same context/pool; at least five fresh roots cannot produce a fifth voice. Dropped roots are not queued. Native combat mute leaves UI enabled, then native UI mute persists both separate choices. |

The page instruments each actual oscillator's `start`, `stop` and `ended`,
including immediate stop removal. Concurrency is sampled synchronously with
observation, before a later asynchronous DB check could let a short sound end.
No audio gesture is manufactured and no combat root is authored by the helper.

## Native application click recipe

After the helper report is saved, click **Chuẩn bị nhân vật QA cho app thật**.
This separate post-report action creates a fresh valid durable battle at the
current time, selects its new UUID, and mutes both actual app preferences in
the verified disposable QA account. It never alters a helper report, any
player account or any existing character. Record the UUID displayed below the
button. Follow **Mở app thật trong tài khoản QA**, pointing at the instrumented
native app route.

The classic probe loads before the app boot script and wraps native
`AudioContext` constructors and instance methods. It records actual context,
resume, oscillator-start, immediate-stop and ended calls. It preserves native
methods and does not resume a context itself, consume events, read a character,
modify `isTrusted`, write a preference or call the engine. Its bounded event
log includes native settings input, hash navigation and visibility/pagehide.
The collapsed **R16 QA — native audio API evidence** panel exposes JSON as DOM
text. `window.__ttptR16NativeAudioProbe.snapshot()` is also available to a
permitted read-only QA reader; no evaluation is required to use the panel.

Run and record this flow using native browser clicks and navigation:

1. On the actual settings page, both checkboxes are off. Open the QA evidence
   panel and record zero contexts and starts before any opt-in. Merely loading
   the selected character, reading settings or receiving combat commits must
   not create a device.
2. Turn combat audio on with the actual settings checkbox while UI audio stays
   off. Record the trusted checkbox event, a single resumed context and zero
   fabricated combat cues while the route is settings.
3. Use the app's normal combat navigation. Wait for newly committed decisions
   while the durable battle is active. Confirm the native `start` count
   increases and peak nodes stay at most four. Keep UI sound off so these
   starts cannot be UI clicks. Root-at-a-time and duplicate-render semantics
   are proven by the isolated canonical test; this app step proves the real
   application hook reaches that owner after a transaction.
4. Navigate away from combat to settings. Native immediate stops or natural
   ended events leave zero active combat nodes, and the start count remains
   unchanged while the app stays on settings even if battle time advances.
   Turn combat off, return to combat and confirm the battle can still advance
   while the native start count stays unchanged.
5. Return to settings, turn combat on again, then return to combat. Confirm new
   decisions can play without an initial backlog burst beyond the pool cap.
   The helper provides the exact mute/re-enable no-replay oracle; avoid
   claiming a zero-start window if a legitimate new decision occurred before
   the next browser observation.
6. With combat opt-in remembered and UI still off, reload the native app route.
   Before any new gesture, the new probe must report zero contexts and starts,
   including while the app loads saved/offline state. A subsequent native
   gesture can unlock the device; only future committed decisions may play.
7. With live combat audio, switch to another actual browser tab, then return.
   Capture a trusted visibility/pagehide event when the environment emits it,
   and confirm no retained active nodes or history burst on return. A synthetic
   visibility event is not evidence for this step. If the browser environment
   does not expose a hidden state, record that limitation explicitly.
8. End in actual settings with both channels off. Record the two independent
   persisted controls, zero nodes, the selected QA UUID, runtime/HEAD/probe
   hashes before and after, and whether all native app steps passed.

Do not claim that two characters have equal gameplay hashes from this live app
flow: real elapsed time is different across interactions. Full seeded
gameplay/RNG equality is the Node oracle, and complete no-write equality around
individual observers is the real IndexedDB oracle. These are distinct checks.

## Evidence limits

Successful native API calls and voice occupancy establish that the browser
accepted and ran the WebAudio path. They do not establish that a speaker was
audible, a human heard the cue, or every OS/device behaves identically. Record
acoustic output as unmeasured unless it is actually heard or measured.

The app fixture is synthetic high-stage content. It proves the owner/consumer
contract and native app wiring, not natural economy balance. The existing
natural-progression work and main browser suite remain independent gates.

The integration owner must still run the native steps, full relevant Node
suite, build/cache verification, CI and release checks, save the source-bound
reports, and decide the R4-19-18 status from those results. This handoff does
not publish, push, overwrite a previous batch report or label the feature DONE.
