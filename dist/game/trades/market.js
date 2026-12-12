import {difficulty} from '../data.js';
import {professionBonus} from '../site-master/economy.js';
import {bagEnabled,ensurePurchaseRoom,receivePurchaseStack} from '../bag-space.js';
import {catalog,groups,GUILDS,ORDERS,TROPHIES,TREASURES,one,HERBS,ORES} from './catalog.js';
import {spend,credit,record,take,give,unit,nextMark,count,awardXP,sample,integer,requireGame as need} from './state.js';
export const PERIOD=600000;
const period=c=>Math.floor(c.trades.clock/PERIOD);
export function offerList(c,guild){
 const g=one(GUILDS,guild);need(g&&g.stage<=c.stage,'Thương hội chưa mở.');
 const all=Object.values(catalog).filter(x=>x.stage<=c.stage&&!['treasure','array'].includes(x.category));
 const ordered=all.map(x=>[x,sample(c.seed+guild+period(c)+x.id)+(x.category===g.specialty?.6:0)]).sort((a,b)=>b[1]-a[1]).slice(0,7).map(v=>v[0]);
 // A gate pill remains purchasable throughout its prerequisite stage.
 const gatePills = all.filter(x=>x.category==='pill' && (x.kind==='break'||x.id==='bodyPill') && x.stage>=c.stage-4);
 return [...new Map([...gatePills,HERBS[0],...(c.stage>=1?[ORES[0]]:[]),...ordered,...(c.trades.market.rep>=25?TREASURES.filter(x=>x.stage<=c.stage).slice(-1):[])].map(x=>[x.id,x])).values()];
}
export function quote(c,guild,id){const g=one(GUILDS,guild),x=catalog[id];need(g&&x&&g.stage<=c.stage&&x.stage<=c.stage,'Hàng hóa chưa mở.');
 const m=c.trades.market,day=period(c),key=guild+'_'+id,record=m.stock[key],sold=record?.day===day?record.used:0;
 const stock=4+Math.floor(sample(c.seed+key+day)*6)+(g.specialty===x.category?4:0);
 const market=.7+sample(key+day+c.seed)*.8,discount=1-Math.min(.12,m.rep/2000);
 const forecast=c.trades.forecast?.kind==='merchant'&&c.trades.forecast.until>c.trades.clock?.97:1;
 const expertise=professionBonus(c,'trade','appraise');
 const cost=Math.max(2,Math.ceil(x.price*(1.5+.1*difficulty(c).enemy)*market*discount*forecast*(1+.03*Math.min(sold,10))*(1-expertise*.5)));
 const rawBid=Math.max(1,Math.floor(x.price*.42*market*(1+expertise)));
 const bid=expertise>0?Math.min(rawBid,Math.max(1,Math.floor(cost/2))):rawBid;
 return {day,stock:(x.category==='treasure'?1:stock)-sold,cost,bid,key,market};
}
export const saleUnitPrice=(bid,grade=null)=>grade===null?bid:Math.max(1,Math.floor(bid*(1+.08*grade)));
export function saleTotal(c,id,n,bid){
 let plain=(c.inventory[id]||0)-Object.values(c.trades.qualities[id]||{}).reduce((a,b)=>a+b,0);
 let left=n-Math.min(n,plain),total=(n-left)*bid;
 for(let q=0;q<=5&&left;q++){const qty=Math.min(left,c.trades.qualities[id]?.[q]||0);total+=qty*saleUnitPrice(bid,q);left-=qty}
 return total;
}
export function trade(c,guild,id,n,selling=false,expected=null){
 need(integer(n,1,20),'Số lượng giao dịch không hợp lệ.');const q=quote(c,guild,id);
 need(expected===null||expected===q.day,'Bảng giá đã làm mới.');const m=c.trades.market;
 if(selling){need(!c.trades.favorite[id]&&!c.journey.bagStars?.[id],'Vật phẩm yêu thích được bảo vệ.');
  const total=saleTotal(c,id,n,q.bid),crafted=unit(c,id,2)===c.inventory[id];
  take(c,id,n);credit(c,total);record(c,'sale',catalog[id].name,total);
  if(crafted){if(m.favor?.day!==q.day)m.favor={day:q.day,ids:[]};if(m.favor.ids.length<5&&!m.favor.ids.includes(id)){m.favor.ids.push(id);m.rep=Math.min(9999,m.rep+1)}}
 }
 else{
  need(offerList(c,guild).some(x=>x.id===id)&&q.stock>=n,'Thương hội đã hết hàng.');
  const grade=catalog[id].marketGrade??null;
  ensurePurchaseRoom(c,'stack',id,n,grade);
  spend(c,q.cost*n);
  if(bagEnabled(c))receivePurchaseStack(c,id,n,c.lastAt,'Thương hội',grade);
  else give(c,id,n,grade);
  const old=m.stock[q.key];m.stock[q.key]={day:q.day,used:(old?.day===q.day?old.used:0)+n};
  record(c,'purchase',catalog[id].name,-q.cost*n);
 }
 count(c,'trade');
}
export function openOrders(c,guild){return ORDERS.filter(o=>o.guild===guild&&groups[o.category][o.index]?.stage<=c.stage&&c.stage>=one(GUILDS,guild).stage)}
export function orderQuote(c,id){
 const o=one(ORDERS,id);need(o&&openOrders(c,o.guild).includes(o),'Đơn chưa phù hợp với cảnh giới.');
 const x=groups[o.category][o.index],span=o.minutes*60000,cycle=Math.floor(c.trades.clock/span);
 return {o,x,cycle,until:(cycle+1)*span,reward:Math.max(2,Math.ceil(x.price*o.quantity*(1+.12*o.quality)*difficulty(c).reward))};
}
export function deliver(c,id,expected){
 const {o,x,cycle,reward}=orderQuote(c,id),m=c.trades.market;
 need(cycle===expected&&m.orders[id]!==cycle,'Đơn đã giao hoặc hết hạn.');take(c,x.id,o.quantity,o.quality);
 m.orders[id]=cycle;credit(c,reward);m.rep=Math.min(9999,m.rep+o.rep);record(c,'order',o.name,reward);count(c,'order');
 const job=({pill:'alchemy',ore:'smith',charm:'talisman',herb:'garden',refined:'smith'})[o.category];if(c.trades.jobs[job])awardXP(c,job,3+o.rep);
}
export function auctionQuote(c){
 const m=c.trades.market,day=period(c),goods=offerList(c,'thanhVan'),x=goods[Math.floor(sample(c.seed+'lot'+day)*goods.length)];
 const minimum=Math.max(2,Math.ceil(x.price*.8)),ceiling=minimum+Math.floor(x.price*(.5+sample(c.seed+'npc'+day)));
 return {id:'npc'+day,item:x.id,minimum,ceiling,until:(day+1)*PERIOD};
}
export function bid(c,n,expected){const m=c.trades.market,q=auctionQuote(c);
 need(expected===q.id&&integer(n,q.minimum,10000000),'Giá đặt hoặc phiên đấu không hợp lệ.');
 const a=m.auctions.find(x=>x.id===q.id);
 need(!a||a.status==='OPEN'&&n>a.escrow,'Đã đặt mức giá này hoặc phiên đã kết thúc.');
 ensurePurchaseRoom(c,'stack',q.item,1,catalog[q.item].marketGrade??null);
 const diff=n-(a?.escrow||0);spend(c,diff);
 if(a)a.escrow=n;else{trim(c);m.auctions.push({...q,type:'buy',status:'OPEN',escrow:n,quantity:1})}
 record(c,'escrow',catalog[q.item].name,-diff);
}
function trim(c){const m=c.trades.market;m.auctions=m.auctions.filter(a=>a.status!=='CLAIMED'||(a.type==='buy'&&a.id===auctionQuote(c).id));need(m.auctions.length<12,'Hãy nhận kết quả các phiên đấu trước.')}
export function listAuction(c,id,n,price){const x=catalog[id],p=c.trades;need(!p.favorite[id]&&!c.journey.bagStars?.[id],'Vật phẩm yêu thích được bảo vệ.');need(x&&integer(n,1,20)&&integer(price,1,10000000),'Lô đăng bán không hợp lệ.');trim(c);
 const m=p.market,day=period(c),allowance=150+c.stage*50;
 if(m.npc?.day!==day)m.npc={day,balance:allowance};
 const listing=++p.serial,budget=Math.min(m.npc.balance,Math.round(x.price*n*(.65+sample(c.seed+'/auction/'+listing)*.8)));
 const escrow=[],marks=[];for(let i=0;i<n;i++){
  need(unit(c,id)>0,'Thiếu hàng ký gửi.');const grades=p.qualities[id]||{},base=Object.values(grades).reduce((a,b)=>a+b,0)<c.inventory[id],q=base?null:Number(Object.keys(grades).sort((a,b)=>a-b)[0]);
  marks.push(q===null||catalog[id].category!=='pill'?null:nextMark(c,id,q));take(c,id,1);escrow.push(q)
 }
 const fee=Math.max(1,Math.ceil(price*.04));spend(c,fee);record(c,'listing',x.name,-fee);if(budget>=price)m.npc.balance-=price;p.market.auctions.push({id:'sale'+listing,item:id,type:'sell',quantity:n,grades:escrow,marks,escrow:0,minimum:price,ceiling:budget,until:p.clock+120000,status:'OPEN'});
}
export function settleAuctions(c){for(const a of c.trades.market.auctions)if(a.status==='OPEN'&&a.until<=c.trades.clock)a.status=(a.type==='buy'?a.escrow>=a.ceiling:a.ceiling>=a.minimum)?'WON':'LOST'}
export function claimAuction(c,id){const m=c.trades.market,a=m.auctions.find(x=>x.id===id);need(a&&['WON','LOST'].includes(a.status),'Phiên đấu chưa kết thúc hoặc đã nhận.');const won=a.status==='WON';
 if(a.type==='buy'){if(won)give(c,a.item,1,catalog[a.item].marketGrade??null);else{credit(c,a.escrow);record(c,'refund',catalog[a.item].name,a.escrow)}}
 else if(won){credit(c,a.minimum);record(c,'auction',catalog[a.item].name,a.minimum)}
 else a.grades.forEach((q,i)=>give(c,a.item,1,q,a.marks[i]));
 if(won){count(c,'auction');m.rep=Math.min(9999,m.rep+1)}a.status='CLAIMED';
}
export function trophy(c,id){const t=one(TROPHIES,id),p=c.trades;
 need(t&&!p.claimed[id]&&(p.counts[t.counter]||0)>=t.target,'Dấu mốc chưa đạt hoặc đã nhận.');credit(c,t.stones);p.claimed[id]=true;record(c,'award',t.name,t.stones);
}
