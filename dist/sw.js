const CACHE = 'tu-tien-shell-master-r17-full-v3';
const ASSETS = [
  "./adventure.css",
  "./app.js",
  "./assets/crystal.webp",
  "./assets/dao-library.webp",
  "./assets/font-license.txt",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/pouch.webp",
  "./assets/swords.webp",
  "./assets/thanh-van-son.webp",
  "./assets/thanh-van-thon.webp",
  "./assets/ui-bold.woff",
  "./assets/ui.woff",
  "./dao.css",
  "./expansion.css",
  "./game/adventure.js",
  "./game/arts.js",
  "./game/bag.js",
  "./game/breakthrough-rules.js",
  "./game/codex.js",
  "./game/combat.js",
  "./game/companions.js",
  "./game/dao-config.js",
  "./game/dao-play.js",
  "./game/dao-rules.js",
  "./game/dao-state.js",
  "./game/dao-time.js",
  "./game/data.js",
  "./game/encounters.js",
  "./game/engine.js",
  "./game/equipment.js",
  "./game/heart-trials.js",
  "./game/hunt.js",
  "./game/items.js",
  "./game/master/actions.js",
  "./game/master/battle-unlocks.js",
  "./game/master/modifiers.js",
  "./game/master/pill-catalog.js",
  "./game/master/pills.js",
  "./game/master/power.js",
  "./game/master/progression.js",
  "./game/master/skill-contract.js",
  "./game/master/stat-catalog.js",
  "./game/master/story-content.js",
  "./game/master/story-r17-full.js",
  "./game/master/story.js",
  "./game/missions.js",
  "./game/qi-ledger.js",
  "./game/realm-level.js",
  "./game/save-session.js",
  "./game/scrolls.js",
  "./game/settle.js",
  "./game/sources.js",
  "./game/stats.js",
  "./game/storage.js",
  "./game/synergy.js",
  "./game/systems.js",
  "./game/trades/artisan.js",
  "./game/trades/catalog.js",
  "./game/trades/commands.js",
  "./game/trades/effects.js",
  "./game/trades/land.js",
  "./game/trades/market.js",
  "./game/trades/materials.js",
  "./game/trades/merchants.js",
  "./game/trades/production.js",
  "./game/trades/remedies.js",
  "./game/trades/sigils.js",
  "./game/trades/state.js",
  "./game/trades/supplies.js",
  "./game/trades/time.js",
  "./game/trades/validate.js",
  "./game/traits.js",
  "./game/turns.js",
  "./game/validate-adventure.js",
  "./game/validate-dao.js",
  "./game/world.js",
  "./manifest.webmanifest",
  "./master.css",
  "./scope.js",
  "./session.js",
  "./start.js",
  "./style.css",
  "./trades.css",
  "./ui/adventure-actions.js",
  "./ui/adventure-views.js",
  "./ui/art.js",
  "./ui/bag-view.js",
  "./ui/codex-views.js",
  "./ui/companions-views.js",
  "./ui/dao-actions.js",
  "./ui/dao-views.js",
  "./ui/forge-views.js",
  "./ui/icons.js",
  "./ui/item-label.js",
  "./ui/master-views.js",
  "./ui/systems-actions.js",
  "./ui/systems-views.js",
  "./ui/trade-actions.js",
  "./ui/trade-views.js",
  "./ui/views.js"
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
