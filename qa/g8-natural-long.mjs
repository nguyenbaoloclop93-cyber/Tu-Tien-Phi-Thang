// G8 natural regression: user actions only, zero grants, no direct stage/HP/XP/money edits.
// Each "day" is 24h elapsed at the game's real difficulty-specific offline cap.
// These are scripted strategy scenarios, not proof of all human play patterns.
import {createCharacter,advance,advanceInfo,breakthrough} from '../dist/game/engine.js';
import {DIFFICULTIES,difficulty} from '../dist/game/data.js';
import {readSave} from '../dist/game/storage.js';
import {quote,trade} from '../dist/game/trades/market.js';
import {startFarm,stopFarm,retreat} from '../dist/game/combat.js';
import {perform} from '../dist/game/dao-play.js';
import {availableGear,cleanGear,dispose} from '../dist/game/equipment.js';
import {startAscent,ascentChoice,ASCENSION_TRIALS} from '../dist/game/ascension-trials.js';
import {mkdir,writeFile} from 'node:fs/promises';
const checkpoints=[7,30,90,180,365,730,1095],runs=[];
for(const diff of ['normal'])
 for(const build of ['basic','cultivator'])for(let seed=1;seed<=1;seed++){
 const c=createCharacter({name:'Natural QA',avatar:'son',gender:'Không xác định',
 root:build==='basic'?'hoa':'moc',body:build==='basic'?'duong':'pham',
 origin:build==='basic'?'san':'pham',talent:build==='basic'?'kiem':'minh',
 difficulty:diff,seed:diff+'/'+build+'/'+seed},1740000000000);
 const o={difficulty:diff,build,seed,offlineCapHours:difficulty(c).hours,
 attempts:0,failed:0,purchases:0,farmStarts:0,calmSessions:0,ascensionTrials:0,gearSold:0,pillDelayedDays:0,days:0,progress:[],errors:[]};
 for(let day=1;day<=1095;day++)try{
  let a=advanceInfo(c),i=0;
  // Real, repeatable player choice: a 30-second free meditation can raise resolve by two.
  // Unlike forced fixtures, this uses the normal game action and advances the same clock.
  if((!a.final && (!a.foundationReady || !a.preparationReady) && c.dao.resolve<20) || (a.ascent?.available&&!a.ascent.done&&!a.ascent.ready)){
   if(c.journey.farm.active)stopFarm(c,'Chuẩn bị căn cơ',c.lastAt);
   if(c.battle?.farming)retreat(c,c.lastAt);
   if(!c.battle){perform(c,'calm','', '',c.lastAt);advance(c,c.lastAt+30000,false);o.calmSessions++;}
   a=advanceInfo(c);
  }
  if(a.ascent?.available&&!a.ascent.done&&a.ascent.ready){
   if(c.journey.farm.active)stopFarm(c,'Thử thách đại cảnh giới',c.lastAt);
   if(c.battle?.farming)retreat(c,c.lastAt);
   if(!c.battle&&!c.dao.study){startAscent(c);for(const [,action] of ASCENSION_TRIALS[a.ascent.realm].steps)ascentChoice(c,action);o.ascensionTrials++;}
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
  // Full gear bag is a normal gameplay stop. Sell unprotected spare equipment
  // through the real inventory API before restarting an ordinary farm session.
  if(availableGear(c)<=0){
   const spare=c.journey.gear.filter(g=>cleanGear(c,g)).slice(0,Math.max(1,Math.floor(c.journey.gear.length/3)));
   if(!spare.length)throw Error('All gear protected; manual inventory management required');
   dispose(c,spare.map(g=>g.uid),'sell',c.lastAt);o.gearSold+=spare.length;
  }
  if((BigInt(c.stones)<BigInt(next.cost+35)||(next.required&&next.grade===0)||(next.novice&&!next.ready))&&!c.journey.farm.active){
   startFarm(c,c.lastAt);o.farmStarts++;
  }
  advance(c,c.lastAt+86400000,true);
  readSave(JSON.parse(JSON.stringify(c)));
  if(BigInt(c.stones)<0n||BigInt(c.qi)<0n)throw Error('Negative money or cultivation');
  if(checkpoints.includes(day))o.progress.push({day,stage:c.stage,level:c.realmLevel,stones:c.stones,wins:c.wins});
  o.days=day;
 }catch(e){o.errors.push({day,error:e.message});break}
 o.finalComplete=Boolean(c.dao.ascension?.finalComplete);
 runs.push(o);
 console.log('completed',diff,build,seed,o.days,c.stage,'errors',o.errors.length);
}
await mkdir('qa/results',{recursive:true});
await writeFile('qa/results/natural-long.json',JSON.stringify(runs,null,2));
const failed=runs.filter(r=>r.errors.length||r.days!==1095||r.progress.at(-1)?.stage!==40||r.progress.at(-1)?.level!==60||!r.finalComplete||r.ascensionTrials!==10);
const summary={runs:runs.length,failed:failed.length,progressDays:checkpoints,byDifficulty:{}};
for(const k of Object.keys(DIFFICULTIES).filter(x=>x!=='custom')){
 const rows=runs.filter(r=>r.difficulty===k);
 summary.byDifficulty[k]={runs:rows.length,stages1095:rows.map(r=>r.progress.at(-1)?.stage),finalComplete:rows.filter(r=>r.finalComplete).length,purchases:rows.reduce((a,r)=>a+r.purchases,0),farmStarts:rows.reduce((a,r)=>a+r.farmStarts,0),calmSessions:rows.reduce((a,r)=>a+r.calmSessions,0),ascensionTrials:rows.reduce((a,r)=>a+r.ascensionTrials,0),gearSold:rows.reduce((a,r)=>a+r.gearSold,0),pillDelayedDays:rows.reduce((a,r)=>a+r.pillDelayedDays,0)};
}
await writeFile('qa/results/natural-long-summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
if(failed.length){console.error('Natural scenario errors',failed);process.exitCode=1}
