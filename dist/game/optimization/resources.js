// Shared OPT resources use the canonical Site wallet and inventory. They do not
// initialize the separate expansion progression or add a second set of bonuses.
import {STAGES} from '../data.js';
import {take} from '../trades/state.js';

export const realmOf=c=>STAGES[c.stage]?.realm??0;
export const peaceful=c=>!c.battle&&!c.journey.farm.active&&!c.dao.study&&!c.trades?.mine&&!c.trades?.queue.some(x=>x.mode==='active'&&['QUEUED','RUNNING'].includes(x.status));
export function requirePeace(c){if(!peaceful(c))throw Error('Hãy kết thúc chiến đấu, săn hoặc hoạt động chủ động trước.');}
export function debit(c,stones=0,materials={}){
 const price=BigInt(stones);
 if(price<0n||BigInt(c.stones)<price)throw Error('Chưa đủ linh thạch.');
 for(const [id,n] of Object.entries(materials)){
  if(!Number.isSafeInteger(n)||n<0||(c.inventory[id]||0)<n)throw Error('Chưa đủ nguyên liệu.');
  if(n&&(c.journey.locked[id]||c.journey.bagStars?.[id]||c.trades?.favorite[id]))throw Error('Vật liệu được bảo vệ.');
 }
 c.stones=String(BigInt(c.stones)-price);
 // Use the existing lot owner so quantities, quality grades and pill marks
 // are debited together. Preflight all materials above before any mutation.
 for(const [id,n] of Object.entries(materials))if(n>0)take(c,id,n);
}
export function credit(c,id,n){
 const total=(c.inventory[id]||0)+n;
 if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(total)||total>999999999)throw Error('Túi vật phẩm đã đầy.');
 c.inventory[id]=total;
 if(n>0)c.journey.received[id]={at:c.lastAt,source:'Thiên Cơ'};
}
