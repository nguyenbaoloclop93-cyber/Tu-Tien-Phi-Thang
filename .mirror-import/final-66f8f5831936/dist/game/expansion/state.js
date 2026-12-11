import {COUNTERS} from './catalog.js';
import {take} from '../trades/state.js';
export const emptyCounters=()=>Object.fromEntries(COUNTERS.map(k=>[k,0]));
export function newExpansion(c){return {
 version:1,artifacts:{owned:{},slots:{bound:null,combat:null,cultivation:null,exploration:null}},
 formations:{owned:{},combat:null,utility:null},
 companions:{beasts:{},puppets:{},activeBeast:null,activePuppet:null,egg:null,expedition:null},
 codex:{seen:{},claimed:[],research:{}},
 quests:{daily:null,weekly:null,achievements:[],story:[]},
 counters:emptyCounters(),encounters:{pity:0,found:[],claimed:[]},
 clock:c?.lastAt||0,cultivationMs:0,receipts:[],tracked:null
}}
export function expansion(c){if(!c.expansion)c.expansion=newExpansion(c);return c.expansion}
export function countExpansion(c,key,n=1){const e=expansion(c);if(!COUNTERS.includes(key)||!Number.isSafeInteger(n)||n<0)throw Error('Bộ đếm không hợp lệ.');e.counters[key]=Math.min(Number.MAX_SAFE_INTEGER,e.counters[key]+n)}
export function discover(c,key){const e=expansion(c);if(typeof key==='string'&&key.length<=100)e.codex.seen[key]=true}
export function requirePeace(c){if(c.battle||c.journey.farm.active||c.dao.study||c.trades?.mine)throw Error('Hãy kết thúc chiến đấu, săn hoặc hoạt động chủ động trước.');}
export function debit(c,stones=0,materials={}){
 if(!Number.isSafeInteger(stones)||stones<0||BigInt(c.stones)<BigInt(stones))throw Error('Không đủ linh thạch.');
 for(const [id,n] of Object.entries(materials))if(!Number.isSafeInteger(n)||n<0||(c.inventory[id]||0)<n||c.journey.locked[id]||c.journey.bagStars?.[id])throw Error('Thiếu hoặc đã khóa nguyên liệu: '+id+'.');
 for(const [id,n] of Object.entries(materials))if(n)take(c,id,n);
 c.stones=String(BigInt(c.stones)-BigInt(stones));
}
export function credit(c,id,n){if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger((c.inventory[id]||0)+n))throw Error('Số lượng không hợp lệ.');c.inventory[id]=(c.inventory[id]||0)+n;discover(c,'item:'+id)}
export function receipt(c,id,fn){const e=expansion(c);if(typeof id!=='string'||id.length>100||!id)throw Error('Mã giao dịch không hợp lệ.');if(e.receipts.includes(id))return {duplicate:true};const result=fn();e.receipts.push(id);if(e.receipts.length>64)e.receipts.shift();return result}
