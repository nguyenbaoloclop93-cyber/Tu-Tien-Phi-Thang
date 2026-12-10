import {take} from './trades/state.js';
import {GEAR,GOODS,EQUIP_SLOTS} from './items.js';
import {STAGES,ITEMS,qiN} from './data.js';
import {stats,power} from './stats.js';
import {rng,log,addQi,BALANCE} from './adventure.js';
import {makeGear,availableGear,addStack,findGear} from './equipment.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;

export const SECTS={
 thanhVan:{id:'thanhVan',name:'Thanh Vân Kiếm Tông',desc:'Chuyên tu kiếm ý, tăng mạnh Công kích và Bạo kích.',focus:'ATK · Bạo kích',bonuses:{atk:.04,crit:.01}},
 vanDuoc:{id:'vanDuoc',name:'Vạn Dược Linh Cốc',desc:'Hấp thu địa mạch linh tuyền, tăng Tốc độ tu luyện và Sinh mệnh.',focus:'Tu luyện · Sinh mệnh',bonuses:{rate:.05,hp:.035}},
 huyenVu:{id:'huyenVu',name:'Huyền Vũ Thần Tông',desc:'Trọng thủ bất động, gia tăng Phòng ngự và Giảm thương.',focus:'Phòng ngự · Kháng',bonuses:{def:.05,resist:.01}},
 thienCo:{id:'thienCo',name:'Thiên Cơ Tinh Các',desc:'Diễn toán thiên cơ, tăng Tốc độ, Chính xác và Ngộ đạo.',focus:'Tốc độ · Tu luyện',bonuses:{speed:.04,rate:.035,accuracy:.01}},
 linhTieu:{id:'linhTieu',name:'Linh Tiêu Đạo Điện',desc:'Tam hoa tụ đỉnh, cân bằng toàn diện chiến lực và linh lực.',focus:'Toàn diện',bonuses:{hp:.025,atk:.025,def:.025,rate:.03}},
 master_frost:{id:'master_frost',name:'Huyền Băng Đạo Viện',minStage:5,desc:'Giữ linh hải bền và chống nhiễu loạn khi giao chiến.',focus:'Linh lực · Kháng hiệu ứng',bonuses:{mana:.045,statusResist:.012}},
 master_shadow:{id:'master_shadow',name:'U Ảnh Hồn Tông',minStage:9,desc:'Lấy huyết khí từ đòn đánh để duy trì sức chiến đấu.',focus:'Hút máu · Sinh mệnh',bonuses:{hp:.03,leech:.008}},
 master_thunder:{id:'master_thunder',name:'Lôi Vân Các',minStage:9,desc:'Bộ pháp nhanh để né tránh và giữ nhịp tấn công.',focus:'Tốc độ · Né tránh',bonuses:{speed:.04,dodge:.008}},
 master_forge:{id:'master_forge',name:'Bách Luyện Sơn',minStage:13,desc:'Luyện kình lực vào giáp và binh khí, bền bỉ phá tuyến trước.',focus:'Phòng ngự · Xuyên giáp',bonuses:{def:.04,pierce:.01}},
 master_star:{id:'master_star',name:'Tinh Hà Pháp Tông',minStage:17,desc:'Kết hợp linh lực sâu với độ chính xác để đánh trận dài.',focus:'Linh lực · Chính xác',bonuses:{mana:.035,accuracy:.015}}
};
export const SECT_RANKS=['Đệ tử Ngoại môn','Đệ tử Nội môn','Chân truyền Đệ tử','Hộ pháp Chấp sự','Trưởng lão','Thái Thượng Trưởng Lão'];

export const EXPEDITIONS={
 thanhSon:{id:'thanhSon',name:'Thanh Sơn Bí Cảnh',stage:0,ms:45000,stones:18,qiMul:6,mat:2,desc:'Thung lũng linh khí sơ khai, thích hợp luyện khí thám hiểm.'},
 coMo:{id:'coMo',name:'Cổ Mộ Di Chỉ',stage:5,ms:90000,stones:55,qiMul:16,mat:5,desc:'Di tích tu sĩ thượng cổ lưu lạc bảo vật và đan dược.'},
 hoangVuc:{id:'hoangVuc',name:'Hoang Vực Long Mạch',stage:13,ms:150000,stones:160,qiMul:35,mat:10,desc:'Long khí hội tụ, ẩn chứa cường hóa thạch và bí bảo hiếm.'},
 tienKhue:{id:'tienKhue',name:'Tiên Khư Thái Cổ',stage:25,ms:240000,stones:420,qiMul:75,mat:18,desc:'Mảnh vỡ Tiên giới, phần thưởng trân quý bậc nhất.'}
};

export const CAVE_CHAMBERS={
 tuLinhTran:{id:'tuLinhTran',name:'Tụ Linh Trận',desc:'Tụ tập linh khí thiên địa, +6% tốc độ tu luyện mỗi cấp.',max:10,baseCost:25,perLevel:'rate'},
 linhTuyen:{id:'linhTuyen',name:'Linh Tuyền Nhãn',desc:'Dưỡng thần ích khí, +2 hồi phục mỗi nhịp và +6% linh lực mỗi cấp.',max:10,baseCost:20,perLevel:'mana'},
 luyenTheThat:{id:'luyenTheThat',name:'Luyện Thể Thất',desc:'Tôi luyện cân cốt, +4.5% Sinh mệnh và +4.5% Phòng ngự mỗi cấp.',max:10,baseCost:22,perLevel:'def'},
 ngoDaoDai:{id:'ngoDaoDai',name:'Ngộ Đạo Đài',desc:'Minh tâm kiến tính, +4.5% Công kích và +3% Sát thương bạo kích mỗi cấp.',max:10,baseCost:28,perLevel:'atk'}
};

export const SPIRITS={
 thanhLong:{id:'thanhLong',name:'Thanh Long Chiến Linh',element:'moc',cost:80,fx:'heal',desc:'Hợp kích triệu hồi Thanh Long Lôi Mộc, gây sát thương và hồi 12% sinh mệnh.',mul:.6},
 chuTuoc:{id:'chuTuoc',name:'Chu Tước Chiến Linh',element:'hoa',cost:110,fx:'burn',desc:'Hợp kích giáng Chu Tước Viêm Hỏa, gây sát thương cao và thiêu đốt đối thủ.',mul:.7},
 bachHo:{id:'bachHo',name:'Bạch Hổ Chiến Linh',element:'kim',cost:120,fx:'pierce',desc:'Hợp kích tung Bạch Hổ Sát Phạt, xuyên phá phòng ngự cực mạnh.',mul:.78},
 huyenVu:{id:'huyenVu',name:'Huyền Vũ Chiến Linh',element:'thuy',cost:100,fx:'shield',desc:'Hợp kích dựng Huyền Vũ Linh Giáp, tạo khiên hộ thể 18% HP.',mul:.55},
 kyLan:{id:'kyLan',name:'Kỳ Lân Thụy Thú',element:'tho',cost:160,fx:'all',desc:'Hợp kích giáng Thụy Khí toàn năng, tăng toàn bộ chỉ số và tu luyện.',mul:.68}
};

export const TITLES=[
 {id:'tanTu',name:'Tân Nhập Tiên Đồ',desc:'Đạt cảnh giới Luyện Thể trở lên.',check:c=>c.stage>=1,bonuses:{rate:.04,hp:.03}},
 {id:'bachChien',name:'Bách Chiến Kiếm Hồn',desc:'Chiến thắng ít nhất 25 trận đấu.',check:c=>c.wins>=25,bonuses:{atk:.06,crit:.02}},
 {id:'vanThach',name:'Tài Phú Kinh Thiên',desc:'Tích lũy tổng cộng từ 2.000 linh thạch trở lên.',check:c=>BigInt(c.journey?.earned||'0')>=2000n||BigInt(c.stones||'0')>=2000n,bonuses:{rate:.05,def:.04}},
 {id:'trangBi12',name:'Thập Nhị Bảo Khí',desc:'Trang bị cùng lúc tối thiểu 12 loại trang bị khác nhau.',check:c=>Object.keys(c.journey?.equipped||{}).length>=12,bonuses:{atk:.05,def:.05,hp:.05}},
 {id:'tamThap',name:'Tam Thập Tinh Tú Chủ',desc:'Lấp đầy cả 30 ô loại trang bị khác nhau.',check:c=>Object.keys(c.journey?.equipped||{}).length>=30,bonuses:{atk:.12,def:.12,hp:.12,rate:.1}},
 {id:'thapVuong',name:'Thí Luyện Tháp Vương',desc:'Vượt tối thiểu tầng 10 Tháp Thí Luyện.',check:c=>(c.systems?.tower?.best||0)>=10,bonuses:{atk:.08,pierce:.03}},
 {id:'cuuChuyen',name:'Cửu Chuyển Kim Thân',desc:'Đạt Tẩy Tủy bậc 5 hoặc Độ Kiếp bậc 5.',check:c=>(c.systems?.marrow?.rank||0)>=5||(c.systems?.tribulation?.level||0)>=5,bonuses:{hp:.09,def:.09,resist:.03}},
 {id:'thienTon',name:'Hỗn Độn Đạo Tôn',desc:'Đạt cảnh giới Nguyên Anh Hậu kỳ (bậc 20) trở lên.',check:c=>c.stage>=20,bonuses:{atk:.14,def:.12,hp:.14,rate:.12}}
];

export const SEALS={
 cong:{id:'cong',name:'Công Sát Ấn',desc:'+6% Công kích và +1.5% Bạo kích mỗi cấp.',max:10},
 thu:{id:'thu',name:'Bất Động Ấn',desc:'+6% Sinh mệnh và +6% Phòng ngự mỗi cấp.',max:10},
 toc:{id:'toc',name:'Thần Hành Ấn',desc:'+5% Tốc độ và +5% Tốc độ tu luyện mỗi cấp.',max:10},
 pha:{id:'pha',name:'Phá Giới Ấn',desc:'+2% Xuyên giáp và +6% Sát thương bạo kích mỗi cấp.',max:10}
};

export function newSystems(){
 return {
  tower:{floor:0,best:0,lastSweepAt:0},
  sect:{id:null,rank:0,contrib:0,tasksDone:0,readyAt:0},
  expedition:{active:null,completed:0,readyChests:0},
  tribulation:{level:0,exp:0},
  cave:{chambers:{tuLinhTran:0,linhTuyen:0,luyenTheThat:0,ngoDaoDai:0}},
  spirit:{active:null,unlocked:{},levels:{}},
  marrow:{rank:0,purity:0},
  titles:{equipped:null,unlocked:[]},
  seals:{daoYuan:0,marks:{cong:0,thu:0,toc:0,pha:0}}
 };
}

export function getSystems(c){
 return c.systems||newSystems();
}

export function ensureSystems(c){
 if(!c.systems)c.systems=newSystems();
 return c.systems;
}

export const spiritSoul=c=>c.systems?.spirit?.soul??100;
export function spendSpiritSoul(c,amount=10){
 const sp=c.systems?.spirit;
 if(!sp?.active||!sp.unlocked?.[sp.active]||!int(amount,1,100)||!int(sp.soul??100,amount,100))return false;
 sp.soul=(sp.soul??100)-amount;
 return true;
}

export function resonanceInfo(c){
 const eq=c.journey?.equipped||{};
 const count=Object.keys(eq).length;
 let totalPlus=0,totalRefine=0,totalGems=0,totalRarity=0,minRarity=9,rareCount=0;
 const groupCounts={offense:0,defense:0,accessory:0};
 for(const [slotKey,uid] of Object.entries(eq)){
  const grp=EQUIP_SLOTS[slotKey]?.group;
  if(grp)groupCounts[grp]++;
  const g=c.journey&&findGear(c,uid);
  if(g){
   totalPlus+=g.plus||0;
   totalRefine+=g.refine||0;
   totalRarity+=g.rarity||0;
   if(Array.isArray(g.gems))for(const gm of g.gems)totalGems+=gm?.tier||0;
   if(g.rarity<minRarity)minRarity=g.rarity;
   if(g.rarity>=2)rareCount++;
  }
 }
 if(!count)minRarity=0;
 const tiers=[
  {need:6,tier:1,name:'Nhất Giai Cộng Hưởng',pct:.04,rate:.01,crit:0,pierce:0,resist:0},
  {need:12,tier:2,name:'Nhị Giai Cộng Hưởng',pct:.09,rate:.03,crit:.01,pierce:0,resist:0},
  {need:18,tier:3,name:'Tam Giai Cộng Hưởng',pct:.16,rate:.06,crit:.025,pierce:.01,resist:.01},
  {need:24,tier:4,name:'Tứ Giai Cộng Hưởng',pct:.25,rate:.1,crit:.04,pierce:.02,resist:.02},
  {need:30,tier:5,name:'Tam Thập Tinh Túc Viên Mãn',pct:.4,rate:.16,crit:.07,pierce:.035,resist:.035}
 ];
 let active=null;
 for(const t of tiers)if(count>=t.need)active=t;
 const plusSteps=Math.floor(totalPlus/15);
 const nextTier=tiers.find(t=>count<t.need)||null;
 const groupBonus={
  offense:groupCounts.offense>=8,
  defense:groupCounts.defense>=8,
  accessory:groupCounts.accessory>=8
 };
 const axes=[
  {id:'slots',name:'Tam Thập Tinh Túc (Ô khác nhau)',val:count,milestones:[6,12,18,24,30],unit:' ô'},
  {id:'plus',name:'Bách Luyện Cường Hóa',val:totalPlus,milestones:[150,300,600,1000,1500],unit:'+'},
  {id:'refine',name:'Tinh Hà Ngưng Quang',val:totalRefine,milestones:[25,75,150,300,500],unit:'★'},
  {id:'gems',name:'Ngũ Sắc Linh Châu (Ngọc khảm)',val:totalGems,milestones:[10,25,50,80,120],unit:' cấp'},
  {id:'rarity',name:'Thiên Địa Pháp Khí (Phẩm chất)',val:totalRarity,milestones:[20,45,90,150,220],unit:' điểm'},
  {id:'groups',name:'Tam Tài Đồng Tông (Nhóm 8/10 ô)',val:(groupBonus.offense?1:0)+(groupBonus.defense?1:0)+(groupBonus.accessory?1:0),milestones:[1,2,3],unit:' bộ'}
 ].map(ax=>{
  let level=0;
  for(const m of ax.milestones)if(ax.val>=m)level++;
  const nextNeed=ax.milestones[level]||null;
  return {...ax,level,maxLevel:ax.milestones.length,nextNeed};
 });
 return {count,total:Object.keys(EQUIP_SLOTS).length,totalPlus,totalRefine,totalGems,totalRarity,groupCounts,groupBonus,axes,plusSteps,rareCount,minRarity,active,nextTier};
}

export function systemsBonuses(c){
 const out={hpMul:0,atkMul:0,defMul:0,manaMul:0,speedMul:0,rateMul:0,crit:0,critDamage:0,pierce:0,resist:0,statusResist:0,dodge:0,accuracy:0,regen:0};
 const res=resonanceInfo(c);
 if(res.active){
  out.hpMul+=res.active.pct;out.atkMul+=res.active.pct;out.defMul+=res.active.pct;
  out.rateMul+=res.active.rate;out.crit+=res.active.crit;out.pierce+=res.active.pierce;out.resist+=res.active.resist;
 }
 if(res.plusSteps>0){
  const p=res.plusSteps*.015;
  out.hpMul+=p;out.atkMul+=p;out.defMul+=p;
 }
 if(res.groupBonus.offense){out.atkMul+=.06;out.crit+=.015;out.pierce+=.015}
 if(res.groupBonus.defense){out.hpMul+=.06;out.defMul+=.06;out.resist+=.015}
 if(res.groupBonus.accessory){out.manaMul+=.08;out.rateMul+=.06;out.statusResist+=.02}
 const axMap=Object.fromEntries(res.axes.map(a=>[a.id,a.level]));
 if(axMap.plus>0){out.atkMul+=axMap.plus*.03;out.critDamage+=axMap.plus*.02}
 if(axMap.refine>0){out.hpMul+=axMap.refine*.04;out.atkMul+=axMap.refine*.03;out.defMul+=axMap.refine*.03}
 if(axMap.gems>0){out.speedMul+=axMap.gems*.02;out.manaMul+=axMap.gems*.03;out.accuracy+=axMap.gems*.008}
 if(axMap.rarity>0){out.hpMul+=axMap.rarity*.035;out.atkMul+=axMap.rarity*.035;out.rateMul+=axMap.rarity*.025}
 const s=c.systems;
 if(!s)return out;
 if(s.tower.best>0){
  const t=Math.min(120,s.tower.best);
  out.atkMul+=t*.004;out.defMul+=t*.004;
 }
 if(s.sect.id&&SECTS[s.sect.id]&&s.sect.rank>0){
  const b=SECTS[s.sect.id].bonuses;const r=s.sect.rank;
  if(b.atk)out.atkMul+=b.atk*r;
  if(b.def)out.defMul+=b.def*r;
  if(b.hp)out.hpMul+=b.hp*r;
  if(b.speed)out.speedMul+=b.speed*r;
  if(b.rate)out.rateMul+=b.rate*r;
  if(b.crit)out.crit+=b.crit*r;
  if(b.resist)out.resist+=b.resist*r;
  if(b.accuracy)out.accuracy+=b.accuracy*r;
  if(b.mana)out.manaMul+=b.mana*r;
  if(b.statusResist)out.statusResist+=b.statusResist*r;
  if(b.leech)out.leech=(out.leech||0)+b.leech*r;
  if(b.pierce)out.pierce+=b.pierce*r;
  if(b.dodge)out.dodge+=b.dodge*r;
 }
 if(s.tribulation.level>0){
  const lv=s.tribulation.level;
  out.hpMul+=lv*.025;out.defMul+=lv*.03;out.resist+=lv*.004;out.statusResist+=lv*.008;
 }
 const ch=s.cave.chambers;
 if(ch.tuLinhTran>0)out.rateMul+=ch.tuLinhTran*.06;
 if(ch.linhTuyen>0){out.regen+=ch.linhTuyen*2;out.manaMul+=ch.linhTuyen*.06}
 if(ch.luyenTheThat>0){out.hpMul+=ch.luyenTheThat*.045;out.defMul+=ch.luyenTheThat*.045}
 if(ch.ngoDaoDai>0){out.atkMul+=ch.ngoDaoDai*.045;out.critDamage+=ch.ngoDaoDai*.03}
 if(s.spirit.active&&s.spirit.unlocked[s.spirit.active]){
  const lv=s.spirit.levels[s.spirit.active]||1;
  out.atkMul+=.04+lv*.018;out.hpMul+=.03+lv*.015;out.defMul+=.03+lv*.015;
  if(s.spirit.active==='kyLan')out.rateMul+=.04+lv*.015;
 }
 if(s.marrow.rank>0){
  const r=s.marrow.rank;
  out.hpMul+=r*.04;out.atkMul+=r*.03;out.defMul+=r*.03;out.dodge+=r*.004;
 }
 if(s.marrow.purity>0){
  out.rateMul+=s.marrow.purity*.0025;out.crit+=s.marrow.purity*.0006;
 }
 if(s.titles.equipped){
  const t=TITLES.find(x=>x.id===s.titles.equipped);
  if(t){
   const b=t.bonuses;
   if(b.atk)out.atkMul+=b.atk;if(b.def)out.defMul+=b.def;if(b.hp)out.hpMul+=b.hp;
   if(b.rate)out.rateMul+=b.rate;if(b.crit)out.crit+=b.crit;if(b.pierce)out.pierce+=b.pierce;if(b.resist)out.resist+=b.resist;
  }
 }
 const mk=s.seals.marks;
 if(mk.cong>0){out.atkMul+=mk.cong*.06;out.crit+=mk.cong*.015}
 if(mk.thu>0){out.hpMul+=mk.thu*.06;out.defMul+=mk.thu*.06}
 if(mk.toc>0){out.speedMul+=mk.toc*.05;out.rateMul+=mk.toc*.05}
 if(mk.pha>0){out.pierce+=mk.pha*.02;out.critDamage+=mk.pha*.06}
 return out;
}

export function towerFoePower(floor){
 return Math.round(120*Math.pow(1.26,floor-1));
}

export function expeditionLeft(c){
 const act=c.systems?.expedition?.active;
 return act&&act.left>0?act.left:Infinity;
}

export function tickSystems(c,ms,now=c.lastAt){
 if(!Number.isSafeInteger(ms)||ms<=0)return;
 const spirit=c.systems?.spirit;
 if(c.training&&spirit?.active&&spirit.unlocked[spirit.active]){
  const soul=spirit.soul??100;
  if(soul<100){
   const total=BigInt(spirit.soulCarry||0)+BigInt(ms);
   const gain=total/1000n,room=BigInt(100-soul);
   spirit.soul=soul+Number(gain<room?gain:room);
   spirit.soulCarry=spirit.soul===100?0:Number(total%1000n);
  }else if(spirit.soulCarry)spirit.soulCarry=0;
 }
 const exp=c.systems?.expedition;
 if(!exp?.active||ms<=0)return;
 exp.active.left=Math.max(0,exp.active.left-ms);
 if(exp.active.left===0){
  const realm=EXPEDITIONS[exp.active.tier];
  exp.active=null;
  exp.completed++;
  exp.readyChests++;
  log(c,'item','Hoàn thành thám hiểm '+(realm?.name||'Bí Cảnh')+' · +1 Rương Bí Cảnh.',now);
 }
}

export function performSystem(c,op,arg='',now=Date.now()){
 const s=ensureSystems(c);
 switch(op){
  case 'towerChallenge':{
   if(s.tower.floor>=120)throw Error('Đã chinh phục đỉnh Tháp Thí Luyện (Tầng 120).');
   const nextFloor=s.tower.floor+1;
   const myPow=power(stats(c));
   const foePow=towerFoePower(nextFloor);
   if(myPow<foePow)throw Error('Chiến lực cần đạt '+foePow.toLocaleString('vi-VN')+' (hiện có '+myPow.toLocaleString('vi-VN')+').');
   s.tower.floor=nextFloor;
   if(nextFloor>s.tower.best)s.tower.best=nextFloor;
   const stones=12+nextFloor*8;
   const qiGain=BigInt(Math.round(5000*Math.pow(1.18,Math.min(40,nextFloor))));
   c.stones=String(BigInt(c.stones)+BigInt(stones));
   addQi(c,qiGain);
   addStack(c,'mat01',1+Math.floor(nextFloor/3),'Tháp Thí Luyện',now);
   let extra='';
   if(nextFloor%5===0){addStack(c,'essence',1,'Mốc Tháp Tầng '+nextFloor,now);addStack(c,'hpPill',2,'Mốc Tháp Tầng '+nextFloor,now);extra=' + Tụ Khí Đan & Hồi Xuân Đan'}
   const msg='Vượt Tháp Thí Luyện tầng '+nextFloor+' · +'+stones+' linh thạch, +'+qiN(qiGain)+' tu vi'+extra+'.';
   log(c,'combat',msg,now);
   return msg;
  }
  case 'towerSweep':{
   if(s.tower.best<1)throw Error('Hãy vượt ít nhất 1 tầng trước khi quét.');
   if(now-(s.tower.lastSweepAt||0)<30000)throw Error('Cần chờ 30 giây giữa mỗi lần quét Tháp.');
   s.tower.lastSweepAt=now;
   const stones=Math.max(10,s.tower.best*6);
   const mats=Math.max(1,Math.floor(s.tower.best/2));
   c.stones=String(BigInt(c.stones)+BigInt(stones));
   addStack(c,'mat01',mats,'Quét Tháp Thí Luyện',now);
   const msg='Quét Tháp tầng 1–'+s.tower.best+' · +'+stones+' linh thạch, +'+mats+' Cường Hóa Thạch.';
   log(c,'item',msg,now);
   return msg;
  }
  case 'sectJoin':{
   if(!own(SECTS,arg))throw Error('Tông môn không hợp lệ.');
   if(c.stage<(SECTS[arg].minStage||0))throw Error('Cần '+STAGES[SECTS[arg].minStage].title+' để gia nhập.');
   if(s.sect.id===arg)throw Error('Đang gia nhập tông môn này.');
   if(s.sect.id){
    const fee=20+s.sect.rank*15;
    if(BigInt(c.stones)<BigInt(fee))throw Error('Cần '+fee+' linh thạch phí chuyển tông môn.');
    c.stones=String(BigInt(c.stones)-BigInt(fee));
    s.sect.rank=Math.max(1,s.sect.rank);
   }else{
    s.sect.rank=1;
   }
   s.sect.id=arg;
   const msg='Gia nhập '+SECTS[arg].name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'sectTask':{
   if(!s.sect.id)throw Error('Hãy gia nhập một tông môn trước.');
   if(now<(s.sect.readyAt||0))throw Error('Nhiệm vụ tông môn đang hồi ('+Math.ceil((s.sect.readyAt-now)/1000)+' giây).');
   s.sect.readyAt=now+20000;
   const gainContrib=15+s.sect.rank*8+Math.floor(c.stage/3)*2;
   const gainStones=10+s.sect.rank*6;
   s.sect.contrib+=gainContrib;
   s.sect.tasksDone++;
   c.stones=String(BigInt(c.stones)+BigInt(gainStones));
   const msg='Hoàn thành tông vụ · +'+gainContrib+' cống hiến, +'+gainStones+' linh thạch.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'sectPromote':{
   if(!s.sect.id)throw Error('Chưa gia nhập tông môn.');
   if(s.sect.rank>=SECT_RANKS.length-1)throw Error('Đã đạt chức vị cao nhất trong tông môn.');
   const need=(s.sect.rank+1)*45;
   if(s.sect.contrib<need)throw Error('Cần '+need+' điểm cống hiến.');
   s.sect.contrib-=need;
   s.sect.rank++;
   const msg='Thăng chức '+SECT_RANKS[s.sect.rank]+' tại '+SECTS[s.sect.id].name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'sectBuy':{
   if(!s.sect.id)throw Error('Chưa gia nhập tông môn.');
   const shop={hpPill:{cost:18,qty:2},mpPill:{cost:18,qty:2},mat01:{cost:22,qty:3},essence:{cost:35,qty:1},insightStone:{cost:45,qty:1}};
   const row=shop[arg];if(!row)throw Error('Vật phẩm Tông môn không hợp lệ.');
   if(s.sect.contrib<row.cost)throw Error('Cần '+row.cost+' cống hiến.');
   s.sect.contrib-=row.cost;
   addStack(c,arg,row.qty,'Kho Tông Môn',now);
   const msg='Đổi '+row.qty+' '+(GOODS[arg]?.name||ITEMS[arg]?.name||arg)+' từ Tông Môn.';
   log(c,'item',msg,now);
   return msg;
  }
  case 'expStart':{
   const realm=EXPEDITIONS[arg];if(!realm)throw Error('Bí cảnh không tồn tại.');
   if(c.stage<realm.stage)throw Error('Cần đạt '+STAGES[realm.stage].title+'.');
   if(s.expedition.active)throw Error('Đang có một đội thám hiểm Bí Cảnh.');
   s.expedition.active={tier:arg,left:realm.ms,ms:realm.ms};
   const msg='Phái phân thân thám hiểm '+realm.name+' ('+Math.round(realm.ms/1000)+'s).';
   log(c,'system',msg,now);
   return msg;
  }
  case 'expClaim':{
   if(s.expedition.readyChests<=0)throw Error('Chưa có rương Bí Cảnh để mở.');
   const n=s.expedition.readyChests;
   s.expedition.readyChests=0;
   const mult=1+Math.floor(c.stage/5);
   const stones=n*28*mult;
   const mats=n*3;
   const qiGain=BigInt(n)*BigInt(12000*mult);
   c.stones=String(BigInt(c.stones)+BigInt(stones));
   addQi(c,qiGain);
   addStack(c,'mat01',mats,'Rương Bí Cảnh',now);
   addStack(c,'herb',n,'Rương Bí Cảnh',now);
   let gearCount=0;
   const eligible=Object.values(GEAR).filter(g=>g.stage<=c.stage);
   for(let i=0;i<n&&availableGear(c)>0&&eligible.length;i++){
    const pick=eligible[Math.floor(rng(c)*eligible.length)];
    const rarity=rng(c)<.25?2:1;
    makeGear(c,pick.id,rarity,'Bí Cảnh',now);
    gearCount++;
   }
   const msg='Mở '+n+' rương Bí Cảnh · +'+stones+' linh thạch, +'+mats+' Cường Hóa Thạch'+(gearCount?', +'+gearCount+' trang bị':'')+'.';
   log(c,'item',msg,now);
   return msg;
  }
  case 'temperTribulation':{
   if(s.tribulation.level>=30)throw Error('Độ Kiếp Luyện Thể đã đạt cực hạn (Bậc 30).');
   const st=stats(c);
   if(c.hp<Math.ceil(st.hp*.25))throw Error('Sinh mệnh phải đạt ít nhất 25% để dẫn thiên lôi.');
   const cost=15+s.tribulation.level*12;
   if(BigInt(c.stones)<BigInt(cost))throw Error('Cần '+cost+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(cost));
   c.hp=Math.max(1,c.hp-Math.max(1,Math.floor(st.hp*.08)));
   if(c.battle?.model===2)c.battle.p.hp=c.hp;
   s.tribulation.exp+=1;
   const needExp=1+Math.floor(s.tribulation.level/5);
   let msg='Dẫn thiên lôi tôi thể ('+s.tribulation.exp+'/'+needExp+').';
   if(s.tribulation.exp>=needExp){
    s.tribulation.exp=0;s.tribulation.level++;
    msg='Độ Kiếp Luyện Thể đột phá Bậc '+s.tribulation.level+'!';
   }
   log(c,'cultivation',msg,now);
   return msg;
  }
  case 'caveUpgrade':{
   const ch=CAVE_CHAMBERS[arg];if(!ch)throw Error('Công trình Động phủ không hợp lệ.');
   const lv=s.cave.chambers[arg]||0;
   if(lv>=ch.max)throw Error(ch.name+' đã đạt cấp tối đa.');
   const stones=ch.baseCost*(lv+1);
   const mats=lv>=3?lv-2:0;
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   if(mats>0&&((c.inventory.mat01||0)<mats||c.journey.locked.mat01))throw Error('Cần '+mats+' Cường Hóa Thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   if(mats>0)take(c,'mat01',mats);
   s.cave.chambers[arg]=lv+1;
   const msg='Nâng cấp '+ch.name+' lên Cấp '+(lv+1)+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'spiritUnlock':{
   if(c.battle)throw Error('Hãy kết thúc trận trước khi thay đổi Chiến Linh.');
   const sp=SPIRITS[arg];if(!sp)throw Error('Chiến Linh không hợp lệ.');
   if(s.spirit.unlocked[arg])throw Error('Đã mở khóa Chiến Linh này.');
   if(BigInt(c.stones)<BigInt(sp.cost))throw Error('Cần '+sp.cost+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(sp.cost));
   s.spirit.unlocked[arg]=true;
   s.spirit.levels[arg]=1;
   s.spirit.active=arg;
   const msg='Triệu hồi và xuất chiến '+sp.name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'spiritEquip':{
   if(c.battle)throw Error('Hãy kết thúc trận trước khi thay đổi Chiến Linh.');
   if(!own(SPIRITS,arg)||!s.spirit.unlocked[arg])throw Error('Chưa mở khóa Chiến Linh này.');
   s.spirit.active=s.spirit.active===arg?null:arg;
   const msg=s.spirit.active?'Xuất chiến '+SPIRITS[arg].name+'.':'Thu hồi Chiến Linh.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'spiritUpgrade':{
   if(c.battle)throw Error('Hãy kết thúc trận trước khi bồi dưỡng Chiến Linh.');
   const sp=SPIRITS[arg];if(!sp||!s.spirit.unlocked[arg])throw Error('Chưa sở hữu Chiến Linh này.');
   const lv=s.spirit.levels[arg]||1;
   if(lv>=10)throw Error('Chiến Linh đã đạt cấp tối đa (Cấp 10).');
   const stones=45*lv;
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   s.spirit.levels[arg]=lv+1;
   const msg='Tăng bậc '+sp.name+' lên Cấp '+(lv+1)+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'spiritReplenish':{
   const sp=s.spirit;
   if(!sp.active||!sp.unlocked[sp.active])throw Error('Hãy xuất chiến một Chiến Linh trước.');
   if((sp.soul??100)>=100)throw Error('Hồn lực đã đầy.');
   if((c.inventory.soulCrystal||0)<1||c.journey.locked.soulCrystal)throw Error('Cần một Hồn Tinh chưa khóa.');
   take(c,'soulCrystal',1);
   const gain=Math.min(50,100-(sp.soul??100));sp.soul=(sp.soul??100)+gain;
   if(sp.soul===100)sp.soulCarry=0;
   const msg='Bồi dưỡng Chiến Linh · +'+gain+' hồn lực.';log(c,'system',msg,now);return msg;
  }
  case 'marrowCleanse':{
   if(s.marrow.rank>=12)throw Error('Tẩy Tủy đã đạt Thần Cốt Viên Mãn (Bậc 12).');
   const stones=20+s.marrow.rank*18;
   const herbs=2+s.marrow.rank;
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   if((c.inventory.herb||0)<herbs||c.journey.locked.herb)throw Error('Cần '+herbs+' Linh thảo.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   take(c,'herb',herbs);
   s.marrow.rank++;
   const msg='Tẩy Tủy Cải Tạo thành công · Bậc '+s.marrow.rank+'.';
   log(c,'cultivation',msg,now);
   return msg;
  }
  case 'rootRefine':{
   if(s.marrow.purity>=100)throw Error('Độ tinh khiết Linh căn đã đạt 100%.');
   const stones=18+Math.floor(s.marrow.purity/5)*8;
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   if((c.inventory.essence||0)<1||c.journey.locked.essence)throw Error('Cần 1 Tụ Khí Đan.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   take(c,'essence',1);
   s.marrow.purity=Math.min(100,s.marrow.purity+5);
   const msg='Tinh luyện Linh căn lên '+s.marrow.purity+'%.';
   log(c,'cultivation',msg,now);
   return msg;
  }
  case 'titleClaim':{
   const t=TITLES.find(x=>x.id===arg);if(!t)throw Error('Danh hiệu không tồn tại.');
   if(s.titles.unlocked.includes(arg))throw Error('Đã mở khóa danh hiệu này.');
   if(!t.check(c))throw Error('Chưa đạt điều kiện: '+t.desc);
   s.titles.unlocked.push(arg);
   if(!s.titles.equipped)s.titles.equipped=arg;
   const msg='Nhận danh hiệu Thiên Đạo · '+t.name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'titleEquip':{
   if(arg&&!s.titles.unlocked.includes(arg))throw Error('Chưa mở khóa danh hiệu này.');
   s.titles.equipped=s.titles.equipped===arg?null:arg||null;
   const msg=s.titles.equipped?'Trang bị danh hiệu '+TITLES.find(x=>x.id===s.titles.equipped).name+'.':'Gỡ danh hiệu.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'sealCondense':{
   const stones=50;
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần 50 linh thạch để ngưng tụ Đạo Nguyên.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   const gain=1+Math.floor(c.stage/5)+Math.floor(s.tower.best/10);
   s.seals.daoYuan+=gain;
   const msg='Ngưng tụ +'+gain+' Đạo Nguyên Luân Hồi.';
   log(c,'cultivation',msg,now);
   return msg;
  }
  case 'sealEngrave':{
   const mk=SEALS[arg];if(!mk)throw Error('Ấn ký không hợp lệ.');
   const lv=s.seals.marks[arg]||0;
   if(lv>=mk.max)throw Error(mk.name+' đã viên mãn.');
   const need=2+lv*2;
   if(s.seals.daoYuan<need)throw Error('Cần '+need+' Đạo Nguyên.');
   s.seals.daoYuan-=need;
   s.seals.marks[arg]=lv+1;
   const msg='Khắc '+mk.name+' lên Bậc '+(lv+1)+'.';
   log(c,'system',msg,now);
   return msg;
  }
  default:throw Error('Thao tác Tiên Đạo Các không hợp lệ.');
 }
}

export function validSystems(s){
 if(!obj(s))return false;
 const t=s.tower;if(!obj(t)||!int(t.floor,0,120)||!int(t.best,0,120)||t.floor>t.best||!int(t.lastSweepAt))return false;
 const sc=s.sect;if(!obj(sc)||(sc.id!==null&&!own(SECTS,sc.id))||!int(sc.rank,0,SECT_RANKS.length-1)||!int(sc.contrib)||!int(sc.tasksDone)||!int(sc.readyAt))return false;
 const ex=s.expedition;if(!obj(ex)||!int(ex.completed)||!int(ex.readyChests))return false;
 if(ex.active!==null&&(!obj(ex.active)||!own(EXPEDITIONS,ex.active.tier)||!int(ex.active.ms,1000,1000000)||!int(ex.active.left,0,ex.active.ms)))return false;
 const tr=s.tribulation;if(!obj(tr)||!int(tr.level,0,30)||!int(tr.exp,0,100))return false;
 const cv=s.cave;if(!obj(cv)||!obj(cv.chambers)||!Object.keys(CAVE_CHAMBERS).every(k=>int(cv.chambers[k],0,CAVE_CHAMBERS[k].max)))return false;
 const sp=s.spirit;if(!obj(sp)||(sp.active!==null&&!own(SPIRITS,sp.active))||!obj(sp.unlocked)||!obj(sp.levels))return false;
 if(sp.soul!==undefined&&!int(sp.soul,0,100)||sp.soulCarry!==undefined&&!int(sp.soulCarry,0,999))return false;
 if(sp.active!==null&&(!sp.unlocked[sp.active]||!int(sp.levels[sp.active],1,10)))return false;
 for(const [k,v] of Object.entries(sp.unlocked))if(!own(SPIRITS,k)||typeof v!=='boolean')return false;
 for(const [k,v] of Object.entries(sp.levels))if(!own(SPIRITS,k)||!int(v,1,10))return false;
 const mr=s.marrow;if(!obj(mr)||!int(mr.rank,0,12)||!int(mr.purity,0,100))return false;
 const tl=s.titles;if(!obj(tl)||(tl.equipped!==null&&!TITLES.some(x=>x.id===tl.equipped))||!Array.isArray(tl.unlocked)||new Set(tl.unlocked).size!==tl.unlocked.length||!tl.unlocked.every(id=>TITLES.some(x=>x.id===id)))return false;
 const sl=s.seals;if(!obj(sl)||!int(sl.daoYuan)||!obj(sl.marks)||!Object.keys(SEALS).every(k=>int(sl.marks[k],0,SEALS[k].max)))return false;
 return true;
}
