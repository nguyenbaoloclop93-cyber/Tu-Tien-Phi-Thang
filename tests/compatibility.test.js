import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSave} from '../dist/game/storage.js';
import {advance, breakthrough} from '../dist/game/engine.js';
import {STAGES} from '../dist/game/data.js';
const loadReleasedSave = () => JSON.parse(readFileSync(new URL('./fixtures/v0.1.0.json', import.meta.url), 'utf8'));
test('released V0.1.0 fixture can resume a partially played battle after a JSON reload', () => {
  const raw = loadReleasedSave(), c = readSave(raw);
  assert.equal(c.id, 'fixture-v010-pham-gioi');
  for (const field of ['stage', 'qi', 'stones', 'rng', 'seed', 'lastAt', 'training', 'battle', 'inventory', 'logs'])assert.deepEqual(c[field], raw[field]);
  advance(c, c.lastAt + 120000, true);
  assert.equal(c.wins, 1);
  assert.equal(c.battle, null);
  assert.equal(c.stones, '16');
  readSave(c)
});
test('combat permits breakthroughs mid-fight consistently in both stepwise and bulk simulation', () => {
  const live = readSave(loadReleasedSave());
  live.autoBreak = true;
  live.qi = String(STAGES[0].target);
  live.carry = 0;
  const bulk = structuredClone(live);
  assert.equal(breakthrough(live, live.lastAt), true);
  assert.equal(live.stage, 1);
  live.stage = 0; live.realmLevel = 0; live.qi = String(STAGES[0].target); live.stones = bulk.stones; live.rng = bulk.rng; live.logs = structuredClone(bulk.logs); live.hp = bulk.hp; live.failures = 0;
  const end = live.lastAt + 20000;
  for (let t = live.lastAt + 100;t <= end;t += 100)advance(live, t, true);
  advance(bulk, end, true);
  assert.equal(bulk.stage, live.stage);
  assert.equal(bulk.wins, live.wins);
  assert.equal(bulk.stones, live.stones);
  assert.equal(bulk.rng, live.rng);
  assert.equal(bulk.qi, live.qi);
});
