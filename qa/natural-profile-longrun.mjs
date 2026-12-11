import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {createCharacter,advanceInfo,stats} from '../dist/game/engine.js';
import {difficulty} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {visit,startBattle,gate} from '../dist/game/combat.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {quickEquip,buy,shopPrice,cleanGear,worn,dispose} from '../dist/game/equipment.js';
import {GOODS} from '../dist/game/items.js';
import {AREAS,ENEMIES} from '../dist/game/world.js';
import {STORY_QUESTS,storyProgress,claimStoryQuest} from '../dist/game/site-master/story.js';
import {CAMPAIGN_QUESTS,ensureCampaign,campaignProgress,claimCampaignQuest,talkToNpc,trialProgress,startWorldTrial,claimWorldTrial} from '../dist/game/site-master/campaign.js';
import {NPC_BY_ID} from '../dist/game/site-master/campaign-catalog.js';
import {breakthroughReceiptState} from '../dist/game/breakthrough-receipts.js';
import {ascentInfo,TRIAL_ACTIONS} from '../dist/game/ascension-trials.js';
import {offer} from '../dist/game/dao-play.js';
import {cultivationControls} from '../dist/ui/cultivation-actions.js';
import {GUILDS} from '../dist/game/trades/catalog.js';
import {offerList,quote as marketQuote} from '../dist/game/trades/market.js';
import {command as tradeCommand} from '../dist/game/trades/commands.js';
import {STRATEGIES} from '../dist/game/optimization/catalog.js';
import {configureAutomation,setAutomationAction} from '../dist/game/optimization/state.js';
import {createNaturalJourneyWriter} from './natural-journey-writer.mjs';
import {journeyBuilds} from './natural-main-progression.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
const DAY=86400000,START=Date.UTC(2026,11,11),SESSION=120000,MANUAL=60000,CADENCE=5000;
const digest=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const git=(...args)=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8'}).trim();
export const LONGRUN_MILESTONES=Object.freeze([1,7,30,90,180,365,730,1095]);
// These are explicitly QA-authored reference profiles, not a recovered original
// definition of R4-15-20's unspecified six profiles. Paired builds share a seed.
export const LONGRUN_PROFILES=Object.freeze([
  ['cultivation','scholar'],['combat','swordsman'],['hoard','merchant'],
  ['companion','scholar'],['balanced','swordsman'],['custom','merchant']
].map(([strategy,build])=>Object.freeze({id:strategy,build,seed:'r19-longrun-'+build+'-01',
  strategy,weights:Object.freeze({...STRATEGIES[strategy].weights}),
  schedule:Object.freeze({sessionsPerDay:1,sessionMs:SESSION,manualMs:MANUAL,commandCadenceMs:CADENCE,
    managerWindowMs:SESSION-MANUAL,managerOffline:false,manualIterationsPerSession:MANUAL/CADENCE}),
  autoActions:Object.freeze(['AUTO-01','AUTO-06','AUTO-07','AUTO-08','AUTO-11','AUTO-12','AUTO-13','AUTO-14','AUTO-15','AUTO-16','AUTO-19','AUTO-20','AUTO-21','AUTO-22','AUTO-23','AUTO-24'])
})));

function creation(profile){return {name:'Profile diagnostic',avatar:'son',gender:'Nam',...journeyBuilds[profile.build],seed:profile.seed};}
export function classifyProfileOrigin(character,profile,start=START){
  const expected=createCharacter(creation(profile),start),actual=structuredClone(character);
  delete expected.id;delete actual.id;
  const differences=[...new Set([...Object.keys(expected),...Object.keys(actual)])].filter(k=>JSON.stringify(expected[k])!==JSON.stringify(actual[k]));
  return {kind:differences.length?'INJECTED_OR_MODIFIED_ORIGIN':'FRESH_CANONICAL_ORIGIN',injected:differences.length>0,
    differences,expectedSignature:digest(expected),actualSignature:digest(actual),identityExcluded:true};
}
async function provenance(runtimeSourceSha){
  const head=git('rev-parse','HEAD'),selected=git('rev-parse','--verify',runtimeSourceSha+'^{commit}');
  assert.equal(git('diff','--name-only','HEAD','--','dist'),'','Runtime has uncommitted changes');
  const tree=git('rev-parse','HEAD:dist');
  assert.equal(tree,git('rev-parse',selected+':dist'),'Runtime differs from selected source');
  const files=['qa/natural-profile-longrun.mjs','qa/natural-journey-writer.mjs','qa/natural-main-progression.mjs'];
  return {head,runtimeSourceSha:selected,runtimeTreeSha:tree,
    files:Object.fromEntries(await Promise.all(files.map(async p=>[p,digest(await fs.readFile(new URL('../'+p,import.meta.url),'utf8'))])))};
}
const quests=[...STORY_QUESTS,...CAMPAIGN_QUESTS.filter(q=>q.kind==='main')]
  .sort((a,b)=>a.realm-b.realm||Number(a.id.split('.').at(-1))-Number(b.id.split('.').at(-1)));
const progress=c=>new Map([...storyProgress(c),...campaignProgress(c)].map(row=>[row.id,row]));
const compactGate=q=>({ready:q.ready,final:q.final,novice:q.novice,chance:q.chance,cost:q.cost,need:String(q.need),
  blockers:q.blockers.map(x=>({id:x.id,label:x.label,current:String(x.current),target:String(x.target)}))});

export async function runNaturalProfileLongrun({profileId='balanced',days=1095,runtimeSourceSha='HEAD',maxCommands=50000,maxWallMs=1200000,onProgress=async()=>{}}={}){
  const profile=LONGRUN_PROFILES.find(x=>x.id===profileId);
  assert(profile,'Unknown QA profile');assert(Number.isInteger(days)&&days>0&&days<=1095);
  assert(Number.isSafeInteger(maxCommands)&&maxCommands>0);assert(Number.isSafeInteger(maxWallMs)&&maxWallMs>0);
  const sourceStart=await provenance(runtimeSourceSha),wallStart=performance.now();
  const initial=createCharacter(creation(profile),START),origin=classifyProfileOrigin(initial,profile);
  assert.equal(origin.injected,false);
  const writer=createNaturalJourneyWriter(initial);let c=writer.get(),commands=0,serial=0,currentCommand=null,currentDay=0;
  let completedDays=0,stopped=null,configured=false,gearSerial=-1,manualBattleDay=-1,lossRetryDay=0;
  let mainClaims=0,trialClaims=0,ascentAttempts=0,ascentMistakes=0,breakAttempts=0,breakFailures=0;
  const uiCalls={refresh:0,navigation:0,notifications:0},daily=[],snapshots=[],blocked={},failed=[],actionCounts={};
  const battleOutcomes={win:0,loss:0,retreat:0,other:0},battleFailures=[];
  const learnedChoices={},candidateCursor={},ascentKeys=Object.keys(TRIAL_ACTIONS).sort();
  let traceHash='0'.repeat(64);
  const clock={calendarMs:0,requestedOfflineMs:0,creditedOfflineMs:0,uncreditedOfflineMs:0,onlineMs:0,offlineCalls:0,onlineCalls:0};
  function guard(){
    if(commands>=maxCommands)throw Error('QA_COMMAND_BUDGET');
    if(performance.now()-wallStart>maxWallMs)throw Error('QA_WALL_BUDGET');
  }
  function block(action,reason){
    const key=action+' | '+String(reason).slice(0,220),old=blocked[key];
    if(old){old.count++;old.lastDay=currentDay;}else blocked[key]={action,reason:String(reason).slice(0,220),count:1,firstDay:currentDay,lastDay:currentDay};
  }
  async function execute(action,args,work,now=c.lastAt){
    guard();const before=c,previousWrites=writer.metrics().writes;
    try{
      const result=await settleSlot(writer.edit,c.id,now,false,work);c=result.c;commands++;
      const previousFight=before.journey.lastFight,fight=c.journey.lastFight;
      if(fight&&(fight.at!==previousFight?.at||fight.receipt!==previousFight?.receipt||fight.id!==previousFight?.id)){
        battleOutcomes[Object.hasOwn(battleOutcomes,fight.result)?fight.result:'other']++;
        if(fight.result!=='win'&&battleFailures.length<120)battleFailures.push({day:currentDay,id:fight.id,at:fight.at,result:fight.result,lost:fight.lost});
      }
      const h=result.value.harvest,elapsed=now-before.lastAt;
      clock.calendarMs+=elapsed;
      if(h){clock.offlineCalls++;clock.requestedOfflineMs+=h.elapsed;clock.creditedOfflineMs+=h.ms;clock.uncreditedOfflineMs+=h.elapsed-h.ms;}
      else{clock.onlineCalls++;clock.onlineMs+=elapsed;}
      actionCounts[action]=(actionCounts[action]||0)+1;
      traceHash=digest({previous:traceHash,command:commands,day:currentDay,action,args,at:c.lastAt,
        state:digest(c),writes:writer.metrics().writes-previousWrites,settlement:h?{elapsed:h.elapsed,credited:h.ms}:null});
      assert.equal(c.saveVersion,8);assert.equal(c.optimization.version,6);assert.equal(c.id,initial.id);
      return result.value.result;
    }catch(error){
      c=writer.get();
      throw error;
    }
  }
  async function attempt(action,args,work){
    const before=writer.envelope();
    try{return {ok:true,value:await execute(action,args,work)};}
    catch(error){
      if(error.message.startsWith('QA_'))throw error;
      // Each command follows a separate clock settlement, so rejected callbacks
      // must preserve the current/backup/revision envelope completely.
      assert.deepEqual(writer.envelope(),before,'Rejected command changed durable synthetic state');
      commands++;actionCounts[action+':rejected']=(actionCounts[action+':rejected']||0)+1;
      block(action,error.message);if(failed.length<120)failed.push({day:currentDay,action,args,at:c.lastAt,reason:error.message});
      traceHash=digest({previous:traceHash,command:commands,day:currentDay,action,args,rejected:error.message,state:digest(c)});
      return {ok:false,reason:error.message};
    }
  }
  const controls=cultivationControls({ctx:{dao:{}},get:()=>c,
    mutate:fn=>execute('cultivationCommand',[currentCommand],fn),
    refresh(){uiCalls.refresh++;},go(){uiCalls.navigation++;},notify(){uiCalls.notifications++;},
    showSource(){throw Error('Unexpected source dialog');}});
  async function cultivation(command){
    assert.equal(currentCommand,null);currentCommand=command;
    try{assert.equal(await controls.handle(command),true);}finally{currentCommand=null;}
  }
  async function buyNeed(id,n){
    if(n<=0)return true;
    const reserve=BigInt(c.stones)/5n;
    if(GOODS[id]?.buy!=null&&n<=99&&BigInt(shopPrice(id))*BigInt(n)<=BigInt(c.stones)-reserve){
      return (await attempt('buy',[id,n],(x,t)=>buy(x,id,n,t))).ok;
    }
    // First eligible catalog guild, never future stock, price-oracle sorting,
    // retries at a later clock, or an invented grant when ordinary supply lacks.
    const eligible=GUILDS.find(g=>g.stage<=c.stage&&offerList(c,g.id).some(x=>x.id===id));
    if(!eligible){block('supply',id+': no accessible ordinary offer');return false;}
    const q=marketQuote(c,eligible.id,id);
    if(q.stock<1||BigInt(q.cost)>BigInt(c.stones)-reserve){block('supply',id+': stock, price or 20% manual cash reserve');return false;}
    const receipt='qa-profile/'+profile.id+'/'+(++serial),revision=c.trades.revision;
    const params={id,arg:eligible.id,n:1,day:q.day};
    const result=await attempt('tradeCommand',['buy',params,receipt,revision],x=>tradeCommand(x,'buy',params,receipt,revision));
    if(result.ok){const reloaded=readSave(c),before=structuredClone(reloaded);assert.equal(tradeCommand(reloaded,'buy',params,receipt,revision),false);assert.deepEqual(reloaded,before);}
    return result.ok;
  }
  async function grow(){
    const state=breakthroughReceiptState(c);
    if(state.prepared){
      const prepared=state.prepared;await cultivation('breakAttempt:'+prepared.id+':'+prepared.revision);breakAttempts++;
      if(!breakthroughReceiptState(c).receipts[0]?.success)breakFailures++;
      return true;
    }
    if(state.receipts[0]&&state.stabilizedSerial<state.receipts[0].serial){
      await cultivation('breakStabilize:'+state.receipts[0].id+':'+state.revision);return true;
    }
    const q=advanceInfo(c);
    if(q.ready){await cultivation('break');return true;}
    if(q.novice){
      const need=q.materials.find(x=>(c.inventory[x.id]||0)<x.count);
      if(need)return buyNeed(need.id,need.count-(c.inventory[need.id]||0));
    }
    if(!q.trialReady){
      if(!q.ascent.ready||!q.prepared){
        const calm=offer(c,'calm');if(!calm.condition){await cultivation('preparationCalm');return true;}
        block('preparation',calm.condition);return false;
      }
      if(!c.dao.ascension?.active){await cultivation('ascStart');ascentAttempts++;return true;}
      const a=ascentInfo(c),key=a.realm+':'+a.phase,index=candidateCursor[key]||0;
      // Learn from committed success/failure only. Never inspect step[1] or
      // ASCENSION_TRIALS' answer key to choose a correct action.
      const choice=learnedChoices[key]||ascentKeys[index%ascentKeys.length];
      await cultivation('ascChoice:'+choice);
      const after=c.dao.ascension;
      if(after.completed.includes(a.realm)||after.active?.step>a.phase)learnedChoices[key]=choice;
      else{candidateCursor[key]=index+1;ascentMistakes++;}
      return true;
    }
    if(q.required&&!q.grade)return buyNeed(q.id,1);
    if(!q.prepared){const calm=offer(c,'calm');if(!calm.condition){await cultivation('preparationCalm');return true;}}
    block('breakthrough',JSON.stringify(compactGate(q)));return false;
  }
  async function fight(enemy){
    if(manualBattleDay===currentDay){block('manualBattle','One manual battle per daily session');return false;}
    if(c.hp<stats(c).hp*.9||c.journey.mp<stats(c).mana*.8){block('manualBattle','Wait for actual rest settlement');return false;}
    const why=gate(c,enemy,c.lastAt);if(why){block('manualBattle',why);return false;}
    const result=await attempt('startBattle',[enemy.id],(x,t)=>startBattle(x,enemy.id,t,false,1));
    if(result.ok)manualBattleDay=currentDay;return result.ok;
  }
  async function manual(){
    if(c.battle||c.dao.study||c.trades.mine){block('manual','Actual battle, study or gather still active');return;}
    const breakState=breakthroughReceiptState(c);
    if(breakState.prepared||breakState.receipts[0]&&breakState.stabilizedSerial<breakState.receipts[0].serial){await grow();return;}
    if(c.journey.serial!==gearSerial){
      await attempt('quickEquip',[],x=>{quickEquip(x);normalizeVitals(x);});gearSerial=c.journey.serial;return;
    }
    if(c.journey.gear.length>120){
      const ids=c.journey.gear.filter(g=>!worn(c,g)&&cleanGear(c,g)).slice(0,30).map(g=>g.uid);
      if(ids.length){await attempt('sellUnusedGear',ids,(x,t)=>{dispose(x,ids,'sell',t);normalizeVitals(x);});return;}
    }
    const rows=progress(c),q=quests.find(x=>!rows.get(x.id)?.claimed),row=q&&rows.get(q.id);
    if(row?.ready){
      const fn=q.kind?claimCampaignQuest:claimStoryQuest,result=await attempt('claimMain',[q.id],(x,t)=>fn(x,q.id,t));
      if(result.ok&&result.value.claimed){mainClaims++;const r=readSave(c),before=structuredClone(r);assert.equal(fn(r,q.id,r.lastAt).claimed,false);assert.deepEqual(r,before);}return;
    }
    if(!q||!row?.unlocked||currentDay<lossRetryDay){await grow();return;}
    if(q.event==='areaEntered'){await attempt('visit',[q.targetId],(x,t)=>visit(x,q.targetId,t));return;}
    if(q.event==='npcTalked'){
      const npc=NPC_BY_ID[q.targetId];
      if(c.journey.area!==npc.areaId)await attempt('visit',[npc.areaId],(x,t)=>visit(x,npc.areaId,t));
      else await attempt('talkToNpc',[q.targetId],(x,t)=>talkToNpc(x,q.targetId,t));
      return;
    }
    if(q.event==='enemyDefeated'||q.event==='bossDefeated'){
      const enemy=ENEMIES[q.targetId];
      if(c.journey.area!==enemy.area){await attempt('visit',[enemy.area],(x,t)=>visit(x,enemy.area,t));return;}
      const target=['boss','hidden','leader'].includes(enemy.rank)&&(c.journey.visits[enemy.area]||0)<3?ENEMIES[AREAS[enemy.area].enemies[0]]:enemy;
      if(c.journey.lastFight?.id===enemy.id&&c.journey.lastFight.result!=='win')lossRetryDay=currentDay+2;
      if(!await fight(target))await grow();return;
    }
    if(q.event==='trialCompleted'){
      const trial=trialProgress(c).find(x=>x.id===q.targetId);
      if(trial.completed&&!trial.claimed){const result=await attempt('claimWorldTrial',[q.targetId],(x,t)=>claimWorldTrial(x,q.targetId,t));if(result.ok&&result.value.claimed)trialClaims++;return;}
      if(!trial.unlocked){block('worldTrial','Locked '+q.targetId);await grow();return;}
      if(manualBattleDay!==currentDay){const result=await attempt('startWorldTrial',[q.targetId],(x,t)=>startWorldTrial(x,q.targetId,startBattle,visit,t));if(result.ok)manualBattleDay=currentDay;return;}
    }
    block('objective',q.id+': '+q.event);await grow();
  }
  function snapshot(day){
    const rows=progress(c),q=quests.find(x=>!rows.get(x.id)?.claimed);
    const state=readSave(c);assert.deepEqual(state,c);
    return {day,at:c.lastAt,elapsedMs:c.lastAt-START,stateSha256:digest(c),stage:c.stage,level:c.realmLevel,stones:c.stones,qi:c.qi,
      wins:c.wins,inventory:structuredClone(c.inventory),equipmentCount:c.journey.gear.length,
      mainClaims,trialClaims,breakAttempts,breakFailures,ascentAttempts,ascentMistakes,battleOutcomes:{...battleOutcomes},
      nextMain:q?{id:q.id,unlocked:!!rows.get(q.id)?.unlocked,ready:!!rows.get(q.id)?.ready,event:q.event,target:q.targetId}:null,
      breakthrough:compactGate(advanceInfo(c)),clock:{...clock},commands,writer:writer.metrics(),
      autoCounts:Object.fromEntries(Object.entries(c.optimization.automation.actions).map(([id,x])=>[id,x.count])),
      autoReasons:Object.fromEntries(Object.entries(c.optimization.automation.actions).filter(([,x])=>x.enabled).map(([id,x])=>[id,x.reason])),
      autoWeights:{...c.optimization.automation.weights},saveReaderAccepted:true,traceHash};
  }
  try{
    await execute('configureProfile',[profile.id],(x,t)=>{
      ensureCampaign(x);configureAutomation(x,{enabled:false,offline:false,strategy:profile.strategy},t);
      for(const id of profile.autoActions)setAutomationAction(x,id,true,id==='AUTO-08'?{maxBattles:2}:id==='AUTO-15'||id==='AUTO-16'?{limit:1}:id==='AUTO-24'?{stock:1,limit:1}:undefined,t);
    });configured=true;
    for(let day=1;day<=days;day++){
      currentDay=day;const commandStart=commands,stoneStart=c.stones,winStart=c.wins,claimStart=mainClaims;
      const end=START+day*DAY,start=end-SESSION;
      assert.equal(c.optimization.automation.enabled,false,'Manager must be disabled before offline interval');
      await execute('loginSettle',[day],undefined,start);
      for(let step=0;step<MANUAL/CADENCE;step++){
        await execute('manualClock',[step],undefined,start+step*CADENCE);
        await manual();
      }
      await execute('managerEnable',[profile.id],(x,t)=>configureAutomation(x,{enabled:true},t),start+MANUAL);
      for(let elapsed=CADENCE;elapsed<=SESSION-MANUAL;elapsed+=CADENCE)
        await execute('managerClock',[elapsed],undefined,start+MANUAL+elapsed);
      for(const [id,a] of Object.entries(c.optimization.automation.actions))if(a.enabled&&a.reason!=='Đã thực hiện')block(id,a.reason);
      await execute('managerDisable',[],(x,t)=>configureAutomation(x,{enabled:false},t));
      assert.equal(c.lastAt,end);completedDays=day;
      daily.push({day,at:end,commands:commands-commandStart,stage:c.stage,level:c.realmLevel,stones:c.stones,
        stoneNet:String(BigInt(c.stones)-BigInt(stoneStart)),wins:c.wins-winStart,mainClaims:mainClaims-claimStart,stateSha256:digest(c),traceHash});
      if(LONGRUN_MILESTONES.includes(day)||day===days){
        snapshots.push(snapshot(day));
        await onProgress({profile:profile.id,day,snapshot:structuredClone(snapshots.at(-1)),wallMs:performance.now()-wallStart,sourceStart});
      }
    }
  }catch(error){stopped={reason:error.message,day:currentDay,at:c.lastAt,stack:error.stack};}
  const sourceEnd=await provenance(runtimeSourceSha),sourceStable=JSON.stringify(sourceStart)===JSON.stringify(sourceEnd);
  const status=!sourceStable?'SOURCE_CHANGED':stopped?stopped.reason.startsWith('QA_')?'INCOMPLETE_BUDGET':'ERROR':'COMPLETED_DIAGNOSTIC';
  return {schemaVersion:1,kind:'QA_AUTHORED_SCHEDULED_NATURAL_PROFILE_DIAGNOSTIC',status,profile,sourceStart,sourceEnd,sourceStable,
    origin,scope:{naturalEarnedOnly:!origin.injected,resourceGrants:0,levelOverrides:0,enemyOverrides:0,questCounterOverrides:0,
      actualCommands:true,actualSettleSlot:true,strictInMemoryWriter:true,realIndexedDB:false,browser:false,writerLease:false,
      humanPacingVerified:false,originalSixProfilesRecovered:false,wholeGameBalanceCertified:false,fullR4Acceptance:false},
    policy:{start:START,startLocal:'2026-12-11 07:00:00 Asia/Ho_Chi_Minh',difficulty:journeyBuilds[profile.build].difficulty,
      offlineCapMs:difficulty(initial).hours*3600000,forceOffline:false,snapshotTiming:'Exactly start + day * 86400000 after that day\'s two-minute session.',
      dailyCommands:'Twelve five-second manual decision slots, then one minute of canonical AUTO, disabled between sessions.',
      manualSupply:'Actual shop or first eligible catalog guild, current offer only, retain 20% of cash before each manual purchase.',
      ascent:'Trial and error from committed phase outcomes, sorted public actions; learned choices kept only in QA policy memory, no answer-key access.',
      questRoute:'First unclaimed main quest in catalog order; ordinary visible progress and target IDs. One manual battle per daily session; AUTO at most two per day.',
      automation:'Existing default budget and canonical strategy weights; same explicit action allowlist. No invented costs or production.',
      pairedSeeds:'Same build shares seed across two different strategies. Build and strategy are confounded across the six profiles; not a causal strategy ranking.'},
    requestedDays:days,completedDays,requestedMilestones:LONGRUN_MILESTONES.filter(x=>x<=days),snapshots,daily,
    initial:{stage:initial.stage,level:initial.realmLevel,stones:initial.stones,inventory:initial.inventory,stateSha256:digest(initial)},
    final:snapshot(completedDays),character:c,clock,commands,writer:writer.metrics(),actionCounts,blocked:Object.values(blocked),rejections:failed,
    observedFailures:{breakFailures,ascentMistakes,battleOutcomes,battleFailures},learnedChoices,traceHash,configured,stopped,uiCalls,wallMs:performance.now()-wallStart,
    limitations:['Authored synthetic schedule, not human pacing or recovered original profile definitions.',
      'No player persistence, actual IndexedDB, leases, UI click flow or browser performance is exercised.',
      'One deterministic seed per build and two strategies per build; no all-build or statistical balance conclusion.',
      'Daily offline gaps intentionally lose elapsed time above the actual eight-hour normal cap.',
      'AUTO runs only during a one-minute daily window; it is disabled through actual configuration before every long gap.',
      'The headless route uses visible quest IDs and a deterministic limited policy; unavailable content remains a recorded bottleneck.',
      'No profession catalog, advanced companion acquisition, side-quest completion, all-owner optimization or stress-fixture coverage is implied.']};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [output,source='HEAD',daysText='1095',idsText='all',budgetText='50000']=process.argv.slice(2);
  assert(output,'Output directory required');await fs.mkdir(output,{recursive:true});
  const profiles=idsText==='all'?LONGRUN_PROFILES:idsText.split(',').map(id=>{const p=LONGRUN_PROFILES.find(x=>x.id===id);assert(p,'Unknown profile '+id);return p;});
  const results=[];
  for(const profile of profiles){
    const progressSnapshots=[];
    const report=await runNaturalProfileLongrun({profileId:profile.id,days:Number(daysText),runtimeSourceSha:source,maxCommands:Number(budgetText),
      onProgress:async event=>{
        progressSnapshots.push(event);
        await fs.writeFile(output+'/'+profile.id+'.progress.json',JSON.stringify({kind:'IN_PROGRESS_DIAGNOSTIC',profile:profile.id,events:progressSnapshots},null,2)+'\n');
        console.log(JSON.stringify({progress:true,profile:profile.id,day:event.day,stage:event.snapshot.stage,level:event.snapshot.level,mainClaims:event.snapshot.mainClaims,wallMs:event.wallMs}));
      }});
    const path=output+'/'+profile.id+'.json';await fs.writeFile(path,JSON.stringify(report,null,2)+'\n');
    const summary={profile:profile.id,status:report.status,completedDays:report.completedDays,milestones:report.snapshots.map(x=>x.day),
      stage:report.final.stage,level:report.final.level,stones:report.final.stones,mainClaims:report.final.mainClaims,
      commands:report.commands,wallMs:report.wallMs,clock:report.clock,sourceStable:report.sourceStable,stopped:report.stopped,
      reportSha256:digest(await fs.readFile(path,'utf8'))};results.push(summary);console.log(JSON.stringify(summary));
  }
  const complete=results.every(r=>r.status==='COMPLETED_DIAGNOSTIC');
  await fs.writeFile(output+'/summary.json',JSON.stringify({kind:'QA_AUTHORED_SIX_PROFILE_LONGRUN',status:complete?'COMPLETED_DIAGNOSTIC':'INCOMPLETE',
    source,requestedDays:Number(daysText),results,wholeGameBalanceCertified:false,humanPacingVerified:false},null,2)+'\n');
  if(!complete)process.exitCode=1;
}
