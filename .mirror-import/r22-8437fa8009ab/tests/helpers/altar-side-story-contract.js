import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {ALTAR_SIDE_QUEST_TEXT} from '../../dist/game/site-master/altar-side-story-copy.js';
import {beforeR18RegionalText} from './r18-regional-side-contract.js';

export const altarSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-altar-side-baseline.json',import.meta.url),'utf8'));
export const altarSideDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldRows=new Map(altarSideBaseline.before.map(q=>[q.id,q]));
const expectedRows=new Map(altarSideBaseline.before.map(q=>[q.id,{...q,...ALTAR_SIDE_QUEST_TEXT[q.id]}]));

export function assertAltarSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS){
 all=beforeR18RegionalText(all,10);
 const b=altarSideBaseline,ids=new Set(b.scopeIds);assert.equal(b.sourceSha,'b9619a908037b8582b1ad622008315c7bd970851');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);assert.deepEqual(Object.keys(ALTAR_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(altarSideDigest(ALTAR_SIDE_QUEST_TEXT),'223a272f62daada9def7c4908f30817104f0451b870be3dc812cb9e256213a3c','frozen authored presentation');
 assert.equal(altarSideDigest(all.map(({nameVi,desc,...q})=>q)),b.mechanics550Sha256,'all550 mechanics');
 assert.equal(altarSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.main220Sha256,'all220 main text and mechanics');
 assert.equal(altarSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.outside300SideSha256,'all300 outside side records');
 assert.equal(altarSideDigest(all.filter(q=>q.kind==='side'&&q.realm<5)),b.prior150AuthoredSideSha256,'all150 previously authored side records');
 assert.equal(altarSideDigest(beforeVillageNpcDialogue(npcs)),b.npc200Sha256,'all200 NPCs and dialogue');assert.equal(altarSideDigest(WORLD_TRIALS),b.trials110Sha256,'all110 trial rules');
 assert.equal(altarSideDigest(AREAS),b.areas55Sha256);assert.equal(altarSideDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 for(const id of ids){assert.deepEqual(Object.keys(ALTAR_SIDE_QUEST_TEXT[id]),['nameVi','desc']);assert.deepEqual(all.find(q=>q.id===id),expectedRows.get(id),'only title/description may change: '+id);}
 return {ids,before:b.before,expected:[...expectedRows.values()]};
}

// Historical goldens remain immutable. Integration may compose this exact
// proven text projection with independently verified regional deltas.
export function beforeAltarSideText(rows){
 assertAltarSidePreservation();
 return rows.map(q=>{if(!oldRows.has(q.id))return q;assert.deepEqual(q,expectedRows.get(q.id),'projection requires exact verified altar row: '+q.id);return oldRows.get(q.id);});
}
