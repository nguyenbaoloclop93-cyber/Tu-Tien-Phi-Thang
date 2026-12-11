import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCharacter} from '../../dist/game/engine.js';
import {readSave} from '../../dist/game/storage.js';
import {VERSION} from '../../dist/game/data.js';
import {settleSlot} from '../../dist/game/settle.js';
import {syncCollections} from '../../dist/game/expansion/codex.js';
import {syncGrades} from '../../dist/game/trades/effects.js';
import {ensureOptimization} from '../../dist/game/optimization/state.js';
import {reconcileStory,claimStoryQuest,STORY_QUESTS} from '../../dist/game/site-master/story.js';
import {ensureCampaign} from '../../dist/game/site-master/campaign.js';
import {NPC_BY_ID} from '../../dist/game/site-master/campaign-catalog.js';
import {campaignPanel,campaignControls} from '../../dist/ui/campaign-views.js';

export const COMMUNITY_TIME=1796967600000;
export const COMMUNITY_ROLES=Object.freeze(['scout','courier','guard','gardener','physician','alchemist','miner','artisan','merchant','scribe','historian','ritualist','wanderer','elder']);
export const COMMUNITY_IDS=Object.freeze(COMMUNITY_ROLES.map(role=>'master.npc.village.'+role));
const pinStore={ids:()=>[]};
export function communityCharacter(npcId){
 assert(COMMUNITY_IDS.includes(npcId));const role=npcId.split('.').at(-1);
 const c=createCharacter({name:'QA đường làng',avatar:'son',gender:'Nam',root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'village-community-r20-'+role},COMMUNITY_TIME);
 c.id='qa-village-community-r20-'+role;c.training=false;c.autoBreak=false;c.extensionForFuture={npcCommunity:['keep',npcId,8,3]};
 reconcileStory(c,c.lastAt);ensureCampaign(c);
 // Provision the four existing introduction objective counters, then claim through
 // their real owner to open the current village areas. This is not natural progression.
 for(const q of STORY_QUESTS.filter(q=>q.realm===0)){c.missions.story.progress[q.id]=q.goal;assert(claimStoryQuest(c,q.id,c.lastAt).claimed);}
 return readSave(c);
}
function writer(initial){
 let row={current:readSave(structuredClone(initial)),backup:structuredClone(initial),revision:1};
 return {get row(){return structuredClone(row);},async edit(id,fn){
  assert.equal(id,row.current.id);const old=structuredClone(row.current),c=readSave(row.current);syncCollections(c,c.lastAt);const value=fn(c);assert(!value?.then);
  syncCollections(c,c.lastAt);c.gameVersion=VERSION;syncGrades(c);ensureOptimization(c,c.lastAt);const valid=readSave(c);
  row={current:valid,backup:old,revision:row.revision+1};return {c:structuredClone(valid),value,revision:row.revision};
 }};
}
export async function communityTrace(npcId){
 const initial=communityCharacter(npcId),w=writer(initial);await w.edit(initial.id,()=>{});
 let live=w.row.current,writes=0;const states=[],dialogs=[],panels=[],notices=[],routes=[],ctx={masterRealm:0};
 const capture=label=>{const copy=structuredClone(live),html=campaignPanel(live,{...ctx,questPinStore:pinStore});assert.deepEqual(live,copy);assert.deepEqual(readSave(JSON.parse(JSON.stringify(live))),live);states.push({label,row:w.row});panels.push({label,sha256:createHash('sha256').update(html).digest('hex'),bytes:Buffer.byteLength(html)});};
 const ui=campaignControls({ctx,get:()=>live,mutate:async fn=>{const result=await settleSlot(w.edit,initial.id,live.lastAt,false,fn);live=result.c;writes++;return result.value.result;},refresh(){},show:(html,kind)=>dialogs.push({html,kind}),notify:m=>notices.push(m),go:route=>routes.push(route),pinStore});
 const npc=NPC_BY_ID[npcId];capture('initial');const beforeWrong=structuredClone(live);await assert.rejects(()=>ui.handle('campaignTalk:'+npcId),/Hãy đến đúng nơi để gặp nhân vật/);assert.deepEqual(live,beforeWrong);capture('wrong-area');
 await ui.handle('campaignVisit:'+npc.areaId);capture('after-visit');const stones=live.stones;
 await ui.handle('campaignTalk:'+npcId);assert.equal(live.stones,stones);capture('after-talk');
 const once=structuredClone(live);await ui.handle('campaignTalk:'+npcId);assert.deepEqual(live,once);capture('repeat-talk');
 const beforeUnknown=structuredClone(live);await assert.rejects(()=>ui.handle('campaignTalk:master.npc.village.unknown-community'),/Hãy đến đúng nơi để gặp nhân vật/);assert.deepEqual(live,beforeUnknown);capture('unknown-npc');
 return {npcId,states,dialogs,panels,notices,routes,writes};
}
