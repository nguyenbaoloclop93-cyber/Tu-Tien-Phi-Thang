import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {startBattle,gate} from '../dist/game/combat.js';
import {advanceInfo,stats} from '../dist/game/engine.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {buy,shopPrice,quickEquip} from '../dist/game/equipment.js';
import {campaignProgress,trialProgress,CAMPAIGN_QUESTS} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {storyChapterComplete} from '../dist/game/site-master/story.js';
import {campaignControls} from '../dist/ui/campaign-views.js';
import {cultivationControls} from '../dist/ui/cultivation-actions.js';
import {breakthroughReceiptState} from '../dist/game/breakthrough-receipts.js';
import {createNaturalJourneyWriter} from './natural-journey-writer.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const inputURL=new URL('../docs/master-v32/evidence/natural-main/COMMAND_PATH_220_REPORT.json',import.meta.url);
export const SIDE_INPUT_SHA256='61f4f5ce775a2c60f852967333d26fa97c9927b951fe42b669a63b0ec9786d6b';
// Verified from the original main-path runtime before mirroring. Comparing
// immutable trees keeps this guard valid in a one-commit CI checkout.
export const SIDE_INPUT_GAME_TREE_SHA='cd338606a5cf6850285ffe618e7f352b1182565e';
// Each additional tree is admitted only after a separate source compatibility
// review. R19 adds only the pure inventorySaleEstimate projection in bag.js;
// its exact subtraction proof is recorded in SIDE_SOURCE_BINDING_R19_QA.json.
export const SIDE_INPUT_COMPATIBLE_GAME_TREES=Object.freeze([SIDE_INPUT_GAME_TREE_SHA,'20508b4485fea0f1f51a075802c99476240c9ac3','e98a60bde0ec4892f59af7270d550bb7a2833f2c']);
export function assertSideInputGameTree(gameTreeSha){
 assert(SIDE_INPUT_COMPATIBLE_GAME_TREES.includes(gameTreeSha),'Unknown gameplay tree for the saved main220 path');
}
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const digest=x=>sha(JSON.stringify(x));
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
async function provenance(){
 assert.equal(git('diff','--name-only','HEAD','--','dist'),'','Runtime has uncommitted changes');
 return {gitHead:git('rev-parse','HEAD'),runtimeTreeSha:git('rev-parse','HEAD:dist'),gameTreeSha:git('rev-parse','HEAD:dist/game'),harnessSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),writerSha256:sha(await fs.readFile(new URL('./natural-journey-writer.mjs',import.meta.url)))};
}
export async function loadSideContinuationInput(){
 const bytes=await fs.readFile(inputURL);assert.equal(sha(bytes),SIDE_INPUT_SHA256,'Main220 evidence bytes changed');
 const prior=JSON.parse(bytes),character=readSave(prior.character);
 assert.equal(prior.status,'PASS');assert.equal(prior.claims.length,220);assert.equal(prior.sourceStable,true);
 assert.equal(digest(character),prior.final.stateSha256,'Saved continuation differs from the recorded final character');
 for(let realm=0;realm<11;realm++)assert.equal(storyChapterComplete(character,realm),true);
 assert.equal(campaignProgress(character,{kind:'side'}).filter(q=>q.claimed).length,0);
 return {character,input:{file:'docs/master-v32/evidence/natural-main/COMMAND_PATH_220_REPORT.json',sha256:SIDE_INPUT_SHA256,sourceSha:prior.sourceSha,runtimeSourceSha:prior.runtimeSourceSha,gameTreeSha:SIDE_INPUT_GAME_TREE_SHA,characterSha256:prior.final.stateSha256,priorMainClaims:220}};
}

// Continues the exact saved main220 character. No character, resource, level,
// combat, progress or RNG field is provisioned. This is headless/in-memory QA.
export async function runNaturalSideContinuation({limit=330,maxActions=10000}={}){
 assert(Number.isInteger(limit)&&limit>=1&&limit<=330);assert(Number.isInteger(maxActions)&&maxActions>0);
 const sourceStart=await provenance(),loaded=await loadSideContinuationInput();
 // The merged candidate retains the original input fixture and replays it on its own pinned owners.
 assertSideInputGameTree(sourceStart.gameTreeSha);
 const writer=createNaturalJourneyWriter(loaded.character),origin=writer.get();let c=origin,activeCommand=null,injectAfterChange=false;
 const objectives=CAMPAIGN_QUESTS.filter(q=>q.kind==='side').slice(0,limit),trace=[],claims=[],failures=[],rollback=[],ui={refreshes:0,dialogs:0,notifications:0,navigation:[]};
 let error=null;
 async function apply(action,args,change,{now=c.lastAt}={}){
  if(trace.length>=maxActions)throw Error('ACTION_BUDGET');const before=c;
  const wrappedEdit=(id,fn,options)=>writer.edit(id,draft=>{const result=fn(draft);if(injectAfterChange)throw Error('QA_INJECTED_AFTER_CHANGE');return result;},options);
  const settled=await settleSlot(wrappedEdit,c.id,now,false,change);c=settled.c;
  assert.deepEqual(readSave(c),c);assert.equal(c.id,origin.id);assert.equal(c.saveVersion,8);assert.equal(c.optimization.version,6);
  trace.push({n:trace.length+1,action,args,at:c.lastAt,stage:c.stage,level:c.realmLevel,stones:c.stones,stoneDelta:String(BigInt(c.stones)-BigInt(before.stones)),wins:c.wins,writerRevision:writer.metrics().revision,settlement:{requestedAt:now,forceOffline:false,reportedOffline:!!settled.value.harvest,creditedMs:settled.value.harvest?.ms??null},stateSha256:digest(c)});
  return settled.value.result;
 }
 const controls=campaignControls({ctx:{},get:()=>c,mutate:fn=>apply('campaignCommand',[activeCommand],fn),refresh(){ui.refreshes++;},notify(){ui.notifications++;},show(){ui.dialogs++;},go(page){ui.navigation.push(page);}});
 const cultivation=cultivationControls({ctx:{dao:{}},get:()=>c,mutate:fn=>apply('cultivationCommand',[activeCommand],fn),refresh(){ui.refreshes++;},notify(){ui.notifications++;},go(page){ui.navigation.push(page);},showSource(){throw Error('Unexpected source dialog');}});
 async function command(owner,name){assert.equal(activeCommand,null);activeCommand=name;try{assert.equal(await owner.handle(name),true);}finally{activeCommand=null;c=writer.get();}}
 const campaign=name=>command(controls,name),cultivate=name=>command(cultivation,name);
 const wait=ms=>apply('settle',[ms],undefined,{now:c.lastAt+ms});
 async function go(area){if(c.journey.area!==area)await campaign('campaignVisit:'+area);}
 async function rest(){if(c.hp<stats(c).hp*.9||c.journey.mp<stats(c).mana*.8)await wait(120000);}
 async function develop(){
  await apply('quickEquip',[],x=>{quickEquip(x);normalizeVitals(x);});
  for(let n=0;n<12&&advanceInfo(c).ready;n++){
   await cultivate('break');const p=breakthroughReceiptState(c).prepared;assert(p);
   await cultivate('breakAttempt:'+p.id+':'+p.revision);const s=breakthroughReceiptState(c),receipt=s.receipts[0];assert.equal(receipt.id,p.id);
   await cultivate('breakStabilize:'+receipt.id+':'+s.revision);
  }
 }
 async function fight(id){
  const enemy=ENEMIES[id];assert(enemy);await go(enemy.area);await rest();assert.equal(gate(c,enemy,c.lastAt),'');
  await apply('startBattle',[id],(x,t)=>startBattle(x,id,t,false,1));await wait(90000);assert.equal(c.battle,null);
  if(c.journey.lastFight.result!=='win'){failures.push({enemy:id,result:c.journey.lastFight.result,at:c.lastAt,stage:c.stage});await develop();}
 }
 async function completeTrial(id,ancestors=new Set()){
  assert(!ancestors.has(id),'Trial prerequisite cycle: '+id);const spec=TRIAL_BY_ID[id];assert(spec,'Unknown trial: '+id);
  const next=new Set(ancestors);next.add(id);
  let trial=trialProgress(c).find(x=>x.id===id);
  if(trial.completed)return;
  if(spec.prerequisite&&!trialProgress(c).find(x=>x.id===spec.prerequisite)?.completed)await completeTrial(spec.prerequisite,next);
  trial=trialProgress(c).find(x=>x.id===id);assert(trial.unlocked,'Trial remains locked after canonical prerequisites: '+id);
  while(!trial.completed){
   await rest();await campaign('campaignTrial:'+id);await wait(90000);assert.equal(c.battle,null);
   trial=trialProgress(c).find(x=>x.id===id);
   if(!trial.completed){failures.push({trial:id,result:c.journey.lastFight.result,at:c.lastAt});await develop();}
  }
  if(!trial.rewarded)await campaign('campaignTrialClaim:'+id);
 }
 async function claim(q){
  const row=campaignProgress(c,{kind:'side'}).find(x=>x.id===q.id);assert(row.ready&&!row.claimed);
  if(q.event==='deliverItems'){
   const envelope=writer.envelope();injectAfterChange=true;
   try{await assert.rejects(campaign('campaignClaim:'+q.id),/QA_INJECTED_AFTER_CHANGE/);}finally{injectAfterChange=false;}
   assert.deepEqual(writer.envelope(),envelope);assert.deepEqual(c,envelope.current);
   rollback.push({id:q.id,injectedAfterOwnerChange:true,entireEnvelopeUnchanged:true,realIndexedDB:false});
  }
  const before=structuredClone(c);await campaign('campaignClaim:'+q.id);
  assert.equal(BigInt(c.stones)-BigInt(before.stones),BigInt(row.rewardStones));assert.equal(c.rng,before.rng);
  assert.equal(c.missions.campaign.claimed[q.id],true);
  if(q.event==='deliverItems')assert.equal((before.inventory[q.targetId]||0)-(c.inventory[q.targetId]||0),q.goal);
  const paid=structuredClone(c),revision=writer.metrics().revision;await campaign('campaignClaim:'+q.id);
  assert.deepEqual(c,paid,'Repeated controller claim changed current character');assert.equal(writer.metrics().revision,revision+1);
  claims.push({id:q.id,realm:q.realm,event:q.event,at:c.lastAt,rewardStones:row.rewardStones,delivery:q.event==='deliverItems'?{id:q.targetId,count:q.goal,before:before.inventory[q.targetId],after:c.inventory[q.targetId]??0}:null,currentUnchangedOnReplay:true,replayWriterRevisionAdvanced:true,claimedStateSha256:digest(c)});
 }
 try{
  const locked=campaignProgress(c,{kind:'side'}).find(q=>!q.unlocked);assert(locked);const before=writer.envelope();
  await assert.rejects(campaign('campaignClaim:'+locked.id),/Chưa đạt cảnh giới hoặc nhiệm vụ trước/);assert.deepEqual(writer.envelope(),before);
  rollback.push({id:locked.id,lockedClaimRejected:true,entireEnvelopeUnchanged:true,realIndexedDB:false});
  for(const objective of objectives){
   while(!c.missions.campaign.claimed[objective.id]){
    const q=campaignProgress(c,{kind:'side'}).find(x=>x.id===objective.id);assert(q.unlocked,'Objective locked: '+q.id);
    if(q.ready){await claim(q);break;}
    if(q.event==='npcTalked'){await go(NPC_BY_ID[q.targetId].areaId);await campaign('campaignTalk:'+q.targetId);}
    else if(q.event==='areaEntered'){await go(q.targetId);if(campaignProgress(c,{kind:'side'}).find(x=>x.id===q.id).progress<q.goal)await campaign('campaignInit');}
    else if(q.event==='enemyDefeated')await fight(q.targetId);
    else if(q.event==='deliverItems'){
     const missing=q.goal-(c.inventory[q.targetId]||0);assert(missing>0,'Delivery blocked by preserved protection/reserve: '+q.id);
     const price=shopPrice(q.targetId);
     if(GOODS[q.targetId]?.buy!==null&&price!==null&&Number.isFinite(price)&&BigInt(price)*BigInt(missing)<=BigInt(c.stones))await apply('buy',[q.targetId,missing],(x,t)=>buy(x,q.targetId,missing,t));
     else await fight(AREAS[q.areaId].enemies[0]);
    }else if(q.event==='trialCompleted'){
     await completeTrial(q.targetId);await campaign('campaignInit');
    }else throw Error('Unsupported canonical objective: '+q.event);
   }
  }
 }catch(e){error={message:e.message,stack:e.stack,lastTrace:trace.at(-1)};}
 const sourceEnd=await provenance(),sourceStable=JSON.stringify(sourceStart)===JSON.stringify(sourceEnd);
 const complete=claims.length===objectives.length&&objectives.every(q=>c.missions.campaign.claimed[q.id]);
 const totals=Object.fromEntries([...new Set(trace.map(x=>x.action))].map(action=>[action,trace.filter(x=>x.action===action).length]));
 return {schemaVersion:1,kind:'HEADLESS_SIDE_QUEST_CONTINUATION_FROM_PROVEN_MAIN220',status:!sourceStable?'SOURCE_CHANGED':error?'ERROR':complete?'PASS':'INCOMPLETE',input:loaded.input,sourceStart,sourceEnd,sourceStable,
  scope:{requestedSideQuests:limit,totalCatalogSide:330,resourceGrants:0,levelOverrides:0,enemyOverrides:0,progressOverrides:0,rngOverrides:0,actualCampaignController:true,actualSettleSlot:true,realIndexedDB:false,nativeDom:false,writerLease:false,humanPacingEstimate:false,longTermEconomyCertified:false},
  initial:{id:origin.id,stage:origin.stage,level:origin.realmLevel,stones:origin.stones,wins:origin.wins,stateSha256:digest(origin),preexistingSideProgress:campaignProgress(origin,{kind:'side'}).filter(q=>q.progress>0).map(q=>({id:q.id,progress:q.progress,ready:q.ready}))},
  final:{stage:c.stage,level:c.realmLevel,stones:c.stones,wins:c.wins,elapsedMs:c.lastAt-origin.lastAt,stateSha256:digest(c)},objectives:objectives.map(x=>x.id),claims,rollback,failures,error,totals,ui,writer:writer.metrics(),trace,character:c,
  limitations:['Continues an already earned stage37 character from the exact retained220-main report; does not redo or relabel that earlier run.', 'In-memory cloned writer follows owner normalization but has no IndexedDB, writer lease or concurrent tabs.', 'Delivery failure is deliberately injected after owner change in that in-memory writer; not a native storage/quota claim.', 'Controller replay preserves the entire current character but commits another writer revision; no storage-level no-write claim.', 'Some side objectives had progress accrued during the main path; they remain documented in initial.preexistingSideProgress.', 'Fixed saved character/build and virtual clock; not an all-build, pacing, balance or full400 acceptance claim.']};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const limit=Number(process.argv[2]||330),out=process.argv[3],result=await runNaturalSideContinuation({limit,maxActions:Number(process.argv[4]||10000)});
 if(out)await fs.writeFile(out,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({status:result.status,requested:limit,claims:result.claims.length,actions:result.trace.length,rollbackCases:result.rollback.length,failures:result.failures,error:result.error,initial:result.initial,final:result.final,totals:result.totals,sourceStable:result.sourceStable},null,2));if(result.status!=='PASS')process.exitCode=1;
}
