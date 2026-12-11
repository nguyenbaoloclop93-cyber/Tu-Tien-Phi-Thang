import {GEAR,GOODS,EQUIP_SLOTS} from '../items.js';
import * as equipment from '../equipment.js';
import {resourceCostReason} from '../pham-gioi/resources.js';
import {take} from '../trades/state.js';
import {upgradeDiscount} from './economy.js';
import {seedCompanionDevelopment} from './companion-development.js';
import {log} from '../adventure.js';
import {normalizeVitals} from '../stats.js';
import {OWNER_SLOT_DEFS,PROFESSION_TOOL_SLOTS,PROFESSION_TOOL_DESIGNS,OWNER_UPGRADE_TYPES} from './owner-catalog.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o||{},k),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const need=(v,m)=>{if(!v)throw Error(m)},text=(v,n=160)=>typeof v==='string'&&v.length>0&&v.length<=n&&!/[\u0000-\u001f]/.test(v);
const realm=c=>c.stage?1+Math.floor((c.stage-1)/4):0;
export const newOwnerEquipment=()=>({version:1,revision:0,loadouts:{},receipts:[]});
const snapshot=c=>c.ownerEquipment||newOwnerEquipment();
export function ownerIdentity(key){
 if(key==='character')return {type:'character',id:'character'};
 if(!text(key))return null;const parts=key.split('/');
 return parts.length===2&&parts[1]&&(own(OWNER_SLOT_DEFS,parts[0])||parts[0]==='profession')?{type:parts[0],id:parts[1]}:null;
}
export function ownerExists(c,key){
 const o=ownerIdentity(key);if(!o)return false;
 if(o.type==='character')return true;
 if(o.type==='profession')return own(PROFESSION_TOOL_DESIGNS,o.id)&&!!c.trades?.jobs?.[o.id];
 if(o.type==='spirit')return c.systems?.spirit?.unlocked?.[o.id]===true;
 const field={pet:'pets',puppet:'puppets',artifact:'artifacts',formation:'formations'}[o.type];
 return !!c.companions?.[field]?.[o.id];
}
export function ownerSlotDefinitions(key){
 const o=ownerIdentity(key);if(!o)return {};
 if(o.type==='character')return Object.fromEntries(Object.entries(EQUIP_SLOTS).map(([id,s])=>[id,s.name]));
 if(o.type==='profession')return PROFESSION_TOOL_SLOTS;
 return Object.fromEntries(Object.entries(OWNER_SLOT_DEFS[o.type]).map(([id,[name]])=>[id,name]));
}
export function ownerLoadout(c,key='character'){return key==='character'?(c.journey?.equipped||{}):snapshot(c).loadouts[key]||{}}
export function ownerAssignment(c,uid){
 for(const [slot,id] of Object.entries(c.journey?.equipped||{}))if(id===uid)return {owner:'character',slot};
 for(const [owner,slots] of Object.entries(c.ownerEquipment?.loadouts||{}))for(const [slot,id] of Object.entries(slots))if(id===uid)return {owner,slot};
 return null;
}
function ownerRealm(c,key){
 const o=ownerIdentity(key),hero=realm(c);if(o.type==='character')return hero;
 const level=o.type==='pet'?(c.companions.pets[o.id].realm+1):o.type==='puppet'?(c.companions.puppets[o.id].tier+1):
  o.type==='spirit'?(c.systems.spirit.levels[o.id]||1):o.type==='artifact'?Math.ceil(c.companions.artifacts[o.id].level/3):
  o.type==='formation'?c.companions.formations[o.id]:(c.trades.jobs[o.id].tool+1);
 return Math.min(hero,level);
}
export function ownerCompatible(c,key,g,slot){
 if(!ownerExists(c,key)||!g||!own(GEAR,g.base))return false;
 const o=ownerIdentity(key),p=GEAR[g.base];
 if(o.type==='character')return (!p.ownerType||p.ownerType==='character')&&EQUIP_SLOTS[slot]?.slot===p.slot&&c.stage>=p.stage;
 return p.ownerType===o.type&&p.ownerSlot===slot&&own(ownerSlotDefinitions(key),slot)&&
  (o.type!=='profession'||p.profession===o.id)&&p.realmGate<=ownerRealm(c,key)&&c.stage>=p.stage;
}
export function applyGearUpgrades(g,values){
 const out={...values};
 for(const [type,level] of Object.entries(g.ownerUpgrades?.levels||{})){
  const d=OWNER_UPGRADE_TYPES[type];if(!d?.stat)continue;
  if(d.mul)out[d.stat]=(out[d.stat]||0)*(1+d.mul*level);
  if(d.per)out[d.stat]=(out[d.stat]||0)+d.per*level;
 }
 return out;
}
export function ownerEquipmentValues(c,type,id,base={}){
 const key=type==='character'?'character':type+'/'+id,out={};
 for(const uid of Object.values(ownerLoadout(c,key))){
  const g=equipment.findGear(c,uid);if(!g)continue;const p=GEAR[g.base];
  for(const [stat,value] of Object.entries(equipment.gearValues(g)))out[stat]=(out[stat]||0)+value;
  const scale=1+g.rarity*.05+g.plus*.01+(g.refine||0)*.005;
  for(const [stat,mult] of Object.entries(p.ownerBonuses||{}))out[stat]=(out[stat]||0)+(base[stat]||0)*Math.min(.25,mult*scale);
 }
 return out;
}
export function ownerExtraStats(c,key='character'){
 const rows=[];
 for(const uid of Object.values(ownerLoadout(c,key))){
  const g=equipment.findGear(c,uid);if(!g)continue;const p=GEAR[g.base];
  const advanced=Math.min(.15,Object.values(g.ownerUpgrades?.levels||{}).reduce((sum,n)=>sum+n,0)*.002);
  const scale=1+g.rarity*.05+g.plus*.006+(g.refine||0)*.004+advanced;
  for(const [statId,value] of Object.entries(p.extraStats||{}))rows.push({sourceId:'gear:'+uid+':'+statId,targetId:key,statId,operation:'add',value:value*scale,scope:'permanent',origin:'master'});
 }
 return rows;
}
export function ownerSetBonuses(c,values){
 const sets={};for(const uid of Object.values(c.journey?.equipped||{})){const g=equipment.findGear(c,uid),p=g&&GEAR[g.base];if(p?.setId){const s=sets[p.setId]??={group:p.group,count:0};s.count++;}}
 const highest={};for(const [id,s] of Object.entries(sets)){const tier=s.count>=6?3:s.count>=4?2:s.count>=2?1:0;if(tier>(highest[s.group]?.tier||0))highest[s.group]={id,tier};}
 const out={},multipliers=[0,.01,.025,.045];
 for(const [group,s] of Object.entries(highest))for(const stat of group==='offense'?['atk']:group==='defense'?['hp','def']:['mana'])out[stat]=(out[stat]||0)+(values[stat]||0)*multipliers[s.tier];
 return {values:out,sets:highest};
}
function validGearUpgrades(g){
 const s=g.ownerUpgrades;if(s===undefined)return true;
 return obj(s)&&s.version===1&&obj(s.levels)&&Object.keys(s.levels).length<=8&&Object.entries(s.levels).every(([key,level])=>OWNER_UPGRADE_TYPES[key]?.stat&&int(level,0,OWNER_UPGRADE_TYPES[key].max));
}
export function validOwnerEquipment(c){
 if(!c.journey?.gear?.every(validGearUpgrades))return false;
 const s=c.ownerEquipment;if(s===undefined)return true;
 if(!obj(s)||s.version!==1||!int(s.revision)||!obj(s.loadouts)||Object.keys(s.loadouts).length>200||!Array.isArray(s.receipts)||s.receipts.length>48)return false;
 const used=new Set(Object.values(c.journey.equipped));
 for(const [owner,slots] of Object.entries(s.loadouts)){
  if(owner==='character'||!ownerExists(c,owner)||!obj(slots)||Object.keys(slots).length>6)return false;
  for(const [slot,uid] of Object.entries(slots)){
   const g=c.journey.gear.find(x=>x.uid===uid);if(used.has(uid)||!ownerCompatible(c,owner,g,slot))return false;used.add(uid);
  }
 }
 return new Set(s.receipts.map(r=>r?.id)).size===s.receipts.length&&s.receipts.every(r=>obj(r)&&text(r.id,100)&&text(r.signature,100000)&&int(r.revision,1,s.revision)&&obj(r.result)&&r.result.ok===true);
}
function protectedGear(c,g){return !g||g.locked||g.protected||c.journey.bagStars?.[g.uid]||c.trades?.relic?.uid===g.uid||g.rerollCandidate}
function levels(g){return g.ownerUpgrades?.levels||{}}
function nextCost(c,g,type){const d=OWNER_UPGRADE_TYPES[type],lv=levels(g)[type]||0;return Math.max(1,Math.ceil(d.baseCost*(lv+1)**1.5*(1+(GEAR[g.base].realmGate||1)*.12)*(1-upgradeDiscount(c))));}
export function ownerUpgradeQuote(c,owner,uid,type,params={}){
 need(ownerExists(c,owner)&&own(OWNER_UPGRADE_TYPES,type),'Chủ thể hoặc cách nâng cấp không hợp lệ.');
 const g=equipment.findGear(c,uid),d=OWNER_UPGRADE_TYPES[type];need(g&&!protectedGear(c,g)&&!c.battle,'Kết thúc trận và chọn trang bị không bị bảo vệ.');
 const assigned=ownerAssignment(c,uid);need(!assigned||assigned.owner===owner,'Trang bị thuộc chủ thể khác.');
 need((GEAR[g.base].ownerType||'character')===ownerIdentity(owner).type,'Trang bị không tương thích chủ thể.');
 let stones=0,cost={},level=0,details={};
 if(type==='enhance'){need(g.plus<50,'Đã đạt +50.');const q=equipment.upgradeInfo(c,g);stones=q.stones;cost=q.cost;level=g.plus;details.chance=q.chance;}
 else if(type==='refine'){need((g.refine||0)<25,'Đã đạt 25 sao.');const q=equipment.refineInfo(c,g);stones=q.stones;cost=q.cost;level=g.refine||0;details.chance=q.chance;}
 else if(type==='temper'){const q=equipment.temperInfo(c,g);stones=q.stones;cost=q.cost;}
 else if(type==='socket'){need(own(equipment.GEMS,params.gemId)&&int(params.slotIdx,0,2)&&!g.gems?.[params.slotIdx],'Chọn loại ngọc và ô còn trống.');const q=equipment.socketCost(1);stones=q.stones;cost={mat01:q.mat01};}
 else if(type==='gemUpgrade'){const gm=g.gems?.[params.slotIdx];need(int(params.slotIdx,0,2)&&gm&&gm.tier<5,'Chọn ngọc chưa đạt cấp 5.');const q=equipment.socketCost(gm.tier+1);stones=q.stones;cost={mat01:q.mat01};level=gm.tier;}
 else if(type==='fuse'){
  need(g.rarity<9&&Array.isArray(params.donors)&&params.donors.length===2&&new Set([uid,...params.donors]).size===3,'Cần đúng hai vật hiến khác nhau.');
  for(const donorId of params.donors){const donor=equipment.findGear(c,donorId);need(donor&&!protectedGear(c,donor)&&!ownerAssignment(c,donorId)&&!equipment.buildProtectedGear(c,donorId)&&GEAR[donor.base].slot===GEAR[g.base].slot&&donor.rarity===g.rarity,'Vật hiến không đúng loại/phẩm, đang được dùng hoặc được giữ trong cấu hình.');}
  const q=equipment.fuseInfo(c,g);stones=q.stones;cost=q.cost;level=g.rarity;
 }else if(type==='inherit'){
  const donor=equipment.findGear(c,params.donor);need(donor&&donor!==g&&!protectedGear(c,donor)&&!ownerAssignment(c,donor.uid)&&!equipment.buildProtectedGear(c,donor.uid)&&GEAR[donor.base].slot===GEAR[g.base].slot&&GEAR[donor.base].stage<=GEAR[g.base].stage,'Vật truyền thừa phải rời, cùng ô, không vượt cảnh giới nhận và không được giữ trong cấu hình.');
  need(donor.plus>g.plus||(donor.refine||0)>(g.refine||0)||Object.entries(levels(donor)).some(([key,v])=>v>(levels(g)[key]||0)),'Vật nguồn không có tiến trình cao hơn.');
  stones=Math.ceil(50*(1+Math.max(donor.plus,donor.refine||0))**1.5);cost={mat01:4,mat20:1};details.donor=donor.uid;
 }else if(type==='repair'){
  need(g.condition&&g.condition.left<g.condition.max,'Trang bị chưa cần sửa.');stones=5;cost={mat01:1};level=g.condition.left;
 }else{
  level=levels(g)[type]||0;need(level<d.max,'Đã đạt giới hạn '+d.name+'.');stones=nextCost(c,g,type);cost={mat01:1+Math.floor(level/4)};if(level>=5)cost.mat20=1;
 }
 const reason=resourceCostReason(c,String(stones),cost);
 const token=JSON.stringify([owner,uid,type,params,g,c.stones,Object.fromEntries(Object.keys(cost).map(id=>[id,c.inventory[id]||0])),c.ownerEquipment?.revision||0]);
 return {owner,uid,type,name:d.name,level,next:level+1,stones,cost,available:!reason,reason,token,safe:d.safe,...details};
}
export function ownerUpgradeCandidates(c,group='all'){
 const allowed=owner=>group==='all'||group==='equipment'&&owner==='character'||group==='professions'&&owner.startsWith('profession/')||group==='companions'&&owner!=='character'&&!owner.startsWith('profession/');
 const owners=['character',...Object.keys(c.ownerEquipment?.loadouts||{})],candidates=[];
 for(const owner of owners.filter(allowed))for(const uid of Object.values(ownerLoadout(c,owner)))for(const [type,definition] of Object.entries(OWNER_UPGRADE_TYPES)){
  if(!definition.safe||['gemUpgrade','repair'].includes(type))continue;
  try{const q=ownerUpgradeQuote(c,owner,uid,type);if(!q.available)continue;
   candidates.push({id:'owner:'+owner+':'+uid+':'+type,owner,uid,type,label:q.name+' '+GEAR[equipment.findGear(c,uid).base].name,
    cost:{stones:String(q.stones),items:{...q.cost}},expectedRevision:snapshot(c).revision,request:{op:'upgrade',owner,uid,type,token:q.token},chance:q.chance??1});
  }catch{}
 }
 return candidates.sort((a,b)=>a.id.localeCompare(b.id));
}
export function ownerGearCommand(c,params,transactionId,expectedRevision,now=c.lastAt){
 need(obj(params)&&text(transactionId,100)&&int(expectedRevision)&&int(now,0,8640000000000000),'Thiếu mã thao tác, revision hoặc thời gian hợp lệ.');
 need(validOwnerEquipment(c),'Dữ liệu trang bị chủ thể không hợp lệ.');
 const prior=snapshot(c).receipts.find(r=>r.id===transactionId),signature=JSON.stringify(params);
 if(prior){need(prior.signature===signature,'Mã giao dịch đã dùng cho thao tác khác.');return {...structuredClone(prior.result),replayed:true};}
 need(snapshot(c).revision===expectedRevision&&expectedRevision<Number.MAX_SAFE_INTEGER,'Trang bị vừa thay đổi. Hãy xem lại.');
 need(!c.battle,'Chỉ thay đổi trang bị khi ngoài trận.');
 const draft=structuredClone(c),s=draft.ownerEquipment??=newOwnerEquipment(),owner=params.owner||'character',o=ownerIdentity(owner),g=equipment.findGear(draft,params.uid);
 need(ownerExists(draft,owner),'Chưa sở hữu chủ thể này.');
 if(params.op==='equip'){
  need(g&&!protectedGear(draft,g)&&ownerCompatible(draft,owner,g,params.slot),'Vật phẩm, cảnh giới hoặc ô chủ thể không phù hợp.');
  const assigned=ownerAssignment(draft,g.uid);need(!assigned||assigned.owner===owner,'Hãy tháo vật phẩm khỏi chủ thể hiện tại trước.');
  if(owner==='character')equipment.equip(draft,g.uid,false,params.slot);
  else{const loadout=s.loadouts[owner]??={};if(assigned)delete loadout[assigned.slot];loadout[params.slot]=g.uid;if(o.type!=='profession')seedCompanionDevelopment(draft,o.type,o.id);}
 }else if(params.op==='unequip'){
  need(own(ownerSlotDefinitions(owner),params.slot),'Ô không hợp lệ.');
  if(owner==='character')equipment.unequipSlot(draft,params.slot);else{need(s.loadouts[owner]?.[params.slot],'Ô đang trống.');delete s.loadouts[owner][params.slot];}
 }else if(params.op==='upgrade'){
  const p={...params.options};delete p.token;const q=ownerUpgradeQuote(draft,owner,params.uid,params.type,p);
  need(params.token===q.token,'Dự toán nâng cấp đã thay đổi.');need(q.available,q.reason);
  if(params.type==='enhance')equipment.enhance(draft,g.uid,g.plus,now);
  else if(params.type==='refine')equipment.refineGear(draft,g.uid,now);
  else if(params.type==='temper')equipment.temperGear(draft,g.uid,null,now);
  else if(params.type==='socket')equipment.socketGem(draft,g.uid,p.slotIdx,p.gemId,1,now);
  else if(params.type==='gemUpgrade')equipment.upgradeSocketGem(draft,g.uid,p.slotIdx,now);
  else if(params.type==='fuse')equipment.fuseGear(draft,g.uid,p.donors,now);
  else{
   draft.stones=String(BigInt(draft.stones)-BigInt(q.stones));for(const [id,n] of Object.entries(q.cost))take(draft,id,n);
   if(params.type==='repair')g.condition.left=g.condition.max;
   else if(params.type==='inherit'){
    const donor=equipment.findGear(draft,p.donor);g.plus=Math.max(g.plus,donor.plus);g.refine=Math.max(g.refine||0,donor.refine||0);
    const target=g.ownerUpgrades??={version:1,levels:{}};for(const [key,value] of Object.entries(levels(donor)))target.levels[key]=Math.max(target.levels[key]||0,value);
    donor.plus=0;donor.refine=0;if(donor.ownerUpgrades)donor.ownerUpgrades.levels={};
    draft.journey.bestPlus=Math.max(draft.journey.bestPlus,g.plus);
   }else{const upgrades=g.ownerUpgrades??={version:1,levels:{}};upgrades.levels[params.type]=q.next;}
  }
 }else throw Error('Thao tác trang bị chủ thể không hợp lệ.');
 normalizeVitals(draft);
 const result={ok:true,operation:params.op,owner,uid:params.uid||null,revision:++s.revision,stonesDelta:String(BigInt(draft.stones)-BigInt(c.stones)),itemsDelta:Object.fromEntries(Object.keys(draft.inventory).filter(id=>draft.inventory[id]!==c.inventory[id]).map(id=>[id,(draft.inventory[id]||0)-(c.inventory[id]||0)]))};
 s.receipts.push({id:transactionId,signature,revision:s.revision,result:structuredClone(result)});if(s.receipts.length>48)s.receipts.shift();
 need(validOwnerEquipment(draft),'Thao tác tạo trang bị chủ thể không hợp lệ.');
 log(draft,'gear',params.op==='upgrade'?'Đã '+OWNER_UPGRADE_TYPES[params.type].name.toLowerCase()+' '+GEAR[g.base].name+'.':'Đã cập nhật trang bị '+(o.type==='character'?'nhân vật':owner)+'.',now);
 Object.assign(c,draft);return result;
}
