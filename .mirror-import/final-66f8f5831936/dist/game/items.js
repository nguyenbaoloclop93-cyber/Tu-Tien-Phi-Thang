import {tradeGoods} from './trades/catalog.js';
import {DAO_GOODS} from './dao-config.js';
import {EXTRA_CHARACTER_SLOTS,CHARACTER_PATTERN_SLOTS,OWNER_GEAR} from './site-master/owner-catalog.js';
// IDs are part of the save format. Display names can be translated independently.
export const SLOTS = Object.freeze({
  weapon: 'Vũ khí',
  offhand: 'Phó binh',
  flyingSword: 'Phi kiếm',
  relic: 'Pháp bảo',
  soulBanner: 'Phiên kỳ',
  spiritBell: 'Đạo chung',
  mirror: 'Bảo kính',
  cauldron: 'Linh đỉnh',
  seal: 'Pháp ấn',
  spiritBead: 'Linh châu',
  head: 'Mũ',
  mask: 'Mặt nạ',
  shoulder: 'Hộ kiên',
  armor: 'Áo giáp',
  cloak: 'Phi phong',
  bracer: 'Hộ uyển',
  gloves: 'Thủ sáo',
  belt: 'Yêu đới',
  greaves: 'Hộ tất',
  boots: 'Giày',
  neck: 'Dây chuyền',
  earring: 'Nhĩ hoàn',
  ring: 'Nhẫn',
  thumbRing: 'Ban chỉ',
  bracelet: 'Vòng tay',
  jade: 'Ngọc bội',
  hairpin: 'Trâm cài',
  sachet: 'Hương nang',
  charm: 'Hộ thân phù',
  daoToken: 'Đạo bài',
  ...EXTRA_CHARACTER_SLOTS
});

const SLOT_GROUP = {
  weapon: 'offense', offhand: 'offense', flyingSword: 'offense', relic: 'offense', soulBanner: 'offense',
  spiritBell: 'offense', mirror: 'offense', cauldron: 'offense', seal: 'offense', spiritBead: 'offense',
  head: 'defense', mask: 'defense', shoulder: 'defense', armor: 'defense', cloak: 'defense',
  bracer: 'defense', gloves: 'defense', belt: 'defense', greaves: 'defense', boots: 'defense',
  neck: 'accessory', earring: 'accessory', ring: 'accessory', thumbRing: 'accessory', bracelet: 'accessory',
  jade: 'accessory', hairpin: 'accessory', sachet: 'accessory', charm: 'accessory', daoToken: 'accessory'
};
for(const [slot,,group] of CHARACTER_PATTERN_SLOTS)if(Object.hasOwn(EXTRA_CHARACTER_SLOTS,slot))SLOT_GROUP[slot]=group;

export const EQUIP_SLOTS = Object.freeze(
  Object.fromEntries(Object.entries(SLOTS).map(([k, name]) => [k, {slot: k, group: SLOT_GROUP[k], name}]))
);
export const LEGACY_EQUIP_SLOTS=Object.freeze(Object.fromEntries(Object.entries(EQUIP_SLOTS).filter(([id])=>!Object.hasOwn(EXTRA_CHARACTER_SLOTS,id))));

export const EQUIP_GROUPS = Object.freeze({
  offense:   'Vũ khí & Pháp bảo',
  defense:   'Y giáp & Hộ thân',
  accessory: 'Trang sức & Phù triện'
});

export const slotsOf = (baseSlot) => Object.entries(EQUIP_SLOTS).filter(([, v]) => v.slot === baseSlot).map(([k]) => k);

export const RARITIES = Object.freeze([
  'Thường', 'Tinh lương', 'Hiếm', 'Sử thi', 'Truyền thuyết',
  'Linh phẩm', 'Tiên phẩm', 'Thần phẩm', 'Thánh phẩm', 'Đạo phẩm'
]);

// Base statistics for level-zero patterns. Only flat power, life, mana, defense
// and regeneration scale exponentially. Percentage affixes stay modest.
const designs = {
  sword:       {kind: 'Kiếm',        icon: 'sword',    base: {atk: 3, speed: 1, accuracy: .02}},
  saber:       {kind: 'Đao',         icon: 'swords',   base: {atk: 4, speed: -1, critDamage: .09}},
  spear:       {kind: 'Thương',      icon: 'sword',    base: {atk: 3, speed: 0, pierce: .06}},
  staff:       {kind: 'Côn',         icon: 'shield',   base: {atk: 2, speed: -1, def: 2}},
  bow:         {kind: 'Cung',        icon: 'compass',  base: {atk: 2, speed: 2, accuracy: .05}},
  wand:        {kind: 'Pháp trượng', icon: 'sparkle',  base: {atk: 2, speed: 0, mana: 7, elemental: .06}},
  flying:      {kind: 'Phi kiếm',    icon: 'swords',   base: {atk: 2, speed: 2, crit: .025}},
  fist:        {kind: 'Quyền sáo',   icon: 'flame',    base: {atk: 2, speed: 3, leech: .018}},
  focus:       {kind: 'Pháp khí đặc biệt', icon: 'gem', base: {atk: 2, speed: 1, mana: 4, statusResist: .045}},
  offhand:     {kind: 'Phó binh',    icon: 'swords',   base: {atk: 2, speed: 1, accuracy: .02}},
  flyingSword: {kind: 'Ngự phi kiếm', icon: 'sword',   base: {atk: 2, speed: 2, pierce: .025}},
  soulBanner:  {kind: 'Phiên kỳ',    icon: 'flame',    base: {atk: 2, elemental: .03, statusResist: .02}},
  spiritBell:  {kind: 'Đạo chung',   icon: 'pagoda',   base: {mana: 5, statusResist: .03, resist: .02}},
  mirror:      {kind: 'Bảo kính',    icon: 'sparkle',  base: {def: 1, accuracy: .03, dodge: .02}},
  cauldron:    {kind: 'Linh đỉnh',   icon: 'shield',   base: {hp: 8, def: 2, regen: 1}},
  seal:        {kind: 'Pháp ấn',     icon: 'gem',      base: {atk: 2, mana: 5, pierce: .025}},
  spiritBead:  {kind: 'Linh châu',   icon: 'drop',     base: {mana: 6, rate: .03}},
  head:        {kind: 'Mũ',          icon: 'shield',   base: {hp: 9, mana: 3}},
  mask:        {kind: 'Mặt nạ',      icon: 'moon',     base: {dodge: .025, crit: .02, statusResist: .02}},
  shoulder:    {kind: 'Hộ kiên',     icon: 'shield',   base: {atk: 1, def: 2, hp: 5}},
  armor:       {kind: 'Áo giáp',     icon: 'shield',   base: {hp: 12, def: 2}},
  cloak:       {kind: 'Phi phong',   icon: 'leaf',     base: {speed: 1, dodge: .025, resist: .018}},
  bracer:      {kind: 'Hộ uyển',     icon: 'sword',    base: {atk: 1, accuracy: .025, speed: 1}},
  gloves:      {kind: 'Thủ sáo',     icon: 'flame',    base: {atk: 2, crit: .018, leech: .01}},
  belt:        {kind: 'Yêu đới',     icon: 'layers',   base: {hp: 8, mana: 4, def: 1}},
  greaves:     {kind: 'Hộ tất',      icon: 'mountain', base: {def: 2, resist: .022, hp: 5}},
  boots:       {kind: 'Giày',        icon: 'leaf',     base: {speed: 1, dodge: .02}},
  neck:        {kind: 'Dây chuyền',  icon: 'gem',      base: {mana: 5, elemental: .02}},
  earring:     {kind: 'Nhĩ hoàn',    icon: 'sparkle',  base: {mana: 4, elemental: .025, statusResist: .02}},
  ring:        {kind: 'Nhẫn',        icon: 'sparkle',  base: {atk: 1, crit: .02}},
  thumbRing:   {kind: 'Ban chỉ',     icon: 'sword',    base: {crit: .02, critDamage: .05, pierce: .02}},
  bracelet:    {kind: 'Vòng tay',    icon: 'drop',     base: {mana: 5, regen: 1, accuracy: .015}},
  jade:        {kind: 'Ngọc bội',    icon: 'gem',      base: {hp: 7, mana: 3, statusResist: .02}},
  hairpin:     {kind: 'Trâm cài',    icon: 'lotus',    base: {mana: 4, rate: .025, statusResist: .02}},
  sachet:      {kind: 'Hương nang',  icon: 'leaf',     base: {hp: 6, regen: 1, statusResist: .02}},
  charm:       {kind: 'Hộ thân phù', icon: 'scroll',   base: {def: 1, resist: .02}},
  daoToken:    {kind: 'Đạo bài',     icon: 'pagoda',   base: {atk: 1, def: 1, rate: .03}},
  relic:       {kind: 'Pháp bảo',    icon: 'sparkle',  base: {}}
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
  ['thanhMocHoLo','Thanh Mộc Hồ Lô',9,'relic',{hp:4},'Hồ lô tỏa sương linh, dần bồi lại sinh mệnh.','mend'],
  // 21 new distinct slot types (42 dedicated gear templates)
  ['chuyThuThanhVan','Chủy Thủ Thanh Vân',0,'offhand',{},'Đoản nhận giấu nơi tay trái, chuyên công vào sơ hở.'],
  ['songDoanAnhNguyet','Song Đoản Ánh Nguyệt',20,'offhand',{crit:.025},'Thanh phụ binh phản quang khiến địch khó phân thật giả.'],
  ['nguKiemThanhPhong','Ngự Kiếm Thanh Phong',0,'flyingSword',{},'Thanh phi kiếm luyện bằng linh trúc, xoay chuyển theo tâm niệm.'],
  ['truTienPhiNhan','Tru Tiên Phi Nhẫn',22,'flyingSword',{pierce:.03},'Phi kiếm xé gió mang theo kiếm khí sắc lẹm.'],
  ['huyetVanPhien','Huyết Vân Phiên',1,'soulBanner',{},'Lá cờ nhỏ kết tụ linh khí khuếch trương uy thế pháp thuật.'],
  ['vanHonPhienKy','Vạn Hồn Phiên Kỳ',24,'soulBanner',{elemental:.035},'Phiên kỳ cổ khắc trận đồ ngũ hành trợ chiến.'],
  ['thanhDongChung','Thanh Đồng Chung',1,'spiritBell',{},'Chuông đồng nhỏ phát ra thanh âm an thần định phách.'],
  ['lacHonDaoChung','Lạc Hồn Đạo Chung',26,'spiritBell',{statusResist:.035},'Một hồi chuông vang làm tiêu tán chướng khí quanh thân.'],
  ['thanhQuangKinh','Thanh Quang Kính',0,'mirror',{},'Mặt kính đồng mài sáng soi thấu kẽ hở chiêu thức.'],
  ['chieuYeuBaoKinh','Chiếu Yêu Bảo Kính',21,'mirror',{dodge:.025},'Bảo kính phản chiếu sát khí, giúp thân pháp thêm linh hoạt.'],
  ['duocVuongTieuDinh','Dược Vương Tiểu Đỉnh',2,'cauldron',{},'Chiếc đỉnh ba chân nhỏ giữ sinh khí dồi dào cho chủ nhân.'],
  ['cuuChuyenLinhDinh','Cửu Chuyển Linh Đỉnh',25,'cauldron',{def:2},'Linh đỉnh cổ tỏa hơi ấm điều hòa khí huyết không ngừng.'],
  ['khaiSonAn','Khai Sơn Ấn',2,'seal',{},'Pháp ấn nặng trịch mang theo kình lực phá giáp.'],
  ['thienDiaPhapAn','Thiên Địa Pháp Ấn',28,'seal',{atk:2,pierce:.025},'Ấn ký khắc phù văn cổ giúp uy lực công kích bội tăng.'],
  ['tuKhiLinhChau','Tụ Khí Linh Châu',0,'spiritBead',{},'Hạt linh châu nhỏ dẫn linh khí thiên địa vào đan điền.'],
  ['thaiCucDaoChau','Thái Cực Đạo Châu',27,'spiritBead',{rate:.04,mana:6},'Ngọc châu xoay tròn âm dương, nuôi dưỡng thần hải.'],
  ['huyenVuMatNa','Huyền Vũ Mặt Nạ',1,'mask',{},'Mặt nạ gỗ chạm khắc giúp che giấu khí tức và ánh nhìn.'],
  ['voAnhDienCu','Vô Ảnh Diện Cụ',23,'mask',{critDamage:.06},'Diện cụ lạnh lẽo giữ tâm bất động giữa loạn chiến.'],
  ['thietSonHoKien','Thiết Sơn Hộ Kiên',0,'shoulder',{},'Giáp vai bọc sắt bảo vệ khớp nối khi giao phong.'],
  ['kimGiapKien','Kim Giáp Hộ Kiên',19,'shoulder',{resist:.025},'Hộ kiên khảm linh thạch giúp tăng sức chịu đựng trực diện.'],
  ['thanhPhongPhiPhong','Thanh Phong Phi Phong',0,'cloak',{},'Áo choàng vải nhẹ bắt gió giúp thân pháp nhanh nhạy.'],
  ['tinhVanPhiPhong','Tinh Vân Phi Phong',22,'cloak',{speed:2,dodge:.02},'Áo choàng dệt từ tơ mây làm mờ dấu vết bước chân.'],
  ['daLangHoUyen','Da Lang Hộ Uyển',0,'bracer',{},'Băng cổ tay da thú giúp cổ tay vững vàng khi xuất chiêu.'],
  ['longLanHoUyen','Long Lân Hộ Uyển',18,'bracer',{atk:2,speed:1},'Hộ uyển khắc vảy giúp đường kiếm ra đòn mau lẹ.'],
  ['linhHoaThuSao','Linh Hỏa Thủ Sáo',1,'gloves',{},'Găng tay dệt sợi ấm giữ kình lực ở đầu ngón tay.'],
  ['huyetNgocThuSao','Huyết Ngọc Thủ Sáo',24,'gloves',{leech:.02,crit:.02},'Thủ sáo khảm huyết ngọc hấp thu sinh lực địch khi cận chiến.'],
  ['thanhNgocYeuDoi','Thanh Ngọc Yêu Đới',0,'belt',{},'Thắt lưng nạm mảnh ngọc giúp khí huyết lưu thông ổn định.'],
  ['cuuLongYeuDoi','Cửu Long Yêu Đới',25,'belt',{hp:10,def:2},'Đai lưng khắc chín long văn củng cố đan điền và eo lưng.'],
  ['hacThietHoTat','Hắc Thiết Hộ Tất',0,'greaves',{},'Giáp gối rèn bằng thiết tinh bảo vệ hạ bàn vững chắc.'],
  ['tinhCangHoTat','Tinh Cang Hộ Tất',21,'greaves',{resist:.03,hp:6},'Hộ tất nặng chắc giúp đứng vững trước đòn xung kích.'],
  ['ngocDiepNhiHoan','Ngọc Diệp Nhĩ Hoàn',1,'earring',{},'Đôi khuyên tai nhỏ giữ tinh thần tỉnh táo khi thi pháp.'],
  ['tuyetLienNhiHoan','Tuyết Liên Nhĩ Hoàn',20,'earring',{elemental:.03,mana:5},'Nhĩ hoàn tạc hình tuyết liên cộng hưởng linh khí tự nhiên.'],
  ['bachNgocBanChi','Bạch Ngọc Ban Chỉ',1,'thumbRing',{},'Nhẫn ngón cái giúp tăng lực kéo dây cung và giữ đốc kiếm.'],
  ['phaGiapBanChi','Phá Giáp Ban Chỉ',23,'thumbRing',{pierce:.03,crit:.02},'Ban chỉ khắc phù xuyên phá tăng độ hiểm hóc cho đòn đánh.'],
  ['thanhMocVongTay','Thanh Mộc Vòng Tay',0,'bracelet',{},'Vòng gỗ linh thụ tỏa hương dịu bồi bổ thể lực.'],
  ['thuyNgocThuTrac','Thủy Ngọc Thủ Trạc',19,'bracelet',{mana:6,regen:1},'Vòng ngọc mát lạnh liên tục hồi phục linh lực cho kinh mạch.'],
  ['trucThanhTram','Trúc Thanh Trâm',0,'hairpin',{},'Chiếc trâm trúc giữ tóc gọn gàng khi tĩnh tọa hành công.'],
  ['phuongVuNgocTram','Phượng Vũ Ngọc Trâm',22,'hairpin',{rate:.035,statusResist:.025},'Ngọc trâm thanh nhã giúp tâm cảnh yên tĩnh, tăng tốc tu vi.'],
  ['anThanHuongNang','An Thần Hương Nang',0,'sachet',{},'Túi hương thảo dược tỏa mùi thanh giúp tĩnh tâm dưỡng khí.'],
  ['tienThaoHuongNang','Tiên Thảo Hương Nang',20,'sachet',{regen:2,hp:8},'Hương nang chứa kỳ thảo giúp vết thương khép miệng nhanh chóng.'],
  ['thanhVanDaoBai','Thanh Vân Đạo Bài',0,'daoToken',{},'Tấm lệnh bài bằng gỗ linh mộc chứng minh thân phận tu sĩ.'],
  ['thaiThuongDaoBai','Thái Thượng Đạo Bài',30,'daoToken',{rate:.04,atk:2,def:2},'Đạo bài cổ khắc phù hộ đạo, vừa trợ chiến vừa trợ tu.']
];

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
  const price = Math.ceil((slot === 'relic' ? 12 : slot === 'weapon' ? 5 : 4) * (1 + stage * .25));
  return {id, name, slot, kind: pattern.kind, stage, base, effect, price, icon: pattern.icon, desc};
}
export const GEAR = Object.freeze({...Object.fromEntries(patterns.map(row => [row[0], createTemplate(row)])),...OWNER_GEAR});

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
export const GOODS = Object.freeze({...tradeGoods,...Object.fromEntries(stacks.map(item => [item.id, item])),...DAO_GOODS});
