import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {verifyAccess} from '../dist/session.js';

test('a fresh protected response is required before game code or saved characters load',async()=>{
 const index=readFileSync('dist/index.html','utf8');
 assert.match(index,/data-gate="checking"/);assert.doesNotMatch(index,/src=".\/app.js"/);
 const probe=async(path,options)=>{
  assert.equal(path,'./access-check.json');assert.deepEqual(options,{credentials:'same-origin',cache:'no-store',redirect:'manual'});
  return Response.json({site:'tu-tien-phi-thang',scope:'0'.repeat(64),legacy:true});
 };
 assert.equal(await verifyAccess(probe),'open');
});
test('Sites login, denied access, network loss, malformed data and server errors all leave the game locked',async()=>{
 for(const [make,expected] of [
  [()=>new Response('',{status:401}),'signin'],[()=>new Response('',{status:403}),'signin'],
  [()=>new Response('<h1>Log in</h1>',{headers:{'content-type':'text/html'}}),'signin'],
  [()=>({type:'opaqueredirect'}),'signin'],[()=>Response.json({site:'wrong'}),'unavailable'],
  [()=>new Response('{',{headers:{'content-type':'application/json'}}),'unavailable'],
  [()=>new Response('',{status:502}),'unavailable'],[()=>{throw Error('offline')},'unavailable']
 ])assert.equal(await verifyAccess(make),expected);
});
