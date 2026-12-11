import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS,artForMaster,masterArtThumb,masterRegionBanner} from '../dist/ui/master-art.js';
import {hasIcon} from '../dist/ui/icons.js';
import {createCharacter} from '../dist/game/engine.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GEAR,GOODS} from '../dist/game/items.js';
import {MASTER_SKILL_BY_ID} from '../dist/game/site-master/skill-catalog.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {ensureCampaign} from '../dist/game/site-master/campaign.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';

const root=new URL('../',import.meta.url);
const readJSON=async name=>JSON.parse(await fs.readFile(new URL(name,root),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');

test('presentation registry covers current active IDs without inventing gameplay entries',()=>{
 const actual={item:{...GEAR,...GOODS},skill:MASTER_SKILL_BY_ID,enemy:ENEMIES,area:AREAS,npc:NPC_BY_ID,
  quest:Object.fromEntries([...STORY_QUESTS,...CAMPAIGN_QUESTS].map(x=>[x.id,x])),trial:Object.fromEntries(WORLD_TRIALS.map(x=>[x.id,x]))};
 for(const [kind,rows] of Object.entries(actual))assert.deepEqual(Object.keys(MASTER_ASSET_BINDINGS[kind]).sort(),Object.keys(rows).sort(),kind);
 assert.ok(Object.values(MASTER_ASSET_BINDINGS).reduce((s,x)=>s+Object.keys(x).length,0)>=3200);
 for(const [kind,rows] of Object.entries(MASTER_ASSET_BINDINGS))for(const id of Object.keys(rows)){
  const art=artForMaster(kind,id);assert.ok(art,kind+':'+id);assert.equal(hasIcon(art.icon),true);assert.equal(art.logicalId,kind+':'+id);
 }
});

test('districts retain declared parent descriptors and may prefer verified exact illustrations',()=>{
 const unique=new Set();
 for(const area of Object.values(AREAS)){
  const art=artForMaster('area',area.id);assert.equal(art.type,'image');unique.add(art.path);
  if(area.parentId){assert.equal(art.path,artForMaster('area',area.parentId).path);assert.equal(art.sharing,'region_parent');}
  assert.ok(masterRegionBanner(area.id,area.name,area.desc).includes((art.preferredImage||art).path));
 }
 assert.equal(unique.size,Object.values(AREAS).filter(a=>!a.parentId).length);
});

test('NPC portraits resolve by actual role without claiming separate art per NPC',()=>{
 const paths=new Set();
 for(const npc of NPCS){
  const art=artForMaster('npc',npc.id);assert.equal(art.type,'image');assert.equal(art.sharing,'role_portrait');
  assert.equal(art.shared,true);assert.ok(art.path.endsWith('/npc-'+npc.role+'-r2.webp'));paths.add(art.path);
 }
 assert.equal(paths.size,18);
 assert.equal(NPCS.length,200);
});

test('32 runtime derivatives have verified sources, hashes, dimensions and no byte duplicates',async()=>{
 const manifest=await readJSON('docs/MASTER_ASSET_PACK_MANIFEST.json');
 assert.equal(manifest.runtimeImages,32);assert.equal(manifest.masterImages,17);assert.ok(manifest.runtimeBytes<2000000);
 const hashes=new Set();let bytes=0;
 for(const a of manifest.assets){
  const b=await fs.readFile(new URL(a.path,root));
  assert.equal(b.length,a.bytes,a.id);assert.equal(digest(b),a.sha256,a.id);hashes.add(a.sha256);bytes+=b.length;
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  const expected=a.kind==='area'?[1280,720]:a.kind==='enemy'?[512,512]:a.kind==='npc'?[256,256]:[128,128];
  assert.deepEqual([a.width,a.height],expected);
  assert.ok(a.catalogRefs.length>0,a.id);
  for(const ref of a.catalogRefs){const [kind,...tail]=ref.split(':');assert.equal(artForMaster(kind,tail.join(':')).assetId,a.id);}
  const source=await fs.readFile(new URL(a.source,root));assert.equal(digest(source),a.sourceSha256);
  assert.ok(!a.source.startsWith('dist/'));
 }
 assert.equal(hashes.size,32);assert.equal(bytes,manifest.runtimeBytes);
});

test('every referenced physical file exists and glyphs point to real symbols',async()=>{
 const coverage=await readJSON('docs/MASTER_ASSET_COVERAGE.json');
 assert.deepEqual(coverage.unresolved,[]);
 assert.equal(coverage.imageBindings+coverage.glyphBindings,coverage.logicalBindings);
 assert.equal(coverage.newMasterImages,17);
 for(const file of coverage.files){const bytes=await fs.readFile(new URL(file.path,root));assert.equal(digest(bytes),file.sha256,file.path);}
 for(const a of MASTER_ASSET_DESCRIPTORS){assert.equal(hasIcon(a.icon),true);assert.match(a.path,/^\.\/(assets\/|ui\/icons\.js$)/);}
});

test('unknown IDs cannot select external paths and dynamic region labels are escaped',()=>{
 for(const [kind,id] of [['__proto__','constructor'],['area','__proto__'],['item','../../evil'],['npc','missing']])assert.equal(artForMaster(kind,id),null);
 assert.match(masterArtThumb('npc',NPCS[0].id,Infinity),/width:44px/);
 assert.match(masterArtThumb('npc',NPCS[0].id,1e9),/width:512px/);
 const html=masterRegionBanner('valley','<img onerror=bad>','A & B');
 assert.doesNotMatch(html,/<img onerror/);assert.match(html,/&lt;img onerror=bad&gt;/);assert.match(html,/A &amp; B/);
 assert.match(masterArtThumb('npc',NPCS[0].id,80),/class="icon"/,'fallback glyph remains present');
});

test('campaign renders named portraits and shared role art on actual NPC cards without changing character state',()=>{
 const c=createCharacter({name:'Asset pack QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'master-assets'},Date.UTC(2026,11,10,3));
 ensureCampaign(c);c.journey.area='master.area.village.road';
 const before=structuredClone(c),html=campaignPanel(c);
 assert.match(html,/village-guide-lam-an-v1\.webp/);assert.match(html,/data-npc-art="master\.npc\.village\.guide"/);
 assert.match(html,/npc-scout-r2\.webp/);assert.match(html,/campaignTalk:master\.npc\.village\.guide/);
 assert.match(html,/master-npc-card/);assert.deepEqual(c,before);
});
