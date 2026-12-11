import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {GEAR,GOODS,EQUIP_SLOTS} from '../dist/game/items.js';
import {createCharacter} from '../dist/game/engine.js';
import {makeGear} from '../dist/game/equipment.js';
import {ITEM_ASSETS} from '../dist/ui/item-asset-map.js';
import {artForMaster,masterArtThumb,MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS,settleMasterArt,reconcileMasterArt,installMasterArtFallback} from '../dist/ui/master-art.js';
import {renderArt,renderItemArt,renderItemGlyph,renderCodexArt,bagItemId} from '../dist/ui/art.js';
import {itemDialog,shopView} from '../dist/ui/adventure-views.js';
import {tradeScreen,tradeView} from '../dist/ui/trade-views.js';
import {deposits} from '../dist/game/trades/land.js';
import {offerList} from '../dist/game/trades/market.js';
import {bagView} from '../dist/ui/bag-view.js';
import {forgeView} from '../dist/ui/forge-views.js';
import {codexItemDialog} from '../dist/ui/codex-views.js';

const root=new URL('../',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('docs/master-v32/SITE_ITEM_ASSETS_MANIFEST.json',root),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const T=1796876400233;
const make=()=>createCharacter({name:'Site asset QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'site-item-asset-qa'},T);
const hasArt=(html,id)=>{assert(html.includes('data-item-art="'+id+'"'),id);assert(html.includes('src="./assets/items/'+id+'.svg"'),id);};

test('377 original SVG bytes and foreign keys are verified against the existing Site catalogs',()=>{
 assert.equal(manifest.created_new_art,0);assert.equal(manifest.reused_runtime_svg,377);
 assert.equal(Object.keys(ITEM_ASSETS).length,377);assert.equal(manifest.assets.length,377);assert(Object.isFrozen(ITEM_ASSETS));
 const hashes=new Set(),ids=[];let bytes=0,gear=0,goods=0;
 for(const row of manifest.assets){
  const id=row.id.slice(5),buffer=fs.readFileSync(new URL(row.path,root)),svg=buffer.toString('utf8');
  assert.equal(row.id,'item:'+id);assert(Object.hasOwn(GEAR,id)||Object.hasOwn(GOODS,id),id);
  assert.equal(row.path,'dist/assets/items/'+id+'.svg');assert.equal(ITEM_ASSETS[id],'./assets/items/'+id+'.svg');
  assert.equal(digest(buffer),row.sha256,id);assert.equal(buffer.length,row.bytes,id);assert(buffer.length<=4096,id);
  assert.match(svg,/<svg\b/);assert.doesNotMatch(svg,/<(?:script|foreignObject)\b|\bon\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i);
  assert(!hashes.has(row.sha256),id);hashes.add(row.sha256);bytes+=buffer.length;ids.push(id);
  if(Object.hasOwn(GEAR,id))gear++;else goods++;
 }
 assert.equal(gear,112);assert.equal(goods,265);assert.equal(bytes,550476);assert.equal(bytes,manifest.runtime_bytes);
 assert.deepEqual(ids.sort(),Object.keys(ITEM_ASSETS).sort());
 assert.equal(fs.readdirSync(new URL('dist/assets/items/',root)).filter(x=>x.endsWith('.svg')).length,377);
});

test('all existing Site item IDs,38 slots,44 WebP images and shared mappings remain intact',()=>{
 assert.equal(Object.keys(GEAR).length,992);assert.equal(Object.keys(GOODS).length,265);assert.equal(Object.keys(EQUIP_SLOTS).length,38);
 assert.equal(digest(JSON.stringify(Object.keys(GEAR).sort())),manifest.preservedCatalog.gearIdsSha256);
 assert.equal(digest(JSON.stringify(Object.keys(GOODS).sort())),manifest.preservedCatalog.goodsIdsSha256);
 assert.equal(manifest.preservedFiles.filter(x=>x.path.endsWith('.webp')).length,44);
 for(const row of manifest.preservedFiles){const buffer=fs.readFileSync(new URL(row.path,root));assert.equal(buffer.length,row.bytes,row.path);assert.equal(digest(buffer),row.sha256,row.path);}
});

test('one resolver prefers exact item illustrations and retains existing shared fallback descriptors',()=>{
 for(const id of Object.keys(ITEM_ASSETS)){
  const art=artForMaster('item',id),legacy=MASTER_ASSET_DESCRIPTORS[MASTER_ASSET_BINDINGS.item[id]];
  assert.equal(art.assetId,legacy.assetId,id);assert.equal(art.path,legacy.path,id);
  assert.equal(art.preferredImage.path,ITEM_ASSETS[id],id);assert.equal(art.preferredImage.assetId,'item:'+id);
  assert.equal(art.preferredImage.shared,false);assert.equal(art.logicalId,'item:'+id);
  assert.deepEqual(artForMaster('gear',id),art);hasArt(masterArtThumb('item',id,48),id);
 }
 const extended=Object.keys(GEAR).filter(id=>!Object.hasOwn(ITEM_ASSETS,id));assert.equal(extended.length,880);
 for(const id of extended){
  assert.equal(artForMaster('item',id).preferredImage,undefined,id);
  assert.equal(renderItemArt(id,GEAR[id].icon,GEAR[id].rarity,44),renderArt(GEAR[id].icon,GEAR[id].rarity,44));
 }
});

test('unknown IDs, gear instance UIDs, grade keys and non-item codex entries cannot select item paths',()=>{
 for(const id of [null,undefined,'missing','constructor','__proto__','../kiemTruc','kiemTruc@4','x" onerror="bad']){
  assert.equal(artForMaster('item',id),null);assert.doesNotMatch(renderItemArt(id),/<img/);assert.doesNotMatch(renderItemGlyph(id),/<img/);
 }
 const c={journey:{gear:[{uid:'instance-123',base:'kiemTruc'}]}};
 assert.equal(bagItemId(c,{id:'instance-123',type:'gear'}),'kiemTruc');
 assert.equal(bagItemId(c,{id:'hpPill',key:'hpPill@4@9',type:'pill'}),'hpPill');
 assert.equal(bagItemId(c,{id:'missing',type:'relic'},new Map()),undefined);
 assert.doesNotMatch(renderCodexArt('enemies',{id:'kiemTruc'},'sword',2,44),/<img/);
 const html=renderItemArt('kiemTruc','sword',3,44,'<script>');assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);
 assert.match(html,/data-rank="3"/);assert.match(html,/art-corner/);assert.match(html,/art-glyph/);
 assert.doesNotMatch(renderItemGlyph('kiemTruc','" onclick="bad',Infinity),/onclick=/);
});

test('all377 real item dialogs resolve base IDs without changing Site character state',()=>{
 const c=make(),gears=Object.keys(ITEM_ASSETS).filter(id=>Object.hasOwn(GEAR,id)).map(id=>makeGear(c,id,0,'Site asset QA',T));
 const before=structuredClone(c);
 for(const id of Object.keys(GOODS))hasArt(itemDialog(c,id),id);
 for(const g of gears){const html=itemDialog(c,g.uid);hasArt(html,g.base);assert(!html.includes('./assets/items/'+g.uid+'.svg'));}
 assert.deepEqual(c,before);
});

test('bag,forge,shop,codex and legacy expansion gear preserve actions and rendering purity',()=>{
 const c=make(),gear=makeGear(c,'kiemTruc',0,'Site asset QA',T);c.inventory.mat01=7;
 const expanded=Object.values(GEAR).find(g=>!Object.hasOwn(ITEM_ASSETS,g.id)&&g.ownerType==='character');assert(expanded);
 const extra=makeGear(c,expanded.id,0,'Site expanded asset QA',T),before=structuredClone(c);
 const bag=bagView(c,{selected:new Set()});hasArt(bag,'kiemTruc');hasArt(bag,'mat01');assert(bag.includes('item:'+extra.uid));
 hasArt(forgeView(c,{forgeGear:gear.uid}),'kiemTruc');hasArt(shopView(c,{storeCat:'gear'}),'kiemTruc');
 hasArt(codexItemDialog(c,'gear','kiemTruc'),'kiemTruc');hasArt(codexItemDialog(c,'goods','mat01'),'mat01');
 const legacy=itemDialog(c,extra.uid);assert(legacy.includes('art-glyph'));assert(!legacy.includes('./assets/items/'+extra.base+'.svg'));
 assert.deepEqual(c,before);
});

function image(){const frame={matches:s=>s==='.master-art-thumb,.master-art-frame',dataset:{}},img={matches:s=>s==='img.master-art-image',parentElement:frame,complete:false,naturalWidth:0};return {frame,img};}
test('loading/error/cached refresh keeps existing art visible until a valid image has loaded',()=>{
 const {frame,img}=image();settleMasterArt(img,true);assert.equal(frame.dataset.imageReady,undefined);
 img.complete=true;img.naturalWidth=64;settleMasterArt(img,true);assert.equal(frame.dataset.imageReady,'true');
 settleMasterArt(img,false);assert.equal(frame.dataset.imageReady,undefined);
 reconcileMasterArt({querySelectorAll:()=>[img]});assert.equal(frame.dataset.imageReady,'true');
 delete frame.dataset.imageReady;reconcileMasterArt({querySelectorAll:()=>[img]});assert.equal(frame.dataset.imageReady,'true');
 img.complete=false;img.naturalWidth=0;reconcileMasterArt({querySelectorAll:()=>[img]});assert.equal(frame.dataset.imageReady,undefined);
});

test('generic art installs one capture listener pair and handles load/failure without state writes',()=>{
 const {frame,img}=image(),listeners=[],root={addEventListener:(...args)=>listeners.push(args),querySelectorAll:()=>[img]};
 installMasterArtFallback(root);installMasterArtFallback(root);
 assert.deepEqual(listeners.map(x=>[x[0],x[2]]),[['load',true],['error',true]]);
 img.complete=true;img.naturalWidth=64;listeners[0][1]({target:img});assert.equal(frame.dataset.imageReady,'true');
 listeners[1][1]({target:img});assert.equal(frame.dataset.imageReady,undefined);listeners[0][1]({target:{}});
});

test('gathering and guild stock pair each listed resource with its own art and command',()=>{
 const c=make(),before=structuredClone(c),ctx={trade:tradeScreen()};
 for(const [market,entries,op] of [[false,deposits(c),'gather'],[true,offerList(c,ctx.trade.guild),'buy']]){
  const rows=tradeView(c,ctx,market).split('<div class="artisan-row">').slice(1);
  assert(entries.length>0);
  assert.equal(rows.length,entries.length);
  for(const [index,entry] of entries.entries()){
   const html=rows[index];
   hasArt(html,entry.id);
   assert(html.includes(entry.name));
   const action=JSON.parse(html.match(/data-trade="([^"]+)"/)[1].replaceAll('&quot;','"'));
   assert.equal(action.op,op);
   assert.equal(action.params.id,entry.id);
  }
 }
 assert.deepEqual(c,before);
});
