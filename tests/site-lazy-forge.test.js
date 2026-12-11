import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,previewImport,DATABASE_VERSION} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {makeGear,equip,socketGem} from '../dist/game/equipment.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {bagDefaults} from '../dist/game/bag.js';
import {tradeScreen} from '../dist/ui/trade-views.js';
import {newDaoScreen} from '../dist/ui/dao-actions.js';
import {navs,content} from '../dist/ui/views.js';
import {createModuleLoader,forgeModule,lazyForgeView,lazyForgeControls} from '../dist/ui/lazy-forge.js';

const T=1796967600000;
const context=()=>({dao:newDaoScreen(),trade:tradeScreen(),...bagDefaults,selected:new Set(),speed:1,paused:false,storeCat:'pill',enemy:null,light:false,motion:false,filter:'all',sysTab:'tower',compTab:'pets',forgeTab:'enhance',forgeGear:'',codexTab:'codex',codexCat:'enemies',codexQuery:'',sessionLogs:[],offline:'QA',install:null,performance:'balanced',journalPeriod:'daily',journalPage:1,logPage:1,readonly:false,writerStatus:null,slotInspection:null});
function fixture(){
  const c=createCharacter({name:'Lò Rèn tải theo màn hình',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'lazy-forge'},T);
  c.id='00000000-0000-4000-8000-000000000021';c.training=false;c.stones='100000';c.inventory.mat01=1000;c.inventory.mat20=1000;
  c.extensionForFuture={keep:['lazy-forge',8,3]};
  const ids=Array.from({length:4},()=>makeGear(c,'kiemTruc',0,'QA',T).uid);
  equip(c,ids[0],false,'weapon');normalizeVitals(c);
  return {c:readSave(c),ids};
}
function deferred(){let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};}
function writer(c){
  const store={current:readSave(c),backup:readSave(c),revision:1,writes:0};
  const edit=async(id,change)=>{
    assert.equal(id,store.current.id);const draft=readSave(store.current);
    syncCollections(draft,draft.lastAt);const value=change(draft);assert(!value?.then);syncCollections(draft,draft.lastAt);
    const checked=readSave(draft);store.backup=store.current;store.current=checked;store.revision++;store.writes++;
    return {c:checked,value,revision:store.revision};
  };
  return {store,get:()=>store.current,mutate:async fn=>(await settleSlot(edit,store.current.id,T,false,fn)).value.result};
}
function controls(loader,w,ctx=context(),getPage=()=> 'forge'){
  const notices=[],refreshes=[];
  const ui=lazyForgeControls({loader,ctx,get:w.get,getPage,mutate:w.mutate,refresh:force=>refreshes.push(force),notify:text=>notices.push(text)});
  return {ui,ctx,notices,refreshes};
}

test('cold renders keep all routes and writer banners without importing forge or mutating saves',()=>{
  const {c}=fixture(),before=structuredClone(c),envelope={id:c.id,current:c,backup:structuredClone(c),unknownEnvelope:{keep:true}};
  assert.equal(forgeModule.state(),'idle');
  for(const page of Object.keys(navs))for(const value of [null,c]){
    const ctx=context(),html=content(page,value,ctx);
    assert(html.includes('<h1>'+navs[page][0]+'</h1>'),page);assert(!html.includes('[object Object]'));assert(!html.includes('NaN'));
    if(page==='forge'){
      assert.equal(html.includes('data-lazy-forge="loading"'),!!value);
      assert.equal(html.includes('aria-busy="true"'),!!value);
    }
    if(value){ctx.readonly=true;ctx.writerStatus={mine:false,active:true};assert(content(page,value,ctx).includes('data-act="storageTakeover"'),page);}
  }
  assert.equal(forgeModule.state(),'idle');assert.deepEqual(c,before);
  assert.deepEqual(previewImport(envelope).character,before);assert.deepEqual(envelope.current,before);
});

test('concurrent loads share the same promise and a successful module remains cached',async()=>{
  const pending=deferred(),module={name:'existing forge boundary'};let calls=0;
  const loader=createModuleLoader(()=>{calls++;return pending.promise;});
  assert.equal(calls,0);assert.equal(loader.peek(),null);assert.equal(loader.state(),'idle');
  const requests=Array.from({length:20},()=>loader.load());for(const request of requests)assert.equal(request,requests[0]);
  assert.equal(loader.state(),'loading');await Promise.resolve();assert.equal(calls,1);
  pending.resolve(module);for(const result of await Promise.all(requests))assert.equal(result,module);
  assert.equal(loader.peek(),module);assert.equal(loader.state(),'ready');assert.equal(loader.load(),requests[0]);assert.equal(loader.load({retry:true}),requests[0]);assert.equal(calls,1);
});

test('failed imports stay failed until an explicit retry and concurrent retries share a new promise',async()=>{
  const second=deferred(),attempts=[],failure=Error('Synthetic import failure');
  const loader=createModuleLoader(attempt=>{attempts.push(attempt);if(!attempt)throw failure;return second.promise;});
  const first=loader.load();await assert.rejects(first,error=>error===failure);
  assert.equal(loader.state(),'error');assert.equal(loader.peek(),null);assert.equal(loader.load(),first);await assert.rejects(loader.load());assert.deepEqual(attempts,[0]);
  const retry=loader.load({retry:true});assert.notEqual(retry,first);assert.equal(loader.load({retry:true}),retry);assert.equal(loader.load(),retry);
  await Promise.resolve();assert.deepEqual(attempts,[0,1]);second.resolve({ready:true});assert.deepEqual(await retry,{ready:true});assert.equal(loader.state(),'ready');
});

test('non-forge routes, guests and unrelated actions do not start optional imports',async()=>{
  const {c}=fixture(),w=writer(c);let calls=0,page='overview',selected=c;
  const loader=createModuleLoader(()=>{calls++;throw Error('Must remain lazy');});
  const ui=lazyForgeControls({ctx:context(),get:()=>selected,getPage:()=>page,loader,mutate:w.mutate,refresh:()=>{},notify:()=>{}});
  assert.equal(ui.ensure(),null);assert.equal(await ui.handle('codexItem:goods:herb'),false);assert.equal(ui.change({dataset:{},value:'x'}),false);
  page='forge';selected=null;assert.equal(ui.ensure(),null);assert.equal(calls,0);assert.equal(loader.state(),'idle');assert.equal(w.store.writes,0);
});

test('failure fallback, passive redraw and explicit retry preserve character and import preview',async()=>{
  const {c}=fixture(),w=writer(c),before=structuredClone(w.store),module=await import('../dist/ui/forge-views.js');let calls=0;
  const loader=createModuleLoader(()=>{if(++calls===1)throw Error('Synthetic network refusal');return module;});
  const {ui,ctx,refreshes}=controls(loader,w);
  const pending=ui.ensure();assert.equal(pending,ui.ensure());await assert.rejects(pending);
  assert.match(lazyForgeView(c,ctx,loader),/data-lazy-forge="error"/);assert.match(lazyForgeView(c,ctx,loader),/data-act="forgeRetry"/);
  for(let i=0;i<5;i++){assert.equal(ui.ensure(),null);lazyForgeView(c,ctx,loader);}assert.equal(calls,1);
  assert.deepEqual(previewImport({id:c.id,current:c,backup:structuredClone(c)}).character,c);assert.deepEqual(w.store,before);
  assert.equal(await ui.handle('forgeRetry'),true);await loader.load();assert.equal(calls,2);assert.equal(loader.state(),'ready');assert.equal(ui.ensure(),null);
  assert(refreshes.length>=2);assert.deepEqual(w.store,before);assert.deepEqual(readSave(w.get()),c);
});

test('real loaded forge retains all six original panels with pure saved state',async()=>{
  const {c}=fixture(),before=structuredClone(c),first=forgeModule.load();assert.equal(forgeModule.load(),first);
  const module=await first;assert.equal(module,await import('../dist/ui/forge-views.js'));
  for(const [tab] of module.FORGE_TABS){
    const ctx={...context(),forgeTab:tab},directCtx=structuredClone(ctx),actual=lazyForgeView(c,ctx);
    assert.equal(actual,module.forgeView(c,directCtx),tab);assert.deepEqual(ctx,directCtx,tab);
    const html=content('forge',c,{...context(),forgeTab:tab});assert(html.includes(actual),tab);assert(!html.includes('data-lazy-forge'));
  }
  assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);assert.equal(c.saveVersion,8);assert.equal(DATABASE_VERSION,3);
});

for(const change of ['route','character','route-away-and-back'])test('a delayed import cannot dispatch to a stale '+change,async()=>{
  const {c,ids}=fixture(),w=writer(c),before=structuredClone(w.store),pending=deferred();let page='forge',selected=c;
  const loader=createModuleLoader(()=>pending.promise),ui=lazyForgeControls({ctx:context(),loader,get:()=>selected,getPage:()=>page,mutate:w.mutate,refresh:()=>{},notify:()=>{}});
  const request=ui.handle('forge:enh1:'+ids[0]);await Promise.resolve();
  if(change==='character'){selected={...c,id:'00000000-0000-4000-8000-000000000022'};ui.ensure();}
  else {page='equipment';ui.ensure();if(change==='route-away-and-back'){page='forge';ui.ensure();}}
  pending.resolve(await import('../dist/ui/forge-views.js'));await assert.rejects(request,/thay đổi/);assert.deepEqual(w.store,before);
});

test('leaving a pending route suppresses stale rendering and re-entry uses the cached module',async()=>{
  const {c}=fixture(),w=writer(c),pending=deferred();let page='forge',calls=0;
  const loader=createModuleLoader(()=>{calls++;return pending.promise;}),{ui,refreshes}=controls(loader,w,context(),()=>page);
  const loaded=ui.ensure();page='equipment';ui.ensure();pending.resolve(await import('../dist/ui/forge-views.js'));await loaded;
  assert.equal(refreshes.length,0);page='forge';assert.equal(ui.ensure(),null);assert.equal(calls,1);assert.match(lazyForgeView(c,context(),loader),/forgeTab:enhance/);assert.equal(w.store.writes,0);
});

test('the canonical writer callback also refuses a route change after controller dispatch',async()=>{
  const {c,ids}=fixture(),before=structuredClone(c),module=await import('../dist/ui/forge-views.js'),loader=createModuleLoader(()=>module);await loader.load();
  let page='forge',calls=0;const ui=lazyForgeControls({ctx:context(),get:()=>c,getPage:()=>page,loader,refresh:()=>{},notify:()=>{},mutate:async fn=>{calls++;page='equipment';return fn(c,T);}});
  await assert.rejects(ui.handle('forge:enh1:'+ids[0]),/thay đổi/);assert.equal(calls,1);assert.deepEqual(c,before);
});

test('all four forge selection prefixes and both select inputs retain the existing controller behavior',async()=>{
  const {c,ids}=fixture(),w=writer(c),module=await import('../dist/ui/forge-views.js'),loader=createModuleLoader(()=>module),actual=controls(loader,w),expected=context(),direct=module.forgeControls({ctx:expected,get:w.get,mutate:w.mutate,refresh:()=>{},notify:()=>{}}),before=structuredClone(w.store);
  for(const command of ['forgeTab:temper','forgePick:'+ids[1],'forgeLock:atk','forgeSac:'+ids[2],'forgeSac:'+ids[3],'forgeSac:'+ids[2]]){
    assert.equal(await actual.ui.handle(command),await direct.handle(command));assert.deepEqual(actual.ctx,expected,command);
  }
  for(const input of [{dataset:{forgeWant:'1'},value:'crit'},{dataset:{forgeGem:'1'},value:'amethyst'}]){assert.equal(actual.ui.change(input),direct.change(input));assert.deepEqual(actual.ctx,expected);}
  assert.deepEqual(w.store,before);
});

for(const op of ['enh1','enh5','enh10','ref1','ref5','temper1','temperQuick','socket','gemUp','gemOut','quickSocket','fuse','quickFuse'])test('lazy '+op+' uses the original forge transaction, RNG, costs and receipts exactly',async()=>{
  const {c,ids}=fixture();
  if(op==='gemUp'||op==='gemOut'){socketGem(c,ids[0],0,'ruby',1,T);normalizeVitals(c);}
  const module=await import('../dist/ui/forge-views.js'),a=writer(c),b=writer(c),aCtx={...context(),forgeGear:ids[0],fuseSac:[ids[1],ids[2]]},bCtx=structuredClone(aCtx),messages=[];
  const lazy=controls(createModuleLoader(()=>module),a,aCtx),direct=module.forgeControls({ctx:bCtx,get:b.get,mutate:b.mutate,refresh:()=>{},notify:text=>messages.push(text)});
  const command=op==='quickSocket'?'forge:quickSocket:all':op==='quickFuse'?'forge:quickFuse:5':'forge:'+op+':'+ids[0]+(op==='socket'?':0:ruby':op==='gemUp'||op==='gemOut'?':0':op==='temperQuick'?':crit':'');
  assert.equal(await lazy.ui.handle(command),await direct.handle(command));assert.equal(a.store.writes,1);assert.deepEqual(a.store,b.store,op);assert.deepEqual(aCtx,bCtx);assert.deepEqual(lazy.notices,messages);assert.deepEqual(readSave(a.get()),a.get());
});

test('a refused forge action remains a zero-write refusal after module loading',async()=>{
  const {c,ids}=fixture();c.journey.locked.mat01=true;readSave(c);const w=writer(c),before=structuredClone(w.store),module=await import('../dist/ui/forge-views.js'),{ui}=controls(createModuleLoader(()=>module),w);
  await assert.rejects(ui.handle('forge:enh1:'+ids[0]));assert.deepEqual(w.store,before);
});

test('forge is absent from the static app closure while boot, save and gameplay owners remain eager',()=>{
  const root=fileURLToPath(new URL('..',import.meta.url)),visited=new Set();
  function visit(file){
    if(visited.has(file))return;visited.add(file);const source=fs.readFileSync(path.join(root,file),'utf8');
    const imports=/\b(?:import|export)\s+(?:[^"'`;]*?\bfrom\s*)?(["'])([^"'\\]+)\1/g;
    for(const match of source.matchAll(imports))if(match[2].startsWith('.'))visit(path.posix.normalize(path.posix.join(path.posix.dirname(file),match[2].split(/[?#]/)[0])));
  }
  visit('dist/app.js');assert(!visited.has('dist/ui/forge-views.js'));
  for(const file of ['dist/session.js','dist/scope.js','dist/game/storage.js','dist/game/settle.js','dist/game/engine.js','dist/game/equipment.js','dist/game/validate-adventure.js','dist/game/validate-dao.js','dist/game/expansion/validate.js','dist/game/trades/validate.js','dist/ui/cultivate-view.js','dist/ui/adventure-views.js','dist/ui/lazy-forge.js'])assert(visited.has(file),file);
});

test('a retry fragment reaches the existing offline shell cache without widening auth or foreign URL handling',async()=>{
  const handlers={},lookups=[];let network=0;
  vm.runInNewContext(fs.readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8'),{
    self:{registration:{scope:'https://game.invalid/'},location:{origin:'https://game.invalid'},addEventListener:(name,fn)=>{handlers[name]=fn;}},URL,Request,Response,Set,Promise,
    caches:{open:async()=>({match:async url=>{lookups.push(url);return url==='https://game.invalid/ui/forge-views.js'?new Response('cached forge module'):undefined;}})},
    fetch:async()=>{network++;throw Error('offline');}
  });
  for(const suffix of ['', '#forge-retry-1','#forge-retry-2']){
    let response;handlers.fetch({request:new Request('https://game.invalid/ui/forge-views.js'+suffix),respondWith:value=>{response=value;}});
    assert(response,'Worker did not handle '+suffix);assert.equal(await (await response).text(),'cached forge module');
  }
  assert.deepEqual(lookups,Array(3).fill('https://game.invalid/ui/forge-views.js'));assert.equal(network,0);
  for(const url of ['https://game.invalid/access-check.json#forge-retry-1','https://other.invalid/ui/forge-views.js#forge-retry-1']){
    let handled=false;handlers.fetch({request:new Request(url),respondWith:()=>{handled=true;}});assert.equal(handled,false,url);
  }
});
