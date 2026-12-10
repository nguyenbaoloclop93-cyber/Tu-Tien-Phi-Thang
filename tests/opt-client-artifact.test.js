import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {sourceSnapshot,writeManifest,validateRuntime,promoteRuntime,MANIFEST_NAME} from '../scripts/client-artifact.mjs';
import {createPreviewServer} from '../scripts/preview.mjs';

const metadata={compiler:{name:'fixture',version:'1',mode:'artifact-contract'},compilerDiagnostics:{contracts:{}},clientGraph:{'start.js':[]},entryPoints:['start.js']};
async function fixture(t){
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'ttpt-runtime-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  async function put(name,bytes){const file=path.join(root,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,bytes);}
  for(const [name,bytes] of Object.entries({
    'package.json':'{"type":"module"}', 'package-lock.json':'{"lockfileVersion":3}',
    'vercel.json':'{}','.openai/hosting.json':'{}','scripts/build.mjs':'// synthetic build',
    'server/access.js':'export const access = null;','dist/index.html':'<html>canonical</html>',
    'dist/start.js':'export const start = 1;','dist/sw.js':'// canonical worker',
    'dist/game/items-factory.js':'// maintained source only',
    'tests/fixtures/v0.4.0.json':'{"fixture":"synthetic"}',
    '.build/runtime/package.json':'{"type":"module"}',
    '.build/runtime/dist/index.html':'<html>compiled</html>',
    '.build/runtime/dist/start.js':'export const start=1;',
    '.build/runtime/dist/sw.js':'// emitted worker',
    '.build/runtime/dist/access-check.json':'{"scope":"standalone-beta"}'
  }))await put(name,bytes);
  const runtimeRoot=path.join(root,'.build/runtime');
  const manifest=await writeManifest(root,runtimeRoot,metadata);
  return {root,runtimeRoot,manifest,put};
}

test('OPT client artifact records canonical inputs separately from exact compiled outputs',async t=>{
  const {root,runtimeRoot,manifest}=await fixture(t);
  const result=await validateRuntime(root);
  assert.equal(result.clientRoot,path.join(runtimeRoot,'dist'));
  assert.notEqual(manifest.source.files['dist/start.js'].sha256,manifest.outputs['dist/start.js'].sha256);
  assert.ok(manifest.source.files['dist/game/items-factory.js']);
  assert.ok(!manifest.outputs['dist/game/items-factory.js']);
  assert.ok(!manifest.outputs[MANIFEST_NAME]);
  const original=await fs.readFile(path.join(runtimeRoot,MANIFEST_NAME),'utf8');
  await writeManifest(root,runtimeRoot,metadata);
  assert.equal(await fs.readFile(path.join(runtimeRoot,MANIFEST_NAME),'utf8'),original,'same inputs produce identical manifest bytes');
});

test('OPT preview fails closed for missing output, changed canonical source and changed dependency lock',async t=>{
  const {root,runtimeRoot,put}=await fixture(t);
  await fs.rm(path.join(runtimeRoot,MANIFEST_NAME));
  await assert.rejects(createPreviewServer({projectRoot:root}),/missing|manifest/);
  await writeManifest(root,runtimeRoot,metadata);
  await put('dist/start.js','export const start = 2;');
  await assert.rejects(createPreviewServer({projectRoot:root}),/stale/);
  await writeManifest(root,runtimeRoot,metadata);
  await put('package-lock.json','{"lockfileVersion":3,"changed":true}');
  await assert.rejects(createPreviewServer({projectRoot:root}),/stale/);
});

test('OPT artifact rejects tampered, missing and extra emitted files',async t=>{
  const {root,runtimeRoot,put}=await fixture(t);
  await put('.build/runtime/dist/start.js','export const start=2;');
  await assert.rejects(validateRuntime(root),/does not match/);
  await writeManifest(root,runtimeRoot,metadata);
  await fs.rm(path.join(runtimeRoot,'dist/start.js'));
  await assert.rejects(validateRuntime(root),/does not match/);
  await put('.build/runtime/dist/start.js','export const start=2;');
  await writeManifest(root,runtimeRoot,metadata);
  await put('.build/runtime/dist/unlisted.js','export const hidden=1;');
  await assert.rejects(validateRuntime(root),/does not match/);
});

test('OPT artifact refuses source-only modules and symlinks even with rewritten output records',async t=>{
  const {root,runtimeRoot,put}=await fixture(t);
  await put('.build/runtime/dist/game/items-factory.js','// source-only');
  await writeManifest(root,runtimeRoot,metadata);
  await assert.rejects(validateRuntime(root),/Source-only/);
  await fs.rm(path.join(runtimeRoot,'dist/game/items-factory.js'));
  await fs.symlink(path.join(root,'package.json'),path.join(runtimeRoot,'dist/link.json'));
  await assert.rejects(writeManifest(root,runtimeRoot,metadata),/Symlinks/);
});

test('OPT build cannot certify a runtime after canonical inputs change during compilation',async t=>{
  const {root,runtimeRoot,put}=await fixture(t);
  const before=await sourceSnapshot(root);
  await put('scripts/build.mjs','// changed while compiler was running');
  await assert.rejects(writeManifest(root,runtimeRoot,metadata,before),/changed while/);
});

test('OPT failed staging validation preserves the previous runtime; valid staging promotes completely',async t=>{
  const {root,runtimeRoot,put}=await fixture(t);
  const stage=path.join(root,'.build/staging-test');
  await fs.cp(runtimeRoot,stage,{recursive:true});
  await fs.writeFile(path.join(stage,'dist/start.js'),'invalid partial output');
  await assert.rejects(promoteRuntime(root,stage),/does not match/);
  assert.equal(await fs.readFile(path.join(runtimeRoot,'dist/start.js'),'utf8'),'export const start=1;');
  await put('.build/staging-test/dist/start.js','export const start=3;');
  await writeManifest(root,stage,metadata);
  await promoteRuntime(root,stage);
  assert.equal(await fs.readFile(path.join(runtimeRoot,'dist/start.js'),'utf8'),'export const start=3;');
  await validateRuntime(root);
  await assert.rejects(fs.access(stage),/ENOENT/);
});

test('OPT preview serves the compiled generation, synthetic identity and controlled fixtures; changed bytes fail closed',async t=>{
  const {root,put}=await fixture(t),server=await createPreviewServer({projectRoot:root});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  assert.equal(await fetch(base).then(r=>r.text()),'<html>compiled</html>');
  assert.deepEqual(await fetch(base+'/access-check.json').then(r=>r.json()),{site:'tu-tien-phi-thang',scope:'0'.repeat(64),legacy:true});
  assert.deepEqual(await fetch(base+'/qa-v040.json').then(r=>r.json()),{fixture:'synthetic'});
  for(const name of ['server/access.js','game/items-factory.js','%2e%2e%2fpackage.json'])assert.equal((await fetch(base+'/'+name)).status,404);
  await put('.build/runtime/dist/start.js','export const start=2;');
  assert.equal((await fetch(base+'/start.js')).status,503);
  assert.equal((await fetch(base,{method:'HEAD'})).status,200);
  assert.equal((await fetch(base,{method:'POST'})).status,405);
});
