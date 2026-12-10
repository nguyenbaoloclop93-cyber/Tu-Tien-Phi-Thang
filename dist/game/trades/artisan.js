import {GEAR} from '../items.js';
import {findGear,worn,cleanGear} from '../equipment.js';
import {STAGES} from '../data.js';
import {catalog,FURNACES,FLAMES,ORES,REFINED,one} from './catalog.js';
import {spend,give,take,profession,count,awardXP,sample,requireGame as need} from './state.js';
const gemStats={kim:'atk',moc:'regen',thuy:'mana',hoa:'crit',tho:'def'};
const gearRealm=g=>STAGES[GEAR[g.base]?.stage]?.realm??0;
// Historical expansion slots remain protected without activating a second companion engine.
const assignedCompanion=(c,uid)=>Object.values(c.expansion?.companions||{}).some(owner=>
 owner&&typeof owner==='object'&&Object.values(owner.equipped||{}).includes(uid));
export function craftedStats(g){const a=g.artisan;if(!a)return {};
 const out={};if(a.gem){const key=gemStats[catalog[a.gem].element];out[key]=(key==='crit'?.004:key==='regen'?.15:1)*(a.gemLevel||1)}
 if(a.seal)out.statusResist=.004*a.seal;return out;
}
export function outfit(c,op,id,arg){
 const p=c.trades;
 if(op==='furnace'||op==='fire'){
  const bank=op==='fire'?p.fires:p.furnaces,x=one(op==='fire'?FLAMES:FURNACES,id);
  profession(c,'alchemy');need(x&&c.stage>=x.stage,'Cảnh giới chưa phù hợp.');
  if(arg==='select'){need(bank[id],'Chưa sở hữu.');p[op]=id;return}
  need((bank[id]||0)<(op==='fire'?5:1),'Đã sở hữu tối đa.');spend(c,x.price*(1+(bank[id]||0)));bank[id]=(bank[id]||0)+1;return;
 }
 const g=findGear(c,id);need(g&&!c.battle&&!g.locked&&!g.rerollCandidate&&!assignedCompanion(c,id),'Kết thúc giao chiến, tháo trang bị đồng hành, mở khóa và giải quyết thuộc tính tẩy luyện trước.');
 if(op==='bond'){
  need(c.stage>=13&&GEAR[g.base].slot==='relic'&&p.relic?.uid!==id,'Cần pháp bảo khác ở cảnh giới Kim Đan.');
  spend(c,p.relic?120:40);p.relic={uid:id,xp:0,level:1,element:c.root};p.spirit=null;count(c,'bond');return;
 }
 if(['feedRelic','awaken','feedSpirit'].includes(op)){
  need(p.relic?.uid===id,'Cần chọn pháp bảo bản mệnh.');
  if(op==='awaken'){need(!p.spirit&&p.relic.level>=2,'Pháp bảo cần đạt cấp 2.');spend(c,36);p.spirit={level:1,xp:0,bond:0,element:c.root};count(c,'spirit');return}
  if(op==='feedSpirit')need(p.spirit,'Khí linh chưa thức tỉnh.');
  take(c,REFINED[0].id,1);spend(c,4);
  if(op==='feedSpirit'){const s=p.spirit;s.xp=Math.min(400,s.xp+12);s.bond=Math.min(100,s.bond+3);s.level=Math.min(5,1+Math.floor(s.xp/100))}else nurture(c,25);
  return;
 }
 profession(c,'smith');need(!worn(c,g)&&!g.protected&&p.relic?.uid!==id,'Hãy chọn trang bị rời, chưa liên kết.');
 if(op==='inherit'){
  const donor=findGear(c,arg);need(donor&&donor!==g&&cleanGear(c,donor)&&donor.plus>g.plus&&GEAR[donor.base].slot===GEAR[g.base].slot&&gearRealm(g)>=gearRealm(donor),'Chọn vật hiến cùng loại, cường hóa cao hơn, không được bảo vệ và không vượt đại cảnh giới của trang bị nhận.');
  spend(c,20);g.plus=donor.plus;donor.plus=0;awardXP(c,'smith',3);return;
 }
 const a=g.artisan??={gem:null,gemLevel:0,seal:0};
 if(op==='repair'){need(g.condition&&g.condition.left<g.condition.max,'Trang bị chưa cần sửa.');take(c,ORES[0].id,1);spend(c,5);g.condition.left=g.condition.max}
 else if(op==='socket'){const gem=catalog[arg];need(gem?.category==='refined'&&gem.stage<=c.stage,'Chọn tinh thạch thuộc tính phù hợp.');take(c,arg,1);spend(c,4);if(a.gem)give(c,a.gem,1);a.gem=arg;a.gemLevel=1}
 else if(op==='unsocket'){need(a.gem,'Chưa khảm ngọc.');spend(c,2);give(c,a.gem,1);a.gem=null;a.gemLevel=0}
 else if(op==='polish'){need(a.gem&&a.gemLevel<5,'Ngọc trống hoặc đã đạt cấp 5.');take(c,a.gem,1);spend(c,5*a.gemLevel);a.gemLevel++}
 else if(op==='seal'){need(a.seal<5,'Ấn đạt cấp tối đa.');take(c,ORES[0].id,2);spend(c,8*(a.seal+1));a.seal++}
 else if(op==='reroll'){take(c,REFINED[0].id,1);spend(c,20);const k=['pierce','crit','accuracy','statusResist','leech'][Math.floor(sample(c.seed+(++p.serial))*5)];g.affix={[k]:.01+.005*g.rarity}}
 else if(op==='raise'){need(g.rarity<5,'Đã đạt phẩm tối đa.');take(c,REFINED[0].id,2+g.rarity);spend(c,30*(1+g.rarity));g.rarity++;c.journey.bestRarity=Math.max(c.journey.bestRarity,g.rarity)}
 else throw Error('Thao tác khí đạo không hợp lệ.');
 awardXP(c,'smith',3);
}
export function nurture(c,n){const r=c.trades.relic;if(!r)return;r.xp=Math.min(4500,r.xp+n);r.level=Math.min(10,1+Math.floor(r.xp/100))}
