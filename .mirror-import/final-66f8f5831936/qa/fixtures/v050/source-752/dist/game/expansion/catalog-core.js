// Generated private family; canonical inputs remain separate.
// inputs-sha256: 9c2e13d382a916d65ffc7afb2fdeed9c229420c33c66a99731cb4efba52cdf62
import {deferredObject} from "../lazy-private.js";
// EXP-002 R2: immutable, shared contracts. IDs are durable save identifiers.
export const ELEMENTS=['kim','moc','thuy','hoa','tho'];
export const ELEMENT_NAMES={kim:'Kim',moc:'Mộc',thuy:'Thủy',hoa:'Hỏa',tho:'Thổ'};
export const EXTRA_SLOTS={shoulder:'Hộ kiên',wrist:'Hộ uyển',gloves:'Găng tay',belt:'Đai lưng',legs:'Hộ thối',cloak:'Áo choàng',mirror:'Hộ tâm kính',token:'Lệnh bài',gourd:'Bảo hồ lô',orb:'Linh châu',tassel:'Kiếm tuệ'};
export const LEGACY_SLOTS=['weapon','relic','head','armor','boots','neck','ring','jade','charm'];
export const SLOT_ORDER=[...LEGACY_SLOTS,...Object.keys(EXTRA_SLOTS)];
export const SLOT_COUNTS=[9,11,13,15,17,18,20,20];
export const ENHANCE_CAPS=[10,15,20,25,30,35,40,50];
export const REFINE_CAPS=[0,5,8,10,15,18,20,25];
export const realmOf=c=>c.stage?Math.floor((c.stage-1)/4)+1:0;
export const progressionGroup=c=>Math.min(7,Math.max(0,realmOf(c)-1));
export const gearLimits=c=>({slots:SLOT_COUNTS[progressionGroup(c)],enhance:ENHANCE_CAPS[progressionGroup(c)],refine:REFINE_CAPS[progressionGroup(c)],sockets:Math.min(5,1+Math.floor((progressionGroup(c)+1)/2))});
export const slotOpen=(c,slot)=>SLOT_ORDER.indexOf(slot)>=0&&SLOT_ORDER.indexOf(slot)<gearLimits(c).slots;
export const SETS={thanhvan:{name:'Thanh Vân',element:'moc',stat:'hp'},xichviem:{name:'Xích Viêm',element:'hoa',stat:'atk'},hantrieu:{name:'Hàn Triều',element:'thuy',stat:'mana'},kimlang:{name:'Kim Lăng',element:'kim',stat:'atk'},huyennham:{name:'Huyền Nham',element:'tho',stat:'def'}};
export const GEM_TYPES={ruby:{name:'Xích Ngọc',stat:'atk',base:1,element:'hoa'},jade:{name:'Sinh Ngọc',stat:'hp',base:5,element:'moc'},sapphire:{name:'Linh Ngọc',stat:'mana',base:3,element:'thuy'},topaz:{name:'Hộ Ngọc',stat:'def',base:1,element:'tho'},diamond:{name:'Tinh Ngọc',stat:'crit',base:.0015,element:'kim'}};
export const ARTIFACT_ROLES={bound:'Bản mệnh',combat:'Chiến đấu',cultivation:'Tu luyện',exploration:'Thám hiểm'};
export const COUNTERS=['enhance','refine','reroll','socket','fusion','artifact','formation','beast','puppet','research','synergy','quest','gather','craft','battle','cultivate','breakthrough','explore','trade'];
export const GEAR_RESONANCE={enhance:[100,200,400,600,800,1000],refine:[50,100,200,300,400,500],gems:[100,250,500,750,1000],quality:[5,10,15,20],set:[2,4,6,8]};
// Generated from canonical constructors; exact IDs/order are persistent contracts.
// source-sha256: 2bbe868de74ccc332fd665a907d980789b644d83bce7fee9940fa27c7c1f1cf4
export const CATALOG_IDS={"EXPANSION_GOODS":["refineDust","washStone","fusionSeal","spiritEssence","formationInk","puppetCore","gem_ruby_1","gem_ruby_2","gem_ruby_3","gem_ruby_4","gem_ruby_5","gem_ruby_6","gem_ruby_7","gem_ruby_8","gem_ruby_9","gem_ruby_10","gem_jade_1","gem_jade_2","gem_jade_3","gem_jade_4","gem_jade_5","gem_jade_6","gem_jade_7","gem_jade_8","gem_jade_9","gem_jade_10","gem_sapphire_1","gem_sapphire_2","gem_sapphire_3","gem_sapphire_4","gem_sapphire_5","gem_sapphire_6","gem_sapphire_7","gem_sapphire_8","gem_sapphire_9","gem_sapphire_10","gem_topaz_1","gem_topaz_2","gem_topaz_3","gem_topaz_4","gem_topaz_5","gem_topaz_6","gem_topaz_7","gem_topaz_8","gem_topaz_9","gem_topaz_10","gem_diamond_1","gem_diamond_2","gem_diamond_3","gem_diamond_4","gem_diamond_5","gem_diamond_6","gem_diamond_7","gem_diamond_8","gem_diamond_9","gem_diamond_10"],"ARTIFACTS":["artifact_sword_1","artifact_sword_2","artifact_sword_3","artifact_sword_4","artifact_sword_5","artifact_sword_6","artifact_mirror_1","artifact_mirror_2","artifact_mirror_3","artifact_mirror_4","artifact_mirror_5","artifact_mirror_6","artifact_bell_1","artifact_bell_2","artifact_bell_3","artifact_bell_4","artifact_bell_5","artifact_bell_6","artifact_gourd_1","artifact_gourd_2","artifact_gourd_3","artifact_gourd_4","artifact_gourd_5","artifact_gourd_6","artifact_seal_1","artifact_seal_2","artifact_seal_3","artifact_seal_4","artifact_seal_5","artifact_seal_6","artifact_fan_1","artifact_fan_2","artifact_fan_3","artifact_fan_4","artifact_fan_5","artifact_fan_6"],"FORMATIONS":["formation_combat_1","formation_combat_2","formation_combat_3","formation_combat_4","formation_combat_5","formation_combat_6","formation_combat_7","formation_combat_8","formation_combat_9","formation_combat_10","formation_cultivation_1","formation_cultivation_2","formation_cultivation_3","formation_cultivation_4","formation_cultivation_5","formation_cultivation_6","formation_cultivation_7","formation_cultivation_8","formation_cultivation_9","formation_cultivation_10","formation_craft_1","formation_craft_2","formation_craft_3","formation_craft_4","formation_craft_5","formation_craft_6","formation_craft_7","formation_craft_8","formation_craft_9","formation_craft_10"]};
function buildExpansionCatalog(){
const materials=[
 ['refineDust','Tinh Luyện Sa','Bụi tinh luyện thu từ phân giải trang bị và nhiệm vụ.',12],
 ['washStone','Tẩy Luyện Thạch','Tạo thuộc tính ứng viên; chỉ thay thuộc tính sau khi chấp nhận.',18],
 ['fusionSeal','Dung Hợp Phù','Liên kết ba trang bị cùng loại, cùng phẩm chất, cùng đại cảnh giới.',30],
 ['spiritEssence','Linh Tủy','Ôn dưỡng pháp bảo, luyện linh và nuôi đồng hành.',15],
 ['formationInk','Trận Văn Mặc','Nâng cấp tâm trận và trận kỳ.',12],
 ['puppetCore','Khôi Lỗi Tâm Hạch','Chế tạo, tiến hóa và tiếp năng khôi lỗi.',25]
];
const EXPANSION_GOODS=Object.fromEntries([
 ...materials.map(([id,name,desc,buy])=>[id,{id,name,desc,buy,price:Math.floor(buy/4),category:'material',rarity:2,icon:'gem',color:'purple',effect:null,cooldown:0}]),
 ...Object.entries(GEM_TYPES).flatMap(([type,g])=>Array.from({length:10},(_,i)=>{const level=i+1,id=`gem_${type}_${level}`;return [id,{id,name:g.name+' cấp '+level,desc:'Khảm vào trang bị. Ba ngọc cùng loại, cùng cấp hợp thành một ngọc cấp kế tiếp. Tháo ngọc hoàn trả nguyên cấp.',buy:level===1?12:null,price:Math.max(1,Math.floor(3**i*2)),category:'gem',rarity:Math.min(9,i),icon:'gem',color:'jade',effect:null,cooldown:0,gem:{type,level}}]}))
]);
const artifactTypes=[['sword','Kiếm','atk'],['mirror','Kính','def'],['bell','Linh','hp'],['gourd','Hồ Lô','mana'],['seal','Ấn','rate'],['fan','Phiến','speed']];
const artifactPrefixes=['Thanh Vân','Xích Viêm','Hàn Triều','Tử Điện','Huyền Nguyên','Vạn Tượng'];
const ARTIFACTS=Object.fromEntries(artifactTypes.flatMap(([kind,name,stat],i)=>artifactPrefixes.map((prefix,j)=>{
 const id=`artifact_${kind}_${j+1}`,realm=1+Math.min(9,j*2);
 return [id,{id,name:prefix+' '+name,kind,stat,realm,element:ELEMENTS[(i+j)%5],price:50+realm*40,desc:'Linh vật Phàm Giới có bốn vai trò sử dụng. Mỗi pháp bảo chỉ gắn một ô, kỹ năng có hồi chiêu riêng.'}];
})));
const formationKinds=[['combat','Chiến Trận'],['cultivation','Tụ Linh Trận'],['craft','Bách Nghệ Trận']];
const formationNames=['Thanh Vân','Hỏa Phượng','Hàn Nguyệt','Kim Cang','Huyền Vũ','Lục Hợp','Thất Tinh','Bát Hoang','Cửu Chuyển','Vạn Pháp'];
const FORMATIONS=Object.fromEntries(formationKinds.flatMap(([kind,name],k)=>formationNames.map((prefix,i)=>{
 const id=`formation_${kind}_${i+1}`;return [id,{id,name:prefix+' '+name,kind,realm:Math.max(2,i+1),element:ELEMENTS[(i+k)%5],price:50+i*35,desc:'Một tâm trận và bốn trận kỳ. Hiệu lực chỉ áp dụng đúng hoạt động; tối đa một chiến trận và một trận ngoài chiến đấu.'}];
})));
return {EXPANSION_GOODS,ARTIFACTS,FORMATIONS};
}
let state=0;
export let EXPANSION_GOODS=deferredObject(CATALOG_IDS.EXPANSION_GOODS,()=>{materializeExpansionCatalog();return EXPANSION_GOODS});
export let ARTIFACTS=deferredObject(CATALOG_IDS.ARTIFACTS,()=>{materializeExpansionCatalog();return ARTIFACTS});
export let FORMATIONS=deferredObject(CATALOG_IDS.FORMATIONS,()=>{materializeExpansionCatalog();return FORMATIONS});
export function materializeExpansionCatalog(){
 if(state===2)return;if(state===1)throw Error("Recursive catalog catalog");state=1;
 try{const built=buildExpansionCatalog();
 for(const name of ["EXPANSION_GOODS","ARTIFACTS","FORMATIONS"]){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 EXPANSION_GOODS=built.EXPANSION_GOODS;ARTIFACTS=built.ARTIFACTS;FORMATIONS=built.FORMATIONS;state=2;
 }catch(error){state=0;throw error}
}
export const catalogMaterialized=()=>state===2;
