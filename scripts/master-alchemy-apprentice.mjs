// Seven-day natural-resource profile: prepare one useful pill before releasing AUTO advancement.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {STAGES} from '../dist/game/data.js';
import {autoDefaults} from '../dist/game/breakthrough-rules.js';
import {readSave} from '../dist/game/storage.js';
import {startFarm,visit} from '../dist/game/combat.js';
import {huntDefaults} from '../dist/game/hunt.js';
import {AREAS} from '../dist/game/world.js';
import {quickEquip,dispose,cleanGear} from '../dist/game/equipment.js';
import {claim,achievements,achievedValue} from '../dist/game/adventure.js';
import {learnJob,rank} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,preview,enqueueJob,queueAction,currentJob} from '../dist/game/trades/production.js';
import {catalog} from '../dist/game/trades/catalog.js';
import {deposits,startGather,stockNode} from '../dist/game/trades/land.js';
import {trade,quote} from '../dist/game/trades/market.js';
import {command} from '../dist/game/trades/commands.js';
import {useCultivationPill,previewCultivationPill} from '../dist/game/master/pills.js';

const start=performance.now(),T=1796850000000,days=Math.min(7,Number(process.env.MASTER_APPRENTICE_DAYS||7));
const c=createCharacter({name:'Học việc Đan Đạo',avatar:'son',gender:'Không xác định',origin:'pham',root:'moc',body:'pham',talent:'minh',difficulty:'normal',seed:'master-apprentice-20261210'},T);
const initial=structuredClone(c),events=[],milestones=[],blocked=[],sources={initialStones:c.stones,positiveWalletNet:'0',negativeWalletNet:'0'},counts={craftedNewPills:0,usedNewPills:0,failedBatches:0,lowerTierPractice:0};
let eventId=0,firstUse=null;
const fileHash=()=>{const paths=[];const walk=p=>{for(const e of fs.readdirSync(p,{withFileTypes:true})){const q=path.join(p,e.name);if(e.isDirectory())walk(q);else if(q.endsWith('.js'))paths.push(q)}};walk('dist/game');return crypto.createHash('sha256').update(paths.sort().map(p=>p+'\0'+fs.readFileSync(p,'utf8')).join('\0')).digest('hex')};
const sourceDigestStart=fileHash();
function act(kind,details,fn){
 const oldStones=BigInt(c.stones),oldInventory={...c.inventory},oldQi=c.qi;
 try{
  const result=fn(),delta=BigInt(c.stones)-oldStones;
  if(delta>0n)sources.positiveWalletNet=String(BigInt(sources.positiveWalletNet)+delta);
  else if(delta<0n)sources.negativeWalletNet=String(BigInt(sources.negativeWalletNet)-delta);
  const itemDelta={};for(const k of new Set([...Object.keys(oldInventory),...Object.keys(c.inventory)])){const n=(c.inventory[k]||0)-(oldInventory[k]||0);if(n)itemDelta[k]=n}
  events.push({event:++eventId,at:c.lastAt-T,kind,...details,walletDelta:String(delta),itemDelta,qiDelta:String(BigInt(c.qi)-BigInt(oldQi)),stage:c.stage,realmLevel:c.realmLevel});
  assert(BigInt(c.stones)>=0n);assert(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));
  assert.equal(BigInt(initial.stones)+BigInt(sources.positiveWalletNet)-BigInt(sources.negativeWalletNet),BigInt(c.stones));
  return result;
 }catch(e){blocked.push({at:c.lastAt-T,kind,...details,message:e.message});throw e}
}
function time(ms,offline=false){return act(offline?'offline':'time',{ms,offline},()=>advance(c,c.lastAt+Math.ceil(ms),offline))}
function equipAndSell(){
 if(c.battle||c.journey.farm.active)return;
 act('equip_owned',{},()=>quickEquip(c));
 const ids=c.journey.gear.filter(g=>cleanGear(c,g)).map(g=>g.uid);if(ids.length)act('sell_owned_drops',{count:ids.length},()=>dispose(c,ids,'sell',c.lastAt));
 for(const a of achievements)if(!c.journey.claimed.includes(a.id)&&achievedValue(c,a.key)>=a.goal)act('claim_achievement',{id:a.id},()=>claim(c,a.id,c.lastAt));
}
function earnFees(){
 if(c.battle||c.journey.farm.active){for(let i=0;i<600&&(c.battle||c.journey.farm.active);i++)time(1000)}
 equipAndSell();act('visit_for_fees',{area:'village'},()=>visit(c,'village',c.lastAt));
 c.journey.farm.max=5;c.journey.farm.losses=1;c.journey.farm.policy={...huntDefaults,mode:'safe',size:1,minHp:55,minWin:70};
 act('hunt_for_fees',{maxFights:5},()=>startFarm(c,c.lastAt));
 for(let i=0;i<600&&(c.battle||c.journey.farm.active);i++)time(1000);
 if(c.battle||c.journey.farm.active)throw Error('A bounded hunt did not finish.');
 equipAndSell();
}
function learnProfessions(){for(const job of ['alchemy','garden'])if(!c.trades.jobs[job])act('learn_job',{job},()=>learnJob(c,job))}
function prepareRequiredGate(){
 let a=advanceInfo(c);
 if(!a.required||BigInt(c.qi)<a.need)return true;
 if(!a.grade&&a.id){
  let q=quote(c,'thanhVan',a.id);
  for(let attempt=0;attempt<4&&BigInt(c.stones)<BigInt(q.cost+a.cost);attempt++){earnFees();q=quote(c,'thanhVan',a.id)}
  if(BigInt(c.stones)>=BigInt(q.cost+a.cost))act('buy_required_gate_first',{id:a.id},()=>trade(c,'thanhVan',a.id,1,false,q.day));
 }
 a=advanceInfo(c);
 if(a.ready)act('required_breakthrough_first',{id:a.id},()=>breakthrough(c,c.lastAt));
 a=advanceInfo(c);
 return !(a.required&&BigInt(c.qi)>=a.need);
}
function recipeForTraining(){
 const j=c.trades.jobs.alchemy,realm=STAGES[c.stage].realm;
 const eligible=Object.values(RECIPES).filter(r=>r.job==='alchemy'&&r.output.startsWith('pill_')&&r.stage<=c.stage&&r.rank<=rank(j.xp)&&r.tool<=j.tool);
 const value=r=>(catalog[r.output].realm===realm?100:0)+(catalog[r.output].effectType==='time_rate'?20:0)+r.xp;
 return eligible.sort((a,b)=>value(b)-value(a)||a.ms-b.ms||a.id.localeCompare(b.id))[0]||null;
}
function gatherRecipe(r){
 const allowed=Object.values(AREAS).filter(a=>a.stage<=c.stage);
 for(const [id,quantity] of Object.entries(r.input)){
  let area=null;
  for(const a of allowed){const probe={...c,journey:{...c.journey,area:a.id}};if(deposits(probe).some(x=>x.id===id)){area=a;break}}
  if(!area)throw Error('Unreachable ingredient '+id);
  if(c.journey.area!==area.id)act('visit_herbs',{area:area.id,id},()=>visit(c,area.id,c.lastAt));
  for(let turn=0;turn<10&&(c.inventory[id]||0)<quantity;turn++){
   if(c.trades.mine)time(c.trades.mine.left);
   if(stockNode(c,id)===0)time(90000);
   act('gather',{id},()=>startGather(c,id));time(c.trades.mine.left);
  }
  if((c.inventory[id]||0)<quantity)throw Error('Bounded gather failed to obtain '+id);
 }
}
function craftOne(day){
 const r=recipeForTraining();if(!r){blocked.push({day,kind:'recipe',message:'No recipe within actual profession rank/tool.'});return false}
 if(!c.trades.plans[r.id]&&!c.trades.learned[r.id])act('obtain_recipe',{id:r.id},()=>obtain(c,r.id));
 if(!c.trades.learned[r.id])act('learn_recipe',{id:r.id},()=>learn(c,r.id));
 if(BigInt(c.stones)<BigInt(preview(c,r.id).fee+5))earnFees();
 gatherRecipe(r);
 if(c.journey.mp<r.mp)time(Math.ceil((r.mp-c.journey.mp)*1500));
 const v=preview(c,r.id);if(!v.eligible||v.max<1){blocked.push({day,kind:'craft',id:r.id,message:'Preview not affordable after preparation.'});return false}
 act('queue_pill',{id:r.id,fee:v.fee,input:r.input},()=>enqueueJob(c,r.id,1,'auto'));
 const batch=currentJob(c);time(batch.left);act('claim_pill',{id:r.id,batch:batch.id,outcomes:structuredClone(batch.outcomes)},()=>queueAction(c,batch.id,'claim'));
 const successes=batch.outcomes.filter(o=>o.ok);counts.craftedNewPills+=successes.length;counts.failedBatches+=Number(!successes.length);
 const p=catalog[r.output],realm=STAGES[c.stage].realm;
 if(p.realm!==realm){
  counts.lowerTierPractice++;
  const normalStock=Object.entries(c.trades.qualities[p.id]||{}).filter(([grade])=>Number(grade)<4).reduce((n,[,qty])=>n+qty,0);
  if(normalStock>0)act('sell_old_realm_pill',{id:p.id,realm:p.realm},()=>trade(c,'thanhVan',p.id,1,true));
  return true;
 }
 for(const grade of Object.keys(c.trades.qualities[p.id]||{}).map(Number).sort((a,b)=>a-b)){
  if(grade>=4)continue; // Rare pills stay in inventory; the profile never opts in.
  const v=previewCultivationPill(c,p.id,grade);if(!v.ok)continue;
  const result=act('use_same_realm_pill',{id:p.id,grade,realm},()=>useCultivationPill(c,p.id,grade,{transactionId:'apprentice/'+(++eventId),expectedRevision:c.cultivationPills?.revision??0}));
  assert(result.ok);counts.usedNewPills++;firstUse??={day,at:c.lastAt-T,stage:c.stage,realmLevel:c.realmLevel,id:p.id,grade};break;
 }
 return true;
}

// Reach the first actual recipe gate, using AUTO's existing stop-rank setting.
c.autoBreak=true;c.threshold=20;c.breakPlan={...autoDefaults,stopRank:11};
for(let i=0;i<240&&c.stage<2;i++){
 const a=advanceInfo(c);if(BigInt(c.qi)>=a.need&&BigInt(c.stones)<BigInt(a.cost))earnFees();
 time(30000);
}
assert(c.stage===2&&c.realmLevel===11,'The first recipe gate is reached through real cultivation and breakthrough.');
learnProfessions();
for(let day=1;day<=days;day++){
 c.autoBreak=false; // A player choice, so the crafted same-realm pill is not invalidated mid-preparation.
 learnProfessions();equipAndSell();const gateReady=prepareRequiredGate();
 const prepStart=c.lastAt,usedBefore=counts.usedNewPills;
 for(let batch=0;gateReady&&batch<6&&c.lastAt-prepStart<30*60000;batch++){
  if(!craftOne(day))break;
  if(counts.usedNewPills>usedBefore)break;
 }
 // Improve the existing tool only with earned money; no synthetic profession XP.
 const j=c.trades.jobs.alchemy;if(j.tool<4&&BigInt(c.stones)>=BigInt(10*j.tool*j.tool+30))act('upgrade_alchemy_tool',{from:j.tool},()=>command(c,'tool',{id:'alchemy'},'tool/'+day));
 const a=advanceInfo(c);if(a.required&&!a.grade&&a.id){const q=quote(c,'thanhVan',a.id);if(BigInt(c.stones)>=BigInt(q.cost+a.cost))act('buy_gate',{id:a.id},()=>trade(c,'thanhVan',a.id,1,false,q.day))}
 c.autoBreak=true;c.breakPlan.stopRank=600;
 // The rest of this real calendar day is absent; the engine applies its existing 8h cap.
 const dayEnd=Math.max(T+day*86400000,c.lastAt+8*3600000),priorWorld=c.worldMs;
 act('offline_day',{elapsed:dayEnd-c.lastAt},()=>advance(c,dayEnd,true));assert.equal(c.worldMs-priorWorld,8*3600000);
 const saved=readSave(c);assert.equal(saved.qi,c.qi);assert.equal(saved.stones,c.stones);const before=structuredClone(c);advance(c,c.lastAt,true);assert.deepEqual(c,before);
 const currentAlchemy=c.trades.jobs.alchemy;
 const result={day,calendarHours:(c.lastAt-T)/3600000,effectiveHours:c.worldMs/3600000,stage:c.stage,realm:STAGES[c.stage].realm,realmLevel:c.realmLevel,stones:c.stones,qi:c.qi,wins:c.wins,alchemyXP:currentAlchemy.xp,alchemyRank:rank(currentAlchemy.xp),alchemyTool:currentAlchemy.tool,craftedNewPills:counts.craftedNewPills,usedNewPills:counts.usedNewPills,lowerTierPractice:counts.lowerTierPractice,failedBatches:counts.failedBatches,poison:c.trades.poison};
 milestones.push(result);console.log(JSON.stringify(result));
}
assert(counts.craftedNewPills>0&&counts.usedNewPills>0,'The profile must actually craft and use a new pill.');
const pillLedger={crafted:0,consumed:0,sold:0,retained:0,inventory:{}};
for(const e of events)for(const [id,n] of Object.entries(e.itemDelta))if(id.startsWith('pill_')){
 if(e.kind==='claim_pill')pillLedger.crafted+=n;
 else if(e.kind==='use_same_realm_pill'){assert.equal(catalog[id].realm,e.realm);assert(e.grade<4);pillLedger.consumed-=n;}
 else if(e.kind==='sell_old_realm_pill')pillLedger.sold-=n;
 else assert.equal(n,0,'Every new pill must come from a recorded recipe claim.');
}
for(const [id,n] of Object.entries(c.inventory))if(id.startsWith('pill_')&&n){pillLedger.retained+=n;pillLedger.inventory[id]={quantity:n,grades:c.trades.qualities[id]};}
assert.equal(pillLedger.crafted,counts.craftedNewPills);
assert.equal(pillLedger.consumed,counts.usedNewPills);
assert.equal(pillLedger.crafted-pillLedger.consumed-pillLedger.sold,pillLedger.retained);
if(days===7)assert(counts.lowerTierPractice>0,'The seven-day profile must train with a lower-realm recipe.');
const result={schemaVersion:1,profile:'apprentice_prepare_before_auto',policyVersion:2,seed:c.seed,days,sourceDigestStart,sourceDigestEnd:fileHash(),node:process.version,initial:{stones:initial.stones,inventory:initial.inventory,stage:initial.stage,realmLevel:initial.realmLevel},configuration:{resourceInjection:false,firstAutoStopRank:11,maxDailyBatches:6,maxDailyPreparationMinutes:30,offlineCapHours:8,rarePillsUsed:false,requiredGatePriority:true,maxGateFundraisingHunts:4},counts,pillLedger,firstUse,milestones,sources,blocked,events,wallSeconds:(performance.now()-start)/1000,pacing35Percent:'NOT_VERIFIED: supply and profession training policy only, no matched progression baseline.'};
const out=process.argv[2]||'docs/master-v32/ALCHEMY_APPRENTICE_7D.json';fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');console.log('EVIDENCE '+out);
