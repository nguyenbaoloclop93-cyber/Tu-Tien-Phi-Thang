# GATE H – V0.4.0 STABLE migration, PWA offline and browser performance

> Cập nhật sau phát hành 10/12/2026: Chủ dự án đã cho phép Preview và Beta; Gate H–I đã PASS tại runtime e8d5584. Các dòng giữ deploy trong tài liệu này ghi trạng thái lịch sử trước quyền mới. Xem [báo cáo phát hành](RELEASE_TTPT_EXP_002_R2.md) và [checkpoint hiện hành](../CHECKPOINT.json).

## Consolidation update — 2026-12-10 (Asia/Ho_Chi_Minh)

The historical report below describes the original V5/V6 QA branch. The consolidated suite targets the current `SAVE_VERSION`, preserves EXP001 V2 and UX002, and explicitly verifies the V6→V7 carry conversion (`oldCarry * 100`) exactly once. Future schemas are rejected without fallback or replacement of existing slots.

The synthetic fixture is retained byte-for-byte from `qa/gateh-qi-v6-integration` commit `384453c6e5d645ac8150d268e1c4c964fff48e99`, blob `d38a2b531595e765c22b1a6a261d94a23ac651f0`. It contains no player data.

Additional checks cover MAX_QI across V4/V5/V6/V7, carry precision boundaries, migration input immutability, backup recovery, distinct imports and exact current/backup preservation before IndexedDB migration. The browser suite selects the imported character and checks actual route headings (`cultivate`, `dao`, `combat`, `bag`, `professions`) at 320/390/768/1366px. The former `inventory` and `trades` hashes were invalid routes and have been replaced. The offline test accepts the documented 503 locked page without assuming that a playable app node exists.

CI now includes `development/consolidated-source`; `vercel.json` disables Git-triggered deployments. Test results are generated into `qa/results` and must be tied to the final reviewed commit. Neither a migrated test fixture nor the legacy suite name certifies a new release or physical Android testing. Release gates H/I remain subject to the owner's current no-deploy instruction.

## Historical V5/V6 report (retained as provenance)

**Scope:** isolated QA only. Production beta, V0.4.0 STABLE, player records and `main` remain untouched.

## Verified source provenance

- V0.4.0 original approved archive: `Tu-Tien-Phi-Thang_V0.4.0_STABLE_20261208-2108.zip`, source commit `23490611fe5b99a2a45ace7baaad6da06a2d6e3c`, SHA256 `fc6b51cd2fd76083ffdba1941a1c096d70936515962d2a9a05a0bc2778748fd0` (matches Google Drive `01_STABLE/MANIFEST_V0.4.0.json`). Old schema `saveVersion=4`.
- V3 source base: `9b5e9e6419ec1dfe11f3b0b38e6f8a0758f71f8c`; V3 schema `saveVersion=5`.
- All test saves are synthetic. No production player records were read or modified.

## Automated test coverage

- `tests/fixtures/v0.4.0-from-stable-build.json`: ten synthetic saves generated using the **actual official V0.4.0 executable** `createCharacter`; stage and currency are test-injected after creation to cover ten old stage indices, not natural high-realm progression. The resulting snapshots have been checked against the new import validator.
- `tests/gateh-real-stable040.test.js`: imports all ten V0.4.0 saves, validates mapping to realm level, currency, inventory, ID, quality, origin, Dao and trade state; exact idempotent re-read; backup fallback; future-version rejection; JSON import makes a distinct new slot ID. No claims about unknown live user saves.
- `qa/gateh-browser.mjs`: isolated real Chromium test on Linux with mobile emulation: installs service worker, verifies V3 assets precached, imports an official-STABLE-derived save into real IndexedDB, reloads and checks data, navigates five gameplay tabs, measures wall-clock timings, simulates cold launch without network, reconnects and confirms data preservation. Timings are *informational* on CI hardware, not evidence of physical Android FPS or battery life.
- `.github/workflows/player-beta-ci.yml`: includes the Gate H artifact and triggers on dedicated `qa/gateh-*` branches.

## Deliberate policy / unverified areas

- Service Worker is intentionally **online-first for app navigation** and returns an explicit 503 network-required page when a new PWA session starts offline. This is a documented product limitation, not a failed data-persistence test. Maintaining offline-first gameplay would require explicit owner decision on security and account verification; no policy change is authorized by this QA task.
- Same-origin IndexedDB cannot automatically move from ChatGPT Sites or beta production host to another Preview hostname. Export/import JSON is required. Cross-origin automatic migration is unverified.
- Preview uses a shared synthetic scope (`bbbb...`) rather than server-verified identities. True account A→B→A and cross-device sync remain unavailable and cannot be marked PASS.
- Existing user-confirmed Android six-item checklist: 6/6 PASS. Cold-launch while continuously offline, heavy 30-minute Android profiling, and independent-device signoff are not covered by that user report.
- Do not promote to beta production or STABLE on the basis of these tests alone.

## Status

- Unit migration regression: verified locally 14/14 before QA branch commit; check exact GitHub Actions run for independent status.
- Chromium / PWA / performance: check CI artifact `gateh-browser.json`; do not claim independent PASS until run succeeds on the exact commit.
- Go/no-go: **AUTOMATED_QA_ENHANCED; LIVE_ACCOUNT_AND_CROSS_ORIGIN_MIGRATION_BLOCKED**.

