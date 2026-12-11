import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {assertForestQuestPreservation,forestBaseline} from './forest-story-contract.js';
import {beforeMountainText} from './mountain-story-contract.js';

export const villageBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-village-story-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const catalogDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
export function assertVillageQuestPreservation(historicalCampaignHash){
 const before=villageBaseline,all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],ids=new Set(before.scopeIds);
 assert.equal(before.sourceSha,'82b8fcff64d3471c345629e52e1b2ed14b33722a');
 if(historicalCampaignHash)assert.equal(before.sourceHashes['dist/game/site-master/campaign-catalog.js'],historicalCampaignHash,'baseline belongs to the unchanged historical campaign source');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,20);
 assert.equal(catalogDigest(all.map(({nameVi,desc,...rest})=>rest)),before.mechanicsSha256,'all550 quest gameplay and other nonpresentation fields');
 // Preserve the immutable R6 golden. Project only the separately verified
 // forest and mountain presentation deltas after their strict scoped checks.
 assertForestQuestPreservation();
 const forestBefore=new Map(forestBaseline.selectedBefore.map(q=>[q.id,q]));
 const historicalOutside=beforeMountainText(all.filter(q=>!ids.has(q.id))).map(q=>forestBefore.get(q.id)||q);
 assert.equal(catalogDigest(historicalOutside),before.outsideScopeSha256,'R6 outside-scope full records with only verified forest/mountain text projected back');
 assert.equal(catalogDigest(beforeVillageNpcDialogue(NPCS)),before.npcsSha256,'all200 NPC records and dialogue');
 assert.deepEqual(CAMPAIGN_COUNTS,{chapters:11,main:220,side:330,npc:200,areas:55,trials:110});
 for(const previous of before.selectedBefore){
  const current={...all.find(q=>q.id===previous.id)},original={...previous};delete current.desc;
  if(previous.kind==='main'){delete current.nameVi;delete original.nameVi;}
  assert.deepEqual(current,original,previous.id+' allows only the scoped presentation change');
 }
 return {all,ids,before};
}
