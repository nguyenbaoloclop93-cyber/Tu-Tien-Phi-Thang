import {STAGES} from './data.js';
import {masterBonus} from './site-master/stat-runtime.js';
import {resourceCostReason} from './pham-gioi/resources.js';
import {trackMission} from './missions.js';
import {cultivationTarget} from './realm-level.js';
import {trimMarks} from './trades/state.js';
import {CULTIVATION_PILLS,CULTIVATION_PILL_BY_ID,PILL_QUALITY} from './cultivation-pill-catalog.js';
export {CULTIVATION_PILLS,PILL_QUALITY};

const own=(o,k)=>Object.hasOwn(o,k);
const integer=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const cleanKey=k=>!['__proto__','prototype','constructor'].includes(k);
const text=(s,n=100)=>typeof s==='string'&&s.length>0&&s.length<=n;
const realmOf=c=>STAGES[c.stage]?.realm??-1;
const levelKey=c=>realmOf(c)+':'+(c.realmLevel||0);
const keyOrder=key=>{const [r,l]=key.split(':').map(Number);return r*100+l};
const resistanceKey=p=>p.realm+':'+p.effectType;
const fail=(reason,message)=>({ok:false,reason,message});

export function newCultivationPills(){return {
 version:1,revision:0,fixedKey:'0:0',fixedUsed:0,rateBuff:null,critBuff:null,
 resistanceByRealmType:{},resistanceRemainder:0,qiRemainder:'0',lastSettledEvent:null,receipts:[],
 auto:{enabled:false,allowRare:false,reserves:{},lastSecond:null}
}}
function stateOf(c){return c.cultivationPills||newCultivationPills()}
function snapshotBonus(p,grade,resistanceHalf=0){
 const bonus=Math.floor(p.baseBps*PILL_QUALITY[grade].percent*(10000-resistanceHalf*100)/1000000);
 return Math.min(p.effectType==='time_rate'?6000:5000,bonus);
}
function resistance(c,p){return stateOf(c).resistanceByRealmType[resistanceKey(p)]||0}
function buffFor(c,family){
 const b=stateOf(c)[family==='time_rate'?'rateBuff':'critBuff'];
 return b&&b.realm===realmOf(c)&&b.durationRemainingMs>0?b:null;
}
export function cultivationPillEffect(c,id,grade=2){
 const p=own(CULTIVATION_PILL_BY_ID,id)?CULTIVATION_PILL_BY_ID[id]:null;
 if(!p||!integer(grade,0,5))return null;
 const resistanceHalf=resistance(c,p);
 return {resistanceHalf,bonusBps:snapshotBonus(p,grade,resistanceHalf),critMultBps:p.critMultBps,durationMs:p.durationMs,poisonDelta:PILL_QUALITY[grade].poison};
}
export function cultivationPillGradeCount(c,id,grade){
 if(!integer(grade,0,5))return 0;
 // New pills never infer a quality from an ungraded stack. Crafted grades are explicit.
 return Math.min(c.inventory[id]||0,c.trades?.qualities?.[id]?.[grade]||0);
}
export function previewCultivationPill(c,id,grade=2,options={}){
 const p=own(CULTIVATION_PILL_BY_ID,id)?CULTIVATION_PILL_BY_ID[id]:null;
 if(!p)return fail('UNKNOWN_PILL','Không tìm thấy linh đan.');
 if(!integer(grade,0,5))return fail('INVALID_GRADE','Phẩm chất không hợp lệ.');
 if(!validCultivationPills(c))return fail('INVALID_STATE','Dữ liệu linh đan cần được khôi phục.');
 const s=stateOf(c),mode=options.mode||'manual';
 if(!['manual','quick','auto','offline'].includes(mode))return fail('INVALID_MODE','Cách dùng linh đan không hợp lệ.');
 if(options.expectedRevision!==undefined&&options.expectedRevision!==s.revision)return fail('STALE_REVISION','Dữ liệu vừa thay đổi; hãy thử lại.');
 if(realmOf(c)!==p.realm)return fail('WRONG_REALM','Chỉ dùng linh đan cùng đại cảnh giới.');
 if(c.battle)return fail('IN_BATTLE','Dùng linh đan khi đã rời trận.');
 if(c.journey.locked[id]||c.journey.bagStars?.[id]||c.trades.favorite[id])return fail('PROTECTED_ITEM','Linh đan đang được bảo vệ.');
 const reserve=options.reserve??s.auto.reserves[id+':'+grade]??0;
 if(!integer(reserve,0,999999999))return fail('INVALID_RESERVE','Số lượng giữ lại không hợp lệ.');
 if(cultivationPillGradeCount(c,id,grade)<=reserve)return fail('RESERVE','Không đủ linh đan ngoài số lượng giữ lại.');
 const resourceBlock=resourceCostReason(c,'0',{[id]:1});
 if(resourceBlock)return fail('RESOURCE_RESERVE',resourceBlock);
 const automatic=mode==='auto'||mode==='offline';
 if(automatic&&!s.auto.enabled)return fail('AUTO_DISABLED','Tự dùng linh đan đang tắt.');
 if(automatic&&grade>=4&&!s.auto.allowRare)return fail('RARE_NOT_ALLOWED','Chưa cho phép dùng linh đan Cực phẩm hoặc Hoàn mỹ.');
 if(automatic&&c.trades.poison>=30)return fail('AUTO_POISON_LIMIT','Tự dùng tạm dừng khi đan độc đạt 30.');
 const poisonDelta=PILL_QUALITY[grade].poison;
 if(c.trades.poison+poisonDelta>100)return fail('POISON_CAP','Đan độc sẽ vượt giới hạn 100.');
 const {resistanceHalf,bonusBps}=cultivationPillEffect(c,id,grade);
 let gain=0n,wasted=0n,rawGain=0n;
 if(p.effectType==='fixed_exp'){
  const key=levelKey(c),used=key===s.fixedKey?s.fixedUsed:0;
  if(keyOrder(key)<keyOrder(s.fixedKey))return fail('PROGRESSION_MISMATCH','Cần khôi phục mốc tiến cảnh giới trước khi dùng.');
  if(used>=5)return fail('FIXED_LIMIT','Đã dùng đủ 5 linh đan tu vi ở cấp này.');
  const target=cultivationTarget(c),qi=BigInt(c.qi);
  rawGain=target*BigInt(p.baseBps)*BigInt(PILL_QUALITY[grade].percent)*BigInt(10000-resistanceHalf*100)/10000000000n;
  rawGain=rawGain*BigInt(10000+Math.floor(Math.min(.3,Math.max(0,masterBonus(c,'pill_power')))*10000))/10000n;
  const room=target>qi?target-qi:0n;
  gain=rawGain<room?rawGain:room;wasted=rawGain-gain;
  if(gain<=0n)return fail('NO_EFFECT','Tu vi đã đầy hoặc lượng nhận bằng không.');
  if(automatic&&wasted>0n)return fail('WOULD_WASTE','Chờ đủ khoảng trống tu vi để tránh lãng phí.');
 }else{
  const current=buffFor(c,p.effectType);
  if(current&&(!options.replace||automatic))return fail('BUFF_ACTIVE','Hiệu lực cùng dòng chưa hết.');
 }
 return {ok:true,reason:'READY',id,grade,effectType:p.effectType,realm:p.realm,resistanceHalf,bonusBps,
  critMultBps:p.critMultBps,durationMs:p.durationMs,poisonDelta,gain:String(gain),rawGain:String(rawGain),wasted:String(wasted),revision:s.revision};
}

export function syncCultivationPills(c){
 if(!c.cultivationPills)return;
 const s=c.cultivationPills,key=levelKey(c),realm=realmOf(c);
 if(keyOrder(key)>keyOrder(s.fixedKey)){s.fixedKey=key;s.fixedUsed=0}
 for(const field of ['rateBuff','critBuff'])if(s[field]&&s[field].realm!==realm)s[field]=null;
}
export function useCultivationPill(c,id,grade=2,options={}){
 const tx=options.transactionId;
 if(!text(tx))return fail('TRANSACTION_REQUIRED','Thiếu mã thao tác; hãy thử lại.');
 if(!validCultivationPills(c))return fail('INVALID_STATE','Dữ liệu linh đan cần được khôi phục.');
 const signature=JSON.stringify([id,grade,options.mode||'manual',!!options.replace,options.reserve??null]);
 const prior=stateOf(c).receipts.find(r=>r.id===tx);
 if(prior)return prior.signature===signature?{...structuredClone(prior.result),reason:'ALREADY_APPLIED',replayed:true}:fail('TRANSACTION_COLLISION','Mã thao tác đã dùng cho linh đan hoặc thiết lập khác.');
 if(!integer(options.expectedRevision)||options.expectedRevision!==stateOf(c).revision)return fail('STALE_REVISION','Dữ liệu vừa thay đổi; hãy thử lại.');
 const now=options.now??c.lastAt;if(!integer(now,0,8640000000000000))return fail('INVALID_TIME','Mốc thời gian dùng linh đan không hợp lệ.');
 const v=previewCultivationPill(c,id,grade,options);if(!v.ok)return v;
 const s=c.cultivationPills||newCultivationPills(),p=CULTIVATION_PILL_BY_ID[id];
 if(s.revision>=Number.MAX_SAFE_INTEGER)return fail('REVISION_LIMIT','Sổ linh đan đã đạt giới hạn.');
 // All rejection paths precede mutations. The caller persists this together with the save.
 c.cultivationPills=s;syncCultivationPills(c);
 c.inventory[id]--;c.trades.qualities[id][grade]--;
 if(!c.trades.qualities[id][grade])delete c.trades.qualities[id][grade];
 if(!Object.keys(c.trades.qualities[id]).length)delete c.trades.qualities[id];
 trimMarks(c,id);
 c.trades.poison+=v.poisonDelta;
 if(p.effectType==='fixed_exp'){s.fixedKey=levelKey(c);s.fixedUsed++;c.qi=String(BigInt(c.qi)+BigInt(v.gain))}
 else s[p.effectType==='time_rate'?'rateBuff':'critBuff']={
  id,grade,realm:p.realm,bonusBps:v.bonusBps,resistanceAtUse:v.resistanceHalf,
  critMultBps:p.critMultBps,durationRemainingMs:p.durationMs
 };
 const key=resistanceKey(p);s.resistanceByRealmType[key]=Math.min(20,(s.resistanceByRealmType[key]||0)+(grade===5?1:2));
 s.revision++;s.lastSettledEvent=tx;
 const result={...v,reason:'APPLIED',transactionId:tx,revision:s.revision};
 s.receipts.push({id:tx,signature,revision:s.revision,result:structuredClone(result)});if(s.receipts.length>48)s.receipts.shift();
 if(c.missions)trackMission(c,'pill',1,now);
 return result;
}

export function cultivationPillFrame(c,roll=1,existingCritBps=500,existingCritMultBps=15000){
 const rate=buffFor(c,'time_rate'),crit=buffFor(c,'crit_rate');
 const chance=crit?Math.min(5000,existingCritBps+crit.bonusBps):existingCritBps;
 const multiplier=crit?Math.min(25000,Math.max(existingCritMultBps,crit.critMultBps)):existingCritMultBps;
 return {rateBps:rate?.bonusBps||0,critChanceBps:chance,critMultBps:multiplier,
  yieldMultBps:roll*10000<chance?multiplier:10000,
  nextBoundaryMs:Math.min(rate?.durationRemainingMs??Infinity,crit?.durationRemainingMs??Infinity)};
}

// Rational arithmetic keeps sub-unit income through online/offline slicing and reload.
// baseRateMilli is the existing round(stats.rate * efficiency * 1000).
export function cultivationPillIncome(c,baseRateMilli,ms,roll,existingCritBps=500,existingCritMultBps=15000){
 const f=cultivationPillFrame(c,roll,existingCritBps,existingCritMultBps),denom=100000000n;
 const scale=BigInt(baseRateMilli)*BigInt(10000+f.rateBps)*BigInt(f.yieldMultBps);
 const carryUnit=1000000n; // Canonical save-v8 carry is 1/100000 of one qi unit.
 const remainder=BigInt(c.carry||0)*carryUnit+BigInt(stateOf(c).qiRemainder||'0');
 const raw=BigInt(ms)*scale+remainder,unit=1000n*denom;
 const got=raw/unit,left=raw%unit;
 c.carry=Number(left/carryUnit);
 if(c.cultivationPills||left%carryUnit)c.cultivationPills??=newCultivationPills();
 if(c.cultivationPills)c.cultivationPills.qiRemainder=String(left%carryUnit);
 return got;
}
export function cultivationPillTimeToTarget(c,baseRateMilli,remainingQi,roll,existingCritBps=500,existingCritMultBps=15000){
 if(remainingQi<=0n)return 0;
 const f=cultivationPillFrame(c,roll,existingCritBps,existingCritMultBps),denom=100000000n;
 const scale=BigInt(baseRateMilli)*BigInt(10000+f.rateBps)*BigInt(f.yieldMultBps);
 const left=remainingQi*1000n*denom-BigInt(c.carry||0)*1000000n-BigInt(stateOf(c).qiRemainder||'0');
 if(scale<=0n)return Infinity;
 const ms=(left+scale-1n)/scale;
 return ms>BigInt(Number.MAX_SAFE_INTEGER)?Infinity:Math.max(1,Number(ms));
}
export function tickCultivationPills(c,effectiveMs){
 if(!c.cultivationPills||!integer(effectiveMs,1)||!c.training)return;
 syncCultivationPills(c);const s=c.cultivationPills;
 for(const k of ['rateBuff','critBuff'])if(s[k]){s[k].durationRemainingMs=Math.max(0,s[k].durationRemainingMs-effectiveMs);if(!s[k].durationRemainingMs)s[k]=null}
 const total=s.resistanceRemainder+effectiveMs,hours=Math.floor(total/3600000);
 s.resistanceRemainder=total%3600000;
 if(hours)for(const key of Object.keys(s.resistanceByRealmType)){
  s.resistanceByRealmType[key]=Math.max(0,s.resistanceByRealmType[key]-hours*2);
  if(!s.resistanceByRealmType[key])delete s.resistanceByRealmType[key];
 }
}
export function configureCultivationPillAuto(c,{enabled,allowRare=false,reserves={},expectedRevision}){
 if(typeof enabled!=='boolean'||typeof allowRare!=='boolean'||!object(reserves)||Object.keys(reserves).length>180)return fail('INVALID_SETTINGS','Thiết lập tự dùng linh đan không hợp lệ.');
 for(const [k,v] of Object.entries(reserves)){
  const cut=k.lastIndexOf(':'),id=k.slice(0,cut),grade=k.slice(cut+1);
  if(!cleanKey(k)||!own(CULTIVATION_PILL_BY_ID,id)||!/^[0-5]$/.test(grade)||!integer(v,0,999999999))return fail('INVALID_RESERVE','Số lượng giữ lại không hợp lệ.');
 }
 if(!validCultivationPills(c))return fail('INVALID_STATE','Dữ liệu linh đan cần được khôi phục.');
 if(expectedRevision!==undefined&&(!integer(expectedRevision)||expectedRevision!==stateOf(c).revision))return fail('STALE_REVISION','Dữ liệu vừa thay đổi; hãy thử lại.');
 const s=c.cultivationPills??=newCultivationPills();if(s.revision>=Number.MAX_SAFE_INTEGER)return fail('REVISION_LIMIT','Sổ linh đan đã đạt giới hạn.');s.auto={...s.auto,enabled,allowRare,reserves:{...reserves}};s.revision++;
 return {ok:true,reason:'CONFIGURED'};
}
export function autoCultivationPill(c,transactionPrefix,now=c.lastAt){
 if(!stateOf(c).auto.enabled||!c.training||c.battle)return null;
 const candidates=[];
 for(const p of CULTIVATION_PILLS.filter(p=>p.realm===realmOf(c)))for(let grade=0;grade<=5;grade++){
  if(!cultivationPillGradeCount(c,p.id,grade))continue;
  const v=previewCultivationPill(c,p.id,grade,{mode:'auto'});
  if(v.ok)candidates.push({...v,priority:p.effectType==='fixed_exp'?1:0});
 }
 candidates.sort((a,b)=>a.priority-b.priority||a.poisonDelta-b.poisonDelta||b.bonusBps-a.bonusBps||a.id.localeCompare(b.id)||a.grade-b.grade);
 const v=candidates[0];return v?useCultivationPill(c,v.id,v.grade,{mode:'auto',transactionId:transactionPrefix+'/'+stateOf(c).revision,expectedRevision:stateOf(c).revision,now}):null;
}

function validBuff(b,type){
 if(b===null)return true;
 if(!object(b)||!own(CULTIVATION_PILL_BY_ID,b.id)||!integer(b.grade,0,5)||!integer(b.resistanceAtUse,0,20))return false;
 const p=CULTIVATION_PILL_BY_ID[b.id];
 return p.effectType===type&&b.realm===p.realm&&b.bonusBps===snapshotBonus(p,b.grade,b.resistanceAtUse)&&b.critMultBps===p.critMultBps&&integer(b.durationRemainingMs,1,p.durationMs);
}
export function validCultivationPills(c){
 const s=c.cultivationPills;if(s===undefined)return true;
 if(!object(s)||s.version!==1||!integer(s.revision)||!/^([0-9]|10):([0-9]|[1-5][0-9]|60)$/.test(s.fixedKey)||!integer(s.fixedUsed,0,5))return false;
 if(!validBuff(s.rateBuff,'time_rate')||!validBuff(s.critBuff,'crit_rate'))return false;
 if(!object(s.resistanceByRealmType)||Object.keys(s.resistanceByRealmType).length>30||!Object.entries(s.resistanceByRealmType).every(([k,v])=>/^(?:[1-9]|10):(?:fixed_exp|time_rate|crit_rate)$/.test(k)&&integer(v,0,20)))return false;
 if(!integer(s.resistanceRemainder,0,3599999)||typeof s.qiRemainder!=='string'||!/^(0|[1-9]\d{0,5})$/.test(s.qiRemainder))return false;
 if(!(s.lastSettledEvent===null||text(s.lastSettledEvent))||!Array.isArray(s.receipts)||s.receipts.length>48||new Set(s.receipts.map(r=>r?.id)).size!==s.receipts.length||!s.receipts.every(r=>object(r)&&text(r.id)&&text(r.signature,500)&&integer(r.revision,1,s.revision)&&object(r.result)&&r.result.ok===true))return false;
 const a=s.auto;if(!object(a)||typeof a.enabled!=='boolean'||typeof a.allowRare!=='boolean'||!object(a.reserves)||Object.keys(a.reserves).length>180||!(a.lastSecond===undefined||a.lastSecond===null||integer(a.lastSecond)))return false;
 return Object.entries(a.reserves).every(([k,v])=>{const cut=k.lastIndexOf(':'),id=k.slice(0,cut),grade=k.slice(cut+1);return cleanKey(k)&&own(CULTIVATION_PILL_BY_ID,id)&&/^[0-5]$/.test(grade)&&integer(v,0,999999999)});
}
