import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {AREA_ILLUSTRATIONS} from '../dist/ui/area-art-map.js';
import {artForMaster,masterRegionBanner} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {AREAS} from '../dist/game/world.js';
import {CAMPAIGN_QUESTS,CAMPAIGN_BY_ID,WORLD_TRIALS,NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {createCharacter} from '../dist/game/engine.js';
import {areaOpen,visit} from '../dist/game/combat.js';
import {reconcileStory,claimStoryQuest} from '../dist/game/site-master/story.js';
import {worldView} from '../dist/ui/adventure-views.js';

const root=new URL('../',import.meta.url),id='master.area.village.road',mieu='master.area.village.ruins';
const manifest=JSON.parse(fs.readFileSync(new URL('docs/master-v32/SITE_BEN_TRUC_MANIFEST.json',root),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const mechanics=q=>Object.fromEntries(Object.entries(q).filter(([key])=>!['nameVi','desc'].includes(key)));
const T=Date.UTC(2026,11,11,3);

test('Ben Truc and Mieu Co bindings are immutable, and every area illustration has a real catalog target',()=>{
 assert(Object.isFrozen(AREA_ILLUSTRATIONS));
 assert.equal(AREA_ILLUSTRATIONS[id].path,'./assets/areas/ben-truc-v1.webp');
 assert.equal(AREA_ILLUSTRATIONS[mieu].path,'./assets/areas/mieu-co-v1.webp');
 assert.notEqual(AREA_ILLUSTRATIONS[id].path,AREA_ILLUSTRATIONS[mieu].path);
 for(const [key,art] of Object.entries(AREA_ILLUSTRATIONS)){
  assert(Object.hasOwn(AREAS,key),key);assert(Object.isFrozen(art));assert.equal(art.assetId,'area:'+key);
  assert.equal(art.type,'image');assert.equal(art.sharing,'exact_area');assert.equal(art.shared,false);
  assert.equal(art.width,1440);assert.equal(art.height,480);assert.match(art.path,/^\.\/assets\/areas\/[a-z0-9-]+\.webp$/);
  assert(fs.statSync(new URL('dist/'+art.path.slice(2),root)).isFile());
 }
 assert.equal(Object.keys(AREAS).length,55);assert.deepEqual(AREAS[id],manifest.target);
 assert.equal(AREAS[id].requiresQuest,'v31.quest.00.01');assert.equal(AREAS[id].parentId,'village');
});

test('three real quests, three trials and existing local NPCs keep their gameplay contracts',()=>{
 assert.deepEqual(manifest.quest_refs.map(q=>q.id),['master.quest.00.main.06','master.quest.00.side.02','master.quest.00.side.26']);
 for(const q of manifest.quest_refs){assert.deepEqual(mechanics(CAMPAIGN_BY_ID[q.id]),mechanics(q));assert.equal(q.event,'areaEntered');assert.equal(q.targetId,id);assert.equal(q.repeatPolicy,'once');}
 assert.deepEqual(WORLD_TRIALS.filter(t=>t.areaId===id),manifest.trial_refs);assert.equal(manifest.trial_refs.length,3);
 for(const key of manifest.local_npc_ids)assert.equal(NPC_BY_ID[key].areaId,id);
 assert.equal(NPC_BY_ID['master.npc.village.guide'].nameVi,'Lâm An');assert.equal(NPC_BY_ID['master.npc.village.scout'].nameVi,'Lâm Dực');
 assert.equal(NPC_BY_ID['master.npc.village.courier'].nameVi,'Lâm Thanh');
 assert.equal(CAMPAIGN_QUESTS.length,506);assert.equal(digest(JSON.stringify(CAMPAIGN_QUESTS.map(mechanics))),'35523624026673cf86e7b0cbbcbb2e977091e0c42a71c3845f20078004767170');
});

test('the exact preference retains the parent descriptor and all54 other banner outputs, including Mieu Co',()=>{
 const {preferredImage,...parent}=artForMaster('area',id);assert.deepEqual(parent,manifest.preserved.parent_descriptor);
 assert.deepEqual(preferredImage,AREA_ILLUSTRATIONS[id]);assert.equal(parent.assetId,'region-village-legacy');assert.equal(parent.path,'./assets/thanh-van-thon.webp');
 const other=Object.values(AREAS).filter(a=>a.id!==id).map(a=>({id:a.id,art:artForMaster('area',a.id),html:masterRegionBanner(a.id,a.name,a.desc)}));
 assert.equal(other.length,54);assert.equal(digest(JSON.stringify(other)),'d870a4a2bacc9861c6ae264aa8efeac660252eea732f554d5530cd5ce7d6a772');
 assert.deepEqual(other.find(a=>a.id===mieu),manifest.preserved.mieu_co_output);
 const row=manifest.preserved.historical_mieu_manifest;assert.equal(digest(fs.readFileSync(new URL(row.path,root))),row.sha256,'the historical R6 manifest is not rewritten');
});

test('real unlock and visit show the exact Ben Truc banner with compass fallback and pure rendering',()=>{
 const c=createCharacter({name:'Bến Trúc art QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'ben-truc-art'},T);
 assert.equal(areaOpen(c,AREAS[id]),false);assert.throws(()=>visit(c,id,T),/Chưa thể đổi khu vực/);
 reconcileStory(c,T);claimStoryQuest(c,'v31.quest.00.01',T);visit(c,id,T);const before=structuredClone(c),html=worldView(c);
 assert(html.includes('data-area-art="'+id+'"'));assert(html.includes('src="'+AREA_ILLUSTRATIONS[id].path+'"'));assert(html.includes('visit:'+id));
 assert(html.includes('<h2>Bến Trúc</h2>'));assert(html.includes(AREAS[id].desc));assert.equal(worldView(c),html);assert.deepEqual(c,before);
 const banner=masterRegionBanner(id,'<Bến Trúc>','A & B');assert(banner.includes(ico('compass',72)));assert.match(banner,/opacity:0;object-position:center/);
 assert.match(banner,/class="art-banner-img master-region-image"/);assert.match(banner,/loading="lazy" decoding="async"/);
 assert.match(banner,/&lt;Bến Trúc&gt;/);assert.match(banner,/A &amp; B/);assert.equal((banner.match(/<img /g)||[]).length,1);
 for(const bad of [id+'@1','area:'+id,'../ben-truc-v1.webp','__proto__','constructor']){assert.equal(artForMaster('area',bad),null);assert.equal(masterRegionBanner(bad,'x','y'),'');}
 assert.equal(artForMaster('item',id),null);assert.equal(artForMaster('npc',id),null);
});

test('the original source, optimized WebP and review retain their hashes while all47 prior WebP images stay intact',()=>{
 for(const row of [manifest.asset,manifest.source,manifest.prompt,manifest.visual_review.contact_sheet,...manifest.preserved.webp_files]){
  const bytes=fs.readFileSync(new URL(row.path,root));assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
 assert.equal(manifest.preserved.webp_files.length,47);assert.equal(manifest.new_master_images,1);assert.equal(manifest.new_runtime_images,1);
 assert.equal(manifest.coverage.all_area_illustrations_dedicated,false);
 const bytes=fs.readFileSync(new URL(manifest.asset.path,root));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(bytes.toString('ascii',12,16),'VP8 ');assert.equal(bytes.subarray(23,26).toString('hex'),'9d012a');
 assert.deepEqual([bytes.readUInt16LE(26)&0x3fff,bytes.readUInt16LE(28)&0x3fff],[1440,480]);assert(bytes.length<200000);
 assert.notEqual(manifest.asset.sha256,manifest.preserved.webp_files.find(x=>x.path==='dist/assets/areas/mieu-co-v1.webp').sha256);
});
