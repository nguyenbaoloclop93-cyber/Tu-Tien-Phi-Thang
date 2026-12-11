import {slotOpen,gearLimits} from './expansion/catalog-core.js';
import {enhancementExtras,gearProtected,assignedCompanion} from './expansion/gear.js';
import {countExpansion,credit,discover} from './expansion/state.js';
import {favorite,protectedStack} from './bag.js';
import {take} from './trades/state.js';
import {craftedStats} from './trades/artisan.js';
import {GEAR,GOODS,SLOTS} from './items-store.js';
import {difficulty} from './data.js';
import {rng,log,clip,BALANCE} from './adventure.js';
export const findGear=(c,id)=>c.journey.gear.find(g=>g.uid===id);
export const worn=(c,g)=>c.journey.equipped[GEAR[g.base].slot]===g.uid;
export const availableGear=c=>BALANCE.gearLimit-c.journey.gear.length;
export const cleanGear=(c,g)=>!!g&&!gearProtected(c,g)&&!g.rerollCandidate;
export function gearValues(g,plus=g.plus){const data=GEAR[g.base];const scale=BALANCE.qualityScale[g.rarity]*(1+plus*.075);const out={};const condition=g.condition?.left===0?.85:1;for(const [k,v] of Object.entries(data.base))out[k]=v*scale*condition;for(const [k,v] of Object.entries(g.affix))out[k]=(out[k]||0)+v;for(const [k,v] of Object.entries({...craftedStats(g)}))out[k]=(out[k]||0)+v;for(const [k,v] of Object.entries(enhancementExtras(g)))out[k]=(out[k]||0)+v;return out}
export function makeGear(c,base,rarity,source,t,randomState=c){const spec=GEAR[base];if(!spec)throw Error('Mẫu trang bị không tồn tại.');const j=c.journey,affix={};
 const keys=['crit','pierce','accuracy','statusResist','leech'];if(rarity>0){const k=keys[Math.floor(rng(randomState)*keys.length)];affix[k]=Math.round((.01+.008*rarity+rng(randomState)*.015)*1000)/1000}
 const g={uid:'g'+(++j.serial),base,rarity,level:spec.stage+1,plus:0,affix,locked:false,protected:false,source,at:t};
 j.gear.push(g);discover(c,'gear:'+base);j.bestRarity=Math.max(j.bestRarity,rarity);if(rarity>=2){j.latestRare=spec.name;log(c,'item','Nhận trang bị hiếm · '+spec.name+'.',t)}return g
}
export function equip(c,uid,remove=false){if(c.battle)throw Error('Chỉ đổi trang bị ngoài trận.');const g=findGear(c,uid);if(!g||c.stage<GEAR[g.base].stage)throw Error('Chưa đạt cảnh giới sử dụng.');const slot=GEAR[g.base].slot;if(!remove&&(!slotOpen(c,slot)||assignedCompanion(c,uid)))throw Error('Ô trang bị chưa mở hoặc đang dùng cho đồng hành.');if(remove){if(worn(c,g))delete c.journey.equipped[slot]}else c.journey.equipped[slot]=uid;log(c,'gear',(remove?'Tháo ':'Trang bị ')+GEAR[g.base].name+'.',c.lastAt)}
export function score(g){const v=gearValues(g);return Object.entries(v).reduce((a,[k,n])=>a+n*({hp:.08,mana:.12,atk:3,def:1.6,speed:1.5,regen:2}[k]??80),0)}
export function quickEquip(c,minQuality=0,slot='all'){if(c.battle)throw Error('Hãy kết thúc trận trước.');for(const k of Object.keys(SLOTS)){if(slot!=='all'&&slot!==k||!slotOpen(c,k))continue;const old=findGear(c,c.journey.equipped[k]);const candidates=c.journey.gear.filter(g=>GEAR[g.base].slot===k&&g.rarity>=minQuality&&GEAR[g.base].stage<=c.stage&&!assignedCompanion(c,g.uid)).sort((a,b)=>score(b)-score(a));if(candidates[0]&&(!old||score(candidates[0])>score(old)))equip(c,candidates[0].uid)}}
export const salvageYield=g=>1+g.rarity*2+Math.floor(g.level/8)+Math.floor(g.plus/3)+(GEAR[g.base].slot==='relic'?2:0);
export const saleValue=g=>Math.max(1,Math.round(GEAR[g.base].price*(1+g.rarity*.3+g.plus*.1)));
export const shopPrice=id=>Object.hasOwn(GOODS,id)?GOODS[id].buy:Math.max(12,GEAR[id].price*3,(4+Math.ceil(GEAR[id].stage/8))*GOODS.mat01.price+1);
export function addStack(c,id,qty,source,t){const sum=(c.inventory[id]||0)+qty;if(!Number.isSafeInteger(sum)||sum<0)throw Error('Số lượng vật phẩm không hợp lệ.');c.inventory[id]=sum;if(qty>0){c.journey.received[id]={at:t,source};discover(c,'item:'+id)}}
export function buy(c,id,count,t){if(!Number.isInteger(count)||count<1||count>99||(!Object.hasOwn(GOODS,id)&&!Object.hasOwn(GEAR,id)))throw Error('Số lượng mua không hợp lệ.');
 if(GOODS[id]&&GOODS[id].buy===null)throw Error('Vật phẩm này chỉ nhận được từ chiến đấu.');
 if(GEAR[id]&&(GEAR[id].stage>c.stage||count>availableGear(c)))throw Error('Chưa đủ cảnh giới hoặc chỗ trống trong túi.');const price=BigInt(shopPrice(id))*BigInt(count);if(BigInt(c.stones)<price)throw Error('Không đủ linh thạch.');c.stones=String(BigInt(c.stones)-price);
 if(GOODS[id])addStack(c,id,count,'Thương nhân',t);else for(let i=0;i<count;i++)makeGear(c,id,0,'Thương nhân',t);
 log(c,'trade','Mua '+count+' '+(GOODS[id]||GEAR[id]).name+' · −'+price+' linh thạch.',t)}
export function sellStack(c,id,count,t){if(!Object.hasOwn(GOODS,id)||!Number.isSafeInteger(count)||count<1||count>(c.inventory[id]||0)||protectedStack(c,id))throw Error('Vật phẩm đã khóa hoặc số lượng bán không hợp lệ.');const amount=BigInt(GOODS[id].price)*BigInt(count);take(c,id,count);c.stones=String(BigInt(c.stones)+amount);log(c,'trade','Bán '+count+' '+GOODS[id].name+' · +'+amount+' linh thạch.',t)}
export function dispose(c,ids,mode,t){if(!['sell','salvage'].includes(mode)||!ids.length||new Set(ids).size!==ids.length)throw Error('Hãy chọn trang bị hợp lệ.');const gears=ids.map(id=>findGear(c,id));if(gears.some(g=>!cleanGear(c,g)))throw Error('Danh sách đã thay đổi, có trang bị được bảo vệ hoặc đang mặc.');const reward=gears.reduce((n,g)=>n+(mode==='sell'?saleValue(g):salvageYield(g)),0);
 if(mode==='sell')c.stones=String(BigInt(c.stones)+BigInt(reward));else addStack(c,'mat01',reward,'Phân giải',t);
 for(const g of gears){for(const gem of [...(g.gems||[]),g.artisan?.gem])if(gem)credit(c,gem,1);if(mode==='salvage')credit(c,'refineDust',1+Math.floor(g.rarity/2)+(g.refine||0));}const removed=new Set(ids);c.journey.gear=c.journey.gear.filter(g=>!removed.has(g.uid));log(c,mode==='sell'?'trade':'gear',(mode==='sell'?'Bán ':'Phân giải ')+ids.length+' trang bị · +'+reward+(mode==='sell'?' linh thạch.':' Cường Hóa Thạch.'),t);return reward}
export function upgradeInfo(c,g){const next=g.plus+1,cap=gearLimits(c).enhance;const cost={mat01:1+Math.floor(next/3)};if(next>=10)cost.mat20=1+Math.floor((next-10)/10);
 const base=next<=15?BALANCE.upgradeRates[Math.floor((next-1)/3)]:Math.max(.15,.25-(next-15)*.002),pity=g.enhanceFails||0;
 return {next,cap,chance:pity>=7?1:Math.min(1,base+pity*.08),stones:Math.ceil((2+next*3+g.level*.35)*(difficulty(c).enemy*.35+.65)),cost,pity};}
export function enhance(c,uid,expected,t){const g=findGear(c,uid);if(c.battle||!g||g.plus!==expected||g.plus>=50||g.plus>=gearLimits(c).enhance||assignedCompanion(c,uid))throw Error('Trang bị đã thay đổi, chưa mở cấp cường hóa hoặc đang chiến đấu.');const a=upgradeInfo(c,g);
 if(BigInt(c.stones)<BigInt(a.stones)||Object.entries(a.cost).some(([k,n])=>(c.inventory[k]||0)<n||c.journey.locked[k]||c.journey.bagStars?.[k]))throw Error('Chưa đủ linh thạch hoặc nguyên liệu khả dụng.');
 c.stones=String(BigInt(c.stones)-BigInt(a.stones));for(const [k,n] of Object.entries(a.cost))c.inventory[k]-=n;
 const ok=rng(c)<a.chance;if(ok){g.plus++;g.enhanceFails=0;c.journey.bestPlus=Math.max(c.journey.bestPlus,g.plus)}else g.enhanceFails=(g.enhanceFails||0)+1;
 countExpansion(c,'enhance');log(c,'enhance',GEAR[g.base].name+' · '+(ok?'Cường hóa thành công lên +'+g.plus:'Cường hóa thất bại, giữ nguyên +'+g.plus)+'.',t);return ok;
}
export function quickEnhance(c,{target=gearLimits(c).enhance,attempts=20,budget=100}={},t=c.lastAt){
 if(c.battle||!Number.isInteger(target)||target<1||target>gearLimits(c).enhance||!Number.isInteger(attempts)||attempts<1||attempts>100||!Number.isSafeInteger(budget)||budget<0)throw Error('Giới hạn cường hóa nhanh không hợp lệ.');
 let used=0,done=0,success=0,reason='Đủ số lần';
 for(;done<attempts;done++){const g=Object.values(c.journey.equipped).map(id=>findGear(c,id)).filter(x=>x&&x.plus<target).sort((a,b)=>a.plus-b.plus||a.uid.localeCompare(b.uid))[0];if(!g){reason='Đã đạt cấp mục tiêu';break}
 const info=upgradeInfo(c,g);if(used+info.stones>budget){reason='Đạt ngân sách';break}if(BigInt(c.stones)<BigInt(info.stones)||Object.entries(info.cost).some(([id,n])=>(c.inventory[id]||0)<n||c.journey.locked[id]||c.journey.bagStars?.[id])){reason='Thiếu nguyên liệu khả dụng';break}
 used+=info.stones;if(enhance(c,g.uid,g.plus,t))success++;}
 return {attempts:done,success,stones:used,reason};
}
export function allBonuses(c){const out={};for(const uid of Object.values(c.journey?.equipped||{})){const g=findGear(c,uid);if(g)for(const [k,v] of Object.entries(gearValues(g)))out[k]=(out[k]||0)+v}return out}
export function relicEffect(c){const g=c.journey&&findGear(c,c.journey.equipped.relic);return g?GEAR[g.base].effect:null}

