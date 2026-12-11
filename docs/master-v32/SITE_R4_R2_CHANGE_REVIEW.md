# Site R4 r2: reviewed integration

This development candidate extends c51fe5c. It preserves the first batch's exact-source browser evidence instead of rewriting it.

- Puppet recharge now follows elapsed milliseconds across engine slices, offline settlement and save/reload. Existing rates, caps, prices and ledgers are retained. An independent full-state comparison isolates the expected golden changes to energy and its fractional carry.
- Tề Chứng Đạo at Phi Thăng Đài has one original 256px WebP portrait mapped to its existing NPC ID. The 44 prior WebP files and all 377 verified SVG files remain.
- Release identity is 0.4.27-site-r4-r2. The PWA keeps 187 shell paths and lazily loads 422 images.

## Local validation

759/759 Node tests, zero failures or skips. Lint checks 266 JavaScript modules and resolves 1,161 imports. Build checks 1,255 local references and packages 611 runtime files. The generated Worker passes 8,081 assertions, including exact bytes and MIME, HEAD requests, identity isolation and excluded QA routes.

Real browser testing of this combined source is pending at this integration commit. Its later observation must name this exact immutable source SHA and manifest digest. c51fe5c separately passed 88/88 browser checks; those results are not assigned to this new runtime.

## Release controls

Save V8, DB3, OPT6, existing IDs, GitHub main, native Site main, Beta and the currently published Site remain unchanged by publication actions. No production deployment has occurred. The Site story reader upgraded in r1 must be retained for story.version2 saves; reverting code to v13 without a compatible reader is not a safe rollback.

The whole approved project remains in progress. The semantic addendum covers 103 exact feature contracts; 297 are still unreviewed. Missing design tables block only their specific features.
