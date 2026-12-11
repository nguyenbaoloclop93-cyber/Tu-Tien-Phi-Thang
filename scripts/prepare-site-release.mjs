import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Run explicitly before the final build/commit. Builds never rewrite source.
const release = JSON.parse(await fs.readFile('dist/release.json', 'utf8'));
const pkg = JSON.parse(await fs.readFile('package.json', 'utf8'));
const version = (await fs.readFile('dist/game/data.js', 'utf8')).match(/export const VERSION = '([^']+)'/)?.[1];
if (release.application_version !== version || pkg.version !== version) throw Error('Release, package and game versions differ.');
if (!/^[a-zA-Z0-9.-]+$/.test(release.release_id)) throw Error('Invalid release ID.');

const args = process.argv.slice(2), at = args.indexOf('--qa-log');
if (at !== -1) {
  const logPath = args[at + 1];
  if (!logPath) throw Error('Missing --qa-log path.');
  const log = await fs.readFile(logPath, 'utf8');
  const count = name => Number(log.match(new RegExp('^(?:#|ℹ) ' + name + ' (\\d+)$', 'm'))?.[1] ?? NaN);
  const passed = count('pass'), failed = count('fail'), skipped = count('skipped'), total = count('tests');
  if (!Number.isSafeInteger(total) || !total || passed !== total || failed !== 0 || skipped !== 0) throw Error('The QA log does not show a complete passing run.');
  release.qa = {runner:'npm test',total,passed,failed,skipped,log_sha256:createHash('sha256').update(log).digest('hex')};
}

const bootPath = 'dist/boot.js';
await fs.writeFile(bootPath, (await fs.readFile(bootPath, 'utf8')).replace(/const RELEASE = '[^']+';/, `const RELEASE = '${release.release_id}';`));
const htmlPath = 'dist/index.html';
await fs.writeFile(htmlPath, (await fs.readFile(htmlPath, 'utf8'))
  .replace(/name="app-version" content="[^"]+"/, `name="app-version" content="${version}"`)
  .replace(/(\.(?:css|js)\?v=)[^"']+/g, '$1' + release.release_id));

const files = [];
async function walk(dir) {
  for (const entry of await fs.readdir(dir, {withFileTypes:true})) {
    if (entry.name.startsWith('.') || /^(qa-|server$)/.test(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (file !== 'dist/access-check.json') files.push(file);
  }
}
await walk('dist'); files.sort();
const cacheable = files.filter(file => !['dist/index.html','dist/sw.js'].includes(file)).map(file => './' + file.slice(5));
const isLazyImage = file => /\.webp$/i.test(file) || /^\.\/assets\/items\/.*\.svg$/i.test(file);
const lazyAssets = cacheable.filter(isLazyImage);
const assets = cacheable.filter(file => !isLazyImage(file));
const swPath = 'dist/sw.js';
let sw = await fs.readFile(swPath, 'utf8');
sw = sw.replace(/const RELEASE = '[^']+';/, `const RELEASE = '${release.release_id}';`);
if (!/const ASSETS = \[[\s\S]*?\];/.test(sw)) throw Error('Service worker ASSETS list is missing.');
if (!/const LAZY_ASSETS = \[[\s\S]*?\];/.test(sw)) throw Error('Service worker LAZY_ASSETS list is missing.');
sw = sw.replace(/const ASSETS = \[[\s\S]*?\];/, 'const ASSETS = ' + JSON.stringify(assets, null, 2) + ';');
sw = sw.replace(/const LAZY_ASSETS = \[[\s\S]*?\];/, 'const LAZY_ASSETS = ' + JSON.stringify(lazyAssets, null, 2) + ';');
await fs.writeFile(swPath, sw);

const rows = [];
for (const file of files.filter(file => file !== 'dist/release.json')) {
  const data = await fs.readFile(file);
  rows.push({path:file.slice(5),bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
}
release.runtime_sha256 = createHash('sha256').update(JSON.stringify(rows)).digest('hex');
release.prepared_at = new Date().toISOString();
await fs.writeFile('docs/SITES_RUNTIME_MANIFEST.json', JSON.stringify({
  release_id:release.release_id,hash_scope:'Sorted runtime path/bytes/SHA-256 records, excluding release.json and generated Worker',
  runtime_sha256:release.runtime_sha256,files:rows
}, null, 2) + '\n');
await fs.writeFile('dist/release.json', JSON.stringify(release, null, 2) + '\n');
console.log(`${release.release_id}: ${assets.length} precached shell assets, ${lazyAssets.length} on-demand images, runtime ${release.runtime_sha256}`);
