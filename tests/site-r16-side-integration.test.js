import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';
import {assertCombinedSidePreservation,beforeCombinedSideText,combinedSideBaseline,combinedSideDigest} from './helpers/combined-side-story-contract.js';
import {completeVillageSideThrough} from './helpers/village-side-story-fixture.js';
import {beforeVillageCombatJournal} from './helpers/r16-village-combat-journal-contract.js';

const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
test('the complete60 side-text integration equals its independently captured R15 baseline except the exact reviewed names and descriptions',()=>{
 const proof=assertCombinedSidePreservation();assert.equal(proof.scope_ids.length,60);
 assert.equal(proof.all.filter(q=>q.kind==='side'&&q.desc).length,60,'R16 text remains exact after independently verified R17 projection');
 assert.equal(combinedSideDigest(proof.restored),combinedSideBaseline.all550_before_sha256);
 assert.equal(combinedSideDigest(beforeCombinedSideText(all)),combinedSideBaseline.all550_before_sha256);
});
test('combined side projection refuses unknown text, reward, objective, non-side, NPC or trial drift before any historical golden normalization',()=>{
 for(const [id,key,value] of [['master.quest.00.side.01','desc','unreviewed'],['master.quest.01.side.01','rewardStones',999],['master.quest.01.side.03','goal',3],['master.quest.02.side.01','nameVi','unreviewed'],['v31.quest.03.01','desc','unreviewed']]){
  const changed=all.map(q=>q.id===id?{...q,[key]:value}:q);assert.throws(()=>assertCombinedSidePreservation(changed));
 }
 const npcs=structuredClone(NPCS);npcs[0].dialogue[0]+=' unreviewed';assert.throws(()=>assertCombinedSidePreservation(all,npcs));
 const trials=structuredClone(WORLD_TRIALS);trials[0].rewardStones++;assert.throws(()=>assertCombinedSidePreservation(all,NPCS,trials));
 assert.throws(()=>beforeCombinedSideText([{...all.find(q=>q.id==='master.quest.00.side.01'),goal:2}]),/projection requires/);
});

let canonicalVillage;
const completedVillage=()=>canonicalVillage??=completeVillageSideThrough().c;
test('the old whole-state oracle projection removes exactly its validated new completed-fight journal and never mutates current state',()=>{
 const c=completedVillage(),before=structuredClone(c),out=beforeVillageCombatJournal(c),expected=structuredClone(c);
 delete expected.journey.lastFight.combatEvents;assert.deepEqual(out,expected);assert.deepEqual(c,before);
 assert.equal(c.journey.lastFight.combatEvents.roots.length,4);
});
test('the optional journal projection rejects missing, changed or foreign-owner events and preserves all unrelated gameplay fields',()=>{
 for(const mutate of [c=>{delete c.journey.lastFight.combatEvents;},c=>{c.journey.lastFight.combatEvents.roots[0].cues=[];},c=>{c.id='unreviewed-owner';}]){
  const changed=structuredClone(completedVillage());mutate(changed);assert.throws(()=>beforeVillageCombatJournal(changed));
 }
 const changed=structuredClone(completedVillage());changed.stones=String(BigInt(changed.stones)+1n);
 const projected=beforeVillageCombatJournal(changed);assert.equal(projected.stones,changed.stones);assert.notDeepEqual(projected,beforeVillageCombatJournal(completedVillage()));
});
