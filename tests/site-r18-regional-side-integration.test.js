import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {assertR18RegionalPreservation,beforeR18RegionalText,r18RegionalBaseline,r18RegionalDigest} from './helpers/r18-regional-side-contract.js';
import {beforeR17RegionalText,r17RegionalBaseline} from './helpers/r17-regional-side-contract.js';
import {beforeCombinedSideText,combinedSideBaseline} from './helpers/combined-side-story-contract.js';

const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
test('R18 integrates exactly180 reviewed side texts, retains prior150 and all220 main rows, and proves the entire frozen R17 catalog',()=>{
 const proof=assertR18RegionalPreservation();assert.equal(proof.scope_ids.length,180);
 const side=all.filter(q=>q.kind==='side');assert.equal(side.length,330);assert(side.every(q=>q.nameVi&&q.desc));
 assert.equal(new Set(side.map(q=>q.nameVi)).size,330,'all existing side quests have distinct authored titles');
 assert.equal(r18RegionalDigest(proof.restored),r18RegionalBaseline.all550_before_sha256);
 assert.equal(r18RegionalDigest(beforeR18RegionalText(all)),r18RegionalBaseline.all550_before_sha256);
 assert.equal(r18RegionalDigest(beforeR17RegionalText(all)),r17RegionalBaseline.all550_before_sha256);
 assert.equal(r18RegionalDigest(beforeCombinedSideText(all)),combinedSideBaseline.all550_before_sha256);
});
test('R18 exact historical projection retains the requested region and preserves all earlier regional proof boundaries',()=>{
 for(const realm of [0,1,2,3,4,5,6,7,8,9,10]){
  const rows=beforeCombinedSideText(all,realm).filter(q=>q.kind==='side'&&q.desc);
  assert.equal(rows.length,30);assert(rows.every(q=>q.realm===realm));
 }
 for(const realm of [5,6,7,8,9,10]){
  const rows=beforeR18RegionalText(all,realm).filter(q=>q.kind==='side'&&q.desc);
  assert.equal(rows.length,180);assert(rows.every(q=>q.realm<5||q.realm===realm));
 }
});
test('R18 rejects scoped prose, goal, reward, prior text, missing IDs and NPC/trial/area/enemy drift before projection',()=>{
 for(const [id,key,value]of [['master.quest.05.side.01','desc','unreviewed'],['master.quest.06.side.04','goal',99],['master.quest.07.side.27','rewardStones',999],['master.quest.08.side.06','targetId','wrong-npc'],['master.quest.09.side.01','nameVi','unreviewed'],['master.quest.10.side.29','desc','unreviewed'],['master.quest.00.side.01','nameVi','unreviewed'],['master.quest.03.side.01','desc','unreviewed'],['v31.quest.03.01','desc','unreviewed']]){
  assert.throws(()=>assertR18RegionalPreservation(all.map(q=>q.id===id?{...q,[key]:value}:q)));
 }
 assert.throws(()=>assertR18RegionalPreservation(all.slice(1)));
 const npcs=structuredClone(NPCS);npcs[0].dialogue[0]+=' unreviewed';assert.throws(()=>assertR18RegionalPreservation(all,npcs));
 const trials=structuredClone(WORLD_TRIALS);trials[0].rewardStones++;assert.throws(()=>assertR18RegionalPreservation(all,NPCS,trials));
 const areas=structuredClone(AREAS);areas.glacier.name='unreviewed';assert.throws(()=>assertR18RegionalPreservation(all,NPCS,WORLD_TRIALS,areas));
 const enemies=structuredClone(ENEMIES);enemies.marshfrog.hp++;assert.throws(()=>assertR18RegionalPreservation(all,NPCS,WORLD_TRIALS,AREAS,enemies));
 for(const realm of [5,6,7,8,9,10]){const changed={...all.find(q=>q.id===`master.quest.${String(realm).padStart(2,'0')}.side.01`),goal:99};assert.throws(()=>beforeR18RegionalText([changed],realm),/exact reviewed R18 row/);}
});
