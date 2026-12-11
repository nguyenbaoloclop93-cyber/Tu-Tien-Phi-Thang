import fs from 'node:fs';
import {createCharacter,useItem} from '../../dist/game/engine.js';
import {stats} from '../../dist/game/stats.js';
import {GEAR,GOODS} from '../../dist/game/items.js';
import {buy} from '../../dist/game/equipment.js';
import {ownerGearCommand} from '../../dist/game/site-master/owner-equipment.js';
import {JOBS,learnJob} from '../../dist/game/trades/state.js';
import {RECIPES,preview,enqueueJob,stepJob,queueAction} from '../../dist/game/trades/production.js';
import {quote,saleTotal} from '../../dist/game/trades/market.js';
import {GUILDS,catalog} from '../../dist/game/trades/catalog.js';
import {validTrades} from '../../dist/game/trades/validate.js';

// This is a production benchmark, not a forecast for a newly created character.
// Both runs begin at the same stage, expertise, recipes, inventory and wallet.
// A fixed quarter-hour of labor per profession per day is spent through the real
// escrow / deterministic outcome / claim path. All mana potions are paid stocks.
const start=1796876400000,horizons=new Set([1,7,30,90]),DAY=86400000,LABOR=900000;
function make(){
 const c=createCharacter({name:'Matched economy',avatar:'son',gender:'Nam',root:'moc',body:'pham',origin:'pham',talent:'kiem',difficulty:'normal',seed:'master-economy-policy-1'},start);
 c.stage=40;c.realmLevel=60;c.stones='100000000';c.training=false;
 for(const id of Object.keys(GOODS))c.inventory[id]=1000000;
 for(const id of Object.keys(JOBS)){learnJob(c,id);c.trades.jobs[id].xp=6000;c.trades.jobs[id].tool=9;}
 c.journey.mp=stats(c).mana;return c;
}
const candidates=Object.fromEntries(Object.keys(JOBS).map(job=>[job,Object.values(RECIPES).filter(r=>r.job===job&&r.type==='stack'&&!r.output.startsWith('v3.')).sort((a,b)=>b.stage-a.stage||a.id.localeCompare(b.id))[0]]));
function run(tools){
 const c=make(),initial=BigInt(c.stones);let investment=0;
 if(tools)for(const p of Object.values(GEAR).filter(p=>p.ownerType==='profession'&&p.realmGate===10)){
  const before=BigInt(c.stones);buy(c,p.id,1,c.lastAt);investment+=Number(before-BigInt(c.stones));const g=c.journey.gear.at(-1);
  ownerGearCommand(c,{op:'equip',owner:'profession/'+p.profession,uid:g.uid,slot:p.ownerSlot},'benchmark/'+p.id,c.ownerEquipment?.revision||0,c.lastAt);
 }
 for(const r of Object.values(candidates))c.trades.learned[r.id]=true;
 const counters=Object.fromEntries(Object.keys(JOBS).map(job=>[job,{attempted:0,success:0,gradeTotal:0,producedValue:0,materialValue:0,fee:0,manaPills:0,laborMs:0}])),snapshots=[];
 for(let day=1;day<=90;day++){
  for(const [index,[job,r]] of Object.entries(candidates).entries()){
   let remaining=LABOR;c.lastAt=start+(day-1)*DAY+index*3600000;
   while(remaining>0){
    let v=preview(c,r.id);const n=Math.min(job==='alchemy'?4:20,Math.floor(remaining/v.ms));if(n<1)break;
    while(c.journey.mp<r.mp*n){
     const wait=Math.max(0,(c.journey.pillReady.mpPill||0)-c.lastAt);if(wait){remaining-=wait;c.lastAt+=wait;}if(remaining<v.ms*n)break;
     useItem(c,'mpPill',false,c.lastAt);counters[job].manaPills++;
    }
    v=preview(c,r.id);if(remaining<v.ms*n)break;if(v.max<n)throw Error('Benchmark resource budget exhausted: '+job);
    enqueueJob(c,r.id,n);const z=c.trades.queue.at(-1),cost=Object.entries(r.input).reduce((sum,[id,qty])=>sum+GOODS[id].price*qty*n,0);
    stepJob(c,z.ms);c.lastAt+=z.ms;c.trades.clock+=z.ms;remaining-=z.ms;
    const result=counters[job];result.attempted+=n;result.laborMs+=z.ms;result.fee+=z.fee*n;result.materialValue+=cost;
    for(const o of z.outcomes){if(o.ok){result.success++;result.gradeTotal+=o.q;result.producedValue+=GOODS[r.output].price*(1+.08*o.q);if(o.saved)result.materialValue-=GOODS[Object.keys(r.input)[0]].price;}else if(o.refund)result.materialValue-=GOODS[Object.keys(r.input)[0]].price;}
    queueAction(c,z.id,'claim');
   }
  }
  if(horizons.has(day)){
   if(!validTrades(c))throw Error('Simulation produced invalid durable trade state.');
   const totals=Object.values(counters).reduce((sum,row)=>{for(const [k,v] of Object.entries(row))sum[k]=(sum[k]||0)+v;return sum;},{});
   snapshots.push({day,investment,stoneSpent:String(initial-BigInt(c.stones)),...totals,professions:structuredClone(counters)});
  }
 }
 return snapshots;
}
function zeroTimeSpreadAudit(){
 const c=make();c.master={version:2,modifiers:[{sourceId:'audit:trade',targetId:'character',statId:'trade',operation:'add',value:.3,scope:'permanent',origin:'master'}]};let checked=0;
 for(const guild of GUILDS)for(const item of Object.values(catalog))if(item.stage<=c.stage&&guild.stage<=c.stage){
  const q=quote(c,guild.id,item.id);for(const grade of [0,1,2,3,4,5]){c.trades.qualities[item.id]={[grade]:c.inventory[item.id]};const sell=saleTotal(c,item.id,1,q.bid);if(sell>=q.cost)throw Error('Zero-time spread failed '+item.id);checked++;}
 }
 return {marketGradeQuotes:checked,nonzeroRecipeTimes:Object.values(RECIPES).every(r=>r.ms>0),recipes:Object.keys(RECIPES).length};
}
const baseline=run(false),withTools=run(true);
const comparisons=baseline.map((a,index)=>{const b=withTools[index],uplift=b.producedValue/a.producedValue-1,rows=Object.keys(JOBS).map(job=>({job,baseline:a.professions[job],withTools:b.professions[job],outputValueUplift:b.professions[job].producedValue/a.professions[job].producedValue-1}));return {day:a.day,baseline:a,withTools:b,outputValueUplift:uplift,passes35Percent:uplift<=.35,professions:rows};});
if(comparisons.some(r=>!r.passes35Percent))throw Error('Matched production policy exceeds 35% value acceleration.');
const report={version:1,scope:'Eight-profession production, fixed labor policy; not whole-game cultivation acceleration',policy:{stage:40,realmLevel:60,professionXP:6000,legacyToolLevel:9,initialStones:'100000000',initialInventoryEach:1000000,dailyLaborPerJobMs:LABOR,seed:'master-economy-policy-1',newToolPurchase:'24 tier-10 owner tools bought through official equipment shop; no free tools',mana:'Actual mpPill consumption including cooldown time',recipeIds:Object.fromEntries(Object.entries(candidates).map(([id,r])=>[id,r.id]))},audit:zeroTimeSpreadAudit(),comparisons};
const output=process.argv[2]||'docs/MASTER_ECONOMY_SIMULATION.json';fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({output,audit:report.audit,days:comparisons.map(r=>({day:r.day,uplift:r.outputValueUplift,passes:r.passes35Percent,base:r.baseline.success,withTools:r.withTools.success,investment:r.withTools.investment}))},null,2));
