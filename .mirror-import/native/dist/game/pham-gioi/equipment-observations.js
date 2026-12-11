// Optional observations of the canonical forge. This file never spends resources,
// rolls RNG, or imports the forge/stat engine, so all old and new entry points use it.
import {GEAR,GOODS,SLOTS,LEGACY_EQUIP_SLOTS as EQUIP_SLOTS} from '../items.js';
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const decimal=x=>typeof x==='string'&&/^(0|[1-9]\d{0,499})$/.test(x);
const uid=x=>typeof x==='string'&&/^g[1-9]\d{0,14}$/.test(x);
const kinds=['enhance','refine','temper','socket','gemUpgrade','unsocket','fuse','sell','salvage','gemSwap'];
export const GEAR_FILTER_STATS=Object.freeze(['atk','hp','def','mana','speed','rate','crit','dodge','pierce','resist']);
export const GEAR_AUDIT_LIMIT=120;
export const freshGearFilter=()=>({enabled:false,minRarity:2,slot:'all',stat:'atk',minimumGain:0,betterOnly:true,mark:'favorite'});
export function validGearFilter(x){return obj(x)&&typeof x.enabled==='boolean'&&int(x.minRarity,0,9)&&(x.slot==='all'||own(SLOTS,x.slot))&&GEAR_FILTER_STATS.includes(x.stat)&&typeof x.minimumGain==='number'&&Number.isFinite(x.minimumGain)&&x.minimumGain>=0&&x.minimumGain<=1e15&&typeof x.betterOnly==='boolean'&&['favorite','pin'].includes(x.mark);}
const quantities=x=>obj(x)&&Object.keys(x).length<=Object.keys(GOODS).length&&Object.entries(x).every(([k,n])=>own(GOODS,k)&&int(n,0,999999999));
export function validGearAudit(x){
 if(x===undefined)return true;
 return obj(x)&&x.version===1&&int(x.startedAt,0,8640000000000000)&&int(x.serial)&&decimal(x.spent)&&decimal(x.earned)&&int(x.attempts)&&int(x.successes,0,x.attempts)&&quantities(x.materials)&&
  Array.isArray(x.events)&&x.events.length<=GEAR_AUDIT_LIMIT&&x.events.every(r=>obj(r)&&int(r.id,1,x.serial)&&int(r.at,0,8640000000000000)&&kinds.includes(r.kind)&&uid(r.uid)&&decimal(r.spent)&&decimal(r.earned)&&int(r.attempts,1,50)&&int(r.successes,0,r.attempts)&&quantities(r.items)&&Array.isArray(r.related)&&r.related.length<=150&&r.related.every(uid)&&
   obj(r.from)&&obj(r.to)&&[r.from,r.to].every(g=>g.absent===true||own(GEAR,g.base)&&int(g.rarity,0,9)&&int(g.plus,0,50)&&int(g.refine,0,25)&&int(g.gems,0,3)));
}
export function ensureEquipmentObservations(c){
 c.phamGioi??={version:1};if(c.phamGioi.version!==1)throw Error('Sổ trang bị cần phiên bản tương thích.');
 return c.phamGioi.equipment??={investments:[],tempers:[],gemTransfers:[]};
}
const gearState=g=>g?{base:g.base,rarity:g.rarity,plus:g.plus,refine:g.refine||0,gems:g.gems?.length||0}:{absent:true};
export function snapshotGearOperation(c,id){
 if(!c.phamGioi)return null;
 return {uid:id,stones:c.stones,inventory:{...c.inventory},state:gearState(c.journey.gear.find(g=>g.uid===id))};
}
export function recordGearOperation(c,before,kind,now=c.lastAt,{attempts=1,successes=1,related=[]}={}){
 if(!before||!c.phamGioi)return false;
 if(!kinds.includes(kind)||!int(now,0,8640000000000000)||!uid(before.uid)||!int(attempts,1,50)||!int(successes,0,attempts)||!Array.isArray(related)||related.length>150||!related.every(uid))throw Error('Biên nhận rèn không hợp lệ.');
 const s=ensureEquipmentObservations(c),a=s.audit??={version:1,startedAt:now,serial:0,spent:'0',earned:'0',attempts:0,successes:0,materials:{},events:[]};
 if(!validGearAudit(a)||a.serial>=Number.MAX_SAFE_INTEGER)throw Error('Sổ đầu tư trang bị không hợp lệ hoặc đã đầy.');
 const delta=BigInt(before.stones)-BigInt(c.stones),spent=delta>0n?delta:0n,earned=delta<0n?-delta:0n;
 const items=Object.fromEntries(Object.entries(before.inventory).map(([k,n])=>[k,Math.max(0,n-(c.inventory[k]||0))]).filter(([,n])=>n));
 const row={id:++a.serial,at:now,kind,uid:before.uid,from:before.state,to:gearState(c.journey.gear.find(g=>g.uid===before.uid)),spent:String(spent),earned:String(earned),items,attempts,successes,related:[...related]};
 const cap=10n**500n-1n;for(const [key,v] of [['spent',spent],['earned',earned]]){const total=BigInt(a[key])+v;a[key]=String(total>cap?cap:total);}
 a.attempts=Math.min(Number.MAX_SAFE_INTEGER,a.attempts+attempts);a.successes=Math.min(a.attempts,a.successes+successes);
 for(const [key,n] of Object.entries(items))a.materials[key]=Math.min(999999999,(a.materials[key]||0)+n);
 a.events.unshift(row);a.events.length=Math.min(GEAR_AUDIT_LIMIT,a.events.length);return row;
}
export function observeGearAcquisition(c,g,values,equippedValues){
 const rule=c.phamGioi?.equipment?.dropFilter;
 if(!rule?.enabled||!validGearFilter(rule)||g.rarity<rule.minRarity||rule.slot!=='all'&&GEAR[g.base].slot!==rule.slot)return false;
 const value=values[rule.stat]||0,baseline=equippedValues[rule.stat]||0;
 if(rule.betterOnly?value<=baseline||value-baseline<rule.minimumGain:value<rule.minimumGain)return false;
 const map=rule.mark==='favorite'?(c.journey.bagStars??={}):(c.journey.bagPins??={});map[g.uid]=true;
 const s=ensureEquipmentObservations(c);s.markedDrops=Math.min(Number.MAX_SAFE_INTEGER,(s.markedDrops||0)+1);return true;
}
export function validEquipmentCertificate(x){return x===undefined||obj(x)&&int(x.at,0,8640000000000000)&&Array.isArray(x.uids)&&x.uids.length===Object.keys(EQUIP_SLOTS).length&&new Set(x.uids).size===x.uids.length&&x.uids.every(uid);}
