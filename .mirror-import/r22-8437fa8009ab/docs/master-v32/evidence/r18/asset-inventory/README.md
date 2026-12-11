# R18 runtime asset identity and binding audit

SOURCE: `935d38f8d66cffc48350d21699ec318f304dde7d`.
Direct runtime: 656 files, SHA256 `817e8a79570aa5714624e3628370fb3df97b56b365a1b67feab51ed286407965`.
Comparison runtime: R17 `b9619a908037b8582b1ad622008315c7bd970851`; its committed evidence is retained at `87a00c668f3f3aceb11520442b9ddedca3a1cdf8`.

The fresh audit resolves all 3,591 catalog bindings and hashes 212 runtime owners against SOURCE before/after the probes. All 431 physical images retain their exact paths, sizes and SHA256 values: 377 original mapped SVG, 52 WebP and 2 PNG. Two font files are also unchanged. There are no missing/orphan/unsafe bindings, image changes, duplicate physical byte groups or art-routing changes. The 180 changed quest labels and eight added/three changed owners are recorded separately from image identity.

The original 377 SVG are compared directly to the preserved item manifest, exact catalog IDs, mapping paths and committed source bytes. Current raster descriptor dimensions match the retained pixel decode. A fresh 18-card skill list and 120 skill details preserve the complete disposable character state; invalid-ID fallbacks and image load/error/cached-redraw behavior use explicitly labelled Node/stub DOM probes.

## Evidence and limits

`R18_RUNTIME_ASSET_INVENTORY.json.gz` losslessly contains the full fresh inventory, every binding, physical-file hash and owner hash. `DURABLE_ARTIFACT_MAP.json` records compressed/uncompressed SHA256 values and reproduction script hashes. The readable identity summary reports deltas and the direct runtime digest. No raw TAP log is included.

Pixel/XML evidence is reused from committed `docs/master-v32/evidence/r15/asset-inventory/R15_ASSET_DECODE_SAFETY.json.gz`, uncompressed SHA256 `6271b1df19c0ea15b5d019a7100f70c7f258904c370041e09a32e968baac1958`. Its 431 paths, sizes and hashes were checked directly against R18. This is not a fresh pixel decode or browser/network/cache result. No art was generated, no runtime was modified and no publication occurred. Shared role/parent illustrations and valid glyphs remain permitted; this audit does not impose unique portrait quotas or certify the entire Asset Pack backlog.

## Reproduce

From the repository root, use a new output directory. The scripts refuse to overwrite previous results and require runtime/fixture/manifest bytes matching the exact SOURCE. A later documentation-only HEAD is acceptable if the runtime remains byte-identical.

```sh
node docs/master-v32/evidence/r18/asset-inventory/audit-runtime.mjs . 935d38f8d66cffc48350d21699ec318f304dde7d /tmp/ttpt-r18-new-asset-audit b9619a908037b8582b1ad622008315c7bd970851
```

Node and Git are sufficient for this identity-based rerun. The historical Git evidence and preserved R15 decode artifact must be available. Timestamps and checkout paths may differ in regenerated reports; source owner/image hashes and binding results are the reproducible acceptance evidence.
