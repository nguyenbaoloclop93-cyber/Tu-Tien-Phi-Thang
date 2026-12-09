import test from 'node:test';
import assert from 'node:assert/strict';
test('sandbox mode isolates standalone saves without changing protected accounts',async()=>{
 const scope=await import('../dist/scope.js');
 const {verifyAccess}=await import('../dist/session.js');
 const original=Object.getOwnPropertyDescriptor(globalThis,'location');
 Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'?sandbox=1'}});
 try{
 const info={site:'tu-tien-phi-thang',scope:'b'.repeat(64),legacy:false};
 const fetcher=async()=>new Response(JSON.stringify(info),{headers:{'content-type':'application/json'}});
 assert.equal(await verifyAccess(fetcher),'open');
 assert.equal(scope.accountStore(),'tu-tien-phi-thang-'+'c'.repeat(64));
 assert.equal(scope.accountPref('active'),'ttpt.tu-tien-phi-thang-'+'c'.repeat(64)+'.active');
 assert.equal(info.scope,'b'.repeat(64));
 globalThis.location.search='';
 assert.equal(await verifyAccess(fetcher),'unavailable');
 assert.equal(scope.accountStore(),'tu-tien-phi-thang-'+'c'.repeat(64));
 }finally{if(original)Object.defineProperty(globalThis,'location',original);else delete globalThis.location;}
});
