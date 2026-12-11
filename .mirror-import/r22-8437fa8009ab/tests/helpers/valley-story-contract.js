import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {assertSevenChapterPreservation,beforeSevenChapterText} from './seven-chapter-contract.js';

export const valleyBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-valley-story-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const valleyCatalogDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const priorRows=new Map(valleyBaseline.selectedBefore.map(q=>[q.id,q]));
export const beforeValleyText=rows=>beforeSevenChapterText(rows).map(q=>priorRows.get(q.id)||q);
export function assertValleyQuestPreservation(){
 const before=valleyBaseline,all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],ids=new Set(before.scopeIds);
 assert.equal(before.sourceSha,'0f146fd28c549493a5b3a6b142d186f956a7ce1d');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,20);
 assert.equal(valleyCatalogDigest(all.map(({nameVi,desc,...rest})=>rest)),before.mechanicsSha256,'all550 quest gameplay and nonpresentation fields');
 assertSevenChapterPreservation();
 assert.equal(valleyCatalogDigest(beforeSevenChapterText(all.filter(q=>!ids.has(q.id)))),before.outsideScopeSha256,'all530 historical outside-valley records after verifying and projecting only the seven later chapters');
 assert.equal(valleyCatalogDigest(beforeVillageNpcDialogue(NPCS)),before.npcsSha256,'all200 NPC records and dialogue');
 assert.equal(valleyCatalogDigest(all.filter(q=>q.realm<3&&(!q.kind||q.kind==='main'))),before.earlier60FullRowsSha256,'all60 authored village, forest and mountain main records');
 assert.deepEqual(CAMPAIGN_COUNTS,{chapters:11,main:220,side:330,npc:200,areas:55,trials:110});
 for(const previous of before.selectedBefore){
  const current={...all.find(q=>q.id===previous.id)},original={...previous};delete current.desc;
  if(previous.kind==='main'){delete current.nameVi;delete original.nameVi;}
  assert.deepEqual(current,original,previous.id+' permits only the scoped presentation change');
 }
 return {all,ids,before};
}
