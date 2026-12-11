// Transaction observations, never a second wallet. Unknown receipts are kept
// separate from certified production; old history is deliberately not inferred.
import {GOODS} from '../items.js';
import {saleValue} from '../equipment.js';
import {RECIPES} from '../trades/production.js';
import {plantAge} from '../trades/land.js';
import {dayAt,decimal,integer,validTime} from '../optimization/state.js';

const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k);
const signed=x=>typeof x==='string'&&/^(?:0|-?[1-9]\d{0,499})$/.test(x);
const text=(x,n=100)=>typeof x==='string'&&x.length<=n&&!/[\u0000-\u001f]/.test(x);
const need=(ok,message)=>{if(!ok)throw Error(message)};
const cap=999999999;
const buildingKey=id=>/^(domicile\.(meditation|field|forge|array)|cave\.(tuLinhTran|linhTuyen|luyenTheThat|ngoDaoDai))$/.test(id);
const map=x=>object(x)&&Object.keys(x).length<=Object.keys(GOODS).length&&Object.entries(x).every(([id,n])=>own(GOODS,id)&&integer(n,0,cap));
const deltaMap=x=>object(x)&&Object.keys(x).length<=Object.keys(GOODS).length&&Object.entries(x).every(([id,n])=>own(GOODS,id)&&signed(n));
const add=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const refPrice=id=>BigInt(Math.max(0,Math.floor(GOODS[id]?.price||0)));
const accounting=()=>({income:'0',expense:'0',events:0,elapsedMs:0,itemNet:{}});
export const ECONOMY_SOURCES=Object.freeze({combat:'Chiến đấu',gather:'Thu thập',field:'Linh điền',craft:'Sản xuất',trade:'Thương hội',systems:'Tiên Đạo Các',domicile:'Động phủ',automation:'Thiên Cơ',companions:'Đồng hành',equipment:'Trang bị',manual:'Thao tác khác',settlement:'Quyết toán hỗn hợp',activity:'Hoạt động khác'});
const bucket=x=>own(ECONOMY_SOURCES,x)?x:'activity';
function buildingLevels(c){return {...Object.fromEntries(Object.entries(c.optimization?.domicile?.levels||{}).map(([id,n])=>['domicile.'+id,n])),...Object.fromEntries(Object.entries(c.systems?.cave?.chambers||{}).map(([id,n])=>['cave.'+id,n]))};}
export function economicAssetValue(c){
 let value=BigInt(c.stones),inventory=0n,gear=0n,escrow=0n;
 for(const [id,n] of Object.entries(c.inventory))if(own(GOODS,id))inventory+=BigInt(n)*refPrice(id);
 for(const g of c.journey.gear)gear+=BigInt(saleValue(g));
 for(const j of c.trades.queue)if(['QUEUED','RUNNING','PAUSED','COMPLETED','FAILED'].includes(j.status)){
  if(!j.started){escrow+=BigInt(j.fee*j.n);for(const [id,n] of j.escrow)escrow+=BigInt(n)*refPrice(id);}
  else if(['COMPLETED','FAILED'].includes(j.status)&&RECIPES[j.recipe]?.type==='stack')for(const o of j.outcomes)if(o.ok)escrow+=refPrice(RECIPES[j.recipe].output);
 }
 for(const a of c.trades.market.auctions)if(a.status!=='CLAIMED'){
  if(a.type==='buy')escrow+=a.status==='WON'?refPrice(a.item):BigInt(a.escrow);
  else escrow+=a.status==='WON'?BigInt(a.minimum):BigInt(a.quantity)*refPrice(a.item);
 }
 value+=inventory+gear+escrow;return {total:String(value),cash:c.stones,inventory:String(inventory),gear:String(gear),escrow:String(escrow),basis:'Vật phẩm theo giá NPC tham chiếu; trang bị theo giá bán; chỉ cộng ký quỹ có thể hoàn hoặc phần thưởng đã xác định. Không phải giá thị trường bảo đảm.'};
}
export function economicFrame(c){
 const a=c.phamGioi?.resources?.economy,p=c.phamGioi?.workflows?.active;
 return {stones:c.stones,inventory:{...c.inventory},accounting:a?{income:a.totals.income,expense:a.totals.expense,itemNet:{...a.totals.itemNet},elapsedMs:a.totals.elapsedMs}:accounting(),planId:p?.status==='running'?p.id:null,
  mine:c.trades?.mine?structuredClone(c.trades.mine):null,field:structuredClone(c.trades?.field||[]),queue:structuredClone(c.trades?.queue||[]),counts:{...c.trades?.counts},marketIncome:c.trades.market.income,marketExpense:c.trades.market.expense,levels:buildingLevels(c),lastAt:c.lastAt};
}
export function enableEconomyObservation(c,now=c.lastAt){
 need(validTime(now),'Thời gian theo dõi không hợp lệ.');c.phamGioi??={version:1};need(c.phamGioi.version===1,'Cần bản Phàm Giới tương thích.');
 c.phamGioi.resources??={version:1,reserveStones:'0',itemReserve:{},goals:[],history:[],serial:0};const s=c.phamGioi.resources;
 if(s.economy){need(validEconomicObservation(c),'Sổ thu chi không hợp lệ.');return s.economy;}
 s.economy={version:1,startedAt:now,lastAt:now,serial:0,totals:accounting(),daily:[],sources:{},plans:[],events:[],buildings:{},challenges:[],challengeSerial:0};
 for(const [id,level] of Object.entries(buildingLevels(c)))s.economy.buildings[id]={observedSince:now,observedMs:0,initialLevel:level,level,upgrades:0};
 return s.economy;
}
function validAccounting(a){return object(a)&&decimal(a.income)&&decimal(a.expense)&&integer(a.events)&&integer(a.elapsedMs)&&deltaMap(a.itemNet);}
function validChallenge(g){
 return object(g)&&/^economy[1-9]\d*$/.test(g.id)&&['self','capital'].includes(g.kind)&&['running','complete','expired','cancelled'].includes(g.status)&&validTime(g.startedAt)&&validTime(g.deadline)&&g.deadline>g.startedAt&&validTime(g.completedAt)&&integer(g.target,1,g.kind==='self'?20:1000000)&&integer(g.produced,0,1000000)&&decimal(g.openingCash)&&decimal(g.openingValue)&&map(g.certified)&&object(g.jobs)&&Object.keys(g.jobs).length<=80&&Object.entries(g.jobs).every(([id,j])=>/^job[1-9]\d*$/.test(id)&&object(j)&&own(RECIPES,j.recipe)&&integer(j.n,1,20)&&typeof j.claimed==='boolean')&&object(g.fields)&&Object.entries(g.fields).every(([id,v])=>/^[0-5]$/.test(id)&&object(v)&&own(GOODS,v.id))&&(g.kind!=='self'||own(RECIPES,g.recipe)&&RECIPES[g.recipe].type==='stack')&&text(g.reason,180);
}
export function validEconomicObservation(c){
 const a=c.phamGioi?.resources?.economy;if(a===undefined)return true;
 return object(a)&&a.version===1&&validTime(a.startedAt)&&validTime(a.lastAt)&&a.lastAt>=a.startedAt&&integer(a.serial)&&validAccounting(a.totals)&&Array.isArray(a.daily)&&a.daily.length<=90&&a.daily.every((x,i)=>object(x)&&integer(x.day,0,100000001)&&validAccounting(x)&&(i===0||x.day>a.daily[i-1].day))&&object(a.sources)&&Object.keys(a.sources).every(k=>own(ECONOMY_SOURCES,k)&&validAccounting(a.sources[k]))&&Array.isArray(a.plans)&&a.plans.length<=40&&new Set(a.plans.map(x=>x.id)).size===a.plans.length&&a.plans.every(x=>object(x)&&text(x.id,100)&&validAccounting(x))&&Array.isArray(a.events)&&a.events.length<=160&&new Set(a.events.map(x=>x.id)).size===a.events.length&&a.events.every(x=>object(x)&&integer(x.id,1,a.serial)&&validTime(x.at)&&own(ECONOMY_SOURCES,x.source)&&signed(x.net)&&deltaMap(x.items)&&text(x.label,120)&&(x.planId===null||text(x.planId,100))&&(x.buildings===undefined||object(x.buildings)&&Object.entries(x.buildings).every(([id,b])=>buildingKey(id)&&object(b)&&integer(b.from,0,10)&&integer(b.to,0,10))))&&object(a.buildings)&&Object.entries(a.buildings).every(([id,x])=>buildingKey(id)&&object(x)&&validTime(x.observedSince)&&integer(x.observedMs)&&integer(x.initialLevel,0,10)&&integer(x.level,0,10)&&integer(x.upgrades))&&integer(a.challengeSerial)&&Array.isArray(a.challenges)&&a.challenges.length<=12&&new Set(a.challenges.map(x=>x.id)).size===a.challenges.length&&a.challenges.every(validChallenge);
}
function increment(a,net,items,ms,event){
 if(net>0n)a.income=String(BigInt(a.income)+net);else if(net<0n)a.expense=String(BigInt(a.expense)-net);
 a.elapsedMs=add(a.elapsedMs,ms);if(event)a.events=add(a.events,1);
 for(const [id,n] of Object.entries(items))a.itemNet[id]=String(BigInt(a.itemNet[id]||0)+BigInt(n));
}
function updateChallenges(c,before,items,now){
 const a=c.phamGioi.resources.economy;
 for(const g of a.challenges.filter(x=>x.status==='running')){
  if(now>g.deadline){g.status='expired';g.reason='Đã hết thời hạn; kết quả và vật tư được giữ nguyên.';continue;}
  if(g.kind==='capital'){
   const profit=BigInt(c.stones)-BigInt(g.openingCash),value=BigInt(economicAssetValue(c).total);
   if(profit>=BigInt(g.target)&&value-BigInt(g.openingValue)>=BigInt(g.target)){g.status='complete';g.completedAt=now;g.reason='Tiền mặt và tổng vốn tham chiếu đều tăng đủ mức đích; hoàn ký quỹ không tạo lợi nhuận.';}
   continue;
  }
  const newJobs=c.trades.queue.filter(j=>!before.queue.some(x=>x.id===j.id));
  // Certified units are a subset of the existing stack. Every withdrawal,
  // including unrelated uses, consumes certification conservatively.
  const certifiedBefore={...g.certified};
  for(const j of newJobs){
   const input={};for(const [id,n] of j.escrow)input[id]=(input[id]||0)+n;
   if(!own(g.jobs,j.id)&&j.recipe===g.recipe&&Object.keys(g.jobs).length<80&&Object.entries(input).every(([id,n])=>(certifiedBefore[id]||0)>=n)){
    g.jobs[j.id]={recipe:j.recipe,n:j.n,claimed:false};for(const [id,n] of Object.entries(input))certifiedBefore[id]-=n;
   }
  }
  for(const [id,n] of Object.entries(items))if(BigInt(n)<0n)g.certified[id]=Math.max(0,(g.certified[id]||0)+Number(n));
  const gathered=before.mine&&(!c.trades.mine||c.trades.mine.id!==before.mine.id)&&(c.trades.counts.gather||0)+(c.trades.counts.mine||0)>(before.counts.gather||0)+(before.counts.mine||0);
  if(gathered){const z=before.mine,received=Math.max(0,Number(items[z.id]||0));if(received>=z.quantity)g.certified[z.id]=Math.min(c.inventory[z.id]||0,(g.certified[z.id]||0)+z.quantity);}
  // Field receipts are accepted only if that seed was itself certified at
  // planting. A plant already present when the trial begins is unqualified.
  g.fields??={};
  for(let i=0;i<c.trades.field.length;i++){
   const old=before.field[i],next=c.trades.field[i];
   if(!old&&next&&Number(items[next.id]||0)<0&&(certifiedBefore[next.id]||0)>=1)g.fields[i]={id:next.id};
   if(old&&!next&&g.fields[i]?.id===old.id){const n=Math.min(Math.max(0,Number(items[old.id]||0)),2+(old.fertilizer?1:0)+Math.min(3,Math.floor(Math.log10(plantAge(old)))));g.certified[old.id]=Math.min(c.inventory[old.id]||0,(g.certified[old.id]||0)+n);delete g.fields[i];}
  }
  for(const [id,j] of Object.entries(g.jobs)){
   const old=before.queue.find(z=>z.id===id),next=c.trades.queue.find(z=>z.id===id);
   if(!j.claimed&&old&&old.status!=='CLAIMED'&&next?.status==='CLAIMED'){
    const n=old.outcomes.filter(o=>o.ok).length,output=RECIPES[j.recipe].output;
    j.claimed=true;g.produced=Math.min(1000000,g.produced+n);g.certified[output]=Math.min(c.inventory[output]||0,(g.certified[output]||0)+n);
   }
  }
  for(const id of Object.keys(g.certified))g.certified[id]=Math.min(g.certified[id],c.inventory[id]||0);
  if(g.produced>=g.target){g.status='complete';g.completedAt=now;g.reason='Đã nhận đủ thành phẩm từ nguyên liệu có biên nhận tự thu thập trong thử thách.';}
 }
}
export function recordEconomicTransition(c,before,{source='activity',now=c.lastAt,elapsedMs=0,label=''}={}){
 const a=c.phamGioi?.resources?.economy;if(!a||!before)return false;
 need(validTime(now)&&integer(elapsedMs),'Mốc ghi sổ không hợp lệ.');
 const paid=before.accounting||accounting(),alreadyNet=(BigInt(a.totals.income)-BigInt(a.totals.expense))-(BigInt(paid.income)-BigInt(paid.expense));
 const net=BigInt(c.stones)-BigInt(before.stones)-alreadyNet,items={};
 for(const id of new Set([...Object.keys(before.inventory),...Object.keys(c.inventory)])){
  if(!own(GOODS,id))continue;
  const accounted=BigInt(a.totals.itemNet[id]||0)-BigInt(paid.itemNet[id]||0),n=BigInt((c.inventory[id]||0)-(before.inventory[id]||0))-accounted;
  if(n)items[id]=String(n);
 }
 const ms=Math.max(0,elapsedMs-(a.totals.elapsedMs-paid.elapsedMs)),event=net!==0n||Object.keys(items).length>0;
 source=bucket(source);now=Math.max(now,a.lastAt);a.lastAt=now;
 const day=dayAt(ms?Math.max(0,now-1):now);let row=a.daily.find(x=>x.day===day);if(!row){row={day,...accounting()};a.daily.push(row);a.daily.sort((x,y)=>x.day-y.day);if(a.daily.length>90)a.daily.splice(0,a.daily.length-90);}
 increment(a.totals,net,items,ms,event);increment(row,net,items,ms,event);a.sources[source]??=accounting();increment(a.sources[source],net,items,ms,event);
 if(before.planId){let p=a.plans.find(x=>x.id===before.planId);if(!p){p={id:before.planId,...accounting()};a.plans.push(p);if(a.plans.length>40)a.plans.shift();}increment(p,net,items,ms,event);}
 const levels=buildingLevels(c),buildingChanges={};for(const [id,level] of Object.entries(levels)){
  const b=a.buildings[id]??={observedSince:now,observedMs:0,initialLevel:before.levels?.[id]||0,level:before.levels?.[id]||0,upgrades:0};
  if((before.levels?.[id]||0)>0)b.observedMs=add(b.observedMs,ms);if(level!==b.level)buildingChanges[id]={from:b.level,to:level};b.upgrades=add(b.upgrades,Math.max(0,level-b.level));b.level=level;
 }
 if(event){need(a.serial<Number.MAX_SAFE_INTEGER,'Sổ thu chi đã đạt giới hạn an toàn.');a.events.unshift({id:++a.serial,at:now,source,net:String(net),items,planId:before.planId||null,label:String(label||ECONOMY_SOURCES[source]).slice(0,120),...(Object.keys(buildingChanges).length?{buildings:buildingChanges}:{})});if(a.events.length>160)a.events.length=160;}
 updateChallenges(c,before,items,now);return event;
}
export function startEconomicChallenge(c,{kind,recipe='',target=1,hours=24},now=c.lastAt){
 need(['self','capital'].includes(kind)&&integer(target,1,kind==='self'?20:1000000)&&integer(hours,1,168)&&validTime(now)&&validTime(now+hours*3600000),'Thiết lập thử thách kinh tế không hợp lệ.');
 if(kind==='self')need(own(RECIPES,recipe)&&RECIPES[recipe].type==='stack'&&c.trades.learned[recipe],'Chọn công thức tạo vật phẩm đã học.');
 const a=enableEconomyObservation(c,now);need(!a.challenges.some(x=>x.status==='running'&&x.kind===kind),'Loại thử thách này đang chạy.');need(a.challengeSerial<Number.MAX_SAFE_INTEGER,'Đã đạt giới hạn thử thách.');
 if(a.challenges.length>=12){const i=a.challenges.findIndex(x=>x.status!=='running');need(i>=0,'Đã đủ thử thách.');a.challenges.splice(i,1);}
 const g={id:'economy'+(++a.challengeSerial),kind,recipe,target,status:'running',startedAt:now,deadline:now+hours*3600000,completedAt:0,openingCash:c.stones,openingValue:economicAssetValue(c).total,produced:0,certified:{},jobs:{},fields:{},reason:kind==='self'?'Tự thu thập vật liệu mới rồi chế tác; vật tư cũ và mua ngoài không được chứng nhận.':'Tiền mặt và tổng vốn tham chiếu phải cùng tăng đủ mức đích; hoàn ký quỹ không được tính lợi nhuận.'};a.challenges.push(g);return structuredClone(g);
}
export function cancelEconomicChallenge(c,id,now=c.lastAt){const a=c.phamGioi?.resources?.economy,g=a?.challenges.find(x=>x.id===id);need(validTime(now)&&g?.status==='running','Thử thách không đang chạy.');g.status='cancelled';g.reason='Đã kết thúc theo yêu cầu; mọi tài sản và mẻ đang làm giữ nguyên.';return structuredClone(g);}
export function economyAuditView(c){
 const a=c.phamGioi?.resources?.economy;if(!a)return {enabled:false,sources:[],daily:[],events:[],buildings:[],plans:[],challenges:[],note:'Bật ghi sổ để quan sát từ thời điểm này. Không dựng lại lịch sử cũ.'};
 const describe=x=>({...structuredClone(x),net:String(BigInt(x.income)-BigInt(x.expense)),netPerHour:x.elapsedMs>0?String((BigInt(x.income)-BigInt(x.expense))*3600000n/BigInt(x.elapsedMs)):null});
 const value=economicAssetValue(c);
 return {enabled:true,startedAt:a.startedAt,lastAt:a.lastAt,totals:describe(a.totals),sources:Object.entries(a.sources).map(([id,x])=>({id,name:ECONOMY_SOURCES[id],...describe(x)})),daily:a.daily.map(x=>({...describe(x),partial:x.day===dayAt(a.startedAt)||x.day===dayAt(a.lastAt)})),events:structuredClone(a.events),plans:a.plans.map(describe),buildings:Object.entries(a.buildings).map(([id,x])=>({id,...structuredClone(x)})),value,challenges:a.challenges.map(g=>({...structuredClone(g),cashGain:String(BigInt(c.stones)-BigInt(g.openingCash)),capitalGain:String(BigInt(value.total)-BigInt(g.openingValue)),capitalKept:BigInt(value.total)>=BigInt(g.openingValue),remainingMs:Math.max(0,g.deadline-c.lastAt)})),note:'Tổng được giữ từ lúc bật; hiển thị 160 giao dịch và 90 ngày gần nhất. Mỗi hàng là biến động ròng tại ranh giới giao dịch; nguồn quyết toán hỗn hợp không dùng để suy doanh thu gộp từng nghề. Thời gian theo dõi không suy hồi quá khứ.'};
}
