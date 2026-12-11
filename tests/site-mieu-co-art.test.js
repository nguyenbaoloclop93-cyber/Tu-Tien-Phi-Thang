import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {AREA_ILLUSTRATIONS} from '../dist/ui/area-art-map.js';
import {artForMaster,masterRegionBanner,settleMasterArt,reconcileMasterArt,installMasterArtFallback} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {AREAS} from '../dist/game/world.js';
import {CAMPAIGN_BY_ID,CAMPAIGN_QUESTS,WORLD_TRIALS,NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {createCharacter} from '../dist/game/engine.js';
import {areaOpen,visit} from '../dist/game/combat.js';
import {reconcileStory,claimStoryQuest} from '../dist/game/site-master/story.js';
import {worldView} from '../dist/ui/adventure-views.js';

const root=new URL('../',import.meta.url),id='master.area.village.ruins';
const manifest=JSON.parse(fs.readFileSync(new URL('docs/master-v32/SITE_MIEU_CO_MANIFEST.json',root),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const mechanics=q=>Object.fromEntries(Object.entries(q).filter(([key])=>!['nameVi','desc'].includes(key)));
const T=Date.UTC(2026,11,11,3);
const make=()=>createCharacter({name:'Miếu Cổ art QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'mieu-co-art'},T);

test('one immutable area illustration binds to the real district, quests and trials',()=>{
 assert(Object.isFrozen(AREA_ILLUSTRATIONS));assert(Object.isFrozen(AREA_ILLUSTRATIONS[id]));
 assert(Object.hasOwn(AREA_ILLUSTRATIONS,id));assert.equal(Object.keys(AREAS).length,55);
 assert.deepEqual(AREAS[id],manifest.target);assert.equal(AREAS[id].requiresQuest,'v31.quest.00.01');
 assert.equal(AREAS[id].parentId,'village');assert.equal(AREAS[id].name,'Miếu Cổ');
 assert.equal(AREAS.village.desc,manifest.parent_lore);
 assert.deepEqual(NPC_BY_ID['master.npc.village.storyteller'].dialogue,manifest.storyteller_dialogue);
 assert.deepEqual(manifest.quest_refs.map(x=>x.id),['master.quest.00.main.13','master.quest.00.side.20']);
 for(const q of manifest.quest_refs){assert.deepEqual(mechanics(CAMPAIGN_BY_ID[q.id]),mechanics(q));assert.equal(q.targetId,id);assert.equal(q.event,'areaEntered');assert.equal(q.repeatPolicy,'once');}
 assert.deepEqual(WORLD_TRIALS.filter(t=>t.areaId===id),manifest.trial_refs);assert.equal(manifest.trial_refs.length,3);
});

test('Mieu Co retains provenance and the53 banners outside both approved district illustrations stay unchanged',()=>{
 const art=artForMaster('area',id),{preferredImage,...parent}=art;
 assert.deepEqual(parent,manifest.preserved.parent_descriptor);
 assert.deepEqual(preferredImage,AREA_ILLUSTRATIONS[id]);assert.equal(preferredImage.sharing,'exact_area');assert.equal(preferredImage.shared,false);
 assert.equal(art.path,'./assets/thanh-van-thon.webp');assert.equal(art.assetId,'region-village-legacy');
 // R7 adds only Ben Truc. Its own test pins all54 other outputs, including
 // Mieu Co. Keep the historical R6 manifest and the remaining53-output golden.
 const other=Object.values(AREAS).filter(a=>a.id!==id&&a.id!=='master.area.village.road').map(a=>({id:a.id,art:artForMaster('area',a.id),html:masterRegionBanner(a.id,a.name,a.desc)}));
 assert.equal(other.length,53);assert.equal(digest(JSON.stringify(other)),'33a7082d83d2ff7b1d92a4c00c66729a9924ba11bd6231a4bc2392f9e3c11b6f');
 assert.equal(manifest.preserved.other_area_baseline.sha256,'ae611a041e365e2029f91d0de046952837959a30adae627e5adbf6225f2484d1');
});

test('dedicated banner retains readable content and a glyph through loading or failure',()=>{
 const html=masterRegionBanner(id,'Miếu <Cổ>','A & B');
 assert(html.includes('data-area-art="'+id+'"'));assert(html.includes('data-asset-id="area:'+id+'"'));
 assert(html.includes('src="./assets/areas/mieu-co-v1.webp"'));assert(html.includes(ico('scroll',72)));
 assert.match(html,/style="opacity:0;object-position:center"/);assert.match(html,/width="1440" height="480" loading="lazy" decoding="async"/);
 assert.match(html,/<h2>Miếu &lt;Cổ&gt;<\/h2>/);assert.match(html,/<p>A &amp; B<\/p>/);
 assert.equal((html.match(/<img /g)||[]).length,1,'failure does not fetch the shared parent image');
 assert.doesNotMatch(html,/\shidden(?:[\s=>])|display:none|onerror=/);
 for(const wrong of ['master.area.village.ruins@1','area:'+id,'../mieu-co-v1.webp','__proto__','x" onerror="bad']){
  assert.equal(artForMaster('area',wrong),null);assert.equal(masterRegionBanner(wrong,'x','y'),'');
 }
 assert.equal(artForMaster('item',id),null);assert.equal(artForMaster('npc',id),null);
});

test('a real unlock and visit renders the exact district without changing player state in the view',()=>{
 const c=make();assert.equal(areaOpen(c,AREAS[id]),false);assert.throws(()=>visit(c,id,T),/Chưa thể đổi khu vực/);
 reconcileStory(c,T);const claim=claimStoryQuest(c,'v31.quest.00.01',T);assert.equal(claim.claimed,true);assert.equal(claim.rewardStones,10);
 assert.equal(areaOpen(c,AREAS[id]),true);visit(c,id,T);assert.equal(c.journey.area,id);
 const before=structuredClone(c),html=worldView(c);assert(html.includes('data-area-art="'+id+'"'));
 assert(html.includes(AREA_ILLUSTRATIONS[id].path));assert(html.includes('visit:'+id));assert(html.includes('<h2>Miếu Cổ</h2>'));
 assert.equal(worldView(c),html);assert.deepEqual(c,before);
 assert.equal(claimStoryQuest(c,'v31.quest.00.01',T).claimed,false,'art does not change the once-only unlock claim');
});

function regionImage(){
 const frame={matches:s=>s==='.master-region-art',dataset:{}},img={matches:s=>s==='img.master-region-image',parentElement:frame,complete:false,naturalWidth:0,style:{opacity:'0'}};
 return {frame,img};
}
test('region image lifecycle handles error, natural decode, cached redraw and one listener pair',()=>{
 const {frame,img}=regionImage();settleMasterArt(img,true);assert.equal(img.style.opacity,'0');assert.equal(frame.dataset.imageReady,undefined);
 img.complete=true;settleMasterArt(img,true);assert.equal(img.style.opacity,'0','complete with zero naturalWidth is a failed decode');
 img.naturalWidth=1440;settleMasterArt(img,true);assert.equal(img.style.opacity,'1');assert.equal(frame.dataset.imageReady,'true');
 settleMasterArt(img,false);assert.equal(img.style.opacity,'0');assert.equal(frame.dataset.imageReady,undefined);
 const listeners=[],selectors=[],root={querySelectorAll:s=>(selectors.push(s),[img]),addEventListener:(...args)=>listeners.push(args)};
 installMasterArtFallback(root);installMasterArtFallback(root);
 assert.equal(img.style.opacity,'1');assert(selectors.every(s=>s.includes('img.master-region-image')));
 assert.deepEqual(listeners.map(x=>[x[0],x[2]]),[['load',true],['error',true]]);
 listeners[1][1]({target:img});assert.equal(img.style.opacity,'0');listeners[0][1]({target:img});assert.equal(img.style.opacity,'1');
 img.complete=false;img.naturalWidth=0;reconcileMasterArt(root);assert.equal(img.style.opacity,'0');
 listeners[0][1]({target:{}});img.parentElement={matches:()=>false,dataset:{}};img.naturalWidth=1440;img.complete=true;
 settleMasterArt(img,true);assert.equal(img.style.opacity,'0','an unrelated frame is not changed');
});

test('original image, runtime dimensions, source prompt and visual review retain recorded bytes',()=>{
 for(const row of [manifest.asset,manifest.source,manifest.prompt,manifest.visual_review.contact_sheet]){
  const bytes=fs.readFileSync(new URL(row.path,root));assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
 const b=fs.readFileSync(new URL(manifest.asset.path,root));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.equal(b.toString('ascii',12,16),'VP8 ');assert.equal(b.subarray(23,26).toString('hex'),'9d012a');
 assert.deepEqual([b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff],[1440,480]);assert(b.length<200000);
 assert.equal(manifest.new_master_images,1);assert.equal(manifest.new_runtime_images,1);assert.equal(manifest.coverage.all_area_illustrations_dedicated,false);
});

test('all46 prior images keep their bytes and all506 campaign quest mechanics remain unchanged',()=>{
 assert.equal(manifest.preserved.webp_files.length,46);
 for(const row of [...manifest.preserved.files,...manifest.preserved.webp_files]){
  const bytes=fs.readFileSync(new URL(row.path,root));assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
 assert.equal(CAMPAIGN_QUESTS.length,506);
 assert.equal(manifest.preserved.campaign_mechanics.sha256,'35523624026673cf86e7b0cbbcbb2e977091e0c42a71c3845f20078004767170');
 assert.equal(digest(JSON.stringify(CAMPAIGN_QUESTS.map(mechanics))),manifest.preserved.campaign_mechanics.sha256);
 const itemManifest=JSON.parse(fs.readFileSync(new URL(manifest.preserved.svg_manifest,root),'utf8'));
 assert.equal(itemManifest.assets.length,377);
 for(const row of itemManifest.assets)assert.equal(digest(fs.readFileSync(new URL(row.path,root))),row.sha256,row.path);
});
