# Âm thanh chiến đấu từ journal đã commit

Task `SITE-COMBAT-AUDIO-CONSUMER-01` implements the bounded presentation consumer for `R4-19-18`. Base source is `b9e9f590aebb08f9fe7b8e308f04959ce9ce21a3` (R16). It depends on the existing version-1 combat journal and the reviewed R16 AUTO item owner. It changes no combat, scheduler, economy, storage reader/writer, catalog, reward or save schema.

## What is implemented

Settings now have an independent **Âm thanh chiến đấu** control in the existing audio panel. Its account-scoped preference is `combat-audio-v1`, using the same strict `{version:1,enabled:boolean}` contract and confirmed `setPref` read-back as UI audio. It is absent/default muted. The existing `audio-v1` preference and the three UI earcons are unchanged.

Both channels share one AudioContext, master gain `0.035`, and **four active oscillator voices total**. Each combat root selects at most one short original sine/triangle token. The fifth concurrent voice is discarded without a queue. Muting a channel stops/disconnects its voices and keeps the other channel's preference and voices. Muting both, hiding the page, pagehide, freeze, signout or disposal releases the context and every voice. A failed audio API is contained in the presentation layer.

There is no AudioContext construction or resume from initialization, rendering, stored preference, raw-slot read, synthetic/untrusted click, simulation, or journal observation. A channel can be armed only in the existing synchronous trusted-primary-click capture handler, before asynchronous gameplay dispatch. Stored/remote enablement still needs a trusted gesture. Pending resume queues no sound. When resume completes, the app re-baselines the journal already present in the selected character.

## Producer meaning and root identity

The consumer uses `validCombatEvents` from the real producer, not text logs or UI counters. Root identity remains the producer's JSON tuple of character, battle receipt, kind and ordinal. The observer keeps a serial high-water mark and a bounded per-battle identity set, and handles the optional journal before its first root. One action containing several casts/effects produces one selected earcon, and empty roots are silent.

The nine existing cues are `strike`, `critical`, `skill`, `status`, `heal`, `dot`, `item`, `phase`, and `spawn`. The sound selection priority is an explicit UI policy in `combat-audio-tokens.js`. **Strike means an admitted attempt, including a miss.** Critical does not establish HP loss through shields. Status/heal are bounded producer hints. No death, target or per-hit damage event is inferred. Original procedural tone definitions and provenance are recorded separately; there are no recordings, copied samples, network audio requests or random waveform choices.

## Commit and lifecycle boundaries

The sole `observe()` call in the real app is after successful `await settleSlot(...)` and `remember(r)`. A rejected writer draft never reaches the observer. The pre-transaction observer checkpoint must still match at the commit boundary. A route change or readiness/lifecycle reset while the transaction is pending makes its resulting audio ineligible, even if the user returns to the combat route before the transaction resolves.

The app establishes a silent baseline for selection/takeover of the same slot, initial load, a changed character, import, explicit recovery, reader-recovered results, read-only/raw spectator updates, route changes and lost writer rights. Imported journal rows retain their historical `characterId`; only subsequent current-owner rows can sound. Explicit recovery can legitimately reproduce an old root identity later; the reset is local presentation state and does not edit the save.

Playback requires an armed combat channel, open session, selected writable character, visible combat route, no modal and no paused combat presentation at both sides of the commit. Offline/harvest/recovery and an existing offline run are suppressed. A settlement or battle elapsed delta above **1500 ms** is baselined. This conservative freshness ceiling is a UI drop policy around the existing one-second app tick, not a new gameplay interval, offline formula or engine limit. A normal twenty-actor commit can contain more than four roots; it still produces no more than four concurrent voices. Delayed/bulk histories, bounded-journal gaps, stale revisions and invalid/future journals are silent. Suppressed and capacity-dropped observations are never replayed when the channel later becomes ready.

No observer cursor, acknowledgement, waveform, context state or preference is stored on the character. SaveVersion8, DB3, all journal IDs, unknown fields, RNG, inventories, HP/MP, cooldowns, receipts and rewards remain owned by the existing game transaction.

## Verification and honest limits

- New focused suites: **26/26 PASS**. They cover shared capacity, independent mute, trusted-gesture negatives, pending resume, strict/future/oversized preferences, account scope, root deduplication, stale/gapped histories, real imports and completed roots, and whole-state online/offline parity for one and twenty actors.
- The actual app source is executed in a VM harness for nine new handoff tests. The real `settleSlot`, strict reader and selected app functions run; a clearly identified memory writer supplies atomic commit/abort and recovery/import handoffs. These tests verify commit order, failed drafts, same-slot reload, route races, lifecycle resets, read-only reads, pending resume, and full envelope/state parity. **They are not an IndexedDB or real trusted-browser-gesture claim.**
- Existing UI audio and actual VFX app handoff: **19/19 PASS**, with original settings/gameplay goldens retained. The panel callback still patches only `[data-ui-audio-panel]`; both sets of controls retain node identity and the unrelated difficulty form keeps its draft, selection and focus in the DOM ownership harness.
- Related producer/fixture suites bring the executed affected total to **85/85 PASS**: the 68-test affected run plus the correctly named 17-test AUTO item/fixture run. Lint verified **387 modules / 1265 relative imports**. No broad build or full integrated suite is claimed by this component; those belong to the assembled release.
- An initial new-test run was **16/17** because a fixture assumed its first admitted attack killed the wolf. The fixed seed actually missed. The test now explicitly verifies that the missed attempt can sound and advances through real owner actions to the finishing root. No runtime or gameplay field changed to satisfy that test.

Actual browser AudioContext construction/resume/start, real trusted clicks, actual IndexedDB receipts, mobile layout and physical audible output are **not executed/certified by this Node component**. The browser handoff below is pending the source-bound integration environment. No Site update or deployment is performed.

## Integration and browser handoff

The parent release must regenerate its normal JavaScript/cache inventory for the two new UI modules. This component does not change boot/release metadata, service worker, generated manifest, Worker bundle, image files or QA browser harness.

Use the existing actual-app audio dashboard with native AudioContext pass-through telemetry. Toggle `[data-combat-audio="toggle"]` with a genuine browser click and observe `[data-combat-audio-state]`; its preview is `[data-combat-audio="preview"]`. The containing patch target remains `[data-ui-audio-panel]`. Test both channels to prove the single four-voice budget; one channel's mute must leave the other's enabled setting intact. A stored enable followed by reload must create no context before a trusted gesture.

For a committed battle fixture, reuse `combatEventCharacter`, `learnCombatEventSkill` and `combatEventBattle` from the committed producer fixture, with a synthetic high-stage character and durable enemy explicitly identified as QA provisioning. At +1000ms the real managed duel has action/pulse roots. An observer invoked before a successful transaction must produce nothing; a late real IndexedDB abort must leave the envelope and audio root count unchanged. Re-read through the actual reader. Compare the complete character/envelope to an independently settled muted control, preserving all RNG and receipts. Include same-slot takeover, route-away/return during a pending writer, imported historical ownership, lifecycle stop/rearm, and a delayed/offline batch followed by a fresh root. The fixture provides verification of these boundaries, not natural progression or audio hardware audibility.

Rollback of this UI component requires reverting its four runtime owners together. It does not require rewriting saves or preferences. The R16 compatible reader and producer remain required for the journal contract independently of whether sound is enabled.
