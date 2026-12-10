const CACHE = "tu-tien-shell-0.4.5-beta.1-cancovungdao-98e0edb2fba2";
const ASSETS = [
  "./adventure.css",
  "./app.css",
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
  "./game/arts-store.js",
  "./game/arts.js",
  "./game/ascension-trials.js",
  "./game/bag.js",
  "./game/breakthrough-rules.js",
  "./game/combat.js",
  "./game/dao-config.js",
  "./game/dao-play.js",
  "./game/dao-rules.js",
  "./game/dao-state.js",
  "./game/dao-time.js",
  "./game/data.js",
  "./game/encounters.js",
  "./game/engine.js",
  "./game/equipment.js",
  "./game/expansion/artifacts.js",
  "./game/expansion/catalog-core.js",
  "./game/expansion/catalog.js",
  "./game/expansion/codex.js",
  "./game/expansion/companion-catalog.js",
  "./game/expansion/companion-core.js",
  "./game/expansion/companions.js",
  "./game/expansion/gear.js",
  "./game/expansion/quests.js",
  "./game/expansion/sources.js",
  "./game/expansion/state.js",
  "./game/expansion/synergy.js",
  "./game/expansion/validate.js",
  "./game/heart-trials.js",
  "./game/hunt.js",
  "./game/items-store.js",
  "./game/items.js",
  "./game/lazy-private.js",
  "./game/novice-progression.js",
  "./game/optimization/automation.js",
  "./game/optimization/budget.js",
  "./game/optimization/catalog.js",
  "./game/optimization/deterministic.js",
  "./game/optimization/domicile.js",
  "./game/optimization/events.js",
  "./game/optimization/index.js",
  "./game/optimization/state.js",
  "./game/optimization/tower.js",
  "./game/qi-ledger.js",
  "./game/realm-level.js",
  "./game/rollback-storage.js",
  "./game/save-session.js",
  "./game/scrolls-store.js",
  "./game/scrolls.js",
  "./game/settle.js",
  "./game/stats.js",
  "./game/storage.js",
  "./game/trades/artisan.js",
  "./game/trades/catalog-store.js",
  "./game/trades/catalog.js",
  "./game/trades/commands.js",
  "./game/trades/effects.js",
  "./game/trades/land.js",
  "./game/trades/market.js",
  "./game/trades/materials-store.js",
  "./game/trades/materials.js",
  "./game/trades/merchants-store.js",
  "./game/trades/merchants.js",
  "./game/trades/production-core.js",
  "./game/trades/production.js",
  "./game/trades/recipe-store.js",
  "./game/trades/remedies-store.js",
  "./game/trades/remedies.js",
  "./game/trades/sigils-store.js",
  "./game/trades/sigils.js",
  "./game/trades/state.js",
  "./game/trades/supplies-store.js",
  "./game/trades/supplies.js",
  "./game/trades/time.js",
  "./game/trades/validate.js",
  "./game/traits-store.js",
  "./game/traits.js",
  "./game/turns.js",
  "./game/validate-adventure.js",
  "./game/validate-dao.js",
  "./game/world-store.js",
  "./game/world.js",
  "./manifest.webmanifest",
  "./optimization.css",
  "./recovery.css",
  "./recovery.js",
  "./scope.js",
  "./session.js",
  "./start.js",
  "./style.css",
  "./trades.css",
  "./ui/adventure-actions.js",
  "./ui/adventure-views.js",
  "./ui/bag-view.js",
  "./ui/character-view.js",
  "./ui/collection-actions.js",
  "./ui/collection-views.js",
  "./ui/companion-actions.js",
  "./ui/companion-views.js",
  "./ui/core.js",
  "./ui/cultivate-view.js",
  "./ui/dao-actions.js",
  "./ui/dao-labels.js",
  "./ui/dao-views.js",
  "./ui/expansion-actions.js",
  "./ui/expansion-views.js",
  "./ui/guide.js",
  "./ui/helpers.js",
  "./ui/icons.js",
  "./ui/item-label.js",
  "./ui/log-view.js",
  "./ui/optimization-actions.js",
  "./ui/optimization-views.js",
  "./ui/overview-sections.js",
  "./ui/overview-view.js",
  "./ui/ownership-view.js",
  "./ui/page-loader.js",
  "./ui/realm-view.js",
  "./ui/session-views.js",
  "./ui/settings-view.js",
  "./ui/shell.js",
  "./ui/state.js",
  "./ui/trade-actions.js",
  "./ui/trade-views.js",
  "./ui/views.js"
];
const APP = new URL('./', self.registration.scope).href;
const cachedPaths=new Set(ASSETS.map(path=>new URL(path,APP).href));
const entryPaths=new Set([new URL(APP).pathname,new URL('index.html',APP).pathname]);
const lockedPage='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0c1113"><title>Tu Tiên Phi Thăng</title><style>html{color-scheme:dark;background:#0c1113;color:#edf2ec;font:16px system-ui}body{min-height:92vh;display:grid;place-content:center;text-align:center;padding:0 24px}h1{font:2.4rem Georgia,serif}a{color:#8de0bb}</style><h1>Tu Tiên Phi Thăng</h1><p>Cần kết nối mạng để xác minh đăng nhập và mở game.</p><p>Tiến trình đã lưu vẫn nằm trên thiết bị này.</p><a href="">Thử lại</a></html>';
self.addEventListener('install', event => event.waitUntil((async() => {
  const existed = (await caches.keys()).includes(CACHE);
  const cache = await caches.open(CACHE);
  try {
    await cache.addAll(ASSETS.map(path => new Request(new URL(path, APP), {cache: 'reload', credentials: 'same-origin', redirect: 'error'})))
    // Let a replacement wait until existing clients close. Lazy screens must
    // keep using the same module generation as their already loaded engine.
    // A first installation still activates normally and claims its clients.
  } catch (e) {
    if (!existed)await caches.delete(CACHE);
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
