import test from 'node:test';
import assert from 'node:assert/strict';
import {ico} from '../dist/ui/icons.js';
import {GEAR, GOODS} from '../dist/game/items.js';
import {ENEMIES, AREAS} from '../dist/game/world.js';
import {BEAST_SPECIES, PUPPET_SPECIES, NATAL_ARTIFACTS} from '../dist/game/companions.js';
import {CODEX_CATS} from '../dist/game/codex.js';
import {PATHS} from '../dist/game/dao-config.js';
import {navs} from '../dist/ui/views.js';
import {COMP_TABS} from '../dist/ui/companions-views.js';
import {FORGE_TABS} from '../dist/ui/forge-views.js';
import {CODEX_TABS} from '../dist/ui/codex-views.js';

const fallback = ico('missing-glyph');
const assertGlyph = id => {
  assert.equal(typeof id, 'string');
  if (id !== 'sparkle') assert.notEqual(ico(id), fallback, 'Missing glyph: ' + id);
};

test('live catalog icon names all resolve to a defined glyph', () => {
  const catalogs = [GEAR, GOODS, ENEMIES, AREAS, BEAST_SPECIES, PUPPET_SPECIES, NATAL_ARTIFACTS, CODEX_CATS, PATHS];
  for (const catalog of catalogs) for (const entry of Object.values(catalog)) assertGlyph(entry.icon);
});

test('navigation, companion, forge and codex tabs have their own glyphs', () => {
  for (const [, icon] of Object.values(navs)) assertGlyph(icon);
  for (const [, , icon] of [...COMP_TABS, ...FORGE_TABS, ...CODEX_TABS]) assertGlyph(icon);
  assertGlyph('target');
});

test('new glyphs remain distinct, inline and readable by the existing renderer', () => {
  const ids = ['beast', 'crown', 'puppet', 'formation', 'mirror', 'cauldron', 'socket', 'codex', 'hammer', 'quest', 'synergy', 'refine', 'temper', 'fuse', 'target', 'natal'];
  const rendered = ids.map(id => ico(id, 16));
  assert.equal(new Set(rendered).size, ids.length);
  for (const svg of rendered) {
    assert.match(svg, /width="16" height="16" viewBox="0 0 24 24"/);
    assert.doesNotMatch(svg, /<(?:script|image|foreignObject)\b|\b(?:href|on\w+)=/);
  }
});
