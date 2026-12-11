# R4-20-13 — Load the existing Forge UI on demand

Task: `SITE-LAZY-FORGE-R11`

Base: `06cdef9582d7650e477c7908c2931069df3d1a51`

Status: implemented and verified in focused Node tests; integrated browser verification pending.

## Verified boundary

The exact base imported `dist/ui/forge-views.js` from both `dist/app.js` and `dist/ui/views.js`. Its 19,435 bytes belonged to the application's static ES module dependency closure. It has no additional exclusive dependencies: its ten imported modules remain in the required startup closure after this change.

The existing Forge view and controller are unchanged. Both incoming edges now use `dist/ui/lazy-forge.js`. The app requests the module only for a selected character on the Forge route. Guests and unrelated routes retain their existing views. Rendering reads the loader state and shows either the existing Forge UI, a small static skeleton, or an explicit retry button.

The cache is local to the loaded page. It is absent from the character, import/export envelope and IndexedDB. Simultaneous loads share the same Promise. A failed import stays failed until an explicit retry; passive rendering does not repeatedly request it. Successful imports remain cached across route and character changes.

Each retry uses a fragment on the same fixed Forge module URL. This creates a separate ES module-map identity without changing relative dependency URLs. The service worker removes the fragment before its existing shell-cache lookup, so a fragment-preserving request can still retrieve the cached module while offline. The worker's release, asset lists, authentication and navigation policy are unchanged by this component. Module-map behavior is defined in the [HTML Standard](https://html.spec.whatwg.org/multipage/webappapis.html#module-map).

The deferred module only contains view/controller definitions and uses already loaded dependencies. Retrying it does not replay module-owned gameplay initialization. The facade forwards all five Forge command families and both select controls to the original controller. It checks the current character and route after awaiting the module and again inside the supplied transaction callback. An import finishing after navigation cannot apply an old action to the new screen or character. Leaving and returning during the same pending action also invalidates that action.

## Evidence

| Requirement | Executed evidence | Limit |
| --- | --- | --- |
| Existing boundary, required startup closure | Before/after static graph parsed with `vm.SourceTextModule`; only Forge removed and loader added; all ten Forge dependencies remain eager | Static graph, not browser performance timing |
| Concurrent import shares Promise | Twenty concurrent requests and repeated ready requests have identical Promise identity; importer called once | Node |
| Failure and safe retry | Synchronous importer rejection, persistent error fallback, no passive retry, one shared explicit retry; no character or writer change | Browser network failure still pending |
| Skeleton and pure rendering | All routes render for guests/characters; Forge skeleton and writer banner; import preview and saved state remain identical | DOM/layout verification pending |
| Existing commands and economics | Four selection prefixes, two select inputs, and thirteen real Forge operations compared with the existing controller through strict writer plus `settleSlot` | Writer surrogate, not IndexedDB |
| Stale actions and refusals | Delayed import after character switch, navigation, away-and-back; delayed writer route change; protected material refusal yields no committed write | Real app event scheduling pending |
| Offline retry cache | Actual service-worker fetch handler executed with a fragment-preserving Request: base misses retry lookup, candidate serves cached module without network; auth/foreign requests remain excluded | Node VM, not actual service worker lifecycle |
| Boot and save compatibility | Affected session, identity, routes, Save8/DB3 import/migration, durable offline, expansion and gear-protection suites pass | Full integration owned by release lane |

Final focused run: **28/28 passed**. Affected run: **66/66 passed**. The existing authenticated-navigation/offline-cold-start PWA test also passes **1/1**. All five changed JavaScript files pass syntax checks. There are no skipped or cancelled cases. Structured evidence and log hashes are in `SITE_LAZY_FORGE_QA.json`; raw TAP remains local and is not committed.

The first focused draft had one incorrect test anchor, `dist/game/validate.js`, which does not exist in this source. It was corrected to the actual existing reader dependencies `validate-adventure.js`, `validate-dao.js`, `expansion/validate.js` and `trades/validate.js`; no runtime relaxation was made for this test failure.

The application static closure changes from 2,665,951 to 2,651,278 source bytes after adding the 4,694-byte loader and app/view wiring: **14,673 fewer eagerly imported source bytes**. These are uncompressed source sizes. The existing PWA installation still precaches JavaScript, including Forge, to preserve offline availability. No network-transfer, first-paint or CPU improvement is claimed.

## Integration and remaining verification

Root owns release preparation and the combined suite. `prepare:release` must include the new loader in the shell asset list before the Worker build. The only service-worker hunk in this component is `url.hash=''` before the existing cache lookup; preserve it when regenerating lists.

Browser verification must cover cold entry/skeleton, six tabs, existing controls through real IndexedDB, explicit failed-import retry, warm reuse, character/route changes during loading, and mobile widths. The component does not certify the complete performance package or a production release. R4-20-13 implementation acceptance can be updated after those checks, while release status remains separate.

Save version 8, Database 3, OPT6, gameplay catalogs, IDs, prices, RNG, balances, receipts and offline settlement code are unchanged. Because no persisted field changes, reverting this code component does not require a save migration. This statement does not override the broader release's existing rollback requirements.
