import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {ABYSS_SIDE_QUEST_TEXT} from '../../dist/game/site-master/abyss-side-story-copy.js';
import {beforeR18RegionalText} from './r18-regional-side-contract.js';

export const abyssSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-abyss-side-baseline.json',import.meta.url),'utf8'));
export const abyssSideDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldRows=new Map(abyssSideBaseline.before.map(q=>[q.id,q]));
const expectedRows=new Map(abyssSideBaseline.before.map(q=>[q.id,{...q,...ABYSS_SIDE_QUEST_TEXT[q.id]}]));

export function assertAbyssSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS){
 all=beforeR18RegionalText(all,9);
 const b=abyssSideBaseline,ids=new Set(b.scopeIds);assert.equal(b.sourceSha,'b9619a908037b8582b1ad622008315c7bd970851');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);assert.deepEqual(Object.keys(ABYSS_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(abyssSideDigest(ABYSS_SIDE_QUEST_TEXT),'4daa26f9909e342d3742316290a0bab97baccb2854908cfdda5acf54b5d98403','frozen authored presentation');
 assert.equal(abyssSideDigest(all.map(({nameVi,desc,...q})=>q)),b.mechanics550Sha256,'all550 mechanics');
 assert.equal(abyssSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.main220Sha256,'all220 main text and mechanics');
 assert.equal(abyssSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.outside300SideSha256,'all300 outside side records');
 assert.equal(abyssSideDigest(all.filter(q=>q.kind==='side'&&q.realm<5)),b.prior150AuthoredSideSha256,'all150 previously authored side records');
 assert.equal(abyssSideDigest(beforeVillageNpcDialogue(npcs)),b.npc200Sha256,'all200 NPCs and dialogue');assert.equal(abyssSideDigest(WORLD_TRIALS),b.trials110Sha256,'all110 trial rules');
 assert.equal(abyssSideDigest(AREAS),b.areas55Sha256);assert.equal(abyssSideDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 for(const id of ids){assert.deepEqual(Object.keys(ABYSS_SIDE_QUEST_TEXT[id]),['nameVi','desc']);assert.deepEqual(all.find(q=>q.id===id),expectedRows.get(id),'only title/description may change: '+id);}
 return {ids,before:b.before,expected:[...expectedRows.values()]};
}

// Historical goldens remain immutable. Integration may compose this exact
// proven text projection with independently verified regional deltas.
export function beforeAbyssSideText(rows){
 assertAbyssSidePreservation();
 return rows.map(q=>{if(!oldRows.has(q.id))return q;assert.deepEqual(q,expectedRows.get(q.id),'projection requires exact verified abyss row: '+q.id);return oldRows.get(q.id);});
}
