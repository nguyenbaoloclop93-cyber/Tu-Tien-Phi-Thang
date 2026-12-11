import {missionReward} from './mission-rewards.js';
import {AREAS,ENEMIES} from '../world.js';
import {GOODS} from '../items.js';
import {take} from '../trades/state.js';
import {log} from '../adventure.js';
import {CAMPAIGN_QUESTS,CAMPAIGN_BY_ID,NPCS,NPC_BY_ID,WORLD_TRIALS,TRIAL_BY_ID} from './campaign-catalog.js';
import {STORY_CHAPTERS,upgradeStoryPolicy,recordChapterEnding} from './chapter-policy.js';
export {CAMPAIGN_QUESTS,NPCS,WORLD_TRIALS};
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
const int=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const legacyClaimed=(c,id)=>c.missions?.story?.claimed?.[id]===true;
export const campaignClaimed=(c,id)=>!id||legacyClaimed(c,id)||c.missions?.campaign?.claimed?.[id]===true;
const fresh=()=>({version:1,progress:{},claimed:{},npcs:{},trials:{},activeTrial:null,lastFightNumber:-1,lastReceipt:null});
export function ensureCampaign(c){
 if(!c.missions)throw Error('Hãy mở nhật ký nhiệm vụ trước.');
 if(c.missions.campaign&&!validCampaign(c))throw Error('Nhật ký Sơn Hà không hợp lệ.');
 return c.missions.campaign??=fresh();
}
const unlocked=(c,q)=>c.stage>=q.realmGate&&campaignClaimed(c,q.prerequisite);
function deliveryReason(c,q){
 if(c.journey.locked?.[q.targetId]||c.journey.bagStars?.[q.targetId]||c.trades?.favorite?.[q.targetId])return 'Vật tư đang khóa hoặc yêu thích.';
 const reserve=Math.max(c.masterOps?.settings?.itemReserve||0,c.optimization?.automation?.budget?.itemReserve?.[q.targetId]||0);
 if((c.inventory[q.targetId]||0)-q.goal<reserve)return 'Chưa đủ vật tư sau khi giữ dự trữ.';
 return '';
}
export function campaignProgress(c,{kind,realm}={}){
 const s=c.missions?.campaign;
 return CAMPAIGN_QUESTS.filter(q=>(!kind||q.kind===kind)&&(realm===undefined||q.realm===realm)).map(q=>{
  const open=unlocked(c,q),claimed=s?.claimed?.[q.id]===true;
  const progress=q.event==='deliverItems'?Math.min(q.goal,c.inventory[q.targetId]||0):Math.min(q.goal,s?.progress?.[q.id]||0);
  const reason=q.event==='deliverItems'?deliveryReason(c,q):'';
  return {...q,baseRewardStones:q.rewardStones,rewardStones:missionReward(c,q.rewardStones),progress,unlocked:open,claimed,ready:open&&!claimed&&!reason&&(progress>=q.goal||q.event==='storyChoice'),reason};
 });
}
function record(c,s,event,targetId,amount=1){
 for(const q of CAMPAIGN_QUESTS){
  if(q.event!==event||q.targetId!==targetId||s.claimed[q.id]||!unlocked(c,q))continue;
  s.progress[q.id]=Math.min(q.goal,(s.progress[q.id]||0)+amount);
 }
}
export function reconcileCampaign(c,now=c.lastAt){
 const s=c.missions?.campaign;if(!s)return;
 record(c,s,'areaEntered',c.journey.area);
 for(const id of Object.keys(s.trials))if(s.trials[id].completed)record(c,s,'trialCompleted',id);
 const f=c.journey.lastFight,n=c.journey.fights;
 if(!f||!int(n))return;
 // The counter includes the active battle, while lastFight is its preceding
 // completed result. Deduplicate by that result's identity before changing the
 // ledger; a new start or a partial offline frame must not replay the old kill.
 const completedNumber=Math.max(0,n-Number(!!c.battle));
 const hasReceipt=typeof f.receipt==='string'&&f.receipt.length>0;
 const receipt=hasReceipt?f.receipt:`legacy:${f.id}:${f.at}`;
 if(receipt===s.lastReceipt)return;
 if(!hasReceipt){
  // Earlier readers used legacy:<counter>:<completion time>. Keep those
  // already consumed events valid without rewriting the historical marker.
  const old=/^legacy:\d+:(\d+)$/.exec(s.lastReceipt||'');
  if((old&&Number(old[1])===f.at)||(s.lastReceipt===null&&completedNumber<=s.lastFightNumber))return;
 }
 s.lastFightNumber=completedNumber;s.lastReceipt=receipt;
 if(s.activeTrial?.receipt===receipt){
  const pending=s.activeTrial,spec=TRIAL_BY_ID[pending.id];
  const success=f.result==='win'&&f.id===spec.enemyId&&f.elapsed<=spec.timeMs
   &&(f.areaId||pending.areaId)===spec.areaId;
  const prior=s.trials[spec.id];
  s.trials[spec.id]={...(prior||{}),attempts:Math.min(1000000,(prior?.attempts||0)+1),
   completed:!!prior?.completed||success,rewarded:!!prior?.rewarded,lastResult:success?'win':'failed',lastReceipt:receipt,
   bestMs:success?Math.min(prior?.bestMs??Infinity,f.elapsed):(prior?.bestMs??0)};
  s.activeTrial=null;
  if(success)record(c,s,'trialCompleted',spec.id);
 }
 if(f.result!=='win')return;
 const defeated=Array.isArray(f.enemies)?f.enemies.filter(x=>x.defeated&&own(ENEMIES,x.id)):own(ENEMIES,f.id)?[{id:f.id}]:[];
 for(const x of defeated)record(c,s,'enemyDefeated',x.id);
}
export function talkToNpc(c,id,now=c.lastAt){
 const npc=NPC_BY_ID[id];if(!npc||c.stage<npc.realmGate||c.journey.area!==npc.areaId)throw Error('Hãy đến đúng nơi để gặp nhân vật.');
 if(c.battle)throw Error('Hãy kết thúc trận trước khi trò chuyện.');
 const s=ensureCampaign(c);s.npcs[id]=true;record(c,s,'npcTalked',id);
 return {id,name:npc.nameVi,dialogue:[...npc.dialogue]};
}
export function claimCampaignQuest(c,id,now=c.lastAt){
 const q=CAMPAIGN_BY_ID[id];if(!q)throw Error('Không tìm thấy nhiệm vụ.');
 if(c.missions?.campaign?.claimed?.[id])return {claimed:false,id,rewardStones:0};
 const row=campaignProgress(c,{kind:q.kind,realm:q.realm}).find(x=>x.id===id);
 if(!row.ready)throw Error(row.reason||(!row.unlocked?'Chưa đạt cảnh giới hoặc nhiệm vụ trước.':'Chưa hoàn thành mục tiêu.'));
 const ending=STORY_CHAPTERS.some(ch=>ch.endingQuestId===id);
 const s=ensureCampaign(c);
 if(ending)upgradeStoryPolicy(c);
 if(q.event==='deliverItems')take(c,q.targetId,q.goal);
 const rewardStones=missionReward(c,q.rewardStones);s.progress[id]=q.goal;s.claimed[id]=true;c.stones=String(BigInt(c.stones)+BigInt(rewardStones));
 if(ending)recordChapterEnding(c,id);
 log(c,'system',`${q.nameVi} · +${rewardStones} linh thạch.`,now);
 reconcileCampaign(c,now);
 return {claimed:true,id,rewardStones};
}
export function trialProgress(c,{realm}={}){
 const s=c.missions?.campaign;
 return WORLD_TRIALS.filter(x=>realm===undefined||x.realm===realm).map(x=>({...x,rewardStones:missionReward(c,x.rewardStones),
  unlocked:c.stage>=x.realmGate&&campaignClaimed(c,AREAS[x.areaId].requiresQuest)&&(!x.prerequisite||s?.trials?.[x.prerequisite]?.completed===true),
  completed:!!s?.trials?.[x.id]?.completed,rewarded:!!s?.trials?.[x.id]?.rewarded,
  attempts:s?.trials?.[x.id]?.attempts||0,bestMs:s?.trials?.[x.id]?.bestMs||0,active:s?.activeTrial?.id===x.id}));
}
// Called inside the existing per-character write transaction. The caller supplies
// the same combat handler used by manual combat; failed starts change no state.
export function startWorldTrial(c,id,startBattle,visit,now=c.lastAt){
 const spec=TRIAL_BY_ID[id],row=trialProgress(c).find(x=>x.id===id);
 if(!spec||!row?.unlocked)throw Error('Thử thách chưa mở. Hãy hoàn thành mốc trước.');
 if(c.battle||c.journey.farm.active||c.missions?.campaign?.activeTrial)throw Error('Một trận hoặc thử thách đang chạy.');
 const draft=structuredClone(c);ensureCampaign(draft);visit(draft,spec.areaId,now);startBattle(draft,spec.enemyId,now,false,spec.count);
 draft.missions.campaign.activeTrial={id,receipt:draft.battle.receipt,areaId:spec.areaId,startedAt:now};
 Object.assign(c,draft);return {id,receipt:c.battle.receipt};
}
export function claimWorldTrial(c,id,now=c.lastAt){
 const spec=TRIAL_BY_ID[id],row=c.missions?.campaign?.trials?.[id];
 if(!spec||!row?.completed)throw Error('Thử thách chưa hoàn thành.');
 if(row.rewarded)return {claimed:false,id,rewardStones:0};
 const rewardStones=missionReward(c,spec.rewardStones);row.rewarded=true;c.stones=String(BigInt(c.stones)+BigInt(rewardStones));
 log(c,'system',`${spec.nameVi} · +${rewardStones} linh thạch.`,now);
 return {claimed:true,id,rewardStones};
}
export function validCampaign(c){
 const s=c.missions?.campaign;if(s===undefined)return true;
 if(!obj(s)||s.version!==1||!obj(s.progress)||!obj(s.claimed)||!obj(s.npcs)||!obj(s.trials)
  ||!Number.isSafeInteger(s.lastFightNumber)||s.lastFightNumber< -1||!(s.lastReceipt===null||typeof s.lastReceipt==='string'&&s.lastReceipt.length<=200))return false;
 if(Object.keys(s.progress).length>506||Object.keys(s.claimed).length>506||Object.keys(s.npcs).length>200||Object.keys(s.trials).length>110)return false;
 if(!Object.entries(s.progress).every(([id,n])=>own(CAMPAIGN_BY_ID,id)&&int(n,CAMPAIGN_BY_ID[id].goal)))return false;
 if(!Object.entries(s.claimed).every(([id,v])=>own(CAMPAIGN_BY_ID,id)&&v===true&&s.progress[id]===CAMPAIGN_BY_ID[id].goal&&campaignClaimed(c,CAMPAIGN_BY_ID[id].prerequisite)))return false;
 if(!Object.entries(s.npcs).every(([id,v])=>own(NPC_BY_ID,id)&&v===true))return false;
 if(!Object.entries(s.trials).every(([id,x])=>own(TRIAL_BY_ID,id)&&obj(x)&&int(x.attempts,1000000)&&typeof x.completed==='boolean'&&typeof x.rewarded==='boolean'&&(!x.rewarded||x.completed)&&['win','failed'].includes(x.lastResult)&&typeof x.lastReceipt==='string'&&x.lastReceipt.length<=200&&int(x.bestMs,90000)&&(!TRIAL_BY_ID[id].prerequisite||!x.completed||s.trials[TRIAL_BY_ID[id].prerequisite]?.completed)))return false;
 return s.activeTrial===null||obj(s.activeTrial)&&own(TRIAL_BY_ID,s.activeTrial.id)&&s.activeTrial.areaId===TRIAL_BY_ID[s.activeTrial.id].areaId&&typeof s.activeTrial.receipt==='string'&&s.activeTrial.receipt.length<=200&&int(s.activeTrial.startedAt);
}
