import {BEAST_SPECIES,performCompanion,petQiTarget} from '../companions.js';
import {trackMission} from '../missions.js';
import {log} from '../adventure.js';
import {AREAS} from '../world.js';
import {ensureOptimization,appendJournal,validTime,reconcileState} from './state.js';
import {realmOf,debit,credit,requirePeace} from './resources.js';
import {ensureCompanionOperations,expeditionDevelopmentQuote,observeCompanionExpedition,validCompanionOperations} from '../pham-gioi/companion-operations.js';
import {companionLedger,observeCompanionInvestment} from '../pham-gioi/companion-ledger.js';

// The Site's existing companions are authoritative. Optional expeditions use
// those same pet IDs; no duplicate expansion pet is created or trained.
function pet(c,id){const p=c.companions?.pets?.[id];if(!p||!Object.hasOwn(BEAST_SPECIES,id))throw Error('Chưa sở hữu linh thú này.');return p;}
function gainPetQi(p,amount){
 if(p.level>=60)return 0;
 p.qi=Math.min(999999999,p.qi+amount);
 let levels=0;
 while(p.level<60&&p.qi>=petQiTarget(p)){p.qi-=petQiTarget(p);p.level++;levels++;}
 return levels;
}
export function companionCommand(c,op,arg,now){
 const result=performCompanion(c,op,arg,now);
 trackMission(c,'companion',1,now);
 return result;
}
export function startCompanionExpedition(c,id,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thám hiểm không hợp lệ.');
 requirePeace(c);pet(c,id);
 const o=ensureOptimization(c,now);
 if(o.companionExpedition)throw Error('Đang có một chuyến thám hiểm.');
 if(c.companions.activePet===id)throw Error('Chỉ linh thú nghỉ chiến có thể đi thám hiểm.');
 const before=companionLedger(c)?{stones:c.stones,inventory:{...c.inventory}}:null;debit(c,5);if(before)observeCompanionInvestment(c,'pet',id,before,now);
 o.companionExpedition={id,remaining:3600000,realm:realmOf(c)};
 appendJournal(c,'companion','Linh thú thám hiểm',BEAST_SPECIES[id].name+' · 60 phút · −5 linh thạch',now);
 return o.companionExpedition;
}
export function startRoutedCompanionExpedition(c,request,expectedToken,now=c.lastAt){
 if(!validTime(now))throw Error('Mốc thám hiểm không hợp lệ.');
 const q=expeditionDevelopmentQuote(c,request);if(q.token!==expectedToken)throw Error('Tuyến thám hiểm hoặc vật tư đã đổi; xem lại chuyến.');if(!q.available)throw Error(q.reason);
 const w=structuredClone(c);ensureCompanionOperations(w,now);const o=ensureOptimization(w,now);debit(w,q.stones,q.items);observeCompanionInvestment(w,'pet',request.id,c,now);
 o.companionExpedition={id:request.id,remaining:q.duration,realm:AREAS[q.route].realm,development:{version:1,route:q.route,pace:q.pace,target:q.target,support:q.support,bond:q.bond,item:q.item,quantity:q.quantity,qi:q.qi,duration:q.duration,startedAt:now}};
 if(!validCompanionOperations(w))throw Error('Biên nhận thám hiểm không hợp lệ.');
 appendJournal(w,'companion','Phái linh thú theo tuyến',BEAST_SPECIES[q.id].name+' · '+Math.ceil(q.duration/60000)+' phút · −'+q.stones+' linh thạch',now);
 reconcileState(c,w);return structuredClone(o.companionExpedition);
}
export function tickCompanionExpedition(c,ms){
 const x=c.optimization?.companionExpedition;
 if(x&&ms>0)x.remaining=Math.max(0,x.remaining-ms);
}
export function claimCompanionExpedition(c,now=c.lastAt){
 if(c.optimization?.companionExpedition?.development){
  requirePeace(c);if(!validTime(now)||!validCompanionOperations(c))throw Error('Biên nhận thám hiểm không hợp lệ.');
  const w=structuredClone(c),o=ensureOptimization(w,now),x=o.companionExpedition,d=x.development;if(x.remaining!==0)throw Error('Chuyến thám hiểm chưa kết thúc.');
  const p=pet(w,x.id);credit(w,d.item,d.quantity);gainPetQi(p,d.qi);observeCompanionExpedition(w,x,now);o.companionExpedition=null;trackMission(w,'companion',1,now);
  appendJournal(w,'companion','Linh thú hoàn thành tuyến',BEAST_SPECIES[x.id].name+' · +'+d.quantity+' '+d.item+' · +'+d.qi+' tu vi đồng hành',now);
  reconcileState(c,w);return {id:x.id,items:{[d.item]:d.quantity},qi:d.qi,route:d.route};
 }
 requirePeace(c);
 const o=ensureOptimization(c,now),x=o.companionExpedition;
 if(!x||x.remaining!==0)throw Error('Chuyến thám hiểm chưa kết thúc.');
 const p=pet(c,x.id);
 // Credit checks capacity before changing any pet state or clearing the receipt.
 credit(c,'beastCore',3);
 gainPetQi(p,60*x.realm);
 observeCompanionExpedition(c,x,now);
 o.companionExpedition=null;
 trackMission(c,'companion',1,now);
 appendJournal(c,'companion','Linh thú trở về',BEAST_SPECIES[x.id].name+' · +3 Yêu đan · +'+(60*x.realm)+' tu vi đồng hành',now);
 return {id:x.id,items:{beastCore:3},qi:60*x.realm};
}
export function companionExpeditionView(c){
 const x=c.optimization?.companionExpedition;
 return x?{...x,name:BEAST_SPECIES[x.id]?.name||x.id,ready:x.remaining===0}:null;
}
export function feedCompanion(c,id,now=c.lastAt){
 requirePeace(c);const p=pet(c,id);
 if(p.level>=60)throw Error('Linh thú đã đạt Cấp 60.');
 if(c.optimization?.companionExpedition?.id===id)throw Error('Linh thú đang thám hiểm.');
 const before=companionLedger(c)?{stones:c.stones,inventory:{...c.inventory}}:null;debit(c,2,{herb04_hoi_xuan:2});if(before)observeCompanionInvestment(c,'pet',id,before,now);
 gainPetQi(p,50);trackMission(c,'companion',1,now);
 log(c,'cultivation','Cho '+BEAST_SPECIES[id].name+' ăn · +50 tu vi đồng hành.',now);
 return p;
}
export function chargePuppet(c,id,now=c.lastAt){
 requirePeace(c);const p=c.companions?.puppets?.[id];
 if(!p)throw Error('Chưa sở hữu khôi lỗi này.');
 if(p.energy>=1000)throw Error('Năng lượng đã đầy.');
 const before=companionLedger(c)?{stones:c.stones,inventory:{...c.inventory},energy:p.energy}:null;debit(c,5,{mat01:1});p.energy=1000;if(before)observeCompanionInvestment(c,'puppet',id,before,now);trackMission(c,'companion',1,now);
 log(c,'system','Đã tiếp đầy năng lượng khôi lỗi.',now);return p;
}
