# Companion material debit — recovered component

The scratch reset removed the original `0082720` object, tests and reports. This is a new reconstruction from verified R8 `c9015d03bc3fc14dd35ce61784fc988395070a06`, with newly executed evidence. It does not claim the original commit or unavailable file hashes.

## Runtime behavior

Eleven existing companion operations now call the shared `optimization/resources.js:debit`. Its preflight rejects locked, starred or supported favorite material before any wallet/lot/progression change; its canonical `take` updates inventory, qualities and pill marks together. Existing prices, unlocks, level caps, RNG and investment observation remain. No reader, schema, ID or default changed.

| Operation / target | Existing cost in valid fixture | Input |
|---|---:|---|
| petBreak / bt_01 | 80 | 1 beastCore |
| petRarity / bt_01 | 90 | 1 beastCore |
| petGear / bt_01:claw | 18 | 1 mat01 |
| puppetUnlock / pp_02 | 171 | 9 mat01 |
| puppetTrain / pp_01 | 35 | 1 mat01 |
| puppetTier / pp_01 | 140 | 4 mat01 |
| puppetRarity / pp_01 | 320 | 1 mat20 |
| puppetGear / pp_01:core | 26 | 2 mat01 |
| formUpgrade / f_batQuai | 50 | 1 mat01 |
| artRefine / na_coKinh | 53 | 1 mat01 |
| artAwaken / na_coKinh | 180 | 1 essence |

## New evidence

- Final baseline: **12/28 PASS,16FAIL**. Candidate: **28/28 PASS**. Affected suites: **103/103 PASS**; no skip/cancel.
- Eleven ungraded positive controls compare complete baseline input/output state, including currency,RNG,HP/MP,inventory,progression,ledger and unknown fields. The new golden was captured before this repair.
- All11 operations reject valid locked/starred inputs atomically; essence also has a valid trades.favorite path:23 protection combinations. Each operation rejects missing currency/material without mutation.
- Actual `brew_essence` production yields2grade2pills with marks5/8. The real companion UI controller and strict memory writer awaken `na_coKinh` for180stones, leaving1grade2mark8 pill and exact investment receipt. Reload/preview remain readable.
- Manual grade4/5 consumption remains allowed. AUTO18awakening uses the same lot owner, records one action and does not replay the same time.

The first reconstructed test draft attempted quality/favorite fields for noncatalog materials; the existing reader correctly rejected those fixtures. Final tests only exercise supported input contracts and retain the reader unchanged. Those invalid fixtures are not counted as runtime failures.

A graded baseline draft could fail the final reader before storage commits. This is distinct from reader-valid locked/ungraded consumption, and neither is described as observed persisted player loss. Actual IndexedDB/browser still belongs to combined recovery QA.

## Handoff

Evidence and hashes are in `docs/master-v32/evidence/companion-material-recovery/RECOVERY_PROVENANCE.json`. This component does not alter release metadata, main, Beta, STABLE, Save8, DB3 or OPT6.
