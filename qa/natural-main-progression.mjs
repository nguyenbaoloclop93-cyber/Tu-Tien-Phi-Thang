import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createCharacter,advanceInfo,stats} from '../dist/game/engine.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {BALANCE} from '../dist/game/adventure.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {visit,startBattle,gate,areaOpen} from '../dist/game/combat.js';
import {STORY_QUESTS,storyProgress,claimStoryQuest,storyChapterComplete} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,campaignProgress,claimCampaignQuest,talkToNpc,trialProgress,startWorldTrial,claimWorldTrial} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID,TRIAL_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {quickEquip,buy,shopPrice,cleanGear,worn,dispose} from '../dist/game/equipment.js';
import {GOODS} from '../dist/game/items.js';
import {ascentInfo} from '../dist/game/ascension-trials.js';
import {breakthroughReceiptState} from '../dist/game/breakthrough-receipts.js';
import {cultivationControls} from '../dist/ui/cultivation-actions.js';
import {GUILDS} from '../dist/game/trades/catalog.js';
import {offerList,quote as marketQuote,PERIOD} from '../dist/game/trades/market.js';
import {command as tradeCommand} from '../dist/game/trades/commands.js';
import {createNaturalJourneyWriter} from './natural-journey-writer.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
const RUNTIME_SOURCE='2f0efcc1f8ad90eb732c00c91eaa30b92f24b4c0';
const T=Date.UTC(2026,11,11);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const journeyBuilds=Object.freeze({
  swordsman: Object.freeze({root:'kim',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal'}),
  scholar: Object.freeze({root:'thuy',body:'linh',origin:'thu',talent:'minh',difficulty:'normal'}),
  merchant: Object.freeze({root:'tho',body:'duong',origin:'thuong',talent:'duyen',difficulty:'normal'})
});
const git=(...args)=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8'}).trim();
async function provenance(runtimeSourceSha) {
  assert.equal(git('diff','--name-only','HEAD','--','dist'),'','Runtime has uncommitted changes');
  const runtimeTreeSha=git('rev-parse','HEAD:dist');
  assert.equal(runtimeTreeSha,git('rev-parse',runtimeSourceSha+':dist'),'Runtime differs from the explicitly requested source');
  return {gitHead:git('rev-parse','HEAD'),runtimeSourceSha,runtimeTreeSha,
    harnessSha256:createHash('sha256').update(await fs.readFile(fileURLToPath(import.meta.url))).digest('hex'),
    writerSha256:createHash('sha256').update(await fs.readFile(new URL('./natural-journey-writer.mjs',import.meta.url))).digest('hex')};
}

// Headless source-backed commands and settlement, with a strict in-memory writer.
// This is not real IndexedDB, native UI, a pacing verdict or full 220 acceptance.
// Character resources, levels, enemy stats and quest counters are never seeded.
export async function runNaturalMainProgression({seed='natural-main-01',chapters=1,maxActions=1200,runtimeSourceSha=RUNTIME_SOURCE,build='swordsman'}={}) {
  assert(Number.isInteger(chapters)&&chapters>=1&&chapters<=11);
  assert(Number.isSafeInteger(maxActions)&&maxActions>0);
  const expectedRuntimeSourceSha=git('rev-parse','--verify',runtimeSourceSha+'^{commit}');
  assert(Object.hasOwn(journeyBuilds,build),'Unknown journey build');
  const sourceStart=await provenance(expectedRuntimeSourceSha);
  const character=createCharacter({name:'Hành trình tự nhiên',avatar:'son',gender:'Nam',...journeyBuilds[build],seed},T);
  const writer=createNaturalJourneyWriter(character);
  let c=writer.get();
  const origin=structuredClone(c),trace=[],claims=[],failures=[];
  let actionCount=0,stalled=null,executionError=null,activeCultivationCommand=null,tradeSerial=0;
  const uiCalls={refresh:0,navigation:[],notifications:0};

  async function apply(action,args,work,{now=c.lastAt,forceOffline=false}={}) {
    if(actionCount>=maxActions)throw Error('ACTION_BUDGET');
    const before=c,writesBefore=writer.metrics().writes;
    let result;
    try {
      const settled=await settleSlot(writer.edit,c.id,now,forceOffline,work);
      c=settled.c;result=settled.value;
    } catch(error) {
      c=writer.get();
      error.qaAction={action,args,before,committed:c,committedWrites:writer.metrics().writes-writesBefore,...error.qaWrite};
      throw error;
    }
    actionCount++;
    trace.push({n:actionCount,action,args,at:c.lastAt,stage:c.stage,level:c.realmLevel,stones:c.stones,wins:c.wins,
      writes:writer.metrics().writes-writesBefore,writerRevision:writer.metrics().revision,
      settlement:{requestedAt:now,forceOffline,reportedOffline:!!result.harvest,creditedMs:result.harvest?.ms??null},
      stateSha256:digest(c)});
    assert.equal(c.saveVersion,8);assert.equal(c.optimization.version,6);assert.equal(c.id,origin.id);
    return result.result;
  }
  const controls=cultivationControls({ctx:{dao:{}},get:()=>c,
    mutate:fn=>apply('cultivationCommand',[activeCultivationCommand],fn),
    refresh(){uiCalls.refresh++;},go(page){uiCalls.navigation.push(page);},notify(){uiCalls.notifications++;},
    showSource(){throw Error('Unexpected source navigation in headless policy');}});
  async function cultivation(command) {
    assert.equal(activeCultivationCommand,null);
    activeCultivationCommand=command;
    try {assert.equal(await controls.handle(command),true);}
    finally {activeCultivationCommand=null;}
  }
  async function breakSteps() {
    await cultivation('break');
    const prepared=breakthroughReceiptState(c).prepared;
    assert(prepared&&prepared.ownerId===c.id);
    await cultivation('breakAttempt:'+prepared.id+':'+prepared.revision);
    const state=breakthroughReceiptState(c),receipt=state.receipts[0];
    assert.equal(receipt.id,prepared.id);assert.equal(receipt.preparedRevision,prepared.revision);
    await cultivation('breakStabilize:'+receipt.id+':'+state.revision);
    assert.equal(breakthroughReceiptState(c).stabilizedSerial,receipt.serial);
    return receipt.success;
  }
  async function wait(ms) {
    assert(Number.isSafeInteger(ms)&&ms>0);
    return apply('settle',[ms],undefined,{now:c.lastAt+ms});
  }
  async function go(area) {
    if(c.journey.area!==area)await apply('visit',[area],(x,t)=>visit(x,area,t));
  }
  async function develop() {
    // Real adventure actionWithReceipt normalizes vitals after gear changes.
    await apply('quickEquip',[],x=>{quickEquip(x);normalizeVitals(x);});
    if(c.journey.gear.length>120) {
      const ids=c.journey.gear.filter(g=>!worn(c,g)&&cleanGear(c,g)).map(g=>g.uid).slice(0,60);
      if(ids.length)await apply('sellUnusedGear',ids,(x,t)=>{dispose(x,ids,'sell',t);normalizeVitals(x);});
    }
    for(let i=0;i<12;i++) {
      if(!advanceInfo(c).ready)break;
      await breakSteps();
    }
  }
  async function rest() {
    if(c.hp<stats(c).hp*.9||c.journey.mp<stats(c).mana*.8)await wait(120000);
    // High-health builds can need several real settlement intervals after a loss.
    while(c.hp<Math.ceil(stats(c,c.lastAt,{includeTemporary:true}).hp*BALANCE.lowHP)){
      const before=c.hp;
      await wait(120000);
      assert(c.hp>before,'Rest settlement made no HP progress');
    }
  }
  async function fight(enemy) {
    await rest();
    const reason=gate(c,ENEMIES[enemy],c.lastAt);
    if(reason)return {blocked:reason};
    await apply('startBattle',[enemy],(x,t)=>startBattle(x,enemy,t,false,1));
    await wait(90000);assert.equal(c.battle,null);
    const result=c.journey.lastFight.result;
    if(result!=='win')failures.push({enemy,result,stage:c.stage,level:c.realmLevel,at:c.lastAt});
    await develop();return {result};
  }
  async function purchaseMissing(id,count) {
    if(count<=0)return true;
    if(!GOODS[id]||GOODS[id].buy===null||count>99||BigInt(shopPrice(id))*BigInt(count)>BigInt(c.stones))return false;
    await apply('buy',[id,count],(x,t)=>buy(x,id,count,t));return true;
  }
  async function fundAndGather() {
    const area=Object.values(AREAS).filter(a=>!a.parentId&&a.stage<=c.stage&&areaOpen(c,a)).sort((a,b)=>b.stage-a.stage)[0];
    await go(area.id);
    return (await fight(area.enemies[0])).result==='win';
  }
  async function purchaseGatePill(id) {
    if(await purchaseMissing(id,1))return true;
    const choices=GUILDS.filter(g=>g.stage<=c.stage&&offerList(c,g.id).some(x=>x.id===id))
      .map(g=>({guild:g.id,...marketQuote(c,g.id,id)})).sort((a,b)=>a.cost-b.cost);
    if(!choices.length)return false;
    const chosen=choices.find(x=>x.stock>0);
    if(!chosen){await wait(PERIOD);return true;}
    if(BigInt(chosen.cost)>BigInt(c.stones))return fundAndGather();
    const receipt='qa-natural-trade/'+(++tradeSerial),expectedRevision=c.trades.revision;
    const params={id,arg:chosen.guild,n:1,day:chosen.day};
    const result=await apply('tradeCommand',['buy',params,receipt,expectedRevision],x=>tradeCommand(x,'buy',params,receipt,expectedRevision));
    assert.equal(result,true);assert.equal(c.trades.revision,expectedRevision+1);assert(c.trades.receipts.includes(receipt));
    const reloaded=readSave(c),before=structuredClone(reloaded);
    assert.equal(tradeCommand(reloaded,'buy',params,receipt,expectedRevision),false);
    assert.deepEqual(reloaded,before,'Trade receipt replay changed a reloaded character');
    return true;
  }
  async function grow() {
    const q=advanceInfo(c);
    if(q.ready){await breakSteps();return true;}
    if(q.novice) {
      for(const need of q.materials)if(!await purchaseMissing(need.id,need.count-(c.inventory[need.id]||0)))return fundAndGather();
      return true;
    }
    if(!q.trialReady) {
      if(!q.ascent.ready){await cultivation('preparationCalm');await wait(30000);return true;}
      if(!c.dao.ascension?.active)await cultivation('ascStart');
      for(let i=0;i<3&&c.dao.ascension?.active;i++)await cultivation('ascChoice:'+ascentInfo(c).step[1]);
      return true;
    }
    if(q.required&&!q.grade)return purchaseGatePill(q.id);
    if(BigInt(c.stones)<BigInt(q.cost))return fundAndGather();
    if(BigInt(c.qi)<q.need) {
      const seconds=Number(q.need-BigInt(c.qi))/(1000*stats(c).rate);
      await wait(Math.min(3600000,Math.max(1000,Math.ceil(seconds)*1000)));return true;
    }
    return false;
  }
  async function claim(q) {
    const fn=q.kind?claimCampaignQuest:claimStoryQuest;
    const result=await apply('claim',[q.id],(x,t)=>fn(x,q.id,t));
    assert.equal(result.claimed,true);claims.push({id:q.id,realm:q.realm,rewardStones:result.rewardStones,at:c.lastAt});
    const reloaded=readSave(c),before=structuredClone(reloaded),replay=fn(reloaded,q.id,reloaded.lastAt);
    assert.equal(replay.claimed,false);assert.deepEqual(reloaded,before);assert.deepEqual(writer.get(),c);
  }
  const objectives=[...STORY_QUESTS,...CAMPAIGN_QUESTS.filter(q=>q.kind==='main')].filter(q=>q.realm<chapters)
    .sort((a,b)=>a.realm-b.realm||Number(a.id.split('.').at(-1))-Number(b.id.split('.').at(-1)));
  assert.equal(objectives.length,20*chapters);
  try {
    await apply('visit',['village'],(x,t)=>visit(x,'village',t));
    await apply('ensureCampaign',[],x=>ensureCampaign(x));
    await develop();
    for(const q of objectives) {
      let attempts=0;
      while(true) {
        const row=(q.kind?campaignProgress(c):storyProgress(c)).find(x=>x.id===q.id);
        if(row.claimed)break;
        if(row.ready){await claim(q);break;}
        if(!row.unlocked) {
          if(c.stage<(q.realmGate??q.legacyMinStage)&&await grow())continue;
          stalled={quest:q.id,reason:'QUEST_LOCKED',stage:c.stage,level:c.realmLevel,advance:advanceInfo(c).blockers};break;
        }
        if(++attempts>60){stalled={quest:q.id,reason:'OBJECTIVE_ATTEMPT_BUDGET',attempts};break;}
        if(q.event==='areaEntered') {
          await apply('visit',[q.targetId],(x,t)=>visit(x,q.targetId,t));
        } else if(q.event==='npcTalked') {
          await go(NPC_BY_ID[q.targetId].areaId);await apply('talkToNpc',[q.targetId],(x,t)=>talkToNpc(x,q.targetId,t));
        } else if(q.event==='enemyDefeated'||q.event==='bossDefeated') {
          const enemy=ENEMIES[q.targetId];await go(enemy.area);
          if(['boss','hidden','leader'].includes(enemy.rank)&&(c.journey.visits[enemy.area]||0)<3){await fight(AREAS[enemy.area].enemies[0]);continue;}
          const result=await fight(enemy.id);
          if(result.blocked){stalled={quest:q.id,reason:result.blocked};break;}
          if(result.result!=='win') {
            const qBreak=advanceInfo(c);
            if(qBreak.novice) {
              let purchased=false;
              for(const need of qBreak.materials) {
                const missing=need.count-(c.inventory[need.id]||0);
                if(missing>0&&await purchaseMissing(need.id,missing))purchased=true;
              }
              if(purchased)await develop();else await fight(AREAS[enemy.area].enemies[0]);
            } else {await wait(3600000);await develop();}
          }
        } else if(q.event==='trialCompleted') {
          const spec=TRIAL_BY_ID[q.targetId],trial=trialProgress(c).find(x=>x.id===q.targetId);
          if(!trial.unlocked){stalled={quest:q.id,reason:'TRIAL_LOCKED'};break;}
          await rest();
          await apply('startWorldTrial',[q.targetId],(x,t)=>startWorldTrial(x,q.targetId,startBattle,visit,t));
          await wait(90000);
          const after=trialProgress(c).find(x=>x.id===q.targetId);
          if(after.completed) {
            const paid=await apply('claimWorldTrial',[q.targetId],(x,t)=>claimWorldTrial(x,q.targetId,t));assert.equal(paid.claimed,true);
          } else {failures.push({trial:spec.id,result:c.journey.lastFight.result});await develop();}
        } else {stalled={quest:q.id,reason:'UNSUPPORTED_CANONICAL_OBJECTIVE',event:q.event};break;}
      }
      if(stalled)break;
    }
  } catch(error) {
    if(error.message==='ACTION_BUDGET')stalled={reason:'ACTION_BUDGET',maxActions};
    else {executionError={message:error.message,stack:error.stack,...error.qaAction};stalled={reason:'STRICT_ACTION_FAILURE',action:error.qaAction?.action,message:error.message};}
  }
  const complete=objectives.every(q=>q.kind?c.missions.campaign?.claimed[q.id]:c.missions.story?.claimed[q.id]);
  for(let realm=0;realm<chapters;realm++)if(objectives.filter(q=>q.realm===realm).every(q=>q.kind?c.missions.campaign?.claimed[q.id]:c.missions.story?.claimed[q.id]))assert.equal(storyChapterComplete(c,realm),true);
  const sourceEnd=await provenance(expectedRuntimeSourceSha),sourceStable=JSON.stringify(sourceStart)===JSON.stringify(sourceEnd);
  const status=!sourceStable?'SOURCE_CHANGED':executionError?'ERROR':complete?'PASS':'INCOMPLETE';
  return {schemaVersion:2,kind:'HEADLESS_NATURAL_MAIN_COMMAND_SETTLEMENT_PATH',status,seed,build,creationOptions:journeyBuilds[build],
    scope:{requestedChapters:chapters,targetMainQuests:objectives.length,maxActions,resourceGrants:0,levelOverrides:0,enemyOverrides:0,questCounterOverrides:0,
      realIndexedDB:false,browser:false,writerLease:false,nativeDom:false,actualCultivationController:trace.some(x=>x.action==='cultivationCommand'),actualTradeCommand:trace.some(x=>x.action==='tradeCommand'),actualSettleSlot:trace.length>0,
      naturalMainObjectivesComplete:complete,full220Acceptance:false,longTermEconomyCertified:false},
    sourceSha:sourceStart.gitHead,runtimeSourceSha:expectedRuntimeSourceSha,harnessSha256:sourceStart.harnessSha256,sourceStart,sourceEnd,sourceStable,
    clockPolicy:{start:T,virtual:true,forceOffline:false,owner:'settleSlot',rule:'The real owner chooses offline for elapsed >15000ms; waits do not call advance directly.',humanPacingEstimate:false},
    initial:{id:origin.id,stage:origin.stage,level:origin.realmLevel,stones:origin.stones,inventory:origin.inventory,stateSha256:digest(origin)},
    final:{stage:c.stage,level:c.realmLevel,stones:c.stones,qi:c.qi,wins:c.wins,elapsedMs:c.lastAt-T,stateSha256:digest(c)},
    writer:writer.metrics(),uiCalls,claims,failures,stalled,executionError,trace,character:c,
    limitations:['In-memory strict writer has no actual IndexedDB, lease, storage-recovery or concurrent tabs.',
      'Cultivation uses the actual controller with headless UI callbacks; other owners and trade command execute without native DOM input or dialog interaction.',
      'The policy knows the correct ascent choice and compares all eligible guild offers.',
      'Virtual settlement intervals are not a human duration, pacing or long-term economy estimate.',
      'This is one fixed seed and normal character build, not all builds or full R4/400 acceptance.']};
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  const chapters=Number(process.argv[2]||1),seed=process.argv[3]||'natural-main-01',output=process.argv[4];
  const report=await runNaturalMainProgression({chapters,seed,maxActions:Number(process.argv[5]||1200),runtimeSourceSha:process.argv[6]||RUNTIME_SOURCE,build:process.argv[7]||'swordsman'});
  if(output)await fs.writeFile(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({status:report.status,sourceSha:report.sourceSha,runtimeSourceSha:report.runtimeSourceSha,seed,build:report.build,scope:report.scope,
    initial:report.initial,final:report.final,claims:report.claims.length,failures:report.failures,stalled:report.stalled,actions:report.trace.length,
    writer:report.writer,sourceStable:report.sourceStable},null,2));
  if(report.status!=='PASS')process.exitCode=['ERROR','SOURCE_CHANGED'].includes(report.status)?1:2;
}
