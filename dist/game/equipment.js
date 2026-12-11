import {favorite,protectedStack} from './bag.js';
import {take} from './trades/state.js';
import {craftedStats} from './trades/artisan.js';
import {GEAR,GOODS,SLOTS,EQUIP_SLOTS,slotsOf,RARITIES} from './items.js';
import {difficulty} from './data.js';
import {rng,log,clip,BALANCE} from './adventure.js';
import {snapshotGearOperation,recordGearOperation,observeGearAcquisition} from './pham-gioi/equipment-observations.js';
import {ownerAssignment,applyGearUpgrades,ownerSetBonuses,ownerExtraStats} from './site-master/owner-equipment.js';
import {professionBonus,upgradeDiscount} from './site-master/economy.js';
import {hasLiveBattle,refreshBattlePlayer} from './stats.js';
export {ownerEquipmentValues,ownerAssignment,ownerGearCommand,ownerUpgradeQuote,ownerLoadout,ownerSlotDefinitions,validOwnerEquipment} from './site-master/owner-equipment.js';
export const equipmentExtraStats=(c,ownerId='character')=>ownerExtraStats(c,ownerId);

export const GEMS = Object.freeze({
 ruby:     {id:'ruby',    name:'Hỏa Diệm Ngọc',   color:'red',    perTier:{atk:4, critDamage:.015}, desc:'Tăng Công kích và Sát thương bạo kích.'},
 sapphire: {id:'sapphire',name:'Bích Hải Ngọc',   color:'blue',   perTier:{mana:14, accuracy:.01}, desc:'Tăng Linh lực và Chính xác.'},
 jadeGem:  {id:'jadeGem', name:'Thanh Linh Ngọc',  color:'jade',   perTier:{hp:26, regen:1}, desc:'Tăng Sinh mệnh và Hồi phục.'},
 amber:    {id:'amber',   name:'Huyền Hoàng Ngọc', color:'gold',   perTier:{def:3, resist:.008}, desc:'Tăng Phòng ngự và Kháng sát thương.'},
 amethyst: {id:'amethyst',name:'Tử Tinh Ngọc',    color:'purple', perTier:{crit:.01, pierce:.01}, desc:'Tăng Bạo kích và Xuyên giáp.'},
 obsidian: {id:'obsidian',name:'U Minh Ngọc',     color:'purple', perTier:{speed:2, leech:.006}, desc:'Tăng Tốc độ và Hút máu.'}
});

import {bagEnabled,bagSpaceRemaining,ensurePurchaseRoom,parkLoot,receivePurchaseStack} from './bag-space.js';
import {BOSS_MARKS} from './monster-families.js';
const TEMPER_POOL=['crit','pierce','accuracy','statusResist','leech','dodge','elemental','critDamage','resist'];
const PERCENT_FLAT_CHECK=new Set(['hp','mana','atk','def','speed','regen']);

export const findGear=(c,id)=>c.journey.gear.find(g=>g.uid===id);
export const wornSlot=(c,uid)=>Object.keys(c.journey?.equipped||{}).find(k=>c.journey.equipped[k]===uid)||null;
export const worn=(c,g)=>!!g&&Object.values(c.journey?.equipped||{}).includes(g.uid);
export const availableGear=c=>bagEnabled(c)?bagSpaceRemaining(c):BALANCE.gearLimit-c.journey.gear.length;
// Inactive saved builds retain their gear too; destructive paths share this union.
export const buildProtectedGear=(c,uid)=>(c.dao?.builds||[]).some(b=>Object.values(b.gear||{}).includes(uid));
export const cleanGear=(c,g)=>!!g&&!favorite(c,g.uid)&&!g.locked&&!ownerAssignment(c,g.uid)&&!g.protected&&c.trades?.relic?.uid!==g.uid&&!buildProtectedGear(c,g.uid);
export function gearValues(g,plus=g.plus,refine=(g.refine||0)){
 const data=GEAR[g.base];
 const qScale=BALANCE.qualityScale[g.rarity]||1;
 const scale=qScale*(1+plus*.075)*(1+refine*.04);
 const out={};
 const condition=g.condition?.left===0?.85:1;
 for(const [k,v] of Object.entries(data.base))out[k]=v*scale*condition;
 for(const [k,v] of Object.entries(g.affix))out[k]=(out[k]||0)+v;
 if(Array.isArray(g.gems)){
  for(const gm of g.gems){
   const spec=GEMS[gm?.id];if(!spec)continue;
   const mult=gm.tier||1;
   for(const [k,v] of Object.entries(spec.perTier))out[k]=(out[k]||0)+v*mult;
  }
 }
 for(const [k,v] of Object.entries(craftedStats(g)))out[k]=(out[k]||0)+v;
 const mark=BOSS_MARKS[g.bossMark?.role];
 if(mark)out[mark.stat]=(out[mark.stat]||0)+mark.value;
 return applyGearUpgrades(g,out);
}
export function makeGear(c,base,rarity,source,t,randomState=c,{park=false}={}){const spec=GEAR[base];if(!spec)throw Error('Mẫu trang bị không tồn tại.');const j=c.journey,affix={};
 const keys=['crit','pierce','accuracy','statusResist','leech'];if(rarity>0){const k=keys[Math.floor(rng(randomState)*keys.length)];affix[k]=Math.round((.01+.008*rarity+rng(randomState)*.015)*1000)/1000}
 const g={uid:'g'+(++j.serial),base,rarity,level:spec.stage+1,plus:0,affix,locked:false,protected:false,source,at:t};
 if(spec.ownerType)g.condition={max:100,left:100};
 if(park)parkLoot(c,{kind:'gear',gear:g});else j.gear.push(g);
 j.bestRarity=Math.max(j.bestRarity,rarity);if(rarity>=2){j.latestRare=spec.name;log(c,'item','Nhận trang bị hiếm · '+spec.name+'.',t)}
 if(c.phamGioi?.equipment?.dropFilter?.enabled){const wornGear=findGear(c,j.equipped[spec.slot]);observeGearAcquisition(c,g,gearValues(g),wornGear?gearValues(wornGear):{});}
 return g
}
export function equip(c,uid,remove=false,slotKey=null){
 if(c.battle&&!hasLiveBattle(c))throw Error('Trận này chưa hỗ trợ thay trang bị.');
 const g=findGear(c,uid);if(!g||c.stage<GEAR[g.base].stage)throw Error('Chưa đạt cảnh giới sử dụng.');
 if(GEAR[g.base].ownerType&&GEAR[g.base].ownerType!=='character'||ownerAssignment(c,uid)?.owner&&ownerAssignment(c,uid).owner!=='character')throw Error('Trang bị thuộc một chủ thể khác.');
 const baseSlot=GEAR[g.base].slot,current=wornSlot(c,uid);
 if(remove){if(current){delete c.journey.equipped[current];refreshBattlePlayer(c);log(c,'gear','Tháo '+GEAR[g.base].name+'.',c.lastAt)}return}
 if(slotKey!==null&&EQUIP_SLOTS[slotKey]?.slot!==baseSlot)throw Error('Ô trang bị không phù hợp.');
 if(current&&slotKey===null)return;
 const pool=slotsOf(baseSlot);
 const target=slotKey||pool.find(k=>!c.journey.equipped[k])||pool.slice().sort((a,b)=>{
  const ga=findGear(c,c.journey.equipped[a]),gb=findGear(c,c.journey.equipped[b]);
  return (ga?score(ga):-1)-(gb?score(gb):-1);
 })[0];
 if(current===target)return;
 if(current){const displaced=c.journey.equipped[target];if(displaced)c.journey.equipped[current]=displaced;else delete c.journey.equipped[current]}
 c.journey.equipped[target]=uid;
 refreshBattlePlayer(c);
 log(c,'gear','Trang bị '+GEAR[g.base].name+' ('+EQUIP_SLOTS[target].name+').',c.lastAt);
}
export function unequipSlot(c,slotKey){
 if(c.battle&&!hasLiveBattle(c))throw Error('Trận này chưa hỗ trợ thay trang bị.');
 const uid=c.journey.equipped[slotKey];if(!uid)return;
 const g=findGear(c,uid);delete c.journey.equipped[slotKey];
 refreshBattlePlayer(c);
 log(c,'gear','Tháo '+(g?GEAR[g.base].name:EQUIP_SLOTS[slotKey]?.name||slotKey)+'.',c.lastAt);
}
export function unequipAll(c){
 if(c.battle)throw Error('Chỉ đổi trang bị ngoài trận.');
 if(!Object.keys(c.journey.equipped).length)return;
 c.journey.equipped={};
 log(c,'gear','Tháo toàn bộ trang bị đang mặc.',c.lastAt);
}
export function score(g){const v=gearValues(g);return Object.entries(v).reduce((a,[k,n])=>a+n*({hp:.08,mana:.12,atk:3,def:1.6,speed:1.5,regen:2}[k]??80),0)}
export function quickEquip(c,minQuality=0,slot='all'){
 if(c.battle)throw Error('Hãy kết thúc trận trước.');
 const categories=slot==='all'?Object.keys(SLOTS):Object.hasOwn(SLOTS,slot)?[slot]:EQUIP_SLOTS[slot]?[EQUIP_SLOTS[slot].slot]:[];
 for(const k of categories){
  const targetKeys=EQUIP_SLOTS[slot]&&slot!==k?[slot]:slotsOf(k);
  const used=new Set(Object.values(c.journey.equipped));
  const candidates=c.journey.gear.filter(g=>GEAR[g.base].slot===k&&g.rarity>=minQuality&&GEAR[g.base].stage<=c.stage&&!used.has(g.uid)).sort((a,b)=>score(b)-score(a));
  let idx=0;
  for(const slotKey of targetKeys){if(!c.journey.equipped[slotKey]&&candidates[idx])equip(c,candidates[idx++].uid,false,slotKey)}
  const occupied=targetKeys.filter(slotKey=>c.journey.equipped[slotKey]).sort((a,b)=>{
   const ga=findGear(c,c.journey.equipped[a]),gb=findGear(c,c.journey.equipped[b]);
   return (ga?score(ga):-1)-(gb?score(gb):-1);
  });
  for(const slotKey of occupied){
   const cand=candidates[idx];if(!cand)break;
   const old=findGear(c,c.journey.equipped[slotKey]);
   if(!old||score(cand)>score(old)){equip(c,cand.uid,false,slotKey);idx++}
  }
 }
}
export const salvageYield=(g,c=null)=>Math.floor((1+g.rarity*2+Math.floor(g.level/8)+Math.floor(g.plus/3)+Math.floor((g.refine||0)/2)+(GEAR[g.base].slot==='relic'?2:0))*(1+(c?Math.min(.3,professionBonus(c,'salvage','smith')+professionBonus(c,'recycle','appraise')):0)));
export const saleValue=g=>Math.max(1,Math.round(GEAR[g.base].price*(1+g.rarity*.3+g.plus*.1+(g.refine||0)*.08)));
export const shopPrice=id=>Object.hasOwn(GOODS,id)?GOODS[id].buy:Math.max(12,GEAR[id].price*3,(4+Math.ceil(GEAR[id].stage/8))*GOODS.mat01.price+1);
export function addStack(c,id,qty,source,t){const sum=(c.inventory[id]||0)+qty;if(!Number.isSafeInteger(sum)||sum<0)throw Error('Số lượng vật phẩm không hợp lệ.');c.inventory[id]=sum;if(qty>0)c.journey.received[id]={at:t,source}}
export function buy(c,id,count,t){if(!Number.isInteger(count)||count<1||count>99||(!Object.hasOwn(GOODS,id)&&!Object.hasOwn(GEAR,id)))throw Error('Số lượng mua không hợp lệ.');
 if(GOODS[id]&&GOODS[id].buy===null)throw Error('Vật phẩm này chỉ nhận được từ chiến đấu.');
 const expanded=bagEnabled(c),gear=Object.hasOwn(GEAR,id);
 if(gear&&(GEAR[id].stage>c.stage||!expanded&&count>availableGear(c)))throw Error('Chưa đủ cảnh giới hoặc chỗ trống trong túi.');
 const price=BigInt(shopPrice(id))*BigInt(count);
 if(BigInt(c.stones)<price)throw Error('Không đủ linh thạch.');
 ensurePurchaseRoom(c,gear?'gear':'stack',id,count);
 c.stones=String(BigInt(c.stones)-price);
 if(gear){
  for(let i=0;i<count;i++)makeGear(c,id,0,'Thương nhân',t,c,{park:expanded&&availableGear(c)<=0});
 }else if(expanded)receivePurchaseStack(c,id,count,t,'Thương nhân');
 else addStack(c,id,count,'Thương nhân',t);
 log(c,'trade','Mua '+count+' '+(GOODS[id]||GEAR[id]).name+' · −'+price+' linh thạch.',t)}
export function sellStack(c,id,count,t){if(!Object.hasOwn(GOODS,id)||!Number.isSafeInteger(count)||count<1||count>(c.inventory[id]||0)||protectedStack(c,id))throw Error('Vật phẩm đã khóa hoặc số lượng bán không hợp lệ.');const amount=BigInt(GOODS[id].price)*BigInt(count);take(c,id,count);c.stones=String(BigInt(c.stones)+amount);log(c,'trade','Bán '+count+' '+GOODS[id].name+' · +'+amount+' linh thạch.',t)}
export function dispose(c,ids,mode,t){if(!['sell','salvage'].includes(mode)||!ids.length||new Set(ids).size!==ids.length)throw Error('Hãy chọn trang bị hợp lệ.');const gears=ids.map(id=>findGear(c,id));if(gears.some(g=>!cleanGear(c,g)))throw Error('Danh sách đã thay đổi, có trang bị được bảo vệ hoặc đang mặc.');const reward=gears.reduce((n,g)=>n+(mode==='sell'?saleValue(g):salvageYield(g,c)),0);
 const observation=snapshotGearOperation(c,ids[0]);
 if(mode==='sell')c.stones=String(BigInt(c.stones)+BigInt(reward));else addStack(c,'mat01',reward,'Phân giải',t);
 const removed=new Set(ids);c.journey.gear=c.journey.gear.filter(g=>!removed.has(g.uid));log(c,mode==='sell'?'trade':'gear',(mode==='sell'?'Bán ':'Phân giải ')+ids.length+' trang bị · +'+reward+(mode==='sell'?' linh thạch.':' Cường Hóa Thạch.'),t);recordGearOperation(c,observation,mode,t,{related:ids.slice(1)});return reward}

export function upgradeInfo(c,g){
 const next=g.plus+1;
 const cost={mat01:1+Math.floor(next/3)};
 if(next>=4&&next<=15)cost['mat'+String(2+(g.level+next)%18).padStart(2,'0')]=1;
 if(next>=10)cost.mat20=1+Math.floor((next-10)/5);
 const chance=next<=15?(BALANCE.upgradeRates[Math.floor((next-1)/3)]||0):Math.max(.12,.25-Math.floor((next-15)/5)*.02);
 const baseCost=GEAR[g.base].ownerType?5*next**1.5*(1+(GEAR[g.base].realmGate||1)*.12):(2+next*3+g.level*.35)*(difficulty(c).enemy*.35+.65)*(next>15?1+(next-15)*.06:1);
 const stones=Math.max(1,Math.ceil(baseCost*(1-upgradeDiscount(c))));
 return {next,chance,stones,cost};
}

export function enhance(c,uid,expected,t=Date.now()){
 const g=findGear(c,uid);
 if(!g||g.plus!==expected||g.plus>=BALANCE.maxPlus||c.battle&&!hasLiveBattle(c))throw Error('Trang bị đã thay đổi, đạt tối đa (+50) hoặc trận này chưa hỗ trợ cường hóa.');
 const a=upgradeInfo(c,g);
 if(BigInt(c.stones)<BigInt(a.stones)||Object.entries(a.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]))throw Error('Chưa đủ linh thạch hoặc nguyên liệu khả dụng.');
 const observation=snapshotGearOperation(c,uid);
 c.stones=String(BigInt(c.stones)-BigInt(a.stones));
 for(const [k,n] of Object.entries(a.cost))c.inventory[k]-=n;
 const ok=rng(c)<a.chance;
 if(ok){g.plus++;c.journey.bestPlus=Math.max(c.journey.bestPlus,g.plus);refreshBattlePlayer(c,t)}
 log(c,'enhance',GEAR[g.base].name+' · '+(ok?'Cường hóa thành công lên +'+g.plus:'Cường hóa thất bại, giữ nguyên +'+g.plus)+'.',t);
 recordGearOperation(c,observation,'enhance',t,{successes:Number(ok)});
 return ok;
}

export function enhanceQuick(c,uid,steps=10,t=Date.now()){
 const g=findGear(c,uid);
 if(!g||c.battle&&!hasLiveBattle(c))throw Error('Không thể cường hóa nhanh lúc này.');
 const from=g.plus;
 const observation=snapshotGearOperation(c,uid);
 if(from>=BALANCE.maxPlus)throw Error('Trang bị đã đạt cường hóa tối đa (+50).');
 // The requested batch counts attempts; failures do not consume a level.
 const maxSteps=Math.max(1,Math.min(BALANCE.maxPlus,Math.trunc(Number(steps)||1)));
 let attempts=0,gained=0;
 for(let i=0;i<maxSteps&&g.plus<BALANCE.maxPlus;i++){
  const a=upgradeInfo(c,g);
  if(BigInt(c.stones)<BigInt(a.stones)||Object.entries(a.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]))break;
  attempts++;
  c.stones=String(BigInt(c.stones)-BigInt(a.stones));
  for(const [k,n] of Object.entries(a.cost))c.inventory[k]-=n;
  if(rng(c)<a.chance){g.plus++;gained++;c.journey.bestPlus=Math.max(c.journey.bestPlus,g.plus)}
 }
 if(!attempts)throw Error('Không đủ linh thạch hoặc nguyên liệu cho lần cường hóa đầu tiên.');
 if(gained)refreshBattlePlayer(c,t);
 log(c,'enhance',GEAR[g.base].name+' · Cường hóa nhanh '+attempts+' lần (+'+from+' → +'+g.plus+').',t);
 recordGearOperation(c,observation,'enhance',t,{attempts,successes:gained});
 return {attempts,gained,from,to:g.plus};
}

export function refineInfo(c,g){
 const cur=g.refine||0,next=cur+1;
 const baseCost=GEAR[g.base].ownerType?8*next**1.5*(1+(GEAR[g.base].realmGate||1)*.12):(15+next*14+g.level*2)*(1+g.rarity*.12);
 const stones=Math.max(1,Math.ceil(baseCost*(1-upgradeDiscount(c))));
 const cost={mat01:2+Math.floor(next/2)};
 if(next>=11)cost.mat20=1+Math.floor((next-11)/4);
 if(next>=16)cost.beastCore=1+Math.floor((next-16)/5);
 const chance=next<=5?1:next<=10?.85:next<=15?.7:next<=20?.55:.4;
 return {cur,next,stones,cost,chance};
}

export function refineGear(c,uid,t=Date.now()){
 const g=findGear(c,uid);
 if(!g||(g.refine||0)>=BALANCE.maxRefine||c.battle&&!hasLiveBattle(c))throw Error('Không thể tinh luyện (tối đa 25★ hoặc trận này chưa hỗ trợ).');
 const a=refineInfo(c,g);
 if(BigInt(c.stones)<BigInt(a.stones)||Object.entries(a.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]))throw Error('Chưa đủ linh thạch hoặc nguyên liệu tinh luyện.');
 const observation=snapshotGearOperation(c,uid);
 c.stones=String(BigInt(c.stones)-BigInt(a.stones));
 for(const [k,n] of Object.entries(a.cost))c.inventory[k]-=n;
 const ok=rng(c)<a.chance;
 if(ok){g.refine=(g.refine||0)+1;refreshBattlePlayer(c,t)}
 log(c,'enhance',GEAR[g.base].name+' · '+(ok?'Tinh luyện đạt '+(g.refine||0)+'★':'Tinh luyện thất bại, giữ nguyên '+(g.refine||0)+'★')+'.',t);
 recordGearOperation(c,observation,'refine',t,{successes:Number(ok)});
 return ok;
}

export function refineQuick(c,uid,steps=5,t=Date.now()){
 const g=findGear(c,uid);
 if(!g||c.battle&&!hasLiveBattle(c))throw Error('Không thể tinh luyện nhanh lúc này.');
 const from=g.refine||0;
 const observation=snapshotGearOperation(c,uid);
 if(from>=BALANCE.maxRefine)throw Error('Trang bị đã đạt tinh luyện tối đa (25★).');
 const maxSteps=Math.max(1,Math.min(BALANCE.maxRefine,Math.trunc(Number(steps)||1)));
 let attempts=0,gained=0;
 for(let i=0;i<maxSteps&&(g.refine||0)<BALANCE.maxRefine;i++){
  const a=refineInfo(c,g);
  if(BigInt(c.stones)<BigInt(a.stones)||Object.entries(a.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]))break;
  attempts++;
  c.stones=String(BigInt(c.stones)-BigInt(a.stones));
  for(const [k,n] of Object.entries(a.cost))c.inventory[k]-=n;
  if(rng(c)<a.chance){g.refine=(g.refine||0)+1;gained++}
 }
 if(!attempts)throw Error('Không đủ tài nguyên để tinh luyện.');
 if(gained)refreshBattlePlayer(c,t);
 log(c,'enhance',GEAR[g.base].name+' · Tinh luyện nhanh '+attempts+' lần ('+from+'★ → '+(g.refine||0)+'★).',t);
 recordGearOperation(c,observation,'refine',t,{attempts,successes:gained});
 return {attempts,gained,from,to:g.refine||0};
}

export function temperInfo(c,g){
 const count=Math.min(3,1+Math.floor(g.rarity/2));
 const stones=Math.max(1,Math.ceil((18+g.level*3+g.rarity*10)*(1-upgradeDiscount(c))));
 const mat01=2+Math.floor(g.rarity/2);
 return {count,stones,cost:{mat01}};
}

export function temperGear(c,uid,lockKey=null,t=Date.now()){
 const g=findGear(c,uid);
 if(c.battle||!g)throw Error('Chỉ tẩy luyện khi ngoài trận.');
 const a=temperInfo(c,g);
 const lockFee=lockKey&&Object.hasOwn(g.affix,lockKey)?10:0;
 const totalStones=a.stones+lockFee;
 if(BigInt(c.stones)<BigInt(totalStones)||(c.inventory.mat01||0)<a.cost.mat01||c.journey.locked.mat01)throw Error('Chưa đủ linh thạch hoặc Cường Hóa Thạch để tẩy luyện.');
 const observation=snapshotGearOperation(c,uid);
 c.stones=String(BigInt(c.stones)-BigInt(totalStones));
 c.inventory.mat01-=a.cost.mat01;
 const nextAffix={};
 if(lockKey&&Object.hasOwn(g.affix,lockKey))nextAffix[lockKey]=g.affix[lockKey];
 const targetCount=Math.max(1,a.count);
 const used=new Set(Object.keys(nextAffix));
 while(Object.keys(nextAffix).length<targetCount){
  const pool=TEMPER_POOL.filter(k=>!used.has(k));
  if(!pool.length)break;
  const k=pool[Math.floor(rng(c)*pool.length)];
  used.add(k);
  const scale=(.012+.007*g.rarity+rng(c)*.022)*(k==='critDamage'?2:1);
  nextAffix[k]=Math.round(Math.min(.25,scale)*1000)/1000;
 }
 g.affix=nextAffix;
 log(c,'gear',GEAR[g.base].name+' · Tẩy luyện thuộc tính mới.',t);
 recordGearOperation(c,observation,'temper',t);
 return g.affix;
}

export function temperQuick(c,uid,wantStat='',attempts=5,t=Date.now()){
 const g=findGear(c,uid);
 if(c.battle||!g)throw Error('Không thể tẩy luyện nhanh.');
 const nMax=Math.max(1,Math.min(15,Math.trunc(Number(attempts)||1)));
 let runs=0,matched=false;
 for(let i=0;i<nMax;i++){
  const a=temperInfo(c,g);
  if(BigInt(c.stones)<BigInt(a.stones)||(c.inventory.mat01||0)<a.cost.mat01||c.journey.locked.mat01)break;
  temperGear(c,uid,null,t);
  runs++;
  if(wantStat&&Object.hasOwn(g.affix,wantStat)){matched=true;break}
 }
 if(!runs)throw Error('Chưa đủ tài nguyên để tẩy luyện.');
 return {runs,matched,affix:g.affix};
}

export function socketCost(tier=1){
 const lv=Math.max(1,Math.min(5,Math.trunc(tier)));
 return {stones:25*lv,mat01:lv*2};
}

export function socketGem(c,uid,slotIdx,gemId,tier=1,t=Date.now()){
 const g=findGear(c,uid);
 if(c.battle||!g||!GEMS[gemId]||!Number.isInteger(slotIdx)||slotIdx<0||slotIdx>2||!Number.isInteger(tier)||tier<1||tier>5)throw Error('Thông số khảm ngọc không hợp lệ.');
 const cost=socketCost(tier);
 if(BigInt(c.stones)<BigInt(cost.stones)||(c.inventory.mat01||0)<cost.mat01||c.journey.locked.mat01)throw Error('Cần '+cost.stones+' LT và '+cost.mat01+' Cường Hóa Thạch.');
 const observation=snapshotGearOperation(c,uid);
 c.stones=String(BigInt(c.stones)-BigInt(cost.stones));
 c.inventory.mat01-=cost.mat01;
 if(!Array.isArray(g.gems))g.gems=[];
 while(g.gems.length<=slotIdx)g.gems.push(null);
 g.gems[slotIdx]={id:gemId,tier};
 g.gems=g.gems.filter(Boolean).slice(0,3);
 log(c,'gear',GEAR[g.base].name+' · Khảm '+GEMS[gemId].name+' Cấp '+tier+'.',t);
 recordGearOperation(c,observation,'socket',t);
 return g.gems;
}

export function upgradeSocketGem(c,uid,slotIdx,t=Date.now()){
 const g=findGear(c,uid);
 if(c.battle||!g||!Array.isArray(g.gems)||!g.gems[slotIdx])throw Error('Ô ngọc trống.');
 const gm=g.gems[slotIdx];
 if(gm.tier>=5)throw Error('Ngọc đã đạt Cấp 5 tối đa.');
 const cost=socketCost(gm.tier+1);
 if(BigInt(c.stones)<BigInt(cost.stones)||(c.inventory.mat01||0)<cost.mat01||c.journey.locked.mat01)throw Error('Cần '+cost.stones+' LT và '+cost.mat01+' Cường Hóa Thạch.');
 const observation=snapshotGearOperation(c,uid);
 c.stones=String(BigInt(c.stones)-BigInt(cost.stones));
 c.inventory.mat01-=cost.mat01;
 gm.tier++;
 log(c,'gear',GEAR[g.base].name+' · Nâng '+GEMS[gm.id].name+' lên Cấp '+gm.tier+'.',t);
 recordGearOperation(c,observation,'gemUpgrade',t);
 return gm.tier;
}

export function unsocketGem(c,uid,slotIdx,t=Date.now()){
 const g=findGear(c,uid);
 if(c.battle||!g||!Array.isArray(g.gems)||!g.gems[slotIdx])throw Error('Ô ngọc trống.');
 const observation=snapshotGearOperation(c,uid);
 const [removed]=g.gems.splice(slotIdx,1);
 if(!g.gems.length)delete g.gems;
 log(c,'gear',GEAR[g.base].name+' · Tháo '+GEMS[removed.id].name+'.',t);
 recordGearOperation(c,observation,'unsocket',t);
}

export function quickSocketAll(c,t=Date.now()){
 if(c.battle)throw Error('Chỉ khảm ngọc nhanh khi ngoài trận.');
 const slotDefaults={offense:'ruby',defense:'amber',accessory:'amethyst'};
 let count=0;
 for(const [slotKey,uid] of Object.entries(c.journey.equipped||{})){
  const g=findGear(c,uid);if(!g)continue;
  const group=EQUIP_SLOTS[slotKey]?.group||'offense';
  const defGem=slotDefaults[group]||'jadeGem';
  const list=[defGem,'jadeGem','obsidian'];
  const curLen=g.gems?.length||0;
  for(let idx=curLen;idx<3;idx++){
   const cost=socketCost(1);
   if(BigInt(c.stones)<BigInt(cost.stones)||(c.inventory.mat01||0)<cost.mat01||c.journey.locked.mat01)break;
   socketGem(c,uid,idx,list[idx%list.length],1,t);
   count++;
  }
 }
 if(!count)throw Error('Không còn lỗ khảm trống hoặc chưa đủ tài nguyên.');
 return count;
}

export function fuseInfo(c,g){
 const stones=Math.ceil(35*(g.rarity+1)*(1+g.level*.08));
 const cost=g.rarity>=4?{mat20:1+Math.floor((g.rarity-4)/2)}:{mat01:2+g.rarity};
 return {nextRarity:g.rarity+1,needSacrifice:2,stones,cost};
}

export function fuseGear(c,mainUid,sacUids,t=Date.now()){
 if(c.battle)throw Error('Chỉ dung hợp trang bị ngoài trận.');
 const main=findGear(c,mainUid);
 if(!main||main.rarity>=9)throw Error('Trang bị chính không hợp lệ hoặc đã đạt Đạo phẩm tối đa.');
 if(!Array.isArray(sacUids)||sacUids.length!==2||new Set([mainUid,...sacUids]).size!==3)throw Error('Cần chọn đúng 2 trang bị nguyên liệu khác nhau.');
 const sacs=sacUids.map(id=>findGear(c,id));
 const mainSlot=GEAR[main.base].slot;
 if(sacs.some(g=>!g||!cleanGear(c,g)||GEAR[g.base].slot!==mainSlot||g.rarity!==main.rarity))throw Error('2 trang bị nguyên liệu phải cùng loại ('+SLOTS[mainSlot]+'), cùng phẩm chất ('+RARITIES[main.rarity]+') và không đang mặc, bị khóa hay được giữ trong cấu hình.');
 const info=fuseInfo(c,main);
 if(BigInt(c.stones)<BigInt(info.stones)||Object.entries(info.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]))throw Error('Chưa đủ linh thạch hoặc nguyên liệu dung hợp.');
 const observation=snapshotGearOperation(c,mainUid);
 c.stones=String(BigInt(c.stones)-BigInt(info.stones));
 for(const [k,n] of Object.entries(info.cost))c.inventory[k]-=n;
 main.rarity++;
 main.plus=Math.max(main.plus,...sacs.map(s=>s.plus));
 const maxRefine=Math.max(main.refine||0,...sacs.map(s=>s.refine||0));
 if(maxRefine>0)main.refine=maxRefine;
 c.journey.bestRarity=Math.max(c.journey.bestRarity,main.rarity);
 const rm=new Set(sacUids);
 c.journey.gear=c.journey.gear.filter(g=>!rm.has(g.uid));
 log(c,'gear','Dung hợp thành công '+GEAR[main.base].name+' lên '+RARITIES[main.rarity]+'!',t);
 recordGearOperation(c,observation,'fuse',t,{related:sacUids});
 return main;
}

export function quickFuseAll(c,maxTargetRarity=5,t=Date.now()){
 if(c.battle)throw Error('Chỉ dung hợp nhanh ngoài trận.');
 let fused=0;
 const limit=Math.max(1,Math.min(9,Math.trunc(Number(maxTargetRarity)||5)));
 for(let r=0;r<limit;r++){
  let progressed=true;
  while(progressed){
   progressed=false;
   const groups=new Map();
   for(const g of c.journey.gear){
    if(g.rarity!==r||!cleanGear(c,g))continue;
    const key=GEAR[g.base].slot;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(g);
   }
   for(const list of groups.values()){
    if(list.length<3)continue;
    list.sort((a,b)=>score(b)-score(a));
    const main=list[0],sacs=[list[list.length-1].uid,list[list.length-2].uid];
    const info=fuseInfo(c,main);
    if(BigInt(c.stones)<BigInt(info.stones)||Object.entries(info.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]))continue;
    fuseGear(c,main.uid,sacs,t);
    fused++;
    progressed=true;
    break;
   }
  }
 }
 if(!fused)throw Error('Không đủ bộ 3 trang bị cùng loại cùng phẩm chất hoặc thiếu tài nguyên.');
 return fused;
}

export function allBonuses(c){const out={};for(const uid of Object.values(c.journey?.equipped||{})){const g=findGear(c,uid);if(g)for(const [k,v] of Object.entries(gearValues(g)))out[k]=(out[k]||0)+v}for(const [key,value] of Object.entries(ownerSetBonuses(c,out).values))out[key]=(out[key]||0)+value;return out}
export function relicEffects(c){
 const out=[];
 for(const slotKey of slotsOf('relic')){
  const g=c.journey&&findGear(c,c.journey.equipped[slotKey]);
  const fx=g&&GEAR[g.base].effect;
  if(fx&&!out.includes(fx))out.push(fx);
 }
 return out;
}
export function relicEffect(c){
 const fx=relicEffects(c);
 const combatFx=fx.filter(k=>k!=='growth');
 return combatFx.at(-1)||fx[0]||null;
}

