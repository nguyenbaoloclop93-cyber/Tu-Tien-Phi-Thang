import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {assertMountainQuestPreservation,beforeMountainText} from './mountain-story-contract.js';

export const forestBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-forest-story-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const forestCatalogDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
export function assertForestQuestPreservation(){
 const before=forestBaseline,all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],ids=new Set(before.scopeIds);
 assert.equal(before.sourceSha,'151d6f014425cfae7ebb4cde75c60909df7d54c2');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,20);
 assert.equal(forestCatalogDigest(all.map(({nameVi,desc,...rest})=>rest)),before.mechanicsSha256,'all550 quest gameplay and nonpresentation fields');
 // Keep the original R7 baseline. First prove the bounded mountain-only text
 // delta, then project its twenty original rows for the historical comparison.
 assertMountainQuestPreservation();
 assert.equal(forestCatalogDigest(beforeMountainText(all.filter(q=>!ids.has(q.id)))),before.outsideScopeSha256,'all530 R7 outside-forest records with only the separately verified mountain text projected back');
 assert.equal(forestCatalogDigest(beforeVillageNpcDialogue(NPCS)),before.npcsSha256,'all200 NPC records and dialogue');
 assert.equal(forestCatalogDigest(all.filter(q=>q.realm===0&&(!q.kind||q.kind==='main'))),before.villageFullRowsSha256,'all20 authored village records');
 assert.deepEqual(CAMPAIGN_COUNTS,{chapters:11,main:220,side:330,npc:200,areas:55,trials:110});
 for(const previous of before.selectedBefore){
  const current={...all.find(q=>q.id===previous.id)},original={...previous};delete current.desc;
  if(previous.kind==='main'){delete current.nameVi;delete original.nameVi;}
  assert.deepEqual(current,original,previous.id+' permits only the scoped presentation change');
 }
 return {all,ids,before};
}
