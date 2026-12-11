import {validCultivationPills} from '../cultivation-pills.js';
import {SCROLLS} from '../scrolls.js';
import {RECIPES} from './production.js';
import {JOBS,COUNTERS,dict,integer as int,owns} from './state.js';
import {catalog,HERBS,REFINED,PETS,FURNACES,FLAMES,FORMATIONS,TALISMANS,CLUES,ORDERS,TROPHIES,one,GUILDS} from './catalog.js';
import {GEAR} from '../items.js';
import {AREAS} from '../world.js';
import {AUTOMATIONS} from './time.js';
const bool=x=>typeof x==='boolean',text=(x,n=160)=>typeof x==='string'&&x.length<=n;
const map=(x,fn,max=1000)=>dict(x)&&Object.keys(x).length<=max&&Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&fn(k,v));
const arr=(x,max,fn)=>Array.isArray(x)&&x.length<=max&&x.every(fn);
const optional=(x,fn)=>x===null||dict(x)&&fn(x);
const unique=(a,fn=x=>x)=>new Set(a.map(fn)).size===a.length;
const cash=x=>typeof x==='string'&&/^(0|[1-9]\d{0,499})$/.test(x);
const activeKinds=new Set(['atk','def','rate','break','hp','mana','heal','shield','speed','luck','craft','soul','calm']);
function queue(z,p){
 if(!dict(z)||!/^job[1-9]\d*$/.test(z.id)||!int(Number(z.id.slice(3)),1,p.serial)||!owns(RECIPES,z.recipe)||!['active','auto'].includes(z.mode)||!int(z.n,1,20)||!int(z.ms,1,50000000)||!int(z.left,0,z.ms)||!int(z.fee,1,1000)||!int(z.mp,1,100)||!bool(z.started)||!['QUEUED','RUNNING','PAUSED','COMPLETED','FAILED','CANCELLED','CLAIMED'].includes(z.status))return false;
 const r=RECIPES[z.recipe];
 if(!p.jobs[r.job]||!p.learned[z.recipe]||!arr(z.outcomes,20,o=>dict(o)&&bool(o.ok)&&bool(o.bonus)&&bool(o.refund)&&(o.saved===undefined||bool(o.saved))&&int(o.q,1,5)&&int(o.mark,0,9))||z.outcomes.length!==z.n)return false;
 if(['COMPLETED','FAILED','CLAIMED'].includes(z.status)?z.left!==0:z.status!=='CANCELLED'&&z.left===0)return false;
 const sum={};if(!arr(z.escrow,60,v=>Array.isArray(v)&&v.length===3&&owns(r.input,v[0])&&int(v[1],1,1000)&&(v[2]===null||int(v[2],0,5))))return false;
 for(const [id,n] of z.escrow)sum[id]=(sum[id]||0)+n;
 return Object.entries(r.input).every(([k,n])=>sum[k]===n*z.n);
}
function auction(a){if(!dict(a)||!text(a.id,50)||!owns(catalog,a.item)||!['OPEN','WON','LOST','CLAIMED'].includes(a.status)||!int(a.until)||!int(a.minimum,1,10000000)||!int(a.ceiling,0,100000000))return false;
 if(a.type==='buy')return /^npc\d+$/.test(a.id)&&a.quantity===1&&int(a.escrow,a.minimum,10000000);
 return a.type==='sell'&&/^sale\d+$/.test(a.id)&&a.escrow===0&&int(a.quantity,1,20)&&arr(a.grades,20,q=>q===null||int(q,0,5))&&a.grades.length===a.quantity&&arr(a.marks,20,q=>q===null||int(q,0,9))&&a.marks.length===a.quantity;
}
export function validTrades(c){
 if(!validCultivationPills(c))return false;
 const p=c.trades;if(!dict(p)||!int(p.clock)||!int(p.serial,0,1e13)||!int(p.revision)||!int(p.carry??0,0,4))return false;
 if(!map(p.jobs,(k,j)=>owns(JOBS,k)&&dict(j)&&int(j.xp,0,1e7)&&int(j.tool,1,9)&&int(j.done)&&int(j.failed),8)||![p.primary,p.secondary].every(k=>k===null||owns(p.jobs,k))||(p.primary&&p.primary===p.secondary))return false;
 if(!map(p.plans,(k,v)=>owns(RECIPES,k)&&v===true,2000)||!map(p.learned,(k,v)=>owns(RECIPES,k)&&v===true&&!p.plans[k],2000)||!map(p.counts,(k,v)=>COUNTERS.includes(k)&&int(v,0,1e9))||!map(p.claimed,(k,v)=>one(TROPHIES,k)&&v===true))return false;
 if(!arr(p.queue,8,z=>queue(z,p))||!unique(p.queue,z=>z.id))return false;
 if(!arr(p.field,6,f=>optional(f,z=>one(HERBS,z.id)&&int(z.ms,1,1e7)&&int(z.age,0,z.ms*128)&&bool(z.water)&&bool(z.fertilizer)))||!p.field.length)return false;
 if(!optional(p.mine,z=>owns(catalog,z.id)&&['herb','ore','wild'].includes(catalog[z.id].category)&&owns(AREAS,z.area)&&int(z.left,0,1e6)&&int(z.quantity,1,5)&&bool(z.rare)&&(z.rareItem===null||catalog[z.rareItem]?.category==='treasure'))||!map(p.nodes,(k,z)=>owns(catalog,k)&&dict(z)&&int(z.at,0,p.clock)&&int(z.qty,0,5)))return false;
 if(!optional(p.egg,z=>one(PETS,z.id)&&int(z.left,0,1e7)&&bool(z.identified)&&bool(z.incubating))||!optional(p.pet,z=>one(PETS,z.id)&&text(z.uid,40)&&text(z.bloodline)&&z.element===one(PETS,z.id).element&&int(z.level,1,10)&&int(z.quality,1,5)&&int(z.xp)&&int(z.bond,0,100))||(p.pet&&p.egg))return false;
 const g=p.relic&&c.journey.gear.find(g=>g.uid===p.relic.uid);
 if(!optional(p.relic,z=>g&&GEAR[g.base]?.slot==='relic'&&int(z.level,1,10)&&int(z.xp,0,4500)&&text(z.element,15))||!optional(p.spirit,z=>p.relic&&int(z.level,1,5)&&int(z.xp,0,400)&&int(z.bond,0,100)&&text(z.element,15)))return false;
 if(!c.journey.gear.every(g=>g.condition===undefined||dict(g.condition)&&int(g.condition.max,50,100)&&int(g.condition.left,0,g.condition.max)))return false;
 if(!c.journey.gear.every(g=>g.artisan===undefined||dict(g.artisan)&&(g.artisan.gem===null||one(REFINED,g.artisan.gem))&&int(g.artisan.gemLevel,0,5)&&int(g.artisan.seal,0,5)))return false;
 if(!optional(p.array,z=>one(FORMATIONS,z.id)&&bool(z.active)&&int(z.level,1,5)&&int(z.fuel,0,900000)&&(!z.active||z.fuel>0))||!optional(p.charm,z=>one(TALISMANS,z.id)&&bool(z.auto)&&int(z.ready)))return false;
 if(!optional(p.sealed,z=>(z.kind==='stack'?owns(catalog,z.id):z.kind==='egg'?!!one(PETS,z.id):z.kind==='book'?owns(SCROLLS,z.id):['gear','relic'].includes(z.kind)&&owns(GEAR,z.id))&&int(z.quality,1,5)&&int(z.at,0,p.clock))||!int(p.divineReady)||!optional(p.forecast,z=>one(CLUES,z.id)&&bool(z.success)&&z.kind===(z.success?one(CLUES,z.id).kind:'uncertain')&&int(z.until)))return false;
 if(!one(FURNACES,p.furnace)||!one(FLAMES,p.fire)||!map(p.furnaces,(k,v)=>one(FURNACES,k)&&v===1)||!map(p.fires,(k,v)=>one(FLAMES,k)&&int(v,1,5))||!p.fires[p.fire]||!p.furnaces[p.furnace])return false;
 if(!int(p.poison,0,100)||!int(p.detoxCarry??0,0,999999)||!map(p.boosts,(k,b)=>activeKinds.has(k)&&dict(b)&&Number.isFinite(b.power)&&b.power>=0&&b.power<=100&&int(b.until))||!map(p.merit,(k,v)=>k.startsWith('mark_')?catalog[k.slice(5)]?.category==='pill'&&int(v,0,9):['life','body','channel','soul','root'].includes(k)&&int(v,0,60)))return false;
 if(!map(p.qualities,(k,v)=>owns(catalog,k)&&map(v,(q,n)=>/^[0-5]$/.test(q)&&int(n,1,999999999),6)&&Object.values(v).reduce((a,b)=>a+b,0)<=(c.inventory[k]||0))||!map(p.favorite,(k,v)=>owns(catalog,k)&&bool(v)))return false;
 if(!map(p.marks,(id,qs)=>catalog[id]?.category==='pill'&&map(qs,(q,marks)=>/^[0-5]$/.test(q)&&map(marks,(k,n)=>/^[0-9]$/.test(k)&&int(n,1,999999999),10)&&Object.values(marks).reduce((a,b)=>a+b,0)<=(p.qualities[id]?.[q]||0),6)))return false;
 const m=p.market;if(!dict(m)||(m.favor!==undefined&&(!dict(m.favor)||!int(m.favor.day)||!arr(m.favor.ids,5,k=>owns(catalog,k))||!unique(m.favor.ids)))||(m.npc!==undefined&&(!dict(m.npc)||!int(m.npc.day)||!int(m.npc.balance,0,2150)))||!int(m.rep,0,9999)||!cash(m.income)||!cash(m.expense)||!map(m.stock,(k,z)=>GUILDS.some(g=>k.startsWith(g.id+'_')&&owns(catalog,k.slice(g.id.length+1)))&&dict(z)&&int(z.day)&&int(z.used,0,20),2000)||!map(m.orders,(k,v)=>one(ORDERS,k)&&int(v))||!arr(m.auctions,12,auction)||!unique(m.auctions,x=>x.id)||!arr(m.history,64,z=>dict(z)&&int(z.at)&&text(z.type,24)&&text(z.detail)&&int(z.amount,-1e9,1e9)))return false;
 const a=p.auto;return dict(a)&&bool(a.enabled)&&arr(a.actions,8,k=>owns(AUTOMATIONS,k))&&unique(a.actions)&&(!a.recipe||owns(p.learned,a.recipe))&&int(a.budget,0,1e6)&&int(a.reserve,0,1e6)&&int(a.target,1,20)&&int(a.spent,0,1e6)&&int(a.day??0)&&arr(p.receipts,48,k=>text(k,100))&&unique(p.receipts);
}
