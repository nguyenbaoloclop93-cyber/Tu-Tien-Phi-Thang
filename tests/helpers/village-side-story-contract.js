import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {VILLAGE_SIDE_QUEST_TEXT} from '../../dist/game/site-master/village-side-story-copy.js';
import {beforeCombinedSideText} from './combined-side-story-contract.js';

export const villageSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-village-side-baseline.json',import.meta.url),'utf8'));
export const villageSideDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldRows=new Map(villageSideBaseline.before.map(q=>[q.id,q]));
const expectedRows=new Map(villageSideBaseline.before.map(q=>[q.id,{...q,...VILLAGE_SIDE_QUEST_TEXT[q.id]}]));

export function assertVillageSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS]){
 all=beforeCombinedSideText(all,0);
 const b=villageSideBaseline,ids=new Set(b.scopeIds);assert.equal(b.sourceSha,'79fd8d2fac41928ad40dfb16e0d96020e7af1234');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);assert.deepEqual(Object.keys(VILLAGE_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(villageSideDigest(all.map(({nameVi,desc,...q})=>q)),b.mechanics550Sha256,'all550 mechanics');
 assert.equal(villageSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.main220Sha256,'all220 main text and mechanics');
 assert.equal(villageSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.outside300SideSha256,'all300 outside side records');
 assert.equal(villageSideDigest(beforeVillageNpcDialogue(NPCS)),b.npc200Sha256,'all200 NPCs and dialogue');assert.equal(villageSideDigest(WORLD_TRIALS),b.trials110Sha256,'all110 trial rules');
 assert.equal(villageSideDigest(AREAS),b.areas55Sha256);assert.equal(villageSideDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 for(const id of ids){assert.deepEqual(Object.keys(VILLAGE_SIDE_QUEST_TEXT[id]),['nameVi','desc']);assert.deepEqual(all.find(q=>q.id===id),expectedRows.get(id),'only title/description may change: '+id);}
 return {ids,before:b.before,expected:[...expectedRows.values()]};
}

// Integration may compose this with another independently verified text delta.
// No old golden is regenerated and no unverified row may be normalized.
export function beforeVillageSideText(rows){
 assertVillageSidePreservation();
 return rows.map(q=>{if(!oldRows.has(q.id))return q;assert.deepEqual(q,expectedRows.get(q.id),'projection requires exact verified village row: '+q.id);return oldRows.get(q.id);});
}
