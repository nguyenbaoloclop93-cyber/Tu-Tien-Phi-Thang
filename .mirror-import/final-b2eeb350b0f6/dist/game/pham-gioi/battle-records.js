// Observations of completed real fights only. No combat choices or RNG live here.
import {ENEMIES} from '../world.js';
import {GOODS} from '../items.js';
import {difficulty} from '../data.js';

export const BATTLE_HISTORY_LIMIT=60;
export const BATTLE_METRICS=Object.freeze(['playerAttacks','enemyAttacks','playerDodges','enemyDodges','playerCrits','enemyCrits','playerShieldAbsorbed','enemyShieldAbsorbed']);
const DAMAGE_KEYS=['basic','skills','artifact','synergy','beast','puppet','dot'];
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const dec=v=>typeof v==='string'&&/^(0|[1-9]\d{0,499})$/.test(v);
const text=(s,n=500)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u001f]/.test(s);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const plus=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const moneyPlus=(a,b)=>{const n=BigInt(a)+BigInt(b),cap=10n**500n-1n;return String(n>cap?cap:n);};
const emptyMetrics=()=>Object.fromEntries(BATTLE_METRICS.map(k=>[k,0]));
const counters=()=>({battles:0,wins:0,losses:0,retreats:0,elapsed:0,pills:0,damageDealt:0,damageTaken:0,
 stonesEarned:'0',stonesLost:'0',consumableReferenceValue:'0',consumptionObservedBattles:0,metricsObservedBattles:0,metrics:emptyMetrics()});
export const newBattleRecords=()=>({version:1,observedFightCount:0,lastReceipt:null,totals:counters(),enemies:{},history:[]});
const validMetrics=x=>obj(x)&&BATTLE_METRICS.every(k=>int(x[k]));
const validCounters=x=>obj(x)&&['battles','wins','losses','retreats','elapsed','pills','damageDealt','damageTaken','consumptionObservedBattles','metricsObservedBattles'].every(k=>int(x[k]))&&
 ['stonesEarned','stonesLost','consumableReferenceValue'].every(k=>dec(x[k]))&&validMetrics(x.metrics);
const validQuantities=q=>obj(q)&&Object.keys(q).length<=Object.keys(GOODS).length+4&&Object.entries(q).every(([id,n])=>(own(GOODS,id)||['gear','relic','stones','qi'].includes(id))&&int(n));
const validLines=a=>Array.isArray(a)&&a.length<=90&&a.every(x=>obj(x)&&int(x.ms,0,90000)&&typeof x.text==='string'&&x.text.length<=500);
function validHistoryRow(x){
 return obj(x)&&text(x.receipt,180)&&x.receipt.length>0&&int(x.no,1)&&int(x.at,0,8640000000000000)&&own(ENEMIES,x.enemy)&&['win','loss','retreat'].includes(x.result)&&
  int(x.elapsed,0,90000)&&int(x.actions)&&int(x.turns)&&int(x.pills)&&[x.hpRemaining,x.hpMax,x.endedMana].every(n=>n===null||int(n))&&
  int(x.damageDealt)&&int(x.damageTaken)&&(x.damageSources===null||obj(x.damageSources)&&DAMAGE_KEYS.every(k=>int(x.damageSources[k])))&&
  (x.metrics===null||validMetrics(x.metrics))&&(x.consumed===null||validQuantities(x.consumed))&&typeof x.lootObserved==='boolean'&&
  obj(x.loot)&&int(x.loot.stones)&&dec(x.loot.qi)&&validQuantities(x.loot.quantities)&&dec(x.lost)&&dec(x.consumableReferenceValue)&&typeof x.consumableValueComplete==='boolean'&&validLines(x.lines);
}
export function validBattleRecords(s){
 if(s===undefined)return true;
 return obj(s)&&s.version===1&&int(s.observedFightCount)&&(s.lastReceipt===null||text(s.lastReceipt,180)&&s.lastReceipt.length>0)&&validCounters(s.totals)&&obj(s.enemies)&&
  Object.keys(s.enemies).length<=Object.keys(ENEMIES).length&&Object.entries(s.enemies).every(([id,row])=>own(ENEMIES,id)&&validCounters(row)&&obj(row.loot)&&Object.keys(row.loot).length<=ENEMIES[id].loot.length&&
   Object.entries(row.loot).every(([item,v])=>ENEMIES[id].loot.some(r=>r.id===item)&&obj(v)&&int(v.eligibleWins)&&int(v.positiveAwards,0,v.eligibleWins)&&int(v.quantity)))&&
  Array.isArray(s.history)&&s.history.length<=BATTLE_HISTORY_LIMIT&&s.history.every(validHistoryRow)&&new Set(s.history.map(x=>x.receipt)).size===s.history.length;
}
function incrementCounters(s,row){
 s.battles=plus(s.battles,1);s[{win:'wins',loss:'losses',retreat:'retreats'}[row.result]]=plus(s[{win:'wins',loss:'losses',retreat:'retreats'}[row.result]],1);
 for(const key of ['elapsed','pills','damageDealt','damageTaken'])s[key]=plus(s[key],row[key]);
 s.stonesEarned=moneyPlus(s.stonesEarned,String(row.loot.stones));s.stonesLost=moneyPlus(s.stonesLost,row.lost);
 if(row.consumed!==null){s.consumptionObservedBattles=plus(s.consumptionObservedBattles,1);s.consumableReferenceValue=moneyPlus(s.consumableReferenceValue,row.consumableReferenceValue);}
 if(row.metrics!==null){s.metricsObservedBattles=plus(s.metricsObservedBattles,1);for(const key of BATTLE_METRICS)s.metrics[key]=plus(s.metrics[key],row.metrics[key]);}
}
function consumptionValue(consumed){
 if(!consumed)return {value:'0',complete:false};
 let value=0n,complete=true;
 for(const [id,n] of Object.entries(consumed)){
  if(!own(GOODS,id)){complete=false;continue;}
  const good=GOODS[id],price=good.buy===null?good.price:good.buy;
  if(!int(price))complete=false;else value+=BigInt(price)*BigInt(n);
  if(good.buy===null)complete=false;
 }
 return {value:String(value),complete};
}

export function recordBattleResult(c,last=c.journey?.lastFight){
 if(!c.phamGioi||c.battle||!last?.receipt||!own(ENEMIES,last.id))return false;
 // Bind this completion to the monotone fight number even after an imported
 // character receives a different identity; never re-record an older fight.
 const receiptParts=String(last.receipt).split('/');
 if(Number(receiptParts.at(-2))!==c.journey.fights)return false;
 const prior=c.phamGioi.combat||newBattleRecords();
 if(!validBattleRecords(prior))throw Error('Lịch sử chiến đấu không hợp lệ.');
 if(c.journey.fights<=prior.observedFightCount||last.receipt===prior.lastReceipt)return false;
 const consumed=obj(last.consumed)?structuredClone(last.consumed):null,valuation=consumptionValue(consumed);
 const metrics=validMetrics(last.metrics)?structuredClone(last.metrics):null;
 const row={receipt:last.receipt,no:c.journey.fights,at:last.at,enemy:last.id,result:last.result,elapsed:last.elapsed,
  actions:last.actions||0,turns:last.turns||0,pills:last.pills||0,hpRemaining:last.hpRemaining??null,hpMax:last.hpMax??null,endedMana:last.endedMana??null,
  damageDealt:last.damageDealt||0,damageTaken:last.damageTaken||0,damageSources:obj(last.damageSources)?structuredClone(last.damageSources):null,
  metrics,consumed,lootObserved:obj(last.loot.quantities),loot:{stones:last.loot.stones,qi:last.loot.qi,quantities:structuredClone(last.loot.quantities||{})},lost:last.lost||'0',
  consumableReferenceValue:valuation.value,consumableValueComplete:valuation.complete,lines:structuredClone(last.lines)};
 if(!validHistoryRow(row))throw Error('Bản ghi kết quả chiến đấu không hợp lệ.');
 const s=structuredClone(prior);incrementCounters(s.totals,row);
 const enemy=s.enemies[row.enemy]??={...counters(),loot:{}};incrementCounters(enemy,row);
 if(row.result==='win'&&row.lootObserved){
  const spec=ENEMIES[row.enemy];
  for(const id of new Set(spec.loot.filter(x=>!x.condition||x.condition==='win'||x.condition===spec.rank).map(x=>x.id).filter(id=>own(GOODS,id)||id==='gear'||id==='relic'))){
   const data=enemy.loot[id]??={eligibleWins:0,positiveAwards:0,quantity:0},amount=row.loot.quantities[id]||0;
   data.eligibleWins=plus(data.eligibleWins,1);data.positiveAwards=plus(data.positiveAwards,Number(amount>0));data.quantity=plus(data.quantity,amount);
  }
 }
 s.observedFightCount=row.no;s.lastReceipt=row.receipt;s.history.unshift(row);if(s.history.length>BATTLE_HISTORY_LIMIT)s.history.length=BATTLE_HISTORY_LIMIT;
 c.phamGioi.combat=s;return row;
}

const fraction=(n,d)=>d?Number(BigInt(n)*10000n/BigInt(d))/100:null;
function summary(s){
 const cash=BigInt(s.stonesEarned)-BigInt(s.stonesLost),reference=cash-BigInt(s.consumableReferenceValue);
 return {...structuredClone(s),winRatePercent:fraction(s.wins,s.battles),meanDurationMs:s.battles?s.elapsed/s.battles:null,
  cashNet:String(cash),cashNetPerHour:s.elapsed?String(cash*3600000n/BigInt(s.elapsed)):null,
  netAfterConsumableReference:String(reference),referenceNetPerHour:s.elapsed?String(reference*3600000n/BigInt(s.elapsed)):null,
  consumableCoveragePercent:fraction(s.consumptionObservedBattles,s.battles),metricsCoveragePercent:fraction(s.metricsObservedBattles,s.battles),
  dodgeRatePercent:fraction(s.metrics.playerDodges,s.metrics.enemyAttacks),criticalRatePercent:fraction(s.metrics.playerCrits,Math.max(0,s.metrics.playerAttacks-s.metrics.enemyDodges))};
}
export function battleStatistics(c,{enemyId=null}={}){
 if(enemyId!==null&&!own(ENEMIES,enemyId))throw Error('Đối thủ thống kê không hợp lệ.');
 const s=c.phamGioi?.combat||newBattleRecords(),d=difficulty(c),rows=[];
 for(const [id,data] of Object.entries(s.enemies)){
  if(enemyId&&id!==enemyId)continue;
  const spec=ENEMIES[id],loot=Object.entries(data.loot).map(([item,v])=>{
   const eligible=spec.loot.filter(x=>x.id===item&&(!x.condition||x.condition==='win'||x.condition===spec.rank));
   const noAward=eligible.reduce((product,x)=>{
    const chance=x.chance>=1?1:Math.min(.95,Math.max(0,x.chance*Math.sqrt(d.reward)*(c.talent==='duyen'?1.12:1)));
    const positiveFraction=x.max<1?0:x.min>=1?1:x.max/(x.max-x.min+1);
    return product*(1-chance*positiveFraction);
   },1);
   return {id:item,name:GOODS[item]?.name||({gear:'Trang bị',relic:'Pháp bảo'}[item]||item),...v,
    observedAwardPercent:fraction(v.positiveAwards,v.eligibleWins),currentExpectedAwardPercent:(1-noAward)*100,
    expectedUsesCurrentDifficulty:true,sampleWarning:v.eligibleWins<100?'Mẫu nhỏ; tỷ lệ quan sát có thể khác nhiều so với xác suất.':null};
  });
  rows.push({id,name:spec.name,rank:spec.rank,summary:summary(data),loot});
 }
 return {summary:summary(enemyId?s.enemies[enemyId]||counters():s.totals),enemies:rows,
  history:s.history.filter(x=>!enemyId||x.enemy===enemyId).map(x=>structuredClone(x)),historyLimit:BATTLE_HISTORY_LIMIT,hourlyBasis:'battle-duration-only',
  notes:['Chỉ tính các trận hoàn tất sau khi bật ghi nhận R3; không dựng lại trận cũ từ số chiến thắng.',
   'Mẫu số rơi đồ là số trận thắng có quyền nhận loot của đối thủ chính, không phải tổng số quái trong đội hình.',
   'Tiền ròng là linh thạch nhận trừ linh thạch mất trong trận. Giá thay thế đan là tham chiếu NPC, không phải khoản đã chi trong trận.',
   'Chỉ số mỗi giờ dùng tổng thời gian trong trận, chưa gồm chờ hồi phục, di chuyển và các hoạt động ngoài trận.',
   'Xác suất hiện tại dùng độ khó và thiên phú hiện tại; mẫu lịch sử có thể gồm các cấu hình cũ.']};
}
export function battleReplay(c,receipt){
 if(!text(receipt,180))throw Error('Mã trận đấu không hợp lệ.');
 const row=c.phamGioi?.combat?.history.find(x=>x.receipt===receipt);
 if(!row)throw Error('Trận này không còn trong 60 bản ghi gần nhất.');
 return {...structuredClone(row),replayType:'recorded-summary',completeTimeline:row.lines.length<90,
  explanation:'Phát lại nhật ký đã ghi; tối đa 90 dòng cuối trận. Không chạy lại RNG và không phát lại phần thưởng.'};
}
