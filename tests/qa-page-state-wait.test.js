import test from 'node:test';
import assert from 'node:assert/strict';
import {waitForPageState,PageStateTimeout} from '../qa/wait-for-page-state.mjs';

test('QA page-state wait polls resolved asynchronous false values until true',async()=>{
 let calls=0;
 const page={evaluate:async(predicate,arg)=>predicate(arg)};
 const ready=await waitForPageState(page,async target=>{await Promise.resolve();return ++calls===target},3,{timeout:1000,polling:1});
 assert.equal(ready,true);assert.equal(calls,3);
});
test('QA page-state wait rejects both persistent false and an unresolved predicate',async()=>{
 let calls=0;
 await assert.rejects(waitForPageState({evaluate:async()=>{calls++;return false}},()=>false,null,{timeout:40,polling:2}),PageStateTimeout);
 assert(calls>=1,'The predicate must be evaluated before timing out');
 await assert.rejects(waitForPageState({evaluate:()=>new Promise(()=>{})},()=>false,null,{timeout:40,polling:2}),PageStateTimeout);
});
test('QA page-state wait never hides authentication, storage or closed-page failures',async()=>{
 for(const message of ['Cần xác minh tài khoản trước khi đọc dữ liệu.','IndexedDB transaction failed','Target page, context or browser has been closed']){
  let calls=0;const error=new Error(message);
  await assert.rejects(waitForPageState({evaluate:async()=>{calls++;throw error}},()=>false,null,{timeout:1000,polling:1,allowNavigation:true}),value=>value===error);
  assert.equal(calls,1);
 }
});
test('QA page-state wait retries navigation only when explicitly requested',async()=>{
 const error=new Error('Execution context was destroyed, most likely because of a navigation.');let calls=0;
 const page={evaluate:async()=>{calls++;if(calls===1)throw error;return true}};
 await assert.rejects(waitForPageState(page,()=>true,null,{timeout:1000,polling:1}),value=>value===error);assert.equal(calls,1);
 calls=0;assert.equal(await waitForPageState(page,()=>true,null,{timeout:1000,polling:1,allowNavigation:true}),true);assert.equal(calls,2);
});
