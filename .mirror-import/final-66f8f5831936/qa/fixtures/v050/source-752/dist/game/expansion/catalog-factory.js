import {ELEMENTS,GEM_TYPES} from './catalog-eager.js';
export function buildExpansionCatalog(){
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
