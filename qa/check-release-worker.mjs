// Private Chromium integration suite. Every app and asset response comes
// from the built Site Worker. Browser profiles and QA identities are transient.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';

const [r22]=process.argv.slice(2);
assert.ok(r22,'Provide the verified R22 checkout');
const exec=promisify(execFile);
const meta=JSON.parse(await readFile('dist/release.json'));
let storageFixture=false;
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost');
  assert.equal(path.origin,'http://localhost');
  const url=new URL(path.pathname+path.search,meta.official_site);
  assert.equal(url.origin,new URL(meta.official_site).origin);
  const response=await worker.fetch(new Request(url,{method:req.method,headers:{'oai-authenticated-user-id':'synthetic-qa-worker'}}));
  res.writeHead(response.status,Object.fromEntries(response.headers));
  if(path.pathname==='/access-check.json'&&storageFixture){
   // Match the legacy account created by the original R22 storage fixture.
   assert.equal(response.status,200);
   res.end(JSON.stringify({site:'tu-tien-phi-thang',legacy:true,scope:'0'.repeat(64)}));
  }else res.end(Buffer.from(await response.arrayBuffer()));
 }catch(error){console.error(error);res.writeHead(500).end();}
});
await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
try{
 const url='http://127.0.0.1:'+server.address().port+'/';
 assert.deepEqual(await (await fetch(url+'release.json')).json(),meta);
 console.log(JSON.stringify({release:meta.release_id,runtime:meta.runtime_sha256}));
 for(const [file,...args] of [
  ['qa/combat-expansion-ui.mjs'],['qa/combat-expansion-rewards.mjs'],
  ['scripts/verify-expansion-storage.mjs',r22],['scripts/verify-expansion-ui-performance.mjs']
 ]){
  storageFixture=file.includes('storage');
  const result=await exec(process.execPath,[file,...args,url],{timeout:180000});
  console.log(file,result.stdout.trim());
 }
}finally{server.close();}
