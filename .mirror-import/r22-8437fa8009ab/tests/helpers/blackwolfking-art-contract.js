import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ENEMIES,AREAS} from '../../dist/game/world.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS} from '../../dist/game/site-master/campaign-catalog.js';
import {artForMaster} from '../../dist/ui/master-art.js';
import {ENEMY_PORTRAITS} from '../../dist/ui/enemy-portrait-map.js';
export const blackwolfkingBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/blackwolfking-art-baseline.json',import.meta.url),'utf8'));
const root=new URL('../../',import.meta.url);
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const blackwolfkingDigest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(canonical(x))).digest('hex');
const bytes=path=>fs.readFileSync(new URL(path,root));
export function assertBlackwolfkingPriorImages(){
 const b=blackwolfkingBaseline;
 for(const row of [b.historicalBaseline,b.historicalHydraManifest]){const data=bytes(row.path);assert.equal(data.length,row.bytes,row.path);assert.equal(blackwolfkingDigest(data),row.sha256,row.path);}
 const old=JSON.parse(bytes(b.historicalBaseline.path)),hydra=JSON.parse(bytes(b.historicalHydraManifest.path));
 const images=[...old.oldAssets,hydra.asset].map(({path,bytes,sha256})=>({path,bytes,sha256}));
 assert.equal(images.length,430);assert.equal(blackwolfkingDigest(images),b.existingImagesSHA256);
 for(const row of images){const data=bytes(row.path);assert.equal(data.length,row.bytes,row.path);assert.equal(blackwolfkingDigest(data),row.sha256,row.path);}
 return {images,old};
}
export function assertBlackwolfkingPreservation(){
 const b=blackwolfkingBaseline,{old}=assertBlackwolfkingPriorImages();
 assert.deepEqual(ENEMIES.blackwolfking,b.enemy);assert.deepEqual(AREAS.forest,b.area);
 const quest=STORY_QUESTS.find(q=>q.id===b.quest.id);assert.deepEqual(quest,b.quest);
 assert.equal(blackwolfkingDigest(ENEMIES),old.enemiesSHA256);assert.equal(blackwolfkingDigest(AREAS),old.areasSHA256);assert.equal(blackwolfkingDigest(beforeVillageNpcDialogue(NPCS)),old.npcsSHA256);
 assert.equal(blackwolfkingDigest([...STORY_QUESTS,...CAMPAIGN_QUESTS].map(({nameVi,desc,...rest})=>rest)),old.questMechanicsSHA256);
 const {preferredImage,...fallback}=artForMaster('enemy','blackwolfking');assert.deepEqual(fallback,b.fallback);
 assert.deepEqual(preferredImage,{assetId:'enemy:blackwolfking',type:'image',path:'./assets/enemies/blackwolfking-v1.webp',width:256,height:256,sharing:'exact_enemy',shared:false});
 assert.deepEqual(preferredImage,ENEMY_PORTRAITS.blackwolfking);
 for(const [id,art] of Object.entries(b.existingExactPortraits))assert.deepEqual(ENEMY_PORTRAITS[id],art);
 const others=Object.fromEntries(Object.keys(ENEMIES).filter(id=>id!=='blackwolfking').map(id=>[id,artForMaster('enemy',id)]));
 assert.equal(Object.keys(others).length,299);assert.equal(blackwolfkingDigest(others),b.otherEnemyArtSHA256);
 assert.deepEqual(Object.keys(ENEMY_PORTRAITS),['blackwolfking',...Object.keys(b.existingExactPortraits)]);
 return b;
}
