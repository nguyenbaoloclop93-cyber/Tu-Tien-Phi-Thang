import {assertAbyssQuestPreservation,beforeAbyssText} from './abyss-story-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';

export const battlefieldBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-battlefield-story-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const battlefieldCatalogDigest=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const priorRows=new Map(battlefieldBaseline.selectedBefore.map(q=>[q.id,q]));
export const beforeBattlefieldText=rows=>beforeAbyssText(rows).map(q=>priorRows.get(q.id)||q);
export function assertBattlefieldQuestPreservation(){
 const before=battlefieldBaseline,all=[...STORY_QUESTS,...CAMPAIGN_QUESTS],ids=new Set(before.scopeIds);
 assert.equal(before.sourceSha,'d331574d9d4f65ea389a4346a2f34c793ec064e2');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,20);
 assert.equal(battlefieldCatalogDigest(all.map(({nameVi,desc,...rest})=>rest)),before.mechanicsSha256,'all550 quest mechanics');
 assertAbyssQuestPreservation();
 assert.equal(battlefieldCatalogDigest(beforeAbyssText(all.filter(q=>!ids.has(q.id)))),before.outsideScopeSha256,'all530 outside-scope records');
 assert.equal(battlefieldCatalogDigest(NPCS),before.npcsSha256,'all200 NPC records and dialogues');
 assert.equal(battlefieldCatalogDigest(all.filter(q=>q.realm<8&&(!q.kind||q.kind==='main'))),before.priorAuthoredFullRowsSha256,'all160 prior authored main records');
 assert.deepEqual(CAMPAIGN_COUNTS,{chapters:11,main:220,side:330,npc:200,areas:55,trials:110});
 for(const previous of before.selectedBefore){const current={...all.find(q=>q.id===previous.id)},original={...previous};delete current.desc;if(previous.kind==='main'){delete current.nameVi;delete original.nameVi;}assert.deepEqual(current,original,previous.id+' allows presentation changes only');}
 return {all,ids,before};
}
