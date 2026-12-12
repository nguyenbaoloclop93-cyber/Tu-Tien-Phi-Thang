import {STAGES,REALMS} from './data.js';
import {log,addQi} from './adventure.js';
import {companionLedger,observeCompanionInvestment,rechargePuppetEnergy} from './pham-gioi/companion-ledger.js';
import {petGrowth,puppetEnergyCap,ownerSupportProfile,ownerSupportActive,tickOwnerSupports,validCompanionDevelopment} from './site-master/companion-development.js';
import {masterBonus} from './site-master/stat-runtime.js';
import {debit} from './optimization/resources.js';
import {hasLiveBattle,refreshBattlePlayer} from './stats.js';
import {expandedStorage} from '../scope.js';
import {synergyBonuses} from './synergy.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const int=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;

export const PET_SLOTS=Object.freeze({
 claw:'Thú Trảo',
 fang:'Thú Nha',
 collar:'Linh Hoàn',
 armor:'Thú Giáp',crest:'Linh Quan',hoof:'Túc Hoàn'
});

export const PUPPET_SLOTS=Object.freeze({
 core:'Hạch Tâm',
 blade:'Lợi Nhận',
 frame:'Khung Thân',
 rune:'Phù Văn',servo:'Truyền Động',battery:'Linh Điện'
});

const REALM_MIN_STAGE=[0,1,9,13,17,21,25,29,33,37,40];

// 44 Spirit Beasts: 11 Realm-Exclusive Beasts (1 per Phàm Giới realm) + 33 standard/rare beasts (total 44 <= 100)
const RAW_BEASTS=[
 // 11 Exclusive Realm Beasts
 ['bt_ex_0','Thanh Vân Linh Hồ',0,true,'moc','beast','Tiên thú hộ sơn của Phàm Nhân cảnh, nhanh nhẹn và nhạy bén linh khí.',{hp:95,atk:16,def:7,speed:14},['Hoàn Vũ Trảo','Linh Hồ Tụ Khí','Thanh Mộc Cộng Minh']],
 ['bt_ex_1','Xích Diễm Linh Miêu',1,true,'hoa','flame','Linh thú độc quyền Luyện Khí kỳ, móng vuốt mang theo tinh hỏa.',{hp:135,atk:24,def:10,speed:18},['Hỏa Trảo Xé Gió','Huyết Mạch Bùng Nổ','Viêm Dương Hợp Kích']],
 ['bt_ex_2','Thương Lang Trúc Cơ',2,true,'kim','wolf','Linh thú độc quyền Trúc Cơ kỳ, tiếng hú làm chấn động kinh mạch đối thủ.',{hp:230,atk:42,def:18,speed:22},['Thiên Lang Nha','Bạch Kim Hộ Thể','Kiếm Sát Cộng Minh']],
 ['bt_ex_3','Kim Đan Huyền Quy',3,true,'thuy','shield','Linh thú độc quyền Kim Đan kỳ, mai rùa khắc bát quái trấn áp sát thương.',{hp:460,atk:58,def:48,speed:16},['Huyền Thủy Chấn','Bất Hoại Huyền Giáp','Thủy Nguyên Hồi Xuân']],
 ['bt_ex_4','Nguyên Anh Tử Điêu',4,true,'hoa','sparkle','Linh thú độc quyền Nguyên Anh kỳ, tốc độ như chớp xé tan phòng tuyến.',{hp:680,atk:112,def:52,speed:36},['Tử Điện Liên Trảm','Thần Tốc Thân Pháp','Anh Hồn Trợ Chiến']],
 ['bt_ex_5','Hóa Thần Bạch Trạch',5,true,'tho','crown','Linh thú độc quyền Hóa Thần kỳ, thấu hiểu vạn pháp, tăng cường ngộ đạo.',{hp:1120,atk:165,def:95,speed:32},['Thụy Thú Ấn','Thông Thiên Đạo Tâm','Vạn Pháp Quy Nguyên']],
 ['bt_ex_6','Luyện Hư Thanh Loan',6,true,'moc','leaf','Linh thú độc quyền Luyện Hư kỳ, đôi cánh tạo bão linh phong chữa lành chủ nhân.',{hp:1850,atk:265,def:145,speed:46},['Thanh Loan Vũ Đao','Ngọc Lộ Sinh Cơ','Phong Linh Hợp Kích']],
 ['bt_ex_7','Hợp Thể Cùng Kỳ',7,true,'kim','swords','Linh thú độc quyền Hợp Thể kỳ, hung thú thái cổ mang sát ý ngập trời.',{hp:2950,atk:440,def:210,speed:48},['Phệ Thiên Trảo','Hung Uy Bất Khuất','Sát Phạt Đồng Tâm']],
 ['bt_ex_8','Đại Thừa Băng Phượng',8,true,'thuy','moon','Linh thú độc quyền Đại Thừa kỳ, hàn băng đóng băng linh lực kẻ địch.',{hp:4700,atk:690,def:350,speed:56},['Cửu Thiên Băng Vũ','Băng Tâm Bất Diệt','Tuyệt Hàn Hợp Kích']],
 ['bt_ex_9','Độ Kiếp Lôi Long',9,true,'hoa','flame','Linh thú độc quyền Độ Kiếp kỳ, nuốt thiên lôi hóa thành lôi diễm.',{hp:7800,atk:1120,def:540,speed:64},['Cửu Tiêu Lôi Ngục','Lôi Long Giáp','Thiên Kiếp Cộng Minh']],
 ['bt_ex_10','Tiên Linh Kỳ Lân',10,true,'tho','star','Linh thú độc quyền Bán Tiên kỳ, đỉnh cao vạn thú Phàm Giới.',{hp:12500,atk:1850,def:920,speed:72},['Kỳ Lân Phá Giới','Tiên Linh Hộ Chủ','Vạn Thú Triều Tông']],
 // 33 Regular/Rare Beasts
 ['bt_01','Thảo Mộc Thỏ',0,false,'moc','leaf','Dễ nuôi dưỡng, thích hợp làm bạn đồng hành nhập môn.',{hp:80,atk:12,def:6,speed:13},['Đạp Thỏ Kích','Nhanh Nhẹn','Tụ Linh']],
 ['bt_02','Hoàng Nham Khuyển',0,false,'tho','wolf','Trung thành giữ cửa động phủ, phòng ngự ổn định.',{hp:95,atk:14,def:9,speed:11},['Nham Nha','Thổ Giáp','Hộ Chủ']],
 ['bt_03','Bích Thủy Quy',0,false,'thuy','drop','Mai rùa chắc chắn, bổ trợ hồi phục sinh mệnh.',{hp:110,atk:11,def:11,speed:9},['Thủy Tiễn','Mai Rùa','Thanh Thủy']],
 ['bt_04','Xích Tước Tiểu Điểu',1,false,'hoa','flame','Chim lửa nhỏ tốc độ cao, hay quấy rối địch.',{hp:115,atk:21,def:8,speed:17},['Hỏa Vũ','Phi Hành','Thiêu Đốt']],
 ['bt_05','Thiết Giáp Xuyên Sơn',1,false,'kim','shield','Lớp vảy cứng cáp giúp phá vỡ thế thủ.',{hp:145,atk:18,def:14,speed:12},['Toàn Kích','Thiết Vảy','Xuyên Phá']],
 ['bt_06','Thanh Phong Ưng',1,false,'moc','compass','Tầm nhìn sắc bén, tăng độ chính xác cho đòn đánh.',{hp:125,atk:23,def:9,speed:20},['Ưng Trảo','Phong Dực','Chí Mạng']],
 ['bt_07','U Minh Miêu',2,false,'thuy','moon','Ẩn hiện trong bóng đêm, chuyên kích bạo kích.',{hp:195,atk:38,def:14,speed:24},['Ảnh Trảm','Dạ Hành','Ám Sát']],
 ['bt_08','Hắc Hổ Sơn Lâm',2,false,'kim','wolf','Mãnh thú rừng sâu, lực cắn xé uy mãnh.',{hp:225,atk:40,def:17,speed:20},['Hổ Khiếu','Cường Tráng','Sát Ý']],
 ['bt_09','Bích Diệp Mãng',2,false,'moc','leaf','Xà tinh quấn siết và phóng độc tiêu hao đối thủ.',{hp:210,atk:36,def:16,speed:19},['Độc Nha','Uốn Lượn','Độc Vụ']],
 ['bt_10','Dung Nham Tích Dịch',3,false,'hoa','flame','Kỳ nhông sống cạnh mạch lửa, phun hỏa cầu.',{hp:360,atk:62,def:28,speed:20},['Dung Nham Kích','Hỏa Bì','Nhiệt Hạch']],
 ['bt_11','Kim Sí Điêu',3,false,'kim','sword','Chim săn mồi cánh vàng, tốc độ vượt trội.',{hp:330,atk:68,def:24,speed:29},['Kim Vũ Tiễn','Phi Thân','Bạo Kích']],
 ['bt_12','Ngọc Thạch Tượng',3,false,'tho','mountain','Voi đá đồ sộ chống chịu đòn đánh rất tốt.',{hp:480,atk:52,def:42,speed:15},['Núi Đè','Thạch Bì','Chấn Động']],
 ['bt_13','Huyền Băng Giao',4,false,'thuy','drop','Giao long hàn băng, làm chậm nhịp đánh đối phương.',{hp:590,atk:98,def:48,speed:28},['Băng Long Tức','Hàn Giáp','Đóng Băng']],
 ['bt_14','Tử Viêm Sư',4,false,'hoa','flame','Sư tử bờm lửa tím, công kích liên hoàn.',{hp:620,atk:108,def:46,speed:30},['Sư Hống Viêm','Vương Giả','Phần Thiên']],
 ['bt_15','Mộc Linh Lộc',4,false,'moc','lotus','Linh lộc cổ thụ giúp tăng tốc độ tụ linh.',{hp:640,atk:84,def:52,speed:31},['Linh Giác Quang','Sinh Cơ','Từ Tâm']],
 ['bt_16','Kim Cang Viên',5,false,'kim','shield','Vượn thần mình đồng da sắt, quyền lực ngàn cân.',{hp:980,atk:152,def:86,speed:30},['Bát Quái Quyền','Kim Cang Bất Hoại','Nộ Hống']],
 ['bt_17','Thiên Tầm Ngô Công',5,false,'moc','flame','Rết ngàn chân ẩn độc khí âm hàn.',{hp:920,atk:162,def:74,speed:36},['Vạn Độc Xuyên','Giáp Xác','Phệ Hồn']],
 ['bt_18','Bích Hải Kình',5,false,'thuy','drop','Cá voi linh hải với lượng sinh mệnh khổng lồ.',{hp:1220,atk:138,def:92,speed:24},['Hải Khiếu','Thâm Hải Giáp','Triều Cường']],
 ['bt_19','Xích Huyết Bức',6,false,'hoa','moon','Dơi huyết tinh hút sinh lực mỗi khi tấn công.',{hp:1480,atk:250,def:115,speed:44},['Huyết Dực','Hấp Huyết','U Ảnh']],
 ['bt_20','Cổ Đằng Thụ Yêu',6,false,'moc','lotus','Thụ tinh ngàn năm với rễ cây trói buộc địch.',{hp:1950,atk:215,def:165,speed:28},['Thiên Đằng Phược','Mộc Tái Sinh','Vĩnh Sinh']],
 ['bt_21','Thiên Cương Hạc',6,false,'kim','compass','Linh hạc cõi tiên, thân pháp nhẹ nhàng uyển chuyển.',{hp:1560,atk:260,def:128,speed:48},['Hạc Vũ Phiến','Thanh Phong Bộ','Kiếm Vũ']],
 ['bt_22','Hỏa Nhãn Kim Nghê',7,false,'hoa','crown','Linh thú hộ pháp phun lửa tà ma đều tránh.',{hp:2550,atk:405,def:195,speed:45},['Chân Hỏa Diễm','Kim Nghê Giáp','Trấn Tà']],
 ['bt_23','Thủy Tinh Giao Long',7,false,'thuy','gem','Giao long thân ngọc trong suốt, linh lực dồi dào.',{hp:2750,atk:390,def:215,speed:44},['Ngọc Long Ba','Linh Tuyền','Thủy Phá']],
 ['bt_24','Thổ Hầu Thiên Sơn',7,false,'tho','mountain','Linh hầu vạn năm vác đá thái sơn.',{hp:2900,atk:385,def:235,speed:40},['Bàn Cổ Chùy','Bất Động Sơn','Chấn Nhạc']],
 ['bt_25','Ám Dạ Ma Báo',8,false,'kim','swords','Báo đen bóng đêm sở hữu tốc độ đáng kinh ngạc.',{hp:4100,atk:680,def:290,speed:60},['Ảnh Liên Kích','Tàn Ảnh','Bạo Sát']],
 ['bt_26','Thanh Minh Phượng Hoàng',8,false,'moc','lotus','Phượng hoàng mộc hệ tái sinh giữa chiến trận.',{hp:4500,atk:630,def:320,speed:54},['Niết Bàn Quang','Mộc Hỏa Sinh','Tái Tạo']],
 ['bt_27','Huyền Vũ Thần Quy',8,false,'thuy','shield','Hậu duệ thần thú phương Bắc, phòng ngự vô song.',{hp:5400,atk:540,def:460,speed:38},['Bắc Minh Trấn','Quy Giáp Trận','Trường Sinh']],
 ['bt_28','Cửu Vĩ Thiên Hồ',9,false,'hoa','sparkle','Hồ ly chín đuôi tinh thông huyễn thuật và hỏa diễm.',{hp:6900,atk:1080,def:480,speed:65},['Hồ Hỏa Mê Tâm','Cửu Vĩ Hộ Thân','Thiên Hồ Vũ']],
 ['bt_29','Lôi Đình Đại Bằng',9,false,'kim','sword','Chim bằng sải cánh ngàn dặm, chớp giật theo sau.',{hp:6700,atk:1150,def:470,speed:70},['Bằng Dực Lôi Trảm','Tốc Độ Cực Hạn','Xé Gió']],
 ['bt_30','Thái Cổ Cự Tượng',9,false,'tho','mountain','Cự thú hoang cổ mỗi bước làm rung chuyển sơn hà.',{hp:8600,atk:990,def:680,speed:48},['Thần Tượng Đạp','Sơn Nhạc Thể','Trấn Áp']],
 ['bt_31','Hỗn Độn Thao Thiết',10,false,'tho','beast','Thượng cổ hung thú nuốt chửng linh khí trời đất.',{hp:11800,atk:1760,def:860,speed:66},['Thôn Phệ Thiên Địa','Bất Tử Chi Thân','Hung Uy']],
 ['bt_32','Chu Tước Thánh Điểu',10,false,'hoa','flame','Thánh thú Nam phương mang ngọn lửa bất diệt.',{hp:11200,atk:1920,def:810,speed:74},['Chu Tước Phần Khung','Dục Hỏa Trùng Sinh','Viêm Hoàng']],
 ['bt_33','Thương Hải Thần Long',10,false,'thuy','crown','Chân long thống lĩnh bốn biển, uy chấn bát phương.',{hp:12200,atk:1820,def:900,speed:70},['Chân Long Ngâm','Long Lân Hộ','Thương Hải Vô Biên']]
];

export const BEAST_SPECIES=Object.freeze(Object.fromEntries(RAW_BEASTS.map(([id,name,realm,exclusive,element,icon,desc,base,skills])=>[
 id,{id,name,realm,minStage:REALM_MIN_STAGE[realm]||0,exclusive,element,icon,desc,base,skills,cost:Math.round(45*Math.pow(1.45,realm)*(exclusive?1.35:1))}
])));

// 16 Puppets: higher unlock threshold (stage >= 9, Trúc Cơ+) and ~1.8x-2.2x stronger than Linh Thú!
const RAW_PUPPETS=[
 ['pp_01','Mộc Ngẫu Cơ Quan',9,'moc','puppet','Khôi lỗi gỗ linh thụ khắc trận cơ bản, mở từ Trúc Cơ.',{hp:460,atk:88,def:42,speed:24},['Lợi Mộc Trảm','Cơ Quan Thuẫn','Quá Tải Linh Hạch']],
 ['pp_02','Đồng Nhân Chiến Sĩ',9,'kim','shield','Chiến sĩ đồng nhân sức đánh nặng nề, giáp dày.',{hp:540,atk:84,def:55,speed:21},['Đồng Chùy Nghiền','Thiết Bích Hộ','Kim Thân Bộc Phát']],
 ['pp_03','Xích Thiết Kiếm Sĩ',13,'kim','swords','Khôi lỗi mang song kiếm Xích Thiết, ra đòn cực nhanh.',{hp:980,atk:172,def:84,speed:33},['Song Kiếm Loạn Vũ','Kiếm Khí Hộ Thể','Tuyệt Sát Cơ Giới']],
 ['pp_04','Hỏa Diễm Pháo Lỗi',13,'hoa','flame','Tích hợp hỏa tinh trong lõi, bắn phá diện rộng.',{hp:920,atk:190,def:78,speed:30},['Viêm Pháo Kích','Nhiệt Lượng Thuẫn','Phần Thành Quá Tải']],
 ['pp_05','Hàn Ngọc Thuẫn Vệ',17,'thuy','gem','Khôi lỗi ngọc lạnh chuyên bảo vệ chủ nhân trước bạo kích.',{hp:1850,atk:260,def:175,speed:28},['Hàn Băng Chùy','Ngọc Thạch Bất Hoại','Băng Phản Kích']],
 ['pp_06','U Ảnh Sát Thủ',17,'thuy','moon','Cơ quan khinh thân tàng hình, đòn đánh xuyên giáp.',{hp:1520,atk:320,def:120,speed:45},['Ảnh Nhận Đột Kích','Hư Ảnh Né','Chí Mạng Đột Phá']],
 ['pp_07','Lôi Đình Pháp Sư',21,'hoa','sparkle','Khôi lỗi điều khiển lôi phù, gây sát thương nguyên tố cao.',{hp:2800,atk:495,def:215,speed:42},['Cửu Thiên Lôi Pháo','Lôi Quang Chấn','Thiên Phạt Quá Tải']],
 ['pp_08','Thanh Long Cơ Giới',21,'moc','crown','Mô phỏng Thanh Long cổ trận, công thủ toàn diện.',{hp:3200,atk:460,def:245,speed:40},['Long Trảo Cơ Quan','Thanh Mộc Hồi Sinh','Long Uy Chấn Nhiếp']],
 ['pp_09','Bạch Hổ Sát Lỗi',25,'kim','swords','Khôi lỗi chiến tranh hạng nặng mang sát khí Bạch Hổ.',{hp:4900,atk:840,def:360,speed:50},['Bạch Hổ Phá Quân','Kim Cương Chiến Giáp','Cuồng Bạo Sát Trận']],
 ['pp_10','Huyền Vũ Thành Lũy',25,'thuy','shield','Pháo đài di động hấp thụ sát thương cực lớn.',{hp:6400,atk:680,def:560,speed:35},['Trấn Hải Trọng Kích','Thành Lũy Vô Địch','Phản Chấn Cương Khí']],
 ['pp_11','Thiên Cơ Tinh Tượng',29,'tho','formation','Khôi lỗi diễn toán tinh tú, gia tăng mạnh linh lực.',{hp:8200,atk:1320,def:620,speed:54},['Tinh Hà Trấn Áp','Thiên Cơ Hộ Trận','Thái Cực Bạo Phát']],
 ['pp_12','Chu Tước Viêm Hoàng',29,'hoa','flame','Chiến lỗi hỏa hệ đỉnh cao, mỗi đòn kèm thiêu đốt.',{hp:7900,atk:1480,def:570,speed:58},['Viêm Hoàng Lưu Tinh','Hỏa Linh Giáp','Dục Hỏa Quá Tải']],
 ['pp_13','Thần Ma Hỗn Độn Lỗi',33,'tho','puppet','Chế tác từ ma văn cốt và huyền tinh, lực chiến kinh người.',{hp:13600,atk:2280,def:1020,speed:62},['Hỗn Độn Trọng Pháo','Ma Thần Bất Diệt','Phá Toái Hư Không']],
 ['pp_14','Thái Ất Kiếm Khôi',37,'kim','sword','Vạn kiếm quy tông hội tụ trong thân khôi lỗi cổ.',{hp:22000,atk:3750,def:1580,speed:72},['Vạn Kiếm Quy Nhất','Kiếm Vực Hộ Thân','Thái Ất Tru Tiên']],
 ['pp_15','Cửu Chuyển Đạo Tôn Lỗi',37,'tho','crown','Khôi lỗi mang truyền thừa Đạo Tôn, sức mạnh áp đảo.',{hp:24500,atk:3550,def:1820,speed:68},['Đạo Tôn Ấn','Bất Hoại Kim Thân','Cửu Chuyển Thần Uy']],
 ['pp_16','Hồng Mông Chí Tôn Lỗi',40,'hoa','star','Đỉnh phong cơ quan thuật Phàm Giới, tiệm cận Tiên Khí.',{hp:36000,atk:5800,def:2600,speed:80},['Hồng Mông Khai Thiên','Vĩnh Hằng Chiến Thể','Chí Tôn Bạo Phá']]
];

export const PUPPET_SPECIES=Object.freeze(Object.fromEntries(RAW_PUPPETS.map(([id,name,minStage,element,icon,desc,base,skills])=>[
 id,{id,name,minStage,element,icon,desc,base,skills,cost:Math.round(140*Math.pow(1.22,Math.max(0,minStage-8)))}
])));

// 12 Battle Formations
export const BATTLE_FORMATIONS=Object.freeze({
 f_batQuai:   {id:'f_batQuai',   name:'Bát Quái Tụ Linh Trận',  minStage:0,  cost:40,   element:'tho',  bonuses:{hpMul:.06,defMul:.06,rateMul:.05}, pulseMul:.55, fx:'shield', desc:'Cân bằng âm dương, vừa tăng tu vi vừa dựng khiên định kỳ.'},
 f_tuLinh:    {id:'f_tuLinh',    name:'Tứ Tượng Tụ Khí Trận',   minStage:1,  cost:65,   element:'moc',  bonuses:{rateMul:.1,manaMul:.08,regen:3}, pulseMul:.45, fx:'regen',  desc:'Dẫn linh khí bốn phương bồi bổ sinh mệnh và linh lực.'},
 f_kiemTran:  {id:'f_kiemTran',  name:'Thất Tinh Kiếm Trận',    minStage:5,  cost:110,  element:'kim',  bonuses:{atkMul:.1,crit:.025,pierce:.02}, pulseMul:.85, fx:'break',  desc:'Bảy thanh kiếm khí xoay vòng, phá giáp kẻ địch.'},
 f_hoaViem:   {id:'f_hoaViem',   name:'Chu Tước Phần Thiên Trận',minStage:9,  cost:160,  element:'hoa',  bonuses:{atkMul:.12,critDamage:.1,elemental:.03}, pulseMul:.95, fx:'burn',   desc:'Hỏa trận thiêu đốt chiến trường, bùng nổ sát thương.'},
 f_huyenVu:   {id:'f_huyenVu',   name:'Huyền Vũ Trấn Hải Trận', minStage:9,  cost:160,  element:'thuy', bonuses:{hpMul:.14,defMul:.14,resist:.03}, pulseMul:.6,  fx:'guard',  desc:'Vững như bàn thạch, bảo hộ chủ nhân và linh thú.'},
 f_nguHanh:   {id:'f_nguHanh',   name:'Ngũ Hành Tương Sinh Trận',minStage:13, cost:240,  element:'moc',  bonuses:{hpMul:.1,atkMul:.1,defMul:.1,rateMul:.08}, pulseMul:.8, fx:'regen', desc:'Ngũ hành xoay chuyển tương trợ lẫn nhau.'},
 f_thienLoi:  {id:'f_thienLoi',  name:'Cửu Tiêu Dẫn Lôi Trận',  minStage:17, cost:340,  element:'hoa',  bonuses:{atkMul:.16,speedMul:.08,crit:.04}, pulseMul:1.1, fx:'stun',   desc:'Triệu hồi thiên lôi giáng xuống mỗi 3 lượt.'},
 f_bangTam:   {id:'f_bangTam',   name:'Cực Hàn Băng Phong Trận', minStage:21, cost:480,  element:'thuy', bonuses:{defMul:.15,manaMul:.15,statusResist:.05}, pulseMul:.9, fx:'freeze', desc:'Đóng băng động tác đối phương trong chớp mắt.'},
 f_cuuCung:   {id:'f_cuuCung',   name:'Cửu Cung Khốn Ma Trận',  minStage:25, cost:660,  element:'kim',  bonuses:{atkMul:.18,pierce:.045,accuracy:.04}, pulseMul:1.2, fx:'weak',   desc:'Làm suy yếu kẻ địch và tăng khả năng xuyên phá.'},
 f_thaiCuc:   {id:'f_thaiCuc',   name:'Thái Cực Lưỡng Nghi Trận',minStage:29, cost:900,  element:'tho',  bonuses:{hpMul:.18,atkMul:.16,defMul:.16,rateMul:.12}, pulseMul:1.25, fx:'power', desc:'Âm dương điều hòa, toàn đội bạo phát chiến ý.'},
 f_truTien:   {id:'f_truTien',   name:'Tru Tiên Tứ Kiếm Trận',  minStage:33, cost:1250, element:'kim',  bonuses:{atkMul:.25,crit:.06,critDamage:.18}, pulseMul:1.45, fx:'break', desc:'Sát trận tối thượng với bốn đạo kiếm khí Tru Tiên.'},
 f_honDon:    {id:'f_honDon',    name:'Hỗn Độn Vạn Pháp Trận',  minStage:37, cost:1700, element:'tho',  bonuses:{hpMul:.24,atkMul:.24,defMul:.24,rateMul:.18}, pulseMul:1.6, fx:'power', desc:'Khai mở hỗn độn, tăng cường toàn diện bản thân lẫn chiến hữu.'}
});

// 8 Personal Natal Artifacts (Pháp Bảo Riêng)
export const NATAL_ARTIFACTS=Object.freeze({
 na_coKinh:   {id:'na_coKinh',   name:'Thái Cổ Huyền Kính',  minStage:1,  cost:80,   element:'thuy', icon:'mirror',  bonuses:{defMul:.08,resist:.02,statusResist:.03}, skillName:'Huyền Quang Phản Chiếu', mul:.75, fx:'shield', desc:'Pháp bảo hộ thân bẩm sinh, tạo khiên bảo vệ và phản kích.'},
 na_vanKiem:  {id:'na_vanKiem',  name:'Thanh Vân Bản Mệnh Kiếm',minStage:1,cost:90,   element:'kim',  icon:'sword',   bonuses:{atkMul:.1,crit:.03,pierce:.025}, skillName:'Bản Mệnh Kiếm Khí', mul:1.2, fx:'break', desc:'Kiếm thai nuôi bằng tinh huyết, xuyên thủng hộ giáp.'},
 na_danLo:    {id:'na_danLo',    name:'Càn Khôn Tụ Linh Đỉnh',minStage:5,  cost:140,  element:'moc',  icon:'cauldron',bonuses:{hpMul:.1,rateMul:.12,regen:4}, skillName:'Đỉnh Hỏa Hồi Xuân', mul:.65, fx:'regen', desc:'Vừa gia tăng tốc độ tu luyện vượt bậc vừa hồi phục sinh mệnh.'},
 na_luanBan:  {id:'na_luanBan',  name:'Thiên Cơ Diễn Toán Bàn',minStage:9, cost:210,  element:'tho',  icon:'compass', bonuses:{speedMul:.1,accuracy:.04,dodge:.03}, skillName:'Tinh Túc Định Vị', mul:.95, fx:'weak', desc:'Nắm bắt sơ hở đối thủ, tăng tốc độ và chính xác.'},
 na_huyetChau:{id:'na_huyetChau',name:'Xích Huyết Ma Châu',   minStage:13, cost:310,  element:'hoa',  icon:'flame',   bonuses:{atkMul:.14,leech:.025,critDamage:.12}, skillName:'Huyết Diễm Thôn Phệ', mul:1.25, fx:'burn', desc:'Hút sinh lực đối thủ để nuôi dưỡng bản thân.'},
 na_bangTam:  {id:'na_bangTam',  name:'Cửu U Băng Phách Ấn', minStage:17, cost:450,  element:'thuy', icon:'socket',  bonuses:{manaMul:.16,defMul:.12,elemental:.04}, skillName:'Băng Phách Phong Ấn', mul:1.1, fx:'freeze', desc:'Ấn ký băng hàn cực điểm, khống chế đối phương.'},
 na_loiThap:  {id:'na_loiThap',  name:'Cửu Trùng Trấn Hồn Tháp',minStage:25,cost:750,  element:'kim',  icon:'pagoda',  bonuses:{hpMul:.16,atkMul:.16,defMul:.14}, skillName:'Trấn Hồn Thiên Lôi', mul:1.4, fx:'stun', desc:'Tòa tháp 9 tầng giáng sấm sét làm choáng kẻ thù.'},
 na_honDonChung:{id:'na_honDonChung',name:'Hỗn Độn Đạo Chung',minStage:33,cost:1200, element:'tho',  icon:'crown',   bonuses:{hpMul:.22,atkMul:.22,rateMul:.16,crit:.05}, skillName:'Đạo Âm Khai Thiên', mul:1.65, fx:'power', desc:'Chí bảo Phàm Giới ngân vang đạo âm chấn động tam giới.'}
});

export function newCompanions(){
 return {
  activePet:null,
  pets:{},
  activePuppet:null,
  puppets:{},
  activeFormation:null,
  formations:{},
  activeArtifact:null,
  artifacts:{}
 };
}

export function getCompanions(c){
 return c.companions||newCompanions();
}

export function ensureCompanions(c){
 if(!c.companions)c.companions=newCompanions();
 return c.companions;
}

export function petQiTarget(pet){
 return Math.round(120*Math.pow(1.24,pet.level-1)*(1+pet.realm*.65));
}
export function petTrainCost(c,id){const p=c.companions.pets[id],feed=Math.min(.3,masterBonus(c,'beast_feed','pet/'+id)+masterBonus(c,'beast_feed')+masterBonus(c,'beast_feed','profession/beast'));return Math.max(1,Math.ceil(Math.round(14*(1+p.level*.2)*(1+p.realm*.5))/(1+feed)));}
export function artifactAwakenCost(c,id){const a=c.companions.artifacts[id],bonus=Math.min(.3,masterBonus(c,'bond_awaken','artifact/'+id)+masterBonus(c,'bond_awaken'));return Math.max(1,Math.ceil(180*a.awaken/(1+bonus)));}

export function petGearBonus(gear){
 let hp=0,atk=0,def=0,spd=0;
 if(!gear)return {hp,atk,def,spd};
 for(const [k,slot] of Object.entries(gear)){
  const lv=slot?.lv||0,r=slot?.r||0;
  const mult=(1+r*.35)*lv;
  if(k==='claw')atk+=mult*6;
  else if(k==='fang'){atk+=mult*4;spd+=mult*1}
  else if(k==='collar'){hp+=mult*22;spd+=mult*1}
  else if(k==='armor'){hp+=mult*28;def+=mult*5}
  else if(k==='crest'){hp+=mult*12;def+=mult*3}
  else if(k==='hoof'){spd+=mult*.8;def+=mult*2}
 }
 return {hp,atk,def,spd};
}

export function petStats(c,id){
 const sp=BEAST_SPECIES[id],comp=getCompanions(c),p=comp.pets?.[id];
 if(!sp||!p)return null;
 const qScale=1+p.rarity*.18;
 const lvScale=1+(p.level-1)*.08+(p.realm||0)*.45;
 const equipped=c.ownerEquipment?.loadouts?.['pet/'+id]||{};
 const gb=petGearBonus(Object.fromEntries(Object.entries(p.gear).filter(([slot])=>!equipped[slot])));
 const base={
  hp:Math.round((sp.base.hp*qScale*lvScale)+gb.hp),
  atk:Math.round((sp.base.atk*qScale*lvScale)+gb.atk),
  def:Math.round((sp.base.def*qScale*lvScale)+gb.def),
  speed:Math.round((sp.base.speed+p.rarity*1.5+(p.level-1)*.3)+gb.spd),
  crit:.08+p.rarity*.015+(p.skills?.[0]||1)*.008
 };
 if(!comp.master&&!c.ownerEquipment&&!c.master?.modifiers?.length)return base;
 return ownerSupportProfile(c,'pet',id,petGrowth(c,id,base).values);
}

export function puppetGearBonus(parts){
 let hp=0,atk=0,def=0,spd=0;
 if(!parts)return {hp,atk,def,spd};
 for(const [k,slot] of Object.entries(parts)){
  const lv=slot?.lv||0,r=slot?.r||0;
  const mult=(1+r*.38)*lv;
  if(k==='blade')atk+=mult*11;
  else if(k==='core'){atk+=mult*6;hp+=mult*32}
  else if(k==='frame'){hp+=mult*48;def+=mult*9}
  else if(k==='rune'){spd+=mult*1.5;atk+=mult*5;def+=mult*4}
  else if(k==='servo'){spd+=mult*1.2;atk+=mult*3}
  else if(k==='battery'){hp+=mult*20;def+=mult*4}
 }
 return {hp,atk,def,spd};
}

export function puppetStats(c,id){
 const sp=PUPPET_SPECIES[id],comp=getCompanions(c),pp=comp.puppets?.[id];
 if(!sp||!pp)return null;
 const qScale=1+pp.rarity*.22;
 const lvScale=1+(pp.level-1)*.1+(pp.tier||0)*.52;
 const equipped=c.ownerEquipment?.loadouts?.['puppet/'+id]||{};
 const gb=puppetGearBonus(Object.fromEntries(Object.entries(pp.parts).filter(([slot])=>!equipped[slot])));
 const base={
  hp:Math.round((sp.base.hp*qScale*lvScale)+gb.hp),
  atk:Math.round((sp.base.atk*qScale*lvScale)+gb.atk),
  def:Math.round((sp.base.def*qScale*lvScale)+gb.def),
  speed:Math.round((sp.base.speed+pp.rarity*2+(pp.level-1)*.4)+gb.spd),
  crit:.1+pp.rarity*.02+(pp.skills?.[0]||1)*.01
 };
 if(!comp.master&&!c.ownerEquipment&&!c.master?.modifiers?.length)return base;
 return ownerSupportProfile(c,'puppet',id,base);
}

export function companionsBonuses(c){
 const out={hpMul:0,atkMul:0,defMul:0,manaMul:0,speedMul:0,rateMul:0,crit:0,critDamage:0,pierce:0,resist:0,statusResist:0,dodge:0,accuracy:0,elemental:0,leech:0,regen:0,hpFlat:0,atkFlat:0,defFlat:0};
 const comp=c.companions;
 if(!comp)return out;
 if(comp.activePet&&comp.pets?.[comp.activePet]){
  const ps=petStats(c,comp.activePet);
  const p=comp.pets[comp.activePet];
  if(ps){
   out.hpFlat+=Math.round(ps.hp*.35);
   out.atkFlat+=Math.round(ps.atk*.35);
   out.defFlat+=Math.round(ps.def*.35);
   out.rateMul+=.02+p.realm*.015+p.rarity*.01;
   out.crit+=.005*(p.skills?.[1]||1);
  }
 }
 if(comp.activePuppet&&comp.puppets?.[comp.activePuppet]){
  const ps=puppetStats(c,comp.activePuppet);
  const pp=comp.puppets[comp.activePuppet];
  if(ps){
   out.hpFlat+=Math.round(ps.hp*.42);
   out.atkFlat+=Math.round(ps.atk*.42);
   out.defFlat+=Math.round(ps.def*.42);
   out.pierce+=.01+(pp.tier||0)*.005;
   out.resist+=.008+(pp.skills?.[1]||1)*.004;
  }
 }
 const support={},applyAura=(values,scale)=>{for(const [k,v] of Object.entries(values))if(k in out){if(comp.master)support[k]=Math.max(support[k]||0,v*scale);else out[k]+=v*scale;}};
 if(comp.activeFormation&&BATTLE_FORMATIONS[comp.activeFormation]&&ownerSupportActive(c,'formation',comp.activeFormation)){
  const fm=BATTLE_FORMATIONS[comp.activeFormation];
  const lv=comp.formations?.[comp.activeFormation]||1;
  const mult=(1+(lv-1)*.22)*(1+Math.min(.35,masterBonus(c,'array_core','formation/'+comp.activeFormation)+masterBonus(c,'array_core')));
  applyAura(fm.bonuses,mult);
  const values=ownerSupportProfile(c,'formation',comp.activeFormation,{hp:0,atk:0,def:0,speed:0});
  for(const key of ['hp','atk','def'])out[key+'Flat']+=(values[key]||0)*.25;
 }
 if(comp.activeArtifact&&NATAL_ARTIFACTS[comp.activeArtifact]&&ownerSupportActive(c,'artifact',comp.activeArtifact)){
  const art=NATAL_ARTIFACTS[comp.activeArtifact];
  const st=comp.artifacts?.[comp.activeArtifact];
  if(st){
   const mult=(1+(st.level-1)*.08+(st.awaken-1)*.25+(st.bond||0)*.004)*(1+Math.min(.35,masterBonus(c,'relic_effect','artifact/'+comp.activeArtifact)+masterBonus(c,'relic_effect')));
   applyAura(art.bonuses,mult);
   const values=ownerSupportProfile(c,'artifact',comp.activeArtifact,{hp:0,atk:0,def:0,speed:0});
   for(const key of ['hp','atk','def'])out[key+'Flat']+=(values[key]||0)*.25;
  }
 }
 for(const [key,value] of Object.entries(support))out[key]+=value;
 return out;
}

export function tickCompanions(c,ms){
 const comp=c.companions;
 if(!comp||ms<=0)return;
 tickOwnerSupports(c,ms);
 if(!c.training)return;
 if(comp.activePet&&comp.pets?.[comp.activePet]){
  const p=comp.pets[comp.activePet];
  if(p.level<60){
   const rate=Math.round((4+c.stage*1.5+(p.realm||0)*3)*1000);
   const raw=(p.qiCarry||0)+ms*rate,gain=Math.max(0,Math.floor(raw/1000000));
   if(gain>0)p.qi=Math.min(999999999,p.qi+gain);
   p.qiCarry=p.qi===999999999?0:raw%1000000;
  }
 }
 if(comp.activePuppet&&comp.puppets?.[comp.activePuppet]){
  const pp=comp.puppets[comp.activePuppet];
  const cap=puppetEnergyCap(c,comp.activePuppet),regen=Math.min(.1,masterBonus(c,'puppet_regen','puppet/'+pp.id)+masterBonus(c,'puppet_regen'));
  const extended=comp.master?.puppets[pp.id]||regen;
  rechargePuppetEnergy(c,comp.activePuppet,ms,extended?cap:1000,extended?Math.floor((2+cap*regen)*1000):2000);
 }
}

function performCompanionRaw(c,op,arg='',now=Date.now(),committingDeployment=false){
 if(c.battle&&!committingDeployment&&['petDeploy','puppetDeploy','formDeploy','artDeploy'].includes(op))throw Error('Kết thúc giao chiến trước khi đổi đồng hành.');
 const comp=ensureCompanions(c);
 const parts=String(arg).split(':');
 const id=parts[0];
 const sub=parts[1];
 switch(op){
  case 'petUnlock':{
   const sp=BEAST_SPECIES[id];if(!sp)throw Error('Linh thú không tồn tại.');
   if(comp.pets[id])throw Error('Đã thu phục linh thú này.');
   if(c.stage<sp.minStage)throw Error('Cần đạt '+STAGES[sp.minStage].title+' để thu phục.');
   if(BigInt(c.stones)<BigInt(sp.cost))throw Error('Cần '+sp.cost+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(sp.cost));
   comp.pets[id]={
    id,rarity:sp.exclusive?2:0,realm:0,level:1,qi:0,
    skills:[1,1,1],
    gear:{claw:{lv:0,r:0},fang:{lv:0,r:0},collar:{lv:0,r:0},armor:{lv:0,r:0}}
   };
   if(!comp.activePet)comp.activePet=id;
   const msg='Thu phục Linh Thú '+sp.name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'petDeploy':{
   if(c.optimization?.companionExpedition?.id===id)throw Error('Linh thú đang thám hiểm; hãy nhận kết quả trước khi xuất chiến.');
   if(!comp.pets[id])throw Error('Chưa thu phục linh thú này.');
   comp.activePet=comp.activePet===id?null:id;
   const msg=comp.activePet?'Xuất chiến Linh Thú '+BEAST_SPECIES[id].name+' (tối đa 1 linh thú).':'Thu hồi Linh Thú.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'petTrain':{
   const p=comp.pets[id];if(!p)throw Error('Chưa sở hữu linh thú.');
   if(p.level>=60)throw Error('Linh thú đã đạt cấp 60 tối đa của cảnh giới.');
   const stones=petTrainCost(c,id);
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch để bồi dưỡng Linh thú.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   p.qi+=petQiTarget(p);
   let leveled=0;
   while(p.level<60&&p.qi>=petQiTarget(p)){
    p.qi-=petQiTarget(p);
    p.level++;
    leveled++;
   }
   const msg=BEAST_SPECIES[id].name+(leveled?' tăng lên Cấp '+p.level:' tích lũy thêm tu vi')+'.';
   log(c,'cultivation',msg,now);
   return msg;
  }
  case 'petBreak':{
   const p=comp.pets[id];if(!p)throw Error('Chưa sở hữu linh thú.');
   if(p.realm>=10)throw Error('Linh thú đã đạt cảnh giới cao nhất Phàm Giới.');
   const needLv=Math.min(60,5+p.realm*5);
   if(p.level<needLv)throw Error('Linh thú cần đạt Cấp '+needLv+' để đột phá.');
   const stones=80*(p.realm+1);
   const cores=1+Math.floor(p.realm/2);
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   if((c.inventory.beastCore||0)<cores)throw Error('Cần '+cores+' Yêu đan.');
   debit(c,stones,{beastCore:cores});
   p.realm++;
   const msg=BEAST_SPECIES[id].name+' đột phá cảnh giới '+REALMS[p.realm]+'!';
   log(c,'breakthrough',msg,now);
   return msg;
  }
  case 'petRarity':{
   const p=comp.pets[id];if(!p)throw Error('Chưa sở hữu linh thú.');
   if(p.rarity>=9)throw Error('Linh thú đã đạt Đạo phẩm.');
   const stones=90*(p.rarity+1);
   const cores=1+p.rarity;
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.beastCore||0)<cores)throw Error('Cần '+stones+' LT và '+cores+' Yêu đan.');
   debit(c,stones,{beastCore:cores});
   p.rarity++;
   const msg=BEAST_SPECIES[id].name+' tiến hóa phẩm chất bậc '+p.rarity+'!';
   log(c,'system',msg,now);
   return msg;
  }
  case 'petSkill':{
   const p=comp.pets[id];const idx=Number(sub);
   if(!p||![0,1,2].includes(idx))throw Error('Kỹ năng linh thú không hợp lệ.');
   if(p.skills[idx]>=10)throw Error('Kỹ năng đã đạt cấp 10 tối đa.');
   const stones=35*p.skills[idx];
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   p.skills[idx]++;
   const msg='Nâng kỹ năng '+BEAST_SPECIES[id].skills[idx]+' lên Cấp '+p.skills[idx]+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'petGear':{
   const p=comp.pets[id];if(!p||!own(PET_SLOTS,sub))throw Error('Ô trang bị linh thú không hợp lệ.');
   if(c.ownerEquipment?.loadouts?.['pet/'+id]?.[sub])throw Error('Ô đang dùng thú trang vật phẩm; nâng cấp món đang mặc tại Trang bị chủ thể.');
   const slot=p.gear[sub]||{lv:0,r:0};
   if(slot.lv>=50)throw Error('Trang bị thú đã đạt +50.');
   const stones=18+slot.lv*12;
   const mats=1+Math.floor(slot.lv/3);
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat01||0)<mats)throw Error('Cần '+stones+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,stones,{mat01:mats});
   p.gear[sub]=slot;
   slot.lv++;
   if(slot.lv%5===0&&slot.r<9)slot.r++;
   const msg='Cường hóa '+PET_SLOTS[sub]+' của '+BEAST_SPECIES[id].name+' lên +'+slot.lv+'.';
   log(c,'enhance',msg,now);
   return msg;
  }
  case 'puppetUnlock':{
   const sp=PUPPET_SPECIES[id];if(!sp)throw Error('Khôi lỗi không tồn tại.');
   if(comp.puppets[id])throw Error('Đã chế tạo khôi lỗi này.');
   if(c.stage<sp.minStage)throw Error('Cần đạt '+STAGES[sp.minStage].title+' để mở khóa Khôi Lỗi.');
   const mats=5+Math.floor(sp.minStage/2);
   if(BigInt(c.stones)<BigInt(sp.cost)||(c.inventory.mat01||0)<mats)throw Error('Cần '+sp.cost+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,sp.cost,{mat01:mats});
   comp.puppets[id]={
    id,rarity:1,tier:0,level:1,energy:100,
    skills:[1,1,1],
    parts:{core:{lv:0,r:0},blade:{lv:0,r:0},frame:{lv:0,r:0},rune:{lv:0,r:0}}
   };
   if(!comp.activePuppet)comp.activePuppet=id;
   const msg='Chế tạo thành công Khôi Lỗi '+sp.name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'puppetDeploy':{
   if(!comp.puppets[id])throw Error('Chưa chế tạo khôi lỗi này.');
   comp.activePuppet=comp.activePuppet===id?null:id;
   const msg=comp.activePuppet?'Xuất chiến Khôi Lỗi '+PUPPET_SPECIES[id].name+' (tối đa 1 khôi lỗi).':'Thu hồi Khôi Lỗi.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'puppetTrain':{
   const pp=comp.puppets[id];if(!pp)throw Error('Chưa sở hữu khôi lỗi.');
   if(pp.level>=60)throw Error('Khôi lỗi đã đạt Cấp 60 tối đa.');
   const stones=Math.round(28*(1+pp.level*.25)*(1+pp.tier*.45));
   const mats=1+Math.floor(pp.level/8);
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat01||0)<mats)throw Error('Cần '+stones+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,stones,{mat01:mats});
   pp.level++;
   pp.energy=Math.min(1000,pp.energy+30);
   const msg=PUPPET_SPECIES[id].name+' nâng cấp lên Cấp '+pp.level+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'puppetTier':{
   const pp=comp.puppets[id];if(!pp)throw Error('Chưa sở hữu khôi lỗi.');
   if(pp.tier>=10)throw Error('Khôi lỗi đã đạt Bậc 10.');
   const stones=140*(pp.tier+1);
   const mats=4+pp.tier*2;
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat01||0)<mats)throw Error('Cần '+stones+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,stones,{mat01:mats});
   pp.tier++;
   const msg=PUPPET_SPECIES[id].name+' tiến giai Bậc '+pp.tier+'!';
   log(c,'breakthrough',msg,now);
   return msg;
  }
  case 'puppetRarity':{
   const pp=comp.puppets[id];if(!pp)throw Error('Chưa sở hữu khôi lỗi.');
   if(pp.rarity>=9)throw Error('Khôi lỗi đã đạt Đạo phẩm.');
   const stones=160*(pp.rarity+1);
   const mat20=1+Math.floor(pp.rarity/2);
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat20||0)<mat20)throw Error('Cần '+stones+' LT và '+mat20+' Huyền Tinh.');
   debit(c,stones,{mat20});
   pp.rarity++;
   const msg=PUPPET_SPECIES[id].name+' tinh luyện phẩm chất bậc '+pp.rarity+'!';
   log(c,'system',msg,now);
   return msg;
  }
  case 'puppetSkill':{
   const pp=comp.puppets[id];const idx=Number(sub);
   if(!pp||![0,1,2].includes(idx))throw Error('Kỹ năng khôi lỗi không hợp lệ.');
   if(pp.skills[idx]>=10)throw Error('Kỹ năng đã đạt cấp 10.');
   const stones=50*pp.skills[idx];
   if(BigInt(c.stones)<BigInt(stones))throw Error('Cần '+stones+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(stones));
   pp.skills[idx]++;
   const msg='Nâng lõi kỹ năng '+PUPPET_SPECIES[id].skills[idx]+' lên Cấp '+pp.skills[idx]+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'puppetGear':{
   const pp=comp.puppets[id];if(!pp||!own(PUPPET_SLOTS,sub))throw Error('Bộ phận khôi lỗi không hợp lệ.');
   if(c.ownerEquipment?.loadouts?.['puppet/'+id]?.[sub])throw Error('Ô đang dùng cấu kiện vật phẩm; nâng cấp món đang mặc tại Trang bị chủ thể.');
   const slot=pp.parts[sub]||{lv:0,r:0};
   if(slot.lv>=50)throw Error('Linh kiện đã đạt +50.');
   const stones=26+slot.lv*16;
   const mats=2+Math.floor(slot.lv/2);
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat01||0)<mats)throw Error('Cần '+stones+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,stones,{mat01:mats});
   pp.parts[sub]=slot;
   slot.lv++;
   if(slot.lv%5===0&&slot.r<9)slot.r++;
   const msg='Cường hóa '+PUPPET_SLOTS[sub]+' của '+PUPPET_SPECIES[id].name+' lên +'+slot.lv+'.';
   log(c,'enhance',msg,now);
   return msg;
  }
  case 'formUnlock':{
   const fm=BATTLE_FORMATIONS[id];if(!fm)throw Error('Trận pháp không tồn tại.');
   if(comp.formations[id])throw Error('Đã lĩnh ngộ trận pháp này.');
   if(c.stage<fm.minStage)throw Error('Cần '+STAGES[fm.minStage].title+'.');
   if(BigInt(c.stones)<BigInt(fm.cost))throw Error('Cần '+fm.cost+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(fm.cost));
   comp.formations[id]=1;
   if(!comp.activeFormation)comp.activeFormation=id;
   const msg='Lĩnh ngộ Trận Pháp '+fm.name+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'formDeploy':{
   if(!comp.formations[id])throw Error('Chưa lĩnh ngộ trận pháp này.');
   comp.activeFormation=comp.activeFormation===id?null:id;
   const msg=comp.activeFormation?'Bày trận '+BATTLE_FORMATIONS[id].name+'.':'Thu trận pháp.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'formUpgrade':{
   const fm=BATTLE_FORMATIONS[id],lv=comp.formations[id];
   if(!fm||!lv)throw Error('Chưa mở khóa trận pháp.');
   if(lv>=10)throw Error('Trận pháp đã đạt Cấp 10.');
   const stones=Math.round(fm.cost*(.8+lv*.45));
   const mats=lv;
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat01||0)<mats)throw Error('Cần '+stones+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,stones,{mat01:mats});
   comp.formations[id]=lv+1;
   const msg='Nâng cấp '+fm.name+' lên Cấp '+(lv+1)+'.';
   log(c,'system',msg,now);
   return msg;
  }
  case 'artForge':{
   const art=NATAL_ARTIFACTS[id];if(!art)throw Error('Pháp bảo riêng không tồn tại.');
   if(comp.artifacts[id])throw Error('Đã tế luyện pháp bảo này.');
   if(c.stage<art.minStage)throw Error('Cần '+STAGES[art.minStage].title+'.');
   if(BigInt(c.stones)<BigInt(art.cost))throw Error('Cần '+art.cost+' linh thạch.');
   c.stones=String(BigInt(c.stones)-BigInt(art.cost));
   comp.artifacts[id]={level:1,awaken:1,bond:10};
   if(!comp.activeArtifact)comp.activeArtifact=id;
   const msg='Tế luyện thành công Pháp Bảo Riêng · '+art.name+'.';
   log(c,'item',msg,now);
   return msg;
  }
  case 'artDeploy':{
   if(!comp.artifacts[id])throw Error('Chưa tế luyện pháp bảo này.');
   comp.activeArtifact=comp.activeArtifact===id?null:id;
   const msg=comp.activeArtifact?'Kích hoạt Pháp Bảo Riêng '+NATAL_ARTIFACTS[id].name+'.':'Thu hồi Pháp Bảo Riêng.';
   log(c,'gear',msg,now);
   return msg;
  }
  case 'artRefine':{
   const st=comp.artifacts[id];if(!st)throw Error('Chưa sở hữu pháp bảo.');
   if(st.level>=30)throw Error('Pháp bảo đã đạt Tầng 30 tối đa.');
   const stones=35+st.level*18,mats=1+Math.floor(st.level/3);
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.mat01||0)<mats)throw Error('Cần '+stones+' LT và '+mats+' Cường Hóa Thạch.');
   debit(c,stones,{mat01:mats});
   st.level++;
   st.bond=Math.min(100,st.bond+3);
   const msg='Ôn dưỡng '+NATAL_ARTIFACTS[id].name+' lên Tầng '+st.level+'.';
   log(c,'enhance',msg,now);
   return msg;
  }
  case 'artAwaken':{
   const st=comp.artifacts[id];if(!st)throw Error('Chưa sở hữu pháp bảo.');
   if(st.awaken>=5)throw Error('Đã thức tỉnh Khí Linh Tối Thượng (Bậc 5).');
   const stones=artifactAwakenCost(c,id),ess=st.awaken;
   if(BigInt(c.stones)<BigInt(stones)||(c.inventory.essence||0)<ess)throw Error('Cần '+stones+' LT và '+ess+' Tụ Khí Đan.');
   debit(c,stones,{essence:ess});
   st.awaken++;
   st.bond=Math.min(100,st.bond+10);
   const msg='Thức tỉnh Khí Linh '+NATAL_ARTIFACTS[id].name+' Bậc '+st.awaken+'!';
   log(c,'breakthrough',msg,now);
   return msg;
  }
  default:throw Error('Thao tác đồng hành không hợp lệ.');
 }
}

export function performCompanion(c,op,arg='',now=Date.now()){
 const id=String(arg).split(':')[0],kind=String(op).startsWith('pet')?'pet':String(op).startsWith('puppet')?'puppet':String(op).startsWith('art')?'artifact':null;
 const deployment=own(deploymentFields,op)?deploymentFields[op]:null;
 if(deployment&&expandedStorage()&&hasLiveBattle(c)&&c.battle.receipt){
  const [owned,active]=deployment;
  if(!own(c.companions[owned],id))throw Error('Chưa sở hữu đồng hành này.');
  if(op==='petDeploy'&&c.optimization?.companionExpedition?.id===id)throw Error('Linh thú đang thám hiểm; hãy nhận kết quả trước khi xuất chiến.');
  const b=c.battle;
  if(b.pendingCompanion){
   const prior=b.pendingCompanion;
   b.pendingCompanions={[prior.op]:prior.id};
   delete b.pendingCompanion;
  }
  if(canQueueBattleCompanion(c,kind,id)){
   if(b.companionAfterBattle){
    delete b.companionAfterBattle[op];
    if(!Object.keys(b.companionAfterBattle).length)delete b.companionAfterBattle;
   }
   (b.pendingCompanions??={})[op]=id;
   return 'Đồng hành đổi ở mốc xử lý trận kế tiếp.';
  }
  if(b.pendingCompanions){
   delete b.pendingCompanions[op];
   if(!Object.keys(b.pendingCompanions).length)delete b.pendingCompanions;
  }
  const selections=b.companionAfterBattle??={};
  const current=c.companions[active];
  const cancels=selections[op]===id||selections[op]===null&&current===id;
  const next=cancels?current:current===id?null:id;
  if(next===current)delete selections[op];
  else selections[op]=next;
  if(!Object.keys(selections).length)delete b.companionAfterBattle;
  return next===current?'Đã hủy đổi đồng hành sau trận.':'Đội hình đã lưu và sẽ đổi sau khi trận kết thúc.';
 }
 const before=companionLedger(c)&&kind?{stones:c.stones,inventory:{...c.inventory},energy:c.companions?.puppets?.[id]?.energy}:null;
 const livePet=hasLiveBattle(c)&&id===c.battle.pet?.id&&id===c.companions?.activePet&&
  ['petTrain','petBreak','petRarity','petSkill','petGear'].includes(op);
 const prior=livePet?petStats(c,id):null;
 const result=performCompanionRaw(c,op,arg,now);
 if(before)observeCompanionInvestment(c,kind,id,before,now);
 if(livePet){
  const next=petStats(c,id),pet=c.battle.pet;
  pet.atk=Math.round(pet.atk*next.atk/prior.atk);
  pet.def=Math.round(pet.def*next.def/prior.def);
  pet.maxHp=next.hp;
  pet.hp=Math.min(pet.hp,pet.maxHp);
  pet.skillLvs=[...c.companions.pets[id].skills];
  const owner=c.battle.masterRuntime?.owners?.pet;
  if(owner?.id===id){
   owner.actor.s={...owner.actor.s,...next};
   owner.actor.hp=Math.min(owner.actor.hp,next.hp);
  }
  refreshBattlePlayer(c,now);
 }
 return result;
}

const companionFields={pet:'pets',puppet:'puppets'};
const deploymentFields={
 petDeploy:['pets','activePet'],puppetDeploy:['puppets','activePuppet'],
 formDeploy:['formations','activeFormation'],artDeploy:['artifacts','activeArtifact']
};
function canQueueBattleCompanion(c,kind,id){
 if(kind!=='pet'&&kind!=='puppet')return false;
 const b=c.battle,field=companionFields[kind],owned=c.companions?.[field]?.[id],owner=kind+'/'+id;
 return expandedStorage()&&hasLiveBattle(c)&&!!b.receipt&&!!owned&&!b.companionRuntime&&!b.progressEvidence&&
  !b.masterRuntime?.owners?.[kind]&&!c.dao?.masterSkills?.owners?.[owner]&&!c.ownerEquipment?.loadouts?.[owner]&&
  !c.companions?.master?.[field]?.[id]&&(kind!=='pet'||c.optimization?.companionExpedition?.id!==id);
}

export function battleCompanion(c,kind,synergy=synergyBonuses(c)){
 const comp=c.companions,pet=kind==='pet',id=comp?.[pet?'activePet':'activePuppet'];
 const spec=(pet?BEAST_SPECIES:PUPPET_SPECIES)[id],owned=comp?.[companionFields[kind]]?.[id];
 if(!spec||!owned)return null;
 const values=(pet?petStats:puppetStats)(c,id);
 const boost=pet&&synergy.combatSkills.some(x=>x.id==='syn_pet_form')?1.25:1;
 const hp=Math.round(values.hp*boost);
 return {id,name:spec.name,element:spec.element,hp,maxHp:hp,atk:Math.round(values.atk*boost),
  def:Math.round(values.def*boost),skills:spec.skills,skillLvs:owned.skills};
}

export function applyBattleCompanion(c,now){
 const b=c.battle,legacy=b.pendingCompanion;
 const queued=b.pendingCompanions??(legacy?{[legacy.op]:legacy.id}:null);
 if(!queued)return;
 delete b.pendingCompanion;
 delete b.pendingCompanions;
 const changed=[];
 for(const [op,kind] of [['petDeploy','pet'],['puppetDeploy','puppet']]){
  const id=queued[op];
  if(!id||!canQueueBattleCompanion(c,kind,id))continue;
  const old=b[kind];
  if(old)(b.withdrawnCompanions??={})[kind+'/'+old.id]=old.hp;
  performCompanionRaw(c,op,id,now,true);
  changed.push(kind);
 }
 if(!changed.length)return;
 const synergy=synergyBonuses(c);
 for(const kind of changed){
  const next=battleCompanion(c,kind,synergy);
  if(next){next.hp=Math.min(next.hp,b.withdrawnCompanions?.[kind+'/'+next.id]??next.hp);b[kind]=next;}
  else delete b[kind];
 }
 if(synergy.combatSkills.length)b.synergySkills=synergy.combatSkills;
 else delete b.synergySkills;
 refreshBattlePlayer(c,now);
}

export function settleCompanionSelection(c,b,now){
 if(!b.companionAfterBattle)return;
 for(const [op,id] of Object.entries(b.companionAfterBattle)){
  const [,active]=deploymentFields[op];
  const current=c.companions[active];
  if(id===current||op==='petDeploy'&&c.optimization?.companionExpedition?.id===(id??current))continue;
  performCompanionRaw(c,op,id??current,now,true);
 }
}

export function validBattleCompanionSwitch(b,c){
 const queued=b.pendingCompanion,pending=b.pendingCompanions,retained=b.withdrawnCompanions;
 if(b.companionAfterBattle!==undefined){
  if(!expandedStorage()||b.model!==2||b.simulation||!b.receipt||!obj(b.companionAfterBattle))return false;
  if(!Object.entries(b.companionAfterBattle).every(([op,id])=>{
   if(!own(deploymentFields,op))return false;
   const [owned]=deploymentFields[op];
   return id===null||own(c.companions?.[owned]??{},id);
  }))return false;
 }
 const keys={pet:BEAST_SPECIES,puppet:PUPPET_SPECIES};
 if(queued===undefined&&pending===undefined&&retained===undefined)return true;
 if(!expandedStorage()||!b.receipt||b.companionRuntime||b.progressEvidence)return false;
 if(queued!==undefined&&(!obj(queued)||
  !own(queued.op==='petDeploy'?BEAST_SPECIES:queued.op==='puppetDeploy'?PUPPET_SPECIES:{},queued.id)))return false;
 if(pending!==undefined&&(queued!==undefined||!obj(pending)||!Object.entries(pending).every(([op,id])=>
  op==='petDeploy'&&own(c.companions?.pets??{},id)||op==='puppetDeploy'&&own(c.companions?.puppets??{},id))))return false;
 return retained===undefined||obj(retained)&&Object.keys(retained).length<=Object.keys(BEAST_SPECIES).length+Object.keys(PUPPET_SPECIES).length&&
  Object.entries(retained).every(([key,hp])=>{
   const [kind,id]=key.split('/');
   return key===kind+'/'+id&&own(keys[kind]??{},id)&&int(hp,0,100000000);
  });
}

export function validCompanions(comp){
 if(!obj(comp))return false;
 if(comp.activePet!==null&&(!own(BEAST_SPECIES,comp.activePet)||!obj(comp.pets?.[comp.activePet])))return false;
 if(comp.activePuppet!==null&&(!own(PUPPET_SPECIES,comp.activePuppet)||!obj(comp.puppets?.[comp.activePuppet])))return false;
 if(comp.activeFormation!==null&&(!own(BATTLE_FORMATIONS,comp.activeFormation)||!int(comp.formations?.[comp.activeFormation],1,10)))return false;
 if(comp.activeArtifact!==null&&(!own(NATAL_ARTIFACTS,comp.activeArtifact)||!obj(comp.artifacts?.[comp.activeArtifact])))return false;
 if(!obj(comp.pets)||!obj(comp.puppets)||!obj(comp.formations)||!obj(comp.artifacts))return false;
 for(const [id,p] of Object.entries(comp.pets)){
  if(!own(BEAST_SPECIES,id)||!obj(p)||p.id!==id||!int(p.rarity,0,9)||!int(p.realm,0,10)||!int(p.level,1,60)||!int(p.qi,0,999999999))return false;
  if(!Array.isArray(p.skills)||p.skills.length!==3||!p.skills.every(v=>int(v,1,10)))return false;
  if(p.qiCarry!==undefined&&!int(p.qiCarry,0,999999))return false;
  if(!obj(p.gear)||!Object.keys(PET_SLOTS).every(k=>['crest','hoof'].includes(k)&&p.gear[k]===undefined||obj(p.gear[k])&&int(p.gear[k].lv,0,50)&&int(p.gear[k].r,0,9)))return false;
 }
 for(const [id,pp] of Object.entries(comp.puppets)){
  if(!own(PUPPET_SPECIES,id)||!obj(pp)||pp.id!==id||!int(pp.rarity,0,9)||!int(pp.tier,0,10)||!int(pp.level,1,60)||!int(pp.energy,0,comp.master?10000000:1000))return false;
  if(pp.energyCarry!==undefined&&!int(pp.energyCarry,0,999999))return false;
  if(!Array.isArray(pp.skills)||pp.skills.length!==3||!pp.skills.every(v=>int(v,1,10)))return false;
  if(!obj(pp.parts)||!Object.keys(PUPPET_SLOTS).every(k=>['servo','battery'].includes(k)&&pp.parts[k]===undefined||obj(pp.parts[k])&&int(pp.parts[k].lv,0,50)&&int(pp.parts[k].r,0,9)))return false;
 }
 for(const [id,lv] of Object.entries(comp.formations))if(!own(BATTLE_FORMATIONS,id)||!int(lv,1,10))return false;
 for(const [id,st] of Object.entries(comp.artifacts))if(!own(NATAL_ARTIFACTS,id)||!obj(st)||!int(st.level,1,30)||!int(st.awaken,1,5)||!int(st.bond,0,100))return false;
 return validCompanionDevelopment(comp);
}
