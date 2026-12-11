import {assertVillageQuestPreservation} from './helpers/village-story-contract.js';
import {beforeVillagePortraitArtRows} from './helpers/r21-village-portrait-contract.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {NPC_PORTRAITS} from '../dist/ui/npc-portrait-map.js';
import {artForMaster,masterArtThumb,MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {createCharacter} from '../dist/game/engine.js';
import {ensureCampaign} from '../dist/game/site-master/campaign.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';

const root=new URL('../',import.meta.url),id='master.npc.village.storyteller',witness='master.npc.altar.witness';
const manifest=JSON.parse(fs.readFileSync(new URL('docs/master-v32/SITE_NPC_STORYTELLER_MANIFEST.json',root),'utf8'));
const tongBaseline=JSON.parse(fs.readFileSync(new URL('tests/fixtures/npc-tong-an-art-baseline.json',root),'utf8'));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

test('the two original portraits remain immutable while additional bindings require real NPCs',()=>{
 for(const key of [witness,id])assert(Object.hasOwn(NPC_PORTRAITS,key));assert(Object.isFrozen(NPC_PORTRAITS));
 for(const key of Object.keys(NPC_PORTRAITS)){assert(Object.hasOwn(NPC_BY_ID,key),key);assert(Object.isFrozen(NPC_PORTRAITS[key]));}
 const npc=NPC_BY_ID[id],quest=CAMPAIGN_BY_ID[manifest.target.quest_id];
 assert.equal(npc.nameVi,'Kỷ Vọng');assert.equal(npc.role,'historian');assert.equal(npc.areaId,'village');assert.equal(npc.realmGate,0);
 assert.deepEqual(npc.dialogue,manifest.target.dialogue);assert.equal(NPCS.length,200);
 assert.equal(quest.id,'master.quest.00.side.19');assert.equal(quest.npcId,id);assert.equal(quest.targetId,id);
 assert.equal(quest.event,'npcTalked');assert.equal(quest.prerequisite,'v31.quest.00.01');assert.equal(quest.goal,1);assert.equal(quest.rewardStones,11);assert.equal(quest.repeatPolicy,'once');
 for(const row of manifest.preserved.files){
  if(row.path==='dist/ui/master-art.js'){
   // Immutable 050db output, whose renderer bytes match the historical manifest.
   // Adding an enemy illustration may extend this shared module, while every
   // one of the 200 NPC descriptors and rendered cards must stay identical.
   assert.equal(row.sha256,'367d2570542d9d076f165a8e7fecfe652610a457e1eb866204458e33cb445885');
   const npcArt=beforeVillagePortraitArtRows(NPCS.map(n=>({id:n.id,art:artForMaster('npc',n.id),html:masterArtThumb('npc',n.id,80)}))).map(current=>{
    if(current.id!==tongBaseline.target.id)return current;
    // R9 changes only this exact NPC preference. Lock its old descriptor, then
    // project its recorded old card so the immutable 200-NPC golden still
    // checks every other row without rewriting the historical manifest.
    const {preferredImage,...oldDescriptor}=current.art;
    assert.deepEqual(oldDescriptor,tongBaseline.target.art);assert.deepEqual(preferredImage,NPC_PORTRAITS[current.id]);
    return tongBaseline.target;
   });
   assert.equal(digest(Buffer.from(JSON.stringify(npcArt))),'f7c2c5f750b4d1e27ee5ce83194d1fe31749c90795a703e39f6b0305ab9bb8fb');
  }else if(row.path==='dist/game/site-master/campaign-catalog.js'){
   // R6 changes only the twenty village presentation records; retain the
   // immutable historical manifest and compare every gameplay/NPC field.
   assertVillageQuestPreservation(row.sha256);
  }else assert.equal(digest(fs.readFileSync(new URL(row.path,root))),row.sha256,row.path);
 }
});

test('the storyteller has distinct art while the witness and shared-role NPCs keep their contracts',()=>{
 const art=artForMaster('npc',id);assert.equal(art.assetId,'npc-historian-r2');assert.equal(art.path,'./assets/master/npc-historian-r2.webp');
 assert.equal(art.preferredImage.assetId,'npc:'+id);assert.equal(art.preferredImage.path,'./assets/npc/ky-vong-v1.webp');assert.equal(art.preferredImage.sharing,'exact_npc');assert.equal(art.preferredImage.shared,false);
 assert.deepEqual(NPC_PORTRAITS[witness],{assetId:'npc:'+witness,type:'image',path:'./assets/npc/te-chung-dao-v1.webp',width:256,height:256,sharing:'exact_npc',shared:false});
 assert.notEqual(NPC_PORTRAITS[witness].path,NPC_PORTRAITS[id].path);
 let shared=0;
 for(const npc of NPCS){if(Object.hasOwn(NPC_PORTRAITS,npc.id))continue;shared++;
  const old=MASTER_ASSET_DESCRIPTORS[MASTER_ASSET_BINDINGS.npc[npc.id]],resolved=artForMaster('npc',npc.id);
  assert.equal(resolved.preferredImage,undefined,npc.id);assert.equal(resolved.path,old.path,npc.id);assert(masterArtThumb('npc',npc.id).includes(old.path),npc.id);
 }
 assert.equal(shared,NPCS.length-Object.keys(NPC_PORTRAITS).length);
});

test('the storyteller uses the existing codex fallback and NPC marker without accepting unrelated IDs',()=>{
 const html=masterArtThumb('npc',id,80);assert(html.includes('data-npc-art="'+id+'"'));
 assert(html.includes('src="./assets/npc/ky-vong-v1.webp"'));assert.equal(artForMaster('npc',id).icon,'codex');assert(html.includes(ico('codex',44)));
 assert.doesNotMatch(html,/data-item-art=/);assert.equal(artForMaster('item',id),null);
 for(const wrong of ['master.npc.village.storyteller@1','npc:master.npc.village.storyteller','../ky-vong-v1.webp','__proto__']){
  assert.equal(artForMaster('npc',wrong),null);assert.doesNotMatch(masterArtThumb('npc',wrong),/<img/);
 }
});

test('new portrait provenance and the existing witness image retain verified original bytes',()=>{
 for(const row of [manifest.asset,manifest.source,manifest.prompt,manifest.visual_review.contact_sheet,manifest.preserved.previous_dedicated_portrait]){
  const bytes=fs.readFileSync(new URL(row.path,root));assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
 const bytes=fs.readFileSync(new URL(manifest.asset.path,root));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(manifest.asset.width,256);assert.equal(manifest.asset.height,256);assert(manifest.asset.bytes<40000);
 assert.notEqual(manifest.asset.sha256,manifest.preserved.previous_dedicated_portrait.sha256);
 assert.notEqual(manifest.source.sha256,manifest.preserved.previous_dedicated_portrait.source_sha256);
 assert.equal(manifest.new_master_images,1);assert.equal(manifest.new_runtime_images,1);assert.equal(manifest.total_dedicated_npc_portraits,2);assert.equal(manifest.all_npcs_have_dedicated_portraits,false);
});

test('the actual village storyteller card preserves its talk action and never mutates player progress',()=>{
 const c=createCharacter({name:'Storyteller art QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'site-storyteller-art'},1796876400233);
 ensureCampaign(c);c.journey.area='village';const before=structuredClone(c),html=campaignPanel(c);
 assert(html.includes('data-npc-art="'+id+'"'));assert(html.includes(NPC_PORTRAITS[id].path));assert(html.includes('Kỷ Vọng'));
 assert(html.includes('campaignTalk:'+id));assert.deepEqual(c,before);
});
