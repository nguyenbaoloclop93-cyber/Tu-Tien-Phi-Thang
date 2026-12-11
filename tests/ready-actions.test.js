import assert from 'node:assert/strict';
import test from 'node:test';
import {createCharacter} from '../dist/game/engine.js';
import {claimDailyMission, DAILY_MISSIONS} from '../dist/game/missions.js';
import {fieldHarvestInfo} from '../dist/game/trades/land.js';
import {queueClaimReason, RECIPES} from '../dist/game/trades/production.js';
import {learnJob} from '../dist/game/trades/state.js';
import {readyActions} from '../dist/ui/ready-actions.js';

const now = Date.UTC(2026, 8, 1, 12);
const make = () => createCharacter({
  name: 'Đạo hữu thử', avatar: 'son', gender: 'Nam', root: 'hoa', body: 'duong',
  origin: 'san', talent: 'kiem', difficulty: 'normal', seed: 'readiness'
}, now);

test('action dots reflect a real mission claim without mutating the character to calculate them', () => {
  const c = make();
  const mission = DAILY_MISSIONS[0];
  const command = 'mission:daily:' + mission.id;
  assert(!readyActions(c).controls.has(command));
  c.missions.daily.progress[mission.event] = mission.goal;
  const before = structuredClone(c);
  const ready = readyActions(c);
  assert(ready.controls.has(command));
  assert(ready.controls.has('codexTab:daily'));
  assert(ready.routes.has('codex'));
  assert.deepEqual(c, before);
  claimDailyMission(c, mission.id, now);
  assert(!readyActions(c).controls.has(command));
});

test('future mission periods, viewing without a writer, and the preference never show actionable dots', () => {
  const c = make(), mission = DAILY_MISSIONS[0];
  c.missions.daily.progress[mission.event] = mission.goal;
  const day = c.missions.day;
  c.missions.day = typeof day === 'number' ? day + 1 : '2026-09-02';
  assert(!readyActions(c).controls.has('mission:daily:' + mission.id));
  assert.equal(readyActions(c, {readyActionDots:false}).routes.size, 0);
  assert.equal(readyActions(c, {readonly:true}).controls.size, 0);
  assert.equal(readyActions(c, {writerStatus:{mine:false}}).controls.size, 0);
  assert.equal(readyActions(null).routes.size, 0);
});

test('profession dots respect actual space for ready crops and all results from a completed batch', () => {
  const c = make();
  c.stage = 5;
  learnJob(c, 'garden');
  c.trades.field[0] = {id:'bachNgocBanChi', age:1500, ms:1000, fertilizer:false};
  const recipe = RECIPES.brew_essence;
  const job = {id:'test', recipe:recipe.id, status:'COMPLETED', outcomes:[{ok:true},{ok:true}]};
  c.trades.queue.push(job);
  assert.equal(queueClaimReason(c, job), '');
  const ready = readyActions(c);
  assert(ready.routes.has('professions'));
  assert(ready.controls.has('tab:garden'));
  assert(ready.controls.has('trade:queueAction:test:claim'));
  c.inventory[recipe.output] = 999999998;
  c.inventory[c.trades.field[0].id] = 999999999;
  assert.match(queueClaimReason(c, job), /đầy/);
  assert.equal(fieldHarvestInfo(c, 0).ready, false);
  assert(!readyActions(c).routes.has('professions'));
});

test('harvest dot requires a free character and sufficient capacity', () => {
  const c = make();
  c.optimization.domicile.levels.field = 1;
  assert(readyActions(c).controls.has('o:harvest'));
  c.journey.farm.active = true;
  assert(!readyActions(c).routes.has('domicile'));
  c.journey.farm.active = false;
  c.inventory.herb = 999999999;
  assert(!readyActions(c).routes.has('domicile'));
});
