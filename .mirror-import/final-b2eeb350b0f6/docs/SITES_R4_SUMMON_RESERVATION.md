# Summon capacity before payment

Task: SITE-R4-SUMMON-RESERVATION-01; R4-04-17. Base: `78370c40b8357c69716cdc3082459953cfe67a97`.

## Verified contract and defect

R4-04-17 requires a slot reservation before casting and no debit when slots are full. All fourteen current summon skills are mixed summon/shield skills. Previously the runtime selected and paid for the whole skill before its summon effect checked capacity. A full queue could therefore consume mana, secondary resources and cooldown, grant skill XP and apply only the shield. It also ignored the battle's frozen lower hostile cap and treated dead native hostiles as occupied slots.

The final regression suite starts from reader-accepted fixtures, learns catalog skills through the real purchase/equip handlers and uses the actual Master action implementation. It also checks the real combat scheduler against an ordinary-action control. Full queues and progression prerequisites are provisioned synthetic states; this is not evidence that natural progression reaches every fixture immediately.

## Runtime change

Eligibility now excludes a summon skill when its complete summon allocation cannot fit. AI can select its next usable skill or the existing ordinary fallback. Cast start checks capacity again and reserves it before consuming the effect budget, mana, secondary resources, cooldown, charge, XP or cast receipts. No-slot rejection skips the mixed shield as well; it does not provide a free partial cast.

Reservations exist only for the synchronous cast in a WeakMap. Nested effects count pending slots. A reservation is consumed as its summon is materialized and any remainder is released on every exit, including rejection by the effect-root budget. No reservation field is serialized.

The existing global limit of eight summon entries remains. Friendly living actors remain capped at twenty. Hostile living actors plus reservations use the battle's frozen `capSnapshot`, with an absolute limit of twenty. Dormant living native opponents still occupy slots; dead native opponents do not. Dead summon entries continue to use their existing runtime entry until normal cleanup removes them, preserving the array bound.

## Save compatibility

No Save V8, DB3, namespace, catalog ID, purchase cost, damage, cooldown formula or reward was changed. The save reader is deliberately unchanged: a historical accepted battle already above its lower frozen cap remains readable and can finish, while further summons are refused. No actor or player progress is erased to force such a battle under the new eligibility rule.

## Evidence

- Exact final eight-case suite on the clean base: **1 pass, 7 failures**.
- Candidate affected regression suite: **49/49 pass**, zero failures or skips.
- Covers four player summon skills, secondary payment, last available slot, alternative skill selection, 19 hostiles plus one summon, a lower frozen cap, historical over-cap saves, dead/dormant units, reservation release and actual combat-scheduler fallback.
- Changed-module syntax and diff checks pass.

Full combined Node, build, Worker and browser gates run on the later integration commit. This report certifies the bounded component behavior and does not independently certify all R4 combat features.
