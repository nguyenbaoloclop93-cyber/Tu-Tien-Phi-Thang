import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createCharacter} from '../dist/game/engine.js';
import {bagDefaults} from '../dist/game/bag.js';
import {content,loadingPage,navs,preparePage,pageReady} from '../dist/ui/views.js';
import {createModuleLoader,getView} from '../dist/ui/page-loader.js';
import {createControllerLoader,controllerForCommand} from '../dist/ui/controller-loader.js';
import {newDaoScreen,tradeScreen} from '../dist/ui/screen-state.js';

const make=()=>createCharacter({name:'Tải màn hình',root:'moc',avatar:'son',body:'pham',origin:'pham',gender:'Không xác định',talent:'minh',seed:'lazy-ui-contract',difficulty:'normal'},1700000000000);
const context=()=>({...bagDefaults,dao:newDaoScreen(),trade:tradeScreen(),selected:new Set(),speed:1,paused:false,storeCat:'pill',enemy:null,filter:'all',sessionLogs:[],offline:'Sẵn sàng ngoại tuyến',performance:'balanced'});
const api=(get,ctx,extra={})=>({ctx,get,mutate:async fn=>fn(get(),get()?.lastAt),show(){},close(){},render(){},refresh(){},go(){},notify(){},download(){},enqueue:fn=>Promise.resolve().then(fn),setPerformance(){},...extra});

test('lazy UI: cold log is complete without importing optional screens or controllers',async()=>{
  const c=make(),ctx=context(),controllers=createControllerLoader(api(()=>c,ctx));
  const before=structuredClone(c);
  assert.equal(pageReady('log',c),true);
  assert.equal(controllers.ready('log',c),true);
  await Promise.all([preparePage('log',c),controllers.prepare('log',c)]);
  const html=content('log',c,ctx);
  assert.match(html,/Nhật ký hoạt động/);
  assert.doesNotMatch(html,/data-view-loading/);
  for(const name of ['adventure','collection','companion','dao','expansion','optimization','trade','guide'])assert.equal(getView(name),undefined,name);
  for(const name of ['adventure','collection','companion','dao','vanPhap','optimization','trade'])assert.equal(controllers.get(name),undefined,name);
  assert.deepEqual(c,before);
  const preloads=[...fs.readFileSync('dist/index.html','utf8').matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map(match=>match[1]);
  for(const name of ['dao','adventure','trade','expansion','collection','companion','optimization','sect']){
    assert(!preloads.includes('./ui/'+name+'-views.js'),name+' view preload');
    assert(!preloads.includes('./ui/'+name+'-actions.js'),name+' controller preload');
  }
  assert(!preloads.includes('./ui/guide.js'));
});

test('lazy UI: load failures release the request and a retry preserves one shared result',async()=>{
  let attempts=0,release;
  const value={ready:true};
  const loader=createModuleLoader({screen:()=>{
    attempts++;
    if(attempts===1)throw Error('temporary network failure');
    return new Promise(resolve=>{release=()=>resolve(value)});
  }});
  const first=loader.load('screen');assert.equal(loader.load('screen'),first);
  await assert.rejects(first,/Kiểm tra kết nối/);assert.equal(loader.get('screen'),undefined);
  const retry=loader.load('screen');assert.equal(loader.load('screen'),retry);
  await Promise.resolve();release();
  assert.equal(await retry,value);assert.equal(await loader.load('screen'),value);
  assert.equal(attempts,2);
  const html=loadingPage('dao',make(),{pageLoadErrors:{dao:'Chưa tải được <nội dung>. Hãy thử lại.'}});
  assert.match(html,/data-view-loading="dao"/);assert.match(html,/data-act="pageRetry:dao"/);
  assert.match(html,/&lt;nội dung&gt;/);assert.match(html,/aria-busy="false"/);
});

test('lazy UI: every prepared legacy route renders its real view without changing the save',async()=>{
  const c=make(),ctx=context(),controllers=createControllerLoader(api(()=>c,ctx));
  const before=structuredClone(c);
  for(const route of Object.keys(navs).filter(route=>route!=='sect')){
    await Promise.all([preparePage(route,c),controllers.prepare(route,c)]);
    assert.equal(pageReady(route,c),true,route);
    assert.equal(controllers.ready(route,c),true,route);
    const html=content(route,c,ctx);
    assert.doesNotMatch(html,/data-view-loading|undefined|NaN/,route);
    assert(html.includes('<h1>'+navs[route][0]+'</h1>'),route);
    assert.match(html,/<(?:section|div|article)[ >]/,route);
  }
  assert.deepEqual(c,before);
  const [{newDaoScreen:legacyDao},{tradeScreen:legacyTrade}]=await Promise.all([import('../dist/ui/dao-actions.js'),import('../dist/ui/trade-views.js')]);
  assert.deepEqual(newDaoScreen(),legacyDao());assert.deepEqual(tradeScreen(),legacyTrade());
  assert(controllers.get('trade'),'adventure item dialogs have a ready trade controller');
});

test('lazy UI: controller instances and synchronous handlers preserve queued form snapshots',async t=>{
  let c=make();const ctx=context(),queue=[];
  const controllers=createControllerLoader(api(()=>c,ctx,{enqueue:run=>{queue.push(run);return Promise.resolve()}}));
  const first=controllers.load('dao');assert.equal(controllers.load('dao'),first);
  const dao=await first;assert.equal(await controllers.load('dao'),dao);
  assert.equal(dao.submit({dataset:{}}),false);
  const trade=await controllers.load('trade');
  assert.equal(trade.act({target:{closest:()=>null}}),false);
  assert.equal(trade.change({dataset:{}}),false);
  t.mock.method(globalThis,'FormData',function(form){const values={...form.fields};return {get:key=>values[key]??null,has:key=>Object.hasOwn(values,key)}});
  const button={disabled:false},form={dataset:{daoForm:'limits'},fields:{channelTarget:'all',reserve:'7',budget:'20',limit:'3'},querySelector:()=>button};
  assert.equal(dao.submit(form),true,'submit remains a synchronous boolean');
  assert.equal(queue.length,1,'controller queues exactly once');assert.equal(button.disabled,true);
  form.fields.reserve='900';await queue.shift()();
  assert.equal(c.dao.reserve,7,'queued action uses the form values at submit time');assert.equal(button.disabled,false);
  assert.equal(dao.submit(form),true);c=make();const next=structuredClone(c);
  await assert.rejects(queue.shift()(),/Nhân vật đã thay đổi/);
  assert.deepEqual(c,next);assert.equal(button.disabled,false);
});

test('lazy UI: dispatch retains all companion command families and keeps base actions lightweight',()=>{
  for(const command of ['expCompanion:beast~test','expBeastEgg:fox','expBeastCapture:fox','expPuppetCraft:wood','expPuppetCharge:wood','expEggIdentify','expEggHatch'])assert.equal(controllerForCommand(command),'companion',command);
  for(const command of ['heartPath:resolve','daoTab:library'])assert.equal(controllerForCommand(command),'dao');
  for(const command of ['item:herb','locateMaterial:herb','farmStart','changes'])assert.equal(controllerForCommand(command),'adventure');
  for(const command of ['theme','train','slots','save','export','pageRetry:dao','sect:join:thanhvan'])assert.equal(controllerForCommand(command),null,command);
});
