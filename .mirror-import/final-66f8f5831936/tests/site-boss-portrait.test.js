import test from 'node:test';
import {assertHydraPreservation} from './helpers/hydra-art-contract.js';
import {ALTAR_QUEST_TEXT} from '../dist/game/site-master/altar-story-copy.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ENEMY_PORTRAITS} from '../dist/ui/enemy-portrait-map.js';
import {artForMaster,masterArtThumb,MASTER_ASSET_BINDINGS,MASTER_ASSET_DESCRIPTORS,installMasterArtFallback,settleMasterArt} from '../dist/ui/master-art.js';
import {ico} from '../dist/ui/icons.js';
import {ENEMIES,AREAS} from '../dist/game/world.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {createCharacter,startBattle,stats} from '../dist/game/engine.js';
import {migratedLevel} from '../dist/game/realm-level.js';
import {readSave} from '../dist/game/storage.js';
import {combatView} from '../dist/ui/adventure-views.js';

const root=new URL('../',import.meta.url),id='ascensionkeeper';
const manifest=JSON.parse(fs.readFileSync(new URL('docs/master-v32/SITE_BOSS_PORTRAIT_MANIFEST.json',root),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const bytes=p=>fs.readFileSync(new URL(p,root));

test('one immutable portrait is bound to the existing final-region story boss without changing its contract',()=>{
 assertHydraPreservation();assert.deepEqual(Object.keys(ENEMY_PORTRAITS).filter(key=>!['hydra','blackwolfking'].includes(key)),[id]);assert(Object.isFrozen(ENEMY_PORTRAITS));assert(Object.isFrozen(ENEMY_PORTRAITS[id]));
 const enemy=ENEMIES[id],quest=STORY_QUESTS.find(q=>q.id==='v31.quest.10.03');
 assert.equal(enemy.name,'Thiên Kiếp Hóa Thân');assert.equal(enemy.area,'altar');assert.equal(enemy.stage,38);assert.equal(enemy.rank,'boss');assert.equal(enemy.element,'kim');
 assert.equal(AREAS.altar.boss,id);assert.equal(AREAS.altar.realm,10);assert.deepEqual(enemy,manifest.target.enemy);
 assert.equal(quest.targetId,id);assert.equal(quest.event,'bossDefeated');assert.equal(quest.goal,1);assert.equal(quest.rewardStones,84);assert.equal(quest.desc,ALTAR_QUEST_TEXT[quest.id].desc);const {desc,...portraitEraQuest}=quest;assert.deepEqual(portraitEraQuest,manifest.target.quest);
 assert.equal(Object.keys(ENEMIES).length,300);
});

test('the final boss retains its swords descriptor with separately verified Hydra and bear additions',()=>{
 const art=artForMaster('enemy',id);assert.equal(art.assetId,'glyph:swords');assert.equal(art.type,'glyph');assert.equal(art.icon,'swords');assert.equal(art.path,'./ui/icons.js');
 assert.deepEqual(art.preferredImage,ENEMY_PORTRAITS[id]);assert.equal(art.preferredImage.path,'./assets/enemies/ascensionkeeper-v1.webp');assert.equal(art.preferredImage.sharing,'exact_enemy');assert.equal(art.preferredImage.shared,false);
 let others=0;
 for(const e of Object.values(ENEMIES)){
  if(e.id===id)continue;others++;const resolved=artForMaster('enemy',e.id),old=MASTER_ASSET_DESCRIPTORS[MASTER_ASSET_BINDINGS.enemy[e.id]];
  if(['hydra','blackwolfking'].includes(e.id))assert.deepEqual(resolved.preferredImage,ENEMY_PORTRAITS[e.id]);else assert.equal(resolved.preferredImage,undefined,e.id);assert.equal(resolved.assetId,old.assetId,e.id);assert.equal(resolved.path,old.path,e.id);
 }
 assert.equal(others,299);
 for(const boss of ['woodking','firedragon'])assert.equal(artForMaster('enemy',boss).sharing,'dedicated_illustration');
});

test('boss markup retains its glyph while loading and only recognizes the exact enemy ID',()=>{
 for(const size of [64,128,256]){
  const html=masterArtThumb('enemy',id,size);assert(html.includes('data-enemy-art="ascensionkeeper"'));assert(html.includes('src="'+ENEMY_PORTRAITS[id].path+'"'));assert(html.includes('width="'+size+'"'));assert(html.includes(ico('swords',Math.round(size*.55))));assert.doesNotMatch(html,/data-item-art=|data-npc-art=/);
 }
 for(const bad of ['enemy:ascensionkeeper','ascensionkeeper@1','../ascensionkeeper-v1.webp','__proto__','constructor','ascensionkeeper" onerror="bad']){
  assert.equal(artForMaster('enemy',bad),null);assert.doesNotMatch(masterArtThumb('enemy',bad),/<img/);
 }
 assert.equal(artForMaster('npc',id),null);assert.equal(artForMaster('item',id),null);
});

test('load and error handling reveal the same retained fallback and install listeners once',()=>{
 const listeners={},frame={dataset:{},matches:s=>s==='.master-art-thumb,.master-art-frame'},img={parentElement:frame,complete:false,naturalWidth:0,matches:s=>s==='img.master-art-image'};
 let installs=0;const fakeRoot={addEventListener:(name,callback,capture)=>{assert.equal(capture,true);listeners[name]=callback;installs++;},querySelectorAll:()=>[img]};
 installMasterArtFallback(fakeRoot);installMasterArtFallback(fakeRoot);assert.equal(installs,2);assert.equal(frame.dataset.imageReady,undefined);
 img.complete=true;img.naturalWidth=256;listeners.load({target:img});assert.equal(frame.dataset.imageReady,'true');
 img.naturalWidth=0;listeners.error({target:img});assert.equal(frame.dataset.imageReady,undefined);
 img.naturalWidth=256;settleMasterArt(img,true);assert.equal(frame.dataset.imageReady,'true');
 settleMasterArt({matches:()=>false},false);assert.equal(frame.dataset.imageReady,'true');
});

test('master, WebP, prompt and thumbnail review retain their exact provenance and prior assets stay unchanged',()=>{
 for(const row of [manifest.asset,manifest.source,manifest.prompt,manifest.visual_review.contact_sheet,...manifest.preserved.old_webp]){
  const data=bytes(row.path);assert.equal(data.length,row.bytes,row.path);assert.equal(digest(data),row.sha256,row.path);
 }
 const image=bytes(manifest.asset.path);assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
 assert.equal(manifest.asset.width,256);assert.equal(manifest.asset.height,256);assert(manifest.asset.bytes<40000);assert.equal(manifest.preserved.old_webp.length,46);
 const dir=new URL('dist/assets/items/',root),rows=fs.readdirSync(dir).filter(p=>p.endsWith('.svg')).map(p=>'dist/assets/items/'+p).sort().map(path=>({path,bytes:bytes(path).length,sha256:digest(bytes(path))}));
 assert.equal(rows.length,377);assert.equal(digest(Buffer.from(JSON.stringify(rows))),manifest.preserved.old_item_svgs.sorted_path_hash_sha256);
 assert.equal(manifest.new_master_images,1);assert.equal(manifest.new_runtime_images,1);assert.equal(manifest.total_runtime_webp,47);assert.equal(manifest.all_enemies_have_dedicated_portraits,false);
});

test('the actual selected and active boss fighter renders the new image without mutating the save',()=>{
 const now=Date.UTC(2026,11,11,3),c=createCharacter({name:'Boss art QA',avatar:'son',gender:'Không xác định',root:'hoa',body:'duong',origin:'san',talent:'kiem',difficulty:'normal',seed:'boss-art'},now);
 c.stage=38;c.realmLevel=migratedLevel(c.stage);c.hp=stats(c).hp;c.journey.mp=stats(c).mana;c.journey.area='altar';c.journey.visits.altar=10;
 for(const active of [false,true]){
  if(active)startBattle(c,id,now);const before=structuredClone(c),html=combatView(c,{enemy:id,speed:1});
  assert(html.includes('Thiên Kiếp Hóa Thân'));assert(html.includes('data-enemy-art="'+id+'"'));assert(html.includes(ENEMY_PORTRAITS[id].path));assert(!/NaN|undefined/.test(html));assert.deepEqual(c,before);
  if(!active)assert(html.includes('fight:'+id));else assert.equal(c.battle.id,id);readSave(c);
 }
});
