const CACHE = 'tu-tien-shell-0.5.0-alpha.1-khaitong-r1';
const ASSETS = [
'./ui/page-loader.js','./ui/controller-loader.js','./ui/screen-state.js',
'./sect.css','./ui/sect-views.js','./ui/sect-actions.js','./game/sect/catalog.js','./game/sect/state.js','./game/sect/index.js','./game/optimization/deterministic.js',
'./optimization.css','./ui/optimization-views.js','./ui/optimization-actions.js','./game/save-session.js','./game/optimization/budget.js','./game/optimization/tower.js','./game/optimization/events.js','./game/optimization/domicile.js','./game/optimization/catalog.js','./game/optimization/automation.js','./game/optimization/state.js','./game/optimization/index.js',
'./game/expansion/companions.js','./game/expansion/validate.js','./game/expansion/synergy.js','./game/expansion/sources.js','./game/expansion/companion-catalog.js','./game/expansion/quests.js','./game/expansion/catalog.js','./game/expansion/codex.js','./game/expansion/state.js','./game/expansion/gear.js','./game/expansion/artifacts.js','./ui/expansion-views.js','./ui/expansion-actions.js','./ui/collection-views.js','./ui/collection-actions.js','./ui/companion-views.js','./ui/companion-actions.js','./expansion.css',
  './game/settle.js',
  './game/hunt.js',
  './game/encounters.js',
  './game/turns.js',
  './game/bag.js',
  './ui/bag-view.js',
  './ui/item-label.js',
  './trades.css',
  './ui/trade-views.js',
  './ui/trade-actions.js',
  './game/trades/artisan.js',
  './game/trades/catalog.js',
  './game/trades/commands.js',
  './game/trades/effects.js',
  './game/trades/land.js',
  './game/trades/market.js',
  './game/trades/materials.js',
  './game/trades/merchants.js',
  './game/trades/production.js',
  './game/trades/remedies.js',
  './game/trades/sigils.js',
  './game/trades/state.js',
  './game/trades/supplies.js',
  './game/trades/time.js',
  './game/trades/validate.js',

  './game/ascension-trials.js', './game/heart-trials.js',
  './game/qi-ledger.js', './game/novice-progression.js', './ui/guide.js', './game/breakthrough-rules.js', './game/realm-level.js', './scope.js','./start.js', './session.js',
  './adventure.css', './dao.css', './assets/dao-library.webp', './ui/dao-actions.js', './ui/dao-views.js',
  './game/validate-dao.js',
  './game/arts.js',
  './game/traits.js',
  './game/scrolls.js',
  './game/dao-rules.js',
  './game/dao-play.js',
  './game/dao-time.js',
  './game/dao-state.js',
  './game/dao-config.js',
  './game/adventure.js',
  './game/equipment.js',
  './game/stats.js',
  './game/items.js',
  './game/world.js',
  './game/combat.js',
  './game/validate-adventure.js',
  './ui/adventure-views.js',
  './ui/adventure-actions.js',
  './assets/thanh-van-thon.webp',
  './style.css',
  './app.js',
  './game/data.js',
  './game/storage.js',
  './game/engine.js',
  './ui/icons.js',
  './ui/views.js',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/ui.woff',
  './assets/ui-bold.woff',
  './assets/thanh-van-son.webp',
  './assets/crystal.webp',
  './assets/swords.webp',
  './assets/pouch.webp'
];
const APP = new URL('./', self.registration.scope).href;
const cachedPaths=new Set(ASSETS.map(path=>new URL(path,APP).href));
const entryPaths=new Set([new URL(APP).pathname,new URL('index.html',APP).pathname]);
const lockedPage='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0c1113"><title>Tu Tiên Phi Thăng</title><style>html{color-scheme:dark;background:#0c1113;color:#edf2ec;font:16px system-ui}body{min-height:92vh;display:grid;place-content:center;text-align:center;padding:0 24px}h1{font:2.4rem Georgia,serif}a{color:#8de0bb}</style><h1>Tu Tiên Phi Thăng</h1><p>Cần kết nối mạng để xác minh đăng nhập và mở game.</p><p>Tiến trình đã lưu vẫn nằm trên thiết bị này.</p><a href="">Thử lại</a></html>';
self.addEventListener('install', event => event.waitUntil((async() => {
  const cache = await caches.open(CACHE);
  try {
    await cache.addAll(ASSETS.map(path => new Request(new URL(path, APP), {cache: 'reload', credentials: 'same-origin', redirect: 'error'})))
    await self.skipWaiting();
  } catch (e) {
    await caches.delete(CACHE);
    throw e
  }
})()));
self.addEventListener('activate', event => event.waitUntil((async() => {
  await Promise.all((await caches.keys()).filter(k => k.startsWith('tu-tien-shell-') && k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim()
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin)return;
  const url=new URL(event.request.url);
  if(event.request.mode==='navigate'&&entryPaths.has(url.pathname)){
    event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>new Response(lockedPage,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
    return;
  }
  if(!cachedPaths.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(event.request)||fetch(event.request);
  })());
});
