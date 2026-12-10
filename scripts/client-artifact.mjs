import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

export const MANIFEST_NAME = 'build-manifest.json';
export const RUNTIME_DIRECTORY = '.build/runtime';
export const ARTIFACT_SCHEMA = 'ttpt-client-artifact-v1';
export const MIME = Object.freeze({
  '.js':'text/javascript', '.json':'application/json', '.css':'text/css',
  '.html':'text/html', '.webmanifest':'application/manifest+json',
  '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon',
  '.woff':'font/woff', '.woff2':'font/woff2', '.txt':'text/plain'
});
export const sha256 = value => createHash('sha256').update(value).digest('hex');
const order = (a,b) => a < b ? -1 : a > b ? 1 : 0;
export function relativePath(value) {
  if (typeof value !== 'string' || !value || /[\x00-\x1f\x7f\\]/.test(value) || path.posix.isAbsolute(value) ||
      value.split('/').some(part => !part || part === '.' || part === '..'))
    throw Error('Invalid artifact path: ' + value);
  return value;
}
export function sourceOnly(value) {
  return /(?:-factory|-metadata|-eager)\.js$/.test(value) || value === 'game/items-meta.js';
}
export function publicSource(value) {
  return !value.split('/').some(part => part.startsWith('.') || part === 'server' || part.startsWith('qa-')) && !sourceOnly(value);
}
export async function listFiles(root, {accept = () => true, skipDirectory = () => false} = {}) {
  const files = [];
  async function visit(relative = '') {
    const entries = await fs.readdir(path.join(root, relative), {withFileTypes:true});
    entries.sort((a,b) => order(a.name,b.name));
    for (const entry of entries) {
      const name = relative ? relative + '/' + entry.name : entry.name;
      if (entry.isSymbolicLink()) throw Error('Symlinks are not valid artifact inputs: ' + name);
      if (entry.isDirectory()) { if (!skipDirectory(name)) await visit(name); }
      else if (entry.isFile() && accept(name)) files.push(relativePath(name));
    }
  }
  await visit();
  return files.sort(order);
}
export function aggregate(files) {
  const hash = createHash('sha256');
  for (const name of Object.keys(files).sort(order)) {
    const value = files[name];
    hash.update(name+'\n'+value.bytes+'\n'+value.sha256+'\n');
  }
  return hash.digest('hex');
}
async function inventory(root, names) {
  const rows = {};
  for (const name of [...names].sort(order)) {
    const bytes = await fs.readFile(path.join(root, relativePath(name)));
    rows[name] = {bytes:bytes.length, sha256:sha256(bytes)};
  }
  return rows;
}
export async function sourceSnapshot(projectRoot) {
  const names = [];
  for (const directory of ['dist','scripts','server']) {
    const found = await listFiles(path.join(projectRoot,directory), {
      accept: name => !name.split('/').some(part => part.startsWith('.') || part.startsWith('qa-')),
      skipDirectory: name => name.split('/').some(part => part.startsWith('.') || part.startsWith('qa-')) || directory === 'dist' && name === 'server'
    });
    names.push(...found.map(name => directory+'/'+name));
  }
  names.push('package.json','package-lock.json','vercel.json','.openai/hosting.json');
  const files = await inventory(projectRoot,names);
  return {scope:'canonical-runtime-build-inputs-path-size-sha256-v1',sha256:aggregate(files),files};
}
export function sameSnapshot(a,b) {
  return a?.scope === b?.scope && a?.sha256 === b?.sha256 && JSON.stringify(a?.files) === JSON.stringify(b?.files);
}
export async function outputSnapshot(runtimeRoot) {
  return inventory(runtimeRoot,await listFiles(runtimeRoot,{accept:name=>name !== MANIFEST_NAME}));
}
export async function writeManifest(projectRoot,runtimeRoot,metadata,expectedSource) {
  const source = await sourceSnapshot(projectRoot);
  if (expectedSource && !sameSnapshot(source,expectedSource)) throw Error('Canonical source changed while the runtime was being compiled.');
  const outputs = await outputSnapshot(runtimeRoot);
  const clientFiles = Object.fromEntries(Object.entries(outputs).filter(([name])=>name.startsWith('dist/')));
  const manifest = {
    schema:ARTIFACT_SCHEMA,
    sourceCommit:/^[a-f0-9]{40}$/.test(process.env.TTPT_SOURCE_SHA || process.env.GITHUB_SHA || '') ? (process.env.TTPT_SOURCE_SHA || process.env.GITHUB_SHA) : null,
    source,compiler:metadata.compiler,compilerDiagnostics:metadata.compilerDiagnostics || {},
    clientGraph:metadata.clientGraph || {},entryPoints:metadata.entryPoints || [],
    outputs,outputSha256:aggregate(outputs),clientSha256:aggregate(clientFiles)
  };
  await fs.writeFile(path.join(runtimeRoot,MANIFEST_NAME),JSON.stringify(manifest,null,2)+'\n');
  return manifest;
}
export async function validateRuntime(projectRoot,{runtimeRoot=path.join(projectRoot,RUNTIME_DIRECTORY),checkSource=true}={}) {
  let manifest;
  try { manifest = JSON.parse(await fs.readFile(path.join(runtimeRoot,MANIFEST_NAME),'utf8')); }
  catch(error) { throw Error('Compiled runtime is missing or has no valid manifest. Run npm run build.',{cause:error}); }
  if (manifest.schema !== ARTIFACT_SCHEMA || !manifest.outputs || !manifest.source || !manifest.compiler)
    throw Error('Unsupported or incomplete compiled runtime manifest. Run npm run build.');
  for (const [name,row] of Object.entries(manifest.outputs)) {
    relativePath(name);
    if (!Number.isSafeInteger(row?.bytes) || row.bytes < 0 || !/^[a-f0-9]{64}$/.test(row?.sha256 || '')) throw Error('Invalid compiled runtime file record: '+name);
  }
  if (checkSource && !sameSnapshot(await sourceSnapshot(projectRoot),manifest.source))
    throw Error('Compiled runtime is stale: canonical source, build configuration or dependency lock changed. Run npm run build.');
  const actual = await outputSnapshot(runtimeRoot);
  if (JSON.stringify(actual) !== JSON.stringify(manifest.outputs) || aggregate(actual) !== manifest.outputSha256)
    throw Error('Compiled runtime output does not match its manifest. Run npm run build.');
  const client = Object.fromEntries(Object.entries(actual).filter(([name])=>name.startsWith('dist/')));
  if (aggregate(client) !== manifest.clientSha256 || !client['dist/index.html'] || !client['dist/start.js'] || !client['dist/sw.js'])
    throw Error('Compiled client is incomplete or has an invalid aggregate hash.');
  for (const name of Object.keys(client)) if (!publicSource(name.slice(5))) throw Error('Source-only file leaked into compiled client: '+name);
  return {runtimeRoot,clientRoot:path.join(runtimeRoot,'dist'),manifest,publicFiles:new Set(Object.keys(client).map(name=>name.slice(5)))};
}
export async function promoteRuntime(projectRoot,stagingRoot) {
  const buildRoot=path.resolve(projectRoot,'.build'),target=path.join(buildRoot,'runtime');
  const stage=path.resolve(stagingRoot);
  if (path.dirname(stage)!==buildRoot || !path.basename(stage).startsWith('staging-')) throw Error('Invalid staging runtime location.');
  await validateRuntime(projectRoot,{runtimeRoot:stage});
  const previous=path.join(buildRoot,'previous-runtime');
  // Both directories contain derived build output only. The live runtime is
  // replaced after complete validation; an unsuccessful rename restores it.
  await fs.rm(previous,{recursive:true,force:true});
  let hadPrevious=false,installed=false;
  try {
    try { await fs.rename(target,previous); hadPrevious=true; }
    catch(error) { if(error.code !== 'ENOENT')throw error; }
    await fs.rename(stage,target); installed=true;
  } catch(error) {
    if (hadPrevious && !installed) await fs.rename(previous,target);
    throw error;
  }
  return target;
}
