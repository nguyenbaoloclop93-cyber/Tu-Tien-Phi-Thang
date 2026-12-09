// G8 natural regression: user actions only, zero grants, no direct stage/HP/XP/money edits.
// Each "day" is 24h elapsed at the game's real difficulty-specific offline cap.
// Scripted guided strategy: includes manual Dao meditation; no granted resources or stage boosts.
// These scenarios do not prove every human play pattern or endgame balance.
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {DIFFICULTIES,difficulty} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {startFarm,stopFarm,retreat} from '../dist/game/combat.js';
import {perform} from '../dist/game/dao-play.js';
import {mkdir,writeFile} from 'node:fs/promises';
const checkpoints=[7,30,90,180,365],runs=[];
for(const diff of Object.keys(DIFFICULTIES).filter(x=>x!=='custom'))
 for(const build of ['basic','cultivator'])for(let seed=1;seed<=2;seed++){
 const c=createCharacter({name:'Natural QA',avatar:'son',gender:'Không xác định',
 root:build==='basic'?'hoa':'moc',body:build==='basic'?'duong':'pham',
 origin:build==='basic'?'san':'pham',talent:build==='basic'?'kiem':'minh',
 difficulty:diff,seed:diff+'/'+build+'/'+seed},1740000000000);
 const o={difficulty:diff,build,seed,offlineCapHours:difficulty(c).hours,
 attempts:0,failed:0,purchases:0,farmStarts:0,calmSessions:0,pillDelayedDays:0,days:0,progress:[],errors:[]};
 for(let day=1;day<=365;day++)try{
  let a=advanceInfo(c),i=0;
  // Genuine player choice: complete 30-second meditation sessions to build resolve.
  // The game APIs enforce existing action locks, state and the actual time cost.
  if(!a.final && (!a.foundationReady || !a.preparationReady) && c.dao.resolve<20){
   if(c.journey.farm.active)stopFarm(c,'Chuẩn bị căn cơ',c.lastAt);
   if(c.battle?.farming)retreat(c,c.lastAt);
   if(!c.battle){perform(c,'calm','', '',c.lastAt);advance(c,c.lastAt+30000,false);o.calmSessions++;}
   a=advanceInfo(c);
  }
  while(a.ready&&i++<75){o.attempts++;if(!breakthrough(c,c.lastAt))o.failed++;a=advanceInfo(c)}
  if(i>=75)throw Error('Exceeded breakthrough budget');
  if(a.required&&a.grade===0&&a.id){
   const q=quote(c,'thanhVan',a.id);
   if(BigInt(c.stones)>=BigInt(q.cost)&&q.stock>0){trade(c,'thanhVan',a.id,1,false,q.day);o.purchases++}
   else o.pillDelayedDays++;
  }
  const next=advanceInfo(c);
  if((BigInt(c.stones)<BigInt(next.cost+35)||(next.required&&next.grade===0))&&!c.journey.farm.active){
   startFarm(c,c.lastAt);o.farmStarts++;
  }
  advance(c,c.lastAt+86400000,true);
  readSave(JSON.parse(JSON.stringify(c)));
  if(BigInt(c.stones)<0n||BigInt(c.qi)<0n)throw Error('Negative money or cultivation');
  if(checkpoints.includes(day))o.progress.push({day,stage:c.stage,level:c.realmLevel,stones:c.stones,wins:c.wins});
  o.days=day;
 }catch(e){o.errors.push({day,error:e.message});break}
 runs.push(o);
 console.log('completed',diff,build,seed,o.days,c.stage,'errors',o.errors.length);
}
await mkdir('qa/results',{recursive:true});
await writeFile('qa/results/natural-economy.json',JSON.stringify(runs,null,2));
// Detect progression gates left inaccessible to a natural guided player.
const failed=runs.filter(r=>r.errors.length||r.days!==365||r.progress.at(-1)?.stage<6);
const summary={runs:runs.length,failed:failed.length,progressDays:checkpoints,byDifficulty:{}};
for(const k of Object.keys(DIFFICULTIES).filter(x=>x!=='custom')){
 const rows=runs.filter(r=>r.difficulty===k);
 summary.byDifficulty[k]={runs:rows.length,stages365:rows.map(r=>r.progress.at(-1)?.stage),purchases:rows.reduce((a,r)=>a+r.purchases,0),farmStarts:rows.reduce((a,r)=>a+r.farmStarts,0),calmSessions:rows.reduce((a,r)=>a+r.calmSessions,0),pillDelayedDays:rows.reduce((a,r)=>a+r.pillDelayedDays,0)};
}
await writeFile('qa/results/natural-summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
if(failed.length){console.error('Natural scenario errors',failed);process.exitCode=1}
