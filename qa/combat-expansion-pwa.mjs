import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname, resolve, sep} from 'node:path';
import {pathToFileURL} from 'node:url';

const [baseline] = process.argv.slice(2);
assert.ok(baseline, 'Usage: node qa/combat-expansion-pwa.mjs <verified R22 checkout>');
const git = args => execFileSync('git', ['-C', baseline, ...args], {encoding: 'utf8'}).trim();
assert.equal(git(['rev-parse', 'HEAD']), '876feed5a7ab2fcd8e00513ff536dab3f79fc4d0');
assert.equal(git(['status', '--porcelain', '--', 'dist']), '');

const playwright = process.env.TTPT_PLAYWRIGHT_MODULE;
const {chromium} = await import(playwright ? pathToFileURL(resolve(playwright)).href : 'playwright');
const oldRoot = resolve(baseline, 'dist');
const candidate = resolve('dist');
const releases = await Promise.all([oldRoot, candidate].map(async path => JSON.parse(await readFile(resolve(path, 'release.json')))));
assert.equal(releases[0].release_id, '0.4.27-site-action-dots');
assert.notEqual(releases[0].release_id, releases[1].release_id);
const mime = {'.js':'text/javascript', '.html':'text/html', '.css':'text/css', '.json':'application/json', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg'};
let root = oldRoot;
const server = createServer(async (request, response) => {
  const route = new URL(request.url, 'http://127.0.0.1').pathname;
  response.setHeader('Cache-Control', 'no-store');
  if (route === '/access-check.json') {
    response.writeHead(200, {'Content-Type': 'application/json'});
    response.end(JSON.stringify({site:'tu-tien-phi-thang', scope:'9'.repeat(64), legacy:false}));
    return;
  }
  const file = resolve(root, '.' + (route === '/' ? '/index.html' : route));
  try {
    assert.ok(file.startsWith(root + sep));
    const bytes = await readFile(file);
    response.writeHead(200, {'Content-Type': mime[extname(file)] || 'application/octet-stream'});
    response.end(bytes);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done, reject) => server.once('error', reject).listen(0, '127.0.0.1', done));
const url = 'http://127.0.0.1:' + server.address().port + '/';
const errors = [];
let browser;
try {
  browser = await chromium.launch({executablePath: process.env.TTPT_CHROMIUM, args:['--no-sandbox']});
  const context = await browser.newContext({viewport:{width:390,height:844}, hasTouch:true, isMobile:true});
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.locator('main .hero').waitFor({timeout:60000});
  const source = await page.evaluate(async () => {
    const {createCharacter} = await import('/game/engine.js');
    const store = await import('/game/storage.js');
    const c = createCharacter({name:'R22 PWA QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r22-pwa'});
    c.stones = '800';
    c.training = false;
    c.qaExtension = {preserved: ['attributes', 'receipts']};
    await store.addSlot(c);
    await store.editSlot(c.id, draft => { draft.stones = '804'; return 'synthetic receipt'; }, {operationId:'pwa-qa-original'});
    return store.rawSlot(c.id);
  });
  root = candidate;
  await page.reload();
  await page.locator('main .hero').waitFor({timeout:60000});
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  const result = await page.evaluate(async id => {
    const store = await import('/game/storage.js');
    const registration = await navigator.serviceWorker.ready;
    const served = await (await fetch('/release.json')).json();
    return {slot:await store.rawSlot(id), release:served.release_id, sha:served.runtime_sha256,
      worker:registration.active?.state, cache:await caches.keys()};
  }, source.id);
  assert.deepEqual(result.slot, source);
  assert.equal(result.release, releases[1].release_id);
  assert.equal(result.sha, releases[1].runtime_sha256);
  assert.equal(result.worker, 'activated');
  assert.deepEqual(result.cache.filter(key => key.startsWith('tu-tien-shell-')), ['tu-tien-shell-' + releases[1].release_id]);

  await context.setOffline(true);
  await page.reload();
  await page.getByText('Cần kết nối mạng để xác minh đăng nhập và mở game.').waitFor();
  await context.setOffline(false);
  await page.reload();
  await page.locator('main .hero').waitFor({timeout:60000});
  const recovered = await page.evaluate(async id => (await import('/game/storage.js')).rawSlot(id), source.id);
  assert.deepEqual(recovered, source);

  root = oldRoot;
  await page.reload();
  await page.locator('main .hero').waitFor({timeout:60000});
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  const rolledBack = await page.evaluate(async id => ({
    slot: await (await import('/game/storage.js')).rawSlot(id),
    release: await (await fetch('/release.json')).json()
  }), source.id);
  assert.equal(rolledBack.release.release_id, releases[0].release_id);
  assert.equal(rolledBack.release.runtime_sha256, releases[0].runtime_sha256);
  assert.deepEqual(rolledBack.slot, source);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({baseline:releases[0].release_id, candidate:result.release,
    runtimeSha256:result.sha, worker:result.worker, savedEnvelopeEqual:true, offlineSignInGate:true,
    sameOriginRollback:true, errors}));
} finally {
  await browser?.close();
  server.close();
}
