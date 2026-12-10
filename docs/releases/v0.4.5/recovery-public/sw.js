// Read-only recovery cache policy. No database, localStorage, engine or account mutation.
const SOURCE='a69dd2daa50a2fb6d41175583e40cd285f788cd6',IDENTITY='468222781999adb5913c4f94ab641499fedae82d813ce7c0e2e177569a08b6e3';
const CACHE='tu-tien-recovery-'+IDENTITY.slice(0,20);
const ASSETS={
  "assets/icon-192.png": "8d6dff3779347886ce4c821f6dd0179ed41298bb0c335f7ea563a8a3c6f1748b",
  "game/rollback-storage.js": "2ceadb4b76002df62f4baf520d64c9101cc316a74cf046492f8ec58b91a18a29",
  "recovery-bootstrap.js": "440085fd0eea3cbe645c989687995959da27b485b415e8f0a86472ca38c86fe7",
  "recovery.css": "7bd965d77e0f484507acec418e32a41ccd14c4ecfdf40cc81dcefbf46f284946",
  "recovery.js": "cdce942e45698c4f212f1f4cea86597578dfd19fd497c8b1173553ee4cb13cfe",
  "scope.js": "b6e59b7948aa14667397ce011923b0cafef99e49b94696fddedd78c2d7625d1d",
  "session.js": "dc35c4e8213cccb4add6fa5ea88c7af0cf3890097c24aa5f2eb3e44f802566e3"
};
const ROOT=new URL('./',self.registration.scope);
const assetHashes=new Map(Object.entries(ASSETS).map(([name,hash])=>[new URL(name,ROOT).href,hash]));
const entries=new Set([ROOT.pathname,new URL('index.html',ROOT).pathname,new URL('recovery.html',ROOT).pathname]);
const accessPath=new URL('access-check.json',ROOT).pathname;
const locked='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bảo toàn dữ liệu</title><h1>Bảo toàn dữ liệu</h1><p>Cần kết nối mạng để xác minh phiên truy cập. Dữ liệu trên thiết bị được giữ nguyên.</p><a href="">Thử lại</a></html>';
async function checkedAsset(url,expected){
 const response=await fetch(new Request(url,{cache:'no-store',credentials:'same-origin',redirect:'error'}));
 if(!response.ok)throw Error('Recovery asset unavailable');
 const bytes=await response.clone().arrayBuffer();
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==expected)throw Error('Recovery asset digest mismatch');
 return response;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const existed=(await caches.keys()).includes(CACHE),cache=await caches.open(CACHE);
 try{
  for(const [url,expected] of assetHashes)await cache.put(url,await checkedAsset(url,expected));
  await self.skipWaiting();
 }catch(error){if(!existed)await caches.delete(CACHE);throw error}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const obsolete=(await caches.keys()).filter(name=>name!==CACHE&&(name.startsWith('tu-tien-shell-')||name.startsWith('tu-tien-recovery-')));
 await Promise.all(obsolete.map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='TTPT_RECOVERY_STATUS')event.ports[0]?.postMessage({mode:'readonly-recovery',source:SOURCE,identity:IDENTITY,cacheName:CACHE,ready:self.registration.active?.state==='activated'});
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin)return;
 if(url.pathname===accessPath){
  event.respondWith(fetch(new Request(request,{cache:'no-store'})).catch(()=>new Response('{}',{status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})));
  return;
 }
 if(request.mode==='navigate'&&entries.has(url.pathname)){
  event.respondWith(fetch(new Request(request,{cache:'no-store'})).catch(()=>new Response(locked,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
  return;
 }
 const expected=assetHashes.get(url.href);
 if(!expected)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),existing=await cache.match(url.href);
  if(existing)return existing;
  const response=await checkedAsset(url.href,expected);await cache.put(url.href,response.clone());return response;
 })());
});
