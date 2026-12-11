// Deliberately independent of combat/stats: safe to import from stats.js.
import {realmOf} from '../expansion/catalog-core.js';
import {debit,credit,requirePeace} from '../expansion/state.js';
import {DOMICILE_BUILDINGS} from './catalog.js';
import {ensureOptimization,snapshotOptimization,appendJournal,dayAt,integer,own,validTime} from './state.js';
export function domicileBonuses(c){const l=c.optimization?.domicile?.levels;return {rate:(l?.meditation||0)*.005,hp:(l?.field||0)*.003,def:(l?.forge||0)*.003,mana:(l?.array||0)*.005}}
export const domicileRealmCap=c=>Math.min(10,Math.max(1,realmOf(c)+1));
export function domicileUpgradeInfo(c,id){
 if(!own(DOMICILE_BUILDINGS,id))throw Error('Công trình không tồn tại.');
 const level=c.optimization?.domicile.levels[id]||0,next=level+1,realmCap=domicileRealmCap(c),materials={mat01:next*2};
 if(next>=3)materials.refineDust=next-2;
 const reason=level>=10?'Đã đạt cấp 10':next>realmCap?'Cần cảnh giới cao hơn':null;
 return {...DOMICILE_BUILDINGS[id],level,next,maxLevel:10,realmCap,cost:{stones:20*next*next,materials},available:!reason,reason};
}
export function upgradeDomicile(c,id,expectedLevel,now=c.lastAt){
 if(!validTime(now)||!integer(expectedLevel,0,9))throw Error('Yêu cầu nâng công trình không hợp lệ.');
 requirePeace(c);const info=domicileUpgradeInfo(c,id);
 if(info.level!==expectedLevel)throw Error('Công trình đã thay đổi; hãy tải lại thông tin.');
 if(!info.available)throw Error(info.reason);
 debit(c,info.cost.stones,info.cost.materials);
 ensureOptimization(c,now).domicile.levels[id]=info.next;
 appendJournal(c,'domicile','Nâng '+info.name,'Cấp '+info.next+' · −'+info.cost.stones+' linh thạch',now);return info.next;
}
export function domicileHarvestInfo(c,now=c.lastAt){
 const d=snapshotOptimization(c,now).domicile,day=Math.max(dayAt(now),c.optimization?.automation?.ledger.day??0),level=d.levels.field;
 const ready=level>0&&day>d.harvestDay;
 return {day,ready,item:'herb',quantity:1+Math.floor(level/2),reason:level===0?'Cần xây Linh điền':ready?null:'Đã thu hoạch trong ngày'};
}
export function harvestDomicile(c,now=c.lastAt){
 requirePeace(c);const h=domicileHarvestInfo(c,now);if(!h.ready)throw Error(h.reason);
 if((c.inventory[h.item]||0)+h.quantity>999999999)throw Error('Túi vật phẩm đã đầy.');
 credit(c,h.item,h.quantity);ensureOptimization(c,now).domicile.harvestDay=h.day;
 appendJournal(c,'domicile','Thu hoạch linh điền','+'+h.quantity+' linh dược · một lần trong ngày',now);return h;
}
export function domicileView(c,now=c.lastAt){return {buildings:Object.keys(DOMICILE_BUILDINGS).map(id=>domicileUpgradeInfo(c,id)),bonuses:domicileBonuses(c),harvestReady:domicileHarvestInfo(c,now).ready,harvest:domicileHarvestInfo(c,now)}}
