// Generated private family; canonical inputs remain separate.
// inputs-sha256: 03e29def4635a2336ba5356f2c4207a5b4e71483f4e39f24c3bc37ea77845cd3
import {GEAR,GOODS} from "../items-store.js";
import {SUPPLIES,WILD,catalog,HERBS,ORES,REFINED,PILLS,FURNACES,FORMATIONS,TALISMANS,TOOLS,TREASURES,FLAMES,one} from "./catalog-store.js";
import {JOBS,sample,rank,requireGame as need,profession,awardXP,count,take,give,unit,spend,credit,integer,record} from "./state.js";
import {deferredObject} from "../lazy-private.js";
import {tradeBonus} from "./effects.js";
import {combined} from "../dao-rules.js";
import {stats} from "../stats.js";
import {difficulty} from "../data.js";
import {makeGear,availableGear} from "../equipment.js";
// Generated IDs from canonical recipe construction; do not edit by hand.
// source-sha256: 94dfe75fb46361e97c834e777a31c0dfda12fead3f3cd35f31de6bae62b73875
export const RECIPE_IDS=Object.freeze(["refine_ref04_dong_phoi","refine_ref04_duoc_dich","refine_ref04_thiet_dinh","refine_ref04_lo_thuy","refine_ref04_truc_chi","refine_ref04_van_dong","refine_ref04_phu_mac","refine_ref04_huyen_phoi","refine_ref04_linh_chi","refine_ref04_thu_huong","refine_ref04_tran_de","refine_ref04_ngu_dich","refine_ref04_hoa_dan","refine_ref04_viem_cot","refine_ref04_kim_diep","refine_ref04_bang_loan","refine_ref04_tuy_tuy_cao","refine_ref04_han_ti","refine_ref04_duong_hon","refine_ref04_tu_kim","refine_ref04_am_mac","refine_ref04_hai_chau","refine_ref04_trieu_ngan","refine_ref04_lam_du","refine_ref04_tu_kim_phoi","refine_ref04_ngu_hanh","refine_ref04_loi_tuyen","refine_ref04_khong_tinh","refine_ref04_kiep_dinh","refine_ref04_thanh_dai","brew_hpPill","brew_mpPill","brew_essence","brew_ragePill","brew_guardPill","brew_clearPill","brew_antidote","brew_rootPill","brew_channelPill","brew_insightPill","brew_basePill","brew_spiritPill","brew_bodyPill","brew_purePill","brew_marrowPill","brew_bloodSealPill","brew_lotusHeartPill","brew_dewPill","brew_tidalPill","brew_fiveQiPill","brew_foundationGatePill","brew_goldCorePill","brew_nascentSoulPill","brew_soulGatePill","brew_voidGatePill","brew_unityGatePill","brew_greatVehiclePill","brew_thunderGatePill","brew_jadeRootPill","brew_fiveRootPill","brew_ironSinewPill","brew_riverChannelPill","brew_moonSoulPill","brew_thunderEdgePill","brew_turtleGuardPill","brew_vaporPurgePill","brew_pineLifePill","brew_craneLifePill","brew_quietBreathPill","brew_clearMirrorPill","brew_condenseGatePill","brew_ascendGatePill","forge_kiemTruc","forge_kiemVanNga","forge_kiemLangNguyet","forge_doanDao","forge_daoXichSa","forge_daoPhanSon","forge_thuongThietDiep","forge_thuongHanTrieu","forge_thuongKimLang","forge_conGoDu","forge_conHacThiet","forge_conTranHai","forge_cungLieu","forge_cungLuuHoa","forge_cungTinhMang","forge_truongReCay","forge_truongVanThuy","forge_truongThienDien","forge_phiKiemThanhDiep","forge_phiKiemUAnh","forge_phiKiemKhaiThien","forge_quyenSaoDa","forge_quyenSaoHuyetVan","forge_quyenSaoToaiKhong","forge_quatThoCam","forge_butDuongVan","forge_xichTinhLa","forge_nonLa","forge_quanTruc","forge_maoNgocLiet","forge_khoiHaiDuong","forge_quanPhucTinh","forge_aoVai","forge_giapDaLang","forge_giapXichDong","forge_baoUYen","forge_giapThienMach","forge_giayCo","forge_haiThanhPhong","forge_ungNhamDu","forge_haiLangBa","forge_boVanLy","forge_dayGai","forge_lienSuongSom","forge_lienHoaTinh","forge_lienHaiChau","forge_lienDaoAm","forge_nhanDong","forge_nhanBachNgoc","forge_nhanDiepHoa","forge_nhanHuyetAnh","forge_nhanKhaiKiep","forge_boiThach","forge_boiMocDiep","forge_boiBangTam","forge_boiLangTieu","forge_boiHuyenNguyen","forge_phuTruc","forge_phuTraoSon","forge_phuHiepLoi","forge_phuTichTa","forge_phuHoKiep","forge_tuLinhChau","forge_hoTamKinh","forge_thanhVanPhiKiem","forge_huyenThienThap","forge_tranHonLinh","forge_xichViemChau","forge_huyenBangAn","forge_thanhMocHoLo","forge_exp_shoulder_thanhvan","forge_exp_shoulder_xichviem","forge_exp_shoulder_hantrieu","forge_exp_shoulder_kimlang","forge_exp_shoulder_huyennham","forge_exp_wrist_thanhvan","forge_exp_wrist_xichviem","forge_exp_wrist_hantrieu","forge_exp_wrist_kimlang","forge_exp_wrist_huyennham","forge_exp_gloves_thanhvan","forge_exp_gloves_xichviem","forge_exp_gloves_hantrieu","forge_exp_gloves_kimlang","forge_exp_gloves_huyennham","forge_exp_belt_thanhvan","forge_exp_belt_xichviem","forge_exp_belt_hantrieu","forge_exp_belt_kimlang","forge_exp_belt_huyennham","forge_exp_legs_thanhvan","forge_exp_legs_xichviem","forge_exp_legs_hantrieu","forge_exp_legs_kimlang","forge_exp_legs_huyennham","forge_exp_cloak_thanhvan","forge_exp_cloak_xichviem","forge_exp_cloak_hantrieu","forge_exp_cloak_kimlang","forge_exp_cloak_huyennham","forge_exp_mirror_thanhvan","forge_exp_mirror_xichviem","forge_exp_mirror_hantrieu","forge_exp_mirror_kimlang","forge_exp_mirror_huyennham","forge_exp_token_thanhvan","forge_exp_token_xichviem","forge_exp_token_hantrieu","forge_exp_token_kimlang","forge_exp_token_huyennham","forge_exp_gourd_thanhvan","forge_exp_gourd_xichviem","forge_exp_gourd_hantrieu","forge_exp_gourd_kimlang","forge_exp_gourd_huyennham","forge_exp_orb_thanhvan","forge_exp_orb_xichviem","forge_exp_orb_hantrieu","forge_exp_orb_kimlang","forge_exp_orb_huyennham","forge_exp_tassel_thanhvan","forge_exp_tassel_xichviem","forge_exp_tassel_hantrieu","forge_exp_tassel_kimlang","forge_exp_tassel_huyennham","inscribe_form04_tu_linh","inscribe_form04_dinh_tam","inscribe_form04_dia_lo","inscribe_form04_thiet_vi","inscribe_form04_moc_mach","inscribe_form04_ngu_dang","inscribe_form04_thien_tru","inscribe_form04_xich_nha","inscribe_form04_van_bo","inscribe_form04_phan_anh","inscribe_form04_quy_nguyen","inscribe_form04_tham_ngoc","inscribe_form04_bach_luyen","inscribe_form04_hai_trieu","inscribe_form04_tang_phong","inscribe_form04_bat_dong","inscribe_charm04_phi_nhan","inscribe_charm04_thach_bi","inscribe_charm04_hoi_xuan","inscribe_charm04_tu_khi","inscribe_charm04_thanh_than","inscribe_charm04_tat_tuc","inscribe_charm04_ngoc_thuan","inscribe_charm04_thong_mach","inscribe_charm04_on_lo","inscribe_charm04_sinh_co","inscribe_charm04_dinh_hon","inscribe_charm04_tam_linh","inscribe_charm04_kim_cuong","inscribe_charm04_tu_duong","inscribe_charm04_truong_tuc","inscribe_charm04_huyen_tuong","tool_alchemy","tool_smith","tool_formation","tool_talisman","tool_garden","tool_beast","tool_appraise","tool_divine","kiln_clayFurnace","kiln_copperFurnace","kiln_springFurnace","kiln_emberFurnace","kiln_herbalFurnace","kiln_frostFurnace","kiln_thunderFurnace","kiln_sunFurnace","prepare_seed04","prepare_feed04","prepare_lens04","prepare_ink04","regional_wild04_trucThanhVan","regional_wild04_suoiHacLam","regional_wild04_trucNgoc","regional_wild04_cotThu","regional_wild04_hoaTuyen","regional_wild04_bangChi","regional_wild04_coVan","regional_wild04_haiNgoc","regional_wild04_huyetCanh","regional_wild04_loiMoc","regional_wild04_daiVan"]);
// Canonical recipe construction is unchanged and runs synchronously on first row demand.
function buildRecipes(){
const recipes=[];
function add(id,job,x,ingredients,type='stack'){
 const stage=Math.max(JOBS[job][1],x.stage,...Object.keys(ingredients).map(k=>catalog[k]?.stage||0));
 const tier=Math.min(6,Math.floor(stage/6));
 // Required breakthrough recipes must never be locked behind random lore
 // prerequisites; players still need alchemy rank, tools, materials and fees.
 const source=x.kind==='break'&&x.stage>=8?'Thương hội':stage<6?'Sư phụ':['Bí tịch','Thương hội','Săn quái','Boss','Truyền thừa','Thành tựu','Cơ duyên'][Math.floor(sample(id)*7)];
 recipes.push({id,job,name:x.name,stage,rank:Math.max(0,tier-1),tool:Math.max(1,tier-2),input:ingredients,type,output:x.id,fee:2+tier*2,mp:1+tier,ms:4500+stage*450,chance:96-tier*3,xp:6+tier*5,source});
}
const select=(list,stage,i)=>{const eligible=list.filter(x=>x.stage<=stage);return eligible[i%eligible.length]||list[0]};
for(const [i,x] of REFINED.entries())add('refine_'+x.id,'smith',x,{[select(ORES,x.stage,i).id]:2,[select(HERBS,x.stage,i).id]:1});
for(const [i,x] of PILLS.entries())add('brew_'+x.id,'alchemy',x,{[HERBS[x.herb].id]:2,[ORES[x.mineral].id]:1});
for(const [i,x] of Object.values(GEAR).entries())add('forge_'+x.id,'smith',x,{[select(REFINED,x.stage,i).id]:2,[select(ORES,x.stage,i+1).id]:2},'gear');
for(const [job,list] of [['formation',FORMATIONS],['talisman',TALISMANS]])for(const [i,x] of list.entries())add('inscribe_'+x.id,job,x,{[select(REFINED,x.stage,i).id]:1,[select(HERBS,x.stage,i+2).id]:2});
for(const [i,x] of TOOLS.entries())add('tool_'+x.job,'smith',{...x,id:x.job,stage:JOBS[x.job][1]},{[ORES[0].id]:2,[select(REFINED,JOBS[x.job][1],i).id]:1},'tool');
for(const [i,x] of FURNACES.entries())add('kiln_'+x.id,'smith',x,{[select(REFINED,x.stage,i).id]:2,[select(ORES,x.stage,i).id]:3},'furnace');
for(const [i,x] of SUPPLIES.entries()){
 const job=['garden','beast','appraise','divine'][i];
 add('prepare_'+x.id,job,x,{[select(HERBS,x.stage,i).id]:1,[WILD[i].id]:1});
}
for(const [i,w] of WILD.entries()){
 const supply=SUPPLIES[i%4],job=['garden','beast','appraise','divine'][i%4];
 add('regional_'+w.id,job,{...supply,name:supply.name+' · '+w.name,stage:w.stage},{[w.id]:2,[select(HERBS,w.stage,i).id]:1});
}
const RECIPES=Object.fromEntries(recipes.map(x=>[x.id,x]));

return RECIPES;
}
let state=0;
export let RECIPES=deferredObject(RECIPE_IDS,materializeRecipes);
export function materializeRecipes(){
 if(state===2)return RECIPES;
 if(state===1)throw Error('Recursive recipe catalog');state=1;
 try{const built=buildRecipes(),keys=Object.keys(built);
 if(keys.length!==RECIPE_IDS.length||keys.some((id,i)=>id!==RECIPE_IDS[i]))throw Error('Recipe catalogue metadata is stale.');
 RECIPES=built;state=2;return RECIPES;}catch(error){state=0;throw error}
}
export const recipesMaterialized=()=>state===2;
export function obtain(c,id){const r=RECIPES[id],p=c.trades;need(r&&c.stage>=r.stage&&!p.learned[id]&&!p.plans[id],'Phương chưa mở hoặc đã sở hữu.');
 const price=r.source==='Sư phụ'?0:10+r.stage*2;
 if(r.source==='Bí tịch')need(Object.values(c.dao.library).some(b=>b.learned),'Cần lĩnh ngộ một bí tịch.');
 if(r.source==='Truyền thừa')need(Object.keys(c.dao.legacies).length||p.forecast?.kind==='inheritance'&&p.forecast.until>p.clock,'Cần truyền thừa hoặc manh mối thiên cơ.');
 if(r.source==='Săn quái')need(c.wins>=3,'Cần thắng ít nhất ba trận.');
 if(r.source==='Boss')need(Object.keys(c.journey.bosses).length,'Cần chiến thắng một Boss.');
 if(r.source==='Thành tựu')need(Object.keys(p.claimed).length>0||c.journey.claimed.length>0,'Cần nhận một thành tựu.');
 if(r.source==='Cơ duyên')need(p.counts.treasure||p.forecast?.success&&p.forecast.until>p.clock,'Cần tìm được kỳ vật hoặc suy diễn thành công.');
 spend(c,price);p.plans[id]=true;
}
export function discoverRecipe(c,source,seed){
 const p=c.trades;if(!p||!Object.keys(p.jobs).length)return;
 const list=Object.values(RECIPES).filter(r=>r.source===source&&r.stage<=c.stage&&p.jobs[r.job]&&!p.plans[r.id]&&!p.learned[r.id]);
 if(list.length){const r=list[Math.floor(sample(seed)*list.length)];p.plans[r.id]=true;return r.name}
}
export function learn(c,id){const r=RECIPES[id],p=c.trades;need(r&&p.plans[id]&&!p.learned[id],'Cần lĩnh phương trước.');profession(c,r.job);need(c.stage>=r.stage,'Chưa đủ cảnh giới.');p.learned[id]=true;delete p.plans[id]}
export function preview(c,id){
 const r=RECIPES[id];need(r,'Không tìm thấy công thức.');const p=c.trades,j=p.jobs[r.job],d=difficulty(c);
 const level=rank(j?.xp||0),tool=j?.tool||0,flame=one(FLAMES,p.fire),furnace=one(FURNACES,p.furnace);
 const alchemy=r.job==='alchemy'?(flame.bonus+furnace.bonus+(p.fires[p.fire]||1)-1)*.35+(flame.element===furnace.element?2:0):0;
 const array=p.array?.active&&one(FORMATIONS,p.array.id)?.kind==='craft'?one(FORMATIONS,p.array.id).power:0;
 const inherited=combined(c);
 const craftAffinity=(r.job===p.primary?3:r.job===p.secondary?1:0)+(c.talent==='minh'?1:0)+Math.min(5,(inherited.pillPower||0)*10+(c.dao.purity||0)*.015+Object.keys(c.dao.channels).length*.18+c.dao.arts.length*.2+Object.keys(c.dao.legacies).length*.3);
 const affinity=craftAffinity+(c.dao.primary==='pill'&&r.job==='alchemy'?3:0)+(c.root===catalog[r.output]?.element?2:0)+Math.min(5,c.dao.wisdom*.09+c.dao.foundation*.2);
 const chance=Math.max(25,Math.min(98,r.chance+(level-r.rank)*2+tool+alchemy+Math.max(array,tradeBonus(c,'craft'))+affinity+d.chance*.35));
 const fee=Math.max(1,Math.ceil(r.fee*(.65+d.enemy*.35))),ms=Math.max(1000,Math.round(r.ms/(.7+.3*d.rate+tool*.035+level*.03)));
 const max=Math.min(r.job==='alchemy'?Math.min(20,4+furnace.bonus*2):20, ...Object.entries(r.input).map(([k,n])=>c.journey.locked[k]?0:Math.floor(unit(c,k)/n)),Number(BigInt(c.stones)/BigInt(fee)),Math.floor(c.journey.mp/r.mp));
 return {r,fee,ms,chance,max,eligible:!!p.learned[id]&&c.stage>=r.stage&&j&&level>=r.rank&&tool>=r.tool};
}
function reserved(c,id,n){const grades={...(c.trades.qualities[id]||{})};take(c,id,n);const result=[];
 for(const [q,v] of Object.entries(grades)){const d=v-(c.trades.qualities[id]?.[q]||0);if(d){result.push([id,d,Number(q)]);n-=d}}
 if(n)result.push([id,n,null]);return result;
}
export function enqueueJob(c,id,n,mode='auto'){
 const p=c.trades,v=preview(c,id);need(!c.battle,'Kết thúc giao chiến trước khi đặt mẻ.');
 need(v.eligible&&integer(n,1,v.max),'Thiếu phương đã học, bậc nghề, công cụ, nguyên liệu hoặc linh lực.');
 need(['active','auto'].includes(mode)&&!(mode==='active'&&(c.battle||c.journey.farm.active||c.dao.study||p.mine)),'Đang bận một hoạt động khác.');
 need(v.r.type!=='tool'||p.jobs[v.r.output],'Hãy học nghề sử dụng công cụ.');
 const live=p.queue.filter(z=>!['CANCELLED','CLAIMED'].includes(z.status));need(live.length<8,'Hàng đợi tối đa 8 mẻ.');
 const escrow=Object.entries(v.r.input).flatMap(([k,a])=>reserved(c,k,n*a));
 spend(c,n*v.fee);c.journey.mp-=n*v.r.mp;
 const serial=++p.serial,outcomes=[];
 for(let i=0;i<n;i++){
  const key=c.seed+'/craft/'+serial+'/'+i+'/',roll=s=>sample(key+s),q=roll('grade');
  outcomes.push({ok:roll('success')*100<v.chance,q:q<.025?5:q<.11?4:q<.33?3:q<.74?2:1,bonus:roll('byproduct')<.08,mark:Math.min(9,Math.floor(roll('mark')*10)),refund:roll('return')<.12});
 }
 live.push({id:'job'+serial,recipe:id,n,mode,ms:v.ms*n,left:v.ms*n,fee:v.fee,mp:v.r.mp,started:false,status:'QUEUED',escrow,outcomes});
 p.queue=live;record(c,'craft',v.r.name,-v.fee*n);
}
export function currentJob(c){return c.trades.queue.find(z=>['QUEUED','RUNNING'].includes(z.status))}
export function stepJob(c,ms){const z=currentJob(c);if(!z||ms<=0)return;
 if(z.mode==='active'&&(c.battle||c.dao.study||c.journey.farm.active||c.trades.mine))return;
 z.status='RUNNING';z.started=true;z.left=Math.max(0,z.left-ms);
 if(z.left===0)z.status=z.outcomes.some(o=>o.ok)?'COMPLETED':'FAILED';
}
export function queueAction(c,id,action){
 const p=c.trades,z=p.queue.find(x=>x.id===id);need(z,'Không tìm thấy mẻ.');const r=RECIPES[z.recipe];
 if(action==='pause'){need(['QUEUED','RUNNING'].includes(z.status),'Không thể dừng mẻ này.');z.status='PAUSED';return}
 if(action==='resume'){need(z.status==='PAUSED','Mẻ chưa tạm dừng.');z.status='QUEUED';return}
 if(action==='up'){need(z.status==='QUEUED'&&!z.started,'Chỉ sắp xếp mẻ chưa chạy.');const i=p.queue.indexOf(z);need(i>0&&!p.queue[i-1].started,'Mẻ đã đứng đầu phần chờ.');[p.queue[i-1],p.queue[i]]=[z,p.queue[i-1]];return}
 if(action==='cancel'){need(['QUEUED','RUNNING','PAUSED'].includes(z.status),'Mẻ đã kết thúc.');if(!z.started){for(const [k,n,q] of z.escrow)give(c,k,n,q);credit(c,z.fee*z.n);c.journey.mp=Math.min(c.journey.mp+z.mp*z.n,stats(c).mana);if(c.battle?.model===2)c.battle.p.mp=c.journey.mp;record(c,'refund',r.name,z.fee*z.n)}z.status='CANCELLED';return}
 need(action==='claim'&&['COMPLETED','FAILED'].includes(z.status),'Mẻ chưa xong hoặc đã nhận.');
 const wins=z.outcomes.filter(o=>o.ok);need(r.type!=='gear'||availableGear(c)>=wins.length,'Túi trang bị đầy. Hãy dọn chỗ rồi nhận.');
 for(const [i,o] of z.outcomes.entries()){
  if(o.ok){
   if(r.type==='gear'){const g=makeGear(c,r.output,o.q,'Luyện Khí',c.lastAt,{rng:Math.floor(sample(c.seed+z.id+i)*4294967296)});g.crafted=true;g.condition={left:50+o.q*10,max:50+o.q*10}}
   else if(r.type==='tool'){const tool=profession(c,r.output);tool.tool=Math.min(9,tool.tool+1)}
   else if(r.type==='furnace')p.furnaces[r.output]=1;
   else {give(c,r.output,1,o.q,r.job==='alchemy'?o.mark:null);if(r.job==='alchemy')p.merit['mark_'+r.output]=Math.max(p.merit['mark_'+r.output]||0,o.mark)}
   if(o.bonus)give(c,HERBS[0].id,1);if(r.job!=='formation')count(c,r.job);count(c,'craft');
  }else if(o.refund)give(c,Object.keys(r.input)[0],1);
 }
 const j=profession(c,r.job);j.done+=wins.length;j.failed+=z.n-wins.length;
 awardXP(c,r.job,Math.max(1,Math.round(r.xp*z.n*(.65+.35*difficulty(c).rate)*(.35+.65*wins.length/z.n)/(1+Math.max(0,rank(j.xp)-r.rank)))));
 z.status='CLAIMED';
}
