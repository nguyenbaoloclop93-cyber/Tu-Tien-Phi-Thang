import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../../dist/game/world.js';
import {SHADOW_SIDE_QUEST_TEXT} from '../../dist/game/site-master/shadow-side-story-copy.js';
import {beforeCombinedSideText} from './combined-side-story-contract.js';

export const shadowSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-shadow-side-baseline.json',import.meta.url),'utf8'));
export const shadowSideDigest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const oldRows=new Map(shadowSideBaseline.before.map(q=>[q.id,q]));
const expectedRows=new Map(shadowSideBaseline.before.map(q=>[q.id,{...q,...SHADOW_SIDE_QUEST_TEXT[q.id]}]));

export function assertShadowSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS){
 all=beforeCombinedSideText(all,6);
 const b=shadowSideBaseline,ids=new Set(b.scopeIds);assert.equal(b.sourceSha,'11658275e6bf77bb47cc396e8d846f2e42dd8178');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);assert.deepEqual(Object.keys(SHADOW_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(shadowSideDigest(SHADOW_SIDE_QUEST_TEXT),'f1c702b0ddb38408d9d74afc91bf042bcd5651b52d2585d589b648249104269f','frozen authored presentation');
 assert.equal(shadowSideDigest(all.map(({nameVi,desc,...q})=>q)),b.mechanics550Sha256,'all550 mechanics');
 assert.equal(shadowSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.main220Sha256,'all220 main text and mechanics');
 assert.equal(shadowSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.outside300SideSha256,'all300 outside side records');
 assert.equal(shadowSideDigest(beforeVillageNpcDialogue(npcs)),b.npc200Sha256,'all200 NPCs and dialogue');assert.equal(shadowSideDigest(WORLD_TRIALS),b.trials110Sha256,'all110 trial rules');
 assert.equal(shadowSideDigest(AREAS),b.areas55Sha256);assert.equal(shadowSideDigest(ENEMIES),b.enemies300Sha256);assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 for(const id of ids){assert.deepEqual(Object.keys(SHADOW_SIDE_QUEST_TEXT[id]),['nameVi','desc']);assert.deepEqual(all.find(q=>q.id===id),expectedRows.get(id),'only title/description may change: '+id);}
 return {ids,before:b.before,expected:[...expectedRows.values()]};
}

// Historical goldens remain immutable. Integration may compose this exact
// proven text projection with independently verified regional deltas.
export function beforeShadowSideText(rows){
 assertShadowSidePreservation();
 return rows.map(q=>{if(!oldRows.has(q.id))return q;assert.deepEqual(q,expectedRows.get(q.id),'projection requires exact verified shadow row: '+q.id);return oldRows.get(q.id);});
}
