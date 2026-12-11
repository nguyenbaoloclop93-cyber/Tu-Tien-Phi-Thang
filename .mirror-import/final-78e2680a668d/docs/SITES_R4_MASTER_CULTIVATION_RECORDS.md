# Master cultivation observation integrity

Task: SITE-R4-CULTIVATION-RECORDS-01. Base: `050db89d6a1aa706c4e8124d13b5f7376e2ef5b0`.

## Reproduced problem

A character accepted by `readSave` with Master `qi_crit` or `qi_crit_mult` and an enabled Phàm Giới namespace could not advance cultivation. The engine already emits `master:<chance>:<bonus>` as the critical-roll signature, while both the observation writer and saved-record validator accepted only pill signatures. `advance` raised “Chi tiết bạo kích tu luyện không hợp lệ.” Controls with no Master bonus or no observer advanced normally. This is a reproduced engine exception; no loss of persisted player data was demonstrated.

## Change

One shared validator now accepts the exact existing Master producer contract: canonical integer chance 5–50 and bonus 50–150. Existing absent signatures and the historical pill signature format remain readable. The same check is used before a live observation mutates records and when reading saved records. Unknown namespaces, extra components, noncanonical Master numbers and out-of-range values remain rejected. Same-second contradictory results under the same signature remain rejected.

No cultivation rate, critical chance, critical bonus, seeded roll, reward, cap, breakpoint or time formula changed. No namespace version, Save V8 field, DB3 store, catalog ID or historical golden fixture changed. Observations remain optional and do not create historical earnings.

## Evidence

The exact final ten-case test file produces 1 pass and 9 failures on the clean base commit. On the candidate, all ten pass as part of 108 affected regression tests, with zero failures or skips. The suite checks online/offline partition equivalence, reloads within a second, Master expiry, pill expiry back to Master, rate-only pills, automatic novice breakthrough, unchanged gameplay with/without observation, strict saved-record validation and same-second contradiction guards. Input saves are validated before the relevant operations.

`git diff --check` and the changed module's syntax check pass. Full integration, build, Worker and browser gates are performed on the later integrated release; this component report does not claim those gates.

## Compatibility and rollback

Current records without a signature or with a pill signature are preserved byte-for-byte by the reader. Newly successful observations can retain the Master signature that the engine was already generating. The old reader rejects that signature, so a rollback must retain this reader correction together with the previously required story-v2 reader. Do not reset, strip or downgrade player records to make an older build load them.
