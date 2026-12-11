import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';

const sw=await fs.readFile(new URL('../dist/sw.js',import.meta.url),'utf8');
const list=name=>JSON.parse(sw.match(new RegExp('const '+name+' = (\\[[\\s\\S]*?\\]);'))[1]);
const eager=list('ASSETS'),lazy=list('LAZY_ASSETS');
const release=sw.match(/const RELEASE = '([^']+)'/)[1];
const scope='https://asset-cache.test/game/';
function harness(){
 const state={responses:new Map(),requests:[],puts:[],precache:[],skip:0,failPut:false,network:async()=>new Response('image bytes',{headers:{'Content-Type':'image/webp'}})};
 const handlers={};
 const cache={
  addAll:async requests=>{state.precache=Array.from(requests,r=>r.url);},
  match:async url=>state.responses.get(url)?.clone(),
  put:async(url,response)=>{state.puts.push(url);if(state.failPut)throw Error('Quota exceeded');state.responses.set(url,response.clone());}
 };
 const context={URL,Request,Response,Set,encodeURIComponent,
  self:{registration:{scope},location:{origin:new URL(scope).origin},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>state.skip++,clients:{claim:async()=>{}}},
  caches:{open:async()=>cache,keys:async()=>[],delete:async()=>true},
  fetch:async(request,options)=>{state.requests.push({url:request.url,options});return state.network(request,options);}
 };
 vm.runInNewContext(sw,context);
 async function dispatch(route,{method='GET',mode='cors'}={}){
  let pending;handlers.fetch({request:{url:new URL(route,scope).href,method,mode},respondWith:promise=>pending=promise});
  return pending?{handled:true,response:await pending}:{handled:false};
 }
 return {state,dispatch,async install(){let pending;handlers.install({waitUntil:promise=>pending=promise});await pending;}};
}

test('service worker lists catalog WebP and verified item SVG files only in the lazy partition',async()=>{
 const images=[];
 async function walk(dir,prefix='./assets/'){for(const ent of await fs.readdir(dir,{withFileTypes:true})){if(ent.isDirectory())await walk(new URL(ent.name+'/',dir),prefix+ent.name+'/');else if(/\.webp$/i.test(ent.name)||prefix.startsWith('./assets/items/')&&/\.svg$/i.test(ent.name))images.push(prefix+ent.name);}}
 await walk(new URL('../dist/assets/',import.meta.url));
 assert.deepEqual([...lazy].sort(),images.sort());
 assert.equal(new Set(lazy).size,lazy.length);
 assert.ok(eager.every(p=>!lazy.includes(p)&&!/\.webp$/i.test(p)));
 assert.equal(lazy.filter(p=>p.startsWith('./assets/master/')).length,32);
 assert.equal(lazy.filter(p=>/\.webp$/i.test(p)).length,56);
 for(const file of ['village-guide-lam-an-v1','village-herbalist-lam-lan-v1','village-smith-lam-khoi-v1','village-keeper-lam-an-v1']){
  const path='./assets/npc/'+file+'.webp';assert.ok(lazy.includes(path));assert.ok(!eager.includes(path));
 }
 assert.ok(lazy.includes('./assets/npc/te-chung-dao-v1.webp'));
 assert.ok(lazy.includes('./assets/npc/ky-vong-v1.webp'));
 assert.ok(lazy.includes('./assets/npc/tong-an-v1.webp'));
 assert.ok(lazy.includes('./assets/enemies/ascensionkeeper-v1.webp'));
 assert.ok(lazy.includes('./assets/enemies/hydra-v1.webp'));
 assert.ok(lazy.includes('./assets/enemies/blackwolfking-v1.webp'));
 assert.ok(lazy.includes('./assets/areas/mieu-co-v1.webp'));
 assert.ok(lazy.includes('./assets/areas/ben-truc-v1.webp'));
 assert.equal(lazy.filter(p=>p.startsWith('./assets/items/')&&p.endsWith('.svg')).length,377);
 assert.ok(eager.includes('./assets/icon-192.png'));
 assert.ok(eager.includes('./ui/master-art.js'));
 assert.ok(eager.includes('./ui/enemy-portrait-map.js'));
 assert.ok(eager.includes('./ui/area-art-map.js'));
 assert.ok(eager.includes('./game/site-master/village-story-copy.js'));
 assert.ok(eager.includes('./game/site-master/forest-story-copy.js'));
 for(const p of ['./index.html','./sw.js','./access-check.json'])assert.ok(!eager.includes(p)&&!lazy.includes(p));
});

test('install precaches the shell without requesting any catalog illustration',async()=>{
 const h=harness();await h.install();
 assert.deepEqual(h.state.precache,eager.map(p=>new URL(p,scope).href));
 assert.ok(h.state.precache.every(url=>!lazy.some(p=>new URL(p,scope).href===url)));
 assert.equal(h.state.requests.length,0);assert.equal(h.state.skip,1);
});

test('first listed image request fetches and caches an image; subsequent requests reuse it',async()=>{
 const h=harness(),route='assets/master/area-valley-r2.webp';
 const first=await h.dispatch(route+'?v='+release);
 assert.equal(first.handled,true);assert.equal(await first.response.text(),'image bytes');
 assert.deepEqual(h.state.puts,[new URL(route,scope).href]);
 const second=await h.dispatch(route);
 assert.equal(await second.response.text(),'image bytes');assert.equal(h.state.requests.length,1);
});

test('verified item SVG is cached on demand and can be reused offline',async()=>{
 const h=harness(),route='assets/items/kiemTruc.svg',body='<svg xmlns="http://www.w3.org/2000/svg"/>';
 h.state.network=async()=>new Response(body,{headers:{'Content-Type':'image/svg+xml'}});
 const first=await h.dispatch(route+'?v='+release);
 assert.equal(first.handled,true);assert.equal(await first.response.text(),body);
 assert.deepEqual(h.state.puts,[new URL(route,scope).href]);
 h.state.network=async()=>{throw Error('offline');};
 const second=await h.dispatch(route);assert.equal(await second.response.text(),body);assert.equal(h.state.requests.length,1);
});

test('listed image routes never store authentication, error, non-image or redirected responses',async()=>{
 const cases=[
  ()=>new Response('login',{status:401,headers:{'Content-Type':'text/html'}}),
  ()=>new Response('login form',{status:200,headers:{'Content-Type':'text/html'}}),
  ()=>new Response('missing',{status:404,headers:{'Content-Type':'image/webp'}}),
  ()=>{const r=new Response('redirected image',{headers:{'Content-Type':'image/webp'}});Object.defineProperty(r,'redirected',{value:true});return r;}
 ];
 for(const route of ['assets/master/area-valley-r2.webp','assets/items/kiemTruc.svg'])for(const response of cases){const h=harness();h.state.network=async()=>response();const result=await h.dispatch(route);assert.equal(result.handled,true);assert.equal(h.state.puts.length,0);}
});

test('quota failure does not hide a successfully fetched image',async()=>{
 for(const route of ['assets/master/pill-time-rate-r2.webp','assets/items/kiemTruc.svg']){
  const h=harness();h.state.failPut=true;
  const result=await h.dispatch(route);
  assert.equal(result.response.status,200);assert.equal(await result.response.text(),'image bytes');assert.equal(h.state.responses.size,0);
 }
});

test('unknown, identity, external, non-GET and asset-navigation requests are not cached',async()=>{
 const h=harness();
 for(const [route,options] of [
  ['access-check.json',{}],['assets/not-listed.webp',{}],['https://elsewhere.test/image.webp',{}],
  ['assets/items/not-listed.svg',{}],['https://elsewhere.test/kiemTruc.svg',{}],
  ['assets/master/area-valley-r2.webp',{method:'POST'}],['assets/master/area-valley-r2.webp',{mode:'navigate'}],
  ['assets/items/kiemTruc.svg',{method:'POST'}],['assets/items/kiemTruc.svg',{mode:'navigate'}],
  ['assets/items/kiemTruc.svg?v='+release+'&account=other',{}],
  ['assets/master/area-valley-r2.webp?v='+release+'&account=other',{}]
 ])assert.equal((await h.dispatch(route,options)).handled,false,route);
 assert.equal(h.state.puts.length,0);assert.equal(h.state.requests.length,0);
});

test('authenticated entry navigation remains network-only and offline starts remain locked',async()=>{
 const h=harness();h.state.network=async(_req,options)=>{assert.equal(options.cache,'no-store');return new Response('platform login',{status:401});};
 const online=await h.dispatch('./',{mode:'navigate'});assert.equal(online.response.status,401);assert.equal(await online.response.text(),'platform login');
 h.state.network=async()=>{throw Error('offline');};
 const offline=await h.dispatch('index.html',{mode:'navigate'});assert.equal(offline.response.status,503);assert.match(await offline.response.text(),/xác minh đăng nhập/);
 assert.equal(h.state.puts.length,0);assert.equal(h.state.responses.size,0);
});
