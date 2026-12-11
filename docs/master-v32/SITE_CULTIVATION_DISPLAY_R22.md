# R22 — Current cultivation rate and ETA display

Task: **SITE-CULTIVATION-DISPLAY-R22**, scoped correction for **R4-18-04**.
Base: `3c4e1b3e9fc7fceacb1513df14fc3ba81e638a70`.

## Observed problem

The canonical engine adds the capped root-affinity/absorption bucket before rounding its base to milli-Qi. Tĩnh tọa and Thiên Cơ previously started from `stats.rate`, so they omitted this bucket. Phàm Giới also omitted active rate/critical pills from its snapshot expectation and ETA.

A synthetic, reader-valid character unlocked `main_lung`, `main_largeIntestine`, `main_stomach`, then `main_spleen` through the real paid `perform` handler. The resulting `root_affinity = 0.004` gave an actual rounded base of **8.311 Qi/s**; the old Tĩnh tọa label showed **8.28**. A grade 3 rate pill applied through `useCultivationPill` then gave **10.227404 Qi/s**, while the old main label showed **10.19**. The original Phàm Giới expected income omitted both the Master multiplier and the pill frame. The initial eight targeted tests produced **3 passes and 5 failures** before any runtime edit.

The historical probe remains labelled with its actual source `0b640e0`. Its seven owners are byte-identical to the new base; a separate literal-base capture was made before editing R22. That immutable gzip contains 15 complete input states and 30 online/offline canonical traces, totalling 225 full states. Stage, stocks, observer state and stress-only ledger/cap/timer cases are documented provisioning, not a claim of natural progression.

## Change

`masterCultivationRate` is now exported. Its body, existing callers and all engine arithmetic remain byte-identical after removing the single added `export` keyword.

The new pure `cultivationQuote` reads that canonical base and the existing `cultivationPillFrame`. It does not roll RNG, advance time, consume pills, update timers, migrate a save or attach data to the character. All three presentation consumers use it. Existing attribution fields remain available separately; the Phàm Giới view shows the sequence from character stats through root/absorption and active pills.

For canonical rounded base `B` in milli-Qi/s, rate bonus `r` in Bps, critical chance `p` in Bps and critical multiplier `m` in Bps, the quote keeps:

- Noncritical milli-Qi/s as `B × (10000+r) / 10000`.
- Expected milli-Qi/s as `B × (10000+r) × (100000000+p×(m-10000)) / 1000000000000`.

This is the existing `1 + chance × bonus` expectation, with fractional pill chance preserved. It is separate from actual seeded cultivation outcomes. Phàm Giới retains its floor-to-whole-milli-Qi period estimate; Thiên Cơ retains nearest-milli-Qi rounding before ETA. Deficits, projected income, ceil division and minute formatting stay in BigInt. The finite Number-valued rate fields are presentation values originating from the canonical bounded stat rate; balances and ETA are not converted to Number.

The displayed expectation is explicitly a snapshot of the current effects. It is not a prediction of later buff expiry, AUTO use, critical events or successful breakthrough. Existing paused, active mining/crafting, novice and final-realm messages are preserved. No cost, chance, reward, carry, cap, offline transaction or save schema changes.

## Verification

- **18 focused tests**, included in **195 affected tests**, all pass.
- All 30 online/offline full-state traces exactly match the immutable pre-edit outputs, including RNG, money, inventory, buffs, carry, receipts, progress and logs.
- Pure rendering is exercised on deeply frozen saves; the quote neither consumes configured AUTO pills nor alters state.
- Active, expired and old-realm pill cases, capped Master effects, fractional critical chance and saved expiry boundaries are covered.
- Zero-rate/paused ETA guards and 500-digit deficit arithmetic are checked. The latter is a helper-domain stress case, not a claim about natural current-gate sizes.
- Original Beta cultivation parity, legacy UI, save readers and offline tests remain passing. No old expected hashes or fixture bytes were changed.
- Lint: **486 modules / 1303 imports**, pass; `git diff --check`, pass.

Independent source/test review: **SCOPED_NO_BLOCKER_FOUND**. The peer verified source/fixture bindings and read the eighteen focused cases without rerunning or claiming browser validation. The reviewed QA snapshot and exact review receipt are retained.

Raw logs remain local. Structured reports contain their hashes and preserve the before-fix failures. The source-bound QA report and owner-preservation proof provide the full bindings.

## Boundaries and integration

This component covers current-effect rate/ETA presentation. The separate 1/7/30-day and investment forecast implementation is unchanged, as verified against all 15 captured setups. No full-feature acceptance or released status is claimed. Browser validation, release cache inclusion for the new module, full integration gates and publication remain with the parent integration lane.

Rollback of this component is presentation-only: no player field was added or rewritten, and the canonical engine remains numerically unchanged. Preserve the existing R15 receipt reader and all pre-existing compatibility fences when assembling a broader release fallback.
