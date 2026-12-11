import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {GEAR, GOODS} from '../dist/game/items.js';
import {makeGear} from '../dist/game/equipment.js';
import {ITEM_ASSETS} from '../dist/ui/item-asset-map.js';
import {itemDialog, shopView} from '../dist/ui/adventure-views.js';
import {bagView} from '../dist/ui/bag-view.js';
import {forgeView} from '../dist/ui/forge-views.js';
import {codexItemDialog} from '../dist/ui/codex-views.js';

const T = 1760000000000;
const character = () => createCharacter({
  name: 'Asset QA', avatar: 'kiem', gender: 'Nam', root: 'kim', body: 'pham',
  origin: 'pham', talent: 'kiem', difficulty: 'normal', seed: 'asset-integration-qa'
}, T);
const hasArt = (html, id) => {
  assert.ok(html.includes('data-item-art="' + id + '"'), 'Missing runtime art for ' + id);
  assert.ok(html.includes('src="./assets/items/' + id + '.svg"'), 'Wrong source for ' + id);
};

test('item asset allowlist equals the live GEAR and GOODS catalogs', () => {
  const ids = [...Object.keys(GEAR), ...Object.keys(GOODS)];
  assert.equal(ids.length, 377);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Object.keys(ITEM_ASSETS).sort(), ids.sort());
});

test('all live item dialogs use catalog IDs and preserve character state', () => {
  const c = character();
  const gears = Object.keys(GEAR).map(id => makeGear(c, id, 0, 'Asset QA', T));
  const before = structuredClone(c);
  for (const id of Object.keys(GOODS)) hasArt(itemDialog(c, id), id);
  for (const gear of gears) {
    const html = itemDialog(c, gear.uid);
    hasArt(html, gear.base);
    assert.ok(!html.includes('./assets/items/' + gear.uid + '.svg'));
  }
  assert.deepEqual(c, before);
});

test('bag, forge, shop and codex integrate item art without save mutations', () => {
  const c = character();
  const gear = makeGear(c, 'kiemTruc', 0, 'Asset QA', T);
  c.inventory.mat01 = 7;
  const before = structuredClone(c);
  const bag = bagView(c, {selected: new Set()});
  hasArt(bag, gear.base);
  hasArt(bag, 'mat01');
  hasArt(forgeView(c, {forgeGear: gear.uid}), gear.base);
  hasArt(shopView(c, {storeCat: 'gear'}), gear.base);
  hasArt(codexItemDialog(c, 'gear', gear.base), gear.base);
  hasArt(codexItemDialog(c, 'goods', 'mat01'), 'mat01');
  assert.deepEqual(c, before);
});
