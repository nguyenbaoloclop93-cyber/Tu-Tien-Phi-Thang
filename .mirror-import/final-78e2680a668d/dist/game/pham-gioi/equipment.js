import {BALANCE} from '../adventure.js';
import {GEAR,GOODS,EQUIP_SLOTS,LEGACY_EQUIP_SLOTS} from '../items.js';
import {stats,power} from '../stats.js';
import {evaluateSynergies} from '../synergy.js';
import {favorite} from '../bag.js';
import {findGear,equip,cleanGear,buildProtectedGear,dispose,saleValue,salvageYield,upgradeInfo,refineInfo,enhance,refineGear,temperGear,temperInfo} from '../equipment.js';
import {requirePeace} from '../optimization/resources.js';
import {reconcileState} from '../optimization/state.js';
import {resourceCostReason} from './resources.js';
import {trackMission} from '../missions.js';
import {validGearAudit,validGearFilter,validEquipmentCertificate,freshGearFilter,ensureEquipmentObservations,snapshotGearOperation,recordGearOperation} from './equipment-observations.js';
export {GEAR_FILTER_STATS} from './equipment-observations.js';

const decimal=v=>typeof v==='string'&&/^(0|[1-9]\d{0,499})$/.test(v);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const dict=v=>v&&typeof v==='object'&&!Array.isArray(v);
function checkTime(now){if(!int(now,0,8640000000000000))throw Error('Mốc thời gian không hợp lệ.');}
const statsDelta=(before,after)=>Object.fromEntries(Object.keys(after).filter(k=>typeof after[k]==='number').map(k=>[k,after[k]-(before[k]||0)]));
const snapshot=c=>({stats:stats(c),power:power(stats(c)),synergies:evaluateSynergies(c).filter(x=>x.active).map(x=>x.id)});
function equipmentRecords(c){
 c.phamGioi??={version:1};c.phamGioi.equipment??={investments:[],tempers:[],gemTransfers:[]};
 return c.phamGioi.equipment;
}
function pushBounded(a,row){a.unshift(row);if(a.length>60)a.length=60;}
export function validEquipmentRecords(s){
 if(s===undefined)return true;
 if(!dict(s)||!['investments','tempers','gemTransfers'].every(k=>Array.isArray(s[k])&&s[k].length<=60)||!validGearAudit(s.audit)||(s.dropFilter!==undefined&&!validGearFilter(s.dropFilter))||(s.markedDrops!==undefined&&!int(s.markedDrops,0,Number.MAX_SAFE_INTEGER))||!validEquipmentCertificate(s.certificate))return false;
 return s.investments.every(x=>dict(x)&&/^g[1-9]\d{0,14}$/.test(x.uid)&&['enhance','refine'].includes(x.kind)&&int(x.at,0,8640000000000000)&&int(x.from,0,50)&&int(x.to,0,50)&&x.to>=x.from&&int(x.attempts,1,50)&&int(x.successes,0,x.attempts)&&decimal(x.stonesSpent)&&dict(x.itemsSpent)&&Object.entries(x.itemsSpent).every(([k,n])=>own(GOODS,k)&&int(n,0,999999999)))&&
  s.tempers.every(x=>dict(x)&&/^g[1-9]\d{0,14}$/.test(x.uid)&&int(x.at,0,8640000000000000)&&decimal(x.stonesSpent)&&[x.before,x.after].every(a=>dict(a)&&Object.keys(a).length<=4&&Object.entries(a).every(([k,n])=>['crit','pierce','accuracy','statusResist','leech','dodge','elemental','critDamage','resist'].includes(k)&&typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=.35)))&&
  s.gemTransfers.every(x=>dict(x)&&int(x.at,0,8640000000000000)&&[x.from,x.to].every(a=>dict(a)&&/^g[1-9]\d{0,14}$/.test(a.uid)&&int(a.index,0,2)));
}

export function compareEquipment(c,uid,slot=null){
 if(!findGear(c,uid))throw Error('Trang bị không còn trong túi.');
 const before=snapshot(c),copy=structuredClone(c);copy.battle=null;
 equip(copy,uid,false,slot);const after=snapshot(copy);
 return {uid,slot:Object.keys(copy.journey.equipped).find(k=>copy.journey.equipped[k]===uid),before,after,
  delta:statsDelta(before.stats,after.stats),powerDelta:after.power-before.power,
  gainedSynergies:after.synergies.filter(k=>!before.synergies.includes(k)),lostSynergies:before.synergies.filter(k=>!after.synergies.includes(k)),
  canApply:!c.battle&&!c.journey.farm.active&&!c.dao.study};
}

function goalOptions(c,uid,options){
 const g=findGear(c,uid),kind=options.kind??'enhance';
 if(!g||!['enhance','refine'].includes(kind))throw Error('Mục tiêu rèn không hợp lệ.');
 const cap=kind==='enhance'?BALANCE.maxPlus:BALANCE.maxRefine,from=kind==='enhance'?g.plus:g.refine||0;
 const target=options.target??Math.min(cap,from+1),maxAttempts=options.maxAttempts??10;
 const stoneLimit=String(options.stoneLimit??c.stones),reserveStones=String(options.reserveStones??'0'),itemReserve=options.itemReserve??{};
 if(!int(target,from,cap)||!int(maxAttempts,1,50)||!decimal(stoneLimit)||!decimal(reserveStones)||!dict(itemReserve)||Object.keys(itemReserve).length>100||
  !Object.entries(itemReserve).every(([k,n])=>own(GOODS,k)&&int(n,0,999999999)))throw Error('Cấp đích, giới hạn chi tiêu hoặc dự trữ không hợp lệ.');
 return {g,kind,cap,from,target,maxAttempts,stoneLimit,reserveStones,itemReserve};
}
function budgetReason(c,a,p,spent){
 const global=resourceCostReason(c,String(a.stones),a.cost);if(global)return global;
 if(BigInt(spent)+BigInt(a.stones)>BigInt(p.stoneLimit))return 'Đã chạm ngân sách của lệnh rèn';
 if(BigInt(c.stones)-BigInt(a.stones)<BigInt(p.reserveStones))return 'Giữ lại linh thạch dự trữ';
 for(const [id,n] of Object.entries(a.cost)){
  if(c.journey.locked[id]||favorite(c,id))return 'Nguyên liệu được bảo vệ: '+id;
  if((c.inventory[id]||0)-n<(p.itemReserve[id]||0))return 'Thiếu nguyên liệu sau dự trữ: '+id;
 }
 return '';
}

export function gearGoalQuote(c,uid,options={}){
 const p=goalOptions(c,uid,options),g=structuredClone(p.g),steps=[],items={};let minimum=0,expected=0;
 const info=p.kind==='enhance'?upgradeInfo:refineInfo;
 for(let n=p.from;n<p.target;n++){
  const a=info(c,g);minimum+=a.stones;expected+=a.stones/a.chance;
  for(const [id,q] of Object.entries(a.cost))items[id]=(items[id]||0)+q;
  steps.push({from:n,to:n+1,chance:a.chance,stones:String(a.stones),items:{...a.cost}});
  if(p.kind==='enhance')g.plus++;else g.refine=(g.refine||0)+1;
 }
 const copy=structuredClone(c),targetGear=findGear(copy,uid),before=stats(c);
 if(p.kind==='enhance')targetGear.plus=p.target;else targetGear.refine=p.target;
 const after=stats(copy);
 return {uid,kind:p.kind,from:p.from,target:p.target,cap:p.cap,maxAttempts:p.maxAttempts,stoneLimit:p.stoneLimit,reserveStones:p.reserveStones,itemReserve:{...p.itemReserve},
  minimumCost:{stones:String(minimum),items},expectedStones:Math.ceil(expected),steps,guaranteed:false,
  reason:p.from===p.target?'Đã đạt mục tiêu':budgetReason(c,info(c,p.g),p,'0'),
  deltaIfEquipped:statsDelta(before,after),powerDeltaIfEquipped:power(after)-power(before),
  note:'Chi phí tối thiểu giả định mọi lần đều thành công. Chi phí kỳ vọng không bảo đảm; số lần và ngân sách luôn là giới hạn cứng.'};
}

export function runGearGoal(c,uid,options={},now=c.lastAt){
 requirePeace(c);checkTime(now);const p=goalOptions(c,uid,options),copy=structuredClone(c),g=findGear(copy,uid);equipmentRecords(copy);
 const info=p.kind==='enhance'?upgradeInfo:refineInfo,operation=p.kind==='enhance'?enhance:refineGear;
 let attempts=0,successes=0,spent=0n,reason='',itemsSpent={};
 while((p.kind==='enhance'?g.plus:g.refine||0)<p.target&&attempts<p.maxAttempts){
  const a=info(copy,g);reason=budgetReason(copy,a,p,spent);if(reason)break;
  const success=p.kind==='enhance'?operation(copy,uid,g.plus,now):operation(copy,uid,now);
  attempts++;successes+=Number(success);spent+=BigInt(a.stones);
  for(const [id,n] of Object.entries(a.cost))itemsSpent[id]=(itemsSpent[id]||0)+n;
 }
 const to=p.kind==='enhance'?g.plus:g.refine||0;
 if(!attempts){if(to>=p.target)return {uid,kind:p.kind,from:p.from,to,attempts:0,successes:0,stonesSpent:'0',itemsSpent:{},reason:'Đã đạt mục tiêu'};throw Error(reason||'Chưa thể thực hiện lệnh rèn.');}
 const result={uid,kind:p.kind,at:now,from:p.from,to,attempts,successes,stonesSpent:String(spent),itemsSpent,
  reason:to>=p.target?'Đã đạt mục tiêu':reason||'Đã đủ số lần cho phép'};
 pushBounded(equipmentRecords(copy).investments,result);trackMission(copy,'forge',1,now);reconcileState(c,copy);return result;
}

export function gearUpgradeRanking(c,goal='power'){
 if(!['power','atk','hp','def','rate','mana','speed'].includes(goal))throw Error('Thuộc tính ưu tiên không hợp lệ.');
 const rows=[];
 for(const [slot,uid] of Object.entries(c.journey.equipped)){
  const g=findGear(c,uid);if(!g)continue;
  for(const kind of ['enhance','refine']){
   const from=kind==='enhance'?g.plus:g.refine||0,cap=kind==='enhance'?50:25;if(from>=cap)continue;
   const quote=gearGoalQuote(c,uid,{kind,target:from+1,maxAttempts:1});
   const gain=goal==='power'?quote.powerDeltaIfEquipped:quote.deltaIfEquipped[goal]||0;
   rows.push({uid,slot,name:GEAR[g.base].name,kind,gain,expectedStoneCost:quote.expectedStones,
    benefitPerStone:quote.expectedStones?gain/quote.expectedStones:0,quote});
  }
 }
 return rows.sort((a,b)=>b.benefitPerStone-a.benefitPerStone||a.expectedStoneCost-b.expectedStoneCost||a.uid.localeCompare(b.uid));
}

export function temperWithHistory(c,uid,lockKey=null,now=c.lastAt){
 requirePeace(c);checkTime(now);const g=findGear(c,uid);if(!g)throw Error('Trang bị không tồn tại.');
 if(lockKey!==null&&!own(g.affix,lockKey))throw Error('Dòng muốn giữ không còn trên trang bị.');
 const copy=structuredClone(c),before={...g.affix},start=BigInt(copy.stones),quote=temperInfo(copy,g);equipmentRecords(copy);
 const reserveReason=resourceCostReason(c,String(quote.stones+(lockKey===null?0:10)),quote.cost);if(reserveReason)throw Error(reserveReason);
 if(favorite(c,'mat01')||c.journey.locked.mat01)throw Error('Cường Hóa Thạch được bảo vệ.');
 temperGear(copy,uid,lockKey,now);
 const row={uid,at:now,before,after:{...findGear(copy,uid).affix},stonesSpent:String(start-BigInt(copy.stones)),mat01:quote.cost.mat01};
 pushBounded(equipmentRecords(copy).tempers,row);trackMission(copy,'forge',1,now);reconcileState(c,copy);return row;
}

// Exchange existing gems rather than deleting the old gem. No gem is minted,
// recovered twice, upgraded or converted into a new inventory item.
export function swapSocketGems(c,from,to,expected=null,now=c.lastAt){
 requirePeace(c);checkTime(now);
 if(!dict(from)||!dict(to)||!int(from.index,0,2)||!int(to.index,0,2)||from.uid===to.uid&&from.index===to.index)throw Error('Hai ô ngọc phải khác nhau.');
 const a=findGear(c,from.uid),b=findGear(c,to.uid),ga=a?.gems?.[from.index],gb=b?.gems?.[to.index];
 if(!ga||!gb)throw Error('Cần chọn hai ô đang có ngọc.');
 if(expected&&JSON.stringify(expected)!==JSON.stringify([ga,gb]))throw Error('Ngọc đã thay đổi; hãy xem lại trước khi đổi.');
 const copy=structuredClone(c),x=findGear(copy,from.uid),y=findGear(copy,to.uid),old=structuredClone(x.gems[from.index]);equipmentRecords(copy);
 const observation=snapshotGearOperation(copy,from.uid);
 x.gems[from.index]=structuredClone(y.gems[to.index]);y.gems[to.index]=old;
 const result={at:now,from:{uid:from.uid,index:from.index},to:{uid:to.uid,index:to.index},stonesSpent:'0'};
 pushBounded(equipmentRecords(copy).gemTransfers,result);recordGearOperation(copy,observation,'gemSwap',now,{related:[to.uid]});reconcileState(c,copy);return result;
}

export {buildProtectedGear};
export function disposalQuote(c,ids,mode='salvage'){
 if(!['sell','salvage'].includes(mode)||!Array.isArray(ids)||!ids.length||ids.length>150||new Set(ids).size!==ids.length)throw Error('Danh sách xử lý trang bị không hợp lệ.');
 const items=ids.map(uid=>findGear(c,uid));
 if(items.some(g=>!cleanGear(c,g)||buildProtectedGear(c,g.uid)))throw Error('Có trang bị đang dùng, yêu thích, khóa hoặc được giữ trong cấu hình.');
 return {ids:[...ids],mode,reward:items.reduce((sum,g)=>sum+(mode==='sell'?saleValue(g):salvageYield(g,c)),0),
  fingerprints:items.map(g=>JSON.stringify([g.uid,g.base,g.rarity,g.plus,g.refine||0,g.affix,g.gems||[]]))};
}
export function disposeWithPreview(c,quote,now=c.lastAt){
 requirePeace(c);checkTime(now);const next=disposalQuote(c,quote?.ids,quote?.mode);
 if(JSON.stringify(next)!==JSON.stringify(quote))throw Error('Danh sách đã thay đổi; cần xem lại phần thưởng.');
 return dispose(c,next.ids,next.mode,now);
}

export function equipmentCompletion(c,{all=false}={}){
 const slots=Object.keys(all?EQUIP_SLOTS:LEGACY_EQUIP_SLOTS).map(slot=>{
  const g=findGear(c,c.journey.equipped[slot]);return {slot,name:EQUIP_SLOTS[slot].name,uid:g?.uid||null,plus:g?.plus||0,refine:g?.refine||0,gems:g?.gems?.length||0,
   complete:!!g&&g.plus===50&&(g.refine||0)===25&&(g.gems||[]).length===3&&g.gems.every(x=>x.tier===5)};
 });
 return {slots,occupied:slots.filter(x=>x.uid).length,completed:slots.filter(x=>x.complete).length,total:slots.length,plusCap:50,refineCap:25,gemSlots:3,gemTierCap:5};
}

export function configureGearDropFilter(c,input){
 const next={...freshGearFilter(),...input};
 if(!validGearFilter(next))throw Error('Quy tắc giữ trang bị mới không hợp lệ.');
 const s=ensureEquipmentObservations(c);s.dropFilter=structuredClone(next);return structuredClone(next);
}
export function gearDropFilterView(c){return {...structuredClone(c.phamGioi?.equipment?.dropFilter||freshGearFilter()),marked:c.phamGioi?.equipment?.markedDrops||0};}
export function equipmentInvestmentHistory(c,{uid=null}={}){
 if(uid!==null&&!/^g[1-9]\d{0,14}$/.test(uid))throw Error('Mã trang bị không hợp lệ.');
 const audit=c.phamGioi?.equipment?.audit,history=audit?.events.filter(x=>!uid||x.uid===uid||x.related.includes(uid))||[];
 return {available:!!audit,startedAt:audit?.startedAt??null,allTime:audit?{spent:audit.spent,earned:audit.earned,attempts:audit.attempts,successes:audit.successes,materials:structuredClone(audit.materials)}:null,
  history:structuredClone(history),limit:120,filtered:uid!==null,
  note:'Ghi mọi thao tác rèn gốc và theo mục tiêu kể từ khi bật dấu mốc; 120 biên nhận gần nhất. Tổng chi không bị xóa khi biên nhận cũ rời danh sách. Dung hợp ghi phí mới và UID được kế thừa; không đếm lại tiền đã chi trước đó.'};
}
export function equipmentCertificateView(c){
 const completion=equipmentCompletion(c),cert=c.phamGioi?.equipment?.certificate;
 return {id:'gear-perfect',name:'Tam Thập Bảo Khí Viên Mãn',eligible:completion.completed===completion.total,claimed:!!cert,at:cert?.at??null,completion,
  description:'30 ô đang mặc đều đạt +50, tinh luyện 25★, đủ ba ngọc cấp 5. Chứng nhận mỹ thuật không cộng chỉ số hoặc tài nguyên.'};
}
export function claimEquipmentCertificate(c,now=c.lastAt){
 checkTime(now);const q=equipmentCertificateView(c);
 if(q.claimed)throw Error('Đã nhận chứng nhận hoàn mỹ.');if(!q.eligible)throw Error('Cần hoàn thiện cả 30 ô: +50, 25★ và ba ngọc cấp 5 mỗi món.');
 ensureEquipmentObservations(c).certificate={at:now,uids:q.completion.slots.map(x=>x.uid)};return equipmentCertificateView(c);
}
