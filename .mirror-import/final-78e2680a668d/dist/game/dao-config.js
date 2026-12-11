export const ELEMENTS = {kim:'Kim',moc:'Mộc',thuy:'Thủy',hoa:'Hỏa',tho:'Thổ',phong:'Phong',loi:'Lôi',bang:'Băng',quang:'Quang',amDark:'Ám',yin:'Âm',yang:'Dương',space:'Không gian',time:'Thời gian',chaos:'Hỗn Độn'};
const overcomes = {kim:'moc',moc:'tho',tho:'thuy',thuy:'hoa',hoa:'kim',phong:'bang',bang:'loi',loi:'phong',quang:'amDark',amDark:'yin',yin:'yang',yang:'quang',space:'time',time:'chaos',chaos:'space'};
const generates = {moc:'hoa',hoa:'tho',tho:'kim',kim:'thuy',thuy:'moc'};
export const elementFactor=(from,to)=>overcomes[from]===to?1.2:overcomes[to]===from?.85:1;
export const resonates=(from,to)=>from===to||generates[from]===to;
export const PATHS=Object.fromEntries([
 ['sword','Kiếm Tu','Kiếm ý','Tích kiếm ý qua từng lượt. Đòn thứ ba xuyên giáp mạnh hơn.','Ít sinh lực hơn Thể Tu.','sword',{atk:.085,crit:.026,pierce:.025}],
 ['body','Thể Tu','Khí huyết','Luyện cốt tăng sinh mệnh. Phản kích sau mỗi ba lần chịu đòn.','Tốc độ ra đòn thấp.','shield',{hp:.17,def:.12,speed:-.055}],
 ['spell','Pháp Tu','Cộng hưởng','Linh lực dồi dào, thần thông dùng ít linh lực hơn.','Đòn đánh thường yếu hơn.','sparkle',{mana:.20,elemental:.055,atk:-.03}],
 ['demon','Ma Tu','Huyết sát','Khi dưới nửa máu, đổi khí huyết để tăng sát thương.','Cấm thuật tích tâm ma.','flame',{atk:.08,leech:.034,resist:-.015}],
 ['soul','Hồn Tu','Hồn ấn','Kháng khống chế, đặt hồn ấn làm suy yếu đối thủ.','Sát thương vật lý thấp.','lotus',{mana:.12,statusResist:.075,atk:-.035}],
 ['array','Trận Tu','Trận vực','Sau mười giây, trận nhãn tăng phòng ngự và sát thương.','Cần thời gian bày trận.','compass',{def:.11,speed:-.035}],
 ['pill','Đan Tu','Dược lực','Tăng hiệu quả dược lực, hồi phục và tốc độ tĩnh tọa.','Công kích thấp hơn.','leaf',{rate:.11,pillPower:.22,atk:-.045}],
 ['beast','Thú Tu','Thú hồn','Thú hồn trợ chiến mỗi bốn lần xuất chiêu.','Thú hồn cần tích lũy qua nhiều lượt.','mountain',{hp:.075,speed:.06}],
 ['buddha','Phật Tu','Phật quang','Phật quang thanh tẩy định kỳ, tích công đức khi thắng.','Thiên về phòng thủ.','lotus',{def:.105,resist:.035,atk:-.035}],
 ['chaos','Hỗn Độn Tu','Quy nguyên','Dung nạp nhiều thuộc tính. Cộng hưởng ngũ hành mở rộng.','Học, đột phá và dung hợp tốn thêm tài nguyên.','gem',{mana:.15,elemental:.07,rate:-.09}]
].map(([id,name,gauge,desc,weak,icon,bonus])=>[id,{id,name,gauge,desc,weak,icon,bonus}]));
export const KINDS={heart:'Tâm pháp',training:'Tu luyện',attack:'Chiến đấu',body:'Luyện thể',soul:'Luyện thần',move:'Thân pháp',secret:'Bí thuật',forbidden:'Cấm thuật',support:'Phụ trợ',legacy:'Truyền thừa'};
export const GRADES=['Phàm','Hoàng','Huyền','Địa','Thiên','Linh','Tiên','Thần','Thánh','Đạo','Vô Thượng'];
export const MASTERY=['Chưa lĩnh ngộ','Nhập môn','Tiểu thành','Đại thành','Viên mãn','Đăng phong tạo cực','Phản phác quy chân'];
export const FOUNDATION=['Hư phù','Bình thường','Vững chắc','Thâm hậu','Hoàn mỹ','Vô khuyết'];
export const ROOT_GRADES=['Tạp','Hạ','Trung','Thượng','Cực','Thiên','Tiên','Thần','Đạo'];
export const SOURCES={starter:'Nhập đạo',shop:'Thương nhân',hunt:'Săn quái',boss:'Khiêu chiến Boss',fusion:'Dung hợp',legacy:'Truyền thừa'};
export const DAO_SLOTS={heart:{name:'Tâm pháp',stage:0,kinds:['heart']},training:{name:'Tu luyện',stage:5,kinds:['training']},body:{name:'Luyện thể',stage:1,kinds:['body']},soul:{name:'Luyện thần',stage:9,kinds:['soul']},move:{name:'Thân pháp',stage:5,kinds:['move']},art1:{name:'Thần thông I',stage:5,kinds:['attack','secret','forbidden','legacy']},art2:{name:'Thần thông II',stage:9,kinds:['attack','secret','forbidden','legacy']},art3:{name:'Thần thông III',stage:13,kinds:['attack','secret','forbidden','legacy']},aux1:{name:'Phụ trợ I',stage:5,kinds:['support','secret','legacy']},aux2:{name:'Phụ trợ II',stage:17,kinds:['support','secret','legacy']}};
export const CONDITIONS={ready:'Khi sẵn sàng',lowHP:'Máu bản thân ≤ 55%',finish:'Máu đối thủ ≤ 40%',shield:'Đối thủ có hộ thuẫn',boss:'Khi gặp Boss',debuff:'Đang chịu bất lợi',charge:'Ít nhất 3 lượt',lowMP:'Linh lực ≤ 50%',hit:'Sau khi chịu đòn'};
export const AUTO={practice:'Tu tập công pháp',mastery:'Rèn thuần thục',insight:'Tiếp tục ngộ đạo',pages:'Dùng tàn quyển',meridian:'Khai kinh mạch',foundation:'Củng cố căn cơ',calm:'Giảm tâm ma',arts:'Dùng thần thông'};
export const RESOURCE_ROWS=[
 ['scrollPage','Công Pháp Tàn Quyển','Trang rời để nâng cấp công pháp.'],['artPage','Thần Thông Tàn Quyển','Dùng khi tinh tiến thần thông.'],['insightStone','Ngộ Đạo Thạch','Vật dẫn cho một phiên ngộ đạo.'],['rootEssence','Linh Căn Tinh Hoa','Ngưng tụ để thức tỉnh linh căn.'],['bodyEssence','Thể Chất Tinh Hoa','Dùng để tiến hóa thể chất.'],['giftEssence','Thiên Phú Tinh Hoa','Dùng thức tỉnh và bồi dưỡng thiên phú.'],['channelEssence','Kinh Mạch Tinh Hoa','Mở một tầng kinh mạch.'],['swordEssence','Kiếm Ý Tinh Hoa','Vật liệu dung hợp kiếm và thể đạo.'],['soulCrystal','Hồn Tinh','Vật liệu truyền thừa hồn đạo.'],['bloodCrystal','Huyết Tinh','Vật liệu dung hợp huyết mạch.'],['elementCrystal','Ngũ Hành Tinh Thạch','Dùng để khai linh căn mới.'],['mindStone','Đạo Tâm Thạch','Tĩnh tâm, bổ cứu căn cơ.'],['legacySeal','Truyền Thừa Lệnh','Ấn mở thử thách truyền thừa.'],['ink','Linh Mặc','Mực khắc ấn khi dung hợp bí tịch.'],['lotusSeed','Tịnh Liên Tử','Vật liệu tiến hóa thể chất.']
];
export const PILL_ROWS=[
 ['rootPill','Tẩy Linh Đan','Chuẩn bị thức tỉnh linh căn.','root'],['channelPill','Khai Mạch Đan','Giúp khai mở kinh mạch.','channel'],['insightPill','Ngộ Đạo Đan','Tăng thu hoạch phiên ngộ đạo tiếp theo.','insight'],['basePill','Cố Bản Đan','Hỗ trợ củng cố căn cơ.','base'],['spiritPill','Dưỡng Hồn Đan','Tăng tâm cảnh và ngộ tính.','spirit'],['bodyPill','Luyện Thể Đan','Bồi dưỡng thể chất trước khi tiến hóa.','body'],['purePill','Thanh Tâm Đan cao cấp','Hóa giải tâm ma và nghiệp lực.','pure'],['marrowPill','Tẩy Tủy Đan','Dùng khi tiến hóa thể chất.','marrow']
];
export const DAO_GOODS=Object.fromEntries([...RESOURCE_ROWS.map(([id,name,desc],i)=>({id,name,desc,category:'material',rarity:1+Math.floor(i/6),price:2+i,buy:7+i*3,icon:'gem',color:'jade',effect:null})),...PILL_ROWS.map(([id,name,desc,rite],i)=>({id,name,desc,rite,category:'pill',rarity:2,price:4+i,buy:15+i*3,icon:'lotus',color:'purple',effect:'daoPill',cooldown:0,duration:0,magnitude:1}))].map(row=>[row.id,row]));
export const DAO_MILESTONES=[
 ['firstBook','Vạn Pháp Khởi Nguyên','learned',1],['swordWay','Nhất Kiếm Nhập Đạo','sword',1],['bodyWay','Nhục Thân Thành Đạo','body',1],['spellWay','Vạn Pháp Tùy Tâm','spell',1],['demonWay','Nghịch Thiên Chi Lộ','demon',1],['soulWay','Thần Hồn Bất Diệt','soul',1],['hundredBooks','Bách Pháp Tinh Thông','learned',100],['master','Đăng Phong Tạo Cực','mastery',5],['swordsReturn','Vạn Kiếm Quy Tông','swordBook',1],['fullCircuit','Chu Thiên Viên Mãn','channel',8],['foundationMax','Căn Cơ Vô Khuyết','foundation',5],['pureMind','Đạo Tâm Kiên Định','mind',50],['rareGift','Thiên Phú Dị Bẩm','rare',1],['blood','Huyết Mạch Thức Tỉnh','physique',1],['dualWay','Vạn Đạo Đồng Tu','paths',2],['firstLegacy','Truyền Thừa Chi Nhân','legacy',1]
];
export const BRANCHES={training:'Tu luyện',attack:'Công kích',defense:'Phòng ngự',mana:'Linh lực',spirit:'Thần thức',luck:'Cơ duyên',insight:'Ngộ đạo',resources:'Tài nguyên'};
export const FOUNDATION_MODES={quick:'Đột phá nhanh',steady:'Củng cố căn cơ',perfect:'Đột phá hoàn mỹ'};
export const LIMITS={studyMs:60000,maxLevel:12,masteryCap:1200,rootDepth:5,maxBuilds:12,pointPerRealm:3,automationMs:60000};
