import {test} from 'node:test';
import assert from 'node:assert/strict';

test('the opt-in expansion DB3 uses a separate scope and cannot be switched underneath active leases',async()=>{
 const prior=globalThis.location;
 const scope='a'.repeat(64);
 try{
  globalThis.location=new URL('https://sample.invalid/?save=expansion#settings');
  const workspace=await import('../dist/scope.js?scope=expansion-test');
  assert.throws(()=>workspace.accountStore(),/xác minh tài khoản/);
  assert.equal(workspace.bindAccount({site:'tu-tien-phi-thang',scope,legacy:true}),true);
  assert.equal(workspace.baseAccountStore(),'tu-tien-phi-thang');
  assert.equal(workspace.accountStore(),'tu-tien-phi-thang-expansion-1-'+scope);
  assert.equal(workspace.accountPref('active'),'ttpt.tu-tien-phi-thang-expansion-1-'+scope+'.active');
  globalThis.location=new URL('https://sample.invalid/');
  assert.equal(workspace.bindAccount({site:'tu-tien-phi-thang',scope,legacy:true}),true);
  assert.equal(workspace.expandedStorage(),true);
  assert.throws(()=>workspace.bindAccount({site:'tu-tien-phi-thang',scope:'b'.repeat(64),legacy:true}),/tài khoản đã đổi/);
 }finally{
  if(prior===undefined)delete globalThis.location;
  else globalThis.location=prior;
 }
});

test('ordinary account and legacy database names still match the frozen R22 client',async()=>{
 const legacy=await import('../dist/scope.js?scope=legacy-test');
 const normal=await import('../dist/scope.js?scope=normal-test');
 const id='d'.repeat(64);
 assert.equal(legacy.bindAccount({site:'tu-tien-phi-thang',scope:id,legacy:true}),true);
 assert.equal(normal.bindAccount({site:'tu-tien-phi-thang',scope:id,legacy:false}),true);
 assert.equal(legacy.accountStore(),'tu-tien-phi-thang');
 assert.equal(legacy.accountPref('active'),'ttpt.active');
 assert.equal(normal.accountStore(),'tu-tien-phi-thang-'+id);
 assert.notEqual(normal.expandedAccountStore(),normal.accountStore());
});
