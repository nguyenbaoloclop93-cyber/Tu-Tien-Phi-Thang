import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {GLACIER_SIDE_QUEST_TEXT} from '../../dist/game/site-master/glacier-side-story-copy.js';
import {beforeCombinedSideText} from './combined-side-story-contract.js';

export const glacierSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-glacier-side-baseline.json',import.meta.url),'utf8'));
export const glacierSideDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldRows=new Map(glacierSideBaseline.before.map(q=>[q.id,q]));
const expectedRows=new Map(glacierSideBaseline.before.map(q=>[q.id,{...q,...GLACIER_SIDE_QUEST_TEXT[q.id]}]));

export function assertGlacierSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS){
 all=beforeCombinedSideText(all,5);
 const b=glacierSideBaseline,ids=new Set(b.scopeIds);assert.equal(b.sourceSha,'11658275e6bf77bb47cc396e8d846f2e42dd8178');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);assert.deepEqual(Object.keys(GLACIER_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(glacierSideDigest(GLACIER_SIDE_QUEST_TEXT),'21d900e801c8a0ffedbf7991daab8e6ddeba32b7b6fa830170cde3ee1192ba78','frozen authored presentation');
 assert.equal(glacierSideDigest(all.map(({nameVi,desc,...q})=>q)),b.mechanics550Sha256,'all550 mechanics');
 assert.equal(glacierSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.main220Sha256,'all220 main text and mechanics');
 assert.equal(glacierSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.outside300SideSha256,'all300 outside side records');
 assert.equal(glacierSideDigest(beforeVillageNpcDialogue(npcs)),b.npc200Sha256,'all200 NPCs and dialogue');assert.equal(glacierSideDigest(WORLD_TRIALS),b.trials110Sha256,'all110 trial rules');
 assert.equal(glacierSideDigest(AREAS),b.areas55Sha256);assert.equal(glacierSideDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 for(const id of ids){assert.deepEqual(Object.keys(GLACIER_SIDE_QUEST_TEXT[id]),['nameVi','desc']);assert.deepEqual(all.find(q=>q.id===id),expectedRows.get(id),'only title/description may change: '+id);}
 return {ids,before:b.before,expected:[...expectedRows.values()]};
}

// Historical goldens remain immutable. Integration may compose this exact
// proven text projection with independently verified regional deltas.
export function beforeGlacierSideText(rows){
 assertGlacierSidePreservation();
 return rows.map(q=>{if(!oldRows.has(q.id))return q;assert.deepEqual(q,expectedRows.get(q.id),'projection requires exact verified glacier row: '+q.id);return oldRows.get(q.id);});
}
