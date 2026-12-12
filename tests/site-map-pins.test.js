import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {readSave} from '../dist/game/storage.js';
import {bindAccount,accountPref} from '../dist/scope.js';
import {AREAS} from '../dist/game/world.js';
import {areaOpen,visit} from '../dist/game/combat.js';
import {worldView} from '../dist/ui/adventure-views.js';
import {siteMasterControls,storyPanel} from '../dist/ui/site-master-views.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';
import {MAX_MAP_PINS,normalizeMapPins,toggleMapPinIds,createMapPinStore,mapPinStore,mapPinButton,mapPinsPanel} from '../dist/ui/map-pins.js';
import {MAP_PIN_TIME,MAP_PIN_CASES,mapPinFixture} from './helpers/map-pin-fixture.js';

const road='master.area.village.road',ruins='master.area.village.ruins';
const hash=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const key=c=>'map-pins-v1:'+c.id;
const encode=ids=>JSON.stringify({version:1,ids});
function memory(){const data=new Map(),writes=[];const io={read:(k,f)=>data.get(k)??f,write:(k,v)=>{data.set(k,v);writes.push([k,v]);}};return {data,writes,io,store:createMapPinStore(io)};}
function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);for(const v of Object.values(value))freeze(v);}return value;}
const tags=html=>[...html.matchAll(/<button\b[^>]*>/g)].map(x=>x[0]);
const tag=(html,act)=>tags(html).find(x=>x.includes('data-act="'+act+'"'));
const stripMap=html=>html.replace(/<section\b[^>]*data-map-pins\b[^>]*>[\s\S]*?<\/section>/g,'').replace(/<button\b[^>]*data-map-pin="[^"]*"[^>]*>[\s\S]*?<\/button>/g,'');

test('map preference parsing bounds raw input and accepts only distinct canonical area IDs',()=>{
 assert.equal(MAX_MAP_PINS,100);
 for(const raw of [null,{},[],true,'{',' '.repeat(8193),{version:0,ids:['village']},{version:1,ids:'village'},{version:1,ids:Array(401).fill('village')},{version:2,ids:['village']}])assert.deepEqual(normalizeMapPins(raw),[]);
 const ids=Object.keys(AREAS);assert.equal(ids.length,55);
 const raw=JSON.stringify({version:1,ids:['__proto__','constructor','unknown','../village',42,'village',...ids,'village'],__proto__:{polluted:true}});
 assert.deepEqual(normalizeMapPins(raw),ids);assert.equal({}.polluted,undefined);assert.deepEqual(normalizeMapPins(encode([road,road,'village'])),[road,'village']);
});

test('actual visible area ownership is shared with worldView for fresh, opened and all55 retained legacy IDs',()=>{
 for(const name of ['fresh','entryClaimed','all55LegacyClaims']){
  const m=memory(),c=mapPinFixture(name),before=structuredClone(c);m.data.set(key(c),encode(Object.keys(AREAS)));freeze(c);
  const expected=Object.values(AREAS).filter(a=>areaOpen(c,a)).map(a=>a.id),state=m.store.snapshot(c);
  assert.deepEqual(state.ids,expected);assert.equal(state.rows.length,expected.length);assert.equal(state.hiddenCount,55-expected.length);
  assert.deepEqual(state.rows.map(r=>r.name),expected.map(id=>AREAS[id].name));assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);assert.equal(m.writes.length,0);
 }
});

test('world renders pure current and legacy saves, preserves existing content and does not repair corrupt preferences on read',()=>{
 const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/map-pin-world-baseline.json',import.meta.url),'utf8'));
 assert.equal(hash(AREAS),baseline.catalogSHA256);assert.equal(hash(worldView(null)),baseline.guestHTMLSHA256);
 for(const name of MAP_PIN_CASES){
  const m=memory(),c=mapPinFixture(name),before=structuredClone(c),gold=baseline.cases.find(x=>x.case===name);m.data.set(key(c),'{broken');freeze(c);
  const html=worldView(c,{mapPinStore:m.store});assert.equal(hash(stripMap(html)),gold.worldHTMLSHA256,name);assert.equal(hash(asR22(c)),gold.stateSHA256,name);
  const pinTags=tags(html).filter(t=>t.includes('data-map-pin="'));assert.equal(pinTags.length,gold.visibleAreaIds.length);
  for(const id of gold.visibleAreaIds){assert.match(tag(html,'siteMapPin:'+id),/aria-pressed="false"/);assert(tag(html,'siteMapPin:'+id).includes('aria-label="Ghim '+AREAS[id].name+'"'));}
  assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);assert.equal(m.data.get(key(c)),'{broken');assert.equal(m.writes.length,0);assert(!/undefined|NaN/.test(html));
 }
 assert.equal(mapPinsPanel(null),'');assert.equal(mapPinButton('unknown',[]),'');
});

test('explicit canonical add and remove persist and reread without touching character, RNG or quest receipts',()=>{
 const m=memory(),c=mapPinFixture(),before=structuredClone(c);freeze(c);
 assert.deepEqual(m.store.toggle(c,road),{pinned:true,ids:[road]});assert.deepEqual(m.store.toggle(c,'village'),{pinned:true,ids:[road,'village']});
 assert.deepEqual(createMapPinStore(m.io).ids(c),[road,'village']);assert.deepEqual(m.store.toggle(c,road),{pinned:false,ids:['village']});
 assert.deepEqual(JSON.parse(m.data.get(key(c))),{version:1,ids:['village']});assert.equal(m.writes.length,3);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
 const html=worldView(c,{mapPinStore:m.store});assert.match(tag(html,'siteMapPin:village'),/aria-pressed="true"/);assert.match(tag(html,'siteMapPin:'+road),/aria-pressed="false"/);assert.equal((html.match(/data-pinned-area="village"/g)||[]).length,1);
});

test('R19 map markers persist through an upgrade until the character saves a new pin preference',()=>{
 const m=memory(),c=mapPinFixture(),legacyKey='map-markers-v1:'+c.id;
 m.data.set(legacyKey,encode(['village',road]));
 assert.deepEqual(m.store.ids(c),['village',road]);
 assert.equal(m.writes.length,0);
 m.store.toggle(c,road);
 m.store.toggle(c,'village');
 assert.deepEqual(m.store.ids(c),[]);
 assert.equal(m.data.get(legacyKey),encode(['village',road]));
 assert.equal(m.data.get(key(c)),encode([]));
});

test('all55 existing visible areas can be marked once and do not create new map or game IDs',()=>{
 const m=memory(),c=mapPinFixture('all55LegacyClaims'),before=structuredClone(c),ids=Object.keys(AREAS);freeze(c);
 for(const id of ids)assert(m.store.toggle(c,id).pinned);
 assert.deepEqual(m.store.ids(c),ids);assert.equal(m.store.snapshot(c).count,55);assert.equal(m.writes.length,55);
 const html=worldView(c,{mapPinStore:m.store});assert.equal((html.match(/data-pinned-area=/g)||[]).length,55);assert.equal((html.match(/data-map-pin=/g)||[]).length,55);assert.equal((html.match(/aria-pressed="true"/g)||[]).length,55);
 assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);
});

test('unknown, prototype and currently locked IDs are rejected without any preference or gameplay write',()=>{
 const m=memory(),c=mapPinFixture('fresh'),before=structuredClone(c);
 for(const id of ['unknown','__proto__','constructor','../village',road,'forest',null,{},42])assert.throws(()=>m.store.toggle(c,id));
 assert.throws(()=>m.store.toggle(null,'village'),/chọn nhân vật/);assert.equal(m.writes.length,0);assert.equal(m.data.size,0);assert.deepEqual(c,before);
});

test('restore-closed pins stay private and unchanged on read; explicit removal or clear-hidden does not unlock anything',()=>{
 const m=memory(),opened=mapPinFixture(),closed=mapPinFixture('fresh');closed.id=opened.id;const before=structuredClone(closed);
 m.store.toggle(opened,'village');m.store.toggle(opened,road);m.store.toggle(opened,ruins);const raw=m.data.get(key(closed)),count=m.writes.length;
 const state=m.store.snapshot(closed),html=worldView(closed,{mapPinStore:m.store});assert.deepEqual(state.ids,['village']);assert.equal(state.hiddenCount,2);assert.equal(state.count,3);
 assert(!html.includes(road)&&!html.includes(ruins)&&!html.includes('Bến Trúc'));assert(tag(html,'siteMapPinsClearHidden'));assert.equal(m.data.get(key(closed)),raw);assert.equal(m.writes.length,count);
 assert.equal(m.store.toggle(closed,road).pinned,false);assert.deepEqual(JSON.parse(m.data.get(key(closed))).ids,['village',ruins]);assert.throws(()=>m.store.toggle(closed,road),/đang mở/);
 assert.deepEqual(m.store.clearHidden(closed),{removed:1,ids:['village']});const after=m.writes.length;assert.deepEqual(m.store.clearHidden(closed),{removed:0,ids:['village']});assert.equal(m.writes.length,after);
 assert.deepEqual(closed,before);assert.deepEqual(readSave(closed),before);assert(!areaOpen(closed,AREAS[road]));
});

test('an explicit new visible pin preserves other still-hidden canonical pins until an explicit removal',()=>{
 const m=memory(),c=mapPinFixture(),before=structuredClone(c);m.data.set(key(c),encode(['forest','village']));
 assert.deepEqual(m.store.toggle(c,road),{pinned:true,ids:['village',road]});assert.deepEqual(JSON.parse(m.data.get(key(c))).ids,['forest','village',road]);
 assert.equal(m.store.snapshot(c).hiddenCount,1);assert.deepEqual(c,before);
});

test('pure100/101 policy refuses overflow without eviction; synthetic fixture is separate from the55-area game catalog',()=>{
 // These are capacity-policy tokens only, never passed to the real store,
 // AREAS, gameplay, a persisted save or a renderer.
 const synthetic=Array.from({length:101},(_,i)=>'policy-fixture-'+i),hundred=synthetic.slice(0,100),before=[...hundred];
 assert.deepEqual(toggleMapPinIds(hundred.slice(0,99),synthetic[99],synthetic),{pinned:true,ids:hundred});
 assert.throws(()=>toggleMapPinIds(hundred,synthetic[100],synthetic),/đủ 100/);assert.deepEqual(hundred,before);
 assert.deepEqual(toggleMapPinIds(hundred,synthetic[40],[]),{pinned:false,ids:hundred.filter(id=>id!==synthetic[40])});
 assert.throws(()=>toggleMapPinIds(synthetic,'village',['village']),/không hợp lệ/);assert.throws(()=>toggleMapPinIds(['village','village'],'forest',['forest']),/không hợp lệ/);
 assert.match(mapPinButton('village',[],{count:100}),/disabled/);assert.doesNotMatch(mapPinButton('village',['village'],{count:100}),/disabled/);
 assert.equal(Object.keys(AREAS).length,55);
});

test('future preference policy is read-only and never replaced by an older client',()=>{
 const m=memory(),c=mapPinFixture(),raw=JSON.stringify({version:2,ids:['village'],future:{keep:9}}),before=structuredClone(c);m.data.set(key(c),raw);
 const state=m.store.snapshot(c);assert.equal(state.readOnly,true);assert.deepEqual(state.rows,[]);const html=worldView(c,{mapPinStore:m.store});assert.match(tag(html,'siteMapPin:village'),/disabled/);assert(html.includes('phiên bản mới hơn'));
 assert.throws(()=>m.store.toggle(c,'village'),/phiên bản mới hơn/);assert.throws(()=>m.store.clearHidden(c),/phiên bản mới hơn/);assert.equal(m.data.get(key(c)),raw);assert.equal(m.writes.length,0);assert.deepEqual(c,before);
});

test('oversized current or future preferences stay opaque and cannot be overwritten by an explicit pin',()=>{
 for(const raw of [JSON.stringify({version:2,ids:['village'],future:'x'.repeat(8192)}),JSON.stringify({version:1,ids:['village'],extra:'x'.repeat(8192)})]){
  const m=memory(),c=mapPinFixture(),before=structuredClone(c);assert(raw.length>8192);m.data.set(key(c),raw);
  const html=worldView(c,{mapPinStore:m.store});assert.equal(m.store.snapshot(c).readOnly,true);assert.match(tag(html,'siteMapPin:village'),/disabled/);assert(html.includes('Không thể đọc dữ liệu ghim hiện tại'));
  assert.throws(()=>m.store.toggle(c,'village'),/Không thể đọc dữ liệu ghim hiện tại/);assert.throws(()=>m.store.clearHidden(c),/Không thể đọc dữ liệu ghim hiện tại/);
  assert.equal(m.data.get(key(c)),raw);assert.equal(m.writes.length,0);assert.deepEqual(c,before);
 }
});

test('quota, silently blocked writes and wrong read-back cannot claim successful persistence',()=>{
 const c=mapPinFixture(),before=structuredClone(c);
 for(const io of [{read:()=>'',write(){}},{read:()=>'',write(){throw Error('QuotaExceededError');}},{read:()=>encode(['village']),write(){}}]){
  const store=createMapPinStore(io);assert.throws(()=>store.toggle(c,road),/Chưa lưu|Quota/);assert.deepEqual(c,before);
 }
});

test('real preference owner isolates selected character, other accounts, quest pins and general UI settings',()=>{
 const previous=globalThis.localStorage,data=new Map(),scope='4'.repeat(64),foreign='5'.repeat(64);globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
 try{
  assert(bindAccount({site:'tu-tien-phi-thang',scope,legacy:false}));const c=mapPinFixture(),other=mapPinFixture();other.id='qa-map-pins-other';readSave(other);
  const foreignKey='ttpt.tu-tien-phi-thang-'+foreign+'.'+key(c),questKey=accountPref('quest-pins-v1:'+c.id),uiKey=accountPref('uir3');data.set(foreignKey,encode([ruins]));data.set(questKey,'historical quest preference');data.set(uiKey,'historical settings');
  assert.deepEqual(mapPinStore.ids(c),[]);mapPinStore.toggle(c,road);assert.deepEqual(mapPinStore.ids(c),[road]);assert.deepEqual(mapPinStore.ids(other),[]);mapPinStore.toggle(other,'village');assert.deepEqual(mapPinStore.ids(other),['village']);assert.deepEqual(mapPinStore.ids(c),[road]);
  assert.equal(data.get(accountPref(key(c))),encode([road]));assert.equal(data.get(foreignKey),encode([ruins]));assert.equal(data.get(questKey),'historical quest preference');assert.equal(data.get(uiKey),'historical settings');assert.equal(accountPref(key(c)).includes(scope),true);
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});

test('existing controller delegates local map commands for the current slot without calling save mutation or reopening dialogs',async()=>{
 const m=memory(),a=mapPinFixture(),b=mapPinFixture('battle'),beforeA=structuredClone(a),beforeB=structuredClone(b);let current=a,refresh=0;const notices=[];
 const ui=siteMasterControls({get:()=>current,mapPinStore:m.store,mutate(){throw Error('Unexpected save write');},show(){throw Error('Unexpected dialog');},refresh(){refresh++;},notify:x=>notices.push(x),isDialogOpen:()=>true});
 assert(await ui.handle('siteMapPin',road));assert.equal(refresh,1);assert.deepEqual(m.store.ids(a),[road]);current=b;assert(await ui.handle('siteMapPin','village'));assert.deepEqual(m.store.ids(b),['village']);
 m.data.set(key(b),encode(['village',road]));assert(await ui.handle('siteMapPinsClearHidden'));assert.deepEqual(m.store.ids(b),['village']);assert.equal(refresh,3);assert.equal(notices.length,3);
 const stored=[...m.data],writes=m.writes.length;await assert.rejects(ui.handle('siteMapPin','forest'));assert.equal(refresh,3);assert.equal(m.writes.length,writes);assert.deepEqual([...m.data],stored);assert.equal(await ui.handle('unknown',''),false);
 assert.deepEqual(a,beforeA);assert.deepEqual(b,beforeB);assert.deepEqual(readSave(b),beforeB);
});

test('pins do not change the existing travel owner, busy guards, story output or canonical visit receipts',()=>{
 const m=memory(),c=mapPinFixture(),manual=structuredClone(c);m.store.toggle(c,road);m.store.toggle(c,'village');
 assert.equal(storyPanel(c),storyPanel(manual));assert.equal(campaignPanel(c),campaignPanel(manual));
 visit(c,road,MAP_PIN_TIME);visit(manual,road,MAP_PIN_TIME);assert.deepEqual(c,manual);assert.deepEqual(readSave(c),readSave(manual));
 for(const name of ['battle','farm']){const busy=mapPinFixture(name),before=structuredClone(busy);m.store.toggle(busy,'village');const html=worldView(busy,{mapPinStore:m.store});
  for(const button of tags(html).filter(t=>t.includes('data-act="visit:')))assert.match(button,/disabled/);assert.doesNotMatch(tag(html,'siteMapPin:village'),/disabled/);
  assert.throws(()=>visit(busy,'village',MAP_PIN_TIME));assert.deepEqual(busy,before);assert.deepEqual(readSave(busy),before);
 }
});
