// A quote snapshot of surplus trade stacks, never a wallet or a sale command.
// Protection/reserves deliberately match cappedTradeQuote's manual-sale scope.
import {GOODS} from '../items.js';
import {protectedStack} from '../bag.js';
import {catalog,GUILDS} from '../trades/catalog.js';
import {quote,saleUnitPrice,PERIOD} from '../trades/market.js';
import {resourcePolicy} from './resources.js';

const own=(o,k)=>Object.hasOwn(o||{},k);
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const integer=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const min=(a,b)=>a<b?a:b;
function lots(c,id,held){
 const grades=c.trades.qualities[id]===undefined?{}:c.trades.qualities[id];
 if(!record(grades)||Object.entries(grades).some(([q,n])=>!(/^[0-5]$/).test(q)||!integer(n,1,999999999)))return null;
 const graded=Object.values(grades).reduce((n,x)=>n+BigInt(x),0n);
 if(graded>held)return null;
 const marks=c.trades.marks[id];
 if(marks!==undefined&&(!record(marks)||catalog[id].category!=='pill'||Object.entries(marks).some(([q,rows])=>!(/^[0-5]$/).test(q)||!record(rows)||Object.entries(rows).some(([k,n])=>!(/^[0-9]$/).test(k)||!integer(n,1,999999999))||Object.values(rows).reduce((n,x)=>n+BigInt(x),0n)>BigInt(grades[q]||0))))return null;
 return [{grade:null,quantity:held-graded},...[0,1,2,3,4,5].map(grade=>({grade,quantity:BigInt(grades[grade]||0)}))];
}

export function inventorySaleEstimate(c,selectedGuild){
 const eligible=GUILDS.filter(g=>g.stage<=c.stage),guild=eligible.find(g=>g.id===selectedGuild)||eligible[0]||null;
 const excluded=Object.fromEntries(['unknown','unavailable','protected','reserved','invalid'].map(key=>[key,{stacks:0,quantity:0n}]));
 const policy=resourcePolicy(c),rows=[];let total=0n,quantity=0n,stacks=0,unquantifiedStacks=0;
 const omit=(kind,id,n,reason)=>{excluded[kind].stacks++;excluded[kind].quantity+=n;rows.push({id,status:kind,quantity:String(n),reason});};
 for(const [id,n] of Object.entries(c.inventory)){
  if(n===0)continue;
  // The existing reader accepts safe integer trade stock, including legacy
  // balances above give()'s creation cap. Do not narrow that admission here.
  if(!integer(n)){unquantifiedStacks++;omit('invalid',id,0n,'quantity');continue;}
  const held=BigInt(n);
  if(!own(GOODS,id)){omit('unknown',id,held,'unknown-item');continue;}
  if(!own(catalog,id)||!guild||catalog[id].stage>c.stage||!integer(catalog[id].price,1)){omit('unavailable',id,held,'not-tradable-here');continue;}
  const stock=lots(c,id,held),reserve=policy.items[id]??0;
  if(!stock||!integer(reserve)){omit('invalid',id,held,'lots-or-reserve');continue;}
  if(protectedStack(c,id)){omit('protected',id,held,'protected-stack');continue;}
  const reserved=min(held,BigInt(reserve)),available=held-reserved;
  const q=quote(c,guild.id,id);
  if(!integer(q.bid,1)||stock.some(x=>!integer(saleUnitPrice(q.bid,x.grade),1))){omit('unavailable',id,held,'invalid-quote');continue;}
  if(reserved){excluded.reserved.stacks++;excluded.reserved.quantity+=reserved;}
  let left=available,value=0n;
  for(const lot of stock){const sold=min(left,lot.quantity);value+=sold*BigInt(saleUnitPrice(q.bid,lot.grade));left-=sold;}
  if(available){stacks++;quantity+=available;total+=value;}
  rows.push({id,status:available?'included':'reserved',quantity:String(available),reserved:String(reserved),bid:q.bid,value:String(value)});
 }
 return {guild:guild?{id:guild.id,name:guild.name}:null,period:Math.floor(c.trades.clock/PERIOD),remainingMs:PERIOD-c.trades.clock%PERIOD,total:String(total),included:{stacks,quantity:String(quantity)},excluded:Object.fromEntries(Object.entries(excluded).map(([key,x])=>[key,{stacks:x.stacks,quantity:String(x.quantity)}])),unquantifiedStacks,rows};
}
