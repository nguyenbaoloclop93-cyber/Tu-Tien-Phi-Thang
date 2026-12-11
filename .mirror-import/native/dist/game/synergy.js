import {STAGES} from './data.js';
import {BEAST_SPECIES,getCompanions} from './companions.js';
import {findGear} from './equipment.js';
import {resonanceInfo} from './systems.js';

export const SYNERGIES = [
 {
  id:'syn_root_pet',
  name:'Ngũ Hành Tương Sinh',
  systems:['Linh Căn','Linh Thú'],
  desc:'Linh căn bản thân trùng ngũ hành với Linh Thú đang xuất chiến.',
  effect:'+12% ATK/HP · +10% Tu luyện · +8% Nguyên tố',
  check:c=>{
   const comp=getCompanions(c);
   const pid=comp.activePet;
   return !!(pid&&BEAST_SPECIES[pid]?.element===c.root);
  },
  bonuses:{atkMul:.12,hpMul:.12,rateMul:.1,elemental:.08},
  combatSkill:{name:'Ngũ Hành Cộng Chấn',mul:.8,fx:'power'}
 },
 {
  id:'syn_pet_form',
  name:'Linh Thú Ngự Trận',
  systems:['Linh Thú','Trận Pháp'],
  desc:'Đồng thời kích hoạt 1 Linh Thú và 1 Trận Pháp chiến đấu.',
  effect:'+14% ATK · +10% Tốc độ · Linh Thú +25% uy lực trong trận',
  check:c=>{
   const comp=getCompanions(c);
   return !!(comp.activePet&&comp.activeFormation);
  },
  bonuses:{atkMul:.14,speedMul:.1},
  combatSkill:{name:'Thú Trận Hợp Kích',mul:1.05,fx:'break'}
 },
 {
  id:'syn_puppet_art',
  name:'Khôi Lỗi Hạch Tâm',
  systems:['Khôi Lỗi','Pháp Bảo Riêng'],
  desc:'Xuất chiến Khôi Lỗi cùng Pháp Bảo Riêng thức tỉnh Bậc 2 trở lên.',
  effect:'+18% ATK/HP · +4% Xuyên giáp · Khôi Lỗi Bạo Phát',
  check:c=>{
   const comp=getCompanions(c),aid=comp.activeArtifact;
   return !!(comp.activePuppet&&aid&&(comp.artifacts[aid]?.awaken||0)>=2);
  },
  bonuses:{atkMul:.18,hpMul:.18,pierce:.04},
  combatSkill:{name:'Hạch Tâm Quá Tải',mul:1.35,fx:'stun'}
 },
 {
  id:'syn_dual_guard',
  name:'Song Vệ Hộ Đạo',
  systems:['Linh Thú','Khôi Lỗi'],
  desc:'Xuất chiến đồng thời cả 1 Linh Thú và 1 Khôi Lỗi.',
  effect:'+15% ATK/DEF · +20% HP · Hợp kích Liên Thủ',
  check:c=>{
   const comp=getCompanions(c);
   return !!(comp.activePet&&comp.activePuppet);
  },
  bonuses:{atkMul:.15,defMul:.15,hpMul:.2},
  combatSkill:{name:'Song Vệ Liên Kích',mul:1.25,fx:'break'}
 },
 {
  id:'syn_gear_natal',
  name:'Thần Binh Tế Luyện',
  systems:['Trang Bị +15','Pháp Bảo Riêng'],
  desc:'Có tối thiểu 10 trang bị đang mặc đạt +15 và Pháp Bảo Riêng Tầng 5+.',
  effect:'+18% ATK · +5% Xuyên giáp · +6% Bạo kích',
  check:c=>{
   const comp=getCompanions(c),aid=comp.activeArtifact;
   if(!aid||(comp.artifacts[aid]?.level||0)<5)return false;
   let cnt=0;
   for(const uid of Object.values(c.journey?.equipped||{})){const g=findGear(c,uid);if(g&&g.plus>=15)cnt++}
   return cnt>=10;
  },
  bonuses:{atkMul:.18,pierce:.05,crit:.06}
 },
 {
  id:'syn_30_form',
  name:'Tam Thập Tinh Túc · Khôi Trận',
  systems:['30 Ô Trang Bị','Trận Pháp'],
  desc:'Trang bị đủ 30/30 ô và nâng Trận Pháp đang dùng lên Cấp 3+.',
  effect:'+22% HP/ATK/DEF · +12% Tu luyện',
  check:c=>{
   const comp=getCompanions(c),fid=comp.activeFormation;
   return Object.keys(c.journey?.equipped||{}).length>=30&&!!fid&&(comp.formations[fid]||0)>=3;
  },
  bonuses:{hpMul:.22,atkMul:.22,defMul:.22,rateMul:.12}
 },
 {
  id:'syn_sect_spirit',
  name:'Tông Môn Chiến Linh',
  systems:['Tông Môn','Chiến Linh'],
  desc:'Đạt chức vị Nội môn (Bậc 2+) tại Tông Môn và xuất chiến Chiến Linh.',
  effect:'+12% ATK/HP · +10% Tu luyện · +3% Kháng thương',
  check:c=>!!(c.systems?.sect?.id&&(c.systems.sect.rank||0)>=2&&c.systems.spirit?.active),
  bonuses:{atkMul:.12,hpMul:.12,rateMul:.1,resist:.03}
 },
 {
  id:'syn_codex_dao',
  name:'Bác Cổ Thông Kim',
  systems:['Đồ Giám','Đạo Pháp'],
  desc:'Mở khóa ≥ 25 mục Đồ Giám và Căn cơ Đạo pháp đạt Bậc 2+.',
  effect:'+14% Tu luyện · +10% Linh lực · +4% Kháng hiệu ứng',
  check:c=>{
   const totalCodex=Object.values(c.codex?.seen||{}).reduce((n,o)=>n+Object.keys(o||{}).length,0);
   return totalCodex>=25&&(c.dao?.foundation||1)>=2;
  },
  bonuses:{rateMul:.14,manaMul:.1,statusResist:.04}
 },
 {
  id:'syn_gem_art',
  name:'Thất Bảo Huyền Quang',
  systems:['Khảm Ngọc','Pháp Bảo Riêng'],
  desc:'Tổng cấp ngọc khảm trên trang bị ≥ 20 cấp cùng Pháp Bảo Riêng xuất chiến.',
  effect:'+15% Mana · +10% Tốc độ · +4% Hồi phục',
  check:c=>{
   const comp=getCompanions(c);
   return !!comp.activeArtifact&&resonanceInfo(c).totalGems>=20;
  },
  bonuses:{manaMul:.15,speedMul:.1,regen:5}
 },
 {
  id:'syn_star_puppet',
  name:'Tinh Hà Phá Quân',
  systems:['Tinh Luyện Sao','Khôi Lỗi'],
  desc:'Tổng sao tinh luyện trang bị ≥ 50★ và xuất chiến Khôi Lỗi.',
  effect:'+16% ATK · +15% Sát thương bạo kích',
  check:c=>{
   const comp=getCompanions(c);
   return !!comp.activePuppet&&resonanceInfo(c).totalRefine>=50;
  },
  bonuses:{atkMul:.16,critDamage:.15}
 },
 {
  id:'syn_exclusive_realm',
  name:'Thiên Đạo Hợp Nhất',
  systems:['Linh Thú Độc Quyền','Trận Pháp','Pháp Bảo Riêng'],
  desc:'Xuất chiến Linh Thú Độc Quyền khớp cảnh giới hiện tại cùng Trận Pháp và Pháp Bảo Riêng.',
  effect:'+20% Tu luyện · +15% HP/ATK/DEF · Mở khóa Thiên Đạo Cộng Minh',
  check:c=>{
   const comp=getCompanions(c);
   const realm=STAGES[c.stage]?.realm||0;
   const pet=comp.activePet&&BEAST_SPECIES[comp.activePet];
   return !!(pet&&pet.exclusive&&pet.realm===realm&&comp.activeFormation&&comp.activeArtifact);
  },
  bonuses:{rateMul:.2,hpMul:.15,atkMul:.15,defMul:.15},
  combatSkill:{name:'Thiên Đạo Cộng Minh',mul:1.5,fx:'power'}
 },
 {
  id:'syn_body_pet',
  name:'Luyện Thể Đan Tâm',
  systems:['Độ Kiếp','Tẩy Tủy','Linh Thú'],
  desc:'Đạt Độ Kiếp bậc 3+, Tẩy Tủy bậc 3+ và xuất chiến Linh Thú bất kỳ.',
  effect:'+18% HP · +14% DEF · +4% Hồi phục/s',
  check:c=>{
   const comp=getCompanions(c);
   return (c.systems?.tribulation?.level||0)>=3&&(c.systems?.marrow?.rank||0)>=3&&!!comp.activePet;
  },
  bonuses:{hpMul:.18,defMul:.14,regen:4}
 }
];

export function evaluateSynergies(c){
 return SYNERGIES.map(s=>({...s,active:s.check(c)}));
}

export function synergyBonuses(c){
 const out={hpMul:0,atkMul:0,defMul:0,manaMul:0,speedMul:0,rateMul:0,crit:0,critDamage:0,pierce:0,resist:0,statusResist:0,dodge:0,accuracy:0,elemental:0,leech:0,regen:0};
 const activeSkills=[];
 for(const s of SYNERGIES){
  if(!s.check(c))continue;
  for(const [k,v] of Object.entries(s.bonuses))if(k in out)out[k]+=v;
  if(s.combatSkill)activeSkills.push({...s.combatSkill,id:s.id,from:s.name});
 }
 return {bonuses:out,combatSkills:activeSkills};
}
