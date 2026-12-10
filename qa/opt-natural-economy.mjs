// Gate E: natural-resource scenario matrix. Every progression/resource mutation
// below goes through public game commands. No stage, HP, inventory, XP or money
// grants. This is a specified scripted workload, not universal balance proof.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {difficulty} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {perform} from '../dist/game/dao-play.js';
import {startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {startGather} from '../dist/game/trades/land.js';
import {visit,retreat} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {quickEquip,cleanGear,dispose,availableGear} from '../dist/game/equipment.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {ARTIFACTS,FORMATIONS,realmOf} from '../dist/game/expansion/catalog.js';
import {BEASTS,PUPPETS} from '../dist/game/expansion/companion-catalog.js';
import {acquireBeast,identifyCompanionEgg,hatchCompanion,deployCompanion,craftPuppet} from '../dist/game/expansion/companions.js';
import {acquireArtifact,assignArtifact,acquireFormation,assignFormation} from '../dist/game/expansion/artifacts.js';
import {syncCollections} from '../dist/game/expansion/codex.js';
import {STRATEGIES,configureAutomation,setAutomationAction,domicileUpgradeInfo,upgradeDomicile,dailyEncounterView,chooseDailyEncounter,startTowerChallenge,settleTower,validOptimization,automationBudgetView} from '../dist/game/optimization/index.js';
export const CHECKPOINTS=[1,7,30,90,180,365,730,1095];
const BUILDS={guardian:{root:'hoa',body:'duong',origin:'san',talent:'kiem'},cultivator:{root:'thuy',body:'linh',origin:'thu',talent:'minh'},merchant:{root:'moc',body:'pham',origin:'thuong',talent:'duyen'},defender:{root:'tho',body:'pham',origin:'thegia',talent:'kiem'}};
const DIFFICULTIES=['easy','normal','hard','inverse','destiny'];
export function runOptNatural({mode='normal',strategy='balanced',build='guardian',seed=1,days=1095,activeMs=60000,activeCadence=1,onSnapshot=()=>{}}={}){
 const c=createCharacter({name:'Natural OPT045',avatar:'son',gender:'Không xác định',...BUILDS[build],difficulty:mode,seed:'opt045/'+mode+'/'+strategy+'/'+build+'/'+seed},1740000000123);
 const out={kind:'NATURAL_NO_GRANTS',difficulty:mode,strategy,build,seed,days:0,requestedDays:days,offlineCapHours:difficulty(c).hours,activeSessionMs:activeMs,activeCadence,activeDays:0,automationOffline:false,operations:{},spending:{},income:{},blocked:{},snapshots:[],errors:[],validationChecks:0,replayChecks:0};
 let activeTime=0,day=0;
 function action(name,fn){const before=BigInt(c.stones),result=fn();normalizeVitals(c);out.operations[name]=(out.operations[name]||0)+1;const delta=BigInt(c.stones)-before;if(delta){const map=delta<0n?out.spending:out.income;map[name]=String(BigInt(map[name]||0)+(delta<0n?-delta:delta))}return result}
 function tick(ms,offline=false){if(ms<=0)return;advance(c,c.lastAt+ms,offline,true);if(!offline)activeTime+=ms}
 function optional(name,stones,items,fn){const reserve=Math.max(20,advanceInfo(c).cost*2);if(BigInt(c.stones)<BigInt(stones+reserve)||Object.entries(items||{}).some(([id,n])=>(c.inventory[id]||0)<n||c.journey.locked[id]||c.journey.bagStars?.[id])){out.blocked[name]='reserve/material';return false}action(name,fn);delete out.blocked[name];return true}
 function toggle(id,enabled,options){const a=c.optimization.automation.actions[id];if(a.enabled!==enabled||options&&Object.entries(options).some(([k,v])=>JSON.stringify(a.options[k])!==JSON.stringify(v)))action('configure_'+id,()=>setAutomationAction(c,id,enabled,options,c.lastAt))}
 function peace(){
  toggle('AUTO-08',false);toggle('AUTO-09',false);toggle('AUTO-03',false);toggle('AUTO-04',false);
  for(let i=0;i<95&&c.battle;i++)tick(1000);if(c.battle)action('retreat',()=>retreat(c,c.lastAt));
  if(c.dao.study)tick(c.dao.study.left);if(c.trades.mine)tick(c.trades.mine.left+1);settleTower(c,c.lastAt);
 }
 action('configureManager',()=>configureAutomation(c,{enabled:true,offline:false,strategy,budget:{periodLimit:'300',reservePercent:20,reserveStones:'10',protectBreakthrough:true,itemLimit:30}},c.lastAt));
 for(const id of ['AUTO-02','AUTO-06','AUTO-07','AUTO-15','AUTO-16','AUTO-18','AUTO-19','AUTO-20','AUTO-21','AUTO-22','AUTO-23'])toggle(id,true);
 toggle('AUTO-02',true,{minChance:50});toggle('AUTO-17',true,{maxRarity:0,limit:4});
 function core(){
  for(let n=0;n<4;n++){const a=advanceInfo(c);if(!a.prepared||a.guidance.preparationSessions>0){action('calm',()=>perform(c,'calm','','',c.lastAt));tick(30000)}else break}
  for(let n=0;n<30;n++){
   let a=advanceInfo(c);
   if(a.ascent?.available&&!a.ascent.done&&a.ascent.ready){action('ascent',()=>startAscent(c));for(const [,choice] of ASCENSION_TRIALS[a.ascent.realm].steps)action('ascentChoice',()=>ascentChoice(c,choice));a=advanceInfo(c)}
   if(a.required&&!a.grade&&a.id){const q=quote(c,'thanhVan',a.id);if(q.stock>0&&BigInt(c.stones)>=BigInt(q.cost+10)){action('buyGatePill',()=>trade(c,'thanhVan',a.id,1,false,q.day));a=advanceInfo(c)}}
   if(!a.ready||a.chance<50)break;action('coreBreakthrough',()=>breakthrough(c,c.lastAt));
  }
 }
 function manage(){
  action('quickEquip',()=>quickEquip(c));const spares=c.journey.gear.filter(g=>cleanGear(c,g));
  if(spares.length>12)action('sellSpare',()=>dispose(c,spares.slice(0,spares.length-8).map(g=>g.uid),'sell',c.lastAt));
  const e=c.expansion,r=realmOf(c);
  if(r>=1&&!Object.keys(e.companions.beasts).length&&!e.companions.egg){const b=Object.values(BEASTS).find(x=>x.realm===1);optional('acquireBeast',b.price,{},()=>acquireBeast(c,b.id))}
  if(e.companions.egg&&!e.companions.egg.identified)optional('identifyEgg',3,{},()=>identifyCompanionEgg(c));
  if(e.companions.egg?.identified&&e.companions.egg.remaining===0)action('hatchBeast',()=>hatchCompanion(c));
  if(!e.companions.activeBeast){const b=Object.values(e.companions.beasts).find(x=>x.health>0);if(b)action('deployBeast',()=>deployCompanion(c,'beast',b.id))}
  if(r>=3&&!Object.keys(e.companions.puppets).length){const p=Object.values(PUPPETS).find(x=>x.realm===3);optional('craftPuppet',p.price,{puppetCore:p.realm+2},()=>craftPuppet(c,p.id))}
  if(!e.companions.activePuppet){const p=Object.values(e.companions.puppets).find(x=>x.health>0&&x.energy>0);if(p)action('deployPuppet',()=>deployCompanion(c,'puppet',p.id))}
  if(r>=1&&!Object.keys(e.artifacts.owned).length){const a=Object.values(ARTIFACTS).find(x=>x.realm===1);optional('acquireArtifact',a.price,{spiritEssence:3},()=>{acquireArtifact(c,a.id);assignArtifact(c,'bound',a.id)})}
  if(r>=2&&!Object.keys(e.formations.owned).length){const f=Object.values(FORMATIONS).find(x=>x.realm<=r&&x.kind==='combat');optional('acquireFormation',f.price,{formationInk:f.realm+1},()=>{acquireFormation(c,f.id);assignFormation(c,f.id)})}
  if(day%7===0)for(const id of ['meditation','field','forge','array']){const q=domicileUpgradeInfo(c,id);if(q.available)optional('build_'+id,q.cost.stones,q.cost.materials,()=>upgradeDomicile(c,id,q.level,c.lastAt))}
 }
 for(day=1;day<=days;day++)try{
  const loginAt=c.lastAt,activeDay=day<=7||day%activeCadence===0||CHECKPOINTS.includes(day)||day===days;
  if(activeDay){out.activeDays++;peace();syncCollections(c,c.lastAt);
  for(const offer of dailyEncounterView(c,c.lastAt).offers)if(!offer.claimed)action('dailyEncounter',()=>chooseDailyEncounter(c,offer.id,offer.kind==='merchant'&&BigInt(c.stones)<30n?'decline':'accept',c.lastAt));
  core();manage();
  // A real gather/sell action supplies a small recurring economy without gifts.
  if(c.journey.area!=='village')action('visitGather',()=>visit(c,'village',c.lastAt));
  action('gather',()=>startGather(c,'herb04_hoi_xuan'));tick(c.trades.mine.left);
  const q=quote(c,'thanhVan','herb04_hoi_xuan');if((c.inventory.herb04_hoi_xuan||0)>2)action('sellHerb',()=>trade(c,'thanhVan','herb04_hoi_xuan',1,true,q.day));
  const area=Object.values(AREAS).filter(x=>x.stage<=Math.max(0,c.stage-4)).at(-1);
  if(c.journey.area!==area.id)action('visitHunt',()=>visit(c,area.id,c.lastAt));
  toggle('AUTO-08',true,{area:area.id,maxBattles:strategy==='combat'?10:strategy==='hoard'?2:4});
  toggle('AUTO-06',true,{threshold:35,limit:4});toggle('AUTO-07',true,{threshold:25,limit:4});
  toggle('AUTO-24',strategy==='combat'||strategy==='balanced',{allowlist:['hpPill','mpPill'],stock:2,limit:2});
  tick(activeMs);peace();core();
  if(day%7===0&&availableGear(c)>5&&!c.optimization.tower.active){
   // Tower entry can be blocked normally by HP/realm/Boss requirements.
   try{action('towerAttempt',()=>startTowerChallenge(c,c.lastAt));peace()}catch(error){if(!(error instanceof Error)||error instanceof TypeError||error instanceof ReferenceError)throw error;out.blocked.tower=error.message}
  }
  }
  tick(Math.max(0,loginAt+86400000-c.lastAt),true);
  assert(BigInt(c.qi)>=0n&&BigInt(c.stones)>=0n);assert(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));assert(validOptimization(c));out.validationChecks++;
  if(CHECKPOINTS.includes(day)||day===days){
   const restored=readSave(JSON.parse(JSON.stringify(c)));assert.deepEqual(restored.optimization,c.optimization);assert.equal(restored.stones,c.stones);out.validationChecks++;
   const before=JSON.stringify(c);advance(c,c.lastAt,true,true);assert.equal(JSON.stringify(c),before);out.replayChecks++;
   out.snapshots.push({day,breakthroughChance:advanceInfo(c).chance,minimumAutoChance:c.optimization.automation.actions['AUTO-02'].options.minChance,realm:realmOf(c),stage:c.stage,level:c.realmLevel,stones:c.stones,qi:c.qi,wins:c.wins,foundation:c.dao.foundation,heart:{resolve:c.dao.resolve,mind:c.dao.mind,demons:c.dao.demons},tower:c.optimization.tower.cleared,domicile:{...c.optimization.domicile.levels},owned:{artifacts:Object.keys(c.expansion.artifacts.owned).length,formations:Object.keys(c.expansion.formations.owned).length,beasts:Object.keys(c.expansion.companions.beasts).length,puppets:Object.keys(c.expansion.companions.puppets).length},budget:automationBudgetView(c,c.lastAt,{advanceInfo}),automation:Object.fromEntries(Object.entries(c.optimization.automation.actions).map(([id,a])=>[id,{count:a.count,reason:a.reason}])),coreBlockers:advanceInfo(c).blockers.map(x=>({id:x.id,current:x.current,target:x.target})),blocked:{...out.blocked}});onSnapshot(out.snapshots.at(-1));
  }
  out.days=day;
 }catch(error){out.errors.push({day,error:error.message,stack:error.stack});break}
 out.activeMs=activeTime;out.simulatedMs=c.lastAt-c.createdAt;out.finalComplete=!!c.dao.ascension?.finalComplete;return out;
}
function sourceDigest(){
 const hash=createHash('sha256');
 function walk(dir){for(const name of readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const path=dir+'/'+name.name;if(name.isDirectory())walk(path);else if(path.endsWith('.js'))hash.update(path+'\0').update(readFileSync(path))}}
 walk('dist/game');return hash.digest('hex');
}
export async function runOptNaturalMatrix({days=1095,output='qa/results/opt-natural-economy.json',limit=60,activeCadence=1,startIndex=0,stride=1,workers=6}={}){
 const start=Date.now(),runs=[],builds=Object.keys(BUILDS),profiles=Object.keys(STRATEGIES),tasks=[];let index=0;
 assert(Number.isInteger(startIndex)&&startIndex>=0&&Number.isInteger(stride)&&stride>=1&&startIndex<stride,'Invalid shard');
 const runtimeSha256=sourceDigest(),commit=process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null;
 await mkdir(output.slice(0,output.lastIndexOf('/')),{recursive:true});
 const caseDirectory=output.replace(/\.json$/,'-cases');await mkdir(caseDirectory,{recursive:true});
 for(const mode of DIFFICULTIES)for(const strategy of profiles)for(let seed=1;seed<=2;seed++){
  const caseIndex=index++,build=builds[caseIndex%builds.length];if(caseIndex>=limit||caseIndex%stride!==startIndex)continue;
  tasks.push({mode,strategy,build,seed,days,activeCadence,caseIndex,runtimeSha256,commit,output:caseDirectory+'/case-'+String(caseIndex).padStart(3,'0')+'.json'});
 }
 assert(tasks.length>0,'Shard selects no natural scenarios');
 const queue=[...tasks],count=Math.max(1,Math.min(workers,availableParallelism(),queue.length));let completed=0;
 await new Promise((resolve,reject)=>{
  const pool=[];
  const fail=error=>{for(const w of pool)w.terminate();reject(error)};
  const dispatch=worker=>{const task=queue.shift();if(task)worker.postMessage(task);else worker.terminate()};
  for(let n=0;n<count;n++){
   const worker=new Worker(new URL(import.meta.url),{workerData:{role:'natural-case'}});pool.push(worker);
   worker.on('error',fail);worker.on('message',message=>{
    if(message.error){fail(Error(message.error));return}
    const result=message.result;runs.push(result);completed++;
    console.log(JSON.stringify({case:result.caseIndex,completed,total:tasks.length,difficulty:result.difficulty,strategy:result.strategy,build:result.build,days:result.days,realm:result.snapshots.at(-1)?.realm,errors:result.errors.map(x=>x.error),elapsedMs:Date.now()-start}));
    dispatch(worker);if(completed===tasks.length)resolve();
   });dispatch(worker);
  }
 });
 runs.sort((a,b)=>a.caseIndex-b.caseIndex);
 const failed=runs.filter(r=>r.errors.length||r.days!==days),summary={kind:'NATURAL_NO_GRANTS',runs:runs.length,failed:failed.length,requestedCaseIndices:tasks.map(x=>x.caseIndex),startIndex,stride,workers:count,sourceCommit:commit,runtimeSha256,runtimeUnchanged:sourceDigest()===runtimeSha256,days,activeCadence,checkpoints:CHECKPOINTS.filter(x=>x<=days),durationMs:Date.now()-start,difficulties:[...new Set(runs.map(x=>x.difficulty))],strategies:[...new Set(runs.map(x=>x.strategy))],builds:[...new Set(runs.map(x=>x.build))],method:'Five difficulties × six presets × two seeds; four starting builds rotated across the60-scenario full matrix. Every simulated day settles difficulty-capped passive offline time.60-second active automation sessions run on days1–7, every'+activeCadence+'days and the declared checkpoints, with public preparation/gather/management commands. Automation offline opt-out is intentional; this is not a24/7 automation soak. No direct progression or resource grants. Offline economy retains80% efficiency.',passCriteria:'All scenarios reach the requested simulated day; no negative/nonfinite resources, invalid state, duplicate settlement or save roundtrip loss. Reaching maximum realm is observed, not forced or claimed as a required outcome.'};
 await mkdir(output.slice(0,output.lastIndexOf('/')),{recursive:true});await writeFile(output,JSON.stringify({summary,runs},null,2));console.log(JSON.stringify(summary));if(failed.length)process.exitCode=1;return {summary,runs};
}
if(!isMainThread&&workerData?.role==='natural-case')parentPort.on('message',async task=>{
 try{const result=runOptNatural(task);Object.assign(result,{caseIndex:task.caseIndex,sourceCommit:task.commit,runtimeSha256:task.runtimeSha256});await writeFile(task.output,JSON.stringify(result,null,2));parentPort.postMessage({result})}
 catch(error){parentPort.postMessage({error:error.stack||error.message})}
});
else if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await runOptNaturalMatrix({days:Number(process.env.TTPT_OPT_NATURAL_DAYS)||1095,limit:Number(process.env.TTPT_OPT_NATURAL_LIMIT)||60,activeCadence:Number(process.env.TTPT_OPT_NATURAL_CADENCE)||1,startIndex:Number(process.env.TTPT_OPT_NATURAL_START_INDEX)||0,stride:Number(process.env.TTPT_OPT_NATURAL_STRIDE)||1,workers:Number(process.env.TTPT_OPT_NATURAL_WORKERS)||6,output:process.env.TTPT_OPT_NATURAL_OUTPUT||'qa/results/opt-natural-economy.json'});
