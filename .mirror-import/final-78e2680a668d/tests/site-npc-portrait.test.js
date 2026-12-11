import {assertVillageQuestPreservation} from './helpers/village-story-contract.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {NPC_PORTRAITS} from '../dist/ui/npc-portrait-map.js';
import {artForMaster,masterArtThumb,MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS} from '../dist/ui/master-art.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {createCharacter} from '../dist/game/engine.js';
import {ensureCampaign} from '../dist/game/site-master/campaign.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';

const root=new URL('../',import.meta.url),id='master.npc.altar.witness';
const manifest=JSON.parse(fs.readFileSync(new URL('docs/master-v32/SITE_NPC_PORTRAIT_MANIFEST.json',root),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');

test('the original dedicated portrait references an actual Site NPC and its once-only dialogue quest',()=>{
 assert.deepEqual(manifest.integrated_npc_ids,[id]);assert(Object.hasOwn(NPC_PORTRAITS,id));
 assert(Object.isFrozen(NPC_PORTRAITS));assert(Object.isFrozen(NPC_PORTRAITS[id]));
 const npc=NPC_BY_ID[id],quest=CAMPAIGN_BY_ID[manifest.target.quest_id];
 assert.equal(npc.nameVi,'Tề Chứng Đạo');assert.equal(npc.areaId,'altar');assert.equal(npc.realmGate,37);
 assert.equal(quest.npcId,id);assert.equal(quest.targetId,id);assert.equal(quest.event,'npcTalked');
 assert.equal(quest.goal,1);assert.equal(quest.rewardStones,41);assert.equal(quest.repeatPolicy,'once');
 assert.deepEqual(npc.dialogue,manifest.target.dialogue);assert.equal(NPCS.length,200);
 for(const row of manifest.preserved.files){
  if(row.path==='dist/game/site-master/campaign-catalog.js')assertVillageQuestPreservation(row.sha256);
  else assert.equal(digest(fs.readFileSync(new URL(row.path,root))),row.sha256,row.path);
 }
});

test('exact NPC preference retains the shared descriptor and NPCs without dedicated art',()=>{
 for(const npc of NPCS){
  const art=artForMaster('npc',npc.id),legacy=MASTER_ASSET_DESCRIPTORS[MASTER_ASSET_BINDINGS.npc[npc.id]];
  assert.equal(art.assetId,legacy.assetId,npc.id);assert.equal(art.path,legacy.path,npc.id);
  if(npc.id===id){
   assert.deepEqual(art.preferredImage,NPC_PORTRAITS[id]);assert.equal(art.preferredImage.shared,false);
   assert.equal(art.preferredImage.assetId,'npc:'+id);assert.equal(art.preferredImage.sharing,'exact_npc');
  }else if(!Object.hasOwn(NPC_PORTRAITS,npc.id)){assert.equal(art.preferredImage,undefined,npc.id);assert(masterArtThumb('npc',npc.id).includes(legacy.path),npc.id);}
 }
 assert.equal(artForMaster('npc',id).assetId,'npc-keeper-r2');
 assert.equal(artForMaster('npc',id).logicalId,'npc:'+id);
});

test('NPC art uses its own marker and cannot collide with item IDs or inherited map keys',()=>{
 const html=masterArtThumb('npc',id,80);
 assert(html.includes('data-npc-art="'+id+'"'));assert(html.includes('src="'+NPC_PORTRAITS[id].path+'"'));
 assert(html.includes('class="icon"'),'the existing glyph remains available during loading and failure');
 assert.doesNotMatch(html,/data-item-art=/);
 const item=masterArtThumb('item','kiemTruc',48);assert.match(item,/data-item-art="kiemTruc"/);assert.doesNotMatch(item,/data-npc-art=/);
 assert.equal(artForMaster('item',id),null);
 for(const bad of [null,undefined,'missing','__proto__','constructor','../te-chung-dao-v1','master.npc.altar.witness" onerror="bad']){
  assert.equal(artForMaster('npc',bad),null);assert.doesNotMatch(masterArtThumb('npc',bad),/<img/);
 }
});

test('master, runtime derivative, prompt and scale review retain their recorded original bytes',()=>{
 for(const row of [manifest.asset,manifest.source,manifest.prompt,manifest.visual_review.contact_sheet]){
  const bytes=fs.readFileSync(new URL(row.path,root));assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
 const image=fs.readFileSync(new URL(manifest.asset.path,root));
 assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
 assert.equal(manifest.asset.width,256);assert.equal(manifest.asset.height,256);assert(manifest.asset.bytes<40000);
 assert.equal(manifest.new_master_images,1);assert.equal(manifest.new_runtime_images,1);assert.equal(manifest.all_npcs_have_dedicated_portraits,false);
});

test('the actual altar NPC card renders its dedicated portrait without changing gameplay or actions',()=>{
 const c=createCharacter({name:'Witness art QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'site-npc-portrait'},1796876400233);
 ensureCampaign(c);c.stage=37;c.journey.area='altar';
 const before=structuredClone(c),html=campaignPanel(c);
 assert(html.includes('data-npc-art="'+id+'"'));assert(html.includes(NPC_PORTRAITS[id].path));
 assert(html.includes('campaignTalk:'+id));assert(html.includes('Tề Chứng Đạo'));
 assert.deepEqual(c,before);
});
