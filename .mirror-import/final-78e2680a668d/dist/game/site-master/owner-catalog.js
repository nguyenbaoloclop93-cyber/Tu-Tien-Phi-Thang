// Authored Master R07/R10–R15 content. Each realm tier has a different gate,
// material bill and runtime effect. Quality remains a property of one item ID.
export const OWNER_CATALOG_VERSION=1;
export const OWNER_REALMS=['Luyện Thể','Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa','Độ Kiếp'];
const tierNames=['Dưỡng Cốt','Dẫn Linh','Trấn Cơ','Ngưng Đan','Tử Phủ','Thông Thần','Hư Không','Quy Nhất','Vạn Pháp','Hộ Kiếp'];
const tierCraft=['gỗ linh trúc và đồng tôi','thiết văn dẫn linh','ngọc văn địa mạch','hỏa tinh ngưng tụ','tử kim hộ thần','thần sa tĩnh niệm','hư tinh ổn định','hợp kim quy nguyên','đạo văn vạn tượng','lôi tinh đã tôi kiếp'];
const elements=['moc','kim','tho','hoa','thuy','moc','kim','tho','thuy','hoa'];
export const EXTRA_CHARACTER_SLOTS=Object.freeze({innerArmor:'Nội giáp',warSkirt:'Chiến quần',armlet:'Tý hoàn',anklet:'Túc hoàn',swordSheath:'Kiếm sao',soulLamp:'Hồn đăng',heavenScroll:'Thiên thư',fateSeal:'Mệnh phù'});
// Slot records are intentionally authored by function, rather than repeating
// a generic stat bundle under different names.
export const CHARACTER_PATTERN_SLOTS=Object.freeze([
 ['weapon','Trường Kiếm','offense',{atk:3,speed:1,accuracy:.015}],['offhand','Đoản Nhận','offense',{atk:2,crit:.015}],
 ['flyingSword','Ngự Phi Kiếm','offense',{atk:2,speed:2,pierce:.02}],['relic','Trấn Linh Bảo','offense',{mana:5,rate:.02}],
 ['soulBanner','Dẫn Hồn Phiên','offense',{atk:2,elemental:.02}],['spiritBell','Định Thần Chung','offense',{mana:5,statusResist:.025}],
 ['mirror','Phản Quang Kính','offense',{def:1,dodge:.015}],['cauldron','Dưỡng Sinh Đỉnh','offense',{hp:7,regen:1}],
 ['seal','Phá Chướng Ấn','offense',{atk:2,pierce:.02}],['spiritBead','Tụ Nguyên Châu','offense',{mana:6,rate:.025}],
 ['head','Hộ Tâm Quan','defense',{hp:8,mana:3}],['mask','Ẩn Tức Diện','defense',{dodge:.02,statusResist:.015}],
 ['shoulder','Trấn Kiên Giáp','defense',{def:2,hp:5}],['armor','Hộ Thân Bào','defense',{hp:10,def:2}],
 ['cloak','Vân Hành Phong','defense',{speed:1,dodge:.02}],['bracer','Vững Mạch Uyển','defense',{atk:1,accuracy:.02}],
 ['gloves','Phá Kình Sáo','defense',{atk:2,crit:.015}],['belt','Cố Nguyên Đới','defense',{hp:8,mana:4}],
 ['greaves','Bất Động Tất','defense',{def:2,resist:.015}],['boots','Truy Phong Hài','defense',{speed:2,dodge:.015}],
 ['neck','Ngưng Linh Liên','accessory',{mana:5,elemental:.02}],['earring','Minh Tâm Hoàn','accessory',{mana:4,statusResist:.025}],
 ['ring','Sát Ý Giới','accessory',{atk:1,crit:.02}],['thumbRing','Xuyên Giáp Ban','accessory',{pierce:.02,critDamage:.04}],
 ['bracelet','Dưỡng Khí Trạc','accessory',{mana:5,regen:1}],['jade','An Thần Bội','accessory',{hp:6,statusResist:.02}],
 ['hairpin','Tĩnh Niệm Trâm','accessory',{mana:4,rate:.02}],['sachet','Dược Hương Nang','accessory',{hp:5,regen:1}],
 ['charm','Hộ Mệnh Phù','accessory',{def:1,resist:.02}],['daoToken','Truyền Đạo Bài','accessory',{atk:1,def:1,rate:.02}],
 ['innerArmor','Nhu Kình Nội Giáp','defense',{hp:7,def:1}],['warSkirt','Trấn Bộ Chiến Quần','defense',{def:2,resist:.012}],
 ['armlet','Liên Kích Tý Hoàn','accessory',{atk:1,accuracy:.02}],['anklet','Lưu Vân Túc Hoàn','accessory',{speed:1,dodge:.018}],
 ['swordSheath','Tàng Phong Kiếm Sao','offense',{atk:1,pierce:.018}],['soulLamp','Dưỡng Hồn Đăng','offense',{mana:5,regen:1}],
 ['heavenScroll','Minh Tâm Thiên Thư','accessory',{mana:4,statusResist:.022}],['fateSeal','Hộ Đạo Mệnh Phù','accessory',{hp:6,rate:.018}]
].map(Object.freeze));
export const OWNER_SLOT_DEFS=Object.freeze({
 pet:{claw:['Thú Trảo','atk'],fang:['Thú Nha','crit'],collar:['Linh Hoàn','mana'],armor:['Thú Giáp','def'],crest:['Linh Quan','hp'],hoof:['Vân Túc','speed']},
 puppet:{core:['Hạch Tâm','mana'],blade:['Lợi Nhận','atk'],frame:['Khung Thân','hp'],rune:['Phù Văn','def'],servo:['Truyền Động','speed'],battery:['Tụ Năng','regen']},
 spirit:{weapon:['Hồn Binh','atk'],mantle:['Hồn Bào','def'],crown:['Hồn Quan','hp'],chain:['Hồn Liên','speed'],seal:['Hồn Ấn','crit'],lantern:['Dưỡng Hồn Đăng','mana']},
 artifact:{core:['Bảo Tâm','atk'],shell:['Bảo Xác','def'],channel:['Linh Mạch','mana'],sigil:['Bản Mệnh Ấn','hp']},
 formation:{eye:['Trận Nhãn','atk'],flag:['Trận Kỳ','def'],base:['Trận Cơ','hp'],focus:['Tụ Linh Trụ','mana']}
});
export const PROFESSION_TOOL_SLOTS=Object.freeze({instrument:'Chủ khí',vessel:'Phụ khí',focus:'Linh khí'});
export const PROFESSION_TOOL_DESIGNS=Object.freeze({
 alchemy:[['Muôi Phân Dược','pill_success'],['Lô Điều Hỏa','pill_quality'],['Ấn Tụ Đan','craft_speed']],
 smith:[['Búa Đoán Khí','forge_success'],['Đe Luyện Hình','forge_quality'],['Kìm Giữ Phôi','material_save']],
 formation:[['Thước Định Phương','craft_speed'],['Bàn Khắc Trận','material_save'],['La Kinh Dẫn Mạch','upgrade_cost']],
 talisman:[['Bút Linh Văn','talisman_success'],['Nghiên Phù Mặc','talisman_quality'],['Ấn Định Phù','craft_speed']],
 garden:[['Liềm Tầm Thảo','farm_yield'],['Bình Ngọc Lộ','farm_speed'],['Trâm Dưỡng Căn','material_save']],
 beast:[['Sáo Dẫn Thú','beast_feed'],['Đỉnh Huyết Dược','beast_evolve'],['Chuông Huấn Luyện','beast_link']],
 appraise:[['Kính Giám Chân','rare_rate'],['Khay Phân Bảo','recycle'],['Cân Định Giá','trade']],
 divine:[['La Bàn Thất Tinh','explore'],['Bàn Thiên Diễn','mission'],['Bút Chép Quẻ','craft_speed']]
});
export const OWNER_LABELS={character:'Nhân vật',pet:'Linh thú',puppet:'Khôi lỗi',spirit:'Chiến linh',artifact:'Pháp bảo',formation:'Trận pháp',profession:'Nghề'};
const pointStats=new Set(['atk','def','hp','mana','regen']);
function common(id,name,ownerType,ownerSlot,realm,index){
 const stage=1+(realm-1)*4;
 return {id,name,nameVi:name,owner:ownerType,ownerType,ownerSlot,realmGate:realm,stage,version:1,balanceVersion:'master-owner-1',status:'active',
  requirements:{realm,ownerType,slot:ownerSlot},costs:{recipeId:'forge_'+id},assetId:id,sourceIds:['recipe:forge_'+id,'shop:equipment'],
  element:elements[(realm-1+index)%elements.length],price:12+realm*8+index%5,icon:ownerType==='profession'?'hammer':ownerType==='pet'?'beast':ownerType==='puppet'?'puppet':'shield',
  desc:name+' dùng '+tierCraft[realm-1]+', dành cho '+OWNER_LABELS[ownerType].toLowerCase()+' ở '+OWNER_REALMS[realm-1]+'. Từng vật phẩm chiếm một ô và cần được chế tạo hoặc mua riêng.'};
}
const patterns=[];
for(const [index,[slot,label,group,base]] of CHARACTER_PATTERN_SLOTS.entries())for(let realm=1;realm<=10;realm++){
 const id='gear_m4_character_'+slot+'_'+realm,name=label+' '+tierNames[realm-1],p=common(id,name,'character',slot,realm,index);
 p.slot=slot;p.kind=label;p.group=group;p.base=Object.fromEntries(Object.entries(base).map(([key,value])=>[key,pointStats.has(key)?Math.round(value*1.12**p.stage):value]));
 p.setId='set_m4_'+realm+'_'+group;p.effect=null;p.effects={flat:p.base};patterns.push(p);
}
for(const [ownerType,slots] of Object.entries(OWNER_SLOT_DEFS))for(const [index,[slot,[label,stat]]] of Object.entries(slots).entries())for(let realm=1;realm<=10;realm++){
 const old=(ownerType==='pet'&&index<4)||(ownerType==='puppet'&&index<4),id=(old?'v31.gear.'+(ownerType==='pet'?'beast':ownerType):'gear_m4_'+ownerType)+(old?'.':'_')+slot+(old?'.':'_')+String(realm).padStart(old?2:1,'0');
 const name=label+' '+OWNER_REALMS[realm-1],p=common(id,name,ownerType,slot,realm,index);
 p.slot=ownerType+'_'+slot;p.kind=label;p.base={[stat]:stat==='crit'?.002:stat==='speed'?1:stat==='hp'?3:1};
 p.ownerBonuses={[stat]:(100+35*realm)/10000};p.effects={flat:p.base,ownerBaseMultipliers:p.ownerBonuses};p.effect=null;patterns.push(p);
}
for(const [job,designs] of Object.entries(PROFESSION_TOOL_DESIGNS))for(const [index,slot] of Object.keys(PROFESSION_TOOL_SLOTS).entries())for(let realm=1;realm<=10;realm++){
 const [label,statId]=designs[index],id='gear_m4_tool_'+job+'_'+slot+'_'+realm,p=common(id,label+' '+tierNames[realm-1],'profession',slot,realm,index);
 p.profession=job;p.slot='tool_'+job+'_'+slot;p.kind=label;p.base={};p.extraStats={[statId]:(50+25*realm)/10000};p.effects={profession:p.extraStats};p.effect=null;patterns.push(p);
}
export const OWNER_GEAR=Object.freeze(Object.fromEntries(patterns.map(p=>[p.id,Object.freeze(p)])));
export const OWNER_UPGRADE_TYPES=Object.freeze({
 enhance:{name:'Cường hóa',max:50,field:'plus',safe:true,baseCost:5},refine:{name:'Tinh luyện',max:25,field:'refine',safe:true,baseCost:8},
 temper:{name:'Tẩy luyện',max:null,safe:false,baseCost:15},socket:{name:'Khảm ngọc',max:3,safe:false,baseCost:10},
 gemUpgrade:{name:'Nâng ngọc',max:5,safe:true,baseCost:12},fuse:{name:'Dung hợp',max:9,safe:false,baseCost:40},
 inherit:{name:'Truyền thừa',max:null,safe:false,baseCost:50},repair:{name:'Sửa chữa',max:100,safe:true,baseCost:5},
 inscribe:{name:'Khắc minh',max:10,safe:true,baseCost:8,stat:'accuracy',per:.0015},quench:{name:'Tôi thể',max:20,safe:true,baseCost:10,stat:'def',mul:.01},
 awaken:{name:'Khai linh',max:10,safe:true,baseCost:18,stat:'atk',mul:.015},attune:{name:'Điều tức',max:15,safe:true,baseCost:12,stat:'elemental',per:.002},
 soulbind:{name:'Dưỡng hồn',max:20,safe:true,baseCost:14,stat:'mana',mul:.015},polish:{name:'Mài khí',max:20,safe:true,baseCost:8,stat:'speed',per:.2},
 engrave:{name:'Khắc hộ chú',max:10,safe:true,baseCost:12,stat:'statusResist',per:.0015},resonate:{name:'Dẫn cộng minh',max:20,safe:true,baseCost:16,stat:'hp',mul:.01}
});
