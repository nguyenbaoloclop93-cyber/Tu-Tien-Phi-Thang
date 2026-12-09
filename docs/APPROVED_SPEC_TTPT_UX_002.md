# TTPT-UX-002 — Tiên Lộ Tân Sinh (APPROVED)

- Approval: explicit owner confirmation in ChatGPT project conversation on 2026-12-09.
- Release target: V0.4.2 Beta, `https://tu-tien-phi-thang-beta.vercel.app/` **only after all release gates PASS**.
- Source: beta production RC4 SHA `88398bc135b3f3297f56778510d7c965d8a29f37`.
- Development branch: `feature/ttpt-ux-002-xianlu`.
- Forbidden: changes to `main`, ChatGPT Sites V0.4.0 STABLE, real user saves, unapproved expenditure, force-push, and production release on FAIL.

## Approved functionality

1. Lightweight Xianxia ink/jade/gold UI, accessible on 320/390/768/1366 px. No new UI framework or heavy raster assets; reduced-motion supported.
2. Cultivation crit probabilities for Luyện Thể through Độ Kiếp respectively 5/6/7/8/9/10/11/12/13/15%; corresponding crit bonuses +50/+55/+60/+65/+70/+75/+80/+85/+90/+100%. Deterministic, frame partition independent and not farmable through reload.
3. Ten introductory Luyện Thể levels require only beginner materials; no cultivation-Qi or stone charge. Expose accurate monster/area sources, drop probability and direct navigation. No unreachable recipe.
4. Short breakthrough success panel, including multi-level summary, no repeated interruptive dialogs.
5. Seven-step beginner guide accessible from top bar, dismissible and reopenable without affecting character progression.
6. Encounter pack cap based on player realm (2 at Luyện Thể to 10 at Đại Thừa); skip visual battle unlocked at Nguyên Anh must simulate real battle transaction, damages, pills and drops. Display itemised rewards after manual battle and non-blocking summary during automatic farming.
7. Continuous hunt remains independent of page navigation; no unintended duplicate fights, items, or online/offline receipts. Rewards increase with actually defeated monster count, bounded chance and diminishing gains.
8. Enemy ordering by rank and stage; visual rank labels with neutral/jade/purple/gold/red and accessible text. Source/difficulty context visible.

## Data compatibility

- Save schema V6 → V7: scale `carry` by 100 because cultivation fractions now use basis-point time-weighted arithmetic. Preserve all character IDs, inventories, money, Qi, DAO state, trades, and actual saved battles. V7 saves must be rejected by old schema readers.
- New guide completion is scoped to user settings, not player economy; no migration needed. Existing in-flight fights allowed with legacy pack limits to avoid corrupting saves.
- PWA remains online-first for new sessions; new code modules explicitly precached with new cache namespace.
- Synthetic test-only characters and users. No production data touched by QA.

## Gates

A. Verified source+scope and branch isolation.
B. Game modules and unit tests (12 new unit/integration tests).
C. UI route/actions, combat simulation and material locator.
D. Save migration and UI state preservation.
E. 20 x 365-day guided natural scenarios + two 1095-day full-level paths. Adapt scripted player strategy to hunt material when beginner gates require it; never grant currency or materials to economy scenarios.
F. Mobile/tablet/desktop Chromium acceptance, guide, source buttons, popup, skip, PWA, performance budget.
G. GitHub Actions exact commit, all jobs PASS.
H. Vercel Preview exact SHA; only then deploy to beta-production if approved conditions pass.
I. Post-release HTTPS, module parity, Vercel runtime checks and Drive checkpoint, with rollback target previous RC4 deployment `dpl_E2xkWqTK1GugLeKkFfv5h5TxTJJw`.

## Out of scope

Account sync/backend rewrites, new monetisation, STABLE/main, real-data mutation, new big art asset downloads.
