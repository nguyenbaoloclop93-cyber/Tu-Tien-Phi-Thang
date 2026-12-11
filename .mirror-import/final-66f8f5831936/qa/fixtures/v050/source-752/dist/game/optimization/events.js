import {addQi} from '../adventure.js';
import {cultivationTarget} from '../realm-level.js';
import {debit,credit,requirePeace} from '../expansion/state.js';
import {ENCOUNTER_KINDS} from './catalog.js';
import {ensureOptimization,snapshotOptimization,dayAt,appendJournal,validTime,integer,reconcileState} from './state.js';
import {encounterOffers} from './deterministic.js';
export {stableHash,encounterOffers} from './deterministic.js';
// Separate deterministic stream. Looking at an encounter cannot advance combat RNG.
export function syncDailyEncounters(c,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thời gian không hợp lệ.');
 const o=ensureOptimization(c,now),e=o.encounters,day=Math.max(dayAt(now),o.automation.ledger.day);
 if(day>e.day){e.day=day;e.offers=encounterOffers(c,day)}return e;
}
export function encounterReward(c,kind){
 const qi=cultivationTarget(c)/100n,cap=200000n;
 return {stones:kind==='merchant'?-4:0,items:kind==='herb'?{herb:2}:kind==='ruins'?{mat01:1}:kind==='merchant'?{herb:1}:kind==='beast'?{spiritEssence:1}:{},qi:kind==='cultivation'?String(qi<cap?qi:cap):'0',mind:kind==='phenomenon'?1:0};
}
export function chooseDailyEncounter(c,encounterId,choice,now=c.lastAt,expectedDay){
 if(!validTime(now)||!['accept','decline'].includes(choice))throw Error('Lựa chọn cơ duyên không hợp lệ.');
 requirePeace(c);
 const working=structuredClone(c),e=syncDailyEncounters(working,now);
 if(integer(encounterId,0,2)&&integer(expectedDay,0))encounterId=expectedDay+':'+encounterId;
 const offer=e.offers.find(x=>x.id===encounterId);if(!offer)throw Error('Cơ duyên đã đổi ngày; hãy xem lại.');
 if(offer.claimed)return {duplicate:true,id:offer.id,choice:offer.choice};
 const expected=encounterOffers(working,e.day)[offer.index];if(expected.kind!==offer.kind)throw Error('Cơ duyên không khớp nguồn xác định.');
 const reward=encounterReward(working,offer.kind);
 if(choice==='accept'){
  if(Object.entries(reward.items).some(([id,n])=>(working.inventory[id]||0)+n>999999999))throw Error('Túi vật phẩm đã đầy.');
  if(reward.stones<0)debit(working,-reward.stones);
  for(const [id,n] of Object.entries(reward.items))credit(working,id,n);
  if(reward.qi!=='0')addQi(working,BigInt(reward.qi));
  if(reward.mind)working.dao.mind=Math.min(100,working.dao.mind+reward.mind);
 }
 offer.claimed=true;offer.choice=choice;
 appendJournal(working,'encounter',ENCOUNTER_KINDS[offer.kind].name,choice==='accept'?'Đã nhận cơ duyên '+offer.id:'Đã bỏ qua '+offer.id,now);
 reconcileState(c,working);return {duplicate:false,id:offer.id,choice,reward:choice==='accept'?reward:null};
}
export function dailyEncounterView(c,now=c.lastAt){
 const o=snapshotOptimization(c,now),day=Math.max(dayAt(now),o.encounters.day,o.automation.ledger.day),offers=o.encounters.day===day?o.encounters.offers:encounterOffers(c,day);
 return {day,remaining:offers.filter(x=>!x.claimed).length,offers:offers.map(x=>({...x,...ENCOUNTER_KINDS[x.kind],reward:encounterReward(c,x.kind),choices:[{id:'accept',name:'Đón nhận'},{id:'decline',name:'Bỏ qua'}]}))};
}
