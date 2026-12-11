# Tu Tiên Phi Thăng — Site Master R01–R20

## Release boundary

Verified release candidate: **0.4.26** (`0.4.26-site-master-20-r2`), exclusively for the existing official Site. The prior live runtime is 0.4.25 (`fc9727e3ab01b19f4d00417c7369ccd2c8a9301c`). The working baseline is `689dda1468e74ea103f060f2429226551e022aa0`. GitHub main, Beta, STABLE and Vercel are outside this publication. No player account was used for QA.

The original Master specified target counts, but many records were still design-only. The release authors concrete records with valid item/source/recipe/event references. Quality variants do not multiply IDs. Existing IDs, legacy routes and already earned unlocks are retained.

## Acceptance map

| Package | Implemented behavior | Primary evidence |
| --- | --- | --- |
| R01 — Source and baseline | Verified Site baseline, resolved local imports, immutable old save/gameplay fixtures | Build preflight, full test log, `MASTER_20_RUNTIME_AUDIT.json` |
| R02 — 300 stats | Bounded modifier ledger, aliases, DAG, owner separation, actual combat/cultivation/profession consumers | `master-stat-power`, `master-scheduler`, `master-owner-economy`, `master-campaign` tests; stat consumer audit |
| R03 — Combat power | Four real 60-second DPS scenarios and survival; per-realm calibration, whole-team delta and state-sensitive cache | `master-stat-power` tests, independent owner-equipment regression |
| R04 — Battle | At most 20 living/reserved units; shared effect limits, stable roots and reward receipts; permanent progression gates | `sites-master-combat`, squad and immutable gameplay tests; browser 20-unit run |
| R05 — Shared upgrade commands | Manual/quick/AUTO/offline share transaction rules; expected revision, receipts, budget, reserves, bounded work and cancellation | `master-quick-transactions`, `master-scheduler`, real budget UI/reload smoke |
| R06 — Main UI | Five mobile tabs, six main stats with details, global team power, 5-column enemy grid, readable owner controls | Real visible layout at 360/390/768/1366/800 landscape, touch targets and runtime button checks |
| R07 — Equipment | 38 character slots; owner slots; 16 real upgrade operations; atomic transfer and highest set tier | 1,257 item IDs, 992 gear; `master-owner-economy` tests |
| R08 — Skills | 600 unique records including legacy skills; eight mechanisms; owner-specific slots, XP, refinement and resources | `master-skills-runtime` and battle tests |
| R09 — Cultivation pills | 30 stable IDs, 180 grade combinations, same-realm gates, five fixed doses per level, poison/resistance and one crit stream | `sites-cultivation-pills` and `sites-cultivation-pill-engine` tests |
| R10 — Pets | Six slots, paid growth/bloodline/stars/evolution, bounded contribution and own gear | Owner lifecycle, payment/replay and combat tests |
| R11 — Puppets | Six slots, energy/durability consumption, repair and active-skill costs | Owner lifecycle and trigger tests |
| R12 — Spirits | Six slots, soul and carry, one root trigger, shared link cooldown | Owner lifecycle and shared-skill tests |
| R13 — Artifacts/formations | Four slots each, paid fuel, exact expiry scheduling, highest shared aura | Owner tests and engine partition parity |
| R14 — Traits and meridians | 20 meridians (12 main + 8 extraordinary), rooted prerequisites, real physique progress and stat sources | Trait/reserve/save and stat tests |
| R15 — Eight professions | 24 tool slots, 1,157 recipes with actual inputs/time/fees, escrow/failure/claim, bounded market spread | `MASTER_ECONOMY_SIMULATION.json`: days 1/7/30/90 and 8,172 grade quotes |
| R16 — World and sects | 55 areas, 10 sects, 110 combat trials; existing world access retained | Runtime FK audit, campaign and systems tests |
| R17 — Story | 11 chapters, 220 main + 330 side quests, 200 NPCs; acyclic prerequisites, real objectives, once-only rewards | `master-campaign`, `sites-master-progression` and real NPC-dialog/reload smoke |
| R18 — Art | Dedicated installed skill, 32 new optimized WebP files, complete active-ID registry, SVG fallback and on-demand image cache | Asset manifests, 14 asset tests plus cache tests, skill forward QA |
| R19 — Persistence/offline | Save 8 / DB 3 / optimization 6; exact original preserved on first write, future-version fences, leases and atomic receipts | 16 real IndexedDB scenarios, golden fixtures, scheduler/retry tests |
| R20 — Release QA | Full source tests, Worker verification, browser interactions, measured 20-unit performance and checkpoint readback | Final test/worker/browser reports, release checkpoint and exact runtime commit |

## Measured limits and interpretation

The reference browser is Cloud Chromium on a desktop host. Responsive checks use actual CSS viewports in visible iframes; they are not physical-device tests. The final warmed 20-unit measurement observed p95 **16.8 ms**, maximum **200 ms**, battle-step p95 **0.6 ms**, and full-view rebuild maximum **16.2 ms**. Both earlier slower measurements are retained in the browser report. This is not an across-device frame-rate guarantee.

The 16 IndexedDB cases use two independently imported clients in a synthetic account scope with BroadcastChannel disabled. They test writer epochs, transaction aborts, future saves and exact preserved copies; they do not claim an actual browser-process crash or two separate OS processes.

The day 1/7/30/90 balance experiment is a matched eight-profession production policy at a fixed late-game state. Output book-value increases are 6.07%, 5.32%, 5.26% and 5.21% after paying for new tools. This is not a whole-game realm-progression acceleration certificate or a guarantee for every build. The original global 35% realm-progression goal was a proposal without a defined ordinary-supply reference policy.

The art registry has **3,591 bindings**, not 3,591 unique illustrations. The new pack has **32 unique WebP files**, derived from **17 generated masters**, totaling **1,412,468 bytes** at runtime. Glyphs and role portraits are intentionally shared. Two inherited Site backgrounds retain their previous bytes and were not re-licensed by this update.

## Recovery

Optimization policy 6 is deliberately fenced from old readers. The exact pre-upgrade save envelope is preserved once and can be exported through recovery. Reverting the hosted code does not itself downgrade player data. Any rollback must preserve the current save and use the recovery/export path; do not delete databases or overwrite newer saves with an old backup automatically.

## Publication state

The final full suite passed **702/702**, with zero failures or skips. The compiled Worker passed **3,128 checks** over **230 shipped assets**. All 20 native enemy buttons measured at least **45 × 80.72 CSS pixels** at the 360px iframe viewport after the grid spacing correction. Final source, publication IDs, runtime SHA-256 and Drive checksum readbacks are recorded in the release checkpoint after publication. This document describes acceptance coverage and does not itself assert that deployment has already occurred.
