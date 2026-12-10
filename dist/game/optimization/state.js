import {OPT_VERSION,AUTO_CATALOG,STRATEGIES,DOMICILE_BUILDINGS,ENCOUNTER_KINDS,AUTOMATION_INTERVAL,JOURNAL_LIMIT,DAY_MS,DAY_OFFSET,ESSENTIAL_ITEMS} from './catalog.js';
import {realmOf} from '../expansion/catalog-core.js';
import {encounterOffers,legacyEncounterOffers,towerDefinition} from './deterministic.js';
export const dict=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
export const integer=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export const decimal=x=>typeof x==='string'&&/^(0|[1-9]\d{0,499})$/.test(x);
export const ledgerDecimal=x=>typeof x==='string'&&/^(0|[1-9]\d{0,500})$/.test(x);
export const signedDecimal=x=>decimal(x)||typeof x==='string'&&/^-[1-9]\d{0,499}$/.test(x);
export const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
export const validTime=t=>integer(t,0,8640000000000000);
export function dayAt(t){if(!validTime(t))throw Error('Mốc thời gian không hợp lệ.');return Math.floor((t+DAY_OFFSET)/DAY_MS)}
export const categories=['cultivation','combat','equipment','companions'];
const text=(v,max=100)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f]/.test(v);
export function newLedger(c,now){return {day:dayAt(now),opening:c.stones,spent:'0',byCategory:Object.fromEntries(categories.map(k=>[k,'0'])),items:{},counts:{},farmBattles:0}}
export function newOptimization(c,now=c.lastAt){
 if(!validTime(now)||!decimal(c.stones))throw Error('Nhân vật hoặc thời gian không hợp lệ.');
 return {version:OPT_VERSION,automation:{enabled:false,offline:true,strategy:'balanced',intervalMs:AUTOMATION_INTERVAL,nextAt:now,clock:now,
  budget:{periodLimit:'100',reservePercent:20,reserveStones:'0',protectBreakthrough:true,itemReserve:{},itemLimit:20},
  weights:{...STRATEGIES.balanced.weights},ledger:newLedger(c,now),
  actions:Object.fromEntries(Object.values(AUTO_CATALOG).map(x=>[x.id,{enabled:x.defaultEnabled,options:structuredClone(x.options),lastAt:0,count:0,reason:'Chưa chạy'}]))},
  domicile:{levels:{meditation:0,field:0,forge:0,array:0},harvestDay:-1},
  encounters:{day:-1,offers:[]},tower:{cleared:0,active:null,lastResult:null},journal:{serial:0,entries:[],observedAt:0,daily:[]}};
}
export function ensureOptimization(c,now=c.lastAt){if(c.optimization===undefined)c.optimization=newOptimization(c,now);return c.optimization}
export const snapshotOptimization=(c,now=c.lastAt)=>c.optimization||newOptimization(c,now);
// The old daily seed included the slot UUID. Bind that identity before import
// changes it, only after all three stored offers match the old deterministic set.
// Never infer a source UUID or regenerate offers/claims from a mismatching save.
export function migrateLegacyEncounters(c){
 const e=c.optimization?.encounters;
 if(!dict(e)||e.legacySeed!==undefined||!integer(e.day,0,100000001)||!Array.isArray(e.offers)||e.offers.length!==3||typeof c.id!=='string'||c.id.length<1||c.id.length>100)return false;
 const matches=rows=>rows.every((row,i)=>dict(e.offers[i])&&['id','index','kind'].every(k=>row[k]===e.offers[i][k]));
 if(matches(encounterOffers(c,e.day))||!matches(legacyEncounterOffers(c,e.day)))return false;
 e.legacySeed={day:e.day,sourceId:c.id};
 return true;
}
function validWeights(w){return dict(w)&&Object.keys(w).length===5&&[...categories,'reserve'].every(k=>integer(w[k],0,100))&&Object.values(w).reduce((a,b)=>a+b,0)===100}
function validMap(m,max=999999999){return dict(m)&&Object.keys(m).length<=100&&Object.entries(m).every(([k,v])=>text(k,80)&&k.length>0&&!['__proto__','prototype','constructor'].includes(k)&&integer(v,0,max))}
export function validActionOptions(id,options){
 const spec=AUTO_CATALOG[id];if(!spec||!dict(options)||Object.keys(options).length!==Object.keys(spec.options).length)return false;
 if(!spec.fields.every(f=>{
  const v=options[f.key];
  if(f.type==='number')return integer(v,f.min,f.max);
  if(f.type==='select')return f.choices.includes(v);
  if(f.type==='list')return Array.isArray(v)&&v.length>0&&v.length<=ESSENTIAL_ITEMS.length&&new Set(v).size===v.length&&v.every(k=>ESSENTIAL_ITEMS.includes(k));
  return text(v,80)&&!['__proto__','prototype','constructor'].includes(v);
 }))return false;
 if(id==='AUTO-18'&&options.target>({level:50,refine:25,awakening:5,spirit:10}[options.kind]))return false;
 return Object.keys(options).every(k=>own(spec.options,k));
}
export function validBudget(b){return dict(b)&&Object.keys(b).length===6&&decimal(b.periodLimit)&&decimal(b.reserveStones)&&integer(b.reservePercent,0,100)&&typeof b.protectBreakthrough==='boolean'&&integer(b.itemLimit,0,999)&&validMap(b.itemReserve)}
export function validOptimization(c){
 try{
  const o=c.optimization;if(o===undefined)return true;
  if(!dict(o)||o.version!==OPT_VERSION||!dict(o.automation)||!dict(o.domicile)||!dict(o.encounters)||!dict(o.tower)||!dict(o.journal))return false;
  const a=o.automation,b=a.budget,l=a.ledger;
  if(typeof a.enabled!=='boolean'||typeof a.offline!=='boolean'||!own(STRATEGIES,a.strategy)||a.intervalMs!==AUTOMATION_INTERVAL||!validTime(a.clock)||!validTime(a.nextAt)||!validBudget(b)||!validWeights(a.weights)||!dict(a.actions)||Object.keys(a.actions).length!==24)return false;
  if(a.strategy!=='custom'&&!Object.keys(a.weights).every(k=>a.weights[k]===STRATEGIES[a.strategy].weights[k]))return false;
  for(const id of Object.keys(AUTO_CATALOG)){const x=a.actions[id];if(!dict(x)||typeof x.enabled!=='boolean'||!validActionOptions(id,x.options)||!validTime(x.lastAt)||!integer(x.count)||!text(x.reason,180))return false}
  if(!dict(l)||!integer(l.day,0,100000001)||!ledgerDecimal(l.opening)||!decimal(l.spent)||!dict(l.byCategory)||Object.keys(l.byCategory).length!==4||!categories.every(k=>decimal(l.byCategory[k]))||categories.reduce((v,k)=>v+BigInt(l.byCategory[k]),0n)!==BigInt(l.spent)||!validMap(l.items)||!validMap(l.counts)||Object.keys(l.counts).some(k=>!own(AUTO_CATALOG,k))||!integer(l.farmBattles,0,10000))return false;
  if(!dict(o.domicile.levels)||Object.keys(o.domicile.levels).length!==4||!Object.keys(DOMICILE_BUILDINGS).every(k=>integer(o.domicile.levels[k],0,Math.min(10,Math.max(1,realmOf(c)+1))))||!integer(o.domicile.harvestDay,-1,100000001))return false;
  const e=o.encounters;if(!integer(e.day,-1,100000001)||!Array.isArray(e.offers)||![0,3].includes(e.offers.length)||e.day<0&&e.offers.length||e.day>=0&&e.offers.length!==3)return false;
  if(e.legacySeed!==undefined){const s=e.legacySeed;if(!dict(s)||Object.keys(s).length!==2||!integer(s.day,0,e.day)||typeof s.sourceId!=='string'||s.sourceId.length<1||s.sourceId.length>100)return false}
  if(!e.offers.every((v,i)=>dict(v)&&v.index===i&&own(ENCOUNTER_KINDS,v.kind)&&v.id===e.day+':'+i&&typeof v.claimed==='boolean'&&(v.claimed?['accept','decline'].includes(v.choice):v.choice===null))||new Set(e.offers.map(x=>x.kind)).size!==e.offers.length)return false;
  if(e.day>=0&&!encounterOffers(c,e.day).every((row,i)=>row.kind===e.offers[i].kind))return false;
  const t=o.tower;if(!integer(t.cleared,0,Math.min(100,(realmOf(c)+1)*10)))return false;
  if(t.active!==null&&(!dict(t.active)||!integer(t.active.floor,1,100)||t.active.floor!==t.cleared+1||!text(t.active.enemy,80)||!text(t.active.receipt,180)||!t.active.receipt||!validTime(t.active.started)))return false;
  if(t.active&&(t.active.enemy!==towerDefinition(t.active.floor).enemy||towerDefinition(t.active.floor).realm>realmOf(c)||t.active.wonAt!==undefined&&(!validTime(t.active.wonAt)||t.active.wonAt<t.active.started||c.battle?.receipt===t.active.receipt)))return false;
  if(t.lastResult!==null&&(!dict(t.lastResult)||!integer(t.lastResult.floor,1,100)||!['win','loss','retreat','interrupted'].includes(t.lastResult.result)||!validTime(t.lastResult.at)))return false;
  const j=o.journal;if(!integer(j.serial)||!validTime(j.observedAt)||!Array.isArray(j.entries)||j.entries.length>JOURNAL_LIMIT||new Set(j.entries.map(x=>x.id)).size!==j.entries.length||!Array.isArray(j.daily)||j.daily.length>90)return false;
  if(!j.daily.every((x,i)=>dict(x)&&integer(x.day,0,100000001)&&integer(x.elapsed)&&signedDecimal(x.qiNet)&&signedDecimal(x.stonesNet)&&integer(x.wins)&&integer(x.battles)&&(i===0||x.day>j.daily[i-1].day)))return false;
  if(!j.entries.every(x=>dict(x)&&integer(x.id,1,j.serial)&&validTime(x.at)&&text(x.type,30)&&text(x.title,100)&&text(x.detail,300)))return false;
  return true;
 }catch{return false}
}
function requireConfig(ok){if(!ok)throw Error('Thiết lập tự động hóa không hợp lệ.');}
export function configureAutomation(c,patch,now=c.lastAt){
 requireConfig(dict(patch)&&validTime(now)&&Object.keys(patch).every(k=>['enabled','offline','strategy','budget','weights'].includes(k)));
 const o=ensureOptimization(c,now),a=o.automation,next=structuredClone(a);
 for(const k of ['enabled','offline'])if(own(patch,k)){requireConfig(typeof patch[k]==='boolean');next[k]=patch[k]}
 if(own(patch,'strategy')){requireConfig(own(STRATEGIES,patch.strategy));next.strategy=patch.strategy;next.weights={...STRATEGIES[patch.strategy].weights}}
 if(own(patch,'weights')){requireConfig(next.strategy==='custom'&&validWeights(patch.weights));next.weights={...patch.weights}}
 if(own(patch,'budget')){requireConfig(dict(patch.budget));next.budget={...next.budget,...patch.budget};requireConfig(validBudget(next.budget))}
 const was=a.enabled;
 Object.assign(a,next);if(!was&&a.enabled)a.nextAt=Math.max(now,a.clock);
 appendJournal(c,'automation','Cập nhật tự động hóa',STRATEGIES[a.strategy].name+(a.enabled?' · đang bật':' · tạm dừng'),now);
 return a;
}
export function setAutomationAction(c,id,enabled,options,now=c.lastAt){
 requireConfig(own(AUTO_CATALOG,id)&&typeof enabled==='boolean'&&validTime(now));
 const o=ensureOptimization(c,now),x=o.automation.actions[id],next={...x.options,...options};requireConfig(validActionOptions(id,next));
 x.enabled=enabled;x.options=next;x.reason=enabled?'Chờ chu kỳ kế tiếp':'Đã tắt';
 if(id==='AUTO-02'&&enabled)c.autoBreak=false;
 appendJournal(c,'automation',AUTO_CATALOG[id].name,enabled?'Đã bật':'Đã tắt',now);return x;
}
export const selectAutomationStrategy=(c,id,now=c.lastAt)=>configureAutomation(c,{strategy:id},now);
export function appendJournal(c,type,title,detail='',now=c.lastAt){
 if(!validTime(now)||!text(type,30)||!text(title,100)||!text(String(detail),300))throw Error('Nội dung nhật ký không hợp lệ.');
 const j=ensureOptimization(c,now).journal;
 if(j.serial===Number.MAX_SAFE_INTEGER)throw Error('Nhật ký đã đạt giới hạn an toàn.');
 const entry={id:++j.serial,at:now,type,title,detail:String(detail)};j.entries.unshift(entry);if(j.entries.length>JOURNAL_LIMIT)j.entries.length=JOURNAL_LIMIT;return entry;
}
export function recordProgress(c,summary,now=c.lastAt){
 if(!summary||!validTime(now))return false;
 const gain=String(summary.qiNet??summary.gain??summary.qi??'0'),wins=summary.wins||0,stones=String(summary.stonesNet??summary.stones??'0'),elapsed=summary.elapsed||0,battles=summary.battles||0;
 if(!signedDecimal(gain)||!signedDecimal(stones)||!integer(wins)||!integer(elapsed)||!integer(battles))return false;
 const j=ensureOptimization(c,now).journal;if(now<j.observedAt)return false;
 // Deltas at the same endpoint are additive (combat, then automation). The
 // caller's exclusive settle/save transaction provides exactly-once execution.
 j.observedAt=now;
 const day=dayAt(elapsed>0?Math.max(0,now-1):now);
 let row=j.daily.find(x=>x.day===day);if(!row){row={day,elapsed:0,qiNet:'0',stonesNet:'0',wins:0,battles:0};j.daily.push(row);j.daily.sort((a,b)=>a.day-b.day);if(j.daily.length>90)j.daily.splice(0,j.daily.length-90)}
 row.elapsed=Math.min(Number.MAX_SAFE_INTEGER,row.elapsed+elapsed);row.qiNet=String(BigInt(row.qiNet)+BigInt(gain));row.stonesNet=String(BigInt(row.stonesNet)+BigInt(stones));row.wins=Math.min(Number.MAX_SAFE_INTEGER,row.wins+wins);row.battles=Math.min(Number.MAX_SAFE_INTEGER,row.battles+battles);return true;
}
export function journalView(c,now=c.lastAt){
 const j=snapshotOptimization(c,now).journal,day=dayAt(now),week=Math.floor((day+3)/7);
 const month=t=>{const d=new Date(t+DAY_OFFSET);return d.getUTCFullYear()+'-'+d.getUTCMonth()};
 const totals=rows=>rows.reduce((out,x)=>({elapsed:out.elapsed+x.elapsed,qiNet:String(BigInt(out.qiNet)+BigInt(x.qiNet)),stonesNet:String(BigInt(out.stonesNet)+BigInt(x.stonesNet)),wins:out.wins+x.wins,battles:out.battles+x.battles}),{elapsed:0,qiNet:'0',stonesNet:'0',wins:0,battles:0});
 return {entries:structuredClone(j.entries),limit:JOURNAL_LIMIT,daily:structuredClone(j.daily),retainedDays:90,periods:{daily:totals(j.daily.filter(x=>x.day===day)),weekly:totals(j.daily.filter(x=>Math.floor((x.day+3)/7)===week)),monthly:totals(j.daily.filter(x=>month(x.day*DAY_MS-DAY_OFFSET)===month(now)))}};
}
// Commit a successful dry-run while preserving objects held by the event loop.
export function reconcileState(target,source){
 for(const key of Object.keys(target))if(!own(source,key))delete target[key];
 for(const [key,value] of Object.entries(source)){
  if(dict(value)&&dict(target[key]))reconcileState(target[key],value);
  else target[key]=value;
 }
 return target;
}
