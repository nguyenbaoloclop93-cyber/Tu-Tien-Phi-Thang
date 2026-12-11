// Generated private family; canonical inputs remain separate.
// inputs-sha256: cb2074a39cf299287628281d7511eebd6f213ab2c56bf87b0ccbe49bb657ee03
import {EXTRA_SLOTS,EXPANSION_GOODS,SETS} from "./expansion/catalog-core.js";
import {getTradeGoods} from "./trades/catalog-store.js";
import {DAO_GOODS} from "./dao-config.js";
import {deferredObject} from "./lazy-private.js";
// Generated canonical item IDs.
// input-sha256: 9a494edad0d765545850e69b4c470204354f943bcd133b21b76228553af35dcd
export const ITEM_IDS={"GEAR":["kiemTruc","kiemVanNga","kiemLangNguyet","doanDao","daoXichSa","daoPhanSon","thuongThietDiep","thuongHanTrieu","thuongKimLang","conGoDu","conHacThiet","conTranHai","cungLieu","cungLuuHoa","cungTinhMang","truongReCay","truongVanThuy","truongThienDien","phiKiemThanhDiep","phiKiemUAnh","phiKiemKhaiThien","quyenSaoDa","quyenSaoHuyetVan","quyenSaoToaiKhong","quatThoCam","butDuongVan","xichTinhLa","nonLa","quanTruc","maoNgocLiet","khoiHaiDuong","quanPhucTinh","aoVai","giapDaLang","giapXichDong","baoUYen","giapThienMach","giayCo","haiThanhPhong","ungNhamDu","haiLangBa","boVanLy","dayGai","lienSuongSom","lienHoaTinh","lienHaiChau","lienDaoAm","nhanDong","nhanBachNgoc","nhanDiepHoa","nhanHuyetAnh","nhanKhaiKiep","boiThach","boiMocDiep","boiBangTam","boiLangTieu","boiHuyenNguyen","phuTruc","phuTraoSon","phuHiepLoi","phuTichTa","phuHoKiep","tuLinhChau","hoTamKinh","thanhVanPhiKiem","huyenThienThap","tranHonLinh","xichViemChau","huyenBangAn","thanhMocHoLo","exp_shoulder_thanhvan","exp_shoulder_xichviem","exp_shoulder_hantrieu","exp_shoulder_kimlang","exp_shoulder_huyennham","exp_wrist_thanhvan","exp_wrist_xichviem","exp_wrist_hantrieu","exp_wrist_kimlang","exp_wrist_huyennham","exp_gloves_thanhvan","exp_gloves_xichviem","exp_gloves_hantrieu","exp_gloves_kimlang","exp_gloves_huyennham","exp_belt_thanhvan","exp_belt_xichviem","exp_belt_hantrieu","exp_belt_kimlang","exp_belt_huyennham","exp_legs_thanhvan","exp_legs_xichviem","exp_legs_hantrieu","exp_legs_kimlang","exp_legs_huyennham","exp_cloak_thanhvan","exp_cloak_xichviem","exp_cloak_hantrieu","exp_cloak_kimlang","exp_cloak_huyennham","exp_mirror_thanhvan","exp_mirror_xichviem","exp_mirror_hantrieu","exp_mirror_kimlang","exp_mirror_huyennham","exp_token_thanhvan","exp_token_xichviem","exp_token_hantrieu","exp_token_kimlang","exp_token_huyennham","exp_gourd_thanhvan","exp_gourd_xichviem","exp_gourd_hantrieu","exp_gourd_kimlang","exp_gourd_huyennham","exp_orb_thanhvan","exp_orb_xichviem","exp_orb_hantrieu","exp_orb_kimlang","exp_orb_huyennham","exp_tassel_thanhvan","exp_tassel_xichviem","exp_tassel_hantrieu","exp_tassel_kimlang","exp_tassel_huyennham"],"GOODS":["egg_pet04_truc_thu","egg_pet04_thach_giap","egg_pet04_viem_ho","egg_pet04_tuyet_ha","egg_pet04_u_diep","egg_pet04_hai_quy","egg_pet04_kiem_ton","egg_pet04_loi_dieu","wild04_trucThanhVan","wild04_suoiHacLam","wild04_trucNgoc","wild04_cotThu","wild04_hoaTuyen","wild04_bangChi","wild04_coVan","wild04_haiNgoc","wild04_huyetCanh","wild04_loiMoc","wild04_daiVan","seed04","feed04","lens04","ink04","herb04_hoi_xuan","herb04_tu_linh","herb04_lo_chau","herb04_thiet_diep","herb04_dia_hoang","herb04_thanh_tam","herb04_kim_chi","herb04_van_truc","herb04_bach_thu","herb04_xich_tuy","herb04_ngu_hanh","herb04_viem_tam","herb04_kim_sa","herb04_dia_hoa","herb04_bang_tam","herb04_tuy_tuy","herb04_tuyet_linh","herb04_duong_hon","herb04_u_dang","herb04_trieu_am","herb04_hai_van","herb04_lam_diem","herb04_kiem_lan","herb04_chan_sa","herb04_phuc_sinh","herb04_loi_van","herb04_vo_anh","herb04_thien_uyen","herb04_do_kiep","herb04_cuu_tiet","ore04_dong","ore04_thiet","ore04_thach_anh","ore04_van_tich","ore04_huyen_thiet","ore04_thanh_van","ore04_xich_thiet","ore04_hoa_tinh","ore04_bang_van","ore04_han_dong","ore04_u_tu","ore04_am_tinh","ore04_hai_lam","ore04_trieu_ngan","ore04_tu_kim","ore04_ngu_hanh","ore04_loi_van","ore04_hu_khong","ore04_kiep_hoa","ore04_dai_ngoc","ref04_dong_phoi","ref04_duoc_dich","ref04_thiet_dinh","ref04_lo_thuy","ref04_truc_chi","ref04_van_dong","ref04_phu_mac","ref04_huyen_phoi","ref04_linh_chi","ref04_thu_huong","ref04_tran_de","ref04_ngu_dich","ref04_hoa_dan","ref04_viem_cot","ref04_kim_diep","ref04_bang_loan","ref04_tuy_tuy_cao","ref04_han_ti","ref04_duong_hon","ref04_tu_kim","ref04_am_mac","ref04_hai_chau","ref04_trieu_ngan","ref04_lam_du","ref04_tu_kim_phoi","ref04_ngu_hanh","ref04_loi_tuyen","ref04_khong_tinh","ref04_kiep_dinh","ref04_thanh_dai","tre04_thach_nhu","tre04_tuyen_tam","tre04_ngoc_tuy","tre04_long_huyet","tre04_thu_am","tre04_viem_tam","tre04_kim_mach","tre04_bang_phach","tre04_van_nhu","tre04_co_diep","tre04_u_anh","tre04_trieu_chau","tre04_san_ho","tre04_chien_can","tre04_dao_phien","tre04_loi_tuy","tre04_tinh_hach","tre04_tao_hoa","tre04_tang_van","tre04_co_dai","hpPill","mpPill","essence","ragePill","guardPill","clearPill","antidote","rootPill","channelPill","insightPill","basePill","spiritPill","bodyPill","purePill","marrowPill","bloodSealPill","lotusHeartPill","dewPill","tidalPill","fiveQiPill","foundationGatePill","goldCorePill","nascentSoulPill","soulGatePill","voidGatePill","unityGatePill","greatVehiclePill","thunderGatePill","jadeRootPill","fiveRootPill","ironSinewPill","riverChannelPill","moonSoulPill","thunderEdgePill","turtleGuardPill","vaporPurgePill","pineLifePill","craneLifePill","quietBreathPill","clearMirrorPill","condenseGatePill","ascendGatePill","form04_tu_linh","form04_dinh_tam","form04_dia_lo","form04_thiet_vi","form04_moc_mach","form04_ngu_dang","form04_thien_tru","form04_xich_nha","form04_van_bo","form04_phan_anh","form04_quy_nguyen","form04_tham_ngoc","form04_bach_luyen","form04_hai_trieu","form04_tang_phong","form04_bat_dong","charm04_phi_nhan","charm04_thach_bi","charm04_hoi_xuan","charm04_tu_khi","charm04_thanh_than","charm04_tat_tuc","charm04_ngoc_thuan","charm04_thong_mach","charm04_on_lo","charm04_sinh_co","charm04_dinh_hon","charm04_tam_linh","charm04_kim_cuong","charm04_tu_duong","charm04_truong_tuc","charm04_huyen_tuong","herb","bossJade","beastCore","mat01","mat02","mat03","mat04","mat05","mat06","mat07","mat08","mat09","mat10","mat11","mat12","mat13","mat14","mat15","mat16","mat17","mat18","mat19","mat20","scrollPage","artPage","insightStone","rootEssence","bodyEssence","giftEssence","channelEssence","swordEssence","soulCrystal","bloodCrystal","elementCrystal","mindStone","legacySeal","ink","lotusSeed","refineDust","washStone","fusionSeal","spiritEssence","formationInk","puppetCore","gem_ruby_1","gem_ruby_2","gem_ruby_3","gem_ruby_4","gem_ruby_5","gem_ruby_6","gem_ruby_7","gem_ruby_8","gem_ruby_9","gem_ruby_10","gem_jade_1","gem_jade_2","gem_jade_3","gem_jade_4","gem_jade_5","gem_jade_6","gem_jade_7","gem_jade_8","gem_jade_9","gem_jade_10","gem_sapphire_1","gem_sapphire_2","gem_sapphire_3","gem_sapphire_4","gem_sapphire_5","gem_sapphire_6","gem_sapphire_7","gem_sapphire_8","gem_sapphire_9","gem_sapphire_10","gem_topaz_1","gem_topaz_2","gem_topaz_3","gem_topaz_4","gem_topaz_5","gem_topaz_6","gem_topaz_7","gem_topaz_8","gem_topaz_9","gem_topaz_10","gem_diamond_1","gem_diamond_2","gem_diamond_3","gem_diamond_4","gem_diamond_5","gem_diamond_6","gem_diamond_7","gem_diamond_8","gem_diamond_9","gem_diamond_10"]};
// IDs are part of the save format. Display names can be translated independently.
export const SLOTS = Object.freeze({
  weapon: 'Vũ khí', relic: 'Pháp ấn', head: 'Mũ', armor: 'Áo giáp',
  boots: 'Giày', neck: 'Dây chuyền', ring: 'Nhẫn', jade: 'Ngọc bội',
  charm: 'Linh phù', ...EXTRA_SLOTS
});

export const RARITIES = Object.freeze([
  'Thường', 'Tinh lương', 'Hiếm', 'Sử thi', 'Truyền thuyết',
  'Linh phẩm', 'Tiên phẩm', 'Thần phẩm', 'Thánh phẩm', 'Đạo phẩm'
]);

// Base statistics for level-zero patterns. Only flat power, life, mana, defense
// and regeneration scale exponentially. Percentage affixes stay modest.
function buildItems(){
const tradeGoods=getTradeGoods();
const designs = {
  sword:    {kind: 'Kiếm',        icon: 'sword',    base: {atk: 3, speed: 1, accuracy: .02}},
  saber:    {kind: 'Đao',         icon: 'swords',   base: {atk: 4, speed: -1, critDamage: .09}},
  spear:    {kind: 'Thương',      icon: 'sword',    base: {atk: 3, speed: 0, pierce: .06}},
  staff:    {kind: 'Côn',         icon: 'shield',   base: {atk: 2, speed: -1, def: 2}},
  bow:      {kind: 'Cung',        icon: 'compass',  base: {atk: 2, speed: 2, accuracy: .05}},
  wand:     {kind: 'Pháp trượng', icon: 'sparkle',  base: {atk: 2, speed: 0, mana: 7, elemental: .06}},
  flying:   {kind: 'Phi kiếm',    icon: 'swords',   base: {atk: 2, speed: 2, crit: .025}},
  fist:     {kind: 'Quyền sáo',   icon: 'flame',    base: {atk: 2, speed: 3, leech: .018}},
  focus:    {kind: 'Pháp khí đặc biệt', icon: 'gem', base: {atk: 2, speed: 1, mana: 4, statusResist: .045}},
  head:     {kind: 'Mũ',          icon: 'shield',   base: {hp: 9, mana: 3}},
  armor:    {kind: 'Áo giáp',     icon: 'shield',   base: {hp: 12, def: 2}},
  boots:    {kind: 'Giày',        icon: 'leaf',     base: {speed: 1, dodge: .02}},
  neck:     {kind: 'Dây chuyền',  icon: 'gem',      base: {mana: 5, elemental: .02}},
  ring:     {kind: 'Nhẫn',        icon: 'sparkle',  base: {atk: 1, crit: .02}},
  jade:     {kind: 'Ngọc bội',    icon: 'gem',      base: {hp: 7, mana: 3, statusResist: .02}},
  charm:    {kind: 'Hộ thân phù', icon: 'scroll',   base: {def: 1, resist: .02}},
  relic:    {kind: 'Pháp bảo',    icon: 'sparkle',  base: {}}
};

// [stable ID, localized name, minimum cultivation stage, design, distinctive
// flat/percentage affixes, in-world description, optional relic trigger].
const patterns = [
  ['kiemTruc','Kiếm Trúc',0,'sword',{},'Lưỡi trúc vót mỏng, đủ nhẹ để phàm nhân luyện đường kiếm đầu tiên.'],
  ['kiemVanNga','Kiếm Vân Nha',12,'sword',{crit:.015},'Sống kiếm khắc răng mây, giữ mũi kiếm thẳng trong sương núi.'],
  ['kiemLangNguyet','Kiếm Lăng Nguyệt',29,'sword',{elemental:.04},'Kiếm quang bạc kéo thành vòng cung như mép nguyệt non.'],
  ['doanDao','Đoản Đao Sắt',0,'saber',{},'Bản đao nặng dồn lực vào cú chém cuối.'],
  ['daoXichSa','Đao Xích Sa',9,'saber',{pierce:.025},'Lưỡi đao tôi bằng cát đỏ của Xích Viêm.'],
  ['daoPhanSon','Đao Phân Sơn',31,'saber',{hp:5},'Đốc đá cân lưỡi rộng, giữ người cầm vững chân khi bổ xuống.'],
  ['thuongThietDiep','Thương Thiết Diệp',1,'spear',{},'Mũi thương hình lá liễu lách qua khe giáp.'],
  ['thuongHanTrieu','Thương Hàn Triều',15,'spear',{mana:3},'Chuôi thương rỗng dẫn dòng linh lực lạnh.'],
  ['thuongKimLang','Thương Kim Lăng',33,'spear',{accuracy:.025},'Bốn gờ vàng dọc mũi thương giữ đường đâm ổn định.'],
  ['conGoDu','Côn Gỗ Du',0,'staff',{},'Thân côn dẻo giúp hóa giải lực va đập.'],
  ['conHacThiet','Côn Hắc Thiết',11,'staff',{hp:6},'Hai đầu bọc sắt đen, thích hợp lối đánh áp sát.'],
  ['conTranHai','Côn Trấn Hải',30,'staff',{resist:.025},'Vân sóng trên thân côn tản bớt kình lực trước mặt.'],
  ['cungLieu','Cung Liễu',0,'bow',{},'Thân cung nhẹ, nhả tên nhanh giữa rừng trúc.'],
  ['cungLuuHoa','Cung Lưu Hỏa',14,'bow',{crit:.018},'Rãnh tên màu son giúp định tâm khi kéo dây.'],
  ['cungTinhMang','Cung Tinh Mang',32,'bow',{pierce:.025},'Điểm bạc trên cánh cung chỉ hướng đến kẽ hở của giáp.'],
  ['truongReCay','Trượng Rễ Cổ Mộc',1,'wand',{},'Rễ cây xoắn giữ linh khí ở đầu trượng.'],
  ['truongVanThuy','Trượng Vân Thủy',16,'wand',{regen:1},'Hạt châu nước trong thân trượng nhả linh tức dịu nhẹ.'],
  ['truongThienDien','Trượng Thiên Điện',35,'wand',{critDamage:.045},'Lằn sét trên gỗ cổ cộng hưởng với pháp thuật nguyên tố.'],
  ['phiKiemThanhDiep','Phi Kiếm Thanh Diệp',5,'flying',{},'Kiếm nhỏ như lá, theo ý niệm bay vòng quanh cổ tay.'],
  ['phiKiemUAnh','Phi Kiếm U Ảnh',21,'flying',{dodge:.025},'Phiến kiếm sẫm màu khó thấy khi lượn dưới bóng cây.'],
  ['phiKiemKhaiThien','Phi Kiếm Khai Thiên',37,'flying',{pierce:.03},'Phi kiếm dẫn lôi từ tầng mây trên Phi Thăng Đài.'],
  ['quyenSaoDa','Quyền Sáo Da',0,'fist',{},'Bao tay bằng da thuộc, ôm khít khớp ngón.'],
  ['quyenSaoHuyetVan','Quyền Sáo Huyết Vân',13,'fist',{hp:6},'Sợi chỉ đỏ thấm linh khí truyền qua từng cú đánh.'],
  ['quyenSaoToaiKhong','Quyền Sáo Toái Không',34,'fist',{crit:.02},'Đốt ngón cứng dồn uy lực vào cự ly gần.'],
  ['quatThoCam','Quạt Thổ Cẩm',1,'focus',{},'Nan quạt khắc ấn giữ tâm trí khi vận khí.'],
  ['butDuongVan','Bút Dương Văn',18,'focus',{elemental:.03},'Đầu bút mềm vạch phù văn trong khoảnh khắc.'],
  ['xichTinhLa','Xích Tinh La',36,'focus',{statusResist:.035},'Thước đồng định tám phương, giúp giữ vững thần thức.'],
  ['nonLa','Nón Lá Thanh Vân',0,'head',{},'Lá cọ ép dày che những nhát cào nông.'],
  ['quanTruc','Quan Trúc Đan',5,'head',{def:1},'Nan trúc đan thành ba lớp quanh thái dương.'],
  ['maoNgocLiet','Mão Ngọc Liệt',13,'head',{statusResist:.03},'Mảnh ngọc trước trán giữ thần trí tỉnh táo.'],
  ['khoiHaiDuong','Khôi Hải Dương',25,'head',{resist:.025},'Vỏ sò biển sâu bảo vệ trán và gáy.'],
  ['quanPhucTinh','Quan Phục Tinh',37,'head',{mana:5},'Bảy hạt tinh sa trên đỉnh mũ chứa linh khí.'],
  ['aoVai','Áo Vải Gai',0,'armor',{},'Áo đi rừng may hai lớp ở vai và sườn.'],
  ['giapDaLang','Giáp Da Lang',3,'armor',{dodge:.01},'Da sói còn mềm ở eo để người mặc dễ xoay mình.'],
  ['giapXichDong','Giáp Xích Đồng',13,'armor',{resist:.022},'Các phiến đồng mảnh tản lực lên toàn thân.'],
  ['baoUYen','Bào U Yên',21,'armor',{statusResist:.035},'Lớp tơ khói đen ngăn độc khí thấm qua da.'],
  ['giapThienMach','Giáp Thiên Mạch',37,'armor',{def:1},'Những mạch bạc nối các phiến giáp thành một vòng hộ thể.'],
  ['giayCo','Giày Cỏ',0,'boots',{},'Đế cỏ bện bám nền đất ẩm.'],
  ['haiThanhPhong','Hài Thanh Phong',5,'boots',{accuracy:.01},'Gót giày hẹp giúp đổi hướng trong chớp mắt.'],
  ['ungNhamDu','Ủng Nham Du',12,'boots',{def:1},'Đế da dày đi trên đá vụn vùng thú cốc.'],
  ['haiLangBa','Hài Lăng Ba',25,'boots',{dodge:.018},'Mũi hài cong theo hình sóng, giảm lực cản khi di chuyển.'],
  ['boVanLy','Bộ Vân Lý',36,'boots',{speed:1},'Từng đường chỉ dưới đế dẫn gió theo bước chân.'],
  ['dayGai','Dây Gai Kết Hạt',0,'neck',{},'Một hạt linh mộc nhỏ giữ nơi cổ họng.'],
  ['lienSuongSom','Liên Sương Sớm',5,'neck',{regen:1},'Hạt ngọc xanh luôn có một lớp sương mỏng.'],
  ['lienHoaTinh','Liên Hỏa Tinh',14,'neck',{elemental:.025},'Hỏa tinh đỏ sẫm ấm lên khi vận pháp.'],
  ['lienHaiChau','Liên Hải Châu',26,'neck',{mana:4},'Ngọc trai từ Vô Tận Hải chứa một dòng linh lực dịu.'],
  ['lienDaoAm','Liên Đạo Âm',38,'neck',{statusResist:.025},'Chuỗi hạt rung khẽ khi thần thức bị quấy nhiễu.'],
  ['nhanDong','Nhẫn Đồng',0,'ring',{},'Chiếc nhẫn nhỏ giúp cổ tay giữ chắc cán kiếm.'],
  ['nhanBachNgoc','Nhẫn Bạch Ngọc',6,'ring',{accuracy:.012},'Ngọc sáng phản ánh chuyển động của đối thủ.'],
  ['nhanDiepHoa','Nhẫn Điệp Hỏa',15,'ring',{critDamage:.04},'Đốm lửa hổ phách bừng lên khi ra đòn trúng điểm yếu.'],
  ['nhanHuyetAnh','Nhẫn Huyết Ảnh',23,'ring',{leech:.012},'Vân đỏ hút lại một tia sinh khí sau va chạm.'],
  ['nhanKhaiKiep','Nhẫn Khai Kiếp',37,'ring',{pierce:.032},'Mặt nhẫn mang vết nứt của một đạo kiếp lôi.'],
  ['boiThach','Bội Thanh Thạch',0,'jade',{},'Viên đá nhẵn được trẻ trong thôn đeo để an tâm.'],
  ['boiMocDiep','Bội Mộc Diệp',4,'jade',{hp:4},'Miếng bội xanh mang vân lá chồng lên nhau.'],
  ['boiBangTam','Bội Băng Tâm',17,'jade',{statusResist:.025},'Hơi lạnh giữa ngực giữ nhịp vận khí đều đặn.'],
  ['boiLangTieu','Bội Lăng Tiêu',28,'jade',{rate:.02},'Hốc ngọc nhỏ gom sương linh khi tĩnh tọa.'],
  ['boiHuyenNguyen','Bội Huyền Nguyên',38,'jade',{resist:.025},'Những dải mây đen trong ngọc khép thành một vòng tròn.'],
  ['phuTruc','Phù Trúc An Thân',0,'charm',{},'Tấm thẻ trúc mỏng khắc một nét hộ thân.'],
  ['phuTraoSon','Phù Trào Sơn',6,'charm',{hp:4},'Ấn son ba ngọn núi chặn bớt ngoại lực.'],
  ['phuHiepLoi','Phù Hiệp Lôi',16,'charm',{elemental:.018},'Tia sét khô trên lá phù vọng lại khí nguyên tố.'],
  ['phuTichTa','Phù Tịch Tà',23,'charm',{statusResist:.04},'Phù văn tím chắn luồng khí lạ tiến vào kinh mạch.'],
  ['phuHoKiep','Phù Hộ Kiếp',39,'charm',{def:1},'Lá phù từ chân Phi Thăng Đài mang dấu một lần vượt kiếp.'],
  ['tuLinhChau','Tụ Linh Châu',0,'relic',{rate:.08},'Hạt châu gom linh khí quanh người khi tĩnh tọa.','growth'],
  ['hoTamKinh','Hộ Tâm Kính',1,'relic',{hp:6},'Mặt gương kết thành lớp chắn bảo vệ lồng ngực.','shield'],
  ['thanhVanPhiKiem','Thanh Vân Phi Kiếm',5,'relic',{atk:1},'Đường kiếm thứ hai lướt sau đòn đánh của chủ nhân.','blade'],
  ['huyenThienThap','Huyền Thiên Tháp',9,'relic',{def:1},'Tầng tháp nở bóng lớn, tăng sức chống đỡ trong trận.','fortify'],
  ['tranHonLinh','Trấn Hồn Linh',13,'relic',{statusResist:.02},'Một tiếng chuông khiến đối thủ khựng lại.','stun'],
  ['xichViemChau','Xích Viêm Châu',13,'relic',{elemental:.035},'Hỏa tinh bật tia lửa bám lên kẻ trúng đòn.','ember'],
  ['huyenBangAn','Huyền Băng Ấn',17,'relic',{mana:4},'Ấn ngọc đóng băng linh khí quanh chân đối thủ.','frost'],
  ['thanhMocHoLo','Thanh Mộc Hồ Lô',9,'relic',{hp:4},'Hồ lô tỏa sương linh, dần bồi lại sinh mệnh.','mend']
];

const extraStats={shoulder:{def:1,hp:6},wrist:{def:1,mana:3},gloves:{atk:1,accuracy:.008},belt:{hp:8},legs:{hp:5,def:1},cloak:{dodge:.006,hp:4},mirror:{def:1,resist:.006},token:{atk:1,mana:3},gourd:{mana:6,regen:1},orb:{mana:5,elemental:.008},tassel:{speed:1,crit:.006}};
const extraUnlock={shoulder:5,wrist:5,gloves:9,belt:9,legs:13,cloak:13,mirror:17,token:17,gourd:21,orb:25,tassel:25};
for(const [slot,name] of Object.entries(EXTRA_SLOTS)){
 designs[slot]={kind:name,icon:'shield',base:extraStats[slot]};
 for(let i=0;i<5;i++){const set=Object.keys(SETS)[i];patterns.push(['exp_'+slot+'_'+set,SETS[set].name+' '+name,Math.max(extraUnlock[slot],1+i*8),slot,{},'Trang bị thuộc bộ '+SETS[set].name+'. Kết hợp2/4/6/8 món để cộng hưởng.']);}
}
const flatPower = new Set(['atk', 'def', 'hp', 'mana', 'regen']);
function createTemplate([id, name, stage, design, extra, desc, effect = null]) {
  const pattern = designs[design];
  const slot = Object.hasOwn(SLOTS, design) ? design : 'weapon';
  const base = {...pattern.base};
  for (const [key, value] of Object.entries(extra)) {
    base[key] = (base[key] || 0) + value;
  }
  const power = 1.12 ** stage;
  for (const [key, value] of Object.entries(base)) {
    base[key] = flatPower.has(key) ? Math.round(value * power) : Math.round(value * 10000) / 10000;
  }
  const price = Math.ceil((slot === 'relic' ? 12 : slot === 'weapon' ? 5 : 3) * (1 + stage * .25));
  return {id, name, slot, kind: pattern.kind, stage, base, effect, price, icon: pattern.icon, desc, ...(id.startsWith('exp_')?{set:id.split('_').at(-1)}:{})};
}
const GEAR = Object.freeze(Object.fromEntries(patterns.map(row => [row[0], createTemplate(row)])));

const consumables = [
  ['herb','Linh thảo','herb','Lá thuốc tươi, dùng ngoài trận để hồi sinh mệnh.',0,3,9,'leaf','jade',0,0,'herb',.35],
  ['essence','Tụ Khí Đan','pill','Tích lũy ngay một phần tu vi của bậc hiện tại.',1,8,24,'flame','purple',1500,0,'qi',.12],
  ['hpPill','Hồi Xuân Đan','pill','Hồi phục sinh mệnh theo sinh mệnh tối đa.',0,3,10,'heart','red',5000,0,'hp',.35],
  ['mpPill','Hồi Linh Đan','pill','Khôi phục linh lực để tiếp tục thi triển kỹ năng.',0,3,10,'drop','blue',5000,0,'mp',.35],
  ['ragePill','Bạo Khí Đan','pill','Tạm thời gia tăng công kích trong giao tranh.',1,5,18,'flame','gold',12000,7000,'rage',.24],
  ['guardPill','Kim Cương Đan','pill','Tạm thời tăng phòng ngự trước đòn đánh tới.',1,5,18,'shield','gold',12000,8000,'guard',.3],
  ['clearPill','Thanh Tâm Đan','pill','Thanh tẩy trạng thái bất lợi đang tác động.',2,7,25,'lotus','purple',10000,0,'clear',1],
  ['antidote','Giải Độc Đan','pill','Loại bỏ độc tố đang gây sát thương liên tục.',0,2,7,'leaf','jade',5000,0,'antidote',1],
  ['bossJade','Ngọc Tâm Bí Cảnh','special','Di vật của Boss ẩn. Dùng ngoài trận để hấp thu 18% tu vi cần cho bậc hiện tại.',3,0,null,'gem','purple',60000,0,'qi',.18],
  ['beastCore','Yêu đan','core','Lõi yêu lực ngưng tụ từ yêu thú, được thương nhân thu mua.',1,5,20,'gem','purple',0,0,null,0]
];

// mat01 funds every enhancement tier. mat20 pays the high-tier surcharge.
// Remaining trade materials retain their region-specific sell values.
const materials = [
  ['Cường Hóa Thạch','ore','Mảnh đá hội tụ linh lực dùng cho cường hóa trang bị.',0,1,8],
  ['Da Lang','material','Da sói dẻo dai, thương lái thường mua theo bó.',0,2,8],
  ['Mộc Tâm','material','Lõi gỗ xanh vẫn giữ hương nhựa sau nhiều năm.',0,2,9],
  ['Đồng Xanh','ore','Quặng đồng có vân lục, tìm thấy quanh núi đá.',0,3,11],
  ['Răng Nanh Thú','material','Nanh nguyên vẹn của mãnh thú vùng thung lũng.',1,4,14],
  ['Xích Sa','ore','Quặng đỏ mịn kết lại bên các mạch nhiệt.',1,4,15],
  ['Vảy Hỏa Tích','material','Vảy kỳ nhông lửa vẫn ấm sau khi nguội tro.',1,5,17],
  ['Băng Tằm Ti','material','Tơ tằm mảnh do giá lạnh tôi thành sợi dai.',2,6,19],
  ['Hàn Ngọc Thô','ore','Đá ngọc trắng đục khai thác ở đáy khe băng.',2,7,22],
  ['U Ảnh Tinh','ore','Mảnh tinh thể hấp thụ sương tối của cấm địa.',2,8,25],
  ['Quỷ Vụ Sa','material','Hạt cát ngưng đọng dưới màn sương u minh.',2,9,28],
  ['Hải Hồn Châu','material','Ngọc trai xanh sâu mang hơi mặn của biển.',2,10,30],
  ['Mẫu Thiết Biển Sâu','ore','Khối sắt đặc nặng gấp bội quặng trên cạn.',3,12,36],
  ['Mảnh Cổ Giáp','material','Mảnh giáp vỡ mang dấu vết chiến trường thượng cổ.',3,14,40],
  ['Tinh Thiết Chiến Hồn','ore','Tinh thiết cổ phát ra tiếng ngân khi chạm nhẹ.',3,16,46],
  ['Hắc Diệu Thạch','ore','Đá đen lấp lánh hình thành gần đáy Thiên Uyên.',3,18,52],
  ['Ma Văn Cốt','material','Mảnh xương khắc ma văn còn nguyên đường vân.',3,20,58],
  ['Thiên Lôi Sa','ore','Sa khoáng bám điện tích quanh đài độ kiếp.',4,24,68],
  ['Tàn Phù Thiên Môn','material','Mảnh phù có hoa văn của bậc thềm phi thăng.',4,28,78],
  ['Huyền Tinh','ore','Tinh thạch cô đặc dùng cho những cấp cường hóa cao.',4,15,65]
];

function createGood([id, name, category, desc, rarity, price, buy, icon, color, cooldown, duration, effect, magnitude]) {
  return {id, name, category, desc, rarity, price, buy, icon, color, cooldown, duration, effect, magnitude, maxStackEffect: 1};
}
const stacks = consumables.map(createGood);
for (const [i, [name, category, desc, rarity, price, buy]] of materials.entries()) {
  const id = 'mat' + String(i + 1).padStart(2, '0');
  stacks.push(createGood([id, name, category, desc, rarity, price, buy, category === 'ore' ? 'gem' : 'layers', rarity >= 3 ? 'purple' : 'gold', 0, 0, null, 0]));
}
const GOODS = Object.freeze({...tradeGoods,...Object.fromEntries(stacks.map(item => [item.id, item])),...DAO_GOODS,...EXPANSION_GOODS});

return {GEAR,GOODS};
}
const ids=ITEM_IDS;
let state=0;
export let GEAR=deferredObject(ids.GEAR,()=>{materializeItems();return GEAR}),GOODS=deferredObject(ids.GOODS,()=>{materializeItems();return GOODS});
export function materializeItems(){
 if(state===2)return;if(state===1)throw Error('Recursive item catalog');state=1;
 try{const built=buildItems();
 for(const name of ['GEAR','GOODS']){const keys=Object.keys(built[name]),expected=ids[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Item metadata differs from canonical catalog');}
 GEAR=built.GEAR;GOODS=built.GOODS;state=2;
 }catch(error){state=0;throw error}
}
export const itemsMaterialized=()=>state===2;
