# R15 — Canonical combat root observations

## Status and scope

This batch implements the missing owner-side prerequisite for **R4-19-18** on
base `c4ce58ba6cabedd644b23d8144f25d8bc236a7d3`. It does not mark combat audio
complete. There is no new audio toggle, mixer, playback hook, preference, UI
consumer, reward handler, release change, or remote push in this batch.

The exact contract in `evidence/R4_SEMANTIC_11_20_R3.json` requires at most four
simultaneous voices, root-event deduplication, mute, no timing coupling, an
independent combat toggle, and presentation derived from committed state. It
depends on R4-19-17. Preferences remain UI-local. The user authorized a small
canonical event prerequisite when existing event ownership proved insufficient.

## Why the existing fields were insufficient

`evidence/r15/COMBAT_ROOT_EVENT_BASELINE.json` records an actual synthetic
character-plus-pet battle on the unchanged base:

- At 600 ms, the character and pet each cast a managed skill within the same
  action root. There are two cast counters and one effect budget.
- At 900 ms, an enemy action replaces the budget. At 1000 ms, the scheduled
  pulse replaces it again with an empty budget, while both cast counters remain.
- A 1000 ms advance and the same advance split at 1/137/600/900/999/1000 ms
  produce the same complete character hash.

`battle.receipt` identifies a whole fight. `masterRuntime.casts` aggregates skill
counts, `effectRoot` is a mutable admission budget, and `ownerRuntime.roots`
receipts companion-resource triggers. None supplies a complete durable mapping
from each executed skill to its original action. Translated combat log strings
are not parsed or used as identities.

## Owner contract

`dist/game/combat-events.js` observes the existing synchronous combat owner.
`withCombatRoot` establishes a transient `WeakMap` scope, runs the original
body, and appends a receipt only after successful return. The existing slot
transaction then commits gameplay and this optional metadata together. Nothing
marks an unfinished root in the save.

| Root kind | Authoritative entry point | Stable ordinal | Included work |
| --- | --- | --- | --- |
| `action` | `combat.js` → `decide` | The actual next `actionCount` | Character/enemy action; automatic pill; companion, trigger, counter, AoE and relic effects; enemy support heal after its decision |
| `pulse` | Actual `nextPulse` branch in duel or squad slice | The scheduled pulse time | Legacy DoT/regen; existing managed pulse and summon work |
| `phase` | Actual boss phase-I → phase-II transition | Hostile slot | Existing heal, shift, shield or power phase action |
| `item` | Successful manual in-battle `consume` | The actual next `pills` count | Existing item effect and debit; automatic use stays inside the action root |
| `spawn` | Actual dormant reserve activation | Hostile slot | Existing activation and ready-time assignment |

All existing `beginEffectRoot`, `admitEffect`, action/pulse scheduling, debit,
cooldown, RNG and settlement statements keep their original order. The observer
never calls an admission function, draws RNG, selects targets, grants items, or
advances a clock. The phase warning alone is not a phase receipt. A skipped
action may have an empty cue list. A pulse that only restores passive resources
may also have an empty cue list.

The module keeps these optional namespaces:

```text
battle.combatEvents
journey.lastFight.combatEvents
```

Each value contains `version:1`, the original `battleId`, an increasing
`serial`, the observed `sourcePills` counter, and at most 64 completed `roots`. Each root stores its `characterId`,
kind, ordinal, simulation-relative `at`, actor, unique cue flags and at most 32
distinct `{ownerId, skillId}` managed casts. Its ID is the canonical JSON tuple
`[characterId, battleId, kind, ordinal]`; it does not depend on UI frame count,
the wall clock at rendering, an audio preference, or a generated random value.

The cast annotation is emitted beside the existing managed-cast commit in
`skill-combat.js`, after actual execution. It identifies character, companion
and nested trigger owners directly. Domain and summon strikes can appear under
a pulse with no new cast annotation, because those branches do not perform a
new cast. The cue flags are bounded presentation hints emitted at actual owner
operations, not a complete second damage/healing ledger. Legacy ability names
are not turned into invented catalog IDs.

The last 64 receipts are retained in ascending serial order. Eviction does not
reuse source ordinals. An older reader may advance the existing combat counters
while preserving this unknown namespace; later observed roots use the actual
new counters. There is no pending flag that can lock an older reader's combat.

`sourcePills` is updated from the actual battle counter after a root completes.
Item ordinals are bounded inside the journal. When the enclosing record has a
pill counter, the observation may lag it but cannot exceed it. Legacy Master1
completed fights do not have a pill counter; their original fields stay intact,
and the journal retains its own bound. Thus a successful manual pill followed
by legacy retreat still roundtrips, and an older reader can advance a pill
counter while preserving an earlier journal without making the save invalid.

Normal settlement copies the journal into `lastFight`. A decision that itself
ends a fight finalizes its last root into the newly created `lastFight` after
the owner returns. A duplicate already-paid battle never replaces the earlier
fight's journal. Preview simulation battles and pre-contract battles without a
receipt-backed turn owner do not receive new metadata.

## Save and import boundaries

Save V8, DB3, OPT6 and cultivation ruleset `beta-a69dd2d` remain unchanged.
Absent namespaces are accepted. The active-battle and completed-fight readers
validate the optional journal's version, bounds, ordering, unique identities,
actor slots, source ordinals, catalog skill IDs and cues. Unknown fields in a
supported journal or retained receipt are preserved.

Import creates a new character ID through the existing storage owner. Historical
receipts keep their original `characterId` and IDs. New roots bind to the
imported character's current ID; history is never rewritten to imply it happened
to that new character. A future consumer must therefore check both its current
character and the receipt owner before playback.

Version 2 or newer in either optional namespace throws `NewerSave` before
migration or Beta compatibility handling. Primary, `selectCopy`, import preview
and import-copy paths refuse it without an older-backup fallback. No journal
acknowledgement or playback state is written to player data.

## Verification

`evidence/r15/COMBAT_EVENTS_TARGETED_TESTS.log` records **92/92** passing tests,
including 21 new combat-event cases and the affected managed-skill, combat,
legacy-resource, battle-record, save-boundary, offline and immutable Site/Beta
golden suites. They ran sequentially to avoid competing with the separate R14
browser freeze.

Seven full-character SHA-256 goldens were captured on the unchanged base before
runtime editing. The fixture is `tests/fixtures/combat-events-r15-baseline.json`.
Their original hashes and serialized byte counts remain intact. Tests first
assert valid new metadata, then project only `battle.combatEvents` and
`journey.lastFight.combatEvents`; every pre-existing gameplay field remains in
the oracle. The scenarios cover managed character/pet casts, domain and summon
pulses, manual item use, boss phase/support work, 20 native hostiles, and actual
victory/reward settlement.

Additional direct execution checks cover:

- Multiple targets and after-hit response casts sharing the originating root.
- Support healing sharing the enemy action; separate phase and reserve roots.
- Automatic and manual item ownership, and rejected use leaving no event.
- Legacy Master1 manual-item completion and an older reader's unobserved pill
  advance with a preserved journal, including rejection of an invalid bound.
- Arbitrary frame partitions, JSON reload, repeated timestamps and bounded
  history after eviction or an older reader's unobserved advance.
- A root ending a battle, and rejection of paid-fight replay.
- Import preservation, new-character ownership, unknown fields and strict
  malformed/future metadata refusal.
- A synthetic failed slot transaction exposing no journal, followed by a retry
  committing gameplay and observations once through the real `settleSlot`.

The last test uses a controlled transaction adapter. It does not certify a
browser IndexedDB abort, browser playback, WebAudio concurrency or acoustic
output. Full integration/CI, browser source binding and performance measurements
remain release-owner work. `SITE_COMBAT_EVENTS_R15_QA.json` binds the tested
source bytes, fixture and evidence files.

The full integration exposed two campaign tests that generated a new R15 fight
and then removed only its parent `lastFight.receipt` to imitate historical data.
Keeping a journal bound to that removed receipt correctly failed validation.
The pre-R15 owner at `c4ce58b` creates a completed-fight object without this
journal. The historical fixture now omits both receipt fields while retaining
every gameplay field and all original campaign fallback/dedup assertions.
An additional negative regression confirms a current journal with a missing or
replaced parent receipt still fails the unchanged strict reader. The focused
campaign/combat/QA-fixture run passes 30/30; its pre-fix reproduction and final
log are retained under `evidence/r15/COMBAT_EVENTS_CAMPAIGN_*.log`. This is a
fixture correction; no runtime, migration or validator was changed.

## Isolated browser handoff

`qa/r15-combat-events-browser.js` exports
`R15_COMBAT_EVENTS_GROUP_COUNT = 4` and
`runR15CombatEventsBrowserGroups(ctx)`. It uses the same explicit synthetic
dashboard context as R14: `cfg`, `check`, `assert`, `equal`, `wait`, `s`, `e`,
`statsModule`, `settlement`, `rpc`, `rawPut`, and `openDB`. Combat modules are
imported from `cfg.base`; no production account is selected by this module.

The four groups exercise actual IndexedDB whole/split settlement and canonical
cast owners; injected late operation-receipt failure with real rollback and
retry/dedup; completed/current and legacy item roots with second-document reload
and paid-fight replay; and import ownership plus future active/completed primary
refusal. The import group also checks future-version precedence over the Beta
catalog guard. The fixture identity normalizer rewrites only character/fight
identity references, first verifies the original root ID tuple, and keeps every
gameplay field for the whole-character comparison.

Two Node fixture checks validate the harness's actual owner branches and the
normalizer. They are recorded in
`evidence/r15/COMBAT_EVENTS_BROWSER_FIXTURES_NODE.log`. The browser groups have
not been run by this batch. The release owner must serve the module through its
QA-only route, compose four groups, bind the module hash in source metadata,
and execute the groups after integrating the canonical owner commits. No main
browser harness, runtime app hook, release file or audio component is changed
by this handoff.

## Remaining R4-19-18 acceptance

The next presentation batch can consume these committed receipts. It must use
an independent default-muted UI-local combat preference and a trusted gesture
before WebAudio. It must baseline on load/import/character/route/offline changes,
deduplicate by the canonical root identity, ignore empty/old roots, discard
backlogs and gaps, and cap concurrent combat voices at four. Muting or failure
must leave all gameplay/save/RNG/time fields unchanged. Those consumer and
five-effects/four-voices browser checks are not claimed by this prerequisite.
