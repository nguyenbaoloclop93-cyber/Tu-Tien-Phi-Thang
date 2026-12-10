// Natural-resource QA: no injected qi, stones, items, gear, progression or drop outcomes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createCharacter,advance,advanceInfo,breakthrough,stats} from '../dist/game/engine.js';
import {STAGES,RULES} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {visit,startFarm,areaOpen} from '../dist/game/combat.js';
import {huntDefaults} from '../dist/game/hunt.js';
import {AREAS} from '../dist/game/world.js';
import {quickEquip,dispose,cleanGear,availableGear} from '../dist/game/equipment.js';
import {claim,achievements,achievedValue} from '../dist/game/adventure.js';
import {learnJob} from '../dist/game/trades/state.js';
import {RECIPES,obtain,learn,preview,enqueueJob,queueAction} from '../dist/game/trades/production.js';
import {deposits,startGather} from '../dist/game/trades/land.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {configureCultivationPillAuto} from '../dist/game/master/pills.js';

const started=performance.now(),T=1796850000000,DAY=86400000;
const maxDays=Number(process.env.MASTER_ECONOMY_DAYS||90);
const profiles=['hunt_training','hunt_training_alchemy'];
const milestones=new Set([1,7,30,90]),runs=[];
function sourceDigest(){
 const files=[];const walk=p=>{for(const d of fs.readdirSync(p,{withFileTypes:true})){const q=path.join(p,d.name);if(d.isDirectory())walk(q);else if(q.endsWith('.js'))files.push(q)}};
 walk('dist/game');return crypto.createHash('sha256').update(files.sort().map(p=>p+'\0'+fs.readFileSync(p,'utf8')).join('\0')).digest('hex');
}
const startDigest=sourceDigest();
for(const profile of profiles){
 const c=createCharacter({name:'Kinh tế QA',avatar:'son',gender:'Không xác định',root:'moc',body:'pham',origin:'pham',talent:'minh',difficulty:'normal',seed:'master-economy-20261210'},T);
 const baseline={stones:c.stones,inventory:structuredClone(c.inventory),stage:c.stage,realmLevel:c.realmLevel};
 c.autoBreak=true;c.threshold=20; // Existing player settings; no resources or guarantees.
 const ledger={income:'0',expense:'0'},actions={},rejections={},snapshots=[];
 let recipe=null,lastProgress=0,lastRank=0,firstStall=null,maxMicroActions=0;
 if(profile.endsWith('alchemy'))configureCultivationPillAuto(c,{enabled:true,allowRare:false,reserves:{}});
 function act(key,fn){
  const before=BigInt(c.stones);
  try{const value=fn();const delta=BigInt(c.stones)-before;if(delta>0n)ledger.income=String(BigInt(ledger.income)+delta);if(delta<0n)ledger.expense=String(BigInt(ledger.expense)-delta);actions[key]=(actions[key]||0)+1;return {ok:true,value};}
  catch(e){rejections[key+': '+e.message]=(rejections[key+': '+e.message]||0)+1;return {ok:false,message:e.message};}
 }
 function login(day){
  let micro=0;
  for(const a of achievements)if(!c.journey.claimed.includes(a.id)&&achievedValue(c,a.key)>=a.goal){act('achievement',()=>claim(c,a.id,c.lastAt));micro++}
  if(!c.battle&&!c.journey.farm.active){
   act('equip_owned',()=>quickEquip(c));
   // Selling only old unequipped drops, never granted gear. This avoids bag-size artefacts.
   const spare=c.journey.gear.filter(g=>cleanGear(c,g)).map(g=>g.uid);
   if(spare.length)act('sell_owned_drops',()=>dispose(c,spare,'sell',c.lastAt));
  }
  for(let i=0;i<100;i++){
   let info=advanceInfo(c);
   if(!info.next||BigInt(c.qi)<info.need)break;
   if(info.required&&!info.grade&&info.id){
    const q=act('quote_gate',()=>quote(c,'thanhVan',info.id));
    if(q.ok&&BigInt(c.stones)>=BigInt(q.value.cost+info.cost))act('buy_gate',()=>trade(c,'thanhVan',info.id,1,false,q.value.day));
    info=advanceInfo(c);
   }
   if(!info.ready)break;
   if(!act('manual_breakthrough',()=>breakthrough(c,c.lastAt)).ok)break;micro++;
  }
  if(profile.endsWith('alchemy')&&c.stage>=1){
   if(!c.trades.jobs.alchemy)act('learn_alchemy',()=>learnJob(c,'alchemy'));
   if(!c.trades.jobs.garden)act('learn_garden',()=>learnJob(c,'garden'));
   for(const z of c.trades.queue.filter(z=>['COMPLETED','FAILED'].includes(z.status)))act('claim_craft',()=>queueAction(c,z.id,'claim'));
   const realm=STAGES[c.stage].realm;
   recipe=Object.values(RECIPES).find(r=>r.output.startsWith('pill_time_rate_')&&r.stage<=c.stage&&r.stage>=1+(realm-1)*4)||null;
   if(recipe){
    if(!c.trades.learned[recipe.id]&&!c.trades.plans[recipe.id])act('obtain_recipe',()=>obtain(c,recipe.id));
    if(c.trades.plans[recipe.id])act('learn_recipe',()=>learn(c,recipe.id));
    if(!c.battle&&!c.journey.farm.active){
     const area=Object.values(AREAS).filter(a=>areaOpen(c,a)&&a.stage<=recipe.stage).at(-1);
     if(area)act('visit_recipe_region',()=>visit(c,area.id,c.lastAt));
    }
    const missing=Object.entries(recipe.input).find(([k,n])=>(c.inventory[k]||0)<n&&deposits(c).some(x=>x.id===k));
    if(missing&&!c.trades.mine)act('gather_recipe_herbs',()=>startGather(c,missing[0]));
    const p=preview(c,recipe.id);
    if(p.eligible&&p.max>0&&BigInt(c.stones)>=BigInt(p.fee+30)&&!c.trades.queue.some(z=>['QUEUED','RUNNING','PAUSED'].includes(z.status)))act('queue_pill',()=>enqueueJob(c,recipe.id,1,'auto'));
   }
  }
  if(!c.battle&&!c.journey.farm.active&&availableGear(c)>0){
   if(!profile.endsWith('alchemy')||!recipe){const area=Object.values(AREAS).filter(a=>areaOpen(c,a)&&a.stage<=c.stage).at(-1);if(area)act('visit_hunt_region',()=>visit(c,area.id,c.lastAt))}
   c.journey.farm.max=10;c.journey.farm.losses=1;c.journey.farm.rest=true;
   c.journey.farm.policy={...huntDefaults,mode:'safe',size:1,minHp:55,minMp:0,minWin:70};
   act('start_daily_hunt',()=>startFarm(c,c.lastAt));
  }
  maxMicroActions=Math.max(maxMicroActions,micro);
 }
 for(let day=1;day<=maxDays;day++){
  login(day);const beforeTime=c.worldMs;
  const step=act('offline_day',()=>advance(c,T+day*DAY,true));if(!step.ok)throw Error(step.message);
  assert.equal(c.worldMs-beforeTime,8*3600000,'Normal offline cap');
  const beforeReplay=structuredClone(c);advance(c,c.lastAt,true);assert.deepEqual(c,beforeReplay,'Offline interval cannot repeat');
  assert.equal(BigInt(baseline.stones)+BigInt(ledger.income)-BigInt(ledger.expense),BigInt(c.stones),'Cash ledger conservation');
  assert(BigInt(c.stones)>=0n);assert(Object.values(c.inventory).every(n=>Number.isSafeInteger(n)&&n>=0));
  const loaded=readSave(c);assert.equal(loaded.stones,c.stones);assert.equal(loaded.qi,c.qi);
  const rank=STAGES[c.stage].realm*100+c.realmLevel;if(rank!==lastRank){lastProgress=day;lastRank=rank}
  if(day-lastProgress>=7&&!firstStall)firstStall={day,stage:c.stage,realmLevel:c.realmLevel,gate:advanceInfo(c).id,stones:c.stones,reason:advanceInfo(c).required&&!advanceInfo(c).grade?'missing_gate_pill':BigInt(c.stones)<BigInt(advanceInfo(c).cost)?'missing_breakthrough_stones':'training_or_profile'};
  if(milestones.has(day)||day===maxDays){
   const snapshot={day,calendarHours:day*24,effectiveHours:c.worldMs/3600000,stage:c.stage,realm:STAGES[c.stage].realm,realmLevel:c.realmLevel,stones:c.stones,qi:c.qi,inventory:structuredClone(c.inventory),wins:c.wins,gearOwned:c.journey.gear.length,crafts:c.trades.counts.craft||0,poison:c.trades.poison,pillStateRevision:c.cultivationPills?.revision||0,retainedPillReceipts:c.cultivationPills?.receipts.length||0,ledger:{...ledger},gate:advanceInfo(c).id,canAdvance:advanceInfo(c).ready};
   snapshots.push(snapshot);console.log(JSON.stringify({profile,day,stage:c.stage,level:c.realmLevel,stones:c.stones,wins:c.wins,crafts:snapshot.crafts}));
  }
 }
 runs.push({profile,seed:c.seed,initial:baseline,actions,rejections,maxMicroActions,firstStall,snapshots,final:{stage:c.stage,realmLevel:c.realmLevel,stones:c.stones,qi:c.qi}});
}
const output={schemaVersion:1,sourceDigestStart:startDigest,sourceDigestEnd:sourceDigest(),node:process.version,configuration:{days:maxDays,profiles,origin:'pham',difficulty:'normal',offlineCapHours:8,huntsPerDay:10,lossLimit:1,onlineActionLimit:100,rarePillsAllowed:false,resourceInjection:false,seed:'master-economy-20261210'},ledgerSemantics:'Positive/negative net wallet movement per executed public action; compound advance rewards and costs are netted.',wallSeconds:(performance.now()-started)/1000,runs};
const destination=process.argv[2]||'docs/master-v32/ECONOMY_EVIDENCE.json';fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,JSON.stringify(output,null,2)+'\n');
console.log('EVIDENCE '+destination+' '+output.wallSeconds.toFixed(2)+'s');
