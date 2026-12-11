import {GEAR, GOODS, SLOTS, EQUIP_SLOTS} from './items.js';
import {catalog} from './trades/catalog.js';
import {RECIPES} from './trades/production.js';
import {score, saleValue, wornSlot,ownerAssignment,cleanGear} from './equipment.js';
import {STAGES} from './data.js';
import {BOSS_MARKS} from './monster-families.js';

const folded = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d');
const compare = new Intl.Collator('vi',{numeric:true}).compare;
export const bagDefaults = {search:'',cat:'all',sub:'',rarity:'',grade:'',realm:'',element:'',flags:'',source:'',minLevel:'',maxLevel:'',order:'recent',second:'name',direction:'desc',layout:'list'};
export const sortFields = {recent:'Thời điểm nhận',name:'Tên',q:'Phẩm cấp',grade:'Phẩm chất',level:'Cấp',n:'Số lượng',value:'Giá bán',power:'Sức mạnh',plus:'Cường hóa',realm:'Cảnh giới',element:'Ngũ hành',sub:'Phân loại',source:'Nguồn',favorite:'Yêu thích',locked:'Khóa',used:'Đang mặc',usable:'Dùng được'};
const gateOutputs = new Set(Object.values(catalog).filter(x=>x.kind==='break'||x.id==='bodyPill').map(x=>x.id));
let required;
function requirements(){if(required)return required;required=new Set(gateOutputs);
for(let size=-1;size!==required.size;){
 size=required.size;
 for(const r of Object.values(RECIPES))if(required.has(r.output))for(const id of Object.keys(r.input))required.add(id);
}
return required;}
export function protectedStack(c,id){
 const m=GOODS[id];
 return !m||!!(c.journey.locked[id]||favorite(c,id)||requirements().has(id)||['quest','special','treasure'].includes(m.category));
}
export function favorite(c,id){return !!(c.trades?.favorite[id]||c.journey.bagStars?.[id]);}
// The manual bag sale route uses the catalog price for every stack lot and
// saleValue for each gear UID. This projection does not include cash, escrow
// or protected holdings, and never performs a sale or initializes save data.
export function inventorySaleEstimate(c){
 const rows=[],excluded=[];let stacks=0n,gear=0n;
 for(const [id,quantity] of Object.entries(c.inventory)){
  if(!Number.isSafeInteger(quantity)||quantity<=0)continue;
  const item=Object.hasOwn(GOODS,id)?GOODS[id]:null,row={id,kind:'stack',name:item?.name||id,quantity};
  if(!item||protectedStack(c,id)){excluded.push({...row,reason:item?'protected':'unknown'});continue;}
  const unitValue=BigInt(item.price),amount=unitValue*BigInt(quantity);stacks+=amount;
  rows.push({...row,unitValue:String(unitValue),amount:String(amount)});
 }
 for(const g of c.journey.gear){
  const item=Object.hasOwn(GEAR,g.base)?GEAR[g.base]:null,row={id:g.uid,kind:'gear',name:item?.name||g.base,quantity:1};
  if(!item||!cleanGear(c,g)){excluded.push({...row,reason:item?'protected':'unknown'});continue;}
  const amount=BigInt(saleValue(g));gear+=amount;rows.push({...row,unitValue:String(amount),amount:String(amount)});
 }
 return {total:String(stacks+gear),stacks:String(stacks),gear:String(gear),rows,excluded,note:'Theo giá bán tại Túi đồ; các lô phẩm chất và đan văn dùng cùng đơn giá tại đây. Vật phẩm đang dùng, khóa, yêu thích hoặc được bảo vệ được loại riêng. Đây là ước tính, không cộng linh thạch vào số dư; giá Thương hội có thể khác.'};
}
export function markItem(c,id,flag,on){
 const g=c.journey.gear.find(x=>x.uid===id);
 if(!g&&(!Object.hasOwn(GOODS,id)||!c.inventory[id]))return;
 if(flag==='locked'){if(g)g.locked=on;else c.journey.locked[id]=on;return}
 const map=flag==='favorite'&&catalog[id]?c.trades.favorite:flag==='favorite'?(c.journey.bagStars??={}):(c.journey.bagPins??={});
 if(on)map[id]=true;else delete map[id];
}
export function bagRows(c){
 const j=c.journey,rows=[];
 for(const [id,n] of Object.entries(c.inventory)){
  const m=GOODS[id],x=catalog[id];if(!m||!n)continue;
  const grades=Object.entries(c.trades?.qualities[id]||{}).map(([q,count])=>[Number(q),count]);
  const plain=n-grades.reduce((a,v)=>a+v[1],0);
  if(plain>0)grades.unshift([-1,plain]);
  const lots=[];
  for(const [grade,n] of grades){
   const marked=Object.entries(c.trades?.marks?.[id]?.[grade]||{});const plain=n-marked.reduce((a,[,v])=>a+v,0);
   if(plain>0)lots.push([grade,plain,null]);for(const [mark,count] of marked)lots.push([grade,count,Number(mark)]);
  }
  for(const [grade,quantity,mark] of lots){
   rows.push({id,key:grade<0?id:id+'@'+grade+(mark===null?'':'@'+mark),mark,name:m.name,n:quantity,q:m.rarity,grade,level:(x?.stage||0)+1,realm:STAGES[x?.stage||0].realm,type:m.category,sub:x?.kind||x?.category||m.effect||m.category,icon:m.icon||'layers',element:x?.element||'',value:m.price,power:0,plus:0,at:j.received[id]?.at||c.createdAt,source:j.received[id]?.source||'Hành trang ban đầu',locked:!!j.locked[id],usable:!!m.effect&&c.stage>=(x?.stage||0)&&!j.locked[id],used:false});
  }
 }
 for(const g of j.gear){const m=GEAR[g.base],ws=wornSlot(c,g.uid),assigned=ownerAssignment(c,g.uid);rows.push({id:g.uid,key:g.uid,name:m.name+(g.plus?' +'+g.plus:'')+(g.bossMark?' · '+BOSS_MARKS[g.bossMark.role].name:''),n:1,q:g.rarity,grade:g.crafted?g.rarity:-1,level:g.level,realm:STAGES[m.stage].realm,type:m.slot==='relic'?'relic':'gear',sub:SLOTS[m.slot]||m.kind,slotName:ws?EQUIP_SLOTS[ws]?.name||'':assigned?assigned.owner+' · '+assigned.slot:'',element:c.trades?.relic?.uid===g.uid?c.trades.relic.element:(catalog[g.artisan?.gem]?.element||m.element||''),icon:m.icon,power:score(g),value:saleValue(g),plus:g.plus,source:g.source,at:g.at,used:!!assigned,locked:g.locked,usable:c.stage>=m.stage&&(!m.ownerType||m.ownerType==='character')});}
 for(const x of rows){x.favorite=favorite(c,x.id);x.pin=!!j.bagPins?.[x.id];x.fresh=c.lastAt-x.at<=300000;}
 return rows;
}
export function queryBag(rows,settings={}){
 const p={...bagDefaults,...settings},needle=folded(p.search),source=folded(p.source);
 const result=rows.filter(x=>(p.cat==='all'||!p.cat||x.type===p.cat)&&(!p.sub||folded(x.sub).includes(folded(p.sub)))&&(!p.flags||p.flags.split(',').every(k=>x[k]))&&['rarity','grade','realm','element'].every(k=>p[k]===''||String(x[k==='rarity'?'q':k])===String(p[k]))&&(!p.minLevel||x.level>=Number(p.minLevel))&&(!p.maxLevel||x.level<=Number(p.maxLevel))&&folded(x.source).includes(source)&&(!needle||folded([x.name,x.id,x.sub,x.source].join(' ')).includes(needle)));
 function cmp(a,b,key){const k=key==='recent'?'at':key==='quality'?'q':key==='amount'?'n':key;return typeof a[k]==='string'?compare(a[k],b[k]):Number(a[k]||0)-Number(b[k]||0)}
 return result.sort((a,b)=>Number(b.pin)-Number(a.pin)||(p.direction==='asc'?1:-1)*cmp(a,b,p.order)||cmp(a,b,p.second)||compare(a.key,b.key));
}

// A receipt binds the preview to an exact grade and alchemy mark. Plain,
// unmarked and marked stacks have independent balances in the existing save.
export function lotQuantity(c,{id,grade,mark}){
 const grades=c.trades.qualities[id]||{},marks=c.trades.marks[id]?.[grade]||{};
 if(grade<0)return (c.inventory[id]||0)-Object.values(grades).reduce((a,n)=>a+n,0);
 if(mark!=null)return marks[mark]||0;
 return (grades[grade]||0)-Object.values(marks).reduce((a,n)=>a+n,0);
}
export function sellLots(c,entries){
 const seen=new Set();let total=0n;
 for(const x of entries){
  const key=JSON.stringify([x.id,x.grade,x.mark??null]);
  if(seen.has(key)||protectedStack(c,x.id)||!Number.isInteger(x.grade)||x.grade < -1||x.grade>5||x.mark!=null&&(!Number.isInteger(x.mark)||x.mark<0||x.mark>9||x.grade<0)||!Number.isSafeInteger(x.n)||x.n<1||lotQuantity(c,x)!==x.n||x.amount!==x.n*GOODS[x.id].price)throw Error('Lô hàng đã thay đổi. Hãy xác nhận lại.');
  seen.add(key);total+=BigInt(x.amount);
 }
 for(const {id,grade,mark,n} of entries){
  c.inventory[id]-=n;
  if(grade<0)continue;
  const grades=c.trades.qualities[id],byGrade=c.trades.marks[id];
  grades[grade]-=n;if(!grades[grade])delete grades[grade];
  if(!Object.keys(grades).length)delete c.trades.qualities[id];
  if(mark!=null){delete byGrade[grade][mark];if(!Object.keys(byGrade[grade]).length)delete byGrade[grade];if(!Object.keys(byGrade).length)delete c.trades.marks[id]}
 }
 c.stones=String(BigInt(c.stones)+total);return total;
}
