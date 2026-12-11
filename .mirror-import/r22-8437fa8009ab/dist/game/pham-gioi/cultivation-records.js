// Observational R3 data only: no change to Qi, RNG, breakthrough or time.
const dict=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const decimal=v=>typeof v==='string'&&/^(0|[1-9]\d{0,499})$/.test(v);
const time=n=>int(n,0,8640000000000000);
function validEffectKey(key){
 if(key===undefined)return true;
 if(typeof key!=='string')return false;
 // Keep the original pill signatures readable. The engine already produces
 // Master signatures in percent units, bounded to 5..50 chance and 50..150
 // bonus. Validate that same contract for live observations and saved records.
 if(/^pill:\d{1,5}:\d{1,5}$/.test(key))return true;
 const master=/^master:([1-9]\d?):([1-9]\d{1,2})$/.exec(key);
 return !!master&&int(Number(master[1]),5,50)&&int(Number(master[2]),50,150);
}
export function newCultivationRecords(){return {observedMs:0,criticalMs:0,gainedQi:'0',successes:0,failures:0,history:[]};}
const validDetail=x=>dict(x)&&time(x.startedAt)&&int(x.observedMs)&&int(x.rolls)&&int(x.criticalRolls,0,x.rolls)&&
 ['baseNumerator','bonusNumerator','clippedNumerator'].every(k=>decimal(x[k]))&&
 (x.lastRoll===null||dict(x.lastRoll)&&int(x.lastRoll.second,0,8640000000000)&&int(x.lastRoll.realm,1,10)&&typeof x.lastRoll.critical==='boolean'&&validEffectKey(x.lastRoll.effectKey));
function records(c){if(!c.phamGioi)return null;c.phamGioi.cultivation??=newCultivationRecords();return c.phamGioi.cultivation;}
export function validCultivationRecords(x){
 if(x===undefined)return true;
 return dict(x)&&int(x.observedMs)&&int(x.criticalMs,0,x.observedMs)&&decimal(x.gainedQi)&&int(x.successes)&&int(x.failures)&&(x.detail===undefined||validDetail(x.detail))&&Array.isArray(x.history)&&x.history.length<=60&&x.history.every(h=>
  dict(h)&&time(h.at)&&int(h.stage,0,40)&&int(h.level,0,60)&&typeof h.success==='boolean'&&['quick','steady','perfect'].includes(h.mode)&&decimal(h.qiSpent)&&decimal(h.stonesSpent)&&
  dict(h.itemsSpent)&&Object.entries(h.itemsSpent).every(([k,n])=>typeof k==='string'&&k.length<=80&&!['__proto__','constructor','prototype'].includes(k)&&int(n,0,999999999)));
}
export function recordCultivationSlice(c,{ms,criticalMs,gainedQi,now,detail}){
 if(!c.phamGioi)return false;
 if(!int(ms)||!int(criticalMs,0,ms)||!decimal(String(gainedQi))||!time(now))throw Error('Số liệu tu luyện không hợp lệ.');
 if(detail!==undefined){
  const r=detail?.rolls;
  if(!dict(detail)||!decimal(detail.baseNumerator)||!decimal(detail.bonusNumerator)||!int(detail.carryBefore,0,99999)||!int(detail.carryAfter,0,99999)||
   !dict(r)||!int(r.firstSecond,0,8640000000000)||!int(r.lastSecond,r.firstSecond,8640000000000)||r.count!==r.lastSecond-r.firstSecond+1||!int(r.critical,0,r.count)||
   !int(r.realm,1,10)||!validEffectKey(r.effectKey)||typeof r.firstCritical!=='boolean'||typeof r.lastCritical!=='boolean'||r.firstSecond!==Math.floor((now-ms)/1000)||r.lastSecond!==Math.floor((now-1)/1000)||
   r.count===1&&(r.firstCritical!==r.lastCritical||r.critical!==Number(r.firstCritical))||r.count>1&&r.critical<Number(r.firstCritical)+Number(r.lastCritical))throw Error('Chi tiết bạo kích tu luyện không hợp lệ.');
 }
 const s=records(c);if(!validCultivationRecords(s))throw Error('Lịch sử tu luyện không hợp lệ.');
 if(detail&&s.detail?.lastRoll?.second===detail.rolls.firstSecond&&s.detail.lastRoll.realm===detail.rolls.realm&&s.detail.lastRoll.effectKey===detail.rolls.effectKey&&s.detail.lastRoll.critical!==detail.rolls.firstCritical)throw Error('Kết quả bạo kích cùng giây không nhất quán.');
 // Saturate paired durations together, preserving criticalMs <= observedMs.
 const accepted=Math.min(ms,Number.MAX_SAFE_INTEGER-s.observedMs);
 const acceptedCritical=ms?Math.min(accepted,Math.floor(criticalMs*(accepted/ms))):0;
 s.observedMs+=accepted;s.criticalMs+=acceptedCritical;
 const sum=BigInt(s.gainedQi)+BigInt(gainedQi),cap=10n**500n-1n;s.gainedQi=String(sum>cap?cap:sum);
 if(detail!==undefined){
  const d=s.detail??={startedAt:now-ms,observedMs:0,rolls:0,criticalRolls:0,baseNumerator:'0',bonusNumerator:'0',clippedNumerator:'0',lastRoll:null},r=detail.rolls;
  const repeated=d.lastRoll?.second===r.firstSecond&&d.lastRoll?.realm===r.realm&&d.lastRoll?.effectKey===r.effectKey;
  d.rolls=Math.min(Number.MAX_SAFE_INTEGER,d.rolls+r.count-Number(repeated));
  d.criticalRolls=Math.min(d.rolls,d.criticalRolls+r.critical-Number(repeated&&r.firstCritical));
  d.lastRoll={second:r.lastSecond,realm:r.realm,critical:r.lastCritical,...(r.effectKey?{effectKey:r.effectKey}:{})};d.observedMs=Math.min(Number.MAX_SAFE_INTEGER,d.observedMs+ms);
  const raw=BigInt(detail.baseNumerator)+BigInt(detail.bonusNumerator)+BigInt(detail.carryBefore)-BigInt(gainedQi)*100000n-BigInt(detail.carryAfter);
  for(const [key,value] of [['baseNumerator',BigInt(detail.baseNumerator)],['bonusNumerator',BigInt(detail.bonusNumerator)],['clippedNumerator',raw>0n?raw:0n]]){const total=BigInt(d[key])+value;d[key]=String(total>cap?cap:total);}
 }
 return true;
}

export function cultivationCriticalStatistics(c){
 const s=c.phamGioi?.cultivation,d=s?.detail;
 return {available:!!d,startedAt:d?.startedAt??null,observedMs:d?.observedMs??0,rolls:d?.rolls??0,criticalRolls:d?.criticalRolls??0,
  criticalRate:d?.rolls?d.criticalRolls/d.rolls:null,baseQi:d?String(BigInt(d.baseNumerator)/100000n):'0',bonusQi:d?String(BigInt(d.bonusNumerator)/100000n):'0',clippedQi:d?String(BigInt(d.clippedNumerator)/100000n):'0',
  numerators:d?{base:d.baseNumerator,bonus:d.bonusNumerator,clipped:d.clippedNumerator}:null,
  explanation:'Giữ cùng một số ngẫu nhiên cho mỗi giây tu luyện. Mỗi cảnh giới và trạng thái hiệu lực đan trong giây được quan sát riêng; đổi hiệu lực không gieo lại số. Tu vi cộng thêm được đo trước giới hạn, phần bị giới hạn ghi riêng. Không dựng lại thời gian trước khi bật theo dõi.'};
}
export function snapshotBreakthrough(c){return {stage:c.stage,level:c.realmLevel,mode:c.dao.foundationMode||'quick',qi:c.qi,stones:c.stones,inventory:{...c.inventory}};}
export function recordBreakthroughResult(c,before,{success,now}){
 if(!c.phamGioi)return false;
 if(!before||typeof success!=='boolean'||!time(now))throw Error('Sự kiện đột phá không hợp lệ.');
 const s=records(c);if(!validCultivationRecords(s))throw Error('Lịch sử tu luyện không hợp lệ.');
 const qiDelta=BigInt(before.qi)-BigInt(c.qi),stoneDelta=BigInt(before.stones)-BigInt(c.stones);
 const row={at:now,stage:before.stage,level:before.level,success,mode:before.mode,
  qiSpent:String(qiDelta>0n?qiDelta:0n),stonesSpent:String(stoneDelta>0n?stoneDelta:0n),
  itemsSpent:Object.fromEntries(Object.entries(before.inventory).map(([id,n])=>[id,Math.max(0,n-(c.inventory[id]||0))]).filter(([,n])=>n>0))};
 if(success)s.successes=Math.min(Number.MAX_SAFE_INTEGER,s.successes+1);else s.failures=Math.min(Number.MAX_SAFE_INTEGER,s.failures+1);
 s.history.unshift(row);if(s.history.length>60)s.history.length=60;return row;
}
