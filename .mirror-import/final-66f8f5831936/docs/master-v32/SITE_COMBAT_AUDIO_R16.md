# R16 — Combat audio from committed canonical roots

## Status

R4-19-18 presentation implementation is ready for independent review and actual
browser acceptance. It is **not marked DONE** by Node tests. The R15 owner
prerequisite passed its separate 141-group browser gate before this integration.
This branch changes no game owner, save schema, database, release metadata,
asset pack, or main browser harness.

The exact contract is `R4-19-18` in
`evidence/R4_SEMANTIC_11_20_R3.json`: at most four simultaneous voices, root-event
deduplication, mute, no timing/gameplay coupling, independent UI-local combat
preference, and presentation derived from committed state. R4-19-17 remains the
audio owner. No recordings, generated asset pack or paid audio service is used.

## Shared audio owner and independent preference

`dist/ui/audio-ui.js` keeps one `AudioContext` and one voice pool for both UI and
combat. The pool admits at most four voices in total, including UI clicks. A
combat cue cannot create or resume the context. A trusted click, pointer or key
gesture is still required before playback, including when opt-in is remembered.

The existing `ui-audio-v1` preference controls UI feedback. A separate
`combat-audio-v1` preference controls combat feedback and defaults off. Both use
the existing account-scoped `pref`/`setPref` owner; neither is part of a character
save. Invalid/future preference values default off. Enabling combat unlocks the
device without fabricating a battle cue. Muting one channel stops its voices;
hidden/pagehide stops all presentation. Muting, hiding or disposing while an
unlock is pending cancels that request's delayed feedback.

The existing settings panel gains a native checkbox labelled **Âm thanh chiến
đấu**, independent of **Âm thanh giao diện**. Device and preference persistence
failures remain presentation state. No game action waits for the unlock promise.

Four new authored oscillator definitions live in the existing owner:

| Token | Wave | Frequency sweep | Duration | Peak gain |
| --- | --- | --- | --- | --- |
| `strike` | triangle | 196 → 98 Hz | 70 ms | 0.025 |
| `skill` | sine | 440 → 659.25 Hz | 100 ms | 0.030 |
| `ward` | sine | 329.63 → 261.63 Hz | 90 ms | 0.020 |
| `phase` | triangle | 220 → 440 Hz | 120 ms | 0.025 |

Nodes disconnect after completion or cancellation. The three existing UI cues
are unchanged. An unavailable API, denied resume or failed oscillator cannot
grant/debit, advance time, draw RNG, or queue a future combat sound.

## Committed-root observer

`dist/ui/combat-audio.js` reads only the committed character supplied by the
application, using the strict R15 journal validator. It considers the current
battle and the most recent completed fight. Each canonical root can produce at
most one cue: phase/reserve, managed skill, strike/DoT, or support/item feedback.
Nested casts, AoE targets and companions in the same root do not create multiple
sounds. Empty roots are silent. Mixed imported history remains valid, but only
new roots owned by the current character are eligible.

The observer keeps a transient high-water serial per visible fight. Active →
completed movement keeps that cursor. All newly observed serials are consumed
before playback is attempted. Only the newest four eligible roots in a batch
are offered to the shared voice pool; failed or dropped sounds are never queued
or retried. Missing retained history, a clock rollback or a gap over the existing
15-second online settlement threshold establishes a fresh baseline.

Initial load, selected/recovered slot, import/character change, explicit offline
settlement, route change, pause, readonly state, hidden/pagehide and combat mute
all stop or baseline combat presentation. A channel epoch also catches
mute → re-enable when no observer ran in between. Enabling or revisiting combat
never plays its persisted history. Forced offline commits are explicitly reset
by the application's existing settlement result path, including short forced
offline runs below the time-gap threshold.

`app.js` adds the observer beside the existing post-commit FX observers. It runs
after the application has adopted a successful `editSlot`/`settleSlot` result;
failed transaction drafts are not supplied to it. Slot selection, recovery and
offline paths reset it explicitly. It never owns a save transaction or an engine
callback. Readonly views are silent. The normal UI gesture handler also unlocks
the shared context when only combat opt-in is enabled, without playing a UI cue.

## Node evidence and remaining gate

`evidence/r16/COMBAT_AUDIO_TARGETED_TESTS.log` records **41/41 PASS**: twelve new
combat-audio cases, six retained UI-audio cases, twenty-one canonical owner
cases and two browser-fixture preflights. The new tests execute real battles, managed character/pet casts,
multi-target/native squads, final-fight transitions and imported active battles.
The AudioContext adapter and trusted-event objects in these tests are controlled
Node doubles; they are not browser gesture or acoustic evidence.

Tests show that five or more real roots play at most four voices, mixed UI and
combat also stay within four, duplicate renders do not replay, suppressed and
failed sounds are not queued, and complete seeded character hashes remain equal
with or without playback. Import history retains old owners while new committed
roots bind to the imported character. Pending unlock, device refusal, quota,
route, mute, hidden, pagehide, offline and retained-history gaps are covered.

The browser handoff must still verify actual trusted gesture, the real shared
WebAudio pool, committed IndexedDB roots, route/mute re-entry, and the native app
settings flow. API start calls and context state can be measured; audible output
must not be claimed unless actually heard or measured. Full-suite/build/CI and
release are owned by the integration branch.

The executable standalone browser helper and the separate native application
click recipe are in `SITE_COMBAT_AUDIO_R16_BROWSER_HANDOFF.md`. Its five checks
exercise real IndexedDB and AudioContext calls with native gesture gates; two
additional Node fixture preflights verify the scenario reaches the intended
canonical roots before an actual browser run. The QA-only native app probe is
loaded by the integration server, never by production runtime HTML. No browser
acceptance is claimed by the existence or preflight of these files.
