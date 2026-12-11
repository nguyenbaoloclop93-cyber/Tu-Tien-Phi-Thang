import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Validate references without executing browser modules or service-worker code.
// The game uses literal ES module paths; query strings may select a release.
const withoutComments = source => source.replace(
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
  (match, literal) => literal || match.replace(/[^\n]/g, ' ')
);

export async function checkSite(directory = 'dist') {
  const root = path.resolve(directory), files = [], failures = [], checked = new Set();
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, {withFileTypes: true})) {
      if (entry.name.startsWith('.') || /^(qa-|server$)/.test(entry.name)) continue;
      const file = path.join(dir, entry.name);
      if (file === path.join(root, 'access-check.json')) continue;
      if (entry.isDirectory()) await walk(file);
      else files.push(file);
    }
  }
  await walk(root);
  const shipped = new Set(files);

  function reference(from, value, kind) {
    const ref = value.trim();
    if (!ref || ref.startsWith('#') || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref)) return;
    const label = path.relative(root, from) + ' (' + kind + '): ' + ref;
    let name;
    try { name = decodeURIComponent(ref.split(/[?#]/, 1)[0]); }
    catch { failures.push(label + ' — invalid URL encoding'); return; }
    let target = path.resolve(ref.startsWith('/') ? root : path.dirname(from), name.replace(/^\/+/, ''));
    if (target === root && kind !== 'module') target = path.join(root, 'index.html');
    if (!target.startsWith(root + path.sep)) {
      failures.push(label + ' — outside the packaged directory');
    } else if (!shipped.has(target)) {
      failures.push(label + ' — missing packaged file');
    }
    checked.add(label);
  }

  const index = path.join(root, 'index.html');
  for (const required of ['index.html', 'sw.js']) {
    if (!shipped.has(path.join(root, required))) failures.push(required + ' — missing entrypoint');
  }
  for (const file of files) {
    const ext = path.extname(file);
    if (!['.js', '.css', '.html', '.webmanifest'].includes(ext)) continue;
    const source = await fs.readFile(file, 'utf8');
    if (ext === '.js') {
      const clean = withoutComments(source);
      const staticImports = /\b(?:import|export)\s+(?:[^"'`;]*?\bfrom\s*)?(["'])([^"'\\]+)\1/g;
      for (const match of clean.matchAll(staticImports)) {
        if (/^(?:\.{1,2}\/|\/)/.test(match[2])) reference(file, match[2], 'module');
      }
      const dynamicImports = /\bimport\s*\(\s*(["'])([^"'\\]+)\1\s*([),+])/g;
      for (const match of clean.matchAll(dynamicImports)) {
        // A concatenated release query still has a complete static file path.
        if (match[3] === '+' && !/[?#]/.test(match[2])) continue;
        if (/^(?:\.{1,2}\/|\/)/.test(match[2])) reference(file, match[2], 'module');
      }
      if (file === path.join(root, 'sw.js')) {
        const assets = clean.match(/\b(?:const|let)\s+ASSETS\s*=\s*\[([\s\S]*?)\]\s*;/);
        if (!assets) failures.push('sw.js — missing literal ASSETS list');
        else {
          const values = /(["'])([^"'\\]+)\1/g;
          for (const match of assets[1].matchAll(values)) reference(file, match[2], 'precache');
          if (assets[1].replace(values, '').replace(/[\s,]/g, '')) {
            failures.push('sw.js — ASSETS must contain only literal file paths');
          }
        }
      }
    } else if (ext === '.css') {
      const clean = source.replace(/\/\*[\s\S]*?\*\//g, '');
      const urls = /\burl\(\s*(?:(["'])([\s\S]*?)\1|([^)]*?))\s*\)/g;
      for (const match of clean.matchAll(urls)) reference(file, match[2] ?? match[3], 'CSS URL');
      for (const match of clean.matchAll(/@import\s+(["'])([^"']+)\1/g)) reference(file, match[2], 'CSS import');
    } else if (file === index) {
      // Navigation links (including the Sites sign-in route) are not assets.
      const html = source.replace(/<!--[\s\S]*?-->/g, '');
      for (const tag of html.matchAll(/<(?:link|script|img|source|audio|video|iframe)\b[^>]*>/gi)) {
        for (const attr of tag[0].matchAll(/\b(?:href|src|poster)\s*=\s*(?:(["'])([\s\S]*?)\1|([^\s>]+))/gi)) {
          reference(file, attr[2] ?? attr[3], 'HTML asset');
        }
      }
    } else if (ext === '.webmanifest') {
      const manifest = JSON.parse(source);
      for (const icon of manifest.icons || []) if (icon.src) reference(file, icon.src, 'manifest icon');
    }
  }
  if (failures.length) throw Error('Site preflight failed:\n' + [...new Set(failures)].map(x => '  ' + x).join('\n'));
  console.log('Site preflight passed: ' + checked.size + ' local references, ' + files.length + ' packaged files.');
  return {references: checked.size, files: files.length};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkSite(process.argv[2] || 'dist');
}
