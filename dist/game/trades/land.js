import {GEAR} from '../items.js';
import {makeGear,availableGear} from '../equipment.js';
import {SCROLLS} from '../scrolls.js';
import {grantBook} from '../dao-play.js';
import {AREAS} from '../world.js';
import {difficulty} from '../data.js';
import {WILD,catalog,HERBS,ORES,REFINED,TREASURES,PETS,FORMATIONS,CLUES,one} from './catalog.js';
import {spend,profession,awardXP,take,give,count,sample,rank,integer,requireGame as need} from './state.js';
import {currentJob} from './production.js';
import {activateBoost,tradeBonus} from './effects.js';
import {nurture} from './artisan.js';
import {professionBonus} from '../site-master/economy.js';
export const AGES=[1,10,50,100,500,1000,10000];
export const inRegion=(stage,area)=>stage>=area.stage&&stage<Math.min(41,area.stage===0?1:area.stage+4);
export function deposits(c){
 const area=AREAS[c.journey.area];return [...HERBS,...ORES,...WILD].filter(x=>inRegion(x.stage,area)&&x.stage<=c.stage&&(catalog[x.id].category!=='ore'||c.stage>=1));
}
export function stockNode(c,id){
 const p=c.trades,n=p.nodes[id];if(!n)return 5;
 return Math.min(5,n.qty+Math.floor((p.clock-n.at)/90000));
}
export function startGather(c,id){
 const p=c.trades,x=catalog[id],area=AREAS[c.journey.area];
 need(x&&deposits(c).some(z=>z.id===id)&&c.stage>=area.stage,'Nguồn này chưa mở tại khu vực đang đứng.');
 need(!p.mine&&!c.battle&&!c.dao.study&&!c.journey.farm.active&&currentJob(c)?.mode!=='active','Cần kết thúc hoạt động chính.');
 const remaining=stockNode(c,id);need(remaining>0,'Nguồn đã cạn, hồi một lượt sau 90 giây.');
 const old=p.nodes[id],at=old&&remaining<5?old.at+Math.floor((p.clock-old.at)/90000)*90000:p.clock;
 p.nodes[id]={qty:remaining-1,at};
 const roll=sample(c.seed+'/gather/'+(++p.serial));const tool=p.jobs[x.category==='ore'?'smith':'garden']?.tool||0;
 const forecast=p.forecast?.until>p.clock&&['resource','opportunity'].includes(p.forecast.kind);
 const rarePool=TREASURES.filter(x=>x.stage<=c.stage&&inRegion(x.stage,area));
 const rareItem=rarePool.length?rarePool[Math.floor(sample(c.seed+'/vein/'+p.serial)*rarePool.length)].id:null;
 const job=x.category==='ore'?'smith':'garden',yieldBonus=professionBonus(c,x.category==='ore'?'mine_yield':'gather_yield',job),baseQuantity=2+(roll<.25?1:0);
 const quantity=yieldBonus?Math.floor(baseQuantity*(1+yieldBonus)+sample(c.seed+'/yield/'+p.serial)):baseQuantity;
 p.mine={id,area:area.id,rareItem,left:Math.max(2000,Math.round((6000+500*x.stage)/(1+.08*tool)/(1+professionBonus(c,'craft_speed',job)))),quantity,rare:roll<Math.min(.48,.025+tool*.008+(forecast?.07:0)+tradeBonus(c,'luck')*.002+professionBonus(c,'rare_rate',job))};
}
export function finishGather(c){
 const p=c.trades,z=p.mine;if(!z||z.left>0)return;
 const rare=z.rare&&z.rareItem;
 if((c.inventory[z.id]||0)+z.quantity>999999999||rare&&(c.inventory[rare]||0)>=999999999)return;
 give(c,z.id,z.quantity);count(c,catalog[z.id].category==='ore'?'mine':'gather');
 const job=catalog[z.id].category==='ore'?'smith':'garden';if(p.jobs[job])awardXP(c,job,2);
 if(rare){give(c,rare,1);count(c,'treasure')}
 p.mine=null;
}
export function plant(c,index,id){
 const p=c.trades,x=one(HERBS,id);profession(c,'garden');need(integer(index,0,p.field.length-1)&&!p.field[index]&&x&&x.stage<=c.stage,'Chọn ô trống và giống đã mở.');
 const boosted=(c.inventory.seed04||0)>0&&!c.journey.locked.seed04;take(c,id,1);if(boosted)take(c,'seed04',1);spend(c,2);p.field[index]={id,age:0,water:false,fertilizer:false,ms:Math.round((60000+x.stage*5000)*(boosted?2/3:1)/(1+professionBonus(c,'farm_speed','garden')))};
}
export function fieldHarvestInfo(c,index){
 const p=c.trades,f=p.field[index];
 if(!p.jobs.garden||!f||f.age<f.ms)return {ready:false,reason:'Cây chưa trưởng thành.'};
 const year=plantAge(f),base=2+(f.fertilizer?1:0)+Math.min(3,Math.floor(Math.log10(year))),boost=professionBonus(c,'farm_yield','garden');
 const quantity=boost?Math.floor(base*(1+boost)+sample(c.seed+'/harvest/'+(p.serial+1))):base;
 const ready=(c.inventory[f.id]||0)+quantity<=999999999;
 return {ready,reason:ready?'':'Ngăn vật phẩm đã đầy.',quantity,grade:Math.min(5,1+Math.floor(Math.log10(year))),usesRoll:!!boost};
}
export function fieldAction(c,index,op){
 const p=c.trades;profession(c,'garden');
 if(op==='expand'){need(p.field.length<6,'Linh điền đã đủ 6 ô.');spend(c,20*p.field.length**2);p.field.push(null);return}
 const f=p.field[index];need(f,'Ô đất chưa gieo.');
 if(op==='harvest'){const harvest=fieldHarvestInfo(c,index);need(harvest.ready,harvest.reason);
  if(harvest.usesRoll)p.serial++;
  give(c,f.id,harvest.quantity,harvest.grade);p.field[index]=null;count(c,'garden');awardXP(c,'garden',4);return}
 if(op==='water'){need(!f.water,'Đã tưới.');spend(c,1);f.water=true}
 else if(op==='fertilize'){need(!f.fertilizer,'Đã bón.');take(c,HERBS[0].id,1);f.fertilizer=true}
 else throw Error('Thao tác linh điền không hợp lệ.');
}
export function plantAge(f){return AGES[Math.min(6,Math.floor(Math.log2(1+f.age/f.ms)))]}
export function formation(c,id,op){const p=c.trades;profession(c,'formation');
 if(op==='place'){const a=one(FORMATIONS,id);need(a&&a.stage<=c.stage&&!p.array,'Ô trận đang dùng hoặc chưa mở.');take(c,id,1);p.array={id,active:false,level:1,fuel:0};return}
 const a=p.array;need(a,'Chưa bố trí trận đồ.');
 if(op==='fuel'){need(a.fuel<900000,'Nhiên liệu đã đầy.');spend(c,4);a.fuel=Math.min(900000,a.fuel+one(FORMATIONS,a.id).seconds*1000)}
 else if(op==='toggle'){need(a.active||a.fuel>0,'Cần nạp nhiên liệu.');a.active=!a.active;}
 else if(op==='upgrade'){need(a.level<5,'Trận đã đạt cấp 5.');take(c,REFINED[0].id,a.level);spend(c,10*a.level);a.level++}
 else if(op==='remove'){need(!a.active,'Hãy dừng trận trước.');give(c,a.id,1);p.array=null}
 else throw Error('Thao tác trận pháp không hợp lệ.');
}
export function beast(c,id,op){const p=c.trades;profession(c,'beast');
 if(op==='egg'){const x=one(PETS,id);need(x&&x.stage<=c.stage&&!p.egg&&!p.pet,'Ô linh thú đã có chủ hoặc chưa mở.');if((c.inventory['egg_'+id]||0)>0&&!c.journey.locked['egg_'+id])take(c,'egg_'+id,1);else spend(c,x.price);p.egg={id,identified:false,left:60000+x.stage*2000,incubating:false};return}
 if(op==='identify'){need(p.egg&&!p.egg.identified,'Trứng đã giám định.');spend(c,3);p.egg.identified=true;return}
 if(op==='incubate'){need(p.egg?.identified&&!p.egg.incubating,'Cần giám định trước khi ấp.');p.egg.incubating=true;return}
 if(op==='tame'){need(p.egg?.incubating&&p.egg.left===0&&!p.pet,'Trứng chưa nở.');const x=one(PETS,p.egg.id);
  p.pet={id:x.id,uid:'beast'+(++p.serial),element:x.element,bloodline:x.name,quality:1+Math.floor(sample(c.seed+p.serial)*4),level:1,bond:1,xp:0};p.egg=null;awardXP(c,'beast',12);count(c,'beast');return}
 need(op==='feed'&&p.pet&&p.pet.bond<100,'Chưa thể cho ăn.');const enhanced=(c.inventory.feed04||0)>0&&!c.journey.locked.feed04;take(c,enhanced?'feed04':HERBS[0].id,enhanced?1:2);p.pet.bond=Math.min(100,p.pet.bond+(enhanced?10:5));p.pet.xp+=enhanced?16:8;p.pet.level=Math.min(10,1+Math.floor(p.pet.xp/20));awardXP(c,'beast',2);count(c,'beast');
}
export function antique(c,op){
 const p=c.trades,j=profession(c,'appraise');
 if(op==='find'){need(!p.sealed,'Đang giữ một cổ vật phong ấn.');spend(c,18);const serial=++p.serial;
  const pools={
   stack:[...TREASURES,...REFINED].filter(x=>x.stage<=c.stage),
   gear:Object.values(GEAR).filter(x=>!x.ownerType&&x.stage<=c.stage&&x.slot!=='relic'),
   relic:Object.values(GEAR).filter(x=>!x.ownerType&&x.stage<=c.stage&&x.slot==='relic'),
   egg:PETS.filter(x=>x.stage<=c.stage),book:Object.values(SCROLLS).filter(x=>x.stage<=c.stage)
  };
  const kinds=Object.keys(pools).filter(k=>pools[k].length),kind=kinds[Math.floor(sample(c.seed+'/type/'+serial)*kinds.length)];
  const pool=pools[kind],k=Math.floor(sample(c.seed+'/seal/'+serial)*pool.length);
  p.sealed={kind,id:pool[k].id,quality:1+Math.min(4,Math.floor(sample(c.seed+serial)*3)+Math.floor((rank(j.xp)+Math.min(3,j.tool/2)+(p.forecast?.kind==='antique'&&p.forecast.until>p.clock?2:0))/3)),at:p.clock};return}
 need(op==='reveal'&&p.sealed,'Không có cổ vật để giám.');
 const z=p.sealed;
 if(['gear','relic'].includes(z.kind))need(availableGear(c)>0,'Túi trang bị đầy. Cổ vật vẫn đang được giữ.');
 spend(c,4);const lens=(c.inventory.lens04||0)>0&&!c.journey.locked.lens04;
 if(lens)take(c,'lens04',1);
 const quality=Math.min(5,z.quality+(lens?1:0)+(sample(c.seed+'/master-appraise/'+z.at)<professionBonus(c,'rare_rate','appraise')?1:0));
 if(['gear','relic'].includes(z.kind))makeGear(c,z.id,quality,'Giám bảo',c.lastAt,{rng:Math.floor(sample(c.seed+z.id+z.at)*4294967296)});
 else if(z.kind==='book')grantBook(c,z.id);else if(z.kind==='egg')give(c,'egg_'+z.id,1,quality);
 else {give(c,z.id,1,quality);if(catalog[z.id].category==='treasure')count(c,'treasure')}
 p.sealed=null;count(c,'appraise');awardXP(c,'appraise',10);
}
export function divine(c,kind){const p=c.trades,j=profession(c,'divine');need(p.clock>=p.divineReady,'Thiên cơ chưa hồi.');const pool=CLUES.filter(x=>x.kind===kind);need(pool.length,'Chọn mục tiêu suy diễn.');spend(c,12);p.divineReady=p.clock+90000;
 const ink=(c.inventory.ink04||0)>0&&!c.journey.locked.ink04;if(ink)take(c,'ink04',1);
 const seed=c.seed+'/clue/'+(++p.serial),x=pool[Math.floor(sample(seed)*pool.length)],success=sample(seed+'success')<Math.min(.96,.55+j.tool*.03+rank(j.xp)*.025+(ink?.12:0)+professionBonus(c,'explore','divine'));
 p.forecast={id:x.id,kind:success?kind:'uncertain',until:p.clock+120000,success};count(c,'divine');awardXP(c,'divine',6);
}
export function useTreasure(c,id){const x=one(TREASURES,id),p=c.trades;need(x&&c.stage>=x.stage&&!c.battle,'Kỳ vật chưa thể sử dụng.');
 if(x.kind==='relic')need(p.relic,'Chưa kết bản mệnh.');
 if(x.kind==='mastery')need(c.dao.focus&&c.dao.library[c.dao.focus]?.learned,'Chọn công pháp đã học để lĩnh ngộ.');
 if(x.kind==='mastery')need(c.dao.library[c.dao.focus].xp<1200,'Công pháp đã đạt giới hạn.');
 if(x.kind==='foundation')need(c.dao.foundation<5,'Căn cơ đã đạt giới hạn.');
 take(c,id,1);
 if(x.kind==='relic')nurture(c,40);else if(x.kind==='mastery'){const b=c.dao.library[c.dao.focus];b.xp=Math.min(1200,b.xp+12)}
 else if(x.kind==='foundation')c.dao.foundation++;
 else {const k=({meridian:'channel',root:'root',body:'body',spirit:'soul'})[x.kind];p.merit[k]=Math.min(60,(p.merit[k]||0)+2)}
}
