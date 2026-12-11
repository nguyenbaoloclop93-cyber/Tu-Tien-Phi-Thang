import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),script=path.join(root,'scripts/build-preview.mjs');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
async function files(dir,prefix=''){const rows=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name),key=path.posix.join(prefix,entry.name);if(entry.isDirectory())rows.push(...await files(p,key));else if(entry.isFile())rows.push({key,hash:hash(await fs.readFile(p))});}return rows.sort((a,b)=>a.key.localeCompare(b.key));}
test('Preview build preserves every source byte, excludes Worker/private QA and isolates browser saves',async()=>{
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'ttpt-preview-'));
 try{
  await fs.cp(path.join(root,'dist'),path.join(temp,'dist'),{recursive:true});await fs.mkdir(path.join(temp,'dist/server'),{recursive:true});await fs.writeFile(path.join(temp,'dist/server/private.js'),'server only');await fs.writeFile(path.join(temp,'dist/qa-never.html'),'test only');await fs.writeFile(path.join(temp,'dist/.private'),'private');await fs.writeFile(path.join(temp,'dist/access-check.json'),'existing probe must not leak');
  const before=await files(path.join(temp,'dist'));execFileSync(process.execPath,[script],{cwd:temp,env:{...process.env,VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_SHA:'a'.repeat(40)},stdio:'pipe'});assert.deepEqual(await files(path.join(temp,'dist')),before);
  const output=await files(path.join(temp,'preview-dist')),allowed=before.filter(x=>!x.key.split('/').some(part=>part.startsWith('.')||part==='server'||part.startsWith('qa-')||part==='access-check.json'));assert.deepEqual(output.filter(x=>!['access-check.json','preview-provenance.json'].includes(x.key)),allowed);
  const info=JSON.parse(await fs.readFile(path.join(temp,'preview-dist/access-check.json'),'utf8'));assert.equal(info.site,'tu-tien-phi-thang');assert.equal(info.legacy,false);assert.match(info.scope,/^[a-f0-9]{64}$/);assert.notEqual(info.scope,'b'.repeat(64));assert.notEqual(info.scope,'0'.repeat(64));
  const provenance=JSON.parse(await fs.readFile(path.join(temp,'preview-dist/preview-provenance.json'),'utf8'));assert.equal(provenance.source_commit,'a'.repeat(40));assert.equal(provenance.scope,info.scope);assert.equal(provenance.save_version,8);assert.equal(provenance.database_version,3);
  const blocked=spawnSync(process.execPath,[script],{cwd:temp,env:{...process.env,VERCEL_ENV:'production'},encoding:'utf8'});assert.notEqual(blocked.status,0);assert.match(blocked.stderr,/restricted to Vercel Preview/);assert.deepEqual(await files(path.join(temp,'preview-dist')),output);
 }finally{await fs.rm(temp,{recursive:true,force:true});}
});
