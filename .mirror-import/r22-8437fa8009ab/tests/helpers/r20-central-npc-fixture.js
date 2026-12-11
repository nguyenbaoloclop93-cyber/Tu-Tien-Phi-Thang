import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCharacter,stats} from '../../dist/game/engine.js';
import {readSave,previewImport} from '../../dist/game/storage.js';
import {VERSION} from '../../dist/game/data.js';
import {migratedLevel} from '../../dist/game/realm-level.js';
import {settleSlot} from '../../dist/game/settle.js';
import {syncCollections} from '../../dist/game/expansion/codex.js';
import {syncGrades} from '../../dist/game/trades/effects.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {reconcileStory,claimStoryQuest,STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {ensureCampaign,claimCampaignQuest} from '../../dist/game/site-master/campaign.js';
import {NPC_BY_ID,CAMPAIGN_QUESTS} from '../../dist/game/site-master/campaign-catalog.js';
import {campaignPanel,campaignControls} from '../../dist/ui/campaign-views.js';

export const CENTRAL_TIME=1796967600000;
export const CENTRAL_REGIONS=Object.freeze(['forest','mountain','valley','ember']);
export const CENTRAL_ROLES=Object.freeze(['guide','scout','courier','guard','herbalist','gardener','physician','alchemist','miner','smith','artisan','merchant','scribe','keeper','historian','ritualist','wanderer','elder']);
export const CENTRAL_IDS=Object.freeze(CENTRAL_REGIONS.flatMap(region=>CENTRAL_ROLES.map(role=>'master.npc.'+region+'.'+role)));
const pinStore={ids:()=>[]};

export function centralCharacter(npcId){
 assert(CENTRAL_IDS.includes(npcId));const npc=NPC_BY_ID[npcId];
 const c=createCharacter({name:'QA lời miền trung',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'r20-central-'+npcId},CENTRAL_TIME);
 c.id='qa-r20-central-'+npcId.slice('master.npc.'.length);c.stage=npc.realmGate;c.realmLevel=migratedLevel(c.stage);c.training=false;c.autoBreak=false;
 c.extensionForFuture={centralNpc:['keep',npcId,8,3]};reconcileStory(c,c.lastAt);ensureCampaign(c);
 // Synthetic setup: stage and objective counters are provisioned. Every prior
 // chapter ending is still claimed through its real owner. No natural journey
 // or real enemy/trial completion is claimed by these dialogue fixtures.
 for(let realm=0;realm<=npc.realm;realm++){
  for(const q of STORY_QUESTS.filter(q=>q.realm===realm)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
  if(realm<npc.realm)for(const q of CAMPAIGN_QUESTS.filter(q=>q.kind==='main'&&q.realm===realm)){c.missions.campaign.progress[q.id]=q.goal;assert(claimCampaignQuest(c,q.id,c.lastAt).claimed);}
 }
 c.hp=stats(c).hp;c.journey.mp=stats(c).mana;return readSave(c);
}

export function centralWriter(initial){
 let row={current:readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);ensureOptimization(c,c.lastAt);const valid=readSave(c);
  row={current:valid,backup:old,revision:row.revision+1};return {c:structuredClone(valid),value,revision:row.revision};
 }};
}

export async function centralTrace(npcId){
 const initial=centralCharacter(npcId),npc=NPC_BY_ID[npcId],w=centralWriter(initial);await w.edit(initial.id,()=>{});
 let live=w.row.current,writes=0;const states=[],dialogs=[],panels=[],notices=[],routes=[],ctx={masterRealm:npc.realm};
 const capture=label=>{
  const copy=structuredClone(live),html=campaignPanel(live,{...ctx,questPinStore:pinStore}),row=w.row;
  assert.deepEqual(live,copy);assert.deepEqual(readSave(JSON.parse(JSON.stringify(live))),live);assert.deepEqual(previewImport(JSON.stringify(row)).character,live);
  states.push({label,row});panels.push({label,sha256:createHash('sha256').update(html).digest('hex'),bytes:Buffer.byteLength(html)});
 };
 const ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const result=await settleSlot(w.edit,initial.id,live.lastAt,false,fn);live=result.c;writes++;return result.value.result;},refresh(){},show:(html,kind)=>dialogs.push({html,kind}),notify:m=>notices.push(m),go:route=>routes.push(route),pinStore});
 capture('initial');const beforeWrong=w.row;
 await assert.rejects(()=>ui.handle('campaignTalk:'+npcId),/Hãy đến đúng nơi để gặp nhân vật/);assert.deepEqual(w.row,beforeWrong);assert.deepEqual(live,beforeWrong.current);capture('wrong-area');
 await ui.handle('campaignVisit:'+npc.areaId);capture('after-visit');const beforeTalk=structuredClone(live);
 await ui.handle('campaignTalk:'+npcId);assert.equal(live.stones,beforeTalk.stones);assert.equal(live.rng,beforeTalk.rng);assert.deepEqual(live.inventory,beforeTalk.inventory);capture('after-talk');
 const once=structuredClone(live);await ui.handle('campaignTalk:'+npcId);assert.deepEqual(live,once);capture('repeat-talk');
 const beforeUnknown=w.row;await assert.rejects(()=>ui.handle('campaignTalk:master.npc.unknown.central'),/Hãy đến đúng nơi để gặp nhân vật/);assert.deepEqual(w.row,beforeUnknown);assert.deepEqual(live,beforeUnknown.current);capture('unknown-npc');
 return {npcId,realm:npc.realm,states,dialogs,panels,notices,routes,writes};
}
