// V0.5 natural resource QA. Every progression/resource change below goes through
// existing public game commands or elapsed-time settlement. No stage, balance,
// inventory, HP, XP, task-counter or contribution grants are used.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {difficulty,VERSION} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {perform} from '../dist/game/dao-play.js';
import {foundationTrainingInfo} from '../dist/game/heart-trials.js';
import {startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {startGather,inRegion,stockNode} from '../dist/game/trades/land.js';
import {catalog as TRADE_CATALOG} from '../dist/game/trades/catalog.js';
import {learnJob} from '../dist/game/trades/state.js';
import {visit,startFarm,stopFarm,retreat} from '../dist/game/combat.js';
import {AREAS} from '../dist/game/world.js';
import {GOODS} from '../dist/game/items.js';
import {availableGear,cleanGear,dispose,quickEquip,buy} from '../dist/game/equipment.js';
import {normalizeVitals} from '../dist/game/stats.js';
import {realmOf} from '../dist/game/expansion/catalog.js';
import {syncCollections,claimDiscovery,claimCodexMilestone,CODEX_MILESTONES,codexProgress} from '../dist/game/expansion/codex.js';
import {questBoard,claimQuest,permanentQuestBoard,claimPermanentQuest} from '../dist/game/expansion/quests.js';
import {SECTS,BUILDINGS,ROLES,ASSIGNMENTS,LIMITS,validSect,sectOffer,performSectAction} from '../dist/game/sect/index.js';
export const CHECKPOINTS=[1,7,30,90,180,365];
const MODES=['easy','normal','hard','inverse','destiny'],DAY=86400000;
const START_AT=Date.UTC(2025,1,20,0,0,0);
const POLICY={build:{root:'hoa',body:'duong',origin:'san',talent:'kiem'},activeSessionMs:600000,offlineAutomation:false,maxGatherPerDay:2,donationQuantity:2,missionOrder:['gather','hunt','cultivate'],rankPromotion:'one_per_day',reserve:'max(35, next breakthrough cost * 2 + mandatory pill price + 25)',optionalFounders:'one normal case from a new character; gather required nonpurchasable herbs/ores at their real locations, waiting for node replenishment when necessary',activeTimeExtension:'core preparation and targeted founder gathering may exceed the nominal ten-minute session; all elapsed time is measured',checkpoints:CHECKPOINTS};
function digestTree(){
 const h=createHash('sha256');
 function walk(dir){for(const f of readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const path=dir+'/'+f.name;if(f.isDirectory())walk(path);else if(path.endsWith('.js'))h.update(path+'\0').update(readFileSync(path));}}
 walk('dist/game');return h.digest('hex');
}
export function runSectNatural({mode='normal',affiliation='thanhvan',days=365,seed=1}={}){
 assert(MODES.includes(mode));assert(affiliation==='solo'||affiliation==='founder'||Object.hasOwn(SECTS,affiliation));assert(Number.isSafeInteger(days)&&days>=1&&days<=1095);
 // Same character seed/options within a difficulty: only sect choices differ.
 const seedText='sect050/'+mode+'/guardian/'+seed;
 const c=createCharacter({name:'Natural Sect050',avatar:'son',gender:'Không xác định',...POLICY.build,difficulty:mode,seed:seedText},START_AT);
 const out={kind:'NATURAL_NO_GRANTS',difficulty:mode,affiliation,seed:seedText,build:'guardian',requestedDays:days,days:0,offlineCapHours:difficulty(c).hours,initial:{stage:c.stage,stones:c.stones,inventory:structuredClone(c.inventory)},operations:{},income:{},spending:{},firstUsed:{},blocked:{},progress:[],errors:[],activeMs:0,validationChecks:0,replayChecks:0,joinDay:null,firstSectTaskDay:null,firstShopDay:null,founderStageDay:null,foundDay:null,founderRequested:false,minStoneBalance:c.stones};
 let day=0,request=0;
 const ledger=(name,before)=>{const delta=BigInt(c.stones)-before;if(delta){const target=delta>0n?out.income:out.spending;target[name]=String(BigInt(target[name]||0)+(delta>0n?delta:-delta));}if(BigInt(c.stones)<BigInt(out.minStoneBalance))out.minStoneBalance=c.stones;};
 function action(name,fn){syncCollections(c,c.lastAt);const before=BigInt(c.stones),result=fn();normalizeVitals(c);syncCollections(c,c.lastAt);out.operations[name]=(out.operations[name]||0)+1;out.firstUsed[name]??=day;ledger(name,before);return result;}
 function tick(ms,offline=false){if(ms<=0)return;const before=BigInt(c.stones);advance(c,c.lastAt+ms,offline);if(!offline)out.activeMs+=ms;ledger(offline?'offlineSettlement':'activeSettlement',before);}
 function peace(){
  if(c.journey.farm.active)action('stopFarm',()=>stopFarm(c,'Quản lý tông môn và chuẩn bị tu hành',c.lastAt));
  for(let i=0;i<95&&c.battle;i++)tick(1000);
  if(c.battle)action('retreat',()=>retreat(c,c.lastAt));
  if(c.dao.study)tick(c.dao.study.left||30000);if(c.trades.mine)tick(c.trades.mine.left+1);
 }
 function reserve(){const a=advanceInfo(c);let pill=0;if(a.required&&!a.grade&&a.id)pill=quote(c,'thanhVan',a.id).cost;return a.final?35:Math.max(35,a.cost*2+pill+25);}
 function collect(){
  syncCollections(c,c.lastAt);
  for(const key of Object.keys(c.expansion.codex.seen))if(!c.expansion.codex.claimed.includes(key))action('claimDiscovery',()=>claimDiscovery(c,key));
  for(const goal of CODEX_MILESTONES)if(codexProgress(c).seen>=goal&&!c.expansion.codex.claimed.includes('milestone:'+goal))action('claimCodex',()=>claimCodexMilestone(c,goal));
  for(const kind of ['daily','weekly'])for(const q of questBoard(c,kind))if(q.ready&&!q.claimed)action('baseQuest_'+kind,()=>claimQuest(c,kind,q.id,q.period));
  for(const kind of ['story','achievement'])for(const q of permanentQuestBoard(c,kind))if(q.ready&&!q.claimed)action('baseQuest_'+kind,()=>claimPermanentQuest(c,kind,q.id));
 }
 function prepareCore(){
  for(let i=0;i<12;i++){
   const a=advanceInfo(c),f=foundationTrainingInfo(c),needed=a.guidance.preparationSessions>0||!a.prepared||!f.complete&&f.realmReady&&f.sessions>0&&c.dao.foundation<f.target;
   if(!needed)break;action('calm',()=>perform(c,'calm','','',c.lastAt));tick(30000);
  }
  for(let i=0;i<80;i++){
   let a=advanceInfo(c);
   if(a.ascent?.available&&!a.ascent.done&&a.ascent.ready){action('startAscent',()=>startAscent(c));for(const [,choice] of ASCENSION_TRIALS[a.ascent.realm].steps)action('ascentChoice',()=>ascentChoice(c,choice));a=advanceInfo(c);}
   if(a.required&&!a.grade&&a.id){const q=quote(c,'thanhVan',a.id);if(q.stock>0&&BigInt(c.stones)>=BigInt(q.cost)){action('buyCorePill',()=>trade(c,'thanhVan',a.id,1,false,q.day));a=advanceInfo(c);}}
   if(!a.ready)break;action('breakthrough',()=>breakthrough(c,c.lastAt));
  }
 }
 function sectAction(command,args={}){
  const q=sectOffer(c,command,args,c.lastAt);if(!q.available){out.blocked['sect_'+command]=q.reason;return false;}
  const expectedRevision=c.sect?.revision||0,requestId='natural/'+day+'/'+(++request),options={now:c.lastAt,expectedRevision,requestId};
  action('sect_'+command,()=>performSectAction(c,command,args,options));delete out.blocked['sect_'+command];
  if(['stipend','claimTask','buy','claimAssignment'].includes(command)&&out.operations['sect_'+command]===1){const snapshot=JSON.stringify(c),repeat=performSectAction(c,command,args,options);assert(repeat.duplicate);assert.equal(JSON.stringify(c),snapshot);out.replayChecks++;}
  if(command==='join')out.joinDay??=day;if(command==='claimTask')out.firstSectTaskDay??=day;if(command==='buy')out.firstShopDay??=day;if(command==='found')out.foundDay??=day;return true;
 }
 function fundSect(command,args){
  const q=sectOffer(c,command,args,c.lastAt),items=q.cost.items,purchases=[],gathering=[];let cost=BigInt(q.cost.stones);
  // The real quote populates a cost only after structural/realm prerequisites.
  if(!q.available&&cost===0n&&!Object.keys(items).length)return false;
  for(const [id,n] of Object.entries(items)){
   const missing=Math.max(0,n-(c.inventory[id]||0));if(!missing)continue;
   if(!GOODS[id]||missing>99||c.journey.locked[id]||c.journey.bagStars?.[id]||c.trades.favorite[id])return false;
   if(GOODS[id].buy==null){
    const item=TRADE_CATALOG[id],area=item&&Object.values(AREAS).find(a=>inRegion(item.stage,a)&&a.stage<=c.stage);
    if(!item||!['herb','ore'].includes(item.category)||!area){out.blocked['fund_'+command]='required_material_source_unavailable:'+id;return false;}
    gathering.push({id,target:n,area});
   }else{cost+=BigInt(GOODS[id].buy*missing);purchases.push([id,missing]);}
  }
  if(BigInt(c.stones)<cost+BigInt(reserve())){out.blocked['fund_'+command]='core_reserve';return false;}
  for(const source of gathering){
   if(c.journey.area!==source.area.id)action('visitSectGather',()=>visit(c,source.area.id,c.lastAt));
   for(let attempts=0;(c.inventory[source.id]||0)<source.target&&attempts<20;attempts++){
    if(stockNode(c,source.id)<=0)tick(90000);
    action('gatherSectMaterial',()=>startGather(c,source.id));tick(c.trades.mine.left);
   }
   if((c.inventory[source.id]||0)<source.target){out.blocked['fund_'+command]='targeted_gather_budget';return false;}
  }
  for(const [id,n] of purchases)action('buySectMaterial',()=>buy(c,id,n,c.lastAt));
  const result=sectAction(command,args);if(result)assert(BigInt(c.stones)>=BigInt(reserve()),'Sect optional purchase consumed reserved core money');return result;
 }
 function foundPolicy(){
  if(affiliation!=='founder')return;
  if(c.stage>=13)out.founderStageDay??=day;
  if(c.stage>=13&&!c.sect?.founded&&!out.founderRequested&&BigInt(c.stones)>=BigInt(700+reserve())){
   if(c.sect?.activeId){if(sectAction('leave',{confirm:true}))out.founderRequested=true;}else out.founderRequested=true;
  }
  if(out.founderRequested&&!c.sect?.activeId&&!c.sect?.founded)fundSect('found',{name:'Tông môn tự lập mô phỏng'});
  if(c.sect?.activeId!=='founded')return;
  for(const d of c.sect.founded.disciples)if(d.assignment)sectAction('claimAssignment',{discipleId:d.id});
  const buildings=Object.values(BUILDINGS),b=buildings[(day-1)%buildings.length];fundSect('upgradeBuilding',{buildingId:b.id});
  const roles=Object.values(ROLES),f=c.sect.founded;
  if(f.disciples.length<Math.min(9,3+f.buildings.hall*2))fundSect('recruit',{roleId:roles[f.disciples.length%roles.length].id});
  for(const d of c.sect.founded.disciples)if(!d.assignment&&BigInt(c.stones)>=BigInt(reserve()+2))sectAction('assign',{discipleId:d.id,assignmentId:ROLES[d.roleId].assignmentId});
 }
 function sectDaily(){
  if(affiliation==='solo')return;
  if(c.stage>=5&&!c.sect?.activeId&&!out.founderRequested)sectAction('join',{sectId:affiliation==='founder'?'thanhvan':affiliation});
  foundPolicy();if(!c.sect?.activeId)return;
  sectAction('stipend');if(c.sect.activeTask)sectAction('claimTask');sectAction('promote');
  // Donate only naturally acquired spare herbs, leaving four for ordinary play.
  if((c.inventory.herb04_hoi_xuan||0)>=6)sectAction('donate',{itemId:'herb04_hoi_xuan',quantity:POLICY.donationQuantity});
  // One real affordable shop action per day. Prefer a new book when unlocked.
  const book=sectOffer(c,'buy',{offerId:'sectbook',quantity:1},c.lastAt);
  if(book.available&&book.reward.bookId&&!c.dao.library[book.reward.bookId])sectAction('buy',{offerId:'sectbook',quantity:1});
  else if((c.inventory.herb||0)<8)sectAction('buy',{offerId:'healing',quantity:1});
 }
 function task(id){if(c.sect?.activeId&&!c.sect.activeTask)sectAction('acceptTask',{taskId:id});}
 function claim(){if(c.sect?.activeId&&c.sect.activeTask)sectAction('claimTask');}
 function economy(){
  if(c.stage>=1&&!c.trades.jobs.garden)action('learnGarden',()=>learnJob(c,'garden'));
  if(c.journey.area!=='village')action('visitGather',()=>visit(c,'village',c.lastAt));
  task('gather');
  for(let i=0;i<POLICY.maxGatherPerDay;i++){action('gather',()=>startGather(c,'herb04_hoi_xuan'));tick(c.trades.mine.left);}
  claim();
  const q=quote(c,'thanhVan','herb04_hoi_xuan');if((c.inventory.herb04_hoi_xuan||0)>4)action('sellHerb',()=>trade(c,'thanhVan','herb04_hoi_xuan',1,true,q.day));
  action('quickEquip',()=>quickEquip(c));
  const spares=c.journey.gear.filter(g=>cleanGear(c,g));if(spares.length>9||availableGear(c)<15){const n=Math.max(0,spares.length-9);if(n)action('sellGear',()=>dispose(c,spares.slice(0,n).map(g=>g.uid),'sell',c.lastAt));}
  const area=Object.values(AREAS).filter(a=>a.stage<=Math.max(0,c.stage-4)).at(-1);if(area.id!==c.journey.area)action('visitHunt',()=>visit(c,area.id,c.lastAt));
  task('hunt');if(availableGear(c)>0&&!c.journey.farm.active&&!c.battle)action('startFarm',()=>startFarm(c,c.lastAt));
 }
 for(day=1;day<=days;day++)try{
  const loginAt=c.lastAt;peace();collect();prepareCore();sectDaily();economy();collect();
  tick(Math.max(0,loginAt+POLICY.activeSessionMs-c.lastAt));peace();claim();collect();prepareCore();task('cultivate');
  tick(Math.max(0,loginAt+DAY-c.lastAt),true);
  assert(BigInt(c.stones)>=0n&&BigInt(c.qi)>=0n);assert(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));assert(validSect(c));out.validationChecks++;
  if(c.sect){assert(c.sect.daily.tasksClaimed.length<=LIMITS.dailyTasks);assert(c.sect.daily.donationPoints<=LIMITS.dailyDonationPoints);for(const m of Object.values(c.sect.memberships)){assert(m.contribution>=0&&m.merit>=m.contribution);}}
  if(CHECKPOINTS.includes(day)||day===days){
   const restored=readSave(JSON.parse(JSON.stringify(c)));assert.equal(restored.qi,c.qi);assert.equal(restored.stones,c.stones);assert.deepEqual(restored.sect,c.sect);out.validationChecks++;
   const before=JSON.stringify(c);advance(c,c.lastAt,true);assert.equal(JSON.stringify(c),before);out.replayChecks++;
   const s=c.sect,m=s?.activeId?s.memberships[s.activeId]:null;
   out.progress.push({day,stage:c.stage,level:c.realmLevel,realm:realmOf(c),stones:c.stones,qi:c.qi,wins:c.wins,sect:{joinStatus:out.joinDay===null?'NOT_REACHED':'REACHED',activeId:s?.activeId||null,rank:m?.rank??null,contribution:m?.contribution??0,merit:m?.merit??0,taskClaims:m?.taskClaims??0,shopPurchases:out.operations.sect_buy||0,founderEligibility:c.stage>=13?'REACHED':'NOT_REACHED',founding:s?.founded?'REACHED':affiliation==='founder'?'NOT_REACHED':'NOT_ATTEMPTED_BY_POLICY',buildings:s?.founded?.buildings||null,disciples:s?.founded?.disciples.length||0,completedAssignments:s?.founded?.completedAssignments||0},operations:{...out.operations},income:{...out.income},spending:{...out.spending},coreBlockers:advanceInfo(c).blockers.map(x=>({id:x.id,current:x.current,target:x.target})),blocked:{...out.blocked}});
  }
  out.days=day;
 }catch(error){out.errors.push({day,error:error.message,stack:error.stack});break;}
 out.elapsedMs=c.lastAt-c.createdAt;out.reachability={join:out.joinDay===null?'NOT_REACHED':'REACHED',earnTask:out.firstSectTaskDay===null?'NOT_REACHED':'REACHED',shop:out.firstShopDay===null?'NOT_REACHED':'REACHED',founding:out.foundDay===null?(affiliation==='founder'?'NOT_REACHED':'NOT_ATTEMPTED_BY_POLICY'):'REACHED'};
 return out;
}
export async function runSectNaturalMatrix({days=365,output='qa/results/sect-natural-economy.json',limit=21}={}){
 assert(Number.isSafeInteger(limit)&&limit>=1&&limit<=21);
 const start=Date.now(),runtimeSha256=digestTree(),scriptSha256=createHash('sha256').update(readFileSync(new URL(import.meta.url))).digest('hex'),configSha256=createHash('sha256').update(JSON.stringify({POLICY,MODES,days,limit})).digest('hex'),runs=[],cases=[];
 for(const mode of MODES)for(const affiliation of ['solo',...Object.keys(SECTS)])cases.push({mode,affiliation});cases.push({mode:'normal',affiliation:'founder'});
 for(const config of cases.slice(0,limit)){
  const result=runSectNatural({...config,days});runs.push(result);
  console.log(JSON.stringify({case:runs.length,total:Math.min(limit,cases.length),difficulty:config.mode,affiliation:config.affiliation,days:result.days,stage:result.progress.at(-1)?.stage,join:result.joinDay,firstTask:result.firstSectTaskDay,shop:result.firstShopDay,found:result.foundDay,errors:result.errors.map(x=>x.error),elapsedMs:Date.now()-start}));
 }
 const unchanged=digestTree()===runtimeSha256,failed=runs.filter(r=>r.errors.length||r.days!==days),paired=[];
 for(const mode of MODES){const solo=runs.find(r=>r.difficulty===mode&&r.affiliation==='solo');if(!solo)continue;for(const r of runs.filter(r=>r.difficulty===mode&&Object.hasOwn(SECTS,r.affiliation))){const a=r.progress.at(-1),b=solo.progress.at(-1);if(a&&b)paired.push({difficulty:mode,affiliation:r.affiliation,day:a.day,sectStage:a.stage,soloStage:b.stage,stageDelta:a.stage-b.stage,stoneDelta:String(BigInt(a.stones)-BigInt(b.stones)),taskClaims:a.sect.taskClaims,shopPurchases:a.sect.shopPurchases});}}
 const summary={kind:'NATURAL_NO_GRANTS',runtimeVersion:VERSION,sourceCommit:process.env.GITHUB_SHA||process.env.TTPT_SOURCE_COMMIT||null,runtimeSha256,scriptSha256,configSha256,runtimeUnchanged:unchanged,days,cases:runs.length,failed:failed.length,checkpoints:CHECKPOINTS.filter(n=>n<=days),durationMs:Date.now()-start,policy:POLICY,method:'Twenty paired scripted cases (five difficulties × solo/three NPC sects), plus one normal founder policy, each starting from createCharacter. Same character seed within each difficulty. Approximately ten-minute active session/day plus actual difficulty-capped offline interval; preparation may extend active time and is measured. All earnings, tasks, gathering, trades, ranks and purchases use public gameplay APIs. No forced grants, stage changes or task-counter writes. Existing ordinary quests/codex rewards are claimed as earned. Optional sect purchases retain core progression reserves. Founder paths are attempted only after actual stage/resource requirements.',passCriteria:'Every requested day completes with valid nonnegative resources, bounded daily claims, exact-once rewards, no duplicate settlement and preserved save round trips. Reachability is observed, not forced; NOT_REACHED is not a technical PASS for a feature unlock.',limitations:['One guardian build and one seed per difficulty; not coverage of every build or human policy.','Single local character simulation; browser writer/crash/quota tested separately.','No three-year or offline-automation soak; inherited OPT R2 balance/performance gates remain separate.','Founder reachability evaluated by one normal policy case only.'],reachability:runs.map(r=>({difficulty:r.difficulty,affiliation:r.affiliation,...r.reachability,joinDay:r.joinDay,firstTaskDay:r.firstSectTaskDay,firstShopDay:r.firstShopDay,foundDay:r.foundDay})),pairedComparisons:paired};
 await mkdir(output.slice(0,output.lastIndexOf('/')),{recursive:true});await writeFile(output,JSON.stringify({summary,runs},null,2));console.log(JSON.stringify({cases:runs.length,failed:failed.length,runtimeUnchanged:unchanged,durationMs:summary.durationMs,output}));
 if(failed.length||!unchanged)process.exitCode=1;return {summary,runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await runSectNaturalMatrix({days:Number(process.env.TTPT_SECT_NATURAL_DAYS)||365,limit:Number(process.env.TTPT_SECT_NATURAL_LIMIT)||21,output:process.env.TTPT_SECT_NATURAL_OUTPUT||'qa/results/sect-natural-economy.json'});
