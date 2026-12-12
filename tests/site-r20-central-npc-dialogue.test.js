import {asR22Trace} from './helpers/r22-version.js';
import {r20NpcViewForComponent} from './helpers/r20-npc-union-contract.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {NPCS,NPC_BY_ID,CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign-catalog.js';
import {STORY_QUESTS} from '../dist/game/site-master/story.js';
import {talkToNpc} from '../dist/game/site-master/campaign.js';
import {visit,startBattle} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {readSave,previewImport} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {campaignControls,campaignPanel} from '../dist/ui/campaign-views.js';
import {artForMaster,masterArtThumb} from '../dist/ui/master-art.js';
import {NPC_PORTRAITS} from '../dist/ui/npc-portrait-map.js';
import {beforeVillagePortraitArtRows} from './helpers/r21-village-portrait-contract.js';
import {CENTRAL_IDS,CENTRAL_REGIONS,centralCharacter,centralWriter,centralTrace} from './helpers/r20-central-npc-fixture.js';
import {centralBaseline as b,centralBefore as before,centralDigest,CENTRAL_DIALOGUE,CENTRAL_MODULES,assertCentralNpcPreservation,projectCentralDialogueHtml} from './helpers/r20-central-npc-contract.js';

const pinStore={ids:()=>[]},allQuests=[...STORY_QUESTS,...CAMPAIGN_QUESTS],oldById=new Map(before.npcs.map(n=>[n.id,n])),traces=new Map();
const trace=id=>{if(!traces.has(id))traces.set(id,centralTrace(id));return traces.get(id);};

test('central72 catalog changes exactly144 dialogue strings and preserves128other NPCs plus200metadata/full550quests',()=>{
 assert.deepEqual(assertCentralNpcPreservation().ids,CENTRAL_IDS);assert.equal(new Set(Object.values(CENTRAL_DIALOGUE).flat()).size,144);
 assert.equal(before.npcs.length,200);assert.equal(before.quests.length,550);assert.equal(before.traces.length,72);assert.equal(before.traces.reduce((n,t)=>n+t.states.length,0),432);
 const componentView=r20NpcViewForComponent('central',NPCS);
 let changes=0;for(let i=0;i<200;i++)for(let line=0;line<2;line++)if(before.npcs[i].dialogue[line]!==componentView[i].dialogue[line])changes++;
 assert.equal(changes,144);assert.equal(centralDigest(before.npcs),b.npcsSHA256);assert.equal(centralDigest(before.quests),b.questsSHA256);
});

test('four regional wrappers are pure and immutable, preserve metadata and ignore all foreign/prototype IDs',()=>{
 for(const {region,text,apply} of CENTRAL_MODULES){
  assert(Object.isFrozen(text));assert.equal(Object.keys(text).length,18);
  for(const [id,lines] of Object.entries(text)){
   assert(id.startsWith('master.npc.'+region+'.'));assert(Object.isFrozen(lines));assert.equal(lines.length,2);
   const input=structuredClone(oldById.get(id)),original=structuredClone(input),out=apply(input);assert.deepEqual(input,original);assert.deepEqual(out,{...input,dialogue:lines});assert(Object.isFrozen(out));assert.throws(()=>out.dialogue.push('unreviewed'));
  }
  for(const id of ['unknown','toString','constructor','__proto__',...before.npcs.filter(n=>!Object.hasOwn(text,n.id)).map(n=>n.id)]){const input={id,dialogue:['keep']};assert.strictEqual(apply(input),input);}
 }
});

test('central catalog guard refuses unreviewed dialogue, metadata, missing IDs, outside records and any full quest change',()=>{
 for(const mutate of [
  rows=>rows.find(n=>n.id==='master.npc.forest.guide').dialogue[0]+=' unreviewed',
  rows=>rows.find(n=>n.id==='master.npc.ember.elder').dialogue[1]+=' unreviewed',
  rows=>rows.find(n=>n.id==='master.npc.valley.smith').costs.newCost=1,
  rows=>rows.find(n=>n.id==='master.npc.mountain.herbalist').areaId='village',
  rows=>rows.find(n=>n.id==='master.npc.forest.guide').portrait='unapproved',
  rows=>rows.find(n=>n.id==='master.npc.village.storyteller').dialogue[0]+=' unreviewed',
  rows=>rows.pop(),rows=>rows.reverse()
 ]){const rows=structuredClone(NPCS);mutate(rows);const original=structuredClone(rows);assert.throws(()=>assertCentralNpcPreservation(rows));assert.deepEqual(rows,original);}
 for(const mutate of [rows=>rows[100].rewardStones++,rows=>rows[100].goal++,rows=>rows[100].targetId='unknown',rows=>rows[100].desc='unreviewed',rows=>rows[100].unreviewedField=true]){const rows=structuredClone(allQuests);mutate(rows);assert.equal(rows.length,550);assert.throws(()=>assertCentralNpcPreservation(NPCS,rows),/All550 full quest/);}
});

test('editorial dossier binds all144 literal lines to their actual NPC role, location and existing quest anchors',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../docs/master-v32/evidence/r20-central/EDITORIAL_DOSSIER.json',import.meta.url)));
 assert.equal(d.baseSha,b.source);assert.equal(d.entries.length,72);assert.equal(d.authorReview.reviewedStrings,144);assert.equal(d.payloadSha256,centralDigest(CENTRAL_DIALOGUE));
 for(const e of d.entries){const npc=oldById.get(e.id);assert.equal(e.name,npc.nameVi);assert.equal(e.role,npc.role);assert.equal(e.areaId,npc.areaId);assert.deepEqual(e.before,npc.dialogue);assert.deepEqual(e.after,CENTRAL_DIALOGUE[e.id]);assert.equal(e.lineReview.length,2);
  for(const a of e.questAnchors){const q=before.quests.find(q=>q.id===a.id);assert(q);assert.equal(a.event,q.event);assert.equal(a.targetId,q.targetId);assert.equal(a.goal,q.goal);assert.equal(a.desc,q.desc);}
 }
 for(const m of d.modules)assert.equal(centralDigest(fs.readFileSync(new URL('../'+m.path,import.meta.url))),m.sha256);
});

test('Tong An retains all metadata and his exact portrait, while all199other NPC renderers retain the historical golden',()=>{
 const id='master.npc.forest.guide',old=oldById.get(id),npc=NPC_BY_ID[id],{dialogue:oldLines,...oldMetadata}=old,{dialogue:newLines,...metadata}=npc;
 assert.deepEqual(metadata,oldMetadata);assert.notDeepEqual(newLines,oldLines);
 const artBaseline=JSON.parse(fs.readFileSync(new URL('./fixtures/npc-tong-an-art-baseline.json',import.meta.url))),manifest=JSON.parse(fs.readFileSync(new URL('../docs/master-v32/SITE_NPC_TONG_AN_MANIFEST.json',import.meta.url)));
 const {dialogue:manifestLines,...manifestMetadata}=manifest.target;assert.deepEqual(metadata,manifestMetadata);
 const {preferredImage,...shared}=artForMaster('npc',id);assert.deepEqual(shared,artBaseline.target.art);assert.deepEqual(preferredImage,{assetId:'npc:'+id,type:'image',path:'./assets/npc/tong-an-v1.webp',width:256,height:256,sharing:'exact_npc',shared:false});
 assert.equal(NPC_PORTRAITS[id].path,'./assets/npc/tong-an-v1.webp');
 const others=beforeVillagePortraitArtRows(NPCS.filter(n=>n.id!==id).map(n=>({id:n.id,art:artForMaster('npc',n.id),html:masterArtThumb('npc',n.id,80)})));assert.equal(others.length,199);assert.equal(centralDigest(others),artBaseline.other_199_npc_renderer_sha256);
});

for(const id of CENTRAL_IDS)test('canonical central dialogue trace preserves complete gameplay/reader/renderer contract for '+id,async()=>{
 const out=await trace(id),baseline=before.traces.find(t=>t.npcId===id);assert.deepEqual(asR22Trace(projectCentralDialogueHtml(out)),baseline);
 assert.equal(out.writes,3);assert.equal(out.states.length,6);assert.equal(out.dialogs.length,2);
 for(const state of out.states){assert.deepEqual(readSave(state.row.current),state.row.current);assert.deepEqual(readSave(state.row.backup),state.row.backup);assert.deepEqual(previewImport(JSON.stringify(state.row)).character,state.row.current);}
 assert.deepEqual(out.states[0].row,out.states[1].row);assert.deepEqual(out.states[4].row,out.states[5].row);
 const afterVisit=out.states[2].row.current,afterTalk=out.states[3].row.current,repeat=out.states[4].row.current;
 assert.equal(afterTalk.missions.campaign.npcs[id],true);assert.deepEqual(afterTalk,repeat);assert.equal(afterTalk.rng,afterVisit.rng);assert.equal(afterTalk.stones,afterVisit.stones);assert.deepEqual(afterTalk.inventory,afterVisit.inventory);assert.deepEqual(afterTalk.extensionForFuture,{centralNpc:['keep',id,8,3]});
});

for(const region of CENTRAL_REGIONS)test('active battle in '+region+' refuses direct and actual UI talk without committing a draft',async()=>{
 const id='master.npc.'+region+'.guide',c=centralCharacter(id),npc=NPC_BY_ID[id];visit(c,npc.areaId,c.lastAt);startBattle(c,AREAS[npc.areaId].enemies[0],c.lastAt);assert.deepEqual(readSave(c),c);
 const original=structuredClone(c);assert.throws(()=>talkToNpc(c,id,c.lastAt),/kết thúc trận/);assert.deepEqual(c,original);
 const w=centralWriter(c);await w.edit(c.id,()=>{});let live=w.row.current;const row=w.row;
 const ui=campaignControls({ctx:{masterRealm:npc.realm},get:()=>live,mutate:async fn=>{const out=await settleSlot(w.edit,c.id,live.lastAt,false,fn);live=out.c;return out.value.result;},refresh(){},show(){},notify(){},go(){},pinStore});
 await assert.rejects(()=>ui.handle('campaignTalk:'+id),/kết thúc trận/);assert.deepEqual(w.row,row);assert.deepEqual(live,row.current);
 const saved=structuredClone(live),html=campaignPanel(live,{masterRealm:npc.realm,questPinStore:pinStore});assert(html.includes('data-act="campaignTalk:'+id+'" disabled'));assert.deepEqual(live,saved);
});

test('all72 canonical dialogue results are copied and repeated talk cannot grant currency/items/RNG or alter the reviewed catalog',()=>{
 for(const id of CENTRAL_IDS){const c=centralCharacter(id),npc=NPC_BY_ID[id];visit(c,npc.areaId,c.lastAt);const reply=talkToNpc(c,id,c.lastAt),once=structuredClone(c);assert.deepEqual(reply,{id,name:npc.nameVi,dialogue:CENTRAL_DIALOGUE[id]});assert.notStrictEqual(reply.dialogue,npc.dialogue);reply.dialogue[0]='caller-local';assert.deepEqual(npc.dialogue,CENTRAL_DIALOGUE[id]);talkToNpc(c,id,c.lastAt);assert.deepEqual(c,once);assert.deepEqual(readSave(c),c);}
});

test('presentation-only trace projection rejects unknown or altered dialogue and retains unrelated gameplay tampering',async()=>{
 const id='master.npc.forest.guide',out=await trace(id),baseline=before.traces.find(t=>t.npcId===id);
 const unknown=structuredClone(out);unknown.npcId='master.npc.village.guide';assert.throws(()=>projectCentralDialogueHtml(unknown));
 const text=structuredClone(out);text.dialogs[0].html=text.dialogs[0].html.replace(CENTRAL_DIALOGUE[id][0],'unreviewed');assert.throws(()=>projectCentralDialogueHtml(text));
 const state=structuredClone(out);state.states[3].row.current.stones=String(BigInt(state.states[3].row.current.stones)+1n);const projected=projectCentralDialogueHtml(state);assert.notDeepEqual(projected,baseline);assert.equal(projected.states[3].row.current.stones,state.states[3].row.current.stones);
 const field=structuredClone(out);field.states[3].row.current.unreviewedField=true;assert.equal(projectCentralDialogueHtml(field).states[3].row.current.unreviewedField,true);
});
