import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/game/engine.js';
import {readSave} from '../dist/game/storage.js';
import {stats} from '../dist/game/stats.js';
import {talkToNpc} from '../dist/game/site-master/campaign.js';
import {NPCS,NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS} from '../dist/game/world.js';
import {NPC_PORTRAITS} from '../dist/ui/npc-portrait-map.js';
import {artForMaster} from '../dist/ui/master-art.js';
import {campaignContent} from '../dist/ui/views.js';
import {campaignControls} from '../dist/ui/campaign-views.js';
import {NPC_NOTEBOOK_PAGE_SIZE,seenNpcEntries,npcNotebookSnapshot,npcNotebookView,handleNpcNotebookCommand,npcNotebookControls} from '../dist/ui/npc-notebook.js';

const T=1796876400000,storyteller='master.npc.village.storyteller';
const make=()=>createCharacter({name:'Sổ tay QA',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'npc-notebook'},T);
const command=(c,action,choice)=>action+':'+encodeURIComponent(c.id)+':'+choice;
const freeze=value=>{if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);Object.values(value).forEach(freeze);}return value;};
const assets=c=>({stones:c.stones,qi:c.qi,inventory:c.inventory,trades:c.trades,rng:c.rng,stage:c.stage,realmLevel:c.realmLevel,dao:c.dao});
function populated(){
 // Capacity fixture only: stage/location are provisioned. Every positive seen
 // marker is still written by the existing talk owner; this is not progression.
 const c=make();c.stage=40;c.realmLevel=60;c.training=false;c.autoBreak=false;
 for(const npc of NPCS){c.journey.area=npc.areaId;talkToNpc(c,npc.id,T);}
 c.journey.area='village';c.hp=stats(c).hp;c.journey.mp=stats(c).mana;
 return readSave(c);
}

test('fresh and uninitialized campaign renders an empty notebook without revealing NPCs or creating roots',()=>{
 const c=freeze(make()),ctx=freeze({}),before=JSON.stringify(c);
 assert.equal(c.missions.campaign,undefined);assert.deepEqual(seenNpcEntries(c),[]);
 const html=npcNotebookView(c,ctx);assert.match(html,/0 người đã trò chuyện/);
 assert.doesNotMatch(html,/data-notebook-npc=|campaignNotebook|<img/);
 for(const npc of NPCS)assert(!html.includes(npc.id)&&!html.includes(npc.nameVi));
 const panel=campaignContent(c,ctx);assert.match(panel,/data-npc-notebook/);assert.match(panel,/campaignInit/);
 assert.equal(JSON.stringify(c),before);assert.deepEqual(ctx,{});
 assert.equal(npcNotebookView(null),'');assert.deepEqual(seenNpcEntries(null),[]);
});

test('actual campaign talk reveals only its NPC; rereading and repeated talk add no rewards or RNG',async()=>{
 let live=make(),writes=0,dialogue='';const ctx={},before=structuredClone(assets(live));
 const ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const draft=structuredClone(live);fn(draft,T);live=readSave(draft);writes++;},refresh(){},show:html=>{dialogue=html;},notify(){},go(){}});
 assert.equal(await ui.handle('campaignTalk:'+storyteller),true);assert.equal(writes,1);
 assert.deepEqual(Object.keys(live.missions.campaign.npcs),[storyteller]);
 assert.deepEqual(assets(live),before);const npc=NPC_BY_ID[storyteller],view=seenNpcEntries(live);
 assert.deepEqual(view,[{id:storyteller,name:npc.nameVi,title:npc.title,realm:npc.realm,areaId:npc.areaId,areaName:AREAS[npc.areaId].name,dialogue:npc.dialogue}]);
 const saved=JSON.stringify(live),html=npcNotebookView(freeze(structuredClone(live)),freeze({}));
 for(const text of [npc.nameVi,npc.title,AREAS[npc.areaId].name,...npc.dialogue]){assert(html.includes(text),text);if(npc.dialogue.includes(text))assert(dialogue.includes(text));}
 assert(html.includes(NPC_PORTRAITS[storyteller].path));assert.doesNotMatch(html,/Chân dung dùng chung/);
 assert.doesNotMatch(html,/campaignTalk:|campaignClaim:/);assert.equal(JSON.stringify(live),saved);
 await ui.handle('campaignTalk:'+storyteller);assert.equal(writes,2);assert.deepEqual(assets(live),before);
 assert.deepEqual(seenNpcEntries(readSave(JSON.parse(JSON.stringify(live)))),view);
});

test('projection accepts only own true catalog markers and returns detached dialogue arrays',()=>{
 const c=make(),known=NPCS[0].id,inherited=NPCS[1].id,seen=Object.create({[inherited]:true});
 Object.assign(seen,{[known]:true,[NPCS[2].id]:1,[NPCS[3].id]:'true',[NPCS[4].id]:false,unknown:true});
 c.missions.campaign={npcs:seen};const copy=JSON.stringify(c),rows=seenNpcEntries(c);
 assert.deepEqual(rows.map(n=>n.id),[known]);rows[0].dialogue[0]='changed only in projection';rows[0].name='projection only';
 assert.notEqual(NPC_BY_ID[known].dialogue[0],rows[0].dialogue[0]);assert.equal(JSON.stringify(c),copy);
 for(const bad of [null,[],true,'true']){c.missions.campaign.npcs=bad;assert.deepEqual(seenNpcEntries(c),[]);}
 // These malformed shapes test projection guards; they are not accepted-save fixtures.
});

test('known realm filters and bounded pagination work through the actual controller in a read-only session',async()=>{
 const c=freeze(populated()),saved=JSON.stringify(c),ctx={readonly:true},seen=new Set();let refreshes=0,writes=0;
 const ui=npcNotebookControls({ctx,get:()=>c,mutate:()=>{writes++;throw Error('A notebook read reached the writer');},refresh:()=>{refreshes++;},show(){},notify(){},go(){}});
 let view=npcNotebookSnapshot(c,ctx);assert.equal(view.total,200);assert.equal(view.pages,17);assert.equal(view.rows.length,NPC_NOTEBOOK_PAGE_SIZE);
 for(let page=0;page<view.pages;page++){
  view=npcNotebookSnapshot(c,ctx);assert.equal(view.page,page);assert(view.rows.length<=12);
  for(const row of view.rows){assert(!seen.has(row.id),'duplicate on another page');seen.add(row.id);}
  const html=npcNotebookView(c,ctx);assert.equal((html.match(/data-notebook-npc=/g)||[]).length,view.rows.length);
  if(page+1<view.pages)await ui.handle(command(c,'campaignNotebookPage','next'));
 }
 assert.equal(seen.size,200);assert.equal(refreshes,16);
 await ui.handle(command(c,'campaignNotebookRealm',10));view=npcNotebookSnapshot(c,ctx);
 assert.equal(view.realm,10);assert.equal(view.page,0);assert.equal(view.filteredCount,19);assert(view.rows.every(n=>n.realm===10));
 await ui.handle(command(c,'campaignNotebookPage','next'));assert.equal(npcNotebookSnapshot(c,ctx).rows.length,7);
 await ui.handle(command(c,'campaignNotebookRealm','all'));assert.equal(npcNotebookSnapshot(c,ctx).page,0);
 assert.equal(writes,0);assert.equal(JSON.stringify(c),saved);assert.equal(ctx.readonly,true);
 assert.deepEqual(seenNpcEntries(readSave(JSON.parse(saved))),seenNpcEntries(c));
});

test('invalid controls and buttons retained across character switches leave context and characters unchanged',async()=>{
 let live=make();talkToNpc(live,storyteller,T);const first=live,ctx={readonly:true};
 const ui=npcNotebookControls({ctx,get:()=>live,mutate:()=>{throw Error('Unexpected write');},refresh(){},show(){},notify(){},go(){}});
 await ui.handle(command(live,'campaignNotebookRealm',0));const original=JSON.stringify(ctx),saved=JSON.stringify(live);
 for(const [action,value]of [['campaignNotebookRealm',1],['campaignNotebookRealm','00'],['campaignNotebookRealm',''],['campaignNotebookRealm','__proto__'],['campaignNotebookPage','next'],['campaignNotebookPage','previous'],['campaignNotebookPage','0']]){
  await assert.rejects(ui.handle(command(live,action,value)));assert.equal(JSON.stringify(ctx),original);assert.equal(JSON.stringify(live),saved);
 }
 await assert.rejects(ui.handle(command(live,'campaignNotebookRealm','all')+':extra'));assert.equal(JSON.stringify(ctx),original);
 live=make();const other=JSON.stringify(live);assert.equal(npcNotebookSnapshot(live,ctx).total,0);assert.equal(npcNotebookSnapshot(live,ctx).realm,'all');
 await assert.rejects(ui.handle(command(first,'campaignNotebookRealm','all')),/nhân vật/);
 assert.equal(JSON.stringify(ctx),original);assert.equal(JSON.stringify(live),other);assert.equal(JSON.stringify(first),saved);
 assert.equal(handleNpcNotebookCommand('campaignRealm:0',{character:live,ctx,refresh(){}}),false);
});

test('malformed or stale ephemeral view state is bounded without repair writes',()=>{
 const c=freeze(populated());
 for(const state of [null,{characterId:'another',realm:10,page:2},{characterId:c.id,realm:99,page:-4},{characterId:c.id,realm:0,page:Number.MAX_SAFE_INTEGER},{characterId:c.id,realm:0,page:NaN}]){
  const ctx=freeze({npcNotebook:state}),before=structuredClone(ctx),view=npcNotebookSnapshot(c,ctx);
  assert(view.page>=0&&view.page<view.pages&&view.rows.length<=12);assert.deepEqual(ctx,before);
 }
 const ctx=freeze({npcNotebook:{characterId:c.id,realm:0,page:50}});assert.equal(npcNotebookSnapshot(c,ctx).page,1);
});

test('NPCs without dedicated portraits reuse the existing role asset with no new dialogue or actions',()=>{
 const c=make(),npc=NPCS.find(n=>!Object.hasOwn(NPC_PORTRAITS,n.id)&&n.realm===0);
 c.journey.area=npc.areaId;talkToNpc(c,npc.id,T);const snapshot=JSON.stringify(c),art=artForMaster('npc',npc.id),html=npcNotebookView(c);
 assert(html.includes(art.path));assert(html.includes(npc.nameVi)&&html.includes(npc.title));assert.match(html,/Lời trò chuyện/);
 assert.doesNotMatch(html,/campaignTalk:|campaignClaim:|favor|biography/);assert.deepEqual(seenNpcEntries(c)[0].dialogue,npc.dialogue);assert.equal(JSON.stringify(c),snapshot);
});

test('failed actual talk cannot unlock an unseen entry and metadata survives all notebook reads',async()=>{
 let c=make();c.extensionForFuture={keep:['notebook',8,3,6]};const saved=JSON.stringify(c),ctx={};
 const ui=campaignControls({ctx,get:()=>c,mutate:async fn=>{const draft=structuredClone(c);fn(draft,T);c=readSave(draft);},refresh(){},show(){},notify(){},go(){}});
 await assert.rejects(ui.handle('campaignTalk:master.npc.altar.witness'));assert.equal(JSON.stringify(c),saved);assert.deepEqual(seenNpcEntries(c),[]);
 await ui.handle('campaignTalk:'+storyteller);c.missions.campaign.futureMetadata={keep:['dialogue']};const before=JSON.stringify(c);
 campaignContent(c,ctx);npcNotebookView(c,ctx);seenNpcEntries(c);assert.equal(JSON.stringify(c),before);
 const reloaded=readSave(c);assert.deepEqual(reloaded.extensionForFuture,{keep:['notebook',8,3,6]});assert.deepEqual(reloaded.missions.campaign.futureMetadata,{keep:['dialogue']});
});
