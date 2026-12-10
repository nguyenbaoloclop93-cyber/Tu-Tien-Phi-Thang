// Generated private family; canonical inputs remain separate.
// inputs-sha256: 7378e60c5518a9a257886035a329853ef67bf53f96cbf9415f8067620f579c8e
import {deferredArray} from "../lazy-private.js";
// Generated from the unchanged canonical constructor.
// source-sha256: e15ebe2c706770864272bed8442f9ef2fa0fba83c6d914c2fbdc621de8cfc2eb
export const ARRAY_IDS={"HERBS":["herb04_hoi_xuan","herb04_tu_linh","herb04_lo_chau","herb04_thiet_diep","herb04_dia_hoang","herb04_thanh_tam","herb04_kim_chi","herb04_van_truc","herb04_bach_thu","herb04_xich_tuy","herb04_ngu_hanh","herb04_viem_tam","herb04_kim_sa","herb04_dia_hoa","herb04_bang_tam","herb04_tuy_tuy","herb04_tuyet_linh","herb04_duong_hon","herb04_u_dang","herb04_trieu_am","herb04_hai_van","herb04_lam_diem","herb04_kiem_lan","herb04_chan_sa","herb04_phuc_sinh","herb04_loi_van","herb04_vo_anh","herb04_thien_uyen","herb04_do_kiep","herb04_cuu_tiet"],"ORES":["ore04_dong","ore04_thiet","ore04_thach_anh","ore04_van_tich","ore04_huyen_thiet","ore04_thanh_van","ore04_xich_thiet","ore04_hoa_tinh","ore04_bang_van","ore04_han_dong","ore04_u_tu","ore04_am_tinh","ore04_hai_lam","ore04_trieu_ngan","ore04_tu_kim","ore04_ngu_hanh","ore04_loi_van","ore04_hu_khong","ore04_kiep_hoa","ore04_dai_ngoc"],"REFINED":["ref04_dong_phoi","ref04_duoc_dich","ref04_thiet_dinh","ref04_lo_thuy","ref04_truc_chi","ref04_van_dong","ref04_phu_mac","ref04_huyen_phoi","ref04_linh_chi","ref04_thu_huong","ref04_tran_de","ref04_ngu_dich","ref04_hoa_dan","ref04_viem_cot","ref04_kim_diep","ref04_bang_loan","ref04_tuy_tuy_cao","ref04_han_ti","ref04_duong_hon","ref04_tu_kim","ref04_am_mac","ref04_hai_chau","ref04_trieu_ngan","ref04_lam_du","ref04_tu_kim_phoi","ref04_ngu_hanh","ref04_loi_tuyen","ref04_khong_tinh","ref04_kiep_dinh","ref04_thanh_dai"],"TREASURES":["tre04_thach_nhu","tre04_tuyen_tam","tre04_ngoc_tuy","tre04_long_huyet","tre04_thu_am","tre04_viem_tam","tre04_kim_mach","tre04_bang_phach","tre04_van_nhu","tre04_co_diep","tre04_u_anh","tre04_trieu_chau","tre04_san_ho","tre04_chien_can","tre04_dao_phien","tre04_loi_tuy","tre04_tinh_hach","tre04_tao_hoa","tre04_tang_van","tre04_co_dai"],"PETS":["pet04_truc_thu","pet04_thach_giap","pet04_viem_ho","pet04_tuyet_ha","pet04_u_diep","pet04_hai_quy","pet04_kiem_ton","pet04_loi_dieu"]};
export const EAGER_ROWS={"PETS":[{"id":"pet04_truc_thu","name":"Thanh Trúc Thử","stage":9,"element":"moc","price":96,"use":"Cảm ứng luồng linh khí trong rừng, hỗ trợ tốc độ tu luyện.","kind":"rate"},{"id":"pet04_thach_giap","name":"Thạch Giáp Tê","stage":10,"element":"tho","price":115,"use":"Lớp giáp sừng dày hỗ trợ sức phòng thủ của chủ nhân.","kind":"def"},{"id":"pet04_viem_ho","name":"Xích Diệm Hồ","stage":13,"element":"hoa","price":158,"use":"Hồ hỏa ấm quanh binh khí, hỗ trợ sức công kích.","kind":"atk"},{"id":"pet04_tuyet_ha","name":"Tuyết Linh Hạc","stage":17,"element":"thuy","price":213,"use":"Nhịp cánh nhẹ giúp chủ nhân giữ bộ pháp nhanh nhẹn.","kind":"speed"},{"id":"pet04_u_diep","name":"U Đăng Điệp","stage":21,"element":"moc","price":291,"use":"Phấn sáng quy tụ linh khí, hỗ trợ trữ lượng linh lực.","kind":"mana"},{"id":"pet04_hai_quy","name":"Lam Triều Quy","stage":25,"element":"thuy","price":378,"use":"Hơi thở điều hòa theo con nước, hỗ trợ sinh lực tối đa.","kind":"hp"},{"id":"pet04_kiem_ton","name":"Kim Vũ Chuẩn","stage":29,"element":"kim","price":495,"use":"Linh vũ sắc bén giúp chủ nhân tập trung công kích.","kind":"atk"},{"id":"pet04_loi_dieu","name":"Lôi Vân Điểu","stage":33,"element":"hoa","price":638,"use":"Chim sống bên lôi nhãn giúp luân chuyển linh khí nhanh hơn.","kind":"rate"}]};
// Canonical construction; kept byte-for-byte inside this deferred function.
function buildMaterials(){
// Stage gates follow Thanh Vân Thôn (0) through Phi Thăng Đài (37–40).
// Row order is stable because production formulas refer to catalogue indices.
function items(prefix, rows) {
  return rows.map(([slug, name, stage, element, price, use, kind]) => ({
    id: prefix + slug, name, stage, element, price, use, ...(kind ? {kind} : {})
  }));
}

const HERBS = items('herb04_', [
  ['hoi_xuan', 'Hồi Xuân Thảo', 0, 'moc', 6, 'Lá non có nhiều dịch ngọt, dùng làm nền cho đan hồi sinh lực.'],
  ['tu_linh', 'Tụ Linh Thảo', 0, 'moc', 7, 'Búp cuộn giữ linh khí, thích hợp cho mẻ đan nhập môn.'],
  ['lo_chau', 'Lộ Châu Hoa', 1, 'thuy', 9, 'Hứng sương trên cánh hoa để điều hòa dịch thuốc.'],
  ['thiet_diep', 'Thiết Diệp Đằng', 2, 'kim', 11, 'Gân lá dai, giàu tinh kim, dùng trong dược liệu luyện thể.'],
  ['dia_hoang', 'Địa Hoàng Căn', 3, 'tho', 12, 'Rễ dày dùng làm chất kết dính cho đan bồi bổ.'],
  ['thanh_tam', 'Thanh Tâm Liên', 5, 'thuy', 17, 'Nhị sen có vị mát, dùng cho phương thuốc tĩnh tâm.'],
  ['kim_chi', 'Kim Văn Chi', 6, 'kim', 19, 'Bào tử vân vàng bền nhiệt, hợp với lửa luyện đan ổn định.'],
  ['van_truc', 'Vân Vụ Trúc', 7, 'moc', 21, 'Lõi măng thơm cho dịch trúc dùng trong mẻ luyện khí.'],
  ['bach_thu', 'Bách Thú Hương', 9, 'moc', 24, 'Phấn hoa có mùi ngọt, dùng làm nền cho thức ăn linh thú.'],
  ['xich_tuy', 'Xích Tủy Quả', 10, 'hoa', 28, 'Thịt quả cay, phối dược để bồi dưỡng khí huyết.'],
  ['ngu_hanh', 'Ngũ Hành Linh Quả', 12, 'tho', 34, 'Năm múi quả điều hòa các vị thuốc có thuộc tính khác nhau.'],
  ['viem_tam', 'Viêm Tâm Thảo', 13, 'hoa', 39, 'Lõi cỏ chịu lửa, dùng để ủ dược ở nhiệt độ cao.'],
  ['kim_sa', 'Kim Sa Lan', 14, 'kim', 43, 'Cánh hoa phủ phấn khoáng, thuận lợi cho đan gia cố gân cốt.'],
  ['dia_hoa', 'Địa Hỏa Liên Tử', 16, 'hoa', 51, 'Hạt sen mọc bên miệng núi lửa, dùng giữ sức nóng của mẻ đan.'],
  ['bang_tam', 'Băng Tâm Liên', 17, 'thuy', 57, 'Cánh sen lạnh sâu, dùng để hãm hỏa lực khi thu đan.'],
  ['tuy_tuy', 'Tẩy Tủy Quả', 19, 'moc', 66, 'Nước quả trong, thích hợp cho phương thuốc tẩy tủy.'],
  ['tuyet_linh', 'Tuyết Linh Sâm', 20, 'tho', 72, 'Củ sâm dưới băng lâu năm, dùng làm dược nền bồi nguyên.'],
  ['duong_hon', 'Dưỡng Hồn Hoa', 21, 'moc', 81, 'Phấn hoa dịu thần, thích hợp luyện đan dưỡng hồn.'],
  ['u_dang', 'U Đăng Khuẩn', 23, 'tho', 92, 'Mũ nấm phát quang chứa dịch dùng điều chế thuốc giám bảo.'],
  ['trieu_am', 'Triều Âm Tảo', 25, 'thuy', 105, 'Sợi tảo tích hơi nước, dùng chế thuốc hồi linh lực.'],
  ['hai_van', 'Hải Văn Chi', 26, 'thuy', 115, 'Thớ nấm biển giữ muối nhẹ, giúp lắng cặn trong dược dịch.'],
  ['lam_diem', 'Lam Diệm Tảo', 28, 'hoa', 129, 'Tảo xanh sinh nhiệt khi hong khô, dùng làm hỏa dẫn.'],
  ['kiem_lan', 'Kiếm Ngân Lan', 29, 'kim', 142, 'Phiến lá sắc mọc trên cổ kiếm, hợp với dược liệu luyện khí.'],
  ['chan_sa', 'Chấn Sa Căn', 30, 'tho', 154, 'Rễ phá lớp sa thạch chiến trường, bổ sung khoáng cho đan thể chất.'],
  ['phuc_sinh', 'Phục Sinh Mộc Nhĩ', 32, 'moc', 174, 'Tai nấm tái sinh sau mưa, dùng trong mẻ đan hồi phục cấp cao.'],
  ['loi_van', 'Lôi Văn Diệp', 33, 'kim', 193, 'Gân lá mang lôi văn tự nhiên, phù hợp vật liệu dẫn khí.'],
  ['vo_anh', 'Vô Ảnh Đàm', 35, 'thuy', 218, 'Hoa chỉ nở trong khe tối, nhụy hoa dùng trong thuốc ngưng thần.'],
  ['thien_uyen', 'Thiên Uyên Quế', 36, 'moc', 239, 'Vỏ quế thơm đậm, dùng làm hương dẫn trong mẻ thuốc dài.'],
  ['do_kiep', 'Độ Kiếp Hồng Liên', 37, 'hoa', 266, 'Hồng liên chịu sét trên cổ đài, cần nhiệt mạnh mới chiết được dược tính.'],
  ['cuu_tiet', 'Cửu Tiết Linh Chi', 40, 'tho', 320, 'Chín đốt chi già cho dược chất bồi nguyên của Phàm Giới.']
]);

const ORES = items('ore04_', [
  ['dong', 'Quặng Đồng Đỏ', 0, 'kim', 5, 'Tách đồng làm đai lô và phôi dụng cụ.'],
  ['thiet', 'Quặng Thiết', 1, 'kim', 8, 'Luyện sắt làm cốt dụng cụ và trang bị sơ cấp.'],
  ['thach_anh', 'Thạch Anh Sữa', 3, 'tho', 10, 'Nghiền hạt sáng để pha mực hoặc đánh bóng pháp khí.'],
  ['van_tich', 'Vân Tích Khoáng', 5, 'kim', 15, 'Chứa thiếc nhẹ, pha đồng làm phôi khí cụ.'],
  ['huyen_thiet', 'Huyền Thiết Khoáng', 7, 'kim', 23, 'Rèn lưỡi công cụ cần chịu lực và giữ cạnh sắc.'],
  ['thanh_van', 'Thanh Văn Thạch', 9, 'tho', 29, 'Vân đá đều, tiện thành đế trận bàn.'],
  ['xich_thiet', 'Xích Diệm Thiết', 13, 'hoa', 44, 'Nấu lớp vỏ bảo vệ cho lô chịu nhiệt.'],
  ['hoa_tinh', 'Hỏa Tinh Sa', 15, 'hoa', 51, 'Lọc tinh cát để dẫn hỏa vào đan lô.'],
  ['bang_van', 'Băng Văn Ngọc', 17, 'thuy', 64, 'Mài lõi ngọc hàn làm bộ phận điều hòa nhiệt.'],
  ['han_dong', 'Hàn Văn Đồng', 19, 'thuy', 73, 'Kéo dây đồng hàn tính để nối các nút trận.'],
  ['u_tu', 'U Từ Thạch', 21, 'kim', 86, 'Lõi từ hút bột sắt, dùng chế dụng cụ giám định.'],
  ['am_tinh', 'Âm Tinh Khoáng', 24, 'tho', 98, 'Tinh thể lắng dưới đất âm, dùng khắc phù ấn.'],
  ['hai_lam', 'Hải Lam Thạch', 25, 'thuy', 110, 'Gạn khoáng lam từ đá biển để làm lõi trữ nước.'],
  ['trieu_ngan', 'Triều Ngân Sa', 27, 'kim', 121, 'Cát bạc vùng triều thích hợp cho chỉ khảm.'],
  ['tu_kim', 'Tử Kim Khoáng', 29, 'kim', 145, 'Tinh luyện tử kim để gia cố khớp pháp bảo.'],
  ['ngu_hanh', 'Ngũ Hành Khoáng', 31, 'tho', 167, 'Năm mạch khoáng đan xen làm phôi điều hòa thuộc tính.'],
  ['loi_van', 'Lôi Văn Khoáng', 33, 'hoa', 191, 'Mài mặt lôi văn làm lõi pháp khí dẫn sét.'],
  ['hu_khong', 'Hư Không Thạch', 35, 'tho', 226, 'Khoáng trong khe Thiên Uyên tạo phôi pháp bảo ổn định trận văn.'],
  ['kiep_hoa', 'Kiếp Hỏa Tinh', 37, 'hoa', 270, 'Tinh thể qua thiên hỏa, phù hợp lót thành lô cao cấp.'],
  ['dai_ngoc', 'Cổ Đài Thanh Ngọc', 39, 'moc', 305, 'Ngọc xanh của cổ đài làm mặt trận bàn phẩm cao.']
]);

const REFINED = items('ref04_', [
  ['dong_phoi', 'Phôi Đồng Đỏ', 0, 'kim', 9, 'Phôi mềm để đúc tay cầm dụng cụ.'],
  ['duoc_dich', 'Dược Dịch Hồi Xuân', 0, 'moc', 12, 'Dịch thảo đã lọc xác dùng để phối đan hồi phục.'],
  ['thiet_dinh', 'Đĩnh Thiết Luyện', 1, 'kim', 15, 'Đĩnh sắt đã khử xỉ dùng để rèn phôi vũ khí.'],
  ['lo_thuy', 'Lộ Thủy Tinh Khiết', 2, 'thuy', 17, 'Nước cất từ hoa sương làm dung môi luyện đan.'],
  ['truc_chi', 'Trúc Chỉ', 3, 'moc', 19, 'Giấy bền ẩm làm nền vẽ phù.'],
  ['van_dong', 'Vân Đồng Hợp Kim', 5, 'kim', 27, 'Hợp kim đúc vòng lô và ngòi bút phù.'],
  ['phu_mac', 'Thanh Trúc Phù Mặc', 6, 'moc', 29, 'Mực trúc có độ bám tốt cho đường phù văn.'],
  ['huyen_phoi', 'Phôi Huyền Thiết', 7, 'kim', 37, 'Phôi rèn lớp cốt chịu lực cho giáp và vũ khí.'],
  ['linh_chi', 'Linh Chi Cao', 8, 'moc', 39, 'Cao dược cô đặc cho các mẻ bồi bổ kéo dài.'],
  ['thu_huong', 'Thú Hương Tán', 9, 'moc', 43, 'Bột hương phối vào thức ăn và dược nuôi thú.'],
  ['tran_de', 'Thanh Thạch Trận Đế', 10, 'tho', 48, 'Đế đá khắc rãnh đều để lắp trận kỳ.'],
  ['ngu_dich', 'Ngũ Vị Quả Dịch', 12, 'tho', 56, 'Dịch quả cân bằng vị thuốc trong các phương đa thuộc tính.'],
  ['hoa_dan', 'Xích Viêm Hỏa Dẫn', 13, 'hoa', 65, 'Hỏa dẫn nén giúp duy trì nhiệt độ lô.'],
  ['viem_cot', 'Viêm Thiết Lô Cốt', 14, 'hoa', 71, 'Gân lô chịu nhiệt dùng cho khí cụ luyện đan.'],
  ['kim_diep', 'Kim Diệp Phấn', 16, 'kim', 84, 'Phấn kim mịn để đánh bóng và khắc chi tiết.'],
  ['bang_loan', 'Băng Ngọc Hoàn Phôi', 17, 'thuy', 96, 'Phôi ngọc hàn dùng tạo vòng giữ linh lực.'],
  ['tuy_tuy_cao', 'Tẩy Tủy Quả Cao', 19, 'moc', 109, 'Cao quả đã lọc tạp, thích hợp cho phương tẩy tủy.'],
  ['han_ti', 'Hàn Đồng Ti', 20, 'thuy', 117, 'Chỉ đồng mảnh nối các mắt trận thuộc thủy.'],
  ['duong_hon', 'Dưỡng Hồn Hương', 21, 'moc', 129, 'Hương bào từ phấn hoa dưỡng hồn để dẫn thần.'],
  ['tu_kim', 'U Từ Châm Phôi', 22, 'kim', 138, 'Kim từ đã tôi dùng trong dụng cụ nhận biết cổ vật.'],
  ['am_mac', 'Âm Tinh Mặc', 24, 'tho', 154, 'Mực khoáng đậm dùng khắc dấu bền trên pháp khí.'],
  ['hai_chau', 'Hải Lam Châu Phôi', 25, 'thuy', 168, 'Phôi hạt xanh dùng cho khảm vật liệu thuộc thủy.'],
  ['trieu_ngan', 'Triều Ngân Tuyến', 27, 'kim', 187, 'Chỉ bạc kéo từ cát biển để khảm văn pháp bảo.'],
  ['lam_du', 'Lam Diệm Dầu', 28, 'hoa', 202, 'Dầu tảo khô dùng nuôi ngọn lửa luyện khí.'],
  ['tu_kim_phoi', 'Tử Kim Tinh Phôi', 29, 'kim', 226, 'Phôi tử kim tinh luyện làm lõi vũ khí nặng.'],
  ['ngu_hanh', 'Ngũ Hành Trận Tâm', 31, 'tho', 259, 'Tâm trận hợp tinh dùng phối khí đa thuộc tính.'],
  ['loi_tuyen', 'Lôi Văn Dẫn Tuyến', 33, 'hoa', 292, 'Dây dẫn lôi lực cho pháp khí và trận bàn.'],
  ['khong_tinh', 'Hư Văn Tinh Phiến', 35, 'tho', 349, 'Phiến mỏng đã ổn định để khắc đường trận văn dày.'],
  ['kiep_dinh', 'Kiếp Hỏa Đỉnh Tâm', 37, 'hoa', 412, 'Lõi chịu nhiệt dùng cho khí cụ cuối Phàm Giới.'],
  ['thanh_dai', 'Cổ Đài Ngọc Tủy', 40, 'moc', 495, 'Tủy ngọc lọc từ lớp đá cổ, dùng làm phôi pháp bảo phẩm cao.']
]);

const TREASURES = items('tre04_', [
  ['thach_nhu', 'Địa Mạch Thạch Nhũ', 1, 'tho', 80, 'Một giọt nhũ từ địa mạch dùng bồi dưỡng căn cơ.', 'foundation'],
  ['tuyen_tam', 'Thanh Tuyền Liên Tâm', 5, 'thuy', 120, 'Liên tâm ngưng trong mạch suối dùng dưỡng linh căn.', 'root'],
  ['ngoc_tuy', 'Bạch Ngọc Trúc Tủy', 7, 'moc', 153, 'Tủy trúc già dùng chăm sóc kinh mạch.', 'meridian'],
  ['long_huyet', 'Long Huyết Tinh Hoa', 9, 'hoa', 192, 'Tủy hóa thạch giao thú chứa tinh huyết dùng luyện thể.', 'body'],
  ['thu_am', 'Thú Âm Hồn Phách', 11, 'kim', 224, 'Dư âm thú cổ trong hổ phách giúp tĩnh tâm dưỡng thần.', 'spirit'],
  ['viem_tam', 'Viêm Sơn Địa Tâm', 13, 'hoa', 265, 'Tinh hạch chân núi lửa dùng ôn dưỡng bản mệnh pháp bảo.', 'relic'],
  ['kim_mach', 'Xích Kim Mạch Tủy', 15, 'kim', 307, 'Tủy mạch vàng dùng gia cố thể chất sau khi luyện hóa.', 'body'],
  ['bang_phach', 'Băng Phách Tịnh Liên', 17, 'thuy', 360, 'Sen băng kết tinh trong hàn tuyền giúp ổn định thần hồn.', 'spirit'],
  ['van_nhu', 'Vạn Niên Linh Nhũ', 19, 'tho', 421, 'Nhũ đá lâu năm dùng bổ sung cho nền tảng tu hành.', 'foundation'],
  ['co_diep', 'Ngộ Đạo Cổ Diệp', 21, 'moc', 490, 'Vân lá lưu dấu vận khí, dùng lĩnh hội công pháp.', 'mastery'],
  ['u_anh', 'U Ảnh Tinh Tủy', 23, 'thuy', 552, 'Kết tinh âm mạch dùng dưỡng thông các kinh lạc.', 'meridian'],
  ['trieu_chau', 'Định Triều Cổ Châu', 25, 'thuy', 620, 'Minh châu trầm tích dưới biển dùng nuôi linh tính pháp bảo.', 'relic'],
  ['san_ho', 'Ngũ Sắc San Hô Tâm', 27, 'moc', 704, 'Lõi san hô năm sắc dùng dưỡng độ thuần linh căn.', 'root'],
  ['chien_can', 'Bất Khuất Chiến Cốt', 29, 'kim', 811, 'Chiến cốt cổ còn nguyên cốt văn dùng bồi luyện thân thể.', 'body'],
  ['dao_phien', 'Cổ Quyết Tàn Phiến', 31, 'tho', 924, 'Phiến ngọc ghi khẩu quyết còn đọc được dùng tăng lĩnh hội.', 'mastery'],
  ['loi_tuy', 'Thiên Uyên Lôi Tủy', 33, 'hoa', 1054, 'Tủy khoáng qua lôi kích dùng tôi luyện kinh mạch.', 'meridian'],
  ['tinh_hach', 'Vô Quang Hồn Tinh', 35, 'thuy', 1206, 'Hồn tinh dưới vực tĩnh lặng dùng nuôi dưỡng thần thức.', 'spirit'],
  ['tao_hoa', 'Tạo Hóa Linh Quả', 37, 'moc', 1380, 'Quả hiếm nơi cổ đài dùng bồi dưỡng linh căn.', 'root'],
  ['tang_van', 'Tàng Văn Đạo Ngọc', 39, 'kim', 1550, 'Ngọc khắc bí văn dùng luyện độ thuần thục công pháp.', 'mastery'],
  ['co_dai', 'Cổ Đài Bản Nguyên', 40, 'tho', 1760, 'Tinh hạch địa mạch bên dưới Phi Thăng Đài dùng dưỡng căn cơ.', 'foundation']
]);

const PETS = items('pet04_', [
  ['truc_thu', 'Thanh Trúc Thử', 9, 'moc', 96, 'Cảm ứng luồng linh khí trong rừng, hỗ trợ tốc độ tu luyện.', 'rate'],
  ['thach_giap', 'Thạch Giáp Tê', 10, 'tho', 115, 'Lớp giáp sừng dày hỗ trợ sức phòng thủ của chủ nhân.', 'def'],
  ['viem_ho', 'Xích Diệm Hồ', 13, 'hoa', 158, 'Hồ hỏa ấm quanh binh khí, hỗ trợ sức công kích.', 'atk'],
  ['tuyet_ha', 'Tuyết Linh Hạc', 17, 'thuy', 213, 'Nhịp cánh nhẹ giúp chủ nhân giữ bộ pháp nhanh nhẹn.', 'speed'],
  ['u_diep', 'U Đăng Điệp', 21, 'moc', 291, 'Phấn sáng quy tụ linh khí, hỗ trợ trữ lượng linh lực.', 'mana'],
  ['hai_quy', 'Lam Triều Quy', 25, 'thuy', 378, 'Hơi thở điều hòa theo con nước, hỗ trợ sinh lực tối đa.', 'hp'],
  ['kiem_ton', 'Kim Vũ Chuẩn', 29, 'kim', 495, 'Linh vũ sắc bén giúp chủ nhân tập trung công kích.', 'atk'],
  ['loi_dieu', 'Lôi Vân Điểu', 33, 'hoa', 638, 'Chim sống bên lôi nhãn giúp luân chuyển linh khí nhanh hơn.', 'rate']
]);

return {HERBS,ORES,REFINED,TREASURES,PETS};
}
let state=0;
export let HERBS=deferredArray(ARRAY_IDS.HERBS.length,()=>materializeMaterials().HERBS);
export let ORES=deferredArray(ARRAY_IDS.ORES.length,()=>materializeMaterials().ORES);
export let REFINED=deferredArray(ARRAY_IDS.REFINED.length,()=>materializeMaterials().REFINED);
export let TREASURES=deferredArray(ARRAY_IDS.TREASURES.length,()=>materializeMaterials().TREASURES);
export const PETS=EAGER_ROWS.PETS;
const arrays={HERBS,ORES,REFINED,TREASURES,PETS};
export function materializeMaterials(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive materials catalog');state=1;
 try{const built=buildMaterials();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 HERBS=arrays.HERBS=built.HERBS;ORES=arrays.ORES=built.ORES;REFINED=arrays.REFINED=built.REFINED;TREASURES=arrays.TREASURES=built.TREASURES;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const materialsMaterialized=()=>state===2;
