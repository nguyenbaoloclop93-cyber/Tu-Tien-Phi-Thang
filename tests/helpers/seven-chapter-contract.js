import {beforeVillageNpcDialogue} from './village-npc-dialogue-contract.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,CAMPAIGN_COUNTS} from '../../dist/game/site-master/campaign-catalog.js';
import {EMBER_QUEST_TEXT} from '../../dist/game/site-master/ember-story-copy.js';
import {GLACIER_QUEST_TEXT} from '../../dist/game/site-master/glacier-story-copy.js';
import {SHADOW_QUEST_TEXT} from '../../dist/game/site-master/shadow-story-copy.js';
import {SEA_QUEST_TEXT} from '../../dist/game/site-master/sea-story-copy.js';
import {BATTLEFIELD_QUEST_TEXT} from '../../dist/game/site-master/battlefield-story-copy.js';
import {ABYSS_QUEST_TEXT} from '../../dist/game/site-master/abyss-story-copy.js';
import {ALTAR_QUEST_TEXT} from '../../dist/game/site-master/altar-story-copy.js';
import {beforeCombinedSideText} from './combined-side-story-contract.js';

export const sevenChapterBaseline=JSON.parse(fs.readFileSync(new URL('../fixtures/site-seven-chapter-baseline.json',import.meta.url),'utf8'));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const sevenChapterDigest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(canonical(x))).digest('hex');
export const SEVEN_CHAPTERS=Object.freeze([
 {realm:4,areaId:'ember',text:EMBER_QUEST_TEXT,reward:716},
 {realm:5,areaId:'glacier',text:GLACIER_QUEST_TEXT,reward:820},
 {realm:6,areaId:'shadow',text:SHADOW_QUEST_TEXT,reward:924},
 {realm:7,areaId:'sea',text:SEA_QUEST_TEXT,reward:1028},
 {realm:8,areaId:'battlefield',text:BATTLEFIELD_QUEST_TEXT,reward:1132},
 {realm:9,areaId:'abyss',text:ABYSS_QUEST_TEXT,reward:1236},
 {realm:10,areaId:'altar',text:ALTAR_QUEST_TEXT,reward:1340}
].map(Object.freeze));
const text=Object.freeze(Object.assign({},...SEVEN_CHAPTERS.map(x=>x.text)));
const beforeById=new Map(sevenChapterBaseline.selectedBefore.map(q=>[q.id,q]));
const expectedAfter=new Map(sevenChapterBaseline.selectedBefore.map(q=>[q.id,{...q,...text[q.id]}]));

export function assertSevenChapterPreservation(all=[...STORY_QUESTS,...CAMPAIGN_QUESTS]){
 all=beforeCombinedSideText(all);
 const b=sevenChapterBaseline,ids=new Set(b.scopeIds);
 assert.equal(b.sourceSHA,'96b8ca5da6478d6d5e6e5f7d7682f432ba142e2c');
 assert.equal(b.parallelSourceSHA,'2c8a455dda7c9c590705b5efe3faf4eecd0487d6');
 assert.equal(all.length,550);assert.equal(new Set(all.map(q=>q.id)).size,550);assert.equal(ids.size,140);
 assert.deepEqual(Object.keys(text),b.scopeIds);
 assert.equal(sevenChapterDigest(text),b.expectedPresentationSHA256,'exact existing seven-module presentation payload');
 assert.equal(sevenChapterDigest(all.map(({nameVi,desc,...rest})=>rest)),b.all550MechanicsSHA256,'all550 gameplay records retained');
 assert.equal(sevenChapterDigest(all.filter(q=>!ids.has(q.id))),b.outside410FullRowsSHA256,'all410 outside records retained');
 assert.equal(sevenChapterDigest(all.filter(q=>q.realm<4&&(!q.kind||q.kind==='main'))),b.prior80MainRowsSHA256,'prior80 main texts including our reviewed Valley20 retained');
 assert.equal(sevenChapterDigest(beforeVillageNpcDialogue(NPCS)),b.npc200SHA256,'all200 NPCs/dialogues retained');
 assert.deepEqual(CAMPAIGN_COUNTS,b.counts);
 const selected=all.filter(q=>ids.has(q.id));
 assert.equal(sevenChapterDigest(selected),b.expectedSelectedAfterSHA256,'exact140 bounded text deltas and their unchanged mechanics');
 for(const q of selected){
  assert.deepEqual(q,expectedAfter.get(q.id),q.id+' changes only its approved text');
  assert.deepEqual(Object.keys(text[q.id]).sort(),q.kind?['desc','nameVi']:['desc']);
 }
 return {all,ids,before:b};
}

// Verify the complete new delta before projecting only these140 records into
// an older text golden. Even a modified subset cannot be silently normalized.
export function beforeSevenChapterText(rows){
 assertSevenChapterPreservation();
 return beforeCombinedSideText(rows).map(q=>{if(!beforeById.has(q.id))return q;assert.deepEqual(q,expectedAfter.get(q.id),'projection requires the exact verified record '+q.id);return beforeById.get(q.id);});
}
