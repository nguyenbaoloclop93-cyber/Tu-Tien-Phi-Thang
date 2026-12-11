// Read-only inventory for three retained, failed QA runs. There is deliberately
// no deletion API. Bodies are counted only for exact current runtime asset URLs.
export const QA_CACHE_ORIGIN='http://127.0.0.1:4173';
export const QA_CACHE_FAMILY='tu-tien-shell-';
export const QA_CACHE_PREFIXES=Object.freeze([
 '/site-r4-qa-324eac7e3f860d17/',
 '/site-r4-qa-633866069f85c5cb/',
 '/site-r4-qa-2264fb771fd7cd2e/'
]);

export function inventoryAssetURLs(assetPaths){
 if(!Array.isArray(assetPaths)||assetPaths.length>1000)throw Error('Invalid bounded runtime asset manifest');
 const result=new Map();
 for(const relative of assetPaths){
  if(typeof relative!=='string'||!relative.startsWith('./')||relative.includes('..')||/[?#\\]/.test(relative)||relative.includes('access-check')||relative.startsWith('./qa-')||relative.startsWith('./server/'))throw Error('Non-runtime asset in inventory policy');
  for(const prefix of QA_CACHE_PREFIXES){const url=new URL(relative,QA_CACHE_ORIGIN+prefix);if(url.origin!==QA_CACHE_ORIGIN||!url.pathname.startsWith(prefix))throw Error('Asset escapes QA prefix');result.set(url.href,{prefix,asset:relative.slice(2)});}
 }
 return result;
}

export async function inventoryQaCaches(win=globalThis,{assetPaths,maxRequests=4096,maxBytes=67108864,maxMs=20000}={}){
 if(win.location?.origin!==QA_CACHE_ORIGIN)throw Error('Inventory requires the exact observed QA origin');
 if(!win.caches||typeof win.caches.keys!=='function'||typeof win.caches.match!=='function')throw Error('CacheStorage unavailable');
 const allowed=inventoryAssetURLs(assetPaths),started=performance.now(),namesStart=(await win.caches.keys()).sort(),selected=namesStart.filter(name=>name.startsWith(QA_CACHE_FAMILY)),rows=[],errors=[];
 let inspectedRequests=0,measuredBodyBytes=0,limited=false;
 const withinLimit=()=>!limited&&inspectedRequests<maxRequests&&measuredBodyBytes<maxBytes&&performance.now()-started<maxMs;
 const boundedMatch=async (url,cacheName)=>{const remaining=maxMs-(performance.now()-started);if(remaining<=0){limited=true;throw Error('Inventory time budget reached');}let timer;try{return await Promise.race([win.caches.match(url,{cacheName}),new Promise((_,reject)=>{timer=setTimeout(()=>{limited=true;reject(Error('Inventory cache lookup timed out'));},remaining);})]);}finally{clearTimeout(timer);}};
 const bodySize=async response=>{
  const chunks=[];let bytes=0;
  const finish=async()=>{const body=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.byteLength;}return {bodyBytes:bytes,bodySHA256:[...new Uint8Array(await (win.crypto||globalThis.crypto).subtle.digest('SHA-256',body))].map(n=>n.toString(16).padStart(2,'0')).join('')};};
  if(!response.body)return finish();const reader=response.body.getReader();
  try{while(true){
   const remaining=maxMs-(performance.now()-started);if(remaining<=0){limited=true;throw Error('Inventory time budget reached');}
   let timer,result;try{result=await Promise.race([reader.read(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Inventory response read timed out')),remaining);})]);}finally{clearTimeout(timer);}
   if(result.done)return finish();bytes+=result.value.byteLength;if(measuredBodyBytes+bytes>maxBytes){limited=true;throw Error('Inventory byte budget reached');}chunks.push(result.value);
  }}catch(error){await reader.cancel().catch(()=>{});throw error;}finally{reader.releaseLock();}
 };
 for(const name of selected){
  if(!withinLimit()){limited=true;break;}
  // CacheStorage.match with a cacheName never opens or creates a cache. Only
  // exact manifest URLs are queried; unrelated request keys are never read.
  const candidates=[...allowed],targets=[];let lookups=0,absent=0;
  for(let offset=0;offset<candidates.length;offset+=16){
   if(!withinLimit()){limited=true;break;}
   const batch=candidates.slice(offset,Math.min(offset+16,offset+maxRequests-inspectedRequests));inspectedRequests+=batch.length;lookups+=batch.length;
   const matches=await Promise.allSettled(batch.map(([url])=>boundedMatch(url,name)));
   for(let index=0;index<batch.length;index++){
    const [url,target]=batch[index],match=matches[index];
    if(match.status==='rejected'){errors.push({cache:name,prefix:target.prefix,asset:target.asset,reason:String(match.reason?.message||match.reason)});continue;}
    const response=match.value;if(!response){absent++;continue;}
    if(limited)continue;
    try{
     if(response.type==='opaque'||response.redirected||response.status!==200){errors.push({cache:name,prefix:target.prefix,asset:target.asset,reason:'not-a-successful-readable-runtime-response'});continue;}
     const proof=await bodySize(response);measuredBodyBytes+=proof.bodyBytes;targets.push({...target,url,...proof,contentType:response.headers.get('content-type')||''});
    }catch(error){errors.push({cache:name,prefix:target.prefix,asset:target.asset,reason:String(error?.message||error)});}
   }
   if(batch.length<16&&offset+batch.length<candidates.length){limited=true;break;}
  }
  rows.push({cache:name,exactURLLookups:lookups,absentExactURLs:absent,eligibleEntries:targets.length,measuredBodyBytes:targets.reduce((sum,row)=>sum+row.bodyBytes,0),prefixes:QA_CACHE_PREFIXES.map(prefix=>({prefix,entries:targets.filter(row=>row.prefix===prefix).length,bodyBytes:targets.filter(row=>row.prefix===prefix).reduce((sum,row)=>sum+row.bodyBytes,0)})),targets});
 }
 const namesEnd=(await win.caches.keys()).sort(),cacheNamesStable=JSON.stringify(namesStart)===JSON.stringify(namesEnd);
 return {kind:'R19_EXACT_QA_HTTP_CACHE_INVENTORY',status:limited||errors.length||!cacheNamesStable?'INCOMPLETE_OR_CHANGED':'COMPLETE_READ_ONLY_INVENTORY',origin:QA_CACHE_ORIGIN,cacheFamily:QA_CACHE_FAMILY,allowedPrefixes:QA_CACHE_PREFIXES,assetPathCount:assetPaths.length,cacheNamesStart:selected,cacheNamesEnd:namesEnd.filter(name=>name.startsWith(QA_CACHE_FAMILY)),unrelatedCacheNamesCount:namesStart.length-selected.length,cacheNamesStable,inspectedRequests,eligibleEntries:rows.reduce((sum,row)=>sum+row.eligibleEntries,0),measuredBodyBytes,existingCacheHandlesOpened:0,rows,errors,limited,elapsedMs:performance.now()-started,limits:{maxRequests,maxBytes,maxMs},deletedEntries:0,databasesOpened:0,localStorageRead:false,cleanupPerformed:false,notes:['Body bytes count decoded cached responses, not disk usage or a promise that deleting them frees the same number of bytes.','Only exact current ASSETS/LAZY_ASSETS URLs under the three listed QA prefixes are queried; unrelated request keys and bodies are not read.','CacheStorage.match with cacheName is read-only and cannot create a missing cache. A concurrent worker can mutate responses: this is a bounded observation, not an atomic snapshot.','This module has no cache open/create/delete, IDB open/delete, localStorage read/mutation or quota/security override.']};
}
