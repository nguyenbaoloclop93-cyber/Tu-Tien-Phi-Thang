import {ensureOptimization,snapshotOptimization,newLedger,dayAt,decimal,integer,reconcileState,appendJournal} from './state.js';
import {AUTO_CATALOG} from './catalog.js';
import {readSave} from '../storage.js';
import {resourcePolicy} from '../pham-gioi/resources.js';
const min=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
function ledgerAt(c,a,now){
 const effective=Math.max(now,a.clock),day=dayAt(effective),l=day>a.ledger.day?newLedger(c,effective):a.ledger;
 return {...l,opening:String(max(BigInt(l.opening),BigInt(c.stones)+BigInt(l.spent)))};
}
export function syncAutomationLedger(c,now){
 const a=ensureOptimization(c,now).automation;a.ledger=ledgerAt(c,a,now);return a.ledger;
}
function breakthroughReserve(c,hooks){
 if(typeof hooks?.advanceInfo!=='function')return {stones:0n,items:{}};
 const info=hooks.advanceInfo(c,c.optimization?.automation.actions['AUTO-02']?.options.minGrade??1),items={};
 for(const row of info.materials||[])items[row.id]=(items[row.id]||0)+row.count;
 if(info.id&&info.grade>0&&!info.minor)items[info.id]=(items[info.id]||0)+1;
 return {stones:info.final||info.novice?0n:BigInt(info.cost||0),items};
}
function rareGatePill(c,id,quote,hooks,breakthrough){
 // AUTO-02's minimum pill grade is an existing explicit choice. It permits
 // one selected gate pill, never other materials or another AUTO action.
 const minGrade=c.optimization?.automation?.actions[id]?.options.minGrade;
 if(id!=='AUTO-02'||!breakthrough||typeof hooks?.advanceInfo!=='function')return null;
 const info=hooks.advanceInfo(c,minGrade);
 return info.ready&&!info.novice&&!info.minor&&!info.final
  &&[4,5].includes(info.grade)
  ?{id:info.id,grade:info.grade,allowed:[4,5].includes(minGrade)&&info.grade>=minGrade&&quote.items?.[info.id]===1}:null;
}
export function automationBudgetView(c,now=c.lastAt,hooks={}){
 c=structuredClone(c);
 const a=ensureOptimization(c,now).automation,l=syncAutomationLedger(c,now),b=a.budget;
 const reserve=breakthroughReserve(c,hooks),protectedStones=max(BigInt(resourcePolicy(c).reserveStones),max(BigInt(b.reserveStones),max(BigInt(l.opening)*BigInt(b.reservePercent)/100n,b.protectBreakthrough?reserve.stones:0n)));
 return {spent:l.spent,opening:l.opening,reserve:String(protectedStones),available:String(max(0n,min(BigInt(b.periodLimit)-BigInt(l.spent),BigInt(c.stones)-protectedStones))),day:l.day};
}
export function budgetCheck(c,id,quote,now,hooks={},breakthrough=false){
 const a=snapshotOptimization(c,now).automation,l=ledgerAt(c,a,now),b=a.budget,x=a.actions[id],category=AUTO_CATALOG[id].category;
 const price=typeof quote.stones==='number'&&integer(quote.stones)?String(quote.stones):quote.stones??'0';
 if(!decimal(price)||!quote.items||Object.entries(quote.items).some(([,n])=>!integer(n)))return 'Báo giá không hợp lệ';
 if(x.options.limit!==undefined&&(l.counts[id]||0)>=x.options.limit)return 'Đạt số lần trong ngày';
 const stones=BigInt(price),spent=BigInt(l.spent),period=BigInt(b.periodLimit),reserve=breakthroughReserve(c,hooks);
 const policy=resourcePolicy(c,{protectBreakthrough:!breakthrough});
 const allowedPill=rareGatePill(c,id,quote,hooks,breakthrough);
 if(allowedPill&&!allowedPill.allowed)return 'Giữ vật phẩm phẩm chất cao; hãy chọn phẩm đan đột phá phù hợp';
 let floor=max(BigInt(policy.reserveStones),max(BigInt(b.reserveStones),BigInt(l.opening)*BigInt(b.reservePercent)/100n));
 if(b.protectBreakthrough&&!breakthrough)floor=max(floor,reserve.stones);
 if(stones>0n&&BigInt(c.stones)-stones<floor)return 'Giữ linh thạch dự phòng';
 if(stones>0n&&stones>period-spent)return 'Đạt ngân sách chung trong ngày';
 if(stones>0n&&stones+BigInt(l.byCategory[category])>period*BigInt(a.weights[category])/100n)return 'Đạt phân bổ chiến lược';
 for(const [key,n] of Object.entries(quote.items)){
  if(n===0)continue;
  if(c.journey.locked[key]||c.journey.bagStars?.[key]||c.trades?.favorite[key])return 'Vật liệu được bảo vệ';
  const kept=Math.max(policy.items[key]||0,b.itemReserve[key]||0,b.protectBreakthrough&&!breakthrough?reserve.items[key]||0:0);
  if((c.inventory[key]||0)-n<kept)return 'Giữ nguyên liệu dự phòng';
  if((l.items[key]||0)+n>b.itemLimit)return 'Đạt giới hạn vật liệu trong ngày';
  const grades=c.trades?.qualities[key]||{},ordinary=(c.inventory[key]||0)-(grades[4]||0)-(grades[5]||0);
  if(n>ordinary+(allowedPill?.allowed&&allowedPill.id===key?1:0))return 'Giữ vật phẩm phẩm chất cao; hãy thao tác thủ công hoặc chọn phẩm đan đột phá';
 }
 return null;
}
export function executeBudgeted(c,id,quote,operation,now,hooks={},breakthrough=false){
 const reason=budgetCheck(c,id,quote,now,hooks,breakthrough);if(reason)return {ok:false,reason};
 const working=structuredClone(c),before=BigInt(c.stones);syncAutomationLedger(working,now);
 let value;try{value=operation(working)}catch(error){return {ok:false,reason:String(error.message||error).slice(0,180)}}
 const allowedPill=rareGatePill(c,id,quote,hooks,breakthrough);
 for(const [key,grades] of Object.entries(c.trades?.qualities||{}))for(const grade of [4,5]){
  const used=(grades[grade]||0)-(working.trades?.qualities[key]?.[grade]||0);
  if(used>0&&!(allowedPill?.allowed&&allowedPill.id===key&&allowedPill.grade===grade&&used===1))return {ok:false,reason:'Giữ vật phẩm phẩm chất cao; chưa cho phép dùng lô này'};
 }
 const spent=max(0n,before-BigInt(working.stones)),items={};
 for(const [key,number] of Object.entries(c.inventory)){
  const consumed=number-(working.inventory[key]||0);
  if(consumed>0){if(!integer(consumed)||consumed>(quote.items[key]||0))return {ok:false,reason:'Chi phí thực tế khác báo giá'};items[key]=consumed}
 }
 if(spent>BigInt(quote.stones||0))return {ok:false,reason:'Chi phí thực tế khác báo giá'};
 const actualReason=budgetCheck(c,id,{stones:String(spent),items},now,hooks,breakthrough);if(actualReason)return {ok:false,reason:actualReason};
 const a=working.optimization.automation,l=a.ledger,x=a.actions[id],category=AUTO_CATALOG[id].category;
 l.spent=String(BigInt(l.spent)+spent);l.byCategory[category]=String(BigInt(l.byCategory[category])+spent);
 for(const [key,n] of Object.entries(items))l.items[key]=(l.items[key]||0)+n;
 l.counts[id]=(l.counts[id]||0)+1;x.count=Math.min(Number.MAX_SAFE_INTEGER,x.count+1);x.lastAt=now;x.reason='Đã thực hiện';
 try{
  appendJournal(working,'automation',AUTO_CATALOG[id].name,'−'+spent+' linh thạch'+(Object.keys(items).length?' · '+Object.entries(items).map(([k,n])=>n+' '+k).join(', '):''),now);
  // Validate the complete candidate, including counters, actors, receipts and
  // wallet width. Validation runs only after a real command succeeds, never
  // on an idle scheduler tick. A rejected candidate leaves its reward pending.
  readSave(working);
 }catch(error){return {ok:false,reason:('Giữ nguyên dữ liệu: '+String(error.message||error)).slice(0,180)}}
 reconcileState(c,working);
 return {ok:true,value,spent:String(spent),items};
}
