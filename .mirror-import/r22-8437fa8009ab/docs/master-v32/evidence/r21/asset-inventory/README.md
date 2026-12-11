# R21 fresh asset inventory

Source: `3c4e1b3e9fc7fceacb1513df14fc3ba81e638a70`.
Comparison: immutable R20 source `6ce98f096e007f14751ab1fb2f6693817710ad0b`, with its inventory committed in `97004699e4bcba1704c2f5ee59d73380964aac42`.

## Verified scope

The audit freshly imports all 3,591 logical catalog bindings and checks 225 source owners against Git before and after execution. It finds 435 physical images: 377 SVG, 56 WebP and two PNG, plus two retained fonts. No missing/orphan binding, unsafe/missing local path, invalid render reference or duplicate physical-byte group was found.

All 431 old image files retain their R20 bytes. Their current hashes also match preserved R15 full XML/pixel decode evidence; those old images were not decoded again. Four new WebP portraits and their four preserved PNG masters were fully loaded with Pillow during this audit. The new runtime images are 256×256 and total 70,578 bytes. Source masters are 1254×1254. These are fresh local decodes, not browser delivery or device-viewing evidence.

Exactly four bindings change their preferred image: `master.npc.village.guide`, `master.npc.village.herbalist`, `master.npc.village.smith`, and `master.npc.village.keeper`. Shared fallback descriptors and all other bindings remain exact. Catalog labels and payloads have no delta. Existing shared role/parent art and glyphs remain permitted; no unique-portrait quota or complete Asset Pack acceptance is inferred.

Current runtime: 673 files; direct digest `31009288c0925c61a791e61e4633c705dc601dc9e8d0257e1a61db1954133603`. The source worktree stayed clean and HEAD did not move. No game action, save write, image generation, publication or browser operation was performed.

## Evidence and reproduction

`R21_RUNTIME_ASSET_INVENTORY.json.gz` restores the complete 4,811,136-byte JSON inventory exactly. `DURABLE_ARTIFACT_MAP.json` pins compressed/uncompressed hashes, summary and reproduction scripts. The summary includes fresh decode provenance and the current source-owner delta.

Run the three scripts from the same directory against a clean checkout whose actual HEAD is the source above, using a new output directory:

```sh
node audit-runtime.mjs <source-checkout> 3c4e1b3e9fc7fceacb1513df14fc3ba81e638a70 <new-output-directory> 6ce98f096e007f14751ab1fb2f6693817710ad0b
```

Node, Git, Python and Pillow are required. The prior evidence commit must exist in the repository object database. The audit does not overwrite prior output.

The first attempt stopped before a verdict because the default Node subprocess buffer was too small to read a new 2.8 MiB PNG Git blob. Its structured failure receipt is retained. The corrected reader has a bounded 16 MiB buffer and sanitizes errors; the final run passed on the same immutable source without changing project files. Raw command output remains scratch and is not part of this deliverable.

HTTP status, browser decode/cache, actual mobile rendering, audio/VFX acceptance and production deployment remain separate gates.
