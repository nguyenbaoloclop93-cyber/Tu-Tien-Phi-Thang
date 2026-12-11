// Additive cultivation metadata. Neither preparation nor stabilization owns a
// payment, RNG roll, time advance or realm grant; the existing engine does.
import {nextLevel,stageForLevel} from './realm-level.js';
import {STAGES} from './data.js';

export const BREAKTHROUGH_RECEIPT_VERSION=1;
export const BREAKTHROUGH_RECEIPT_LIMIT=64;
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const text=(x,min=0,max=8192)=>typeof x==='string'&&x.length>=min&&x.length<=max;
const decimal=x=>typeof x==='string'&&/^(0|[1-9]\d{0,499})$/.test(x);
const time=x=>int(x,0,8640000000000000);
const txNumber=id=>typeof id==='string'&&/^break\/[1-9]\d{0,15}$/.test(id)?Number(id.slice(6)):NaN;
const position=x=>obj(x)&&int(x.stage,0,40)&&(x.stage===0?x.level===0:int(x.level,1,60)&&stageForLevel(STAGES[x.stage].realm,x.level)===x.stage);
const same=(a,b)=>a.stage===b.stage&&a.level===b.level;
const currentPosition=c=>({stage:c.stage,level:c.realmLevel});
const items=x=>obj(x)&&Object.keys(x).length<=300&&Object.entries(x).every(([id,n])=>text(id,1,80)&&!['__proto__','constructor','prototype'].includes(id)&&int(n,1,999999999));
function inputsValid(inputs,spent){
 if(!Array.isArray(inputs)||inputs.length>300)return false;
 const totals={};
 for(const x of inputs){
  if(!obj(x)||!text(x.id,1,80)||!Object.hasOwn(spent,x.id)||!int(x.count,1,spent[x.id])||!['counted','loose','graded'].includes(x.pool)||
    (x.pool==='graded'?(!int(x.grade,1,5)||x.mark!==null&&!int(x.mark,0,9)):x.grade!==null||x.mark!==null))return false;
  totals[x.id]=(totals[x.id]||0)+x.count;
 }
 return Object.entries(spent).every(([id,n])=>totals[id]===n);
}
const blank=()=>({version:1,revision:0,serial:0,stabilizedSerial:0,prepared:null,receipts:[]});
function receiptValid(r,state){
 // AUTO-02 already accepts minimum selector 6, which excludes every pill
 // grade. It can still run a gate requiring no pill. Actual input grades and
 // manual prepared choices remain 1..5; this does not create a sixth grade.
 if(!obj(r)||!text(r.ownerId,1,100)||!int(r.serial,1,state.serial)||!int(r.revision,1,state.revision)||!int(txNumber(r.id),1,r.revision)||!time(r.at)||!int(r.minGrade,1,r.preparedRevision===null?6:5)||!text(r.signature,1)||!position(r.from)||!position(r.to)||typeof r.success!=='boolean'||!obj(r.spent)||!decimal(r.spent.qi)||!decimal(r.spent.stones)||!items(r.spent.items)||!inputsValid(r.spent.inputs,r.spent.items))return false;
 if(r.preparedRevision!==null&&!int(r.preparedRevision,1,r.revision-1)||txNumber(r.id)!==(r.preparedRevision??r.revision))return false;
 const next=nextLevel({stage:r.from.stage,realmLevel:r.from.level});
 return r.success?!!next&&r.to.stage===next.stage&&r.to.level===next.realmLevel:same(r.from,r.to);
}
export function validBreakthroughReceipts(s){
 if(s===undefined)return true;
 if(!obj(s)||s.version!==1||!int(s.revision)||!int(s.serial,0,s.revision)||!int(s.stabilizedSerial,0,s.serial)||!Array.isArray(s.receipts)||s.receipts.length>BREAKTHROUGH_RECEIPT_LIMIT||s.receipts.length!==Math.min(s.serial,BREAKTHROUGH_RECEIPT_LIMIT))return false;
 if(!s.receipts.every((r,i)=>receiptValid(r,s)&&r.serial===s.serial-i&&(!i||r.revision<txNumber(s.receipts[i-1].id)))||new Set(s.receipts.map(r=>r.id)).size!==s.receipts.length)return false;
 const p=s.prepared;
 return p===null||obj(p)&&text(p.ownerId,1,100)&&p.revision===s.revision&&p.revision>(s.receipts[0]?.revision||0)&&txNumber(p.id)===p.revision&&time(p.at)&&int(p.minGrade,1,5)&&text(p.signature,1)&&position(p.from);
}
export function breakthroughReceiptState(c){
 const s=c.dao?.breakthroughs;
 if(!validBreakthroughReceipts(s))throw Error('Biên nhận đột phá cần phiên bản tương thích hoặc bản lưu hợp lệ.');
 return s||blank();
}
function nextRevision(s){if(!int(s.revision,0,Number.MAX_SAFE_INTEGER-1)||!int(s.serial,0,Number.MAX_SAFE_INTEGER-1))throw Error('Biên nhận đột phá đã đạt giới hạn.');return s.revision+1;}
function breakthroughInputs(c,a){
 if(a.novice)return a.materials.map(x=>({id:x.id,count:x.count,pool:'counted',grade:null,mark:null}));
 if(!a.grade)return [];
 if(a.grade===1&&a.loose>0)return [{id:a.id,count:1,pool:'loose',grade:null,mark:null}];
 const marks=c.trades.marks?.[a.id]?.[a.grade]||{},marked=Object.values(marks).reduce((n,x)=>n+x,0),graded=c.trades.qualities[a.id]?.[a.grade]||0;
 const mark=marked<graded?null:Object.keys(marks).map(Number).filter(k=>marks[k]>0).sort((x,y)=>x-y)[0]??null;
 return [{id:a.id,count:1,pool:'graded',grade:a.grade,mark}];
}
export function breakthroughQuoteSignature(c,a,minGrade=1){
 // Current balances may grow while a sheet is open. Bind the actual cost,
 // next gate, prerequisites and selected input grade, not volatile balances.
 return JSON.stringify([c.id,c.stage,c.realmLevel,minGrade,c.dao.foundationMode||'quick',a.next,a.novice,a.minor,String(a.need),a.novice?0:a.cost,a.chance,a.loss,a.prepared,a.trialReady,breakthroughInputs(c,a)]);
}
export function prepareBreakthroughReceipt(c,a,{expectedRevision,minGrade=1},now){
 const s=breakthroughReceiptState(c);
 if(expectedRevision!==s.revision||!int(minGrade,1,5)||!time(now))throw Error('Lần chuẩn bị đã thay đổi. Hãy xem lại đột phá.');
 const signature=breakthroughQuoteSignature(c,a,minGrade);
 if(s.prepared?.signature===signature&&s.prepared.ownerId===c.id)return structuredClone(s.prepared);
 const revision=nextRevision(s),prepared={...s.prepared,id:'break/'+revision,ownerId:c.id,revision,at:now,minGrade,from:{...s.prepared?.from,...currentPosition(c)},signature};
 c.dao.breakthroughs={...s,revision,prepared};return structuredClone(prepared);
}
export function replayBreakthroughReceipt(c,{transactionId,expectedRevision}){
 const s=breakthroughReceiptState(c),r=s.receipts.find(x=>x.id===transactionId);
 if(!r)return null;
 if(r.ownerId!==c.id||r.preparedRevision!==expectedRevision)throw Error('Biên nhận không thuộc lần chuẩn bị của nhân vật này.');
 return {...structuredClone(r),replayed:true};
}
export function beginBreakthroughReceipt(c,a,{now,minGrade=1,request=null}){
 const s=breakthroughReceiptState(c),revision=nextRevision(s),signature=breakthroughQuoteSignature(c,a,minGrade);
 if(!time(now)||!int(minGrade,1,request?5:6))throw Error('Thời điểm hoặc phẩm đan không hợp lệ.');
 let id='break/'+revision,preparedRevision=null;
 if(request){
  const p=s.prepared;
  if(!p||request.expectedRevision!==s.revision||request.transactionId!==p.id||p.ownerId!==c.id||p.signature!==signature||p.minGrade!==minGrade||!same(p.from,currentPosition(c)))throw Error('Điều kiện hoặc lần chuẩn bị đã thay đổi. Hãy chuẩn bị lại.');
  id=p.id;preparedRevision=p.revision;
 }
 return {state:s,revision,id,preparedRevision,now,minGrade,signature,inputs:breakthroughInputs(c,a),from:currentPosition(c),qi:c.qi,stones:c.stones,inventory:{...c.inventory}};
}
export function finishBreakthroughReceipt(c,attempt,success){
 const s=attempt.state,positive=(a,b)=>{const delta=BigInt(a)-BigInt(b);return String(delta>0n?delta:0n);};
 const receipt={id:attempt.id,ownerId:c.id,serial:s.serial+1,revision:attempt.revision,preparedRevision:attempt.preparedRevision,at:attempt.now,minGrade:attempt.minGrade,signature:attempt.signature,
  from:attempt.from,to:currentPosition(c),success,spent:{qi:positive(attempt.qi,c.qi),stones:positive(attempt.stones,c.stones),items:Object.fromEntries(Object.entries(attempt.inventory).map(([id,n])=>[id,n-(c.inventory[id]||0)]).filter(([,n])=>n>0)),inputs:attempt.inputs}};
 if(s.prepared)receipt.preparation=structuredClone(s.prepared);
 c.dao.breakthroughs={...s,revision:attempt.revision,serial:receipt.serial,prepared:null,receipts:[receipt,...s.receipts].slice(0,BREAKTHROUGH_RECEIPT_LIMIT)};
 return structuredClone(receipt);
}
export function stabilizeBreakthroughReceipt(c,{transactionId,expectedRevision}){
 const s=breakthroughReceiptState(c),r=s.receipts.find(x=>x.id===transactionId);
 if(!r||r.ownerId!==c.id)throw Error('Không tìm thấy biên nhận của nhân vật này.');
 if(r.serial<=s.stabilizedSerial)return {receipt:structuredClone(r),replayed:true};
 if(s.prepared||expectedRevision!==s.revision||r.serial!==s.serial||!same(r.to,currentPosition(c)))throw Error('Nhân vật đã tiến triển hoặc đã chuẩn bị lần mới. Hãy xem kết quả hiện tại.');
 c.dao.breakthroughs={...s,revision:nextRevision(s),stabilizedSerial:r.serial};
 return {receipt:structuredClone(r),replayed:false};
}
// Pure projection: a must be advanceInfo(c, prepared?.minGrade ?? 1).
// The UI computes that exact quote; passing a different grade is a stale quote.
export function breakthroughPhase(c,a){
 const s=breakthroughReceiptState(c),p=s.prepared,r=s.receipts[0];
 if(p){const stale=p.ownerId!==c.id||p.signature!==breakthroughQuoteSignature(c,a,p.minGrade)||!same(p.from,currentPosition(c));return {phase:stale?'prepare':'attempt',revision:s.revision,prepared:structuredClone(p),stale};}
 if(r&&r.ownerId===c.id&&r.serial>s.stabilizedSerial&&same(r.to,currentPosition(c)))return {phase:'stabilize',revision:s.revision,receipt:structuredClone(r)};
 return {phase:'prepare',revision:s.revision};
}
