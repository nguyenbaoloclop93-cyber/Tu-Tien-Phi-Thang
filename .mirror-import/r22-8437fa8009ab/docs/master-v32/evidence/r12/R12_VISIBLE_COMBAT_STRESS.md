# R12 · Visible combat grid: actual browser stress

**BROWSER_MEASUREMENT_COMPLETE_SCOPED** on `6b29c76c45fd0a9fb4760f4abde6d8e579cdaeb2`. Six battle windows and two blank controls completed; the source and helper bytes remained unchanged in browser and server checks. No full-feature or release claim.

Time: 2026-12-11T12:14:45.409000+07:00 to 2026-12-11T12:19:56.044000+07:00 (Asia/Saigon). Battle simulation270s; measured battle windows271.397s plus30.260s of blank controls and separate preparation/warmup.

## Visible-grid evidence

A fresh20-hostile preflight passed outside timing with zero engine ticks. During the six cases,3306rAF samples checked parent iframe bounds, child grid/cell bounds, clipping and CSS visibility. All270rendered ticks additionally checked cell corners/centers for occlusion. The minimum fully visible native counts were1,1,10,10,20,20; no guard failed. The20-card grid occupied childY217.97–585.97px inside its unobscuredY60–744px region. The captured20/30s image shows all20cells while the case was running at tick8, cycle2.

| Hostiles | Window | rAF P50 / P95 ms | rAF callbacks/s | Engine P95 ms | Render P95 ms | rAF guard P95 ms | Cycles / resets | JS heap start→end MiB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30s | 16.7 / 33.4 | 16.23 | 3.9 | 22.0 | 0.80 | 1 / 0 | 19.18→20.12 |
| 1 | 60s | 16.7 / 1016.4 | 9.08 | 10.6 | 58.2 | 1.70 | 1 / 0 | 14.90→18.39 |
| 10 | 30s | 16.7 / 1016.4 | 10.40 | 7.7 | 31.3 | 0.80 | 3 / 2 | 20.28→18.95 |
| 10 | 60s | 16.7 / 1016.4 | 11.45 | 8.2 | 43.9 | 1.00 | 5 / 4 | 21.22→31.38 |
| 20 | 30s | 16.7 / 1016.3 | 13.99 | 59.0 | 164.7 | 1.90 | 4 / 3 | 15.43→26.94 |
| 20 | 60s | 16.7 / 1016.4 | 13.91 | 14.9 | 40.2 | 1.70 | 8 / 7 | 29.37→25.21 |

The reported engine/render costs are synchronous elapsed wall times per1second game tick, not CPU utilization. RenderP95 comes from each combined generation+DOM+layout sample. Alignment and visibility work remain separately reported in the JSON and are included in the actual frame observations. JS heap is the nonstandard performance.memory API, with shared/quantized behavior possible; endpoint differences do not establish a leak or retained-memory improvement.

## Blank rAF controls and interpretation

| Control | Duration | Intervals | P95 / max ms | Callbacks/s | Engine/renderer counters |
|---|---:|---:|---:|---:|---|
| before | 15s | 895 | 16.7 / 50.1 | 59.615 | unchanged |
| after | 15s | 15 | 1016.5 / 1016.5 | 0.984 | unchanged |

The post-run empty control exhibits roughly1.016second gaps while no engine/game-renderer calls occur. This establishes that current game work is not necessary for that observed gap in this environment. It does not identify a browser throttling mechanism or isolate prior game work, browser-extension behavior, QA instrumentation or remote-browser overhead. The blank controls omit per-cell work and run at different times; they are not matched causal experiments. No GPUFPS, physical-mobile smoothness threshold or productionP0/P1 diagnosis follows from these values.

## Gameplay safeguards

All six cases recorded zero hostile-cap breaches. The actual scheduler guard observed20living natives, then19after an actualAoE, then19natives+1summon, with43valid checkpoints; full-cap summon refusal preserved MP/cooldown. The strict-memory-writer browser guard paid20unique shares once and preserved whole state on same-time settlement, reload and paid-receipt replay. It is not an IndexedDB claim.

Natural battle termination is unchanged:10hostiles retreat at13278ms delivered on tick14000,20hostiles at7625ms delivered on tick8000, both at300actions. The60second20-hostile window contains8independent seeded cycles, not one uninterrupted60second battle.

## What remains unverified

ProcessCPU is unavailable to the page. The report therefore provides synchronous wall work separately. Retainedheap/RSS, physical devices, GPU-presented frames, all-boss raster-image cost, full application boot/session/IndexedDB performance, and comparativeV050boot30%/retainedheap20% targets remain unverified. Those limitations prevent fullR4acceptance certification, even though the scoped browser measurement and visibility guards completed.

## Preserved source and evidence

Raw new report: `/workspace/scratch/1f6a0ee39d00/scope-audit/combat-stress/actual/R4_05_20_2026-12-11T05-19-56-227Z_01cc571d.json`; SHA256 `d509416a7078953191189641ef18237b2b2de03b1a66606c5550d2c65c241347`; 1616459bytes.

Full-tree digest: `fb05ea809407de74b5ea7aaa7d802740cea4e660e35ca27192b235e5f383e603`; helper digest: `79376fdca77bfffbbbb0733d675f446d6c8c957af84a28fa0739fc6786a4988c`.

The625-file binding comprises623packaged game files plus generated server/index.js and .openai/hosting.json. Runtime manifest622already includes index.html and sw.js; release.json makes623. All game bytes equal the first run; only QA helpers changed.

The original db0c07c report SHA316bd7244cc371ba45c2b59bbcd3ce4a57fcbaeb8f987ca697aa91b380850d37 remains immutable and retains its below-fold-grid limitation. Timing differences across these two helper revisions are not evidence of a gameplay performance improvement.

Browser activity is closed and supported preview stopped. Three captured error entries came from the browser-extension content script; none of the returned error entries originated in game code. No causal link to timing is asserted.
