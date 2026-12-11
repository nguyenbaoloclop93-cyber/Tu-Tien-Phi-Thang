// Generated private family; canonical inputs remain separate.
// inputs-sha256: 6345ea4472b59b306582d39bc4ed2f31f9fa488245287e53e5b16580c710cf02
import {deferredArray} from "../lazy-private.js";
// Generated from the unchanged canonical constructor.
// source-sha256: 5ecbb18e0fa4c3b1fdfccb12f01fc96c9ef8638acab17ddda42e75814d886eab
export const ARRAY_IDS={"FORMATIONS":["form04_tu_linh","form04_dinh_tam","form04_dia_lo","form04_thiet_vi","form04_moc_mach","form04_ngu_dang","form04_thien_tru","form04_xich_nha","form04_van_bo","form04_phan_anh","form04_quy_nguyen","form04_tham_ngoc","form04_bach_luyen","form04_hai_trieu","form04_tang_phong","form04_bat_dong"],"TALISMANS":["charm04_phi_nhan","charm04_thach_bi","charm04_hoi_xuan","charm04_tu_khi","charm04_thanh_than","charm04_tat_tuc","charm04_ngoc_thuan","charm04_thong_mach","charm04_on_lo","charm04_sinh_co","charm04_dinh_hon","charm04_tam_linh","charm04_kim_cuong","charm04_tu_duong","charm04_truong_tuc","charm04_huyen_tuong"],"CLUES":["clue04_duoc_lo","clue04_hoang_sa","clue04_co_ky","clue04_duoc_don","clue04_thach_bi","clue04_tan_thu","clue04_manh_ngoc","clue04_dong_linh","clue04_suong_son","clue04_diep_van"]};
// Canonical construction; kept byte-for-byte inside this deferred function.
function buildSigils(){
// Power is in percentage points. Duration is measured in seconds of game progression.
function sigils(rows) {
  return rows.map(([id, name, stage, kind, power, element, price, seconds, description]) => ({
    id, name, stage, kind, power, element, price, seconds, description
  }));
}

const FORMATIONS = sigils([
  ['form04_tu_linh', 'Tam Kỳ Tụ Linh Trận', 9, 'rate', 6, 'moc', 54, 180, 'Ba ngọn kỳ hứng linh khí đầu núi, gom về bồ đoàn để tăng tốc tu luyện.'],
  ['form04_dinh_tam', 'Thủy Kính Định Tâm Trận', 9, 'calm', 8, 'thuy', 62, 240, 'Mặt nước trong trận nhãn lặng dần khi người tọa thiền điều hòa tâm cảnh.'],
  ['form04_dia_lo', 'Địa Lô Trận', 10, 'craft', 4, 'tho', 72, 210, 'Đá giữ nhiệt đặt dưới lò giữ ngọn lửa ổn định, hỗ trợ từng mẻ chế tạo.'],
  ['form04_thiet_vi', 'Thiết Vi Trận', 11, 'def', 8, 'kim', 88, 150, 'Vòng thiết sa chạy quanh chân kỳ, gia tăng phòng ngự cho người đứng trận.'],
  ['form04_moc_mach', 'Mộc Mạch Trường Sinh Trận', 12, 'hp', 9, 'moc', 105, 240, 'Rễ linh mộc nối các trận kỳ thành một mạch, nâng giới hạn sinh mệnh.'],
  ['form04_ngu_dang', 'Ngũ Đăng Dưỡng Hồn Trận', 13, 'soul', 8, 'hoa', 135, 270, 'Năm ngọn đăng soi vào trận tâm, nâng đỡ thần hồn khi hành công.'],
  ['form04_thien_tru', 'Thiên Trụ Hồi Nguyên Trận', 14, 'mana', 10, 'thuy', 155, 300, 'Trụ ngọc hứng linh tuyền, giúp người đứng trận dung nạp nhiều linh lực hơn.'],
  ['form04_xich_nha', 'Xích Nha Liệt Hỏa Trận', 15, 'atk', 11, 'hoa', 180, 180, 'Hỏa văn nối thành thế răng lược, dồn sức nóng vào đòn đánh của người chủ trận.'],
  ['form04_van_bo', 'Vân Bộ Thất Tinh Trận', 17, 'speed', 10, 'kim', 225, 210, 'Bảy dấu chân xếp theo tinh vị mở đường đổi bộ, tăng tốc độ ra chiêu.'],
  ['form04_phan_anh', 'Phản Ảnh Huyền Giáp Trận', 19, 'shield', 12, 'tho', 290, 180, 'Những phiến giáp đá dựng quanh trận nhãn ngăn bớt tổn thương.'],
  ['form04_quy_nguyen', 'Quy Nguyên Dược Trận', 21, 'heal', 13, 'moc', 340, 240, 'Hương thuốc đi theo sáu đường trận văn, trợ hồi phục sinh mệnh.'],
  ['form04_tham_ngoc', 'Tham Ngọc Tầm Châu Trận', 23, 'luck', 5, 'tho', 395, 270, 'Kim châm trong trận bàn nghiêng về phía linh vật, tăng cơ may khi tìm bảo.'],
  ['form04_bach_luyen', 'Bách Luyện Giao Hỏa Trận', 25, 'craft', 8, 'hoa', 450, 150, 'Hai vòng hỏa văn khép kín dưới lò nâng hiệu quả chế tạo trong một đợt ngắn.'],
  ['form04_hai_trieu', 'Hải Triều Nạp Khí Trận', 29, 'rate', 12, 'thuy', 560, 360, 'Hạt châu đếm từng đợt triều, dẫn linh khí vào chu thiên theo nhịp dài.'],
  ['form04_tang_phong', 'Tàng Phong Kiếm Trận', 33, 'atk', 16, 'kim', 680, 150, 'Kiếm phôi cắm nghiêng hội tụ kiếm ý, tăng công kích trong một trận ngắn.'],
  ['form04_bat_dong', 'Bất Động Sơn Hà Trận', 37, 'def', 17, 'tho', 820, 360, 'Tám trấn thạch mượn thế núi giữ vững phòng ngự cho chủ trận.']
]);

const TALISMANS = sigils([
  ['charm04_phi_nhan', 'Phi Nhận Phù', 5, 'atk', 6, 'kim', 18, 45, 'Mực bạc bám theo mũi kiếm, tiếp sức cho những đòn công kích kế tiếp.'],
  ['charm04_thach_bi', 'Thạch Bì Phù', 5, 'def', 7, 'tho', 20, 60, 'Ấn sa thạch hóa cứng trên áo, tăng phòng ngự trong lúc giao tranh.'],
  ['charm04_hoi_xuan', 'Hồi Xuân Phù', 6, 'heal', 9, 'moc', 24, 45, 'Phù chỉ tỏa hương lá non, giúp người mang phù phục hồi sinh mệnh.'],
  ['charm04_tu_khi', 'Tụ Khí Phù', 6, 'rate', 5, 'thuy', 25, 120, 'Dán cạnh tọa cụ để gom sương sớm thành linh khí tu luyện.'],
  ['charm04_thanh_than', 'Thanh Thần Phù', 7, 'calm', 7, 'thuy', 28, 100, 'Một giọt chu sa chìm dưới lớp mực thanh, giúp lắng tâm khi hành công.'],
  ['charm04_tat_tuc', 'Tật Túc Phù', 8, 'speed', 8, 'hoa', 32, 40, 'Hỏa tuyến nét mảnh dẫn chân khí xuống hai chân, giúp di chuyển và ra chiêu nhanh hơn.'],
  ['charm04_ngoc_thuan', 'Ngọc Thuẫn Phù', 9, 'shield', 10, 'tho', 38, 55, 'Lớp mạt ngọc trên phù ngưng thành màn hộ thân khi kích hoạt.'],
  ['charm04_thong_mach', 'Thông Mạch Phù', 10, 'mana', 9, 'thuy', 42, 85, 'Mực lam khai thông linh mạch để tạm tăng lượng linh lực dung nạp.'],
  ['charm04_on_lo', 'Ôn Lô Phù', 11, 'craft', 4, 'hoa', 48, 100, 'Áp phù vào miệng lò để giữ ngọn lửa đều suốt mẻ chế tạo.'],
  ['charm04_sinh_co', 'Sinh Cơ Phù', 13, 'hp', 9, 'moc', 58, 120, 'Vân lá mở rộng khí huyết trong kinh lạc, nâng giới hạn sinh mệnh.'],
  ['charm04_dinh_hon', 'Định Hồn Phù', 15, 'soul', 9, 'tho', 68, 105, 'Bốn nếp gấp giữ tâm ấn an định, trợ lực thần hồn trong thời gian vận phù.'],
  ['charm04_tam_linh', 'Tầm Linh Phù', 17, 'luck', 4, 'kim', 85, 150, 'Sợi tóc bạc vẽ trên phù run nhẹ gần linh vật, tăng cơ may tìm bảo.'],
  ['charm04_kim_cuong', 'Kim Cương Hộ Thân Phù', 21, 'def', 14, 'kim', 120, 45, 'Phù văn kết thành lớp hộ giáp chắc dày, thích hợp chống đợt tấn công ngắn.'],
  ['charm04_tu_duong', 'Tứ Dương Khai Phong Phù', 25, 'atk', 14, 'hoa', 160, 75, 'Bốn vệt dương hỏa uốn quanh lưỡi binh khí, tăng uy lực đòn đánh.'],
  ['charm04_truong_tuc', 'Trường Tức Dưỡng Khí Phù', 29, 'rate', 11, 'moc', 210, 210, 'Đường phù liền nét dẫn hơi thở qua nhiều vòng chu thiên, tăng tốc tu luyện.'],
  ['charm04_huyen_tuong', 'Huyền Tượng Hộ Mệnh Phù', 33, 'shield', 17, 'tho', 260, 80, 'Dấu tượng đá phủ ngoài thân người mang phù, đỡ một phần sát thương.']
]);

const CLUES = [
  ['clue04_duoc_lo', 'Giọt sương ngược gió', 'resource', 'Hạt sương đọng ở mặt dưới lá thường gần mạch thuốc. Nên đối chiếu với trữ lượng bãi hái dược.'],
  ['clue04_hoang_sa', 'Vệt cát màu đồng', 'resource', 'Cát nặng lắng ở khúc suối đổi dòng. Dấu này gợi một mạch khoáng trong vùng.'],
  ['clue04_co_ky', 'Lá cờ hiệu rách', 'merchant', 'Một nửa gia huy còn trên lá cờ. Dấu bánh xe mới quanh đó gợi đường đi của thương đội.'],
  ['clue04_duoc_don', 'Đơn thuốc gấp tư', 'merchant', 'Mực trên toa thuốc chưa khô. Người mua dược có thể đang tìm đủ nguyên liệu cho một đơn hàng.'],
  ['clue04_thach_bi', 'Chữ khuất dưới rêu', 'inheritance', 'Nét khắc cổ nhắc đến lối vận khí của người dựng bia. Nó gợi một hướng lần tìm truyền thừa.'],
  ['clue04_tan_thu', 'Trang sách mất đề', 'inheritance', 'Lề trang còn dấu đóng của một đạo thống cũ. Hình vẽ có thể giúp đối chiếu nguồn bí tịch.'],
  ['clue04_manh_ngoc', 'Vân xoáy trên ngọc', 'antique', 'Một đường vân dừng đột ngột tại vành ngọc. Dấu mài cho thấy vật này từng mang phong ấn.'],
  ['clue04_dong_linh', 'Chuông đồng khuyết tai', 'antique', 'Tiếng ngân có hai âm chồng lên nhau. Người giám bảo có thể nhận ra vết sửa trên thân chuông.'],
  ['clue04_suong_son', 'Khoảnh sương tan sớm', 'opportunity', 'Sương tách đôi ở chân núi khi linh khí đổi chiều. Dị tượng có thể biến mất sau một khắc.'],
  ['clue04_diep_van', 'Lá trôi ngược dòng', 'opportunity', 'Vòng xoáy nhỏ đẩy lá ngược suối. Đó là dấu hiệu có linh khí tụ thoáng qua.']
].map(([id, name, kind, description]) => ({id, name, kind, description}));

return {FORMATIONS,TALISMANS,CLUES};
}
let state=0;
export let FORMATIONS=deferredArray(ARRAY_IDS.FORMATIONS.length,()=>materializeSigils().FORMATIONS);
export let TALISMANS=deferredArray(ARRAY_IDS.TALISMANS.length,()=>materializeSigils().TALISMANS);
export let CLUES=deferredArray(ARRAY_IDS.CLUES.length,()=>materializeSigils().CLUES);
const arrays={FORMATIONS,TALISMANS,CLUES};
export function materializeSigils(){
 if(state===2)return arrays;if(state===1)throw Error('Recursive sigils catalog');state=1;
 try{const built=buildSigils();
 for(const [name,rows] of Object.entries(built)){const expected=ARRAY_IDS[name];if(rows.length!==expected.length||rows.some((row,i)=>row.id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 FORMATIONS=arrays.FORMATIONS=built.FORMATIONS;TALISMANS=arrays.TALISMANS=built.TALISMANS;CLUES=arrays.CLUES=built.CLUES;state=2;return arrays;
 }catch(error){state=0;throw error}
}
export const sigilsMaterialized=()=>state===2;
