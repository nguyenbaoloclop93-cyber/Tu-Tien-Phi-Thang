import {asR22} from './helpers/r22-version.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ENEMIES,AREAS} from '../dist/game/world.js';
import {ENEMY_PORTRAITS} from '../dist/ui/enemy-portrait-map.js';
import {artForMaster,masterArtThumb} from '../dist/ui/master-art.js';
import {readSave,DATABASE_VERSION} from '../dist/game/storage.js';
import {combatView} from '../dist/ui/adventure-views.js';
import {beforeCombatExpansion} from './helpers/combat-expansion-view.js';
import {masterCombatGrid,masterEnemyDetail} from '../dist/ui/master-skill-views.js';
import {codexView,codexItemDialog,codexControls} from '../dist/ui/codex-views.js';
import {syncCodex,claimCodexEntry} from '../dist/game/codex.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {enemyArtCharacter,enemyArtBattle,ENEMY_ART_TIME as T} from './helpers/enemy-art-fixture.js';
import {codexArtCharacter} from './helpers/codex-art-fixture.js';
import {hydraBaseline,hydraDigest,assertHydraPreservation} from './helpers/hydra-art-contract.js';
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const oldMarkup=html=>html.replace(/<div class="master-art-frame" data-entity-art="enemy:hydra"[^>]*>(<div class="art-emblem\b[\s\S]*?<\/div>)<img class="master-art-image"[^>]+><\/div>/g,'$1').replace(/<img class="master-art-image" src="\.\/assets\/enemies\/hydra-v1.webp"[^>]+>/g,'').replace(/data-asset-id="enemy:hydra" data-enemy-art="hydra"/g,'data-asset-id="glyph:drop"');
const codexCharacter=mode=>{const c=codexArtCharacter('unseen');if(mode!=='unseen'){(c.codex.seen.enemies??={}).hydra=true;if(mode==='claimed')(c.codex.claimed.enemies??={}).hydra=true;}syncCodex(c);return readSave(c);};

test('historical hydra contract holds after the separately verified exact bear portrait layer',()=>{
 assertHydraPreservation();assert.equal(ENEMIES.hydra.name,'Vạn Thú Chi Vương');assert.equal(AREAS.valley.boss,'hydra');
 assert.deepEqual(Object.keys(ENEMY_PORTRAITS),['blackwolfking','hydra','ascensionkeeper']);assert(Object.isFrozen(ENEMY_PORTRAITS.hydra));
 const art=artForMaster('enemy','hydra');assert.equal(art.assetId,'glyph:drop');assert.equal(art.icon,'drop');assert.equal(art.preferredImage.path,'./assets/enemies/hydra-v1.webp');assert.equal(art.preferredImage.shared,false);
 for(const bad of ['../hydra','hydra@1','enemy:hydra','constructor','__proto__'])assert.equal(artForMaster('enemy',bad),null);
 assert.equal(artForMaster('npc','hydra'),null);for(const size of [32,64,256]){const html=masterArtThumb('enemy','hydra',size);assert(html.includes('data-enemy-art="hydra"'));assert(html.includes('width="'+size+'"'));assert(html.includes('loading="lazy" decoding="async"'));}
});

test('all429 prior image files remain exact and the new master/runtime/prompt match provenance',()=>{
 const b=hydraBaseline;assert.equal(b.oldAssets.length,429);assert.equal(b.oldAssets.filter(x=>x.path.endsWith('.svg')).length,377);assert.equal(b.oldAssets.filter(x=>x.path.endsWith('.webp')).length,50);
 const manifest=JSON.parse(fs.readFileSync(new URL('../docs/master-v32/SITE_HYDRA_PORTRAIT_MANIFEST.json',import.meta.url),'utf8'));
 for(const row of [...b.oldAssets,manifest.source,manifest.asset,manifest.prompt]){const bytes=fs.readFileSync(new URL('../'+row.path,import.meta.url));assert.equal(bytes.length,row.bytes,row.path);assert.equal(hydraDigest(bytes),row.sha256,row.path);}
 assert.equal(manifest.asset.width,256);assert.equal(manifest.asset.height,256);assert(manifest.asset.bytes<40000);
 const bytes=fs.readFileSync(new URL('../'+manifest.asset.path,import.meta.url));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(manifest.new_master_images,1);assert.equal(manifest.new_runtime_images,1);assert.equal(manifest.total_runtime_webp,51);
});

test('selected and active 1/2/20-hostile hydra views preserve the full existing HTML and save after removing only its new image layer',()=>{
 assert.equal(hydraBaseline.renderRows.length,12);
 for(const row of hydraBaseline.renderRows){const c=row.view==='selected'?enemyArtCharacter('hydra',row.count):enemyArtBattle('hydra',row.count),before=structuredClone(c);const html=row.view==='grid'?masterCombatGrid(c):row.view==='detail'?masterEnemyDetail(c,0):combatView(c,{enemy:'hydra',speed:1});
  assert(html.includes('src="'+ENEMY_PORTRAITS.hydra.path+'"'));assert.equal(hash(oldMarkup(beforeCombatExpansion(html,c))),row.sha256,row.view+row.count);assert.equal(hash(asR22(c)),row.stateSHA256);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);assert.equal(c.saveVersion,8);}
 assert.equal(DATABASE_VERSION,3);
});

test('six hydra codex list/detail states preserve quality badges, exact controls and gameplay state',()=>{
 assert.equal(hydraBaseline.codexRows.length,6);
 for(const row of hydraBaseline.codexRows){const c=codexCharacter(row.mode),before=structuredClone(c),html=row.view==='list'?codexView(c,{codexTab:'codex',codexCat:'enemies',codexQuery:'Vạn Thú Chi Vương'}):codexItemDialog(c,'enemies','hydra');
  assert(html.includes('data-entity-art="enemy:hydra"'));assert.equal(hash(oldMarkup(html)),row.sha256);assert.equal(hash(asR22(c)),row.stateSHA256);assert.deepEqual(c,before);assert.deepEqual(readSave(c),before);}
});

test('actual hydra codex detail is read-only and canonical claim settles once with unchanged RNG',async()=>{
 const oldDocument=globalThis.document;globalThis.document={querySelector:()=>null};
 try{const c=codexCharacter('seen'),before=structuredClone(c);let shown='',writes=0;
  const ui=codexControls({ctx:{},get:()=>c,show:x=>shown=x,close(){},refresh(){},notify(){},mutate:async fn=>{writes++;const result=fn(c,T);readSave(c);return result;}});
  await ui.handle('codexItem:enemies:hydra');assert(shown.includes(ENEMY_PORTRAITS.hydra.path));assert.equal(writes,0);assert.deepEqual(c,before);
  const expected=structuredClone(c),reward=claimCodexEntry(expected,'enemies','hydra',T);normalizeVitals(expected);await ui.handle('codex:claim:enemies:hydra');assert.deepEqual(c,expected);assert.equal(BigInt(c.stones)-BigInt(before.stones),BigInt(reward));assert.equal(c.rng,before.rng);assert.equal(writes,1);
  const after=structuredClone(c);await assert.rejects(ui.handle('codex:claim:enemies:hydra'),/Đã nhận thưởng/);assert.deepEqual(c,after);assert.deepEqual(readSave(c),after);
 }finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});
