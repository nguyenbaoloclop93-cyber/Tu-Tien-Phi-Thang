# TTPT-QA-MIG-002
Approved 2026-12-09. Synthetic only. No deployment or main merge.
Base 88398bc135b3f3297f56778510d7c965d8a29f37
Gate H ca4e070237a17d5565d366364f8078d75e21cd6c
Existing V4→V5→V6 migration retained; tests cover exact full-object preservation, MAX_QI, backup and future-version refusal, import and browser persistence. CI pending.

## Consolidation — 2026-12-10

V7 precision is now explicitly included: V4/V5/V6 carry converts by 100 once, V7 carry is unchanged, and tests use the current SAVE_VERSION for future-version refusal. The original fixtures and the historical report are preserved. Integration keeps both the existing EXP001 and UX002 browser checks, adds Gate H to the same runner, and enables CI on development/consolidated-source. No deployment is performed by this QA change.

Current audit discovered an invalid-legacy-carry edge case: a fractional legacy carry (0.5) becomes an integer after multiplication and was accepted by post-migration validation. The added regression intentionally requires pre-migration validation. Final passing status must be read from the exact-commit test evidence, not inferred from this report.

