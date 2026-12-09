# TTPT-EXP-001 V2 – Approved scope (2026-12-09)

Owner approved one-time execution of gates A–I and automatic Vercel **beta-only** release after exact-SHA independent QA PASS. No modification of `main`, ChatGPT Sites V0.4.0 STABLE, user records, or new paid services.

Scope: (1) accumulate Qi past gate requirements, (2) debit exactly current gate's Qi requirement on success, retain surplus, (3) on failure debit only the configured fraction of gate requirement, (4) repeated automatic breakthroughs under all existing intermediate gates, (5) user-set automatic Qi reserve, (6) deterministic offline gains and replay protection, (7) explanatory UI and surplus metrics. Backlog only: Tu Vi Ngung Tinh, Be Quan Xung Quan, achievements.

Baked-in limits: save schema increments to version 6 to protect cumulative Qi against old-client rollback; version 5 character records migrate losslessly. Qi is BigInt stored as a bounded decimal string (MAX_QI = 10^100−1, technical safeguard); automatic reserve uses a safe integer up to MAX_SAFE_INTEGER. Offline time limits remain the original game rules. Deliberate no changes to login/PWA policy.

Acceptance: manual and automated minor/major transitions and failures use a single ledger, all income sources can exceed level target, old valid saves read intact, auto reserve and threshold/required pill/trials stop correctly, post-release SHA and alias match, no P0/P1. CI, browser, natural-economy and full-progression tests must pass for beta release.
