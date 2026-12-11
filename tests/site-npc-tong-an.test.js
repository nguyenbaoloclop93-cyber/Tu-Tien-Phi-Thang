import {beforeVillageNpcDialogue} from './helpers/village-npc-dialogue-contract.js';
import {beforeVillagePortraitArtRows} from './helpers/r21-village-portrait-contract.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {NPC_PORTRAITS} from '../dist/ui/npc-portrait-map.js';
import {artForMaster,masterArtThumb,masterRegionBanner,MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS,installMasterArtFallback,reconcileMasterArt} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS,CAMPAIGN_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS} from '../dist/game/world.js';
import {createCharacter,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {ensureCampaign} from '../dist/game/site-master/campaign.js';
import {campaignPanel} from '../dist/ui/campaign-views.js';

const root=new URL('../',import.meta.url),id='master.npc.forest.guide';
const read=p=>fs.readFileSync(new URL(p,root));
const manifest=JSON.parse(read('docs/master-v32/SITE_NPC_TONG_AN_MANIFEST.json'));
const baseline=JSON.parse(read('tests/fixtures/npc-tong-an-art-baseline.json'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const mechanics=q=>Object.fromEntries(Object.entries(q).filter(([k])=>!['nameVi','desc'].includes(k)));

test('Tong An is the existing forest guide and retains his real once-only quest and full NPC contracts',()=>{
 const npc=NPC_BY_ID[id],quest=CAMPAIGN_BY_ID['master.quest.01.main.05'];
 assert.deepEqual(beforeVillageNpcDialogue(NPCS).find(row=>row.id===id),manifest.target);assert.equal(npc.nameVi,'Tống An');assert.equal(npc.role,'guide');
 assert.equal(npc.areaId,'master.area.forest.road');assert.equal(npc.realmGate,1);
 assert.equal(AREAS[npc.areaId].name,'Đèo Phong Ngữ');assert.equal(AREAS[npc.areaId].parentId,'forest');
 assert.deepEqual(quest,manifest.quest);assert.equal(quest.nameVi,'Tống An đọc dấu rừng');assert.equal(quest.event,'npcTalked');assert.equal(quest.targetId,id);
 assert.equal(quest.goal,1);assert.equal(quest.rewardStones,14);assert.equal(quest.prerequisite,'v31.quest.01.04');assert.equal(quest.repeatPolicy,'once');
 assert.deepEqual(CAMPAIGN_QUESTS.filter(q=>q.npcId===id||q.targetId===id).map(q=>q.id),manifest.related_quest_ids);
 assert.equal(NPCS.length,200);assert.equal(digest(JSON.stringify(beforeVillageNpcDialogue(NPCS))),baseline.npc_catalog_sha256);
 assert.equal(digest(JSON.stringify(CAMPAIGN_QUESTS.map(mechanics))),baseline.campaign_mechanics_sha256);
});

test('the exact immutable preference retains its guide descriptor, 199 other NPC cards and all55 area banners',()=>{
 assert(Object.isFrozen(NPC_PORTRAITS));
 for(const [key,entry] of Object.entries(NPC_PORTRAITS)){assert(Object.hasOwn(NPC_BY_ID,key),key);assert(Object.isFrozen(entry));assert.equal(entry.assetId,'npc:'+key);}
 const art=artForMaster('npc',id),{preferredImage,...old}=art;
 assert.deepEqual(old,baseline.target.art);assert.equal(art.assetId,'npc-guide-r2');assert.equal(art.path,'./assets/master/npc-guide-r2.webp');assert.equal(art.icon,'compass');
 const binding=MASTER_ASSET_BINDINGS.npc[id];assert(Number.isInteger(binding));assert.equal(MASTER_ASSET_DESCRIPTORS[binding].assetId,'npc-guide-r2');
 assert.deepEqual(preferredImage,{assetId:'npc:'+id,type:'image',path:'./assets/npc/tong-an-v1.webp',width:256,height:256,sharing:'exact_npc',shared:false});
 for(const [key,entry] of Object.entries(baseline.previous_exact_npc_map))assert.deepEqual(NPC_PORTRAITS[key],entry);
 const others=beforeVillagePortraitArtRows(NPCS.filter(n=>n.id!==id).map(n=>({id:n.id,art:artForMaster('npc',n.id),html:masterArtThumb('npc',n.id,80)})));
 assert.equal(others.length,199);assert.equal(digest(JSON.stringify(others)),baseline.other_199_npc_renderer_sha256);
 const areas=Object.values(AREAS).map(a=>({id:a.id,art:artForMaster('area',a.id),html:masterRegionBanner(a.id,a.name,a.desc)}));
 assert.equal(areas.length,55);assert.equal(digest(JSON.stringify(areas)),baseline.all_area_renderer_sha256);
});

test('all reviewed scales retain the compass fallback and exact NPC marker with safe unknown IDs',()=>{
 for(const size of [64,80,128,256]){
  const html=masterArtThumb('npc',id,size);assert(html.includes('data-npc-art="'+id+'"'));assert(html.includes('src="./assets/npc/tong-an-v1.webp"'));
  assert(html.includes('width="'+size+'"'));assert(html.includes(ico('compass',Math.round(size*.55))));assert.match(html,/loading="lazy" decoding="async"/);
  assert.equal((html.match(/<img /g)||[]).length,1);assert.doesNotMatch(html,/data-item-art=|data-enemy-art=/);
 }
 for(const bad of [null,undefined,id+'@1','npc:'+id,'../tong-an-v1.webp','__proto__','constructor',id+'" onerror="bad']){
  assert.equal(artForMaster('npc',bad),null);assert.doesNotMatch(masterArtThumb('npc',bad),/<img/);
 }
 assert.equal(artForMaster('item',id),null);assert.equal(artForMaster('enemy',id),null);
});

test('load, failed decode and cached redraw use one lifecycle without mutating source or gameplay',()=>{
 const events={},frame={dataset:{},matches:s=>s==='.master-art-thumb,.master-art-frame'},img={parentElement:frame,complete:false,naturalWidth:0,matches:s=>s==='img.master-art-image'};
 let installed=0;const root={addEventListener:(name,fn,capture)=>{assert.equal(capture,true);events[name]=fn;installed++;},querySelectorAll:()=>[img]};
 installMasterArtFallback(root);installMasterArtFallback(root);assert.equal(installed,2);assert.equal(frame.dataset.imageReady,undefined);
 img.complete=true;img.naturalWidth=256;events.load({target:img});assert.equal(frame.dataset.imageReady,'true');
 img.naturalWidth=0;events.error({target:img});assert.equal(frame.dataset.imageReady,undefined);
 img.naturalWidth=256;reconcileMasterArt(root);assert.equal(frame.dataset.imageReady,'true');
 delete frame.dataset.imageReady;reconcileMasterArt(root);assert.equal(frame.dataset.imageReady,'true');
});

test('recovered original pixels and all49 earlier WebP plus377 SVG keep their verified bytes',()=>{
 for(const row of [manifest.asset,manifest.source,manifest.visual_review.contact_sheet,manifest.preserved.baseline_fixture,...baseline.old_webp]){
  const bytes=read(row.path);assert.equal(bytes.length,row.bytes,row.path);assert.equal(digest(bytes),row.sha256,row.path);
 }
 assert.equal(manifest.asset.sha256,'ab38c50b51fea224e4214b5d2e253ae6c9641f160744cc1408ebc5f8baf146b0');
 assert.equal(manifest.source.sha256,'57a2e647b889843214adddaa59e0b5602fc599f2cebb0a1d5ed78a39798b8adf');
 const image=read(manifest.asset.path);assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
 assert.equal(image.toString('ascii',12,16),'VP8 ');assert.equal(image.subarray(23,26).toString('hex'),'9d012a');
 assert.deepEqual([image.readUInt16LE(26)&0x3fff,image.readUInt16LE(28)&0x3fff],[256,256]);assert(image.length<40000);
 assert.equal(baseline.old_webp.length,49);assert(!baseline.old_webp.some(x=>x.sha256===manifest.asset.sha256));
 const paths=fs.readdirSync(new URL('dist/assets/items/',root)).filter(p=>p.endsWith('.svg')).map(p=>'dist/assets/items/'+p).sort();
 const rows=paths.map(path=>({path,bytes:read(path).length,sha256:digest(read(path))}));assert.equal(rows.length,377);
 assert.equal(digest(JSON.stringify(rows)),baseline.old_svg.sorted_path_hash_sha256);
 assert.equal(manifest.new_master_images,0);assert.equal(manifest.recovered_original_master_images,1);
 assert.equal(manifest.prompt.status,'ORIGINAL_TEXT_NOT_RECOVERED_AFTER_EXECUTOR_RESET');assert.equal(manifest.prompt.reconstructed_prompt_claimed,false);
});

test('the actual forest guide card renders the recovered portrait and keeps the talk action and save pure',()=>{
 const c=createCharacter({name:'Tống An art QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'tong-an-art'},Date.UTC(2026,11,11,4));
 ensureCampaign(c);c.stage=1;c.realmLevel=migratedLevel(c.stage);c.journey.area=NPC_BY_ID[id].areaId;c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 readSave(c);const before=structuredClone(c),html=campaignPanel(c);
 assert(html.includes('Tống An'));assert(html.includes('data-npc-art="'+id+'"'));assert(html.includes(NPC_PORTRAITS[id].path));assert(html.includes('campaignTalk:'+id));
 assert(!/NaN|undefined/.test(html));assert.equal(campaignPanel(c),html);assert.deepEqual(c,before);readSave(c);
});
