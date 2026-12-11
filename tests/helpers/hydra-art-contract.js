import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ENEMIES,AREAS} from '../../dist/game/world.js';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS} from '../../dist/game/site-master/campaign-catalog.js';
import {artForMaster} from '../../dist/ui/master-art.js';
import {ENEMY_PORTRAITS} from '../../dist/ui/enemy-portrait-map.js';
import {assertBlackwolfkingPreservation} from './blackwolfking-art-contract.js';
export const hydraBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/hydra-art-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const hydraDigest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(canonical(x))).digest('hex');
export function assertHydraPreservation(){
 // Verify the exact later layer and every prior byte/binding before comparing
 // the original Hydra baseline. Historical expected hashes remain unchanged.
 assertBlackwolfkingPreservation();
 const b=hydraBaseline;
 assert.equal(hydraDigest(ENEMIES),b.enemiesSHA256);assert.equal(hydraDigest(AREAS),b.areasSHA256);assert.equal(hydraDigest(beforeVillageNpcDialogue(NPCS)),b.npcsSHA256);
 assert.equal(hydraDigest([...STORY_QUESTS,...CAMPAIGN_QUESTS].map(({nameVi,desc,...rest})=>rest)),b.questMechanicsSHA256);
 for(const [id,old] of Object.entries(b.enemyArt)){const actual=artForMaster('enemy',id);if(id==='hydra'||id==='blackwolfking'){const {preferredImage,...fallback}=actual;assert.deepEqual(fallback,old);assert.deepEqual(preferredImage,ENEMY_PORTRAITS[id]);}else assert.deepEqual(actual,old,id);}
 assert.equal(Object.keys(b.enemyArt).length,300);return b;
}
