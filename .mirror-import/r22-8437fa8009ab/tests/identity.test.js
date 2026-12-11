import test from 'node:test';import assert from 'node:assert/strict';
import {access} from '../server/access.js';
const request=id=>new Request('https://game.example/access-check.json',{headers:id?{'oai-authenticated-user-id':id}:{}});
test('Sites identity is required and account identifiers remain isolated and private',async()=>{
 assert.equal((await access(request())).status,401);
 const a=await (await access(request('user-A'))).json(),b=await (await access(request('user-B'))).json();
 assert.notEqual(a.scope,b.scope);assert.equal(a.scope,(await (await access(request('user-A'))).json()).scope);assert.equal(a.legacy,false);
 const m=await import('../dist/scope.js?identity-a'),n=await import('../dist/scope.js?identity-b');assert.throws(()=>m.accountStore());assert(m.bindAccount(a));assert(n.bindAccount(b));
 assert.notEqual(m.accountStore(),n.accountStore());assert.notEqual(m.accountPref('active'),n.accountPref('active'));assert.throws(()=>m.bindAccount(b));
 const legacy=await import('../dist/scope.js?identity-legacy');legacy.bindAccount({...a,legacy:true});assert.equal(legacy.accountStore(),'tu-tien-phi-thang');assert.equal(legacy.accountPref('active'),'ttpt.active');
});
