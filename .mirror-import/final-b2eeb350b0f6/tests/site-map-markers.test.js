import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave,importCopy} from '../dist/game/storage.js';
import {bindAccount,accountPref} from '../dist/scope.js';
import {AREAS} from '../dist/game/world.js';
import {areaOpen,startBattle} from '../dist/game/combat.js';
import {reconcileStory,claimStoryQuest} from '../dist/game/site-master/story.js';
import {MAX_MAP_MARKERS,MAP_MARKERS_PREFIX,visibleMapAreas,normalizeMapMarkers,mapMarkerRows,toggleMapMarkerIds,createMapMarkerStore,mapMarkerStore,toggleMapMarkerCommand,mapMarkersPanel} from '../dist/ui/map-markers.js';
import {worldView} from '../dist/ui/adventure-views.js';
import {adventureControls} from '../dist/ui/adventure-actions.js';

const T=1796967600000,road='master.area.village.road',herbal='master.area.village.herbal';
function make({open=true,at=T}={}){
 const c=createCharacter({name:'Ghim bản đồ',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'map-markers'},at);
 reconcileStory(c,at);if(open)claimStoryQuest(c,'v31.quest.00.01',at);
 c.extensionForFuture={keep:['markers',8,3,6]};return readSave(c);
}
function memory(){const data=new Map(),writes=[];const io={read:(k,f)=>data.get(k)??f,write:(k,v)=>{data.set(k,v);writes.push([k,v]);}};return {data,writes,io,store:createMapMarkerStore(io)};}
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);for(const x of Object.values(o))freeze(x);}return o;};
const token=(c,id)=>encodeURIComponent(c.id)+':'+id;
const tag=(html,id)=>[...html.matchAll(/<button\b[^>]*>/g)].map(x=>x[0]).find(x=>x.includes('data-map-marker="'+id+'"'));
function controls(c,store){
 const observed={refresh:0,notices:[]},forbidden=()=>{throw Error('Unexpected gameplay, navigation or dialog operation');};
 const ui=adventureControls({ctx:{readonly:true},get:typeof c==='function'?c:()=>c,mapMarkerStore:store,mutate:forbidden,refresh:()=>observed.refresh++,notify:x=>observed.notices.push(x),go:forbidden,show:forbidden,close:forbidden,render:forbidden,download:forbidden});
 return {ui,observed};
}

test('marker parser validates own catalog IDs and bounds raw or future preferences',()=>{
 for(const bad of [null,'{',{},[],{version:2,ids:['village']},{version:1,ids:'bad'},{version:1,ids:Array(101).fill('village')},' '.repeat(16385)])assert.deepEqual(normalizeMapMarkers(bad),[]);
 const raw={version:1,ids:['__proto__','constructor','unknown','village','village',road,null,{},1]};
 assert.deepEqual(normalizeMapMarkers(JSON.stringify(raw)),['village',road]);assert.equal({}.polluted,undefined);
 assert.deepEqual(normalizeMapMarkers({version:1,ids:Object.keys(AREAS)}),Object.keys(AREAS));assert.equal(Object.keys(AREAS).length,55);
});

test('the exact 100-entry budget rejects a 101st addition, permits removal and never evicts or mutates input',()=>{
 // Abstract bounded-list unit: the live catalog has only 55 areas. No fake area is accepted by the production store.
 const ids=Object.freeze(Array.from({length:MAX_MAP_MARKERS},(_,i)=>'budget-fixture-'+i)),before=[...ids];
 assert.throws(()=>toggleMapMarkerIds(ids,'budget-fixture-100'),/đủ 100/);assert.deepEqual(ids,before);
 const removed=toggleMapMarkerIds(ids,ids[0]);assert.equal(removed.length,99);assert.deepEqual(removed,ids.slice(1));
 assert.equal(toggleMapMarkerIds(removed,'budget-fixture-100').length,100);assert.deepEqual(ids,before);
 for(const bad of [Array(101).fill('x'),['same','same'],[null],null])assert.throws(()=>toggleMapMarkerIds(bad,'next'),/không hợp lệ/);
});

test('actual areaOpen gates govern available markers before and after the real first story claim',()=>{
 const c=make({open:false}),m=memory(),before=structuredClone(c);
 assert.deepEqual(visibleMapAreas(c).map(a=>a.id),['village']);assert.throws(()=>m.store.toggle(c,road),/đang mở/);assert.deepEqual(c,before);
 const receipt=claimStoryQuest(c,'v31.quest.00.01',T);assert(receipt.claimed);readSave(c);const committed=structuredClone(c);
 assert.deepEqual(visibleMapAreas(c),Object.values(AREAS).filter(a=>areaOpen(c,a)));assert(visibleMapAreas(c).some(a=>a.id===road));
 m.store.toggle(c,road);assert.deepEqual(m.store.ids(c),[road]);assert.deepEqual(c,committed);assert(!Object.hasOwn(c.journey.visits,road));
 for(const id of ['forest','master.area.forest.road','__proto__','unknown'])assert.throws(()=>m.store.toggle(c,id),/đang mở/);
 assert.deepEqual(c,committed);assert.equal(m.writes.length,1);
});

test('existing predecessor-boss visibility remains the sole parent-area rule',()=>{
 // Reader-valid historical boss record, not a natural combat progression claim.
 const c=make(),m=memory();c.journey.bosses[AREAS.village.boss]={wins:1,next:T+60000};readSave(c);const before=structuredClone(c);
 assert(c.stage<AREAS.forest.stage&&areaOpen(c,AREAS.forest));assert(visibleMapAreas(c).some(a=>a.id==='forest'));
 m.store.toggle(c,'forest');assert.deepEqual(m.store.ids(c),['forest']);assert.throws(()=>m.store.toggle(c,'master.area.forest.road'),/đang mở/);assert.deepEqual(c,before);
});

test('current and legacy world reads do not initialize gameplay fields or write preferences',()=>{
 const c=make(),legacy=structuredClone(c),m=memory();delete legacy.missions.story;delete legacy.missions.campaign;
 for(const value of [legacy,c]){const before=structuredClone(value);freeze(value);mapMarkerRows(value,['village',road]);mapMarkersPanel(value,{store:m.store});worldView(value,{mapMarkerStore:m.store});assert.deepEqual(value,before);}
 const empty=worldView(null,{mapMarkerStore:m.store});assert.doesNotMatch(empty,/data-map-marker=|data-map-markers/);assert.equal(m.writes.length,0);
});

test('real catalog markers persist across store recreation outside export/import and preserve every character field',()=>{
 const c=make(),before=structuredClone(c),m=memory();m.store.toggle(c,'village');m.store.toggle(c,road);
 assert.deepEqual(createMapMarkerStore(m.io).ids(c),['village',road]);assert.deepEqual(c,before);assert.deepEqual(readSave(JSON.parse(JSON.stringify(c))),before);
 const exported=JSON.stringify(c),copy=importCopy(exported);assert.notEqual(copy.id,c.id);assert.deepEqual(m.store.ids(copy),[]);
 assert.deepEqual({...copy,id:c.id},before);assert.equal(JSON.stringify(c),exported);assert(!exported.includes(MAP_MARKERS_PREFIX));
 const removed=m.store.toggle(c,road);assert.equal(removed.pinned,false);assert.deepEqual(removed.ids,['village']);assert.deepEqual(c,before);
});

test('actual account preference owner isolates local markers by account and character',()=>{
 const previous=globalThis.localStorage,data=new Map(),scope='4'.repeat(64),foreign='5'.repeat(64);
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
 try{
  assert(bindAccount({site:'tu-tien-phi-thang',scope,legacy:false}));const c=make(),other=make({at:T+1});assert.notEqual(c.id,other.id);
  const foreignKey='ttpt.tu-tien-phi-thang-'+foreign+'.'+MAP_MARKERS_PREFIX+c.id;data.set(foreignKey,JSON.stringify({version:1,ids:[road]}));
  assert.deepEqual(mapMarkerStore.ids(c),[]);mapMarkerStore.toggle(c,'village');assert.deepEqual(mapMarkerStore.ids(c),['village']);assert.deepEqual(mapMarkerStore.ids(other),[]);
  const key=accountPref(MAP_MARKERS_PREFIX+c.id);assert(key.includes(scope));assert.deepEqual(JSON.parse(data.get(key)).ids,['village']);assert.deepEqual(JSON.parse(data.get(foreignKey)).ids,[road]);
  assert.throws(()=>bindAccount({site:'tu-tien-phi-thang',scope:foreign,legacy:false}),/đã đổi/);assert.deepEqual(mapMarkerStore.ids(c),['village']);
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});

test('corrupt preferences remain untouched on read; currently hidden known IDs never render or leak through commands',()=>{
 const m=memory(),c=make(),before=structuredClone(c),key=MAP_MARKERS_PREFIX+c.id;
 for(const raw of ['{',JSON.stringify({version:2,ids:['village']})]){m.data.set(key,raw);worldView(c,{mapMarkerStore:m.store});assert.equal(m.data.get(key),raw);assert.equal(m.writes.length,0);}
 m.data.set(key,JSON.stringify({version:1,ids:['forest',road]}));assert.deepEqual(m.store.ids(c),[road]);assert.doesNotMatch(mapMarkersPanel(c,{store:m.store}),/data-pinned-area="forest"/);
 assert.throws(()=>m.store.toggle(c,'forest'),/đang mở/);assert.equal(m.writes.length,0);
 m.store.toggle(c,'village');assert.deepEqual(JSON.parse(m.data.get(key)).ids,['forest',road,'village']);assert.deepEqual(m.store.ids(c),[road,'village']);assert.deepEqual(c,before);
});

test('blocked, silently dropped or unreadable preferences never report a successful pin or change gameplay',async()=>{
 const c=make(),before=structuredClone(c);
 for(const io of [{read:()=>'',write(){}},{read:()=>'',write(){throw Error('quota');}},{read(){throw Error('denied');},write(){throw Error('Must not reach a write');}}]){
  const store=createMapMarkerStore(io),{ui,observed}=controls(c,store);assert.deepEqual(store.ids(c),[]);
  await assert.rejects(ui.handle('mapPin',token(c,'village')),/Chưa lưu|Chưa đọc/);assert.equal(observed.refresh,0);assert.deepEqual(observed.notices,[]);assert.deepEqual(c,before);
 }
});

test('map controller uses only preference, refresh and notice paths even in read-only or active-battle views',async()=>{
 const c=make(),m=memory();startBattle(c,'wolf',T);readSave(c);const before=structuredClone(c),{ui,observed}=controls(c,m.store);
 assert(await ui.handle('mapPin',token(c,road)));assert.deepEqual(m.store.ids(c),[road]);assert.equal(observed.refresh,1);assert.deepEqual(observed.notices,['Đã ghim địa điểm.']);
 assert(await ui.handle('mapPin',token(c,road)));assert.deepEqual(m.store.ids(c),[]);assert.equal(observed.refresh,2);assert.equal(observed.notices.at(-1),'Đã bỏ ghim địa điểm.');assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 assert.equal(await ui.handle('unknown',''),false);
});

test('old rendered commands cannot pin the newly selected character or recover a malformed owner token',async()=>{
 const first=make(),second=make({at:T+1}),m=memory(),before1=structuredClone(first),before2=structuredClone(second);let current=first;
 const {ui,observed}=controls(()=>current,m.store);const stale=token(first,road);current=second;
 await assert.rejects(ui.handle('mapPin',stale),/Nhân vật đã thay đổi/);
 for(const id of ['%',':village','missing-separator','x'.repeat(1501)])assert.throws(()=>toggleMapMarkerCommand(second,id,m.store),/không hợp lệ|Nhân vật đã thay đổi/);
 assert.equal(m.writes.length,0);assert.equal(observed.refresh,0);assert.deepEqual(observed.notices,[]);
 assert(await ui.handle('mapPin',token(second,road)));assert.deepEqual(m.store.ids(first),[]);assert.deepEqual(m.store.ids(second),[road]);assert.deepEqual(first,before1);assert.deepEqual(second,before2);
});

test('real world controls display scoped, accessible marker state while keeping travel controls unchanged',()=>{
 const c=make(),m=memory();m.store.toggle(c,'village');m.store.toggle(c,road);const before=structuredClone(c),html=worldView(c,{mapMarkerStore:m.store});
 assert.equal((html.match(/data-map-markers /g)||[]).length,1);assert.equal((html.match(/data-pinned-area=/g)||[]).length,2);assert.match(html,/2 \/ 100/);
 assert.match(tag(html,road),/aria-pressed="true"/);assert.match(tag(html,herbal),/aria-pressed="false"/);assert.match(tag(html,road),new RegExp('data-act="mapPin:'+c.id+':'+road.replaceAll('.','\\.')));
 const travel=[...html.matchAll(/data-act="visit:([^"]+)"/g)].map(x=>x[1]);assert.deepEqual(travel,visibleMapAreas(c).map(a=>a.id));assert(!/NaN|undefined/.test(html));assert.deepEqual(c,before);
 const named=structuredClone(c);named.id='legacy:slot&"%';const namedHtml=worldView(named,{mapMarkerStore:m.store});assert(namedHtml.includes('mapPin:'+encodeURIComponent(named.id)+':village'));assert.doesNotMatch(namedHtml,/mapPin:legacy:slot/);assert(toggleMapMarkerCommand(named,token(named,'village'),m.store).pinned);
});
