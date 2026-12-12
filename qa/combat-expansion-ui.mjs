import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:3621/');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname));
url.searchParams.set('save', 'expansion');
const playwright = process.env.TTPT_PLAYWRIGHT_MODULE;
const {chromium} = await import(playwright ? pathToFileURL(resolve(playwright)).href : 'playwright');
const browser = await chromium.launch({executablePath:process.env.TTPT_CHROMIUM, args:['--no-sandbox']});
const evidence = [];
try {
  for (const width of [390, 1440]) {
    url.hash = '';
    const context = await browser.newContext({viewport:{width,height:844}, isMobile:width===390, hasTouch:width===390});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url.href);
    await page.locator('main .hero').waitFor({timeout:60000});
    const id = await page.evaluate(async () => {
      const {createCharacter} = await import('/game/engine.js');
      const {startBattle,setBattlePaused} = await import('/game/combat.js');
      const {initializeNewExpandedBag} = await import('/game/bag-space.js');
      const store = await import('/game/storage.js');
      const now = Date.now();
      const c = createCharacter({name:'Chiến đấu QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'release-ui'}, now);
      initializeNewExpandedBag(c);
      c.stones = '10000';
      startBattle(c,'wolf',now);
      setBattlePaused(c,c.battle.receipt,true);
      await store.addSlot(c);
      store.setPref('active', c.id);
      return c.id;
    });
    async function navigate(hash) {
      url.hash = hash;
      await page.goto(url.href);
    }
    const read = () => page.evaluate(async id => (await (await import('/game/storage.js')).rawSlot(id)).current, id);
    await navigate('combat');
    await page.reload();
    const manual = page.locator('[data-act="battleControl:manual"]');
    await manual.waitFor({timeout:60000});
    const close = page.locator('dialog[open] [data-act="close"]').first();
    if (await close.isVisible()) await close.click();
    const initial = await read();
    await manual.click();
    await page.locator('[data-act="battleAction:basic"]').click();
    await page.getByText('Lượt kế tiếp dùng Đánh thường.').waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

    await navigate('bag');
    await page.getByRole('region', {name:'Trạng thái trận đang diễn ra'}).waitFor();
    const expand = page.locator('[data-act="bagExpand:10"]');
    await expand.click();
    await page.locator('#bagexpandform button').click();
    await page.locator('#bagexpandform').waitFor({state:'hidden'});
    const bought = await read();
    assert.equal(bought.journey.bagSpace.extra - initial.journey.bagSpace.extra, 10);
    assert.ok(BigInt(bought.stones) < BigInt(initial.stones));

    await navigate('cultivate');
    await page.getByRole('region', {name:'Trạng thái trận đang diễn ra'}).waitFor();
    await page.reload();
    await page.getByRole('region', {name:'Trạng thái trận đang diễn ra'}).waitFor();
    const restored = await read();
    assert.equal(restored.battle.receipt, initial.battle.receipt);
    assert.equal(restored.battle.manualCommand, 'basic');
    assert.equal(restored.battle.elapsed, initial.battle.elapsed);
    assert.equal(restored.stones, bought.stones);
    await navigate('combat');
    await page.locator('[data-act="resumeBattle"]').click();
    await page.waitForFunction(async id => {
      const state = await (await import('/game/storage.js')).rawSlot(id);
      return state.current.battle?.turns === 1 && state.current.battle.manualCommand === undefined;
    }, id, {timeout:15000});
    await page.locator('[data-act="retreat"]').click();
    await page.getByRole('heading', {name:'Đã rút lui', exact:true}).waitFor();
    await page.getByRole('heading', {name:'Trảm Yêu Nhật Ký'}).waitFor();
    assert.deepEqual(errors, []);
    evidence.push({width, manualTurn:true, pausedAcrossReload:true, bagSlotsBought:10, huntJournal:true, errors});
    await context.close();
  }
  console.log(JSON.stringify(evidence));
} finally {
  await browser.close();
}
