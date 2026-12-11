// Stable IDs are used by saves. Stages use the existing 0–40 Phàm Giới scale.
// Fractions on base statistics are additive within the same bonus group.
// Legacy body bonuses below describe awakening; creation and migration keep awakening at zero.
function catalog(rows, build) {
  return Object.fromEntries(rows.map(row => {
    const entry = build(...row);
    return [entry.id, entry];
  }));
}

export const PHYSIQUES = catalog([
  ['pham', 'Phàm Thể', 0, {hp:.035, pillPower:.012}, 'Một thân phàm tục quen chịu mệt. Khi thức tỉnh, khí huyết dồi dào và hấp thu đan dược tốt hơn.'],
  ['spiritBody', 'Linh Thể', 1, {rate:.045, mana:.025}, 'Khí huyệt tự giãn theo nhịp thổ nạp, giúp tụ linh nhanh và chứa thêm linh lực.'],
  ['linh', 'Tiên Thiên Linh Thể', 0, {rate:.035, insight:.018}, 'Linh khiếu vốn thông từ thuở sơ sinh. Thức tỉnh giúp vận khí nhanh và lĩnh ngộ sâu hơn.'],
  ['duong', 'Thuần Dương Thể', 0, {atk:.035, elemental:.014}, 'Dương hỏa hun nóng huyết mạch. Sau khi thức tỉnh, cả kình lực và sát thương nguyên tố đều tăng.'],
  ['lunarBody', 'Huyền Âm Thể', 5, {mana:.06, elemental:.025}, 'Kinh mạch giữ được hàn khí lâu, nuôi linh lực và tăng sức đánh nguyên tố.'],
  ['woodBody', 'Thanh Mộc Linh Thể', 5, {hp:.06, pillPower:.035}, 'Sinh cơ như mạch nhựa đầu xuân. Huyết khí sung túc, dược lực thấm sâu.'],
  ['iceBody', 'Huyền Băng Linh Thể', 9, {def:.045, statusResist:.045}, 'Hàn tức đóng thành áo giáp mỏng dưới da, che chở thân thể trước tổn thương và khống chế.'],
  ['thunderBody', 'Lôi Đình Chi Thể', 9, {speed:.055, crit:.02}, 'Lôi tức chạy trước ý nghĩ, giúp ra tay mau lẹ và đánh trúng sơ hở.'],
  ['fiveBody', 'Ngũ Hành Linh Thể', 13, {elemental:.055, rate:.035}, 'Năm khí luân phiên trong đan điền, vừa nuôi tu vi vừa tiếp lực cho thuật pháp.'],
  ['elephantBody', 'Long Tượng Bá Thể', 9, {hp:.075, atk:.045}, 'Cân cốt bền như tượng, phát kình mạnh như long. Thân thể chịu đòn tốt mà vẫn giữ sức công.'],
  ['goldBody', 'Bất Diệt Kim Thân', 17, {def:.085, resist:.025}, 'Kim văn liền thành một vòng ở xương ngực, tăng phòng ngự và giảm phần sát thương lọt qua.'],
  ['swordBody', 'Tiên Thiên Kiếm Thể', 13, {pierce:.04, crit:.025}, 'Khí tức tự thu về một điểm sắc, thuận phá giáp và tìm điểm yếu của đối phương.'],
  ['poisonBody', 'Vạn Độc Bất Xâm Thể', 13, {statusResist:.085, hp:.025}, 'Kinh lạc từng luyện qua độc chướng, nâng sức chống hiệu ứng và sức bền.'],
  ['ancientBody', 'Hoang Cổ Thánh Thể', 21, {hp:.105, resist:.02}, 'Cổ huyết thức giấc trong xương, tích trữ sinh mệnh và phân tán một phần lực đánh.'],
  ['demonBody', 'Thiên Ma Thể', 17, {leech:.035, atk:.055}, 'Ma huyết dẫn khí từ vết thương của đối thủ về nuôi chính thân mình.'],
  ['daoBody', 'Tiên Thiên Đạo Thể', 25, {rate:.065, insight:.05}, 'Đạo vận lưu sẵn trong linh đài, phù hợp tĩnh tu và tham ngộ trường kỳ.'],
  ['chaosBody', 'Hỗn Độn Thể', 29, {elemental:.045, mana:.075, insight:.015}, 'Một đan điền giữ được nhiều luồng khí khác tính, thuận nuôi pháp lực và cân bằng nguyên tố.'],
  ['primordialBody', 'Hồng Mông Đạo Thể', 37, {insight:.065, statusResist:.035}, 'Linh đài lắng như thuở chưa phân trời đất, giúp giữ thần trí vững và thấu triệt kinh văn.']
], (id, name, stage, bonus, desc) => ({id, name, stage, bonus, desc}));

// max, cost and awaken are per-gift progression knobs for the same talent engine.
// A null prerequisite allows each gift to be pursued without sacrificing another.
export const GIFTS = catalog([
  ['aptitude','Thiên Tư Trác Việt','training',1,0,{rate:.035},'Nắm đúng nhịp thu nạp ngay từ lần thổ nạp đầu.'],
  ['quietBreath','Quy Tức','training',0,0,{rate:.018,hp:.012},'Điều hòa hơi thở giúp bồi bổ khí huyết trong khi tĩnh tọa.'],
  ['cloudOrbit','Vân Hành Đại Chu Thiên','training',3,9,{rate:.048,mana:.024},'Dẫn linh khí theo đường dài để đan điền đầy mà vận khí vẫn nhanh.'],
  ['springWell','Linh Tuyền Bất Tận','training',4,13,{mana:.065,rate:.025},'Linh lực tụ thành mạch suối nhỏ, nuôi cả pháp lực lẫn tu vi.'],
  ['swordHeart','Kiếm Tâm Thông Minh','combat',3,5,{crit:.018,pierce:.02},'Thấy được điểm hở giữa hai chiêu và đường kiếm xuyên qua hộ giáp.'],
  ['veteran','Bách Chiến Bất Bại','combat',4,13,{atk:.038,resist:.018},'Ghi nhớ lần suýt bại giúp xuất kình chắc hơn và đỡ đòn vững hơn.'],
  ['quickDraw','Hậu Phát Tiên Chí','combat',2,5,{speed:.035,crit:.008},'Đợi thời cơ rồi phát lực trong một nhịp ngắn.'],
  ['splitArmor','Phá Chướng Kình','combat',2,5,{pierce:.028},'Dồn kình theo khe giáp thay vì tán lực trên bề mặt.'],
  ['bloodSip','Huyết Hải Hồi Lưu','combat',5,17,{leech:.026,atk:.02},'Mượn một phần khí huyết từ đòn trúng để bồi bổ bản thân.'],
  ['falconEye','Ưng Mục','combat',1,1,{crit:.012},'Theo sát chuyển động vai đối thủ để chớp thời cơ bạo kích.'],
  ['sturdyBones','Căn Cốt Kỳ Giai','survival',2,1,{hp:.045,def:.02},'Bộ xương chịu lực đều, giúp máu và sức phòng hộ cùng tăng.'],
  ['firmHeart','Đạo Tâm Kiên Định','survival',3,9,{statusResist:.033,insight:.012},'Giữ tâm sáng giữa nhiễu loạn, bảo vệ buổi tham ngộ.'],
  ['tortoise','Quy Giáp','survival',1,1,{def:.035},'Linh khí bám quanh xương sườn thành lớp bảo hộ.'],
  ['reedStep','Nhu Bộ','survival',1,1,{dodge:.014,speed:.012},'Uốn thân như lau sậy để lách qua thế công.'],
  ['ironPulse','Bất Khuất Mạch','survival',4,13,{resist:.024,hp:.04},'Mạch đập ổn định trước trọng kích, giữ lại nhiều sinh cơ hơn.'],
  ['soulPower','Thần Hồn Cường Đại','insight',3,9,{mana:.045,statusResist:.02},'Thần hồn mạnh giúp chứa thêm linh lực và chống nhiễu loạn.'],
  ['deepInsight','Ngộ Tính Siêu Phàm','insight',4,13,{insight:.055},'Đọc ra chỗ chuyển ý giữa hai câu khẩu quyết.'],
  ['polyglot','Vạn Pháp Thông Hiểu','insight',5,17,{insight:.034,elemental:.021},'Nhận ra mối liên hệ giữa kinh văn các hệ và vận nó vào pháp thuật.'],
  ['stillWater','Minh Kính Chỉ Thủy','insight',2,5,{insight:.022,statusResist:.013},'Tâm như mặt nước phẳng, đủ để thấy cả biến động nhỏ nhất.'],
  ['memoryPalace','Nhất Niệm Lưu Thư','insight',1,1,{insight:.017,mana:.014},'Dùng linh lực ghi lại kinh văn thành một dấu nhớ trong tâm.'],
  ['pureChannels','Linh Khiếu Thông Minh','root',2,5,{rate:.026,elemental:.012},'Nhận khí nhanh qua linh khiếu sạch, dẫn thẳng vào pháp thuật.'],
  ['fireTongue','Ly Hỏa Chân Ý','root',3,9,{elemental:.029,crit:.008},'Biết lúc hỏa thế bốc cao, giúp đánh nguyên tố mạnh và bén.'],
  ['rainThread','Thủy Mạch Triều Dâng','root',2,5,{mana:.04,elemental:.011},'Nén thủy khí vào đan điền để giữ nhiều linh lực hơn.'],
  ['earthSeal','Hậu Thổ Linh Ấn','root',3,9,{def:.034,resist:.012},'Thổ tức nặng bám quanh linh đài thành một tầng bảo vệ.'],
  ['woodMarrow','Thanh Đằng Tủy','root',2,5,{hp:.038,rate:.016},'Sinh khí xanh nuôi thân và kéo linh khí về kinh lạc.'],
  ['beastBlood','Cổ Thú Chân Huyết','physique',4,13,{atk:.04,hp:.03},'Huyết mạch thú cổ giúp cơ bắp chịu lực và phát lực.'],
  ['jadeBones','Ngọc Cốt','physique',3,9,{def:.042,statusResist:.011},'Ngọc chất trong xương ngăn tạp khí xâm nhập.'],
  ['lightFrame','Khinh Cốt Như Yến','physique',2,5,{speed:.042,dodge:.007},'Bộ xương nhẹ để đổi hướng sớm hơn nửa nhịp.'],
  ['cleanMarrow','Tẩy Tủy Minh Cơ','physique',4,13,{pillPower:.04,hp:.024},'Thân thể hấp thu thuốc tinh khiết và dưỡng huyết hiệu quả.'],
  ['fortune','Phúc Duyên Thâm Hậu','fortune',3,9,{luck:.035},'Dễ nhận ra dấu vết báo hiệu vật quý trên đường săn.'],
  ['heavenWrit','Thiên Mệnh Sở Quy','fortune',6,25,{luck:.045,statusResist:.018},'Phúc vận che chở giữa hiểm địa và dẫn lối đến cơ duyên.'],
  ['changeFate','Nghịch Thiên Cải Mệnh','fortune',7,37,{luck:.025,insight:.045},'Nhìn được một đường sinh trong tình thế tưởng đã bế tắc.'],
  ['herbFinder','Tầm Thảo','fortune',0,0,{luck:.013,pillPower:.008},'Nhận ra linh thảo giữa cỏ dại và biết dùng đúng phần có dược lực.'],
  ['oreReader','Giám Khoáng Nhãn','economy',1,1,{luck:.019},'Thấy được đường linh quang trong quặng lẫn giữa chiến lợi phẩm.'],
  ['oldTrader','Thông Bảo Tâm Kinh','economy',3,9,{luck:.022,insight:.014},'Đọc kỹ nguồn gốc bảo vật, vừa dễ tìm vật quý vừa hiểu thêm đạo lý.'],
  ['essenceSaver','Tích Thiểu Thành Đan','economy',2,5,{pillPower:.025,rate:.012},'Gom dược lực thất tán trong khi hành công để dưỡng khí.'],
  ['pillSavant','Đan Đạo Kỳ Tài','craft',4,13,{pillPower:.055},'Nhận ra dược tính hòa hợp và hấp thu đan dược tốt hơn.'],
  ['pulseReader','Huyền Ty Chẩn Mạch','craft',1,1,{pillPower:.019,insight:.01},'Lần theo nhịp mạch để nhận ra nơi dược lực bị cản.'],
  ['talismanHand','Phù Bút Sinh Linh','craft',3,9,{elemental:.018,mana:.024},'Dùng nét phù làm đường dẫn cho nguyên tố và linh lực.'],
  ['threeTreasures','Tam Bảo Quy Nhất','training',6,29,{rate:.045,insight:.024,hp:.02},'Điều hòa tinh, khí và thần để bồi dưỡng thân thể lẫn việc tham tu.']
], (id, name, category, grade, stage, bonus, desc) => ({
  id, name, category, grade, stage, bonus, desc,
  max: grade < 3 ? 5 : 3,
  cost: 1 + Math.floor(grade / 2),
  awaken: Math.max(5, stage + 2),
  previous: null
}));

// Each branch starts with an accessible node and forks into specializations through builds.
// The six node positions share stage gates and point prices; the stat packages are authored separately.
const branchStages = [1, 5, 9, 13, 17, 21];
const branchCosts = [1, 1, 2, 2, 3, 3];
const branchMax = [3, 3, 3, 2, 2, 1];
const treeRows = {
  training:[
    ['Điều Tức',{rate:.015},'Ổn định hơi thở để hấp thu linh khí nhanh hơn.'],
    ['Tiểu Chu Thiên',{rate:.018,mana:.01},'Dẫn khí theo vòng ngắn, mở rộng sức chứa của đan điền.'],
    ['Tàng Tinh',{hp:.025,rate:.01},'Giữ phần tinh khí dư để bồi bổ huyết nhục.'],
    ['Tịnh Khí',{rate:.025,statusResist:.008},'Lọc tạp khí trước lúc nhập định.'],
    ['Triều Nguyên',{mana:.035,insight:.012},'Quy tụ linh tức về một mối để tĩnh tâm lĩnh ngộ.'],
    ['Tam Hoa Tụ Đỉnh',{rate:.045,insight:.018},'Tinh, khí và thần cùng quy về linh đài.']
  ],
  attack:[
    ['Phát Kình',{atk:.018},'Tập trung lực vào điểm chạm.'],
    ['Truy Phong',{speed:.02,atk:.01},'Nối đòn sớm hơn sau lần phát kình.'],
    ['Đoạn Giáp',{pierce:.014},'Đưa linh lực qua khe hở của phòng ngự.'],
    ['Điểm Mệnh',{crit:.013,atk:.012},'Tập đánh chính xác vào điểm yếu.'],
    ['Phong Mang',{pierce:.018,speed:.018},'Phá giáp trước khi đối thủ kịp thu thế.'],
    ['Nhất Kích Quán Nhật',{atk:.042,crit:.015},'Gom toàn bộ thế công thành một cú đánh sắc gọn.']
  ],
  defense:[
    ['Trầm Kiên',{def:.02},'Hạ vai và phân lực đều xuống chân.'],
    ['Hộ Tạng',{hp:.022,def:.01},'Che chở phủ tạng khi hứng trọng kích.'],
    ['Tiêu Kình',{resist:.012},'Tản một phần chấn lực khỏi thân thể.'],
    ['Tàng Hình',{dodge:.012,statusResist:.008},'Giữ khí tức kín để tránh bị khóa đòn.'],
    ['Kim Cốt',{hp:.035,resist:.012},'Củng cố khung xương và sức chịu đòn.'],
    ['Bất Động Sơn',{def:.048,statusResist:.022},'Giữ thế như núi trước đòn đánh và khống chế.']
  ],
  mana:[
    ['Khai Trì',{mana:.024},'Nới rộng linh trì trong đan điền.'],
    ['Dẫn Tuyền',{mana:.018,rate:.012},'Khai nhánh khí mới cho linh lực lưu thông.'],
    ['Tụ Mang',{mana:.02,elemental:.01},'Tích linh quang trước khi thi pháp.'],
    ['Ngưng Châu',{elemental:.017},'Nén linh lực thành hạt để gia cường thuật pháp.'],
    ['Linh Hải',{mana:.042,statusResist:.009},'Linh hải sâu đỡ bớt chấn động bên ngoài.'],
    ['Pháp Nguyên',{mana:.055,elemental:.022},'Nối linh hải vào nguyên khí của pháp thuật.']
  ],
  spirit:[
    ['Thủ Thần',{statusResist:.014},'Giữ thần trí tỉnh táo khi gặp nhiễu loạn.'],
    ['Lắng Niệm',{insight:.014,mana:.01},'Tách một niệm rõ ràng khỏi dòng tạp tưởng.'],
    ['Tri Kích',{dodge:.012,crit:.006},'Nhận ra ý định ra đòn qua khí tức.'],
    ['Hộ Hồn',{statusResist:.02,resist:.006},'Dùng thần thức cản đòn nhắm vào linh đài.'],
    ['Phân Thần',{insight:.02,speed:.018},'Giữ hai mối chú ý để hành động mau và hiểu chiêu rõ hơn.'],
    ['Minh Đài Diệu Chiếu',{statusResist:.03,insight:.019},'Tâm đài sáng thông giúp phá nhiễu và tham ngộ.']
  ],
  luck:[
    ['Tầm Tung',{luck:.01},'Theo dấu linh khí còn vương trên bãi săn.'],
    ['Thính Phong',{luck:.012,dodge:.006},'Nghe động tĩnh trước lúc tiến gần dấu vết lạ.'],
    ['Triệu Ứng',{luck:.013,insight:.007},'Đọc điềm báo trong biến đổi của linh khí.'],
    ['Phúc Trạch',{hp:.022,luck:.014},'Tích các cơ duyên nhỏ để nuôi dưỡng sinh cơ.'],
    ['Nguy Trung Cầu Bảo',{resist:.009,luck:.02},'Giữ vững thân mình khi tìm bảo vật ở vùng nguy hiểm.'],
    ['Tinh Chuyển',{luck:.032,elemental:.009},'Nương theo tinh quang để nhận ra bảo khí.']
  ],
  insight:[
    ['Đọc Quyết',{insight:.012},'Đọc chậm từng câu khẩu quyết để hiểu đúng ý.'],
    ['Chú Giải',{insight:.015,rate:.01},'Ghi lại chỗ khó trước khi vận khí kiểm chứng.'],
    ['Quan Vật',{insight:.012,elemental:.008},'Đối chiếu pháp lý với biến hóa ngũ hành.'],
    ['Vô Tạp Niệm',{insight:.018,statusResist:.009},'Gạt tạp tưởng khi gặp kinh văn khó.'],
    ['Tham Huyền',{mana:.02,insight:.023},'Duy trì linh lực đủ lâu để đào sâu một vấn đề.'],
    ['Kiến Tánh',{insight:.034,rate:.018},'Nắm được căn nguyên của phép tu đang học.']
  ],
  resources:[
    ['Biện Dược',{pillPower:.014},'Phân biệt dược tính trước khi dùng đan.'],
    ['Lượm Di',{luck:.012,pillPower:.006},'Nhặt được phần thuốc tốt còn sót giữa chiến lợi phẩm.'],
    ['Ôn Lô',{pillPower:.018,mana:.01},'Dùng linh lực vừa đủ để dẫn thuốc vào kinh lạc.'],
    ['Tồn Tinh',{hp:.022,pillPower:.015},'Giữ lại dược lực để bồi bổ thân thể.'],
    ['Chân Dược',{luck:.016,rate:.018},'Chọn đúng linh vật giữ được khí tốt cho tu luyện.'],
    ['Bách Bảo Hội Nguyên',{luck:.022,pillPower:.025},'Nhận ra thứ quý trong chiến lợi phẩm và hấp thu thuốc hiệu quả.']
  ]
};

export const NODES = Object.fromEntries(Object.entries(treeRows).flatMap(([branch, rows]) =>
  rows.map(([name, bonus, desc], i) => {
    const id = branch + (i + 1);
    return [id, {id, name, desc, branch, bonus, stage:branchStages[i], cost:branchCosts[i],
      max:branchMax[i], previous:i ? branch + i : null}];
  })
));

export const MERIDIANS = catalog([
  ['ren','Nhâm Mạch',1,4,{hp:.018,mana:.012},'Dẫn âm khí dọc thân trước, dưỡng huyết và tích linh lực.'],
  ['du','Đốc Mạch',1,4,{def:.018,atk:.01},'Chuyển dương khí dọc sống lưng để vững thế và phát kình.'],
  ['chong','Xung Mạch',5,4,{atk:.02,pillPower:.007},'Khai đường huyết khí thẳng lên ngực để phát lực và vận thuốc.'],
  ['dai','Đới Mạch',5,4,{def:.014,resist:.008},'Thắt các đường khí thành vòng hộ thân quanh eo.'],
  ['yinWei','Âm Duy Mạch',9,4,{rate:.018,insight:.006},'Liên kết các âm kinh cho thổ nạp đều và tâm trí an định.'],
  ['yangWei','Dương Duy Mạch',9,4,{mana:.018,elemental:.008},'Nối dương kinh với tứ chi để dẫn pháp lực đến đầu ngón tay.'],
  ['yinQiao','Âm Kiều Mạch',13,4,{hp:.015,statusResist:.009},'Giữ trục chân trong vững trước biến động của khí huyết.'],
  ['yangQiao','Dương Kiều Mạch',13,4,{speed:.018,dodge:.006},'Mở khí lộ ở chân ngoài, giúp đổi bộ nhanh và né đòn.'],
  ['main_lung','Thủ Thái Âm Phế Kinh',1,3,{hp:.008,rate:.006},'Điều tức mở đầu vòng mười hai chính kinh.',null],
  ['main_largeIntestine','Thủ Dương Minh Đại Trường Kinh',1,3,{def:.008,statusResist:.003},'Dẫn trọc khí ra khỏi vòng vận công.','main_lung'],
  ['main_stomach','Túc Dương Minh Vị Kinh',5,3,{hp:.01,pillPower:.005},'Tích dưỡng khí huyết để tiếp nhận dược lực.','main_largeIntestine'],
  ['main_spleen','Túc Thái Âm Tỳ Kinh',5,3,{rate:.008,def:.006},'Chuyển tinh khí qua kinh lạc và giữ thân vững.','main_stomach'],
  ['main_heart','Thủ Thiếu Âm Tâm Kinh',9,3,{mana:.01,statusResist:.004},'Giữ linh đài tỉnh táo trước ngoại tà.','main_spleen'],
  ['main_smallIntestine','Thủ Thái Dương Tiểu Trường Kinh',9,3,{atk:.008,pierce:.003},'Phân thanh trọc thành kình lực xuyên thấu.','main_heart'],
  ['main_bladder','Túc Thái Dương Bàng Quang Kinh',13,3,{def:.01,resist:.003},'Dẫn khí dọc lưng để phân tán chấn lực.','main_smallIntestine'],
  ['main_kidney','Túc Thiếu Âm Thận Kinh',13,3,{mana:.012,hp:.006},'Giữ tinh nguyên bền trong những trận dài.','main_bladder'],
  ['main_pericardium','Thủ Quyết Âm Tâm Bào Kinh',17,3,{statusResist:.006,insight:.004},'Bảo vệ thần niệm khi tham ngộ hoặc giao chiến.','main_kidney'],
  ['main_tripleBurner','Thủ Thiếu Dương Tam Tiêu Kinh',17,3,{speed:.01,elemental:.004},'Nối ba tiêu để pháp lực lưu chuyển mau hơn.','main_pericardium'],
  ['main_gallbladder','Túc Thiếu Dương Đởm Kinh',21,3,{crit:.004,atk:.008},'Quyết đoán chọn thời điểm phát lực.','main_tripleBurner'],
  ['main_liver','Túc Quyết Âm Can Kinh',21,3,{rate:.008,dodge:.003},'Khép vòng chính kinh, điều hòa khí tức và thân pháp.','main_gallbladder']
], (id, name, stage, max, bonus, desc, previous=null) => ({id, name, stage, max, bonus, desc, previous,kind:id.startsWith('main_')?'primary':'extraordinary'}));

export const PRIMARY_MERIDIAN_IDS=Object.freeze(Object.keys(MERIDIANS).filter(id=>MERIDIANS[id].kind==='primary'));
export const EXTRAORDINARY_MERIDIAN_IDS=Object.freeze(Object.keys(MERIDIANS).filter(id=>MERIDIANS[id].kind==='extraordinary'));
export function meridianDepth(id){
 return Math.max(0,PRIMARY_MERIDIAN_IDS.indexOf(id));
}

export const INHERITANCES = catalog([
  ['sword','Thanh Vân Kiếm Tôn','mountain',5,8,false,{pierce:.012},
    'Thanh Vân Kiếm Tôn từng xẻ đôi một vách đá để mở đường cứu dân làng. Kiếm ý còn đọng trên đường núi, chỉ đáp lại người từng đứng vững trước yêu thú nơi đây.'],
  ['body','Kim Cương Thượng Nhân','ember',13,6,true,{hp:.025},
    'Một vị hành giả trấn miệng núi lửa bằng nhục thân suốt ba ngày. Dưới tro còn sót một đoạn kinh rèn gân cốt, phải dẹp yên linh thú giữ lửa mới chạm được.'],
  ['spell','Huyền Thiên Đạo Nhân','glacier',17,7,true,{elemental:.013},
    'Đạo nhân khắc đường vận pháp vào lòng băng để kẻ hậu học nhìn thấy linh lực chuyển hướng. Giao long canh cốc vẫn che kín những vết khắc ấy.'],
  ['demon','Huyết Ma Lão Tổ','shadow',21,9,true,{leech:.01},
    'Thuở cuối đời, lão tổ niêm huyết kinh trong một chuông đồng ở U Minh. Chuông chỉ ngân khi tiếng yêu ma trấn giữ cấm địa đã lặng.'],
  ['soul','Thái Hư Hồn Tôn','abyss',33,7,true,{statusResist:.015},
    'Để cứu đồ đệ lạc hồn, Hồn Tôn lưu một mảnh thần thức bên bờ Thiên Uyên. Ai vượt được thủ lĩnh vực sâu mới đủ tĩnh lặng để nghe lời truyền pháp.'],
  ['array','Thiên Cơ Trận Tôn','battlefield',29,10,false,{def:.022},
    'Binh đồ thất lạc của Trận Tôn hiện từng nét theo bước chân giao chiến giữa chiến trường cổ. Đủ số trận, người tìm kiếm sẽ nhận ra chỗ trống chính là trận nhãn.'],
  ['pill','Dược Vương','forest',5,9,false,{pillPower:.02},
    'Dược Vương chôn toa thuốc bên gốc thông Hắc Phong trước khi vào rừng cứu người. Trừ thú dữ quanh rễ cây sẽ làm lộ chiếc tráp đầy hương thảo.'],
  ['beast','Vạn Thú Tôn Giả','valley',9,8,true,{atk:.022},
    'Tôn Giả từng trả tự do cho một đàn linh thú ở Vạn Thú Cốc. Hồn ấn của đàn thú xuất hiện sau khi người tìm đạo khuất phục thủ lĩnh của thung lũng.'],
  ['buddha','Ngũ Hành Chân Quân','sea',25,12,false,{resist:.012},
    'Năm đảo ngoài khơi hợp thành thế hộ sinh của Chân Quân. Người giữ lòng bền giữa nhiều trận sóng dữ sẽ thấy năm sắc nước quy về cùng một vành sáng.'],
  ['chaos','Vô Danh Cổ Tu','altar',37,12,true,{insight:.022},
    'Trên Phi Thăng Đài có một bậc đá chẳng mang tên người khắc. Khi thử thách cuối qua đi, hoa văn mới lộ ra phần kinh do vị cổ tu vô danh để lại.']
], (id, name, area, stage, wins, boss, bonus, desc) => ({id, name, area, stage, wins, boss, bonus, desc}));
