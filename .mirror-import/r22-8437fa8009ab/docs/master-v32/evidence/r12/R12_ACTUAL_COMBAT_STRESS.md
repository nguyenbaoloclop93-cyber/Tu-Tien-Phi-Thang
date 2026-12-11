# R12 · Actual synthetic combat stress

Source: `db0c07c5b408b8e5ef7af0ae5f424b360879821c`. Status: **MEASURED_WITH_MATERIAL_SCOPE_LIMITATION**; no release or full-feature acceptance claim.

Browser window: 2026-12-11T11:58:47.890000+07:00 to 2026-12-11T12:03:28.688000+07:00 (Asia/Saigon). Six requested windows total270s of simulated time; 271.069s of measured case wall time, plus guards and warmup. Runtime/helper hashes were unchanged in both browser and server checks.

## Results

The figures are actual cloud-Chrome iframe observations at375×812CSS pixels, not physical-mobile performance. CPU is unavailable; engine and render columns below are synchronous elapsed wall work per1second tick, not CPU utilization.

| Hostiles | Window | rAF P50 / P95 ms | rAF callbacks/s | Engine P95 ms | Render P95 ms | Cycles / resets | JS heap start→end MiB |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30s | 16.7 / 33.4 | 18.77 | 8.6 | 59.1 | 1 / 0 | 16.19→19.01 |
| 1 | 60s | 16.7 / 1016.4 | 9.94 | 7.6 | 35.8 | 1 / 0 | 20.67→28.76 |
| 10 | 30s | 16.7 / 1016.3 | 14.46 | 15.7 | 56.0 | 3 / 2 | 30.53→24.39 |
| 10 | 60s | 16.7 / 1016.4 | 11.28 | 14.1 | 43.0 | 5 / 4 | 26.53→34.47 |
| 20 | 30s | 16.7 / 1016.4 | 13.38 | 43.5 | 107.6 | 4 / 3 | 15.47→20.43 |
| 20 | 60s | 16.7 / 83.3 | 16.72 | 25.1 | 97.3 | 8 / 7 | 19.40→21.67 |

Render means generation + DOM replacement + forced layout for each tick; P95 is computed from each combined per-tick sum, not by adding separate percentiles. JS heap is the nonstandard performance.memory API and may be shared or quantized. No retained-memory or leak conclusion follows from endpoint differences.

## Verified scoped behavior

All six cases kept the parent/iframe documents in the foreground, recorded zero hostile-cap breaches, and generated exactly the requested1/10/20 active native cards. The actual spawn/AoE guard observed20 live opponents, then19 after an actual AoE, then19 natives plus1 summoned hostile, with43 valid checkpoints. Full-cap summon attempts did not consume MP or cooldown. The strict-memory-writer settlement guard paid20 unique shares once and retained whole-state equality after same-time settlement, reload, and paid-receipt replay. This guard is not an IndexedDB test.

The10-opponent battle naturally retreats at13278ms (delivered on tick14000); the20-opponent battle retreats at7625ms (tick8000), each at the existing300-action cap. Longer windows use independent seeded copies. The60second20-hostile case is8 cycles, not one continuous60second battle.

## Material visibility limitation

The post-run child document was at scrollTop0. The squad started at797.97px and its grid at855.97px, below the812px iframe viewport; the final grid ended at1223.97px. The helper brings the iframe into the parent viewport but never scrolls the enemy grid into the child viewport and does not assert card intersection during ticks. Consequently this run does not certify visible20-card paint, GPU FPS, or the full UI-performance requirement. It does provide source-bound actual engine, full-DOM generation, layout, rAF, and JS-heap observations.

Four rAF P95 values around1016ms are retained unchanged. No root cause or productionP0/P1 classification has been established. Timing fixtures are glyph-only and contain zero raster portraits. The next eligible correction is QA-only: align the child viewport to the combat grid after each replacement, assert/record intersection, then rerun with new helper hashes while preserving this report.

## Source and artifacts

Raw report: `/workspace/scratch/1f6a0ee39d00/scope-audit/combat-stress/actual/R4_05_20_2026-12-11T05-03-28-969Z_d2140cf8.json`; SHA256 `316bd7244cc371ba45c2b59bbcd3ce4a57fcbaeb8f987ca697aa91b380850d37`; 1280077bytes. Raw report remains unchanged.

Observation JSON: `/workspace/scratch/1f6a0ee39d00/scope-audit/combat-stress/R12_ACTUAL_COMBAT_STRESS_OBSERVATION.json`.

Runtime full-tree digest: `fb05ea809407de74b5ea7aaa7d802740cea4e660e35ca27192b235e5f383e603`; helper digest: `9de9973870bed6c3daf2fea17c54f4059f1a7eb2c53720408c95d0800381611f`.

The full-tree integrity binding has625files: packaged623game files plus generated server/index.js and .openai/hosting.json. Runtime manifest622already contains index.html/sw.js; release.json makes623. This is not a625-game-asset count.

No app/game/runtime/helper/HEAD changes occurred during measurement. The browser activity is closed and the supported preview is stopped. Root may now finalize documentary evidence. R4-20-19 comparative V050 boot/retained-heap targets remain NOT_VERIFIED.
