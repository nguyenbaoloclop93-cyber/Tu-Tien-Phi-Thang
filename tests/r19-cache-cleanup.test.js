import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {inventoryQaCaches} from '../qa/r19-cache-inventory.js';
import {prepareExactQaCleanup,executeExactQaCleanup,R19_CACHE_CLEANUP_SCOPE as scope} from '../qa/r19-cache-cleanup.js';

function fixture(){
 const activePrefix='/site-r4-qa-8bf21e6e52d1db57/',policy={gitHead:'a'.repeat(40),serviceWorkerSHA256:scope.serviceWorkerSHA256,inventoryHarnessSHA256:'b'.repeat(64),cleanupHarnessSHA256:'c'.repeat(64),releaseId:scope.releaseId};
 const assetPaths=Array.from({length:656},(_,i)=>'./game/static-'+String(i).padStart(3,'0')+'.js'),entries=new Map(),calls={opens:0,deletes:[]};
 const size=Math.floor(scope.decodedBodyBytes/scope.entries),extra=scope.decodedBodyBytes%scope.entries;
 for(let i=0;i<scope.entries;i++)entries.set(scope.origin+scope.prefix+assetPaths[i].slice(2),'x'.repeat(size)+(i<extra?'y':''));
 const preserved=[scope.origin+activePrefix+'game/static-000.js',scope.origin+'/unrelated/data.json'];
 for(const url of preserved)entries.set(url,'keep');
 let exists=true;
 const response=url=>entries.has(url)?new Response(entries.get(url),{status:200,headers:{'Content-Type':'text/javascript'}}):undefined;
 const cache={keys:async()=>[...entries.keys()].map(url=>({method:'GET',url})),match:async url=>response(typeof url==='string'?url:url.url),delete:async url=>{calls.deletes.push(url);return entries.delete(url);}};
 const caches={keys:async()=>exists?[scope.cacheName]:[],has:async name=>exists&&name===scope.cacheName,match:async(url,{cacheName})=>exists&&cacheName===scope.cacheName?response(url):undefined,open:async name=>{calls.opens++;assert(exists,'Must not create a missing cache');assert.equal(name,scope.cacheName);return cache;},delete(){throw Error('Whole-cache deletion forbidden');}};
 const win={location:{origin:scope.origin},crypto:webcrypto,caches,get indexedDB(){throw Error('IndexedDB access forbidden');},get localStorage(){throw Error('localStorage access forbidden');}};
 const options={sourcePolicy:policy,assetPaths,activePrefix};
 return {win,options,entries,calls,cache,preserved,removeCache(){exists=false;},async prepare(){return prepareExactQaCleanup(await inventoryQaCaches(win,{assetPaths}),{...options,crypto:webcrypto});}};
}

test('exact cleanup revalidates every response and preserves active scope, unrelated keys and all other stores',async()=>{
 const f=fixture(),plan=await f.prepare();assert.equal(f.calls.opens,0);assert.equal(f.calls.deletes.length,0);
 const result=await executeExactQaCleanup(f.win,plan,f.options);
 assert.equal(result.status,'CLEANED_EXACT_APPROVED_HTTP_ASSETS');assert.equal(result.revalidatedBeforeDeletion,true);assert.equal(result.deletedEntries,633);assert.equal(result.deletedBodyBytes,5306764);assert.equal(result.after.targetEntriesRemaining,0);assert.equal(result.after.missingOtherKeyCount,0);assert.equal(result.cacheStorageDeletes,0);assert.equal(result.databasesOpened,0);assert.equal(result.localStorageCalls,0);
 assert.deepEqual([...f.entries.keys()].sort(),f.preserved.sort());assert(f.calls.deletes.every(url=>url.startsWith(scope.origin+scope.prefix)));assert.equal(new Set(f.calls.deletes).size,633);
});

test('a same-length changed response hash refuses all deletion before acquiring a cache handle',async()=>{
 const f=fixture(),plan=await f.prepare(),url=plan.targets[0].url,body=f.entries.get(url);f.entries.set(url,'z'+body.slice(1));
 const result=await executeExactQaCleanup(f.win,plan,f.options);
 assert.equal(result.status,'ABORTED_BEFORE_MUTATION');assert.equal(result.deletedEntries,0);assert.equal(f.calls.opens,0);assert.equal(f.calls.deletes.length,0);assert.match(result.errors[0].message,/changed since inventory/);
});

test('unknown entry under the historical prefix aborts before any delete and retains its contents',async()=>{
 const f=fixture(),plan=await f.prepare(),unknown=scope.origin+scope.prefix+'access-check.json';f.entries.set(unknown,'do not delete');
 const result=await executeExactQaCleanup(f.win,plan,f.options);
 assert.equal(result.status,'ABORTED_BEFORE_MUTATION');assert.equal(result.deletedEntries,0);assert.equal(f.entries.get(unknown),'do not delete');assert.equal(f.calls.deletes.length,0);assert.match(result.errors[0].message,/unknown entry/);
});

test('changed source metadata, active scope or origin cannot authorize a historical plan',async()=>{
 for(const mode of ['source','active','origin']){
  const f=fixture(),plan=await f.prepare(),options={...f.options};
  if(mode==='source')options.sourcePolicy={...options.sourcePolicy,gitHead:'d'.repeat(40)};
  if(mode==='active')options.activePrefix=scope.prefix;
  if(mode==='origin')f.win.location.origin='https://example.com';
  const result=await executeExactQaCleanup(f.win,plan,options);assert.equal(result.status,'ABORTED_BEFORE_MUTATION');assert.equal(f.calls.opens,0);assert.equal(f.calls.deletes.length,0);
 }
});

test('a forged new-scope URL or changed total is refused even if the caller edits the visible plan',async()=>{
 for(const mode of ['url','bytes']){
  const f=fixture(),plan=await f.prepare();if(mode==='url')plan.targets[0].url=scope.origin+f.options.activePrefix+plan.targets[0].asset;else plan.targets[0].bodyBytes++;
  const result=await executeExactQaCleanup(f.win,plan,f.options);assert.equal(result.status,'ABORTED_BEFORE_MUTATION');assert.equal(f.calls.opens,0);assert.equal(f.calls.deletes.length,0);
 }
});

test('a missing cache is never recreated and cannot produce a successful receipt',async()=>{
 const f=fixture(),plan=await f.prepare();f.removeCache();const result=await executeExactQaCleanup(f.win,plan,f.options);
 assert.equal(result.status,'ABORTED_BEFORE_MUTATION');assert.equal(result.deletedEntries,0);assert.equal(f.calls.opens,0);
});

test('a failed deletion stops immediately and retains an explicit partial receipt',async()=>{
 const f=fixture(),plan=await f.prepare(),original=f.cache.delete;f.cache.delete=async url=>f.calls.deletes.length===5?false:original(url);
 const result=await executeExactQaCleanup(f.win,plan,f.options);
 assert.equal(result.status,'PARTIAL_DELETE_STOPPED');assert.equal(result.deletedEntries,5);assert.equal(result.cacheEntryDeletesAttempted,6);assert.equal(f.calls.deletes.length,5);assert(f.preserved.every(url=>f.entries.get(url)==='keep'));assert.match(result.errors[0].message,/stopped/);
});
