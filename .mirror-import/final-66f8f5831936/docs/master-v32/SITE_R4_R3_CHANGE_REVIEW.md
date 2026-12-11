# Site R4 r3: reviewed development candidate

Release `0.4.27-site-r4-r3` extends immutable r2 source `0b93f07`.

## Changes and observed behavior

- Graded food now consumes canonical lots and remains a valid save. OPT debits update quantities, quality buckets and pill marks together after full preflight. Zero quantity is a no-op.
- AUTO preserves grade4/5 lots. Existing explicit AUTO-02 minimum4/5 may use only one selected gate pill of the matching ID and grade, including supported optional phase pills. Other rare materials remain protected. Manual operations and Beta breakthrough formulas retain their existing rules.
- Passive pet practice retains the existing optional fractional Qi between frames and through save/reload. Its rate and caps are unchanged.
- Legacy deploy/recall controls reject pet, puppet, formation and artifact changes before mutation during a battle. Outside battle, the same controls remain available.
- Kỷ Vọng at Thanh Vân Thôn has an original portrait. The previously integrated Tề Chứng Đạo,44 older WebP files and377 original SVGs retain their bytes.

## Verification at integration

799/799 Node tests pass with zero failures/skips. Lint checks269 JavaScript modules and1,162 imports. Build verifies1,256 local references and packages612 runtime assets. Generated Worker validation passes8,094 assertions, comparing all runtime bytes, MIME, HEAD routes, identity isolation and the21 excluded source/QA routes. PWA partitions remain187 shell paths and423 on-demand images.

The18 focused OPT tests reproduced16 failures and2 passing controls at exact r2 base. Independent review also exercised real workflow overrides and cold module imports. Companion before/after full-state evidence limits golden differences to the exact Qi/carry fields; the original Beta oracle is unchanged.

Real-browser validation of this combined runtime is pending at this commit; later results must bind its exact SOURCE_SHA. Historical c51 and r2 browser reports remain intact.

## Publication and remaining scope

No production Site, Beta or protected main ref has been changed. The existing official Site is also called STABLE in the DevOps registry, and its supported publishing path uses native main. That target/protection ambiguity remains distinct from candidate QA.

This is a scoped development batch. All400 feature contracts and all asset/content goals are not certified complete. Wider semantic audits continue, and several new mechanics lack their required acquisition, cost or reward tables. Story.version2 compatibility from r1 must be retained in any rollback; reverting to the v13 reader without a compatible path is unsafe.
