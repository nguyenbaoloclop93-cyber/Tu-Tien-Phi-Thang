# V0.4.5 — cold start and retained heap remediation

## Latest verified result

Final source `a69dd2daa50a2fb6d41175583e40cd285f788cd6` passed all ten jobs in [CI run 48474147331](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48474147331). Cold boot improved **36.2425%** (1538.8 → 981.1 ms), and whole retained JavaScript heap improved **23.2795%** (4,150,128 → 3,184,000 bytes). Both exceed the active **20%** targets. All six independent performance metrics passed; browser QA passed 310 checks with no errors. Full raw evidence, source/runtime verification and the final checkpoint are recorded in `docs/qa/opt-r2-a69dd2d/README.md` and `CHECKPOINT.json`.

The final client SHA-256 is `c0b653cd9caaadf9110528c03264a476f3f8f36fe30f806e5fac3e92f651ff73`. The sections below retain the earlier local and failed-CI history. Their original criteria and verdicts have not been rewritten.

Scope: TTPT-OPT-001-R2, resumed by the owner's explicit request to address the two remaining V0.4.5 startup and memory targets. Work stays on `feature/ttpt-opt-001-v045`. Runtime release approval remains conditional on all required gates.

## Problem and acceptance

Historical exact-source CI at `aca5c493591d68cd2e981982ad82fedf5ad86c3e` measured cold start 17.09% faster and retained whole JavaScript heap 5.07% lower than V0.4.4-alpha.1. The original required improvements were 30% and 20%. On 2026-12-10 the owner explicitly instructed: **“Giảm mốc 30% xuống còn 20%.”** The active cold-start target is therefore 20%; the retained-heap target remains 20%. Baseline, workload, readiness and every other threshold remain unchanged. Historical results retain their original acceptance criteria.

Baseline source: `e8d55847901d47d1b8a22caa79dd65c05a338165`. Recovered baseline ZIP SHA-256: `f251f8ddc8e6527bb88df0fa327fd286d3f408fe4c09cc442ba752c241a7b34a`.

## Runtime changes

Catalog constructors are deferred inside private stores. Existing public catalog paths materialize ordinary objects and keep live aliases. Public mutation, property descriptors, sealing, freezing, cloning, import order and game outcomes are checked against immutable pre-change fixtures. Factory inputs, metadata and templates remain readable, versioned source.

The first display avoids an intermediate guest screen when a valid remembered character is loaded. The remembered slot goes directly through writer acquisition and guarded settlement instead of validating the whole account first. Failed acquisition/settlement falls back to recovery and raw export; an acquired lease is released with the existing owner/epoch/nonce checks. Writer acquisition and offline settlement finish before the character is displayed. Responsive navigation removes the hidden desktop rail on small viewports while preserving the current main element, unsaved forms, dialogs and all route choices. Log rendering reuses date/time formatters within each redraw; it retains all 180 stored entries and the existing 50-entry pagination.

The compiled runtime aggregates only eager private game modules. Public catalog facades stay separate, preserving deferred materialization. Original module URLs remain live compatibility facades; named imports refer to shared aliases in a single core. The account scope stays external so session and storage share the same identity binding. AST-based rewriting changes import/export declarations only. Exported function names and arity are preserved. The core printer shortens internal identifiers with `keepNames: true`; syntax minification remains disabled. No runtime reflection on function source or dynamic evaluation was found in the guarded modules.

## Reproducible delivery

`dist/` remains maintained source. Build output is separate under `.build/runtime/dist`. Preview and Vercel use that compiled output. The compiler is pinned, public paths are retained, preloads follow the emitted module graph, and Service Worker cache identity is calculated from emitted bytes. A manifest records canonical inputs and every output hash. Missing, stale, incomplete or altered runtime output is rejected by preview.

Source archives and compiled runtime archives are distinct. Canonical economy simulations and emitted runtime compatibility checks are also recorded separately; source simulation results are not relabeled as compiled simulations.

## Validation protocol

The browser benchmark remains seven fresh samples per version, 390×844 viewport, 40 ms simulated latency, 10 Mbps download, fourfold CPU slowdown, cold HTTP cache and blocked Service Workers. Both versions open the same synthetic character with 180 stored log entries. Readiness is the loaded character's profile after settlement; heap is whole JavaScript heap measured by CDP after explicit garbage collection. Character writes are counted separately over eleven idle seconds.

Local formal results on the first compiled candidate: cold boot 1638.6 → 1068.3 ms, a 34.8041% reduction; retained heap 4,233,276 → 3,276,116 bytes, a 22.6104% reduction. Both targets PASS locally. Seven raw samples per arm are retained in `docs/qa/opt-r2-boot-heap/local/opt-browser-performance.json`. That compiled client SHA-256 is `92ba700cca74465ebb3720789f2562a84996fa80fb3d35ca95099cc6d32de0f8`.

Canonical Node tests: 650 PASS, no failures or skips. Startup/browser recovery: 33 PASS. Final compiled immutable catalog/gameplay/label cases: 53 PASS, with function/export compatibility checked before timing. Source and emitted artifacts remain separate. Earlier printer evidence is explicitly labeled and is not substituted for the final raw measurements.

A final exact-source CI run and its raw artifacts are required before marking the full release gates complete. Diagnostic probes are not release evidence. Chromium emulation does not establish physical Android/iOS or Safari/Firefox coverage.

## First exact-source CI and follow-up

The first compiled candidate was committed as `b81223e4bc00083602415bdde3dc2043a2a08cd0` and tested by [run 48471905944](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48471905944). CI confirmed the emitted client bytes matched the local artifact. It passed 650 canonical tests, 53 compiled compatibility tests, the 60-case natural matrix, the 24-case offline matrix and exact-SHA economy aggregation. Whole retained heap improved by 23.1174%, meeting its 20% target.

The overall run failed. Cold boot improved by 26.4991%, below 30%; compiled offline simulation improved by only 6.3412%, below its existing 40% target. The legacy browser navigation helper also required a hidden desktop navigation element on compact mobile. Its fix waits for the intended route and existing page heading, preserving all route, layout and gameplay assertions. All 310 browser checks passed locally with that helper fix on the same compiled client.

The follow-up source keeps every seeded cultivation roll but removes per-second high-word division, modulo and weighted multiplication. It counts critical hits in bounded integer segments, splitting at unsigned 32-bit time boundaries, then performs exact aggregate arithmetic. Partial milliseconds retain the existing path. This addresses the compiled offline regression without changing the random sequence, rewards, caps or stored save format. Final acceptance requires fresh exact-source CI; the first candidate's local PASS does not replace its CI failure.

Under the owner's revised 20% cold-start target, the first CI's measured 26.4991% startup reduction and 23.1174% heap reduction both exceed the two requested thresholds. Its overall CI verdict remains historical FAIL because of the independent compiled offline regression and browser helper failure. Those fixes require a new source commit and a new CI run. The optional offscreen-log layout experiment was stopped and is not integrated; the runtime retains the existing log layout.

Twelve new immutable V0.4.4 public-API oracles exercise actual crossings of 2^31 and 2^32 seconds, at realms 0, 1 and 10, both online and offline. Both edges include partial milliseconds; each window is below the offline cap so it cannot silently move past the boundary. Initial Qi exceeds the Number safe-integer range and carry starts at 99,999. The same fixture is executed against maintained source and the compiled runtime, separately from the existing 53 catalog cases.
