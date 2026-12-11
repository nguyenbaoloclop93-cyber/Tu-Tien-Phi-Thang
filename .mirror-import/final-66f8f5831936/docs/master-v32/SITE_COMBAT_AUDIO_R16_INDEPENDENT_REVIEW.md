# R16 independent review — committed combat audio

**Result:** no P0/P1 finding in the scoped source and focused Node review of
`b57fa3a0f9a8d6da9dd709a38efc9ec32bd3c688`, parent
`218e2ca47b0aeb776d444f60cd1f8a38b3ab9317`, reviewed on 2026-12-11 (Asia/Saigon).
This is an independent review by the `backlog_recovery` agent. It does not certify
actual browser audio or close the full R4 acceptance.

## Scope and conclusions

The review read the complete changes to `dist/ui/audio-ui.js`,
`dist/ui/combat-audio.js` and `dist/app.js`, then followed the canonical journal
validator and application pause, route, readonly, slot/import/recovery, offline
and page lifecycle paths. The exact R4-19-17 and R4-19-18 contracts were checked
against `docs/master-v32/evidence/R4_SEMANTIC_11_20_R3.json`.

The observer receives the application's adopted committed character. It does not
own an engine callback or save transaction. Both visible fight records pass the
strict canonical validator, and newly offered roots must belong to the current
character. Consuming all observed serials before playback avoids a retry queue
under muted, unavailable or voice-limited conditions. Import history is baselined.
A combat-channel epoch catches mute then re-enable even when no observer sync
occurs between them. Application hooks reset slot/recovery and explicit offline
transitions; route, pause, readonly, hidden and pagehide paths suppress history.

The two audio preferences remain independent and UI-local. Both channels share
one context and a total four-voice pool. Channel-specific mute only removes its
own voices; the existing hidden/pagehide hook stops both. A pending unlock checks
the channel epoch, current preference, visibility and disposal before feedback.
Combat playback itself cannot create or resume the context.

## Independently executed focused tests

`node --test tests/site-combat-audio.test.js tests/site-ui-audio.test.js`
completed with exit code 0: **18 tests passed, 0 failed, 0 skipped**. These include
12 combat cases and six retained UI-audio cases. Coverage includes real canonical
engine roots, imported ownership, active-to-completed transitions, shared voice
pressure, mute/route/pause/readonly/lifecycle suppression, pending unlock, failed
playback consumption, and complete seeded gameplay parity.

AudioContext adapters and trusted-event objects in this run are controlled Node
doubles. No browser was launched by this reviewer, no acoustic output was heard
or measured, and no full-suite/build/CI/release claim is made. The actual browser
gate must establish trusted native input, real WebAudio start/ended behavior,
shared-pool concurrency and IndexedDB integration. No runtime change is requested
by this review before that gate.

The machine-readable companion,
`evidence/r16/COMBAT_AUDIO_INDEPENDENT_REVIEW.json`, records the exact source blobs,
SHA256 hashes, command, counts, reviewed assertions and limitations. This follow-up
changes documentation only; it adds no runtime or QA harness behavior.
