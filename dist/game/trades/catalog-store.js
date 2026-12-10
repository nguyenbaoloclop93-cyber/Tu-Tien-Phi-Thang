// Generated private family; canonical inputs remain separate.
// inputs-sha256: 643e6a3c3e8f263231db48185015785cf2f0d62646cf162a949629f0d4e71d5f
import {SUPPLIES,WILD} from "./supplies-store.js";
import {HERBS,ORES,REFINED,TREASURES,PETS} from "./materials-store.js";
import {PILLS,FURNACES,FLAMES} from "./remedies-store.js";
import {FORMATIONS,TALISMANS,CLUES} from "./sigils-store.js";
import {GUILDS,ORDERS,TROPHIES,TOOLS} from "./merchants-store.js";
import {deferredObject,deferredArray} from "../lazy-private.js";
// Generated canonical catalogue metadata.
// input-sha256: 3e40dc9a67cd9d4f83cc036722cc5f815c25d42378e3706a38ee006d765c42b6
export const CATALOG_IDS=["egg_pet04_truc_thu","egg_pet04_thach_giap","egg_pet04_viem_ho","egg_pet04_tuyet_ha","egg_pet04_u_diep","egg_pet04_hai_quy","egg_pet04_kiem_ton","egg_pet04_loi_dieu","wild04_trucThanhVan","wild04_suoiHacLam","wild04_trucNgoc","wild04_cotThu","wild04_hoaTuyen","wild04_bangChi","wild04_coVan","wild04_haiNgoc","wild04_huyetCanh","wild04_loiMoc","wild04_daiVan","seed04","feed04","lens04","ink04","herb04_hoi_xuan","herb04_tu_linh","herb04_lo_chau","herb04_thiet_diep","herb04_dia_hoang","herb04_thanh_tam","herb04_kim_chi","herb04_van_truc","herb04_bach_thu","herb04_xich_tuy","herb04_ngu_hanh","herb04_viem_tam","herb04_kim_sa","herb04_dia_hoa","herb04_bang_tam","herb04_tuy_tuy","herb04_tuyet_linh","herb04_duong_hon","herb04_u_dang","herb04_trieu_am","herb04_hai_van","herb04_lam_diem","herb04_kiem_lan","herb04_chan_sa","herb04_phuc_sinh","herb04_loi_van","herb04_vo_anh","herb04_thien_uyen","herb04_do_kiep","herb04_cuu_tiet","ore04_dong","ore04_thiet","ore04_thach_anh","ore04_van_tich","ore04_huyen_thiet","ore04_thanh_van","ore04_xich_thiet","ore04_hoa_tinh","ore04_bang_van","ore04_han_dong","ore04_u_tu","ore04_am_tinh","ore04_hai_lam","ore04_trieu_ngan","ore04_tu_kim","ore04_ngu_hanh","ore04_loi_van","ore04_hu_khong","ore04_kiep_hoa","ore04_dai_ngoc","ref04_dong_phoi","ref04_duoc_dich","ref04_thiet_dinh","ref04_lo_thuy","ref04_truc_chi","ref04_van_dong","ref04_phu_mac","ref04_huyen_phoi","ref04_linh_chi","ref04_thu_huong","ref04_tran_de","ref04_ngu_dich","ref04_hoa_dan","ref04_viem_cot","ref04_kim_diep","ref04_bang_loan","ref04_tuy_tuy_cao","ref04_han_ti","ref04_duong_hon","ref04_tu_kim","ref04_am_mac","ref04_hai_chau","ref04_trieu_ngan","ref04_lam_du","ref04_tu_kim_phoi","ref04_ngu_hanh","ref04_loi_tuyen","ref04_khong_tinh","ref04_kiep_dinh","ref04_thanh_dai","tre04_thach_nhu","tre04_tuyen_tam","tre04_ngoc_tuy","tre04_long_huyet","tre04_thu_am","tre04_viem_tam","tre04_kim_mach","tre04_bang_phach","tre04_van_nhu","tre04_co_diep","tre04_u_anh","tre04_trieu_chau","tre04_san_ho","tre04_chien_can","tre04_dao_phien","tre04_loi_tuy","tre04_tinh_hach","tre04_tao_hoa","tre04_tang_van","tre04_co_dai","hpPill","mpPill","essence","ragePill","guardPill","clearPill","antidote","rootPill","channelPill","insightPill","basePill","spiritPill","bodyPill","purePill","marrowPill","bloodSealPill","lotusHeartPill","dewPill","tidalPill","fiveQiPill","foundationGatePill","goldCorePill","nascentSoulPill","soulGatePill","voidGatePill","unityGatePill","greatVehiclePill","thunderGatePill","jadeRootPill","fiveRootPill","ironSinewPill","riverChannelPill","moonSoulPill","thunderEdgePill","turtleGuardPill","vaporPurgePill","pineLifePill","craneLifePill","quietBreathPill","clearMirrorPill","condenseGatePill","ascendGatePill","form04_tu_linh","form04_dinh_tam","form04_dia_lo","form04_thiet_vi","form04_moc_mach","form04_ngu_dang","form04_thien_tru","form04_xich_nha","form04_van_bo","form04_phan_anh","form04_quy_nguyen","form04_tham_ngoc","form04_bach_luyen","form04_hai_trieu","form04_tang_phong","form04_bat_dong","charm04_phi_nhan","charm04_thach_bi","charm04_hoi_xuan","charm04_tu_khi","charm04_thanh_than","charm04_tat_tuc","charm04_ngoc_thuan","charm04_thong_mach","charm04_on_lo","charm04_sinh_co","charm04_dinh_hon","charm04_tam_linh","charm04_kim_cuong","charm04_tu_duong","charm04_truong_tuc","charm04_huyen_tuong"];
export const EGG_IDS=["egg_pet04_truc_thu","egg_pet04_thach_giap","egg_pet04_viem_ho","egg_pet04_tuyet_ha","egg_pet04_u_diep","egg_pet04_hai_quy","egg_pet04_kiem_ton","egg_pet04_loi_dieu"];
export const GATE_OUTPUT_IDS=["bodyPill","foundationGatePill","goldCorePill","nascentSoulPill","soulGatePill","voidGatePill","unityGatePill","greatVehiclePill","thunderGatePill","condenseGatePill","ascendGatePill"];
// Canonical V0.4.4 transforms; also used to generate the lightweight ID index.
function buildEggs(pets){return pets.map(x=>({...x,id:'egg_'+x.id,name:'Trứng '+x.name,use:'Giám định rồi ấp tại Ngự Thú.'}))}
function buildCatalog(groups){return Object.fromEntries(Object.entries(groups).flatMap(([category,list])=>list.map(x=>[x.id,{...x,category}])))}
function buildTradeGoods(catalog){const categories={egg:'material',wild:'material',supply:'material',herb:'herb',ore:'ore',refined:'material',treasure:'treasure',pill:'craftedPill',array:'array',charm:'talisman'};return Object.fromEntries(Object.values(catalog).map(x=>[x.id,{id:x.id,name:x.name,category:categories[x.category],desc:x.use||x.description||'Sử dụng tại Bách Nghệ.',rarity:Math.min(5,Math.floor(x.stage/8)),price:Math.max(1,Math.floor(x.price*.25)),buy:null,icon:({herb:'leaf',ore:'gem',charm:'scroll',array:'compass',pill:'flame'})[x.category]||'layers',color:'jade',effect:x.category==='pill'?'crafted':null,cooldown:x.category==='pill'?30000:0}]))}
export {SUPPLIES,WILD};




export {HERBS,ORES,REFINED,TREASURES,PETS,PILLS,FURNACES,FLAMES,FORMATIONS,TALISMANS,CLUES,GUILDS,ORDERS,TROPHIES,TOOLS};


export let EGGS=deferredArray(EGG_IDS.length,materializeEggs);
let eggsReady=false;
function materializeEggs(){
 if(eggsReady)return EGGS;
 const built=buildEggs(PETS);
 if(built.length!==EGG_IDS.length||built.some((row,i)=>row.id!==EGG_IDS[i]))throw Error('Catalogue metadata is stale: EGGS');
 EGGS=built;eggsReady=true;return EGGS;
}
export const groups={egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:PILLS,array:FORMATIONS,charm:TALISMANS};
export let catalog=deferredObject(CATALOG_IDS,materializeCatalog);
let catalogReady=false;
export function materializeCatalog(){
 if(catalogReady)return catalog;
 materializeEggs();Object.assign(groups,{egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:PILLS,array:FORMATIONS,charm:TALISMANS});
 const built=buildCatalog(groups);
 const keys=Object.keys(built);
 if(keys.length!==CATALOG_IDS.length||keys.some((id,i)=>id!==CATALOG_IDS[i]))throw Error('Catalogue metadata is stale: catalog');
 catalog=built;Object.assign(groups,{egg:EGGS,wild:WILD,supply:SUPPLIES,herb:HERBS,ore:ORES,refined:REFINED,treasure:TREASURES,pill:PILLS,array:FORMATIONS,charm:TALISMANS});catalogReady=true;return catalog;
}
export const catalogMaterialized=()=>catalogReady;
let cachedTradeGoods;
export function getTradeGoods(){materializeCatalog();return cachedTradeGoods??=buildTradeGoods(catalog)}
export const one=(list,id)=>list.find(x=>x.id===id);
