import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryAssetURLs,inventoryQaCaches,QA_CACHE_ORIGIN,QA_CACHE_PREFIXES} from '../qa/r19-cache-inventory.js';

function fixture(){
 const name='tu-tien-shell-0.4.27-site-r4-r19',other='other-cache',origin=QA_CACHE_ORIGIN,prefix=QA_CACHE_PREFIXES[0],calls=[];
 const entries=new Map([[origin+prefix+'app.js','abc'],[origin+prefix+'assets/icon.png','12345'],[origin+'/player-private/export.json','secret'],['https://external.example'+prefix+'app.js','external'],[origin+prefix+'access-check.json','identity'],[origin+prefix+'app.js?secret=value','query']]);
 const win={location:{origin},caches:{keys:async()=>[name,other],match:async (url,{cacheName})=>{assert.equal(cacheName,name);calls.push(url);return entries.has(url)?new Response(entries.get(url),{status:200,headers:{'Content-Type':'text/plain'}}):undefined;},open(){throw Error('Must not open or create cache');},delete(){throw Error('Must not delete cache');}}};
 return {win,calls,entries,name};
}

test('cache inventory measures only exact runtime URLs in approved prefixes and preserves every entry',async()=>{
 const {win,calls,entries}=fixture(),before=[...entries];const result=await inventoryQaCaches(win,{assetPaths:['./app.js','./assets/icon.png']});
 assert.equal(result.status,'COMPLETE_READ_ONLY_INVENTORY');assert.equal(result.eligibleEntries,2);assert.equal(result.measuredBodyBytes,8);assert.equal(calls.length,6);assert.equal(result.rows[0].absentExactURLs,4);assert.equal(result.unrelatedCacheNamesCount,1);assert.deepEqual([...entries],before);assert.equal(result.cleanupPerformed,false);assert.equal(result.databasesOpened,0);assert.equal(result.existingCacheHandlesOpened,0);
 assert(!JSON.stringify(result).includes('player-private'));assert(!JSON.stringify(result).includes('secret=value'));assert(!JSON.stringify(result).includes('external.example'));
});

test('cache policy rejects other origins and unsafe non-runtime assets',async()=>{
 const {win}=fixture();win.location.origin='https://example.com';await assert.rejects(inventoryQaCaches(win,{assetPaths:['./app.js']}),/exact observed QA origin/);
 for(const path of ['../app.js','./../app.js','./access-check.json','./server/index.js','./qa-peer.html','./app.js?private=1'])assert.throws(()=>inventoryAssetURLs([path]),/Non-runtime|Invalid/);
 assert.equal(inventoryAssetURLs(['./app.js']).size,3);
});

test('a disappearing cache is reported without opening a replacement',async()=>{
 const {win,name}=fixture();let opened=false,enumerations=0;win.caches.keys=async()=>++enumerations===1?[name]:[];win.caches.match=async()=>undefined;win.caches.open=async()=>{opened=true;throw Error('Must not open missing cache');};const result=await inventoryQaCaches(win,{assetPaths:['./app.js']});
 assert.equal(result.status,'INCOMPLETE_OR_CHANGED');assert.equal(opened,false);assert.equal(result.cacheNamesStable,false);assert.equal(result.eligibleEntries,0);
});

test('request budget preserves an explicitly incomplete inventory without touching unrelated responses',async()=>{
 const {win,calls}=fixture();const result=await inventoryQaCaches(win,{assetPaths:['./app.js','./assets/icon.png'],maxRequests:1});
 assert.equal(result.status,'INCOMPLETE_OR_CHANGED');assert.equal(result.limited,true);assert.equal(result.inspectedRequests,1);assert.equal(calls.length,1);assert.equal(result.deletedEntries,0);
});

test('byte budget refuses an oversized response without retaining its body or changing cache entries',async()=>{
 const {win,entries}=fixture(),before=[...entries];const result=await inventoryQaCaches(win,{assetPaths:['./app.js'],maxBytes:2});
 assert.equal(result.status,'INCOMPLETE_OR_CHANGED');assert.equal(result.limited,true);assert.equal(result.measuredBodyBytes,0);assert.equal(result.eligibleEntries,0);assert(result.errors.some(row=>row.reason==='Inventory byte budget reached'));assert.deepEqual([...entries],before);
});
