import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {NPCS,CAMPAIGN_QUESTS,WORLD_TRIALS} from '../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {R20_NPC_GROUP_KEYS,r20NpcUnionDigest,r20NpcUnionBefore,r20NpcUnionApproved,r20NpcGroupIds,assertR20NpcUnion,r20NpcViewForR19,r20NpcViewForComponent} from './helpers/r20-npc-union-contract.js';
import {villageNpcBaseline,assertVillageNpcDialoguePreservation,beforeVillageNpcDialogue} from './helpers/village-npc-dialogue-contract.js';
import {assertCommunityNpcPreservation,beforeCommunityNpcDialogue} from './helpers/village-community-npc-contract.js';
import {assertCentralNpcPreservation} from './helpers/r20-central-npc-contract.js';
import {assertNorthSeaNpcPreservation,beforeNorthSeaNpcDialogue} from './helpers/r20-north-sea-npc-contract.js';
import {assertLateNpcDialoguePreservation,beforeLateNpcDialogue} from './helpers/r20-late-realms-npc-contract.js';

const before=r20NpcUnionBefore(),approved=r20NpcUnionApproved(),original=villageNpcBaseline.npcs,quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS];
const groupByKey=Object.fromEntries(approved.components.map(g=>[g.key,g]));
const entryPoints=[['union',n=>assertR20NpcUnion(n)],['R19 view',n=>r20NpcViewForR19(n)],['R19 historical',n=>beforeVillageNpcDialogue(n)],...R20_NPC_GROUP_KEYS.map(key=>[key,n=>r20NpcViewForComponent(key,n)])];
function paths(a,b,p=[]){
 if(JSON.stringify(a)===JSON.stringify(b))return [];
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b))return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>paths(a[k],b[k],[...p,k]));
 return [p.join('.')];
}
const rejectUnchanged=(fn,input)=>{const copy=structuredClone(input);assert.throws(()=>fn(input));assert.deepEqual(input,copy);};

test('R20 union matches the independently derived200 NPC oracle and exactly388 new dialogue leaves',()=>{
 assert.equal(before.source,'3e2439111e1a1b553eff0924642a6793af61d1c9');
 assert.equal(r20NpcUnionDigest(before.npcs),'d4f0686786636c84224c09e657459b4f013c1c31ff1867c337323f39ccb7694a');
 assert.equal(r20NpcUnionDigest(NPCS),'477fdce5097ef76e42eca4d1063f3728dff54f222c9cdd790c1de9000f3cb51f');
 const proof=assertR20NpcUnion(),ids=new Set(proof.ids),expected=before.npcs.flatMap((n,i)=>ids.has(n.id)?[i+'.dialogue.0',i+'.dialogue.1']:[]);
 assert.equal(ids.size,194);assert.equal(expected.length,388);assert.deepEqual(paths(before.npcs,NPCS),expected);
 assert.deepEqual(NPCS.filter(n=>!ids.has(n.id)),before.npcs.filter(n=>!ids.has(n.id)));assert.equal(proof.retainedIds.length,6);
 assert.deepEqual(quests,before.quests);assert.deepEqual(AREAS,before.areas);assert.deepEqual(ENEMIES,before.enemies);assert.deepEqual(WORLD_TRIALS,before.trials);
});

test('R20 to R19 view preserves the four earlier NPCs before the existing eight-line historical proof',()=>{
 const view=r20NpcViewForR19();assert.deepEqual(view,before.npcs);assertVillageNpcDialoguePreservation();
 assert.deepEqual(beforeVillageNpcDialogue(),original);assert.equal(r20NpcUnionDigest(original),'630de20025236b701fba79f555793e11dc6de6fb45d804432bfd3cbbf270b33f');
 const oldIds=new Set(villageNpcBaseline.scopeIds),expected=original.flatMap((n,i)=>oldIds.has(n.id)?[i+'.dialogue.0',i+'.dialogue.1']:[]);
 assert.equal(expected.length,8);assert.deepEqual(paths(original,view),expected);
 for(const id of ['master.npc.village.storyteller','master.npc.altar.witness'])assert.deepEqual(NPCS.find(n=>n.id===id),original.find(n=>n.id===id));
});

for(const key of R20_NPC_GROUP_KEYS)test(key+' view retains its entire reviewed scope and restores only verified siblings plus the R19 four',()=>{
 const input=structuredClone(NPCS),saved=structuredClone(input),group=groupByKey[key],ids=new Set(group.ids),view=r20NpcViewForComponent(key,input);
 const expected=original.map(n=>ids.has(n.id)?{...n,dialogue:group.dialogue[n.id]}:n);assert.deepEqual(view,expected);assert.deepEqual(input,saved);
 assert.deepEqual(r20NpcGroupIds(key),group.ids);assert.equal(paths(original,view).length,group.ids.length*2);
 assert.deepEqual(view.filter(n=>!ids.has(n.id)),original.filter(n=>!ids.has(n.id)));
 for(const id of villageNpcBaseline.scopeIds)assert.deepEqual(view.find(n=>n.id===id),original.find(n=>n.id===id));
});

test('all projections return isolated copies and cannot mutate current or frozen historical catalogs',()=>{
 const input=structuredClone(NPCS),saved=structuredClone(input),old=structuredClone(before),orig=structuredClone(original);
 const views=[r20NpcViewForR19(input),beforeVillageNpcDialogue(input),...R20_NPC_GROUP_KEYS.map(k=>r20NpcViewForComponent(k,input))];
 for(const view of views){view[0].dialogue[0]='caller local';view[0].effects[0].targetId='caller local';view.at(-1).extra='caller local';}
 assert.deepEqual(input,saved);assert.deepEqual(NPCS,saved);assert.deepEqual(r20NpcUnionBefore(),old);assert.deepEqual(original,orig);assert.deepEqual(r20NpcUnionApproved(),approved);
});

for(const key of R20_NPC_GROUP_KEYS)test('every reviewed line in '+key+' must pass before either historical or component projection',()=>{
 const group=groupByKey[key];for(const id of group.ids)for(const line of [0,1]){
  const changed=structuredClone(NPCS);changed.find(n=>n.id===id).dialogue[line]+=' unreviewed';
  rejectUnchanged(n=>r20NpcViewForR19(n),changed);rejectUnchanged(n=>r20NpcViewForComponent(key,n),changed);
 }
});

test('retained R19 and special actors remain guarded rather than becoming a normalization exception',()=>{
 for(const id of approved.retainedIds)for(const line of [0,1]){
  const changed=structuredClone(NPCS);changed.find(n=>n.id===id).dialogue[line]+=' unreviewed';
  for(const [,fn] of entryPoints)rejectUnchanged(fn,changed);
 }
});

test('ordered complete IDs, metadata, nested costs/effects and unknown fields are checked before any projection',()=>{
 const cases=[
  a=>a.reverse(),a=>a.pop(),a=>a.push(structuredClone(a[0])),a=>{a[1]=structuredClone(a[0]);},a=>{a[0].id='master.npc.unapproved';},
  a=>{a[0].nameVi='unreviewed';},a=>a[0].realmGate++,a=>{a[0].areaId='unreviewed';},a=>{a[0].costs.unapproved=1;},a=>{a[0].effects[0].targetId='unreviewed';},
  a=>{a[0].unknownField={retained:true};},a=>{a[0].dialogue.extraField='unreviewed';},a=>{a.extraField='unreviewed';}
 ];
 for(const change of cases){const changed=structuredClone(NPCS);change(changed);for(const [,fn] of entryPoints)rejectUnchanged(fn,changed);}
 const changed=structuredClone(NPCS),proto={unreviewed:true};Object.setPrototypeOf(changed[0],proto);assert.throws(()=>assertR20NpcUnion(changed));assert.equal(Object.getPrototypeOf(changed[0]),proto);
});

test('no entry point accepts stale, already projected or partially reverted current input',()=>{
 const oldInputs=[original,before.npcs,r20NpcViewForR19(),beforeVillageNpcDialogue(),...R20_NPC_GROUP_KEYS.map(k=>r20NpcViewForComponent(k))];
 const partial=structuredClone(NPCS),id=r20NpcGroupIds('central')[0];partial.find(n=>n.id===id).dialogue=structuredClone(original.find(n=>n.id===id).dialogue);oldInputs.push(partial);
 for(const input of oldInputs)for(const [,fn] of entryPoints)rejectUnchanged(fn,input);
});

test('component selection is explicit and rejects unknown, prototype and arbitrary keep-scope values',()=>{
 for(const key of [undefined,null,'','unknown','__proto__','constructor','toString','village',['central'],{group:'central'}]){
  assert.throws(()=>r20NpcViewForComponent(key));assert.throws(()=>r20NpcGroupIds(key));
 }
});

test('all550 legacy and campaign quest fields remain exact through every exposed preservation owner',()=>{
 const owners=[
  q=>assertR20NpcUnion(NPCS,q),q=>r20NpcViewForR19(NPCS,q),q=>assertVillageNpcDialoguePreservation(NPCS,q),
  q=>assertCommunityNpcPreservation(NPCS,q),q=>assertCentralNpcPreservation(NPCS,q),q=>assertNorthSeaNpcPreservation(NPCS,q),q=>assertLateNpcDialoguePreservation(NPCS,q)
 ];
 const changes=[q=>q[0].goal++,q=>{q[0].desc+=' changed';},q=>q[100].rewardStones++,q=>{q[100].targetId='unapproved';},q=>{q[100].prerequisite='unapproved';},q=>{q[100].nameVi+=' changed';},q=>{q[100].unknownField=true;},q=>q.reverse(),q=>q.pop()];
 for(const change of changes){const input=structuredClone(quests);change(input);for(const fn of owners)rejectUnchanged(fn,input);}
});

test('supplied world catalogs cannot be discarded while validating component-specific views',()=>{
 for(const kind of ['areas','enemies','trials']){
  const a=structuredClone(AREAS),e=structuredClone(ENEMIES),t=structuredClone(WORLD_TRIALS);
  if(kind==='areas')a.village.unknownField=true;if(kind==='enemies')Object.values(e)[0].hp++;if(kind==='trials')t[0].timeMs++;
  assert.throws(()=>assertR20NpcUnion(NPCS,quests,a,e,t));assert.throws(()=>r20NpcViewForComponent('late-realms',NPCS,quests,a,e,t));
  assert.throws(()=>assertNorthSeaNpcPreservation(NPCS,quests,a,e,t));assert.throws(()=>assertLateNpcDialoguePreservation(NPCS,quests,t,a,e));
 }
});

const directOwners=[
 ['community',n=>assertCommunityNpcPreservation(n),n=>beforeCommunityNpcDialogue(n)],
 ['central',n=>assertCentralNpcPreservation(n)],
 ['north-sea',n=>assertNorthSeaNpcPreservation(n),n=>beforeNorthSeaNpcDialogue(n)],
 ['late-realms',n=>assertLateNpcDialoguePreservation(n),n=>beforeLateNpcDialogue(n)]
];
for(const [name,...owners] of directOwners)test(name+' direct consumers validate supplied inputs from every sibling scope before normalization',()=>{
 for(const fn of owners){const valid=structuredClone(NPCS),saved=structuredClone(valid);fn(valid);assert.deepEqual(valid,saved);
  for(const id of [...R20_NPC_GROUP_KEYS.map(k=>r20NpcGroupIds(k)[0]),...approved.retainedIds]){const changed=structuredClone(NPCS);changed.find(n=>n.id===id).dialogue[0]+=' unapproved';rejectUnchanged(fn,changed);}
 }
});

test('Tong An historical target comparison validates current authored dialogue and every metadata field first',()=>{
 const id='master.npc.forest.guide',manifest=JSON.parse(fs.readFileSync(new URL('../docs/master-v32/SITE_NPC_TONG_AN_MANIFEST.json',import.meta.url)));
 assert.deepEqual(beforeVillageNpcDialogue(NPCS).find(n=>n.id===id),manifest.target);
 for(const change of [n=>{n.dialogue[0]='unapproved';},n=>{n.assetId='unapproved';},n=>{n.unknownField=true;}]){
  const rows=structuredClone(NPCS);change(rows.find(n=>n.id===id));rejectUnchanged(n=>beforeVillageNpcDialogue(n).find(row=>row.id===id),rows);
 }
});

test('the union guard has no dependency cycle through historical or component contract modules',()=>{
 const files=['r20-npc-union-contract','village-npc-dialogue-contract','village-community-npc-contract','r20-central-npc-contract','r20-north-sea-npc-contract','r20-late-realms-npc-contract'];
 const edges=new Map(files.map(name=>{const text=fs.readFileSync(new URL('./helpers/'+name+'.js',import.meta.url),'utf8');return [name,[...text.matchAll(/from '\.\/([^']+)\.js'/g)].map(m=>m[1]).filter(n=>files.includes(n))];}));
 assert.deepEqual(edges.get('r20-npc-union-contract'),[]);const done=new Set();
 function visit(name,stack=new Set()){assert(!stack.has(name),'Contract dependency cycle');if(done.has(name))return;const next=new Set([...stack,name]);for(const n of edges.get(name))visit(n,next);done.add(name);}
 for(const name of files)visit(name);assert.equal(done.size,6);
});
