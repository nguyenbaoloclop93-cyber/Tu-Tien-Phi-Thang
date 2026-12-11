import {r20NpcViewForR19} from './helpers/r20-npc-union-contract.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {NPCS,CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {villageNpcBaseline as before,villageNpcDigest,assertVillageNpcDialoguePreservation,beforeVillageNpcDialogue} from './helpers/village-npc-dialogue-contract.js';

const all=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
const scope=new Set(before.scopeIds);
function changedPaths(a,b,path=[]){
 if(JSON.stringify(a)===JSON.stringify(b))return [];
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b))return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(key=>changedPaths(a[key],b[key],[...path,key]));
 return [path.join('.')];
}

test('R19 projection binds the immutable independent200NPC fixture and changes exactly the eight reviewed dialogue leaves',()=>{
 const text=fs.readFileSync(new URL('./fixtures/site-village-npc-dialogue-baseline.json',import.meta.url),'utf8');
 assert.equal(villageNpcDigest(text),'d86bd4e80695d28948484739d36e190d85df8ab1a2e4b07fe2dabb69f6ef28ec');
 assert.equal(before.sourceSha,'1ac28e46f4c8b240be152f6d707aeabfe72e4a6f');
 assert.equal(villageNpcDigest(before.npcs),'630de20025236b701fba79f555793e11dc6de6fb45d804432bfd3cbbf270b33f');
 const expected=before.npcs.flatMap((npc,index)=>scope.has(npc.id)?[index+'.dialogue.0',index+'.dialogue.1']:[]);
 const r19View=r20NpcViewForR19(NPCS);
 assert.equal(expected.length,8);assert.deepEqual(changedPaths(before.npcs,r19View),expected);
 assert.deepEqual(r19View.filter(npc=>!scope.has(npc.id)),before.npcs.filter(npc=>!scope.has(npc.id)));
 assert.equal(villageNpcDigest(all),before.all550QuestRecordsSha256);
 assert.deepEqual(beforeVillageNpcDialogue(),before.npcs);
});

test('historical normalization returns an isolated catalog and never alters live rows or the immutable prior catalog',()=>{
 const input=structuredClone(NPCS),original=structuredClone(input),baseline=structuredClone(before.npcs);
 const projected=beforeVillageNpcDialogue(input);
 assert.deepEqual(input,original);assert.deepEqual(projected,baseline);
 projected[0].dialogue[0]='caller-local old dialogue';
 projected[0].effects[0].targetId='caller-local target';
 projected.find(npc=>npc.id==='master.npc.forest.guide').dialogue[0]='caller-local outside dialogue';
 assert.deepEqual(input,original);assert.deepEqual(NPCS,original);assert.deepEqual(before.npcs,baseline);
 assert.deepEqual(beforeVillageNpcDialogue(input),baseline);
});

test('normalization refuses stale or twice-projected input, reordered or duplicate IDs, added NPCs and unknown fields',()=>{
 assert.throws(()=>beforeVillageNpcDialogue(before.npcs));
 assert.throws(()=>beforeVillageNpcDialogue(beforeVillageNpcDialogue()));
 for(const mutate of [
  rows=>rows.reverse(),
  rows=>rows[1].id=rows[0].id,
  rows=>rows.pop(),
  rows=>rows.push({...rows[0],id:'master.npc.unapproved'}),
  rows=>rows[0].unreviewedField={effect:'unapproved'},
  rows=>rows.find(npc=>npc.id==='master.npc.forest.guide').unreviewedField=true
 ]){
  const rows=structuredClone(NPCS);mutate(rows);const unchanged=structuredClone(rows);
  assert.throws(()=>beforeVillageNpcDialogue(rows));assert.deepEqual(rows,unchanged);
 }
});

test('every authored dialogue line and all196 outside dialogues remain guarded before historical normalization',()=>{
 for(const id of before.scopeIds)for(const line of [0,1]){
  const rows=structuredClone(NPCS);rows.find(npc=>npc.id===id).dialogue[line]+=' unreviewed';
  assert.throws(()=>beforeVillageNpcDialogue(rows),/Only two exact dialogue lines/);
 }
 const rows=structuredClone(NPCS);rows.find(npc=>npc.id==='master.npc.altar.witness').dialogue[0]+=' unreviewed';
 assert.throws(()=>beforeVillageNpcDialogue(rows),/All196otherNPC/);
});

test('NPC projection keeps the entire550quest guard, including presentation, objective, prerequisite, reward and unknown fields',()=>{
 for(const mutate of [
  rows=>rows[100].goal++,
  rows=>rows[100].rewardStones++,
  rows=>rows[100].targetId='master.npc.unapproved',
  rows=>rows[100].prerequisite='unapproved',
  rows=>rows[100].nameVi+=' unreviewed',
  rows=>rows[100].desc='unreviewed',
  rows=>rows[100].unreviewedField=true
 ]){
  const rows=structuredClone(all);mutate(rows);const original=structuredClone(rows);
  assert.equal(rows.length,550);assert.throws(()=>assertVillageNpcDialoguePreservation(NPCS,rows),/All550quest/);assert.deepEqual(rows,original);
 }
});

const parameterizedConsumers=[
 ['abyss-side-story-contract','assertAbyssSidePreservation'],
 ['altar-side-story-contract','assertAltarSidePreservation'],
 ['battlefield-side-story-contract','assertBattlefieldSidePreservation'],
 ['combined-side-story-contract','assertCombinedSidePreservation'],
 ['ember-side-story-contract','assertEmberSidePreservation'],
 ['forest-side-story-contract','assertForestSidePreservation'],
 ['glacier-side-story-contract','assertGlacierSidePreservation'],
 ['mountain-side-story-contract','assertMountainSidePreservation'],
 ['r17-regional-side-contract','assertR17RegionalPreservation'],
 ['r18-regional-side-contract','assertR18RegionalPreservation'],
 ['sea-side-story-contract','assertSeaSidePreservation'],
 ['shadow-side-story-contract','assertShadowSidePreservation'],
 ['valley-side-story-contract','assertValleySidePreservation']
];
for(const [module,name] of parameterizedConsumers)test(name+' retains supplied-NPC tamper detection after the exact historical projection',async()=>{
 const contract=(await import('./helpers/'+module+'.js'))[name];
 const rows=structuredClone(NPCS),unchanged=structuredClone(rows);contract(all,rows);assert.deepEqual(rows,unchanged);
 for(const mutate of [
  npcs=>npcs.find(npc=>npc.id==='master.npc.village.guide').dialogue[0]+=' unreviewed',
  npcs=>npcs.find(npc=>npc.id==='master.npc.forest.guide').dialogue[0]+=' unreviewed',
  npcs=>npcs[0].effects[0].targetId='unapproved'
 ]){
  const altered=structuredClone(NPCS);mutate(altered);const original=structuredClone(altered);
  assert.throws(()=>contract(all,altered));assert.deepEqual(altered,original);
 }
});
