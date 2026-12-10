import {JOBS,requireGame as need,profession,spend,integer,owns} from './state.js';
import {obtain,learn,enqueueJob,queueAction} from './production.js';
import {outfit} from './artisan.js';
import {startGather,plant,fieldAction,formation,beast,antique,divine,useTreasure} from './land.js';
import {trade,deliver,bid,listAuction,claimAuction,trophy} from './market.js';
import {charmEffect} from './effects.js';
import {configureAuto} from './time.js';
import {learnJob} from './state.js';
import {catalog,one,TALISMANS} from './catalog.js';
import {consume} from '../combat.js';
import {log} from '../adventure.js';
import {useCultivationPill,configureCultivationPillAuto} from '../master/pills.js';
import {CULTIVATION_PILL_BY_ID} from '../master/pill-catalog.js';
function apply(c,op,{id='',arg='',n=1,i=0,price=0,day=0,auto=null,other='',grade=null,replace=false}={},receipt){
 const p=c.trades;need(typeof receipt==='string'&&receipt.length>0&&receipt.length<=100,'Thiếu mã thao tác.');
 if(p.receipts.includes(receipt))return false;
 switch(op){
 case 'job':learnJob(c,id);break;
 case 'primary':case 'secondary':profession(c,id);need(p[op==='primary'?'secondary':'primary']!==id,'Hai vị trí nghề cần khác nhau.');p[op]=id;break;
 case 'tool':{const j=profession(c,id);need(j.tool<9,'Công cụ đạt cấp 9.');spend(c,10*j.tool*j.tool);j.tool++;break}
 case 'obtain':obtain(c,id);break;case 'learn':learn(c,id);break;
 case 'queue':enqueueJob(c,id,n,arg);break;case 'queueAction':queueAction(c,id,arg);break;
 case 'gather':startGather(c,id);break;case 'plant':plant(c,i,id);break;case 'field':fieldAction(c,i,arg);break;
 case 'array':formation(c,id,arg);break;case 'beast':beast(c,id,arg);break;case 'antique':antique(c,arg);break;case 'divine':divine(c,id);break;
 case 'charm':charmEffect(c,id,false);break;
 case 'autoCharm':{need(one(TALISMANS,id)&&c.inventory[id]>0,'Chưa sở hữu phù.');p.charm={id,ready:p.charm?.ready||0,auto:!(p.charm?.id===id&&p.charm.auto)};break}
 case 'treasure':useTreasure(c,id);break;
 case 'pill':{
  if(Object.hasOwn(CULTIVATION_PILL_BY_ID,id)){
   const selected=grade??Object.keys(p.qualities[id]||{}).map(Number).sort((a,b)=>a-b)[0]??2;
   const result=useCultivationPill(c,id,selected,{transactionId:receipt,expectedRevision:c.cultivationPills?.revision??0,mode:'manual',replace});need(result.ok,result.message);
  }else consume(c,id,c.lastAt);
  break;
 }
 case 'pillAuto':{const result=configureCultivationPillAuto(c,auto||{});need(result.ok,result.message);break}
 case 'gear':outfit(c,arg,id,other);break;
 case 'buy':case 'sell':trade(c,arg,id,n,op==='sell',day);break;
 case 'deliver':deliver(c,id,day);break;case 'bid':bid(c,n,id);break;case 'list':listAuction(c,id,n,price);break;case 'auctionClaim':claimAuction(c,id);break;
 case 'trophy':trophy(c,id);break;case 'auto':configureAuto(c,auto);break;
 case 'favorite':need(owns(catalog,id),'Vật phẩm không hợp lệ.');p.favorite[id]=!p.favorite[id];break;
 default:throw Error('Không tìm thấy thao tác nghề.');
 }
 p.revision++;p.receipts=[...p.receipts.slice(-47),receipt];
 log(c,'trade',({job:'Học nghề '+(JOBS[id]?.[0]||id),queue:'Đã nhận yêu cầu sản xuất.',gather:'Bắt đầu thu thập '+catalog[id]?.name,auctionClaim:'Đã quyết toán phiên đấu.',deliver:'Đã giao đơn hàng.'})[op]||'Đã cập nhật sổ Bách Nghệ.',c.lastAt);
 return true;
}

export function command(c,op,params,receipt,expected=c.trades.revision){
 if(c.trades.receipts.includes(receipt))return false;
 need(c.trades.revision===expected,'Ô nhân vật đã thay đổi ở thẻ khác. Hãy xem lại trước khi xác nhận.');
 const draft=structuredClone(c);
 const result=apply(draft,op,params,receipt);
 Object.assign(c,draft);return result;
}
