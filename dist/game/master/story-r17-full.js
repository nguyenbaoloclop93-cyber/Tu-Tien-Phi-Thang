// R17 batches 04-06. Narrative seeds are authored per region; the registry
// compiler only assigns stable IDs, prerequisites and the shared action contract.
// No import from world/items: avoid the world -> encounters -> story cycle.
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const pad=n=>String(n).padStart(2,'0');
const mainId=(r,n)=>'v31.quest.'+pad(r)+'.'+pad(n);
const sideId=(r,n)=>'v32.side.'+pad(r)+'.'+n;
const npcId=(r,n)=>'v32.npc.'+pad(r)+'.'+pad(n);

// [area, chapter, minimum stage, locally reachable normal enemies, regional
// guardian, guardian offset, local material, region name, four story anchors,
// conclusion, next destination].
const REGIONS=freeze([
 ['village','Tiên Duyên Khởi Nguyên',0,['wolf','fieldrat'],'rootboar',0,'mat01','Thanh Vân Thôn',['mương ruộng thuốc','kho hạt giống','miếu cổ','lũy trúc'],'Mạch thuốc tiếp tục nuôi dân thôn','Hắc Phong Lâm'],
 ['forest','Phàm Thể Thoát Thai',1,['barklynx','thornspider'],'blackwolfking',1,'mat03','Hắc Phong Lâm',['trạm gió đen','cầu rễ tùng','vườn thuốc bị độc','hốc đá ghi phù văn'],'Gió đen hóa ra là dấu báo địa mạch lệch, không phải lời nguyền','Thanh Vân Sơn'],
 ['mountain','Thanh Vân Nhập Đạo',5,['cloudcrane','pineape'],'woodking',1,'mat05','Thanh Vân Sơn',['thư các ướt sương','đường vận kinh thư','giếng linh căn','đàn truyền thừa'],'Các trang kinh chỉ ra phương thức điều hòa linh mạch thay vì tranh đoạt','Vạn Thú Cốc'],
 ['valley','Thái Cổ Bí Cảnh',9,['mossadder','talonboar'],'hydra',1,'mat07','Vạn Thú Cốc',['đầm thú non','bến thuốc giải độc','bãi vỏ trứng','thạch bàn ngự thú'],'Giao kèo bảo vệ thú non hé lộ nguồn nhiệt làm đầm biến dị','Xích Viêm Sơn Mạch'],
 ['ember','Vạn Yêu Tranh Phong',13,['cinderskink','basaltguard'],'firedragon',1,'mat09','Xích Viêm Sơn Mạch',['lò giữ nhiệt','mương nham phụ','kho búa rèn','trụ điều hỏa'],'Phân tán nhiệt khỏi hỏa tâm để cứu cả lò lẫn linh thú','Huyền Băng Cốc'],
 ['glacier','Thần Hồn Cổ Chiến',17,['snowstoat','iceshell'],'frostwyrm',1,'mat11','Huyền Băng Cốc',['trạm trú tuyết','hồ kính băng','bia tên chiến hữu','đài hồn ấn'],'Ký ức phục hồi cho thấy người giữ ấn từng thất bại vì bỏ quên dân cư','U Minh Cấm Địa'],
 ['shadow','Thiên Cơ Di Tích',21,['ghostbat','tombwight'],'wraithking',1,'mat13','U Minh Cấm Địa',['ngõ đèn tắt','bia mộ không tên','kho bản vẽ mục','cơ quan phong thiên'],'Tên người mất được trả lại, bản vẽ dẫn đến trận nhãn dưới biển','Vô Tận Hải'],
 ['sea','Hư Không Liệt Biến',25,['reefshark','coppercrab'],'deepwhale',1,'mat15','Vô Tận Hải',['bến thuyền dược','rặng đá ngầm','đài đo thủy áp','trận nhãn san hô'],'Trận nhãn sửa xong làm lộ dấu hiệu liên minh cổ từng bảo vệ bờ biển','Thượng Cổ Chiến Trường'],
 ['battlefield','Vạn Tông Hợp Đạo',29,['rustlancer','carrionmare'],'ancientmarshal',1,'mat17','Thượng Cổ Chiến Trường',['trại thương binh','đường cờ gãy','hố lưu danh','đài lập ước'],'Lời thề mới thống nhất việc giữ địa mạch, không ép các tông nhận cùng một đạo','Thiên Uyên'],
 ['abyss','Phàm Giới Đại Kiếp',33,['riftmarten','inkeel'],'abysslord',1,'mat19','Thiên Uyên',['bến đảo đá','dây neo qua vực','kho ấn dự phòng','trận đồ ngũ khí'],'Địa mạch được neo lại; người tu hành mang theo lời chứng của người phàm','Phi Thăng Đài'],
 ['altar','Thiên Môn Tái Khải',37,['cloudwarden','dawnfalcon'],'ascensionkeeper',1,'mat20','Phi Thăng Đài',['thềm ngọc ngoài','đường dẫn linh khí','bia công đức','tâm trận Thiên Môn'],'Thiên Môn được tái lập; Phàm Giới vẫn còn nguyên mạch sống','Phàm Giới']
]);

// Each side arc has a named witness, trade/role, a concrete place and a distinct
// request. Alternating combat and material hand-ins uses only existing IDs.
// The first quest is a witnessed conversation, not an automatic reward.
const ARC_TEXT=freeze([
`Đường Tiểu Mãn|Người giữ hạt giống|kho lúa|Chuột kho làm vỡ chum giống, cần giữ phần hạt dành cho mùa sau
Lý Mạch|Thợ xây bờ mương|cống tre|Bờ cống sụt sau trận mưa, thiếu đá chèn chân
Trần Tố|Người gánh thuốc|đường bờ suối|Sói chặn lối về khiến thuốc cứu người bị bỏ lại
Lương Tâm|Thợ đục bia|bậc miếu|Bia ghi tên người dựng miếu lung lay, cần vật liệu cố định
Hà Mộc|Người chăn dê|lũy trúc|Đàn thú tràn vào bãi cỏ non
Phan Nhu|Người vá cầu|cầu gỗ|Chốt cầu bật ra, trẻ nhỏ không thể sang bờ bên kia
Đào Bình|Người coi kho|sân phơi|Điền Thử cắn thủng bao thóc đang phơi
Từ Vân|Thợ ươm cây|vườn dược|Cần đá kê khay ươm khỏi vùng nước ngập
Ngô Lâm|Người đưa thư|ngõ đông|Đường thư bị thú rình, tin tìm người chưa đến được
Bùi Sương|Thợ gốm|lò đất|Bệ lò rạn, phải sửa trước khi nung bình thuốc
Vũ Thạch|Người gác đêm|bến nước|Đàn sói kéo đến khi dân thôn lấy nước
Mai Lý|Người dệt vải|nhà kho|Thiếu đá ép vải cho băng bó người bị thương
Tạ Hòa|Người trồng trúc|vườn trúc|Chuột cắn đứt rễ trúc giữ bờ đất
Cố Diệp|Người trông miếu|sân hương|Chân giá hương mất cân bằng, cần chèn lại`,
`Lục Phong|Người đốt than|bãi than|Miêu rừng quấy người đốt than trên đường trở về
Vệ Lâm|Thợ sửa cầu|cầu tùng|Mộng gỗ của cầu rễ tùng bị gió đen giật lỏng
Bạch Miên|Người hái nấm|hốc rễ|Lưới nhện phủ kín hốc nấm dùng làm thuốc
Nghiêm Trúc|Người đẽo gậy|trạm tùng|Thiếu mộc tâm làm gậy dò vực
Kỷ Lan|Người tìm trẻ lạc|đường dấu chân|Thú rừng cản người tìm dấu chân trẻ lạc
Hứa Trọng|Thợ làm mái|lều gió|Gió cuốn giàn chống mái của trạm trú
Sầm Yến|Người gom nhựa|dốc nhựa|Nhện chắn con dốc dẫn đến cây nhựa quý
Đinh Mộc|Người vẽ bản đồ|gốc tùng lớn|Cần chốt gỗ để dựng lại cọc dấu đường
Ôn Dạ|Người tuần rừng|bìa rừng|Miêu rừng lảng vảng gần đoàn tuần mới
Tống Nguyên|Người giữ giếng|giếng rừng|Giàn kéo nước bị gãy, cần mộc tâm thay chốt
Tề Nguyệt|Người dò gió|hẻm đá|Lưới độc che mất vách đá khắc hướng gió
Lâm Du|Người buộc dây|dốc trơn|Cần gỗ chắc thay tay cầm dây an toàn
Khâu Bình|Người thu lá|bụi thuốc|Miêu rừng đuổi dân hái lá ra khỏi đường
Mạnh Chi|Người giữ trạm|cửa rừng|Cần gia cố cọc dẫn đường cuối rừng`,
`Tôn Vũ|Đệ tử ngoại môn|bậc đá|Vân Hạc lao vào đoàn đệ tử vừa nhập môn
Hàn Mộc|Thợ kê kệ|thư các|Kệ kinh nghiêng vì sương thấm chân đá
Dư Nghi|Người coi vườn|rừng tùng|Tùng Viên ném quả xuống lối chuyển thuốc
Lưu Chương|Người mài nghiên|phòng chép kinh|Bàn nghiên cần linh khoáng để cân bằng
Chúc Vân|Người chuyển thư|dốc mây|Hạc chắn đường chuyển danh sách đệ tử
Hạ Khê|Thợ khắc thềm|bậc nghỉ|Cần vật liệu lấp mép bậc đá vỡ
Giang Tiểu|Người luyện kiếm|sân ngoại môn|Linh viên đuổi người tập khỏi sân
Đổng Linh|Người trông giếng|giếng mạch|Cần linh khoáng cố định vòng đo mạch
Ngụy An|Người đưa lương|khe núi|Đàn hạc tranh thức ăn với đoàn chuyển lương
Thôi Ngọc|Thợ giữ chuông|đài chuông|Chân chuông rung lệch khi gọi đệ tử
Khang Chi|Người chăm tùng|vườn cổ|Tùng Viên bẻ chồi non trên cây giống
Lữ Quang|Người sửa đèn|hành lang kinh|Thiếu linh khoáng kê ổ đèn đọc sách
Triệu Vân|Người gác cửa|cửa thềm|Vân Hạc rình nhóm hành hương
Phí Nhã|Người lưu bút|tàng bản|Cần đá ép các trang kinh đã hong khô`,
`Mã Tầm|Người tìm thú non|bãi sậy|Xà Rêu Lục chắn đường đến ổ thú non
Dịch Thảo|Người dựng chuồng|bờ cốc|Cần vật liệu làm chân rào giữ thú bị thương
Quách Dư|Người cứu thú|lối đầm|Trư Răng Móc xô đổ lồng cứu hộ
Yến Lan|Người pha thuốc|bến giải độc|Cần chén khoáng cố định bình thuốc
Tần Nhi|Người giữ trứng|bãi trứng|Rắn lục rình ổ trứng mới nở
La Kha|Thợ bện lưới|bãi lau|Cần vật liệu đè mép lưới cứu thú
Đoàn Thủy|Người dẫn sáo|lối bùn|Lợn rừng chặn lối dẫn thú ra khỏi đầm
Lý Từ|Người trông bến|bến đá|Bệ thuyền thuốc bị lún, cần đá kê
Viên Mẫn|Người gom cỏ|đồi cỏ|Xà độc chiếm bãi cỏ cứu thú
Khúc Sinh|Người giữ máng|máng nước|Cần khoáng chèn máng nước sạch
Tưởng Thạch|Người tháo bẫy|bãi cũ|Trư Răng Móc lẩn quanh những bẫy chưa tháo
Thạch Nhu|Người ghi thú phổ|lều thú phổ|Cần đá giữ bản vẽ trong gió đầm
Chung Dã|Người dẫn đàn|đường ra cốc|Xà lục khiến đàn non không dám qua
Âu Dược|Người giữ dược thất|nhà thuốc|Cần vật liệu gia cố kệ bình thuốc giải`,
`Tào Hỏa|Người gạn tro|bờ lò|Thằn lằn kéo tàn lửa vào nơi nghỉ
Lương Nham|Thợ chèn lò|lò phụ|Vách chịu nhiệt có khe rạn cần vá
Hình Liệt|Người dọn xỉ|kho xỉ|Khôi lỗi nham chắn lối chuyển xỉ
Mạc Viêm|Người giữ ống|ống dẫn nhiệt|Thiếu khoáng chịu nhiệt làm vòng đỡ
Cát Nhu|Người cứu thợ|đường hầm|Thằn lằn giữ lối ra của nhóm thợ
Hồ Thiết|Thợ rèn nhỏ|bàn rèn|Cần khoáng kê đe khỏi nền nóng
Địch Sơn|Người tuần lò|cửa lò|Khôi lỗi không nhận tín hiệu nghỉ
Bàng Kha|Thợ đúc khuôn|sân khuôn|Khuôn thử nứt sau khi nguội
Cao Ninh|Người gánh nước|bến làm nguội|Thằn lằn rình đường vận nước
Tiêu Tùng|Người dựng rào|mương nham|Cần đá khoáng dựng mốc tránh nham
Tô Dương|Người đo nhiệt|trạm đo|Khôi lỗi làm đổ dụng cụ đo
Lỗ Vân|Thợ giữ búa|kho búa|Cần khoáng gia cố cán giữ búa lớn
Cung Đan|Người trông đan thất|sườn lò|Thằn lằn rải than ở cửa dược thất
Bành Tĩnh|Người đóng lò|trụ điều hỏa|Cần chốt khoáng để cố định cửa thông nhiệt`,
`Tuyết Mẫn|Người gom củi|trạm tuyết|Chồn tuyết phá kho củi dự trữ
Linh Băng|Người sửa bếp|lều ấm|Cần khoáng cách lạnh kê bếp
Ninh Tuyết|Người đo băng|mép hồ|Băng Giáp Quy làm rạn vạch đo
Thẩm Tố|Người giữ khăn|kho áo|Cần đá ép khung phơi áo
Mộ Hàn|Người dò lối|hẻm tuyết|Chồn tuyết chắn đoạn đường đánh dấu
Từ Tĩnh|Người lưu danh|bia chiến hữu|Cần vật liệu giữ những mảnh bia gãy
Diệp Sương|Người chuyển thuốc|trạm giữa|Rùa băng chắn đường khiêng thuốc
Phó Lam|Người sửa gương|đài kính|Chân kính băng lỏng, cần khoáng đỡ
Lạc Tuyết|Người coi thú|hang trú|Chồn tuyết giành chỗ trú của thú non
Vạn Bạch|Người giữ ấm|lò sưởi|Cần khoáng giữ bệ dẫn nhiệt
Hàn Tinh|Người trông hồ|bờ băng|Rùa băng chèn mất lối rút
Trình Miên|Người khắc ấn|bia hồn|Cần vật liệu chèn phiến ấn
Bạch Kỳ|Người dẫn đường|đường về cốc|Chồn tuyết lao vào nhóm khách lạc
Tống Hàn|Người sửa trạm|cửa cốc|Cần khoáng cố định cột dấu đường`,
`Hạ Chiêu|Người giữ đèn|ngõ mộ|Dơi âm phá lửa của đèn dẫn hồn
Phùng Minh|Thợ chèn bia|bia vô danh|Cần khoáng kê lại bia bị nghiêng
Lục Hồn|Người tìm tên|đường mộ đá|Thi nô chặn lối tới bia ghi tên
Tạ Dạ|Người sao bản|kho giấy|Cần khoáng giữ bản vẽ khi gió âm thổi
Cố Đăng|Người đưa khách|bến đèn|Dơi âm đuổi người khỏi hàng đèn
Bùi Minh|Người giữ chuông|tháp chuông|Cần đá cố định chân chuông dẫn lối
Cảnh Vô|Người ghi dấu|mộ thứ hai|Thi nô che mất dấu người thợ cổ
Tô Linh|Người sửa cửa|cơ quan ngoài|Cần khoáng chèn cửa đá đang sụt
Kiều Âm|Người nghe tiếng|hành lang|Dơi âm lấn át tiếng gọi của đoàn lạc
Liễu Đình|Người giữ phù|bàn phù|Cần khoáng đỡ bàn đặt phù văn
Lý Huyền|Người thu bia|sân mộ|Thi nô án ngữ nơi đặt bia
Bạch Vô|Người giữ đuốc|lều trú|Cần đá kê đèn chống gió âm
Hà Khôi|Người đưa bản vẽ|lối cơ quan|Dơi âm chặn người chuyển bản đồ
Vương Tâm|Người mở cửa|cửa cấm địa|Cần khoáng giữ chốt mở đường về`,
`Hải Tiểu|Người chèo thuyền|bến dược|Sa Ngư rình thuyền chở thuốc
Mạc Hải|Thợ vá ván|xưởng thuyền|Cần khoáng làm đệm neo ván nứt
Trầm Ngư|Người gỡ lưới|rạn san hô|Cua đồng giữ lưới ở đá ngầm
Từ Triều|Người đo nước|đài triều|Cần khoáng chèn chân cọc đo
Ngô Hải|Người dẫn luồng|cửa biển|Sa Ngư chặn lối nước nông
Vệ Châu|Người giữ hải đăng|trụ đèn|Cần khoáng cố định chân đèn
Lan Dư|Người nhặt vỏ|bãi cạn|Cua đồng đuổi người nhặt dược liệu
Ninh Hà|Người buộc neo|vũng neo|Cần khoáng nặng giữ dây neo
Trình Vũ|Người chuyển thư|bến đảo|Sa Ngư làm thuyền thư phải quay lại
Yến Hải|Người sửa cọc|rặng đá|Cần khoáng dựng cọc báo đá ngầm
Tống Bối|Người trông kho|kho lương|Cua đồng tràn vào thềm kho
Đỗ Triều|Người lưu hải đồ|lều bản đồ|Cần vật liệu ép hải đồ khỏi gió
Thạch Hương|Người đưa thuyền|lối san hô|Sa Ngư cản đoàn thuyền nhỏ
Lăng Thủy|Người giữ trận nhãn|bờ trận|Cần khoáng gia cố khung trận nhãn`,
`Tần Vũ|Người coi cáng|trại thương|Mâu Binh chặn đoàn đưa thương binh
Hạ Giáp|Thợ vá giáp|xưởng giáp|Cần khoáng kê đe để vá giáp gãy
Lý Kỳ|Người giữ cờ|đường cờ|Chiến mã đuổi người thu chiến kỳ
Đinh Thệ|Người chép ước|đài thề|Cần đá giữ bản ước khỏi gió cát
Vũ Tân|Người giữ lương|kho chiến tuyến|Mâu Binh làm đoàn vận lương mắc kẹt
Chu Ấn|Thợ giữ bia|hố lưu danh|Cần khoáng gia cố bia lưu danh
Khương Sơn|Người gọi quân|bãi trống|Chiến mã cản nhóm thu binh khí
Trịnh Dư|Người sửa xe|xe lương|Cần khoáng chèn bánh xe lún
Từ Vệ|Người đưa sứ|trạm sứ|Mâu Binh án ngữ đường sang trại
Hàn Kỳ|Người may cờ|lều vải|Cần khoáng đè khung may cờ
Bùi Hùng|Người thu tro|bãi hỏa|Chiến mã làm bật các bình tro
Lữ Tín|Người giữ thư|trạm thư|Cần khoáng cố định hòm thư liên minh
Lương Phù|Người dọn đường|lối lập ước|Mâu Binh ngăn đoàn chứng kiến
Tạ Thế|Người dựng đài|đài hội|Cần khoáng đặt lại chân đài lập ước`,
`Lạc Nham|Người giữ neo|bến đảo|Liệt Không Điêu cản nhóm buộc dây
Cố Huyền|Thợ đóng mốc|mốc đá|Cần khoáng giữ cọc neo mới
Trần Vực|Người dò mây|đường mây|Mặc Vân Man che khuất dấu đường
Vệ Nham|Người sửa dây|bến chuyển|Cần khoáng bọc đầu neo dây
Tôn Uyên|Người đưa thuốc|lối đảo|Liệt Không Điêu làm nhóm chuyển thuốc mắc kẹt
Mai Huyền|Người giữ ấn|kho ấn|Cần khoáng đỡ hộp ấn bị nghiêng
Đổng Vực|Người đo vực|mép vực|Mặc Vân Man phá mốc đo
Hạ Châu|Người dựng trụ|trụ phụ|Cần khoáng chèn chân trụ dẫn khí
Lý Nhiên|Người tìm tu sĩ|đường neo|Liệt Không Điêu khiến người lạc không thể quay về
Tạ Huyền|Người giữ đèn|trạm mây|Cần khoáng giữ chân đèn chỉ đường
Lăng Vực|Người coi trận|trận đồ ngoài|Mặc Vân Man làm tối dấu trận
Sở Nham|Người sửa đài|đảo giữa|Cần khoáng gia cố bàn đo địa mạch
Bạch Uyên|Người đưa tin|bến cuối|Liệt Không Điêu chặn sứ giả
Chu Châu|Người trông mốc|lối ra vực|Cần khoáng cố định mốc thoát hiểm`,
`Vân Tiểu|Người coi thềm|thềm ngoài|Vệ Binh cản đoàn đưa di vật
Tần Thiên|Thợ giữ trụ|trụ ngọc|Cần khoáng kê chân trụ trời
Hứa Dương|Người chuyển thư|đường mây|Nhật Dực Chuẩn rình đoàn đưa lời chứng
Đường Ấn|Người giữ hộp|kho ấn|Cần khoáng gia cố bệ đặt ấn
Lý Vân|Người coi lối|bậc giữa|Vệ Binh chắn đường khách hành hương
Trần Ngọc|Người khắc bia|bia công đức|Cần khoáng cố định mảnh bia
Lạc Dương|Người đo sáng|đài bình minh|Nhật Dực Chuẩn che luồng sáng đo trận
Tiêu Thiên|Người sửa phù|bàn phù|Cần khoáng kê bàn phù nghiêng
Cao Vân|Người đưa thuốc|trạm nghỉ|Vệ Binh làm đoàn dược phải dừng
Đỗ Thiên|Người giữ chuông|đài báo kiếp|Cần khoáng ổn định chân chuông
Từ Dương|Người giữ chứng|bậc cao|Nhật Dực Chuẩn ngăn người chuyển sổ công đức
Bạch Ngọc|Người sửa bệ|cửa trận|Cần khoáng đặt lại bệ tâm trận
Hàn Vân|Người dẫn đoàn|đường cuối|Vệ Binh chắn lối tới người giữ đài
Tống Thiên|Người coi sổ|cổng cổ|Cần khoáng giữ sổ ghi lời hứa với Phàm Giới`
]);

// Three chapter specialists plus four in the first two regions. They have
// individual roles, lore and quest dialogue. Existing .01 NPCs are untouched.
const SPECIALISTS=freeze([
 ['Nguyễn Mạch|Thợ dẫn nước','Đào Thư|Người giữ gia phả','Tôn Cốc|Người chia hạt giống','Liên Nhu|Người chăm thương'],
 ['Khương Mộc|Người đo hướng gió','Bùi Tùng|Thợ giữ cầu rừng','Đường Lan|Dược sư rừng','Hà Phong|Người lưu dấu đường'],
 ['Lục Kinh|Người chép truyền thừa','Bạch Thềm|Thợ giữ bậc đá','Ôn Linh|Người đo linh căn'],
 ['Tô Thú|Người chữa thú','Dư Trạch|Người tháo bẫy','Thẩm Đan|Người đo độc khí'],
 ['Cao Luyện|Người giữ lò nhiệt','Lâm Nham|Người dẫn dòng nham','Đinh Viêm|Người đo hỏa tâm'],
 ['Tạ Băng|Người đọc kính băng','Lục Tuyết|Người dựng trạm trú','Hàn Hồn|Người lưu ký ức'],
 ['Mạc Chiêu|Người phục hồi bia','Từ Minh|Người giữ bản vẽ','Vệ Âm|Người mở cơ quan'],
 ['Giang Triều|Người đo luồng biển','Lưu Hải|Người sửa thuyền','Ninh Trận|Người giữ trận nhãn'],
 ['Trịnh Kỳ|Người lưu chiến kỳ','Tạ Ước|Sứ giả liên minh','Phùng Chiến|Người giữ tên lính'],
 ['Khâu Vực|Người neo đảo đá','Sở Huyền|Người giữ dây','Lạc Trận|Người đo địa mạch'],
 ['Cung Thiên|Người giữ thềm','Vân Chứng|Người chép lời chứng','Chu Môn|Người kiểm tâm trận']
]);

const gates=[1,2,3,4,5,6,7,8,9,10,12,14,16,18];
const mains=[],sides=[],npcs=[];
for(const [r,region] of REGIONS.entries()){
 const [areaId,chapter,legacyMinStage,enemies,boss,bossOffset,material,area,anchors,conclusion,next]=region;
 const common={realm:r,areaId,chapter,legacyMinStage};
 const arcs=ARC_TEXT[r].split('\n').map(line=>line.split('|'));
 if(arcs.length!==14||arcs.some(a=>a.length!==4||a.some(x=>!x)))throw Error('Incomplete R17 side seeds '+r);
 const specialists=SPECIALISTS[r].map((line,i)=>{
  const [name,role]=line.split('|'),id=npcId(r,16+i),site=anchors[i%4];
  return {...common,id,name,role,description:role+' ở '+area+', phụ trách '+site+'.',dialogue:[
   'Ta giữ '+site+'; những người qua đây cần biết việc gì còn chưa ổn.',
   'Đừng lấy tài nguyên khỏi dân cư để đổi lấy một bước tiến tu vi.'
  ],questDialogue:{}};
 });
 const addNpcDialogue=(npc,id,lines)=>{npc.questDialogue[id]=lines;};
 for(const [i,[name,role,site,request]] of arcs.entries()){
  const id=npcId(r,i+2),first=sideId(r,3+2*i),second=sideId(r,4+2*i);
  const witness=i<specialists.length?specialists[i]:null, speaker=witness?.id||id, combat=i%2===0;
  const dialogue=['Ta là '+name+', '+role+'. '+request+'.','Hãy giúp việc ở '+site+' trước khi người ở đây tiếp tục công việc.'];
  const npc={...common,id,name,role,description:role+' tại '+site+' của '+area+'. '+request+'.',dialogue,questDialogue:{[first]:dialogue}};
  if(witness)addNpcDialogue(witness,first,['Hãy nghe chuyện của '+name+' tại '+site+'.',request+'. Người ấy đang chờ một người có thể giúp.']);
  npcs.push(npc);
  const prereq=mainId(r,gates[i]);
  sides.push({...common,id:first,kind:'side',prerequisite:prereq,event:'npcTalked',targetId:speaker,npcId:speaker,goal:1,
   objective:'Nghe chuyện '+name+' — '+site,description:'Gặp '+(witness?.name||name)+' để xác nhận lời nhờ: '+request+'.',rewardStones:0});
  // All even arc enemies have stage offset 0 in the original regional roster.
  // Regional resource is a real drop from every normal enemy in that region.
  sides.push({...common,id:second,kind:'side',prerequisite:first,event:combat?'enemyDefeated':'itemDelivered',
   targetId:combat?(r===0?([0,6,12].includes(i)?'fieldrat':'wolf'):enemies[Math.floor(i/2)%2]):material,npcId:id,goal:combat?2+(Math.floor(i/2)%2):1+(Math.floor(i/2)%2),
   objective:combat?'Dọn lối '+site+' cho '+name:'Giao vật liệu sửa '+site+' cho '+name,
   description:request+'. '+(combat?'Thắng trận mới trước đối thủ được ghi trong mục tiêu để người dân trở lại.':'Giao đủ vật liệu khu vực chưa khóa cho '+name+'; vật liệu sẽ được trừ khỏi túi.'),
   rewardStones:4+2*r});
 }
 npcs.push(...specialists);
 if(!r)continue;
 const [a,b,c,d]=anchors,[s1,s2,s3]=specialists;
 // Explicit four-part storyline: diagnose damage, protect logistics, restore
 // local records, face a new guardian battle and report the consequence.
 const steps=[
  ['npcTalked',s1.id,1,s1,'Kiểm tra '+a,'Ngọc giản phản ứng với '+a+'. '+s1.name+' sẽ giải thích dấu mạch vừa xuất hiện.',0],
  ['enemyDefeated',enemies[0],2,s1,'Bảo vệ người khảo sát '+a,'Dọn đường quanh '+a+' để những người khảo sát có thể trở về.',0],
  ['itemDelivered',material,2,s1,'Gia cố mốc tại '+a,'Giao vật liệu địa phương để giữ nguyên hiện trường, không lấy mất chứng cứ.',0],
  ['npcTalked',s2.id,1,s2,'Đối chiếu dấu vết ở '+b,'Mang kết quả khảo sát tới '+s2.name+'; người này biết tuyến vận chuyển bị gián đoạn.',0],
  ['enemyDefeated',enemies[1],3,s2,'Khai thông đường tới '+b,'Thắng các trận mới để đoàn vận chuyển đi qua '+b+' an toàn.',0],
  ['itemDelivered',material,1,s2,'Khôi phục dụng cụ tại '+b,'Giao vật liệu sửa dụng cụ mà đoàn vận chuyển cần dùng.',0],
  ['npcTalked',s3.id,1,s3,'Đọc dấu tích tại '+c,'Hỏi '+s3.name+' vì sao dấu tích tại '+c+' trùng với nét trên ngọc giản.',0],
  ['enemyDefeated',enemies[0],2,s3,'Giữ nơi đối chiếu '+c,'Đẩy lùi thú hoặc khôi lỗi quanh hiện trường để người giữ sổ hoàn thành công việc.',0],
  ['itemDelivered',material,2,s3,'Bảo toàn chứng cứ tại '+c,'Giao vật liệu chèn các dấu tích đã rời khỏi nền; giữ lại chứng cứ cho người đến sau.',0],
  ['enemyDefeated',enemies[1],3,s2,'Dọn đường đến '+d,'Mở tuyến an toàn cho đoàn mang dụng cụ và bản ghi tới '+d+'.',0],
  ['npcTalked',s1.id,1,s1,'Thống nhất cách xử lý '+d,'Nghe cách ổn định '+d+' mà không rút cạn linh khí của vùng. Chuẩn bị đối mặt hộ vệ một lần nữa.',0],
  ['bossDefeated',boss,1,s1,'Vượt lại thử thách hộ vệ '+area,'Cần một chiến thắng mới sau khi nhận mốc này; cờ thắng hộ vệ cũ không đủ.',bossOffset],
  ['itemDelivered',material,2,s2,'Sửa mốc cuối tại '+d,'Giao đủ vật liệu địa phương để cố định mốc cuối sau khi vượt thử thách.',bossOffset],
  ['npcTalked',s3.id,1,s3,'Xác nhận kết quả tại '+d,conclusion+'. Hãy nghe người chứng kiến ghi lại kết quả.',bossOffset],
  ['npcTalked',s1.id,1,s1,r===10?'Gửi lời hứa về Phàm Giới':'Nhận chỉ dẫn tới '+next,r===10?'Người giữ thềm nhắc rằng mở Thiên Môn không có nghĩa bỏ mặc người ở lại.':'Ngọc giản ghi thêm dấu chỉ tới '+next+'. Xác nhận việc còn phải làm trước khi rời vùng.',bossOffset],
  ['storyChoice','chapter_end',1,s3,r===10?'Khép lại Thiên Môn Tái Khải':'Khép lại '+chapter,conclusion+'. '+(r===10?'Lưu lời chứng và khép lại tuyến chính Phàm Giới.':'Nhận lời gửi gắm của người dân trước khi tiếp tục tới '+next+'.'),bossOffset]
 ];
 for(const [i,[event,targetId,goal,npc,objective,description,offset]] of steps.entries()){
  const id=mainId(r,i+5);
  mains.push({...common,id,kind:'main',legacyMinStage:legacyMinStage+offset,prerequisite:mainId(r,i+4),npcId:npc.id,event,targetId,goal,objective,description,rewardStones:(8+2*r)*(i===15?2:1)});
  if(event==='npcTalked')addNpcDialogue(npc,id,[description,'Việc cần làm tiếp theo: '+steps[i+1][4]+'.']);
 }
}
export const R17_MAIN_REST=freeze(mains);
export const R17_SIDE_REST=freeze(sides);
export const R17_NPC_REST=freeze(npcs);
export const R17_CHAPTER_ENDINGS=freeze(Object.fromEntries(REGIONS.map((_,r)=>[r,mainId(r,20)])));
