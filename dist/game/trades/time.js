import {count,awardXP,rank,integer,requireGame as need} from './state.js';
import {RECIPES,currentJob,stepJob,queueAction,preview,enqueueJob} from './production.js';
import {HERBS,catalog} from './catalog.js';
import {deposits,startGather,finishGather,plant,fieldAction,formation} from './land.js';
import {offerList,trade,quote,settleAuctions,openOrders,deliver,orderQuote} from './market.js';
import {tradeBonus} from './effects.js';
import {nurture} from './artisan.js';
import {masterBonus} from '../site-master/stat-runtime.js';
import {favorite} from '../bag.js';
import {resourceCostReason} from '../pham-gioi/resources.js';
import {rewardsHeld} from '../bag-space.js';
export const AUTOMATIONS={claim:'Nhận sản phẩm',harvest:'Thu hoạch',plant:'Gieo hạt',gather:'Khai thác',fuel:'Nạp trận',buy:'Mua nguyên liệu',order:'Giao đơn',craft:'Xếp mẻ'};
export function configureAuto(c,{actions,budget,reserve,target,recipe,enabled}){
 need(Array.isArray(actions)&&actions.length===new Set(actions).size&&actions.every(k=>Object.hasOwn(AUTOMATIONS,k))&&integer(budget,0,1000000)&&integer(reserve,0,1000000)&&integer(target,1,20)&&(!recipe||c.trades.learned[recipe])&&typeof enabled==='boolean','Thiết lập tự động không hợp lệ.');
 const prior=c.trades.auto;c.trades.auto={actions,budget,reserve,target,recipe:recipe||null,enabled,spent:prior.spent,day:prior.day??0};
}
function autoAction(c,key){
 const p=c.trades,a=p.auto,r=RECIPES[a.recipe],f=p.field;
 switch(key){
 case 'claim':{const z=p.queue.find(x=>['COMPLETED','FAILED'].includes(x.status));if(!z)return false;queueAction(c,z.id,'claim');break}
 case 'harvest':{const i=f.findIndex(x=>x&&x.age>=x.ms);if(i<0)return false;fieldAction(c,i,'harvest');break}
 case 'plant':{const i=f.indexOf(null);if(i<0)return false;plant(c,i,HERBS[0].id);break}
 case 'gather':{const list=deposits(c).filter(x=>(c.inventory[x.id]||0)<a.target);if(!list.length)return false;startGather(c,list[0].id);break}
 case 'fuel':if(!p.array||p.array.fuel>10000)return false;formation(c,p.array.id,'fuel');break;
 case 'buy':{if(!r)return false;const found=offerList(c,'thanhVan').find(x=>r.input[x.id]&&['herb','ore','refined'].includes(catalog[x.id].category)&&(c.inventory[x.id]||0)<r.input[x.id]);if(!found)return false;trade(c,'thanhVan',found.id,1);break}
 case 'order':{const o=openOrders(c,'thanhVan').find(x=>x.category==='herb'&&c.inventory[orderQuote(c,x.id).x.id]>=x.quantity+a.reserve&&p.market.orders[x.id]!==orderQuote(c,x.id).cycle);if(!o)return false;deliver(c,o.id,orderQuote(c,o.id).cycle);break}
 case 'craft':if(!r||['gear','tool','furnace'].includes(r.type)||!Object.keys(r.input).every(k=>['herb','ore','refined'].includes(catalog[k]?.category))||p.queue.some(z=>!['CANCELLED','CLAIMED'].includes(z.status))||(c.inventory[r.output]||0)>=a.target||!preview(c,r.id).max)return false;enqueueJob(c,r.id,1);break;
 default:return false;
 }return true;
}
function automation(c){
 const a=c.trades.auto,day=Math.floor(c.trades.clock/86400000);if(a.day!==day){a.spent=0;a.day=day}
 for(const key of a.actions){
  // An unaffordable automated attempt must leave every reserved stack untouched.
  const draft=structuredClone(c);
  try{if(!autoAction(draft,key))continue;const paid=BigInt(c.stones)-BigInt(draft.stones);
   const consumed=Object.fromEntries(Object.entries(c.inventory).map(([id,n])=>[id,n-(draft.inventory[id]||0)]).filter(([,n])=>n>0));
   // Legacy AUTO shares the existing resource reserves and named funds.
   // Validate its actual debit before any field of the draft is committed.
   if(resourceCostReason(c,String(paid>0n?paid:0n),consumed))continue;
   if(paid>0n&&(paid>BigInt(a.budget-a.spent)||BigInt(draft.stones)<BigInt(a.reserve)))continue;
   if(Object.entries(c.inventory).some(([id,n])=>n>(draft.inventory[id]||0)&&((draft.inventory[id]||0)<a.reserve||c.journey.locked[id]||favorite(c,id)||catalog[id]?.category==='treasure')))continue;
   // Existing AUTO settings contain no consent to spend Cực phẩm/Hoàn mỹ lots.
   if(Object.entries(c.trades.qualities).some(([id,grades])=>[4,5].some(q=>(draft.trades.qualities[id]?.[q]||0)<(grades[q]||0))))continue;
   draft.trades.auto.spent+=Number(paid>0n?paid:0n);c.trades=draft.trades;c.stones=draft.stones;c.inventory=draft.inventory;Object.assign(c.journey,draft.journey);return;
  }catch{continue}
 }
}
const weight=offline=>offline?4:5;
export function boundary(c,offline){
 const p=c.trades,z=currentJob(c),left=[],held=rewardsHeld(c);
 if(!held&&z&&!(z.mode==='active'&&(c.dao.study||p.mine)))left.push(z.left);
 if(!held&&p.mine?.left)left.push(p.mine.left);
 if(p.array?.active)left.push(p.array.fuel);
 if(p.poison>0||p.auto.enabled||p.relic||tradeBonus(c,'calm')||tradeBonus(c,'soul')||tradeBonus(c,'mana'))left.push(60000-p.clock%60000);
 for(const b of Object.values(p.boosts))if(b.until>p.clock)left.push(b.until-p.clock);
 return left.length?Math.max(1,Math.ceil((Math.min(...left)*5-(p.carry||0))/weight(offline))):Infinity;
}
export function tickTrades(c,elapsed,offline){
 if(!elapsed)return;const p=c.trades,weighted=elapsed*weight(offline)+(p.carry||0),ms=Math.floor(weighted/5);
 p.carry=weighted%5;if(!ms)return;
 const old=p.clock,held=rewardsHeld(c);p.clock+=ms;
 if(!held){
  stepJob(c,ms);
  if(p.mine){p.mine.left=Math.max(0,p.mine.left-ms);if(!p.mine.left)finishGather(c)}
 }
 for(const f of p.field)if(f)f.age=Math.min(f.ms*128,f.age+ms*(f.water?2:1));
 if(p.egg?.incubating)p.egg.left=Math.max(0,p.egg.left-ms);
 const minutes=Math.floor(p.clock/60000)-Math.floor(old/60000);
 if(minutes){const normal=minutes*(c.training?2:1),detox=Math.floor(Math.min(.3,Math.max(0,masterBonus(c,'detox')))*1000000);
  const total=(p.detoxCarry||0)+normal*detox,extra=Math.floor(total/1000000);p.poison=Math.max(0,p.poison-normal-extra);
  if(detox||p.detoxCarry!==undefined)p.detoxCarry=p.poison?total%1000000:0;
  if(tradeBonus(c,'calm'))c.dao.demons=Math.max(0,c.dao.demons-minutes);
  if(tradeBonus(c,'soul'))c.dao.mind=Math.min(100,c.dao.mind+minutes);
  if(p.relic&&(c.training||c.battle))nurture(c,minutes);
 }
 if(p.array?.active){p.array.fuel=Math.max(0,p.array.fuel-ms);if(!p.array.fuel){p.array.active=false;count(c,'formation');awardXP(c,'formation',4)}}
 settleAuctions(c);
 if(minutes&&p.auto.enabled&&!held)automation(c);
}
