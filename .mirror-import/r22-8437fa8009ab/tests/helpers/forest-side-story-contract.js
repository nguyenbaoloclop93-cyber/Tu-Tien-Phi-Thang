import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {FOREST_SIDE_QUEST_TEXT} from '../../dist/game/site-master/forest-side-story-copy.js';
import {beforeCombinedSideText} from './combined-side-story-contract.js';

export const forestSideBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-forest-side-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const forestSideDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const before=new Map(forestSideBaseline.selectedBefore.map(q=>[q.id,q]));
const after=new Map(forestSideBaseline.selectedBefore.map(q=>[q.id,{...q,...FOREST_SIDE_QUEST_TEXT[q.id]}]));

export function assertForestSidePreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],npcs=NPCS){
 all=beforeCombinedSideText(all,1);
 const b=forestSideBaseline,ids=new Set(b.scopeIds);
 assert.equal(b.sourceSHA,'79fd8d2fac41928ad40dfb16e0d96020e7af1234');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,30);
 assert.deepEqual(Object.keys(FOREST_SIDE_QUEST_TEXT),b.scopeIds);
 assert.equal(forestSideDigest(FOREST_SIDE_QUEST_TEXT),b.expectedPresentationSHA256);
 assert.equal(forestSideDigest(all.map(({nameVi,desc,...rest})=>rest)),b.all550MechanicsSHA256,'all550 objective/reward/gate/version records');
 assert.equal(forestSideDigest(all.filter(q=>!ids.has(q.id))),b.outside520FullRowsSHA256,'outside520 full records');
 assert.equal(forestSideDigest(all.filter(q=>!q.kind||q.kind==='main')),b.all220MainRowsSHA256,'all220 authored main rows');
 assert.equal(forestSideDigest(all.filter(q=>q.kind==='side'&&!ids.has(q.id))),b.other300SideSHA256,'other300 full side rows');
 assert.equal(forestSideDigest(beforeVillageNpcDialogue(npcs)),b.all200NPCSHA256,'all200 NPCs and dialogues');
 assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 const selected=all.filter(q=>ids.has(q.id));assert.equal(forestSideDigest(selected),b.expectedSelectedAfterSHA256);
 for(const q of selected){assert.deepEqual(q,after.get(q.id),q.id+' only approved text changes');assert.deepEqual(Object.keys(FOREST_SIDE_QUEST_TEXT[q.id]).sort(),['desc','nameVi']);}
 return {all,ids};
}

// A historical golden may use this only after the full component contract
// passes. It never silently erases an unknown field or a gameplay difference.
export function beforeForestSideText(rows){
 assertForestSidePreservation();
 return rows.map(q=>{if(!before.has(q.id))return q;assert.deepEqual(q,after.get(q.id));return before.get(q.id);});
}
