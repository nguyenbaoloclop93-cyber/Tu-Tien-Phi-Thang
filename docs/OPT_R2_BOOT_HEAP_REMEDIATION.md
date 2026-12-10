# V0.4.5 — cold start and retained heap remediation

Scope: TTPT-OPT-001-R2, resumed by the owner's explicit request to address the two remaining V0.4.5 startup and memory targets. Work stays on `feature/ttpt-opt-001-v045`. Runtime release approval remains conditional on all required gates.

## Problem and acceptance

Historical exact-source CI at `aca5c493591d68cd2e981982ad82fedf5ad86c3e` measured cold start 17.09% faster and retained whole JavaScript heap 5.07% lower than V0.4.4-alpha.1. Required improvements are 30% and 20%. Neither threshold nor the benchmark workload is relaxed.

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

Local formal results on the final compiled client: cold boot 1638.6 → 1068.3 ms, a 34.8041% reduction; retained heap 4,233,276 → 3,276,116 bytes, a 22.6104% reduction. Both targets PASS locally. Seven raw samples per arm are retained in `docs/qa/opt-r2-boot-heap/local/opt-browser-performance.json`. The final compiled client SHA-256 is `92ba700cca74465ebb3720789f2562a84996fa80fb3d35ca95099cc6d32de0f8`.

Canonical Node tests: 650 PASS, no failures or skips. Startup/browser recovery: 33 PASS. Final compiled immutable catalog/gameplay/label cases: 53 PASS, with function/export compatibility checked before timing. Source and emitted artifacts remain separate. Earlier printer evidence is explicitly labeled and is not substituted for the final raw measurements.

A final exact-source CI run and its raw artifacts are required before marking the full release gates complete. Diagnostic probes are not release evidence. Chromium emulation does not establish physical Android/iOS or Safari/Firefox coverage.
