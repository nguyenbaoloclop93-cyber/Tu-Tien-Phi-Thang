import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {assertR17RegionalPreservation,beforeR17RegionalText,r17RegionalBaseline,r17RegionalDigest} from './helpers/r17-regional-side-contract.js';
import {beforeCombinedSideText,combinedSideBaseline,combinedSideDigest} from './helpers/combined-side-story-contract.js';
import {beforeR17RegionalCombatJournal} from './helpers/r17-regional-combat-journal-contract.js';
import {completeMountainSideThrough} from './helpers/mountain-side-story-fixture.js';
import {completeValleySideThrough} from './helpers/valley-side-story-fixture.js';
import {completeEmberSideThrough} from './helpers/ember-side-story-fixture.js';

const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
test('R17 adds exactly90 reviewed regional side texts while preserving the complete frozen R16 catalog and prior60 authored side rows',()=>{
 const proof=assertR17RegionalPreservation();assert.equal(proof.scope_ids.length,90);assert.equal(proof.all.filter(q=>q.kind==='side'&&q.desc).length,150);
 assert.equal(r17RegionalDigest(proof.restored),r17RegionalBaseline.all550_before_sha256);
 assert.equal(r17RegionalDigest(beforeR17RegionalText(all)),r17RegionalBaseline.all550_before_sha256);
 assert.equal(combinedSideDigest(beforeCombinedSideText(all)),combinedSideBaseline.all550_before_sha256);
 for(const realm of [0,1,2,3,4])assert.equal(beforeCombinedSideText(all,realm).filter(q=>q.kind==='side'&&q.desc).length,30);
});
test('R17 historical projection rejects scoped text/mechanics, prior prose, NPC, trial, area and enemy drift before normalizing anything',()=>{
 for(const [id,key,value]of [['master.quest.02.side.01','desc','unreviewed'],['master.quest.03.side.04','goal',99],['master.quest.04.side.29','rewardStones',999],['master.quest.00.side.01','nameVi','unreviewed'],['master.quest.05.side.01','nameVi','unreviewed'],['v31.quest.03.01','desc','unreviewed']]){
  const changed=all.map(q=>q.id===id?{...q,[key]:value}:q);assert.throws(()=>assertR17RegionalPreservation(changed));
 }
 const npcs=structuredClone(NPCS);npcs[0].dialogue[0]+=' unreviewed';assert.throws(()=>assertR17RegionalPreservation(all,npcs));
 const trials=structuredClone(WORLD_TRIALS);trials[0].rewardStones++;assert.throws(()=>assertR17RegionalPreservation(all,NPCS,trials));
 const areas=structuredClone(AREAS);areas.mountain.name='unreviewed';assert.throws(()=>assertR17RegionalPreservation(all,NPCS,WORLD_TRIALS,areas));
 const enemies=structuredClone(ENEMIES);enemies.marshfrog.hp++;assert.throws(()=>assertR17RegionalPreservation(all,NPCS,WORLD_TRIALS,AREAS,enemies));
 const changed={...all.find(q=>q.id==='master.quest.02.side.01'),goal:99};assert.throws(()=>beforeR17RegionalText([changed],2),/exact reviewed R17 row/);
});

for(const [region,run]of [['mountain',completeMountainSideThrough],['valley',completeValleySideThrough],['ember',completeEmberSideThrough]]){
 let current;
 const character=()=>current??=run().c;
 test('R17 '+region+' exact optional journal projection removes only the independently measured addition without changing current state',()=>{
  const c=character(),before=structuredClone(c),expected=structuredClone(c);delete expected.journey.lastFight.combatEvents;
  assert.deepEqual(beforeR17RegionalCombatJournal(c,region),expected);assert.deepEqual(c,before);assert.equal(c.journey.lastFight.combatEvents.roots.length,1);
 });
 test('R17 '+region+' journal projection rejects absent/changed/foreign events and leaves unrelated gameplay differences visible',()=>{
  for(const mutate of [c=>{delete c.journey.lastFight.combatEvents;},c=>{c.journey.lastFight.combatEvents.roots[0].cues=[];},c=>{c.id='unreviewed-owner';}]){
   const changed=structuredClone(character());mutate(changed);assert.throws(()=>beforeR17RegionalCombatJournal(changed,region));
  }
  const changed=structuredClone(character());changed.stones=String(BigInt(changed.stones)+1n);const projected=beforeR17RegionalCombatJournal(changed,region);
  assert.equal(projected.stones,changed.stones);assert.notDeepEqual(projected,beforeR17RegionalCombatJournal(character(),region));
  assert.throws(()=>beforeR17RegionalCombatJournal(character(),'unknown'));
 });
}
