import test from 'node:test';
import assert from 'node:assert/strict';
import {createStorageDiagnostics,traceStorageCalls} from '../qa/r19-storage-diagnostics.js';

function environment(){
 const entries=[['secret-key','secret-value'],['second','7']],calls=[];
 class Store{} Store.prototype.add=function add(){};Store.prototype.put=function put(){};
 class Storage{} Storage.prototype.setItem=function setItem(){throw Error('Diagnostic wrote storage');};
 const win={IDBObjectStore:Store,Storage,Date,location:{origin:'https://synthetic.example'},navigator:{storage:{estimate:async()=>({usage:900,quota:1000,usageDetails:{indexedDB:500,caches:400,invalid:-1}})}},localStorage:{length:entries.length,key:i=>{calls.push('key');return entries[i]?.[0]??null;},getItem:key=>{calls.push('getItem');return entries.find(row=>row[0]===key)?.[1]??null;},setItem(){throw Error('Diagnostic wrote storage');},removeItem(){throw Error('Diagnostic removed storage');}}};
 return {win,calls,entries};
}

test('storage diagnostics read only aggregate size and estimates without disclosing keys or values',async()=>{
 const {win,entries,calls}=environment(),probe=createStorageDiagnostics(win),sample=await probe.sample('test');
 assert.equal(sample.estimate.usageFraction,.9);assert.equal(sample.estimate.availableBytes,100);assert.deepEqual(sample.estimate.usageDetails,{indexedDB:500,caches:400});
 assert.equal(sample.localStorage.approximateUTF16Bytes,entries.flat().reduce((sum,text)=>sum+text.length,0)*2);assert.equal(sample.localStorage.complete,true);assert.equal(sample.storageWrites,0);assert.equal(sample.databasesOpened,0);assert.equal(sample.cachesOpened,0);
 assert(!JSON.stringify(sample).includes('secret-key'));assert(!JSON.stringify(sample).includes('secret-value'));assert.deepEqual(calls,['key','getItem','key','getItem']);
});

test('prototype identity diagnostic detects a live replacement and its actual restoration',()=>{
 const {win}=environment(),probe=createStorageDiagnostics(win),original=win.IDBObjectStore.prototype.add;
 win.IDBObjectStore.prototype.add=function syntheticFailure(){};assert.equal(probe.prototypeRestoration().find(x=>x.name==='IDBObjectStore.add').sameAsBaseline,false);
 win.IDBObjectStore.prototype.add=original;assert(probe.prototypeRestoration().every(x=>x.sameAsBaseline));
});

test('QA trace preserves the original promise, rejection object, arguments and successful value',async()=>{
 const {win}=environment(),probe=createStorageDiagnostics(win),error=new DOMException('Real test rejection','QuotaExceededError'),pending=Promise.reject(error),args=[{privateFixture:'not-recorded'},()=>{}],success={id:'opaque'},storage={addSlot(...received){assert.deepEqual(received,args);return pending;},rawSlot:()=>success,editSlot(){throw error;},CONSTANT:3};
 const facade=traceStorageCalls(storage,probe);assert.equal(facade.addSlot(...args),pending);await assert.rejects(pending,e=>e===error);assert.equal(facade.rawSlot(),success);assert.throws(()=>facade.editSlot(),e=>e===error);assert.equal(facade.CONSTANT,3);
 const failures=probe.failures();assert.equal(failures.length,2);assert.equal(failures[0].api,'addSlot');assert.equal(failures[0].error.name,'QuotaExceededError');assert(failures[0].callSite.includes('QA storage call: addSlot'));assert(!JSON.stringify(failures).includes('privateFixture'));assert(!JSON.stringify(failures).includes('not-recorded'));
 probe.beginCheck();assert.deepEqual(probe.failures(),[]);
});

test('unavailable or slow estimates and inaccessible localStorage remain bounded diagnostics',async()=>{
 const {win}=environment();win.navigator.storage.estimate=()=>new Promise(()=>{});Object.defineProperty(win,'localStorage',{get(){throw new DOMException('Denied','SecurityError');}});
 const sample=await createStorageDiagnostics(win,{estimateTimeoutMs:10}).sample('unavailable');assert.equal(sample.estimate.status,'UNAVAILABLE');assert.match(sample.estimate.error.message,/timed out/);assert.equal(sample.localStorage.error.name,'SecurityError');assert.equal(sample.storageWrites,0);
});
