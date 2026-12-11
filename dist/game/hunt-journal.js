import {expandedStorage} from '../scope.js';
import {ENEMIES} from './world.js';

const dayMs=86400000,offset=7*3600000;
const lastCalendarInstant=Date.UTC(10000,0,1)-offset-1;
const numberFields=['wins','losses','retreats','kills','bosses','time','damage','peakHit','items'];
const within=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const dateKey=t=>new Date(Math.floor((t+offset)/dayMs)*dayMs).toISOString().slice(0,10);
const blank=()=>({...Object.fromEntries(numberFields.map(key=>[key,0])),stones:'0',rarities:Array(10).fill(0),strongest:null});
const add=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const capMoney=10n**500n-1n;

function merge(total,update){
 for(const key of numberFields)total[key]=key==='peakHit'?Math.max(total[key],update[key]):add(total[key],update[key]);
 const cash=BigInt(total.stones)+BigInt(update.stones);
 total.stones=String(cash>capMoney?capMoney:cash);
 total.rarities=total.rarities.map((n,i)=>add(n,update.rarities[i]));
 if(update.strongest&&(!total.strongest||update.strongest.rating>total.strongest.rating))total.strongest=update.strongest;
}

export function recordHuntJournal(c,b,result){
 if(!expandedStorage()||!b.receipt||!within(result.at,0,lastCalendarInstant))return;
 const j=c.journey.journal??={version:1,lastFight:0,total:blank(),days:{}};
 const fight=Number(b.receipt.split('/').at(-2));
 if(fight!==c.journey.fights||j.lastFight>=fight)return;
 const serialDay=Math.floor((result.at+offset)/dayMs),key=dateKey(result.at),row=blank();
 row[{win:'wins',loss:'losses',retreat:'retreats'}[result.result]]=1;
 row.kills=result.kills||0;
 row.time=result.elapsed;row.damage=result.damageDealt||0;row.peakHit=b.peakHit||0;
 row.stones=String(result.loot.stones);
 row.bosses=(result.enemies||[]).filter(enemy=>enemy.defeated&&['boss','hidden'].includes(ENEMIES[enemy.id].rank)).length;
 row.items=result.loot.count||0;
 for(const [quality,count] of Object.entries(result.loot.rarityCounts||{}))row.rarities[quality]=count;
 const defeated=(b.squad||[{id:result.id,actor:b.e}]).filter(unit=>!unit.actor.hp);
 for(const unit of defeated){
  const rating=unit.actor.s.hp+5*unit.actor.s.atk;
  if(!row.strongest||rating>row.strongest.rating)row.strongest={id:unit.id,quality:b.encounterProfile?.quality??null,rating};
 }
 merge(j.total,row);merge(j.days[key]??=blank(),row);j.lastFight=fight;
 const retained=dateKey(Math.max(0,(serialDay-61)*dayMs-offset));
 for(const id of Object.keys(j.days))if(id<retained)delete j.days[id];
}

export function huntJournal(c,t=c.lastAt){
 t=Math.min(lastCalendarInstant,t);
 const current=Math.floor((t+offset)/dayMs),key=dateKey(t);
 const monday=new Date(current*dayMs).getUTCDay();
 const week=dateKey((current-((monday+6)%7))*dayMs-offset);
 const source=c.journey.journal;
 const periods={day:blank(),week:blank(),month:blank(),all:structuredClone(source?.total??blank())};
 for(const [date,row] of Object.entries(source?.days??{})){
  if(date>key)continue;
  if(date===key)merge(periods.day,row);
  if(date>=week)merge(periods.week,row);
  if(date.startsWith(key.slice(0,7)))merge(periods.month,row);
 }
 return periods;
}

function validCounters(row){
 return !!row&&typeof row==='object'&&numberFields.every(key=>within(row[key]))&&typeof row.stones==='string'&&/^(0|[1-9]\d{0,499})$/.test(row.stones)&&
  Array.isArray(row.rarities)&&row.rarities.length===10&&row.rarities.every(n=>within(n))&&
  (row.strongest===null||row.strongest&&Object.hasOwn(ENEMIES,row.strongest.id)&&within(row.strongest.rating)&&
  (row.strongest.quality===null||within(row.strongest.quality,0,8)));
}

export function validHuntJournal(value,fights){
 if(value===undefined)return true;
 return expandedStorage()&&!!value&&value.version===1&&within(value.lastFight,1,fights)&&validCounters(value.total)&&
  !!value.days&&typeof value.days==='object'&&!Array.isArray(value.days)&&Object.keys(value.days).length<=62&&
  Object.entries(value.days).every(([key,row])=>/^\d{4}-\d{2}-\d{2}$/.test(key)&&validCounters(row));
}
