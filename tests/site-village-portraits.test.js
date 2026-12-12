import {asR22Trace} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {NPCS,NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {NPC_PORTRAITS} from '../dist/ui/npc-portrait-map.js';
import {artForMaster,masterArtThumb,installMasterArtFallback,reconcileMasterArt} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {readSave,previewImport} from '../dist/game/storage.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';
import {villageNpcTrace} from './helpers/village-npc-dialogue-fixture.js';
import {COMMUNITY_IDS,communityTrace} from './helpers/village-community-npc-fixture.js';
import {portraitDigest,VILLAGE_PORTRAIT_IDS,VILLAGE_PORTRAIT_APPROVED,villagePortraitBaseline,villagePortraitBeforeTraces,assertVillagePortraitCurrent,beforeVillagePortraitHtml,beforeVillagePortraitArtRows,beforeVillagePortraitTrace} from './helpers/r21-village-portrait-contract.js';

const root=new URL('../',import.meta.url),b=villagePortraitBaseline(),read=p=>fs.readFileSync(new URL(p,root));
const manifest=JSON.parse(read('docs/master-v32/R21_VILLAGE_PORTRAIT_MANIFEST.json'));
const generation=JSON.parse(read('art-source/master-r21/village-portraits-generation.json'));
const oldById=new Map(b.allNpcArtAndCards.map(row=>[row.id,row])),traces=new Map();
const trace=id=>{if(!traces.has(id))traces.set(id,villageNpcTrace(id));return traces.get(id);};

test('four original village portraits bind exact existing NPCs and preserve all200NPC/all550quest contracts',()=>{
 assertVillagePortraitCurrent();assert.equal(b.source,'6ce98f096e007f14751ab1fb2f6693817710ad0b');assert.equal(b.targets.length,4);
 assert.deepEqual(b.targets.map(t=>t.npc.nameVi),['Lâm An','Lâm Lan','Lâm Khôi','Lâm Ấn']);
 assert(Object.isFrozen(NPC_PORTRAITS));
 for(const [id,entry] of Object.entries(NPC_PORTRAITS)){assert(Object.hasOwn(NPC_BY_ID,id));assert(Object.isFrozen(entry));assert.equal(entry.assetId,'npc:'+id);assert.match(entry.path,/^\.\/assets\/npc\/[a-z0-9-]+\.webp$/);}
 for(const t of b.targets){assert.deepEqual(NPC_BY_ID[t.id],t.npc);assert.deepEqual(artForMaster('npc',t.id),{...t.art,preferredImage:VILLAGE_PORTRAIT_APPROVED[t.id]});}
 assert.notEqual(NPC_PORTRAITS['master.npc.village.guide'].path,NPC_PORTRAITS['master.npc.village.keeper'].path,'ASCII slugs for An/Ấn cannot collide.');
});

test('all196 other NPC renderers and the three earlier exact portraits remain unchanged',()=>{
 for(const n of NPCS){if(VILLAGE_PORTRAIT_IDS.includes(n.id))continue;const old=oldById.get(n.id);assert.deepEqual(artForMaster('npc',n.id),old.art,n.id);assert.equal(masterArtThumb('npc',n.id,80),old.html80,n.id);}
 assert.equal(NPCS.filter(n=>!VILLAGE_PORTRAIT_IDS.includes(n.id)).length,196);
 for(const [id,entry] of Object.entries(b.previousExactMap))assert.deepEqual(NPC_PORTRAITS[id],entry);
 for(const row of b.immutableOwners.filter(x=>x.path!=='dist/ui/npc-portrait-map.js'))assert.equal(portraitDigest(read(row.path)),row.sha256,row.path);
});

test('all431 existing images and historical fixture bytes remain intact; four originals retain validated container dimensions',()=>{
 assert.equal(b.existingImages.length,431);assert.equal(b.existingImages.filter(x=>x.path.endsWith('.svg')).length,377);
 for(const row of [...b.existingImages,...b.historicalFixtureFiles]){const bytes=read(row.path);assert.equal(bytes.length,row.bytes);assert.equal(portraitDigest(bytes),row.sha256,row.path);}
 assert.equal(manifest.masterImages,4);assert.equal(manifest.runtimeImages,4);assert.equal(manifest.runtimeBytes,70578);assert.equal(new Set(manifest.assets.map(x=>x.sha256)).size,4);assert.equal(new Set(manifest.assets.map(x=>x.sourceSha256)).size,4);
 for(const row of manifest.assets){assert.equal(row.qa,'approved');assert.equal(row.tool,'image_gen.imagegen');assert.equal(row.width,256);assert.equal(row.height,256);assert(row.bytes<40000);assert.equal(row.catalogRefs.length,1);
  const bytes=read(row.path);assert.equal(bytes.length,row.bytes);assert.equal(portraitDigest(bytes),row.sha256);assert.equal(portraitDigest(read(row.source)),row.sourceSha256);assert(!b.existingImages.some(x=>x.sha256===row.sha256));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8 ');assert.equal(bytes.subarray(23,26).toString('hex'),'9d012a');assert.deepEqual([bytes.readUInt16LE(26)&0x3fff,bytes.readUInt16LE(28)&0x3fff],[256,256]);
 }
 for(const row of generation.assets)for(const file of [row.master,row.runtime,row.prompt]){const bytes=read(file.path);assert.equal(bytes.length,file.bytes);assert.equal(portraitDigest(bytes),file.sha256);}
 assert.equal(portraitDigest(read(generation.scaleReview.path)),generation.scaleReview.sha256);
});

test('64/80/128/256 thumbnails preserve existing role glyphs and have safe exact labels/markers',()=>{
 for(const t of b.targets)for(const size of [64,80,128,256]){const html=masterArtThumb('npc',t.id,size);assert(html.includes('data-npc-art="'+t.id+'"'));assert(html.includes('data-asset-id="npc:'+t.id+'"'));assert(html.includes('src="'+NPC_PORTRAITS[t.id].path+'"'));assert(html.includes(ico(t.art.icon,Math.round(size*.55))));assert.equal((html.match(/<img /g)||[]).length,1);assert.match(html,/alt=""/);assert.match(html,/aria-hidden="true"/);assert.match(html,/loading="lazy" decoding="async"/);assert.doesNotMatch(html,/data-item-art=|data-enemy-art=|onerror=/);}
 for(const id of [null,undefined,'__proto__','constructor','npc:'+VILLAGE_PORTRAIT_IDS[0],VILLAGE_PORTRAIT_IDS[0]+'@1','../portrait.webp','x" onerror="x']){assert.equal(artForMaster('npc',id),null);assert.doesNotMatch(masterArtThumb('npc',id),/<img/);}
 for(const id of VILLAGE_PORTRAIT_IDS){assert.equal(artForMaster('item',id),null);assert.equal(artForMaster('enemy',id),null);}
});

test('each image uses the retained load/error/cached lifecycle with its role glyph and no retry chain',()=>{
 for(const id of VILLAGE_PORTRAIT_IDS){let installed=0;const handlers={},frame={dataset:{},matches:s=>s==='.master-art-thumb,.master-art-frame'},img={parentElement:frame,complete:false,naturalWidth:0,matches:s=>s==='img.master-art-image'},events={addEventListener:(event,fn,capture)=>{assert.equal(capture,true);handlers[event]=fn;installed++;},querySelectorAll:()=>[img]};
  installMasterArtFallback(events);installMasterArtFallback(events);assert.equal(installed,2);assert.equal(frame.dataset.imageReady,undefined);
  img.complete=true;img.naturalWidth=256;handlers.load({target:img});assert.equal(frame.dataset.imageReady,'true');img.naturalWidth=0;handlers.error({target:img});assert.equal(frame.dataset.imageReady,undefined);
  img.naturalWidth=256;reconcileMasterArt(events);assert.equal(frame.dataset.imageReady,'true');delete frame.dataset.imageReady;reconcileMasterArt(events);assert.equal(frame.dataset.imageReady,'true');
  assert(masterArtThumb('npc',id,80).includes(ico(artForMaster('npc',id).icon,44)));
 }
});

test('selective art-row/HTML projection validates the whole delta and restores only four image representations',()=>{
 const rows=NPCS.map(n=>({id:n.id,art:artForMaster('npc',n.id),html:masterArtThumb('npc',n.id,80)})),original=structuredClone(rows);
 const expected=b.allNpcArtAndCards.map(n=>({id:n.id,art:n.art,html:n.html80}));assert.deepEqual(beforeVillagePortraitArtRows(rows),expected);assert.deepEqual(rows,original);
 for(const t of b.targets)for(const size of [20,32,44,64,80,128,256,512])assert.equal(beforeVillagePortraitHtml(masterArtThumb('npc',t.id,size),size),t.cards[size]);
 const changed=structuredClone(NPC_PORTRAITS);changed[VILLAGE_PORTRAIT_IDS[0]].width++;assert.throws(()=>assertVillagePortraitCurrent({map:changed}));
 const extra=structuredClone(NPC_PORTRAITS);extra['master.npc.village.scout']=extra[VILLAGE_PORTRAIT_IDS[0]];assert.throws(()=>assertVillagePortraitCurrent({map:extra}));
 const art=VILLAGE_PORTRAIT_IDS.map(id=>artForMaster('npc',id));art[0].icon='wrong';assert.throws(()=>assertVillagePortraitCurrent({arts:art}));
 const allArts=NPCS.map(n=>({id:n.id,art:artForMaster('npc',n.id)}));allArts.find(x=>x.id==='master.npc.village.scout').art.icon='wrong';assert.throws(()=>assertVillagePortraitCurrent({allArts}));
 const npcs=structuredClone(NPCS);npcs[0].dialogue[0]+=' unreviewed';assert.throws(()=>assertVillagePortraitCurrent({npcs}));
 const bad=masterArtThumb('npc',VILLAGE_PORTRAIT_IDS[0],80).replace('width="80"','width="81"');assert.throws(()=>beforeVillagePortraitHtml(bad));
 const wrongPath=masterArtThumb('npc',VILLAGE_PORTRAIT_IDS[0],80).replace(NPC_PORTRAITS[VILLAGE_PORTRAIT_IDS[0]].path,'./assets/npc/unreviewed.webp');assert.throws(()=>beforeVillagePortraitHtml(wrongPath));
 assert.throws(()=>beforeVillagePortraitHtml(masterArtThumb('npc',VILLAGE_PORTRAIT_IDS[0],81),81));
});

test('contract guards reject lossy JSON inputs before any digest or historical projection',()=>{
 const map=structuredClone(NPC_PORTRAITS);Object.setPrototypeOf(map,{unexpected:true});assert.throws(()=>assertVillagePortraitCurrent({map}),/Non-plain prototype/);
 const descriptorMap=structuredClone(NPC_PORTRAITS);Object.setPrototypeOf(descriptorMap[VILLAGE_PORTRAIT_IDS[0]],{unexpected:true});assert.throws(()=>assertVillagePortraitCurrent({map:descriptorMap}),/Non-plain prototype/);
 const npcs=structuredClone(NPCS);npcs[0].unexpected=undefined;assert.throws(()=>assertVillagePortraitCurrent({npcs}),/Non-JSON value/);
 const quests=structuredClone([...STORY_QUESTS,...CAMPAIGN_QUESTS]);quests[0].unexpected=undefined;assert.throws(()=>assertVillagePortraitCurrent({quests}),/Non-JSON value/);
 const hidden=structuredClone(NPC_PORTRAITS);Object.defineProperty(hidden,'unexpected',{value:1});assert.throws(()=>assertVillagePortraitCurrent({map:hidden}),/hidden own property/);
 const symbol=structuredClone(NPC_PORTRAITS);symbol[Symbol('unexpected')]=1;assert.throws(()=>assertVillagePortraitCurrent({map:symbol}),/Symbol own key/);
 const getter=structuredClone(NPC_PORTRAITS);let reads=0;Object.defineProperty(getter,'unexpected',{enumerable:true,get(){reads++;return 1;}});assert.throws(()=>assertVillagePortraitCurrent({map:getter}),/Non-data/);assert.equal(reads,0);
 const rows=NPCS.map(n=>({id:n.id,art:artForMaster('npc',n.id),html:masterArtThumb('npc',n.id,80)}));Object.setPrototypeOf(rows.find(n=>n.id===VILLAGE_PORTRAIT_IDS[0]).art,{unexpected:true});assert.throws(()=>beforeVillagePortraitArtRows(rows),/Non-plain prototype/);
});

for(const id of VILLAGE_PORTRAIT_IDS)test('actual village card/talk/repeat/claim keeps its complete six-envelope baseline for '+id,async()=>{
 const actual=await trace(id),old=villagePortraitBeforeTraces().traces.find(x=>x.npcId===id);assert.deepEqual(asR22Trace(beforeVillagePortraitTrace(actual)),old);
 assert.deepEqual(asR22Trace(actual).states,old.states);assert.deepEqual(actual.dialogs,old.dialogs);assert.deepEqual(actual.notices,old.notices);assert.deepEqual(actual.routes,old.routes);assert.equal(actual.writes,old.writes);
 for(const state of actual.states){assert.deepEqual(readSave(state.row.current),state.row.current);assert.deepEqual(readSave(state.row.backup),state.row.backup);assert.deepEqual(previewImport(JSON.stringify(state.row)).character,state.row.current);}
 const c=structuredClone(actual.states.find(s=>s.label==='after-visit').row.current),before=structuredClone(c),html=campaignPanel(c,{masterRealm:0,questPinStore:{ids:()=>[]}});assert(html.includes(NPC_BY_ID[id].nameVi));assert(html.includes('campaignTalk:'+id));assert(html.includes(NPC_PORTRAITS[id].path));assert.deepEqual(c,before);assert.equal(campaignPanel(c,{masterRealm:0,questPinStore:{ids:()=>[]}}),html);
});

test('image-only projection keeps arbitrary state/HTML tampering visible and can verify hashed community panels',async()=>{
 const raw=await trace(VILLAGE_PORTRAIT_IDS[0]),copy=structuredClone(raw);copy.states[2].row.current.rng++;const projected=beforeVillagePortraitTrace(copy);assert.equal(projected.states[2].row.current.rng,copy.states[2].row.current.rng);assert.notDeepEqual(projected,villagePortraitBeforeTraces().traces[0]);
 const arbitrary=structuredClone(raw);arbitrary.panels[0].html+='unreviewed';assert(beforeVillagePortraitTrace(arbitrary).panels[0].html.endsWith('unreviewed'));
 const hashed=await communityTrace(COMMUNITY_IDS[0]),saved=structuredClone(hashed),before=beforeVillagePortraitTrace(hashed);assert.deepEqual(hashed,saved);assert.deepEqual(before.states,hashed.states);assert.deepEqual(before.dialogs,hashed.dialogs);assert.notDeepEqual(before.panels,hashed.panels);
 const bad=structuredClone(hashed);bad.panels[2].sha256='0'.repeat(64);assert.throws(()=>beforeVillagePortraitTrace(bad),'A fabricated current panel digest cannot be normalized.');
});
