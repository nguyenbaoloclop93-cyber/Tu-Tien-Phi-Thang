import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

const [manifestPath] = process.argv.slice(2);
assert.ok(manifestPath && process.argv.length === 3, 'Usage: node scripts/verify-production-runtime.mjs <production manifest>');

const {OFFICIAL_SITE: site} = JSON.parse(await readFile(new URL('../docs/PROJECT_REGISTRY.json', import.meta.url)));
assert.equal(site.url, 'https://tutienphithang.coralwatermelon256.chatgpt.site/');
const manifest = JSON.parse(await readFile(manifestPath));
const hash = data => createHash('sha256').update(data).digest('hex');
assert.equal(manifest.release_id, site.release_id);
assert.equal(hash(JSON.stringify(manifest.files)), site.runtime_sha256);
assert.equal(manifest.runtime_sha256, site.runtime_sha256);
assert.ok(manifest.files.length > 0 && new Set(manifest.files.map(file => file.path)).size === manifest.files.length);

async function request(path) {
  const url = new URL(path, site.url);
  assert.equal(url.origin, new URL(site.url).origin);
  const response = await fetch(url, {redirect: 'error', signal: AbortSignal.timeout(15000)});
  assert.equal(response.status, 200, path);
  return response;
}

async function readRelease() {
  const release = await (await request('release.json')).json();
  assert.equal(release.release_id, site.release_id);
  assert.equal(release.runtime_sha256, site.runtime_sha256);
  return release;
}

const release = await readRelease();
const mismatches = [];
let index = 0;
await Promise.all(Array.from({length: 8}, async () => {
  while (index < manifest.files.length) {
    const file = manifest.files[index++];
    try {
      assert.ok(file.path.split('/').every(segment => segment && segment !== '..' && segment !== '.'));
      const path = file.path === 'index.html' ? '/' : file.path.split('/').map(encodeURIComponent).join('/');
      const data = Buffer.from(await (await request(path)).arrayBuffer());
      assert.equal(data.byteLength, file.bytes, 'byte count');
      assert.equal(hash(data), file.sha256, 'SHA-256');
    } catch (error) {
      mismatches.push({path: file.path, reason: error.message});
    }
  }
}));
assert.deepEqual(mismatches, [], 'Production bytes differ from the release manifest');
assert.deepEqual(await readRelease(), release, 'Production release changed during verification');
console.log(JSON.stringify({
  url: site.url, releaseId: release.release_id, files: manifest.files.length,
  runtimeSha256: release.runtime_sha256, saveVersion: release.save_version,
  databaseVersion: release.database_version, optimizationVersion: release.optimization_version
}));
