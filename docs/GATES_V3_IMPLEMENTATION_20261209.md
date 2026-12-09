# TU TIEN PHI THANG – GATES V3 CHECKPOINT (2026-12-09)

## Status and safety
- Branch: `feature/ascension-gates`. No merge `main`, no deployment to primary beta, no changes to old ChatGPT Sites STABLE.
- Stage IDs remain 0–40, realm levels remain 1–60 for each of 10 realms, capped at 600. `saveVersion=5` unchanged; all new fields in Dao are **optional** with validation. No retrospective challenges imposed on completed past levels.
- GATE B: regression fix previously validated GitHub CI PASS, 135 Node tests PASS, 20 natural 365-day runs. It remains open for browser/manual release acceptance.
- GATE C: first playable implementation of four Dao-heart choices and meaningful meditation/fight bonuses; path switching limited by 7-day clock and stone cost.
- GATE D: first playable implementation of four inner-demon types; 3-step choice-based confrontation; wrong choices add demons; retry is possible; permanent stat reward first clear only; save validation.
- GATE E: 10 thematic ascension trials, with 3 phases each and realm-specific threshold/choices. Realm progression at levels 60 requires corresponding completed trial. At realm 10 level 60, final trial awards a completion flag without opening Tiên Giới or advancing past 600. Current implementation uses deterministic choices and Dao thresholds. Full boss battles, alchemical rituals and multi-wave thunder combat are **not yet implemented**; do not claim the design's deeper trial mechanics are fully complete.
- GATE F: additional Dao-heart user tab, inner-trial actions, ascension panel in Cultivation, status indicators; PWA precaches two new game modules.
- GATE G: fixture compatibility, invalid-save tests and 20 natural runs each 365 days with real Dao meditation and trial actions. Natural runs reach intermediate stage IDs 22–24. An additional pair of guided no-grant NORMAL runs (basic/cultivator) spans 1,095 days, reaches stage 40 level 60, and completes all 10 trials. This is not evidence of endgame balance on all five difficulties, build diversity or human strategies. The guided strategy also sells ordinary unprotected surplus equipment via the game API when the bag fills.
- GATE H: 146/146 Node tests PASS locally; 76 assets built. The previous GitHub Actions run on 8d6c011 PASSes 54 existing Chromium checks with zero console errors. An additional real Chromium interaction test now covers Dao-heart choice, demon confrontation, trial completion and 320px UI but has not yet passed independent GitHub CI. Physical device QA remains to verify.

## Existing source
- `dist/game/heart-trials.js` – Dao-heart state, pathways, demon trial validation.
- `dist/game/ascension-trials.js` – ten realm trial rules, state transitions, validation.
- `dist/game/engine.js` – progression gate and readiness fields.
- `dist/game/dao-time.js` – meditation and battle-path effects.
- `dist/game/validate-dao.js` – optional extension validation.
- `dist/ui/dao-views.js`, `dist/ui/dao-actions.js`, `dist/ui/views.js`, `dist/app.js` – gameplay UI controls.
- `qa/g8-natural-economy.mjs` – guided natural 365-day regression with no resource grants.
- `.github/workflows/player-beta-ci.yml` – Node/build/natural economy and real Chromium, evidence artifacts.

## Release blockers
1. Run GitHub Actions on final commit and examine browser screenshots. No automatic assertion of PASS until logs/artifacts checked.
2. Browser UI trial/path selection under 320/390/768/1366 widths and real input; Android physical PWA remains not verified.
3. Introduce unique full combat/crafting/tribulation mechanics for major realms rather than relying exclusively on 3-step choices.
4. Extend naturally earned endgame economic simulations and test softlock with varied manual strategy / constraints.
5. Verify genuine V0.4.0 -> beta migration and account identity on staging; standalone beta has no real account service.
6. Release approval required for updating beta primary or STABLE.

## Owner-approved division of responsibilities
ChatGPT designs, authors and fixes game code/tests. GitHub only stores code, commit history and independently checks it (Actions, PR). Vercel hosts/preview-deploys, Google Drive preserves evidence. No GitHub coding agent.
