# Canonical source and compiled runtime

`dist/` and the catalog/UI generator templates remain the maintained, readable source. `npm run build` first regenerates those canonical assets, then emits a separate runtime in `.build/runtime`. Preview, Vercel and browser performance QA use `.build/runtime/dist`. Node performance QA passes `.build/runtime` as its root, so the benchmark still imports its original `dist/...` paths.

## Build and preview

```sh
npm ci
npm run build
npm run verify:runtime
node scripts/preview.mjs --port 4173
```

`npm run dev` builds before starting preview. Preview refuses a missing artifact, mismatched output bytes, or a source/configuration/dependency-lock change detected at startup. Each preview process serves one validated generation and must restart after a rebuild. A changed or missing emitted file returns HTTP 503, with no fallback to canonical source. Local QA retains its synthetic access response and fixture routes; hosted access behavior is unchanged.

The compiler is pinned to esbuild 0.28.2 and Acorn 8.15.0. It collects the eager private game graph into `game/eager-core.js`, retaining live binding facades at every public module path and keeping session/scope external. The private core shortens internal identifiers while preserving function names with `keepNames: true`; syntax minification remains disabled. Public export names, live bindings, function arity and descriptors are verified against canonical source. Other runtime JavaScript and the generated application CSS use whitespace printing only, without identifier or syntax minification. Canonical factory/metadata/eager inputs, build tools and test files are excluded from the client.

Compilation returns emitted bytes and an import graph parsed from those bytes. The stage writer verifies closure, derives eager preloads, and regenerates the service worker cache name and precache list from the actual emitted bytes. Lazy modules remain in the offline precache; access responses and HTML remain outside it. The service worker body and its update lifecycle are retained.

## Artifact layout and provenance

- `runtime/dist/`: static client, including the existing standalone Beta access file.
- `runtime/sites/server/index.js`: Sites adapter embedding the same client bytes and preserving dynamic authenticated access; the static Beta access file is excluded from its asset map.
- `runtime/sites/.openai/hosting.json`: existing Sites project configuration.
- `runtime/package.json`: ESM marker for unmodified Node benchmark imports.
- `runtime/build-manifest.json`: canonical runtime build-input path/size/SHA-256 records, dependency lock record, compiler options, exact emitted output records, compiled client aggregate hash, import graph, and private-core compatibility contracts. CI supplies the source commit SHA separately from the content hashes.

The manifest contains no build timestamp or machine-specific staging path. A completed staging directory is validated against current inputs and only then replaces the runtime. Invalid or interrupted compilation does not promote partial output. A failed build must still be fixed before preview or deployment; an older artifact can be stale against changed source.

## Verification scopes

Canonical `npm test`, generator checks, natural economy and offline simulations retain their original source scope and provenance. Compiled runtime parity is explicitly separate:

```sh
TTPT_CATALOG_TEST_ROOT=.build/runtime node --test tests/opt-lazy-catalog-public.test.js tests/opt-lazy-catalog-gameplay.test.js tests/opt-lazy-catalog-labels.test.js
node qa/verify-compiled-runtime.mjs . .build/runtime
```

The 53 portable golden cases are unchanged. The supplemental guard checks module/function ABI, live facade/core identity before and after catalog materialization, public object behavior and external singletons. It does not turn canonical natural-economy evidence into compiled-runtime evidence.

CI builds before browser QA, measures the compiled candidate using the existing performance harnesses, and uploads a separate deterministic runtime tar archive and manifest beside the unchanged exact-commit source ZIP. Performance workload, readiness rules, baseline and thresholds remain unchanged.
