# R11 — glyphs in the existing skill library and detail view

Task: `SITE-R4-19-06-SKILL-ART`. Base: `06cdef9582d7650e477c7908c2931069df3d1a51`.

## Scope and observed gap

The current catalog has 600 skill IDs and an existing asset binding for every ID. Those bindings deliberately reuse 14 verified glyph families. The pre-change skill library rendered 18 text-only cards on its first page: no SVG or image element. Its detail view also omitted the existing art. Catalog coverage therefore did not demonstrate this user-facing requirement by itself.

The approved R4-19-06 record, “Icon công pháp”, requires a verified skill/element/role glyph, a known fallback for missing art, and a read-only render. It proposes catalog metadata, not a persisted player field. The exact record is preserved in `docs/master-v32/evidence/R4_SEMANTIC_11_20_R3.json`, SHA-256 `59d26f129d484973cb77476916a425995008b50dba3a2aed67d2c2f412e0d7c5`. This component consumes that existing registry; it creates no image, glyph, skill, owner type, payment route or save namespace.

## Runtime change

Only `dist/ui/master-skill-views.js` changes. `masterSkillIcon` calls `masterArtThumb('skill', id, size)`, and a shared heading helper places that icon next to the existing title in both list and detail. The list frame is 36 px and the detail frame is 44 px. The existing resolver chooses the glyph by the exact skill ID; unknown IDs use its established `sparkle` fallback. The icon is decorative and hidden from assistive technology, while the adjacent heading retains the skill name.

The heading reuses the existing `leading` layout. Its text can shrink and wrap at narrow widths, and the icon cannot shrink. No shared stylesheet or renderer changes. Current glyph bindings are inline SVG, so they need no raster requests, decode retry or new Service Worker asset entry.

All prices, descriptions, cooldown labels, owner filters, pagination, disabled conditions, handlers and operation arguments remain in the existing view/controller path. Opening a detail does not initialize `dao.masterSkills`, alter RNG or write a save. Unknown skill detail commands still reject through the existing error path instead of displaying another skill.

## Coverage and evidence

The immutable pre-change output fixture was captured from the stated base before editing. It preserves the complete HTML digest for the fresh page, all 30 pages across the six actual player owner types, and 120 stratified detail samples. The test projection removes only the new decorative heading and restores its old h2/h3 element; every remaining output byte is compared with the pre-change digest. This covers the original forms, buttons, costs and gate messages without regenerating their expected values from the edited view.

- All 600 catalog IDs resolve at list and detail sizes through the same 14 existing glyph families. No image URL or unrecognized glyph is introduced.
- The six existing owner selectors expose 470 unique skills across 30 pages. The other 130 catalog records are associated with AI or summon owner types that the current selector does not offer. This component does not invent owners or remove those gates.
- The 120 detail samples cover all 14 glyph families, nine catalog families and eight skill categories. Six samples without an available player owner retain their disabled owner condition. This is a 20% detail sample, in addition to full catalog binding and full currently selectable list coverage.
- Actual learn and equip controller commands match the canonical handler's complete resulting state, payment, loadout and unchanged RNG.
- Invalid IDs, prototype-like strings and markup-bearing IDs retain a safe known fallback; missing detail commands neither display an unrelated skill nor write state.
- Every fixture passes the strict Save8/DB3 reader. Full-state comparisons protect extension data and read-only behavior.

Final affected command: `node --test tests/site-skill-art.test.js tests/master-skills-runtime.test.js tests/master-assets.test.js tests/asset-studio.test.js tests/site-legacy-skill-resources.test.js` — **38/38 passed**, including six new focused tests. `npm run lint` passed with 300 JavaScript modules and 1,176 relative imports. `npm run build` passed with 1,274 local references and 620 packaged files.

The initial focused run also checked unchanged shared source hashes as a seventh test; it passed. That check was moved into the machine-readable QA evidence, so future approved changes to shared art or CSS do not fail an unrelated permanent byte lock. The final affected run contains the six behavioral tests above. No failed runtime baseline was disguised: the baseline directly records 18 cards with zero SVG, and the candidate asserts 18 with 18 SVG.

`SITE_SKILL_ART_R11_QA.json` binds evidence to file hashes. The fixture keeps the original source hashes as provenance. Raw test logs remain outside the Git component; their hashes and summaries are recorded in QA.

## Integration and browser handoff

No release metadata, Service Worker, app dispatcher, lazy-loading module, gameplay data or shared checkout is changed. The integration owner must regenerate the existing release manifest because one runtime module changes, then run the final combined gates.

Browser verification remains **PENDING** for this component. Use the existing skill library route and `masterSkillDetail:character:slash` (or another real catalog ID) to open the detail. The hook is `[data-skill-art="<id>"] .master-art-thumb`; inspect outer frames and inner glyph dimensions separately. Check the title wrapping at 320/375 px, actual list/detail SVG rendering, normal learn/equip controls, a known fallback, and unchanged save content after browsing. This source-level report does not certify mobile pixels, actual IndexedDB transactions, browser PWA behavior or publication.
