# R13 — âm thanh giao diện theo lựa chọn

Scope: `R4-19-17`, presentation only. Original synthesized sound tokens are defined
in `dist/ui/audio-ui.js`; no recorded sample, stock asset, third-party sound,
external service, audio download or paid API is used. The three short cues use
explicit sine/triangle frequencies and envelopes authored for this project.

Sound starts disabled. A valid account-local preference may remember an enabled
choice, but loading, rendering and a synthetic click still create no AudioContext.
Only a trusted click/key/pointer event may resume the context. The real settings
toggle enables the feature; navigation and enabled action controls emit one cue
for that user event. The same event object cannot be played twice. A muted,
hidden or disposed controller suppresses pending resume work and stops its voices.
At most four short UI voices exist simultaneously, with a peak per-voice gain of
0.035 and duration no greater than 120 ms. This does not claim a listening loudness
measurement or device audio certification.

The preference uses the existing account-scoped `pref`/`setPref` owner and stores
only `ui-audio-v1`, outside character saves. A failed write leaves the session
choice active and is shown in settings; muting always silences immediately even
when persistence fails. Malformed/future preference versions default to silence
without being overwritten by a read. API absence, device errors or resume refusal
cannot reject a gameplay operation. Game code never waits for sound.

There is no change to Save V8, DB3, OPT6, gameplay actions, rewards, time or RNG.
The bounded source tests cover opt-in and gesture refusal, duplicate events,
pending-resume cancellation, voice limits/cleanup, unavailable audio APIs, quota
failures and complete seeded game-state parity. Browser integration is a separate
gate on the frozen candidate; mocks do not establish real device sound.

`R4-19-18` combat sound remains open. A bounded UI voice pool is not a substitute
for a canonical combat root-event sound mapping. `R4-19-16` likewise needs a real
successful-breakthrough receipt before once-per-receipt animation is certified.

Web Audio API reference used for context resume, scheduled oscillator lifetime
and gain envelopes: <https://www.w3.org/TR/webaudio/> (read 2026-12-11).
