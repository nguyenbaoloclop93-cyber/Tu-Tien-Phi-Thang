import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {assertValleyQuestPreservation,beforeValleyText} from './valley-story-contract.js';

export const mountainBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-mountain-story-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const mountainCatalogDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const priorRows=new Map(mountainBaseline.selectedBefore.map(q=>[q.id,q]));
// The pre-mountain snapshot also predates valley text. Project that later
// bounded delta only after assertMountainQuestPreservation verifies it below.
export const beforeMountainText=rows=>beforeValleyText(rows).map(q=>priorRows.get(q.id)||q);
export function assertMountainQuestPreservation(){
 const before=mountainBaseline,all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],ids=new Set(before.scopeIds);
 assert.equal(before.sourceSha,'639bf1bb33b389aabd010ee3496f1664efd57bc2');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,20);
 assert.equal(mountainCatalogDigest(all.map(({nameVi,desc,...rest})=>rest)),before.mechanicsSha256,'all550 quest gameplay and nonpresentation fields');
 assertValleyQuestPreservation();
 assert.equal(mountainCatalogDigest(beforeValleyText(all.filter(q=>!ids.has(q.id)))),before.outsideScopeSha256,'all530 original outside-mountain records with only the verified valley text projected back');
 assert.equal(mountainCatalogDigest(NPCS),before.npcsSha256,'all200 NPC records and dialogue');
 assert.equal(mountainCatalogDigest(all.filter(q=>q.realm<2&&(!q.kind||q.kind==='main'))),before.earlier40FullRowsSha256,'all40 authored village and forest main records');
 assert.deepEqual(CAMPAIGN_COUNTS,{chapters:11,main:220,side:330,npc:200,areas:55,trials:110});
 for(const previous of before.selectedBefore){
  const current={...all.find(q=>q.id===previous.id)},original={...previous};delete current.desc;
  if(previous.kind==='main'){delete current.nameVi;delete original.nameVi;}
  assert.deepEqual(current,original,previous.id+' permits only the scoped presentation change');
 }
 return {all,ids,before};
}
