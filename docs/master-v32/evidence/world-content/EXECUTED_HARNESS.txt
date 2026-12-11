import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readSave} from '../dist/game/storage.js';
import {settleSlot} from '../dist/game/settle.js';
import {stats} from '../dist/game/engine.js';
import {WORLD_TRIALS,NPCS,trialProgress} from '../dist/game/site-master/campaign.js';
import {campaignControls} from '../dist/ui/campaign-views.js';
import {AREAS} from '../dist/game/world.js';
import {createNaturalJourneyWriter} from './natural-journey-writer.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const sourceFile=new URL('../docs/master-v32/evidence/natural-side/SIDE_330_REPORT.json',import.meta.url);
const INPUT_SHA='56d174437ce149a7343255cba89cbcb8bfcfd5e956f1719f83cce9ee724690d9';
const sha=b=>createHash('sha256').update(b).digest('hex'),digest=x=>sha(JSON.stringify(x));
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
async function provenance(){assert.equal(git('diff','--name-only','HEAD','--','dist'),'');return {gitHead:git('rev-parse','HEAD'),runtimeTreeSha:git('rev-parse','HEAD:dist'),gameTreeSha:git('rev-parse','HEAD:dist/game'),harnessSha256:sha(await fs.readFile(fileURLToPath(import.meta.url))),writerSha256:sha(await fs.readFile(new URL('./natural-journey-writer.mjs',import.meta.url)))};}

// Finish only the missing guardian trials and NPC conversations from the
// previously earned and hash-bound main220/side330 character. No world flags,
// resource, level, equipment, enemy or RNG values are assigned by this driver.
export async function runWorldContentContinuation(){
 const bytes=await fs.readFile(sourceFile);assert.equal(sha(bytes),INPUT_SHA);const prior=JSON.parse(bytes);
 assert.equal(prior.status,'PASS');assert.equal(prior.claims.length,330);assert.equal(prior.sourceStable,true);
 const sourceStart=await provenance();assert.equal(sourceStart.gameTreeSha,prior.sourceEnd.gameTreeSha);
 const origin=readSave(prior.character);assert.equal(digest(origin),prior.final.stateSha256);
 const writer=createNaturalJourneyWriter(origin);let c=writer.get(),active=null;const trace=[],trials=[],talks=[],ui={refreshes:0,notifications:0,dialogs:[]};
 async function apply(action,args,change,at=c.lastAt){
  assert(trace.length<1000,'Bounded world continuation exceeded1000 actions');const before=c;
  const result=await settleSlot(writer.edit,c.id,at,false,change);c=result.c;assert.deepEqual(readSave(c),c);assert.equal(c.id,origin.id);
  trace.push({n:trace.length+1,action,args,at:c.lastAt,stoneDelta:String(BigInt(c.stones)-BigInt(before.stones)),stones:c.stones,wins:c.wins,revision:writer.metrics().revision,offline:!!result.value.harvest,creditedMs:result.value.harvest?.ms??null,stateSha256:digest(c)});
 }
 const controls=campaignControls({ctx:{},get:()=>c,mutate:fn=>apply('campaignCommand',[active],fn),refresh(){ui.refreshes++;},notify(){ui.notifications++;},show(html,name){ui.dialogs.push({name,htmlSHA256:sha(html),characters:html.length});},go(){}});
 async function command(value){assert.equal(active,null);active=value;try{assert.equal(await controls.handle(value),true);}finally{active=null;c=writer.get();}}
 const wait=ms=>apply('settle',[ms],undefined,c.lastAt+ms);
 let failure=null;
 const remaining=trialProgress(c).filter(t=>!t.completed);assert.equal(WORLD_TRIALS.length,110);assert.equal(remaining.length,11);assert(remaining.every(t=>t.id.endsWith('.guardian')&&t.unlocked));
 try{
  for(const q of remaining){
   if(c.hp<stats(c).hp*.9||c.journey.mp<stats(c).mana*.8)await wait(120000);
   await command('campaignTrial:'+q.id);await wait(90000);
   const row=trialProgress(c).find(x=>x.id===q.id);assert(row.completed,'Canonical guardian trial did not complete: '+q.id);assert.equal(c.battle,null);
   const before=structuredClone(c);await command('campaignTrialClaim:'+q.id);assert.equal(BigInt(c.stones)-BigInt(before.stones),BigInt(row.rewardStones));
   const paid=structuredClone(c);await command('campaignTrialClaim:'+q.id);assert.deepEqual(c,paid,'Trial reward replay changed current character');
   trials.push({id:q.id,enemyId:q.enemyId,rewardStones:row.rewardStones,bestMs:row.bestMs,receipt:c.missions.campaign.trials[q.id].lastReceipt,currentUnchangedOnReplay:true});
  }
  for(const npc of NPCS){
   if(c.missions.campaign.npcs[npc.id]===true)continue;
   if(c.journey.area!==npc.areaId)await command('campaignVisit:'+npc.areaId);
   const before=structuredClone(c),dialogs=ui.dialogs.length;await command('campaignTalk:'+npc.id);
   assert.equal(c.missions.campaign.npcs[npc.id],true);assert.equal(c.rng,before.rng);assert.equal(c.stones,before.stones);assert.deepEqual(c.inventory,before.inventory);assert.equal(ui.dialogs.length,dialogs+1);
   talks.push({id:npc.id,name:npc.nameVi,areaId:npc.areaId,dialogueLines:npc.dialogue.length,dialogueSHA256:digest(npc.dialogue),renderedDialog:ui.dialogs.at(-1),noEconomicChange:true});
  }
 }catch(error){failure={message:error.message,stack:error.stack,lastTrace:trace.at(-1)};}
 const sourceEnd=await provenance(),stable=JSON.stringify(sourceStart)===JSON.stringify(sourceEnd);
 const finalCounts={trialsCompleted:WORLD_TRIALS.filter(t=>c.missions.campaign.trials[t.id]?.completed).length,trialsRewarded:WORLD_TRIALS.filter(t=>c.missions.campaign.trials[t.id]?.rewarded).length,npcsSeen:NPCS.filter(n=>c.missions.campaign.npcs[n.id]===true).length,areasVisited:Object.keys(AREAS).filter(id=>c.journey.visits[id]>0).length};
 if(!failure){assert.deepEqual(finalCounts,{trialsCompleted:110,trialsRewarded:110,npcsSeen:200,areasVisited:55});for(const section of ['story','campaign'])for(const [id,v]of Object.entries(origin.missions[section].claimed))assert.equal(c.missions[section].claimed[id],v);}
 return {schemaVersion:1,kind:'HEADLESS_EARNED_WORLD_CONTENT_CONTINUATION',status:!stable?'SOURCE_CHANGED':failure?'ERROR':'PASS',sourceStart,sourceEnd,sourceStable:stable,input:{file:'docs/master-v32/evidence/natural-side/SIDE_330_REPORT.json',sha256:INPUT_SHA,sourceSha:prior.sourceStart.gitHead,characterSha256:prior.final.stateSha256,mainClaimsRetained:220,sideClaimsRetained:330},scope:{resourceGrants:0,levelOverrides:0,enemyOverrides:0,progressOverrides:0,rngOverrides:0,actualCampaignController:true,actualSettleSlot:true,realIndexedDB:false,nativeDom:false,writerLease:false,virtualClock:true,humanPacingEstimate:false},initial:{stage:origin.stage,level:origin.realmLevel,stones:origin.stones,wins:origin.wins,npcsSeen:Object.values(origin.missions.campaign.npcs).filter(x=>x===true).length,trialsCompleted:110-remaining.length},final:{stage:c.stage,level:c.realmLevel,stones:c.stones,wins:c.wins,elapsedMs:c.lastAt-origin.lastAt,stateSha256:digest(c),...finalCounts},trials,talks,ui,trace,writer:writer.metrics(),failure,character:c,limitations:['Continues the exact earned stage37 result of the proven main220/side330 path; it does not repeat those claims.', 'One saved character/build and virtual clock; no human pacing, broad balance or full400 certification.', 'Headless controller callbacks and a strict in-memory writer; no IndexedDB, browser input, session provider or writer lease.', 'Existing NPC dialogue is presented by the canonical controller; no biography/affinity/quest flags are invented.', 'Replay preserves current character but advances a normal writer revision; it is not a storage-level no-write receipt.']};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const report=await runWorldContentContinuation();if(process.argv[2])await fs.writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,initial:report.initial,final:report.final,newTrials:report.trials.length,newTalks:report.talks.length,actions:report.trace.length,failure:report.failure,sourceStable:report.sourceStable},null,2));if(report.status!=='PASS')process.exitCode=1;}
