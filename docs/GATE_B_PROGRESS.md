# GATE B – Core Breakthrough checkpoint (2026-12-09)

## Source
- Base: `7812e201be6e299fb292b447c17b450c246d514f` (regression fix).
- Development branch: `feature/ascension-gates`.
- Status: **IN_PROGRESS; no production promotion**.

## Verified before this checkpoint
- Previous feature branch `758fc47a`: GitHub Actions 121/128, 7 failures.
- ChatGPT-authored fix `7812e201`: Node 135/135 PASS locally; GitHub Actions PASS (CI run 48308301150).
- Build: 74 assets locally.
- Guided natural economy: 20/20 365-day scripted scenarios, five difficulties, two builds, two seeds. No resource grants. Players use actual `calm` action to satisfy foundation/resolve gates. Reached stage IDs 22–24, not endgame.
- Unguided legacy AI strategy stops at stage 1 under new Dao preparation gates; this is a script limitation, not evidence of no gameplay path.

## Defects corrected
- Prior tests for free minor advancement updated to verify exact stone cost and RNG preservation.
- Prepared fixtures explicitly meet the newly required resolve threshold.
- Auto breakthrough can execute the guaranteed eleventh attempt after ten valid failures, provided all hard requirements and reserves are met.
- Cultivation UI displays missing foundation/preparation conditions and pity status.
- New tests verify genuine calm-based recovery and that pity never bypasses mandatory pill or stone reserve.

## Remaining to close GATE B
- Full browser E2E at latest HEAD, mobile/PWA device QA, improved natural economy coverage at endgame.
- Validate UX with real player choices and automate only intended requirements.
- Confirm compatibility/migration from old character states on a real beta preview (no write to stable).
- GATE C / D / E remain unimplemented.
