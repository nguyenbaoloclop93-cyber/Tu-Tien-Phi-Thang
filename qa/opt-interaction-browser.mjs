// A measured first-setup UI trace for one repeated codex-reward workload.
// Browser contexts are isolated and contain only the identical synthetic save.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildOfflineInteractionFixture} from './opt-offline-soak.mjs';

const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const percent = (before, after) => Math.round((1 - after / before) * 100000) / 1000;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function runOptInteractionBrowser(browser, base = 'http://127.0.0.1:4177') {
  const contexts = [], errors = [], checks = [], traces = {manual: [], automatic: []};
  const evidence = {status: 'RUNNING', scope: 'SYNTHETIC_ONLY', errors, checks, traces};
  const now = Date.now(), fixture = buildOfflineInteractionFixture(now);
  const check = (condition, text) => {assert(condition, text); checks.push(text);};
  async function until(page, predicate, arg, description) {
    const start = Date.now();
    while (Date.now() - start < 20000) {
      if (await page.evaluate(predicate, arg)) return;
      await delay(50);
    }
    throw Error('Timed out: ' + description);
  }
  const read = page => page.evaluate(async id => (await import('./game/storage.js')).rawSlot(id), fixture.id);
  async function click(page, arm, selector, description) {
    const locator = page.locator(selector).first();
    assert.equal(await locator.isDisabled(), false, description + ': enabled real UI control');
    await locator.click();
    traces[arm].push({kind: 'click', selector, description});
  }
  async function clickCommit(page, arm, selector, description, predicate = null) {
    const revision = (await read(page)).revision;
    await click(page, arm, selector, description);
    await until(page, async ({id, revision}) => (await (await import('./game/storage.js')).rawSlot(id)).revision > revision,
      {id: fixture.id, revision}, description + ' persisted');
    if (predicate) assert(predicate((await read(page)).current), description + ': persisted postcondition');
  }
  async function seed(arm) {
    const context = await browser.newContext({viewport: {width: 1366, height: 900}, locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh', serviceWorkers: 'block'});
    contexts.push(context);
    const page = await context.newPage();
    page.on('pageerror', error => errors.push({arm, error: error.message}));
    await page.goto(base + '/', {waitUntil: 'domcontentloaded'});
    await until(page, () => document.documentElement.dataset.gate === 'open' && !!document.querySelector('.pagehead h1'), null, 'initial app ready');
    await page.clock.install({time: now});
    await page.evaluate(async c => {
      const {addSlot, setPref} = await import('./game/storage.js');
      await addSlot(c); setPref('active', c.id); setPref('guide:' + c.id, 'done');
    }, fixture);
    await page.reload({waitUntil: 'domcontentloaded'});
    await until(page, name => document.documentElement.dataset.gate === 'open' && document.querySelector('.profile strong')?.textContent === name,
      fixture.name, 'synthetic character selected');
    await until(page, async id => (await (await import('./game/storage.js')).writerStatus(id)).mine, fixture.id, 'synthetic writer acquired');
    for (let i = 0; i < 5 && await page.locator('#modal[open]').count(); i++) {
      await page.locator('#modal[open] [data-act="close"]').first().click();
      await delay(50);
    }
    assert.equal(await page.locator('#modal[open]').count(), 0);
    const row = await read(page);
    check(row.current.optimization.automation.enabled === false, arm + ': manager begins disabled.');
    check(Object.entries(row.current.optimization.automation.actions).filter(([, a]) => a.enabled).map(([id]) => id).join(',') === 'AUTO-01,AUTO-11,AUTO-12,AUTO-13,AUTO-14', arm + ': actual safe action defaults retained.');
    return page;
  }
  async function pending(page) {
    return page.evaluate(async id => {
      const c = (await (await import('./game/storage.js')).rawSlot(id)).current;
      const {codexCatalog} = await import('./game/expansion/sources.js');
      const {CODEX_MILESTONES, codexProgress} = await import('./game/expansion/codex.js');
      const d = c.expansion.codex, key = Object.keys(d.seen).sort().find(key => !d.claimed.includes(key));
      if (key) return {kind: 'discovery', key, name: codexCatalog()[key].name};
      const goal = CODEX_MILESTONES.find(n => n <= codexProgress(c).seen && !d.claimed.includes('milestone:' + n));
      return goal ? {kind: 'milestone', goal} : null;
    }, fixture.id);
  }
  try {
    await mkdir('qa/results', {recursive: true});
    const manual = await seed('manual');
    evidence.initial = {id: fixture.id, stones: fixture.stones, inventoryHash: digest(fixture.inventory), defaultActions: 5,
      grants: 'Disclosed synthetic realm3/level10 fixture and initial resources; no grants or direct mutations after addSlot.'};
    await click(manual, 'manual', '[data-nav="codex"]', 'Navigate to codex');
    await until(manual, () => location.hash === '#codex' && !!document.querySelector('[data-collection="search"]'), null, 'codex route');
    let claims = 0;
    for (; claims < 1000; claims++) {
      const next = await pending(manual); if (!next) break;
      if (next.kind === 'discovery') {
        await manual.locator('[data-collection="search"]').fill(next.name);
        traces.manual.push({kind: 'fill', selector: '[data-collection="search"]', value: next.name, description: 'Find earned discovery'});
        const encoded = encodeURIComponent(next.key);
        await click(manual, 'manual', 'main [data-act="collectionItem:' + encoded + '"]', 'Open ' + next.key);
        await clickCommit(manual, 'manual', '#modal[open] [data-act="collectionClaim:' + encoded + '"]', 'Claim ' + next.key,
          c => c.expansion.codex.claimed.includes(next.key));
        await click(manual, 'manual', '#modal[open] [data-act="close"]', 'Close discovery dialog');
      } else {
        await clickCommit(manual, 'manual', 'main [data-act="collectionMilestone:' + next.goal + '"]', 'Claim milestone ' + next.goal,
          c => c.expansion.codex.claimed.includes('milestone:' + next.goal));
      }
    }
    check(claims > 0 && claims < 1000 && !(await pending(manual)), 'Manual arm claims every earned discovery and milestone through visible controls.');
    const manualFinal = (await read(manual)).current;
    await manual.screenshot({path: 'qa/results/opt-interaction-manual.png', fullPage: false});
    // Close this context so background timers cannot change the completed arm.
    await contexts[0].close();

    const automatic = await seed('automatic');
    const automaticInitial = (await read(automatic)).current;
    assert.equal(automaticInitial.stones, fixture.stones);
    assert.deepEqual(automaticInitial.inventory, fixture.inventory);
    check(automaticInitial.expansion.codex.claimed.length === 0, 'Automatic arm starts with the same pending rewards and no claimed receipts.');
    await click(automatic, 'automatic', '[data-nav="automation"]', 'Navigate to automation');
    await until(automatic, () => location.hash === '#automation' && !!document.querySelector('#optimization-automation-form'), null, 'automation route');
    for (const id of ['AUTO-01', 'AUTO-11', 'AUTO-12', 'AUTO-13'])
      await clickCommit(automatic, 'automatic', '[data-act="o:toggle:' + id + ':0"]', 'Disable unrelated default ' + id,
        c => !c.optimization.automation.actions[id].enabled);
    await clickCommit(automatic, 'automatic', '#optimization-automation-form button[type="submit"]', 'Save first-setup budget and offline policy');
    await clickCommit(automatic, 'automatic', '[data-act="o:master:1"]', 'Enable configured automation', c => c.optimization.automation.enabled);
    let clockSteps = 0;
    for (; clockSteps < 100; clockSteps++) {
      if (!(await pending(automatic))) break;
      const before = await read(automatic);
      // Advance at most5 seconds, below the30-second lease. The actual app
      // heartbeat/save loops run, and we wait for their durable commit.
      await automatic.clock.fastForward(5000);
      await until(automatic, async ({id, revision}) => (await (await import('./game/storage.js')).rawSlot(id)).revision > revision,
        {id: fixture.id, revision: before.revision}, 'automation cycle committed');
      const row = await read(automatic);
      assert.equal(await automatic.locator('html').getAttribute('data-readonly'), 'false', 'Lease stays active through bounded clock steps');
      assert(row.current.optimization.automation.actions['AUTO-14'].count <= claims, 'No duplicate codex reward');
    }
    check(clockSteps < 100 && !(await pending(automatic)), 'Actual app scheduler completes every pending reward while retaining the writer lease.');
    const automaticFinal = (await read(automatic)).current;
    assert.equal(automaticFinal.stones, manualFinal.stones);
    assert.deepEqual(automaticFinal.inventory, manualFinal.inventory);
    assert.deepEqual(automaticFinal.expansion.codex.claimed, manualFinal.expansion.codex.claimed);
    check(new Set(automaticFinal.expansion.codex.claimed).size === claims, 'Manual and automatic results have identical money, inventory and unique receipt arrays.');
    await automatic.screenshot({path: 'qa/results/opt-interaction-automatic.png', fullPage: false});
    const manualClicks = traces.manual.filter(x => x.kind === 'click').length;
    const automaticClicks = traces.automatic.filter(x => x.kind === 'click').length;
    assert.equal(automaticClicks, 7, 'First setup includes navigation, four unrelated-default toggles, save, and master toggle');
    const lowerBound = claims + 1;
    check(percent(lowerBound, automaticClicks) >= 60, 'Even the conservative one-navigation-plus-claims lower bound exceeds60% reduction including first setup.');
    evidence.measurement = {claimCommands: claims, manualClicks, manualSearchInputs: traces.manual.filter(x => x.kind === 'fill').length,
      automaticFirstSetupClicks: automaticClicks, automaticFirstSetupInputs: 0, clockSteps, simulatedStepMs: 5000,
      actualClickReductionPercent: percent(manualClicks, automaticClicks),
      actualInteractionReductionPercent: percent(traces.manual.length, traces.automatic.length),
      conservativeManualLowerBoundClicks: lowerBound, conservativeReductionPercent: percent(lowerBound, automaticClicks),
      firstSetupMapping: {navigation: 1, defaultActionToggles: 4, savePolicy: 1, masterToggle: 1},
      repeatedPresetEnableClicks: 1,
      final: {stones: manualFinal.stones, inventoryHash: digest(manualFinal.inventory), receiptHash: digest(manualFinal.expansion.codex.claimed), receiptCount: claims},
      caveat: 'Measured visible controls for this collection workload only. Search input events are counted separately; setup and actual dialog opening/closing are included. No general time-saving or all-gameplay percentage claim.'};
    assert.equal(errors.length, 0, 'No browser exceptions');
    evidence.status = 'PASS';
  } catch (error) {
    evidence.status = 'FAIL'; evidence.failure = error.stack || error.message; throw error;
  } finally {
    await writeFile('qa/results/opt-interaction-browser.json', JSON.stringify(evidence, null, 2));
    for (const context of contexts) await context.close().catch(() => {});
  }
  return checks;
}
