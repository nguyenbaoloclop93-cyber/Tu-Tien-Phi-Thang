# R4-05-20 · Correct the measured combat viewport

The first actual run on `db0c07c5b408b8e5ef7af0ae5f424b360879821c` completed six windows and preserved source integrity, but its final native grid started at855.97px in an812px iframe at scrollTop0. The helper only checked that some part of the iframe was in the parent viewport. That evidence cannot certify visible enemy-grid paint. The original raw report and qualifiers remain unchanged.

This follow-up changes only the QA runner and dashboard copy. It aligns the actual child scroll container after every complete DOM replacement so all native cells fit between the existing sticky header and fixed mobile navigation. It does not hide, resize or simplify the cells, change game styles, shorten the game state, or change any fixture, cost, cooldown, RNG, action cap or cadence.

Every rAF sample checks both document visibility states, the complete parent iframe rectangle, clipping ancestors, the grid and each native cell bounds and CSS visibility. Warmup and each rendered tick also hit-test inset corners and centers for occlusion. A failed assertion invalidates the run. Alignment and per-tick/rAF guard work are recorded separately as QA overhead; they remain part of the actual elapsed frame observations.

A15second empty-iframe rAF control runs before the six cases and another15second control after them. Neither invokes gameplay or the game renderer during its measured window; counters enforce this. The controls use the same rAF API and frame guard without the game/cell work. A long-gap comparison can establish whether the environment exhibits gaps without game work; it does not by itself identify a browser throttling or game performance cause.

Before the first blank control, one fresh20-hostile fixture goes through the actual warmup and complete geometry/occlusion guard. This early browser preflight sits outside every measured window and performs no engine tick; a counter and native-count assertion enforce that boundary. It fails early before spending300seconds on the controls and cases. The blank control then clears the fixture view.

## Preflight

`node --test --test-reporter=tap tests/site-combat-stress-visibility.test.js tests/site-combat-stress-fixture.test.js`:20PASS,0FAIL. Ten new tests cover the original below-fold geometry,1/10/20-card alignment, nearest nested scroller, partially visible or clipped iframe, CSS/document hiding, child/parent occlusion, oversized/outlying cards, reset realignment, root-scroll clipping, empty-control long-gap capture, and refusal if a game-call counter changes. These use the exact browser helper bodies with synthetic DOM/RAF models and are not browser performance evidence. The ten existing tests still exercise actual fixture/readSave, canonical300-action endings, cap/AoE/spawn, one-time settlement and clean-source server behavior.

Syntax and diff checks passed. `dist/`, the fixtures, server and frameHTML are unchanged. The new actual browser run remains pending parent integration, frozen SOURCE and native push verification. The previous130functional result remains bound to its original unchanged game runtime.

## Reporting boundaries

Keep the old raw report SHA256 `316bd7244cc371ba45c2b59bbcd3ce4a57fcbaeb8f987ca697aa91b380850d37` and observation SHA256 `94e7955bffbecce1f7d695d217e492963f339451c9f60187b121db5b00985140` as historical evidence. Label the next result with its new SOURCE and helper hashes. Do not mark the full feature complete: processCPU remains unavailable, rAF is not GPU FPS, JS heap is not retained memory, and the exactV050 comparative baseline is still absent. Repeated independent fixture cycles remain distinct from one continuous60second battle.
