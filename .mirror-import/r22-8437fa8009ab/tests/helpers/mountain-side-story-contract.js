import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {MOUNTAIN_SIDE_QUEST_TEXT} from '../../dist/game/site-master/mountain-side-story-copy.js';
import {beforeCombinedSideText} from './combined-side-story-contract.js';

export const mountainSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-mountain-side-baseline.json',import.meta.url),'utf8'));
export const mountainSideDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldRows=new Map(mountainSideBaseline.before.map(q=>[q.id,q]));
const expectedRows=new Map(mountainSideBaseline.before.map(q=>[q.id,{...q,...MOUNTAIN_SIDE_QUEST_TEXT[q.id]}]));

export function assertMountainSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS){
 all=beforeCombinedSideText(all,2);
 const b=mountainSideBaseline,ids=new Set(b.scopeIds);assert.equal(b.sourceSha,'11658275e6bf77bb47cc396e8d846f2e42dd8178');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);assert.deepEqual(Object.keys(MOUNTAIN_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(mountainSideDigest(MOUNTAIN_SIDE_QUEST_TEXT),'8dacf21bd0f961e580523daf7faf749d3bd723d14643aac389e1c5e52195a574','frozen authored presentation');
 assert.equal(mountainSideDigest(all.map(({nameVi,desc,...q})=>q)),b.mechanics550Sha256,'all550 mechanics');
 assert.equal(mountainSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.main220Sha256,'all220 main text and mechanics');
 assert.equal(mountainSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.outside300SideSha256,'all300 outside side records');
 assert.equal(mountainSideDigest(beforeVillageNpcDialogue(npcs)),b.npc200Sha256,'all200 NPCs and dialogue');assert.equal(mountainSideDigest(WORLD_TRIALS),b.trials110Sha256,'all110 trial rules');
 assert.equal(mountainSideDigest(AREAS),b.areas55Sha256);assert.equal(mountainSideDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 for(const id of ids){assert.deepEqual(Object.keys(MOUNTAIN_SIDE_QUEST_TEXT[id]),['nameVi','desc']);assert.deepEqual(all.find(q=>q.id===id),expectedRows.get(id),'only title/description may change: '+id);}
 return {ids,before:b.before,expected:[...expectedRows.values()]};
}

// Historical goldens remain immutable. Integration may compose this exact
// proven text projection with independently verified regional deltas.
export function beforeMountainSideText(rows){
 assertMountainSidePreservation();
 return rows.map(q=>{if(!oldRows.has(q.id))return q;assert.deepEqual(q,expectedRows.get(q.id),'projection requires exact verified mountain row: '+q.id);return oldRows.get(q.id);});
}
