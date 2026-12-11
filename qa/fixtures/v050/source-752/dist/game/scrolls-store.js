// Generated private family; canonical inputs remain separate.
// inputs-sha256: dc4506e06547c2308fe53935f798c6abbf65020c34a6dad79df811adaf904956
import {deferredObject} from "./lazy-private.js";
// Generated from canonical factories; IDs and ordering are persisted contracts.
// source-sha256: a52a37d9e01b89d31a2aa475cc014872b06475234051797f2a117ca097a68797
export const CATALOG_IDS={"SCROLLS":["sword1","sword2","sword3","sword4","sword5","sword6","sword7","sword8","sword9","sword10","body1","body2","body3","body4","body5","body6","body7","body8","body9","body10","spell1","spell2","spell3","spell4","spell5","spell6","spell7","spell8","spell9","spell10","demon1","demon2","demon3","demon4","demon5","demon6","demon7","demon8","demon9","demon10","soul1","soul2","soul3","soul4","soul5","soul6","soul7","soul8","soul9","soul10","array1","array2","array3","array4","array5","array6","array7","array8","array9","array10","pill1","pill2","pill3","pill4","pill5","pill6","pill7","pill8","pill9","pill10","beast1","beast2","beast3","beast4","beast5","beast6","beast7","beast8","beast9","beast10","buddha1","buddha2","buddha3","buddha4","buddha5","buddha6","buddha7","buddha8","buddha9","buddha10","chaos1","chaos2","chaos3","chaos4","chaos5","chaos6","chaos7","chaos8","chaos9","chaos10"]};
export const BOOK_FOR_ART={"swordArt1":"sword2","swordArt2":"sword4","swordArt3":"sword6","swordArt4":"sword7","swordArt5":"sword9","swordArt6":"sword10","bodyArt1":"body2","bodyArt2":"body4","bodyArt3":"body6","bodyArt4":"body7","bodyArt5":"body9","bodyArt6":"body10","spellArt1":"spell2","spellArt2":"spell4","spellArt3":"spell6","spellArt4":"spell7","spellArt5":"spell9","spellArt6":"spell10","demonArt1":"demon2","demonArt2":"demon4","demonArt3":"demon6","demonArt4":"demon7","demonArt5":"demon9","demonArt6":"demon10","soulArt1":"soul2","soulArt2":"soul4","soulArt3":"soul6","soulArt4":"soul7","soulArt5":"soul9","soulArt6":"soul10","arrayArt1":"array2","arrayArt2":"array4","arrayArt3":"array6","arrayArt4":"array7","arrayArt5":"array9","arrayArt6":"array10","pillArt1":"pill2","pillArt2":"pill4","pillArt3":"pill6","pillArt4":"pill7","pillArt5":"pill9","pillArt6":"pill10","beastArt1":"beast2","beastArt2":"beast4","beastArt3":"beast6","beastArt4":"beast7","beastArt5":"beast9","beastArt6":"beast10","buddhaArt1":"buddha2","buddhaArt2":"buddha4","buddhaArt3":"buddha6","buddhaArt4":"buddha7","buddhaArt5":"buddha9","buddhaArt6":"buddha10","chaosArt1":"chaos2","chaosArt2":"chaos4","chaosArt3":"chaos6","chaosArt4":"chaos7","chaosArt5":"chaos9","chaosArt6":"chaos10"};
// Canonical catalogue construction moved intact into a synchronous factory.
function buildScrolls(){
// These explicit IDs are persistent save references. A title may change without
// changing its ID. Attribute names match the central character stat calculator.
const paths = {
  sword: [
    [1, 'Dẫn Khí Quyết', 'heart', 'moc', {rate:.035, mana:.025}, 'Điều hơi thở cho chân khí về đan điền, mở đầu buổi tĩnh tọa.', 'Bản chép trên giấy dó mà người giữ cổng Thanh Vân Thôn trao cho khách nhập đạo.'],
    [2, 'Thanh Phong Kiếm Quyết', 'attack', 'phong', {speed:.04, crit:.012}, 'Lấy bước chân đón gió làm đà cho mũi kiếm, thích hợp ra đòn sớm.', 'Một kiếm khách bán ô để lại khẩu quyết trên cán trúc.'],
    [3, 'Kiếm Ý Tàng Phong', 'soul', 'kim', {crit:.025, mana:.035}, 'Thu thần vào sống kiếm để nhìn ra sơ hở trong thế thủ.', 'Đệ tử Kiếm Lư khắc từng nét lên vỏ kiếm cùn.'],
    [4, 'Lôi Đình Kiếm Pháp', 'attack', 'loi', {pierce:.022, elemental:.031}, 'Dẫn lôi kình qua mũi kiếm, tăng sức nặng của những đòn xuyên giáp.', 'Bản gốc cháy mất nửa trang sau trận sét trên đỉnh Lôi Trì.'],
    [5, 'Thanh Vân Tâm Kinh', 'training', 'phong', {rate:.075, speed:.025}, 'Điều tức theo mây bay để giữ nhịp hấp thu linh khí ngay khi luyện bộ.', 'Tổ sư Thanh Vân viết khi trông mây đọng sau cửa đá.'],
    [6, 'Tuyết Tuyến Nhất Kiếm', 'secret', 'bang', {atk:.045, crit:.028}, 'Dồn kiếm ý lên một đường mảnh như sợi tuyết, chuyên đánh vào chỗ hiểm.', 'Trên vách Băng Khê chỉ còn một đường kiếm ngang và bốn chữ chỉ pháp.'],
    [7, 'Lưu Vân Bộ', 'move', 'phong', {dodge:.029, speed:.065}, 'Đổi chân theo bóng mây để vừa tránh đòn vừa giữ nhịp xuất kiếm.', 'Nữ kiếm tu họ Lâm ghi lại bộ pháp lúc dẫn đoàn vượt ba cửa ải.'],
    [8, 'Thanh Vân Kiếm Kinh', 'heart', 'kim', {atk:.08, pierce:.025}, 'Nén kiếm khí qua nhiều vòng hô hấp để lưỡi kiếm bén hơn khi chạm giáp.', 'Chính bản nằm trong bao kiếm xanh của thủ lĩnh Trúc Hải.'],
    [9, 'Vạn Kiếm Quy Tông', 'attack', 'kim', {crit:.037, pierce:.03, speed:.025}, 'Hợp nhiều đường kiếm về một điểm, phối hợp tốc độ, bạo kích và phá giáp.', 'Đồ hình hoàn chỉnh hiện ra khi chồng hai trang kiếm phổ ngược sáng.'],
    [10, 'Trảm Thiên Kiếm Quyết', 'legacy', 'space', {atk:.11, pierce:.034}, 'Đo khoảng trống giữa hai thế thủ rồi tung nhát chém xuyên qua.', 'Di bút cuối đời của Thanh Vân Kiếm Tôn, niêm trong một hộp kiếm rỗng.'],
  ],
  body: [
    [1, 'Thiết Cốt Công', 'body', 'kim', {def:.055, hp:.02}, 'Rèn gân cốt để chịu đòn trực diện lâu hơn.', 'Thợ rèn trấn Đông dạy lại phép hô hấp khi quai búa.'],
    [2, 'Thạch Bì Chưởng', 'attack', 'tho', {def:.035, atk:.025}, 'Dồn kình ra hai lòng bàn tay, dùng cùng một thế để đỡ và đánh trả.', 'Người đục bậc đá ở chân núi phát hiện dấu chưởng dưới lớp rêu.'],
    [3, 'Hoạt Huyết Chu Thiên', 'training', 'yang', {hp:.06, rate:.035}, 'Vận khí thành vòng chậm, làm khí huyết sung túc qua mỗi buổi luyện.', 'Y quán ven sông còn giữ bản đồ vận huyết vẽ bằng mực son.'],
    [4, 'Kim Cương Luyện Thể Quyết', 'body', 'kim', {def:.08, resist:.012}, 'Dùng ngoại kình làm chắc lớp hộ thể nhằm giảm lực đánh nhận vào.', 'Từng dòng còn đọc được trên chiếc chuông nứt của Kim Cương Tự.'],
    [5, 'Trầm Sơn Thung', 'heart', 'tho', {hp:.07, statusResist:.023}, 'Giữ thế tấn như núi để bảo vệ tâm mạch trước thế khống chế.', 'Bài đầu của những võ sinh nhận giữ cửa ải trong mùa lũ.'],
    [6, 'Long Tượng Bá Thể', 'attack', 'yang', {hp:.075, atk:.045}, 'Phối hơi thở sâu với sức nặng toàn thân để phát kình trong cự ly ngắn.', 'Khắc trên xương vai cự tượng trấn ở Vạn Thú Cốc.'],
    [7, 'Chuyển Nhạc Kình', 'secret', 'tho', {def:.07, pierce:.02}, 'Dẫn lực từ gót chân lên khuỷu tay cho một cú đánh phá thế phòng thủ.', 'Một lão phu khuân đá trao quyển sách để trả nợ ân nhân.'],
    [8, 'Đồng Nhân Quá Hải', 'move', 'thuy', {speed:.06, resist:.02}, 'Đổi tấn giữa dòng xiết, tiến lên mà vẫn giữ được thế chịu đòn.', 'Tám tượng đồng ngoài bến cũ lưu lại tám thế chuyển chân.'],
    [9, 'Bất Diệt Kim Thân', 'body', 'quang', {def:.105, hp:.035, statusResist:.019}, 'Hợp phép dưỡng huyết và tôi cốt, giữ thân pháp vững trước ngoại lực.', 'Bản hợp giải nối chuỗi lời chú trong chuông nứt với hình vận huyết.'],
    [10, 'Hoang Cổ Luyện Thể Kinh', 'legacy', 'tho', {hp:.13, resist:.03}, 'Khai mở sức chịu đựng của nhục thân trước những trận kéo dài.', 'Kim Cương Thượng Nhân dùng tay trần khắc kinh trên thạch trụ.'],
  ],
  spell: [
    [1, 'Tụ Linh Quyết', 'training', 'thuy', {mana:.065, rate:.025}, 'Gom những dòng linh khí mỏng thành nguồn linh lực dùng cho thi pháp.', 'Bản khắc lưu hành trong các trà quán dọc Linh Giang.'],
    [2, 'Hỏa Linh Quyết', 'attack', 'hoa', {elemental:.031, atk:.025}, 'Định hướng nhiệt khí nơi đầu ngón tay để tập trung sức đánh nguyên tố.', 'Văn tự chỉ hiện trên tờ lụa đỏ khi đưa gần đèn dầu.'],
    [3, 'Ngưng Lộ Hoàn Khí', 'heart', 'thuy', {mana:.085, resist:.009}, 'Giữ linh lực thành giọt đọng, củng cố khí hải trước ngoại lực.', 'Pháp sư trông giếng ngọc soạn sau một năm đo sương mai.'],
    [4, 'Huyền Băng Quyết', 'secret', 'bang', {mana:.05, elemental:.026, statusResist:.01}, 'Ổn định hàn khí trong kinh mạch để thi triển phép băng giữa giao tranh.', 'Hàng chữ ngược được sao từ mặt dưới phiến băng ở Hàn Đàm.'],
    [5, 'Lôi Ảnh Bộ', 'move', 'loi', {speed:.08, dodge:.015}, 'Lấy tiếng sấm làm nhịp đổi bước, rời chỗ đứng ngay sau khi kết ấn.', 'Một đồ đệ chạy việc vẽ lại dấu chân của sư phụ bên cột thu lôi.'],
    [6, 'Ngự Lôi Chân Pháp', 'attack', 'loi', {elemental:.039, crit:.015}, 'Gom điện quang vào một pháp ấn để tăng uy lực lúc bộc phát.', 'Ngọc giản thu được trong hốc cây từng bị sét đánh ba lần.'],
    [7, 'Phong Đăng Hộ Quyết', 'support', 'phong', {dodge:.023, mana:.075}, 'Giữ ngọn đèn linh lực chao theo gió, linh hoạt tránh đòn khi còn dư pháp lực.', 'Pháp quyết xuất phát từ đèn dẫn lối của đoàn thuyền vượt Bão Khẩu.'],
    [8, 'Phần Thiên Quyết', 'forbidden', 'hoa', {elemental:.053, atk:.04}, 'Mở rộng luồng hỏa khí để tăng sức phá hủy trong một đợt bộc phát.', 'Trang chót bị nhà chép sách bọc riêng trong lá đồng.'],
    [9, 'Ngũ Hành Thiên Pháp', 'secret', 'moc', {elemental:.048, rate:.035, mana:.045}, 'Ghép vòng sinh khí với pháp ấn để vừa nuôi khí hải vừa tăng uy lực ngũ hành.', 'Năm mảnh vòng tay của pháp sư ghép vừa trang kinh bị khuyết.'],
    [10, 'Huyền Thiên Tạo Hóa Quyết', 'legacy', 'quang', {mana:.125, elemental:.041}, 'Mở rộng khí hải để nuôi pháp thuật nguyên tố qua nhiều lượt.', 'Huyền Thiên Đạo Nhân để lại bản chép trong đài quan tinh.'],
  ],
  demon: [
    [1, 'Huyết Ma Công', 'heart', 'amDark', {leech:.015, hp:.03}, 'Hồi dưỡng khí huyết bằng sinh lực rút ra trong giao chiến.', 'Cuộn da đỏ được tìm thấy dưới nền võ đường bỏ hoang.'],
    [2, 'Huyết Nha Quyết', 'attack', 'amDark', {leech:.019, atk:.025}, 'Thu sát khí vào một đòn cắn xé để vừa công kích vừa hồi sức.', 'Người nhặt củi đổi được mảnh bí phổ từ một tu sĩ bị thương.'],
    [3, 'Nghịch Tức Dẫn Huyết', 'training', 'yin', {rate:.045, leech:.012}, 'Vận nghịch một vòng khí nhỏ để luyện tốc độ hấp thu và dẫn huyết.', 'Bút chú bên lề dặn người đọc phải thở ra ở nét mực cuối.'],
    [4, 'Phệ Linh Ma Quyết', 'secret', 'yin', {leech:.025, mana:.035}, 'Dưỡng khí hải bằng lực hút sinh mệnh, thích hợp cho đợt giao tranh dài.', 'Xuất xứ từ một lò đan tắt lửa dưới chân vực U Minh.'],
    [5, 'Dạ Hành Vô Thanh', 'move', 'amDark', {dodge:.019, crit:.023}, 'Che bước chân trong bóng tối rồi nhắm đúng lúc đối thủ sơ hở.', 'Mật thám Ma Cung từng giấu bản phổ trong đế giày trái.'],
    [6, 'Tu La Huyết Kinh', 'attack', 'hoa', {atk:.075, leech:.022}, 'Dùng huyết khí nuôi sát ý để một lần xuất thủ vừa mạnh vừa bền.', 'Bảy dòng đầu khắc trên chuôi đao của chiến tướng Tu La.'],
    [7, 'Thiên Ma Giải Thể', 'forbidden', 'amDark', {atk:.105, crit:.019}, 'Khai phóng kình lực bị kìm nén để đổi lấy sức công phá bộc phát.', 'Cấm thư đóng bằng chỉ đen, mỗi tờ mang tên của một người từng luyện.'],
    [8, 'Hắc Hà Ma Giáp', 'body', 'yin', {hp:.065, leech:.02, def:.025}, 'Cho huyết khí chạy sát dưới da để vừa chống đòn vừa nuôi thể lực.', 'Các mảnh giáp vớt lên từ Hắc Hà ghép thành sơ đồ kinh mạch.'],
    [9, 'Vạn Ma Quy Nguyên', 'heart', 'amDark', {leech:.04, resist:.018, mana:.035}, 'Luyện ma khí phân tán thành một vòng tuần hoàn bảo vệ khí hải.', 'Lời giải hợp nhất hai bản ma công từng được coi là tương nghịch.'],
    [10, 'Huyết Hải Quy Triều', 'legacy', 'yin', {leech:.042, atk:.08}, 'Dồn lực hút sinh mệnh theo nhịp thủy triều vào từng đòn đánh.', 'Huyết Ma Lão Tổ ghi khẩu quyết lên mặt trong bát sắt của mình.'],
  ],
  soul: [
    [1, 'Ngưng Thần Quyết', 'soul', 'thuy', {mana:.045, statusResist:.014}, 'Thu các tạp niệm về một điểm để giữ vững tinh thần khi gặp khống chế.', 'Đây là bài sao đầu tay của đồng tử giữ đèn ở Hồn Các.'],
    [2, 'Linh Đăng Chiếu Phách', 'attack', 'quang', {mana:.04, pierce:.015}, 'Đưa thần niệm qua đốm sáng nhỏ, nhắm vào khe hở của đối thủ.', 'Một ngọn đèn đá còn cháy bên lăng cổ soi rõ văn tự trên nền.'],
    [3, 'Dưỡng Hồn Kinh', 'training', 'yin', {rate:.05, statusResist:.016}, 'Điều tức trong yên tĩnh để nuôi thần thức và chống nhiễu loạn.', 'Các niên khóa ở Hồn Các truyền nhau bản giấy có mùi trầm nhạt.'],
    [4, 'Trấn Hồn Thuật', 'secret', 'amDark', {elemental:.027, statusResist:.024}, 'Dồn hồn lực vào ấn quyết, vững thần trí khi dùng phép khống chế.', 'Khẩu truyền của những người canh mộ bên ngoài Quỷ Vụ Lâm.'],
    [5, 'Huyễn Ảnh Thân Pháp', 'move', 'space', {dodge:.031, mana:.03}, 'Dời trọng tâm theo bóng phản chiếu, tránh va chạm bằng thần thức.', 'Hình một người bước ra khỏi gương là trang đầu của bí phổ.'],
    [6, 'Thái Hư Luyện Thần Quyết', 'soul', 'space', {mana:.10, statusResist:.024}, 'Nới rộng khoảng tĩnh giữa hai ý niệm để khí hải và thần hồn bền vững.', 'Tản tu Thái Hư viết sau ba mùa gió trên đỉnh núi vắng.'],
    [7, 'Đoạn Mộng Chỉ', 'attack', 'yin', {pierce:.037, crit:.014}, 'Cắt dòng thần niệm của mục tiêu bằng chỉ kình tập trung.', 'Chỉ phổ được tìm trong gối gỗ của một vị y sư chuyên chữa ác mộng.'],
    [8, 'Nhiếp Hồn Linh Âm', 'support', 'amDark', {mana:.07, elemental:.035}, 'Giữ tiếng chuông ngân trong thần thức để tiếp lực cho pháp thuật.', 'Mười hai chuông nhỏ trong Hồi Âm Động lưu lời truyền này.'],
    [9, 'Bất Diệt Thần Hồn Kinh', 'heart', 'quang', {statusResist:.055, resist:.026}, 'Hợp hồn lực và hồn phòng thành một vành bảo hộ quanh tâm thức.', 'Hai nửa ngọc bội của huynh đệ Hồn Các hợp lại mới đọc được đủ văn.'],
    [10, 'Thái Hư Hoàn Phách', 'legacy', 'space', {mana:.115, statusResist:.046}, 'Thu thần thức trở về sau mỗi lần thi pháp để duy trì hồn lực.', 'Thái Hư Hồn Tôn dùng chính tiếng vọng của mình để lưu kinh trong hang.'],
  ],
  array: [
    [1, 'Bố Kỳ Dẫn Khí', 'training', 'tho', {rate:.035, def:.03}, 'Mượn vị trí bốn lá cờ nhỏ để dẫn linh khí qua chỗ ngồi.', 'Một kỳ thủ ven đường vẽ trận đầu tiên trên bàn cờ đất.'],
    [2, 'Tứ Trụ Hộ Sơn', 'secret', 'tho', {def:.06, resist:.01}, 'Lấy bốn trụ đá làm thế tựa cho trận phòng thủ.', 'Bốn chân cột ngoài sơn môn còn nguyên dấu đục dạy khoảng cách đặt trận.'],
    [3, 'Thính Phong Trận Đồ', 'support', 'phong', {dodge:.017, rate:.045}, 'Nhận luồng gió lạc hướng để chọn điểm đặt trận hoặc đổi chỗ.', 'Từng khoảng lặng trên dàn chuông gió là một mắt trận.'],
    [4, 'Hồi Quang Kính Trận', 'attack', 'quang', {elemental:.03, def:.04}, 'Bẻ hướng quang tuyến giữa các mặt gương, vừa thủ vừa rọi vào mục tiêu.', 'Tấm gương cuối cùng của trận bị sứt một góc khi trấn yêu.'],
    [5, 'Tinh Bàn Thủ Tâm', 'heart', 'time', {mana:.075, def:.045}, 'Giữ trận nhãn theo đường dịch của tinh tú để tiết kiệm sức chống đỡ.', 'Các đồng nhân trên đài cổ mang theo từng mảnh tinh bàn.'],
    [6, 'Bát Môn Tỏa Linh', 'secret', 'kim', {statusResist:.032, pierce:.018}, 'Khép các cửa trận quanh mục tiêu rồi dồn kình qua cửa để hở.', 'Mặt sau khóa đồng ở Hắc Thạch Quan ghi tám lần đổi cửa.'],
    [7, 'Cửu Cung Hoán Vị', 'move', 'space', {speed:.06, dodge:.027}, 'Bước giữa các tâm ô để lách qua đường tấn công mà vẫn giữ trận hình.', 'Người bảo quản cửu cung đồ vô tình tìm ra cách đọc từ chín vết đế giày.'],
    [8, 'Địa Mạch Bàn Long', 'body', 'tho', {hp:.08, def:.045}, 'Nối chân khí với địa mạch dưới chân trận để củng cố nhục thân.', 'Một con rồng đá chầu dưới bậc thềm giữ nguyên đồ hình cuộn mình.'],
    [9, 'Tinh Hà Liên Trận', 'support', 'quang', {mana:.065, resist:.025, elemental:.019}, 'Nối những trận nhỏ thành dải sáng liên tục để chia áp lực công thủ.', 'Chỉ khi đặt hai đồ hình cạnh nhau mới nối đủ điểm sao qua mép giấy.'],
    [10, 'Thiên Cơ Vạn Tượng Đồ', 'legacy', 'time', {def:.115, elemental:.037}, 'Lấy những thời điểm đối thủ đổi thế làm mốc cho trận lực công thủ.', 'Thiên Cơ Trận Tôn phác trận đồ trên những vòng đồng quay lồng nhau.'],
  ],
  pill: [
    [1, 'Bách Thảo Thổ Nạp', 'training', 'moc', {rate:.045, hp:.02}, 'Theo mùi dược thảo để hít thở đều và nuôi khí huyết.', 'Người hái thuốc vẽ chu kỳ nở hoa dọc theo mép quyển kinh.'],
    [2, 'Thanh Mộc Dưỡng Sinh Quyết', 'support', 'moc', {hp:.065, mana:.025}, 'Dẫn sinh khí qua các huyệt bàn tay, bồi dưỡng thể lực và khí hải.', 'Bản gỗ treo trên xà nhà thuốc, cạnh những bó trần bì hong khô.'],
    [3, 'Thủ Lô Tâm Pháp', 'heart', 'hoa', {rate:.06, statusResist:.012}, 'Giữ nhịp điều tức không đổi như giữ lửa trong lò.', 'Người trông lò khắc khẩu quyết vào cán quạt sau một đêm mất ngủ.'],
    [4, 'Dược Vụ Hộ Mạch', 'body', 'thuy', {resist:.018, hp:.05}, 'Đưa hơi thuốc dọc kinh mạch để giảm áp lực từ đòn đánh tới.', 'Lương y thôn Cổ Kính ghi phương này trên một cuộn băng vải.'],
    [5, 'Lan Hương Di Ảnh', 'move', 'phong', {speed:.055, mana:.055}, 'Điều khí nhẹ như hương lan để tránh đổ thuốc khi di chuyển.', 'Bước pháp của đoàn dược đồng mang bát thuốc qua cầu tre.'],
    [6, 'Đan Hỏa Chân Quyết', 'attack', 'hoa', {elemental:.036, mana:.055}, 'Chưng cất hỏa lực đến khi đủ cô đặc để dùng trong giao tranh.', 'Ngọn đèn trước từ đường họ Dược dùng loại bấc có thêu pháp quyết.'],
    [7, 'Tố Tâm Giải Chướng', 'soul', 'quang', {statusResist:.042, rate:.035}, 'Gạt bỏ khí tạp quấy nhiễu để trở về nhịp thở thanh tịnh.', 'Những dòng mực xanh được chép khi tẩy uế dược viên sau lũ.'],
    [8, 'Ôn Ngọc Hồi Nguyên', 'support', 'yang', {hp:.055, resist:.017, mana:.03}, 'Truyền hơi ấm qua ngọc để bảo vệ khí hải khi linh lực suy kiệt.', 'Viên ngọc sưởi thuốc mà Dược Cốc lưu truyền có khắc hình ba mạch khí.'],
    [9, 'Cửu Chuyển Đan Tâm', 'heart', 'moc', {rate:.10, hp:.045, statusResist:.012}, 'Điều khí qua chín vòng, vừa làm sạch mạch vừa nuôi tốc độ tu luyện.', 'Hai chương cổ thư mô tả chín lần đổi lửa và chín lần chuyển hơi thở.'],
    [10, 'Dược Vương Tế Thế Kinh', 'legacy', 'yang', {hp:.115, rate:.072}, 'Củng cố sức sống lâu dài bằng phép vận hành dược khí của Dược Cốc.', 'Dược Vương đặt cuốn kinh trong hòm thuốc đã theo mình suốt mấy đời người.'],
  ],
  beast: [
    [1, 'Thính Thú Điều Tức', 'training', 'moc', {rate:.032, speed:.032}, 'Học nhịp thở của linh thú đang nghỉ để thu khí và sẵn sàng chuyển bước.', 'Người gác rừng chép lại trong những đêm canh thú non.'],
    [2, 'Lang Hồn Trảo Pháp', 'attack', 'kim', {crit:.018, speed:.035}, 'Mượn nhịp săn của sói để ra trảo đúng lúc đối thủ lộ sơ hở.', 'Vết móng trên phiến đá bên suối được thiếu niên nuôi sói đồ lại.'],
    [3, 'Quy Tức Dưỡng Mệnh', 'heart', 'thuy', {hp:.065, resist:.012}, 'Giữ hơi chậm và dài như linh quy để tăng sức chịu đựng.', 'Cụ rùa đá ở hồ Nguyệt Tỉnh mang bản khắc dưới yếm.'],
    [4, 'Linh Lộc Hồi Xuân', 'support', 'moc', {hp:.075, statusResist:.015}, 'Điều hòa sinh khí theo bước chân linh lộc để thần và thân cùng vững.', 'Người hái nhung thấy những đường dẫn khí trên gạc rụng đầu xuân.'],
    [5, 'Ưng Dực Du Không', 'move', 'phong', {speed:.075, pierce:.012}, 'Ước lượng khoảng lao xuống của chim ưng để chọn đường đánh thẳng.', 'Bản đồ luồng gió trong tổ ưng được chuyển thành sơ đồ bộ pháp.'],
    [6, 'Hổ Phách Chấn Sơn', 'attack', 'tho', {atk:.07, crit:.023}, 'Dồn lực theo tiếng hổ gầm, tăng uy thế cho đòn đánh quyết định.', 'Một chiếc nanh hổ trắng giữ nguyên tiếng vọng dưới chân núi.'],
    [7, 'Xà Ảnh Hoán Bì', 'secret', 'yin', {dodge:.031, statusResist:.023}, 'Vặn hông theo động tác rắn lột xác để thoát thế khống chế.', 'Hình thế đầu tiên hiện trên tấm da rắn còn nguyên vẹn ở khe Đá Đen.'],
    [8, 'Hùng Bi Hộ Thể', 'body', 'tho', {hp:.095, def:.036}, 'Mô phỏng thú hồn của gấu lớn, tăng sức chịu đòn khi thủ vững.', 'Vạn Thú Cốc cất giữ tảng đá in đủ hai dấu chân trước.'],
    [9, 'Vạn Linh Đồng Khế', 'soul', 'moc', {mana:.075, speed:.04, resist:.016}, 'Điều hòa nhiều nhịp thú hồn để giữ linh lực mà không mất độ linh hoạt.', 'Hai nửa ấn thú khớp nhau bằng nét khắc hình chim và cá.'],
    [10, 'Bách Thú Quy Sơn Kinh', 'legacy', 'yang', {atk:.08, hp:.085, crit:.015}, 'Hợp sức bền của mãnh thú với bản năng săn mồi vào cùng một thân.', 'Vạn Thú Tôn Giả truyền lại qua những hình thú thêu quanh áo da.'],
  ],
  buddha: [
    [1, 'Tịnh Tâm Phổ', 'heart', 'quang', {statusResist:.021, rate:.02}, 'Niệm hơi thở ra vào để tâm vững trước nhiễu loạn.', 'Sư coi bếp từng chép lời tụng lên ván gỗ bên chạn cơm.'],
    [2, 'Liên Đài Hộ Tâm', 'support', 'quang', {def:.042, statusResist:.014}, 'Kết hộ ấn trước ngực như cánh sen khép lại quanh tim.', 'Tòa sen ở ngôi chùa ven đầm mang dấu tay của người khắc tượng.'],
    [3, 'Độ Ách Kim Cương Chú', 'body', 'kim', {hp:.045, def:.042}, 'Đặt trọng âm của bài chú vào từng bước gồng thân chịu lực.', 'Lời chú cổ còn đọc được trong lớp vôi sau tượng hộ pháp.'],
    [4, 'Phật Quang Chiếu Mạch', 'soul', 'quang', {statusResist:.03, mana:.045}, 'Dùng quang niệm soi dọc kinh mạch để nhận ra dòng khí đang rối.', 'Một hành giả chép lại ánh sáng hắt từ bát đồng lên trần tịnh thất.'],
    [5, 'Liên Hoa Bộ', 'move', 'thuy', {dodge:.026, resist:.011}, 'Đặt chân nhẹ như bước trên lá sen, giảm lực khi né chưa hết đòn.', 'Người lái đò đưa khách qua sen Trường Hồ dạy sáu bước đầu.'],
    [6, 'Sư Tử Hống Tâm Kinh', 'attack', 'yang', {atk:.055, elemental:.027}, 'Gom khí vào tiếng hống rồi phát chưởng theo dư âm.', 'Bài kệ thất truyền được phát hiện trong họng một pho sư tử đá.'],
    [7, 'Đại Bi Bất Động', 'secret', 'tho', {def:.082, statusResist:.026}, 'Trụ tâm giữa giao tranh, giữ thế phòng ngự trước đòn và khống chế.', 'Thư các chùa Nam Sơn lưu một bản mực nhạt bên lề kinh Đại Bi.'],
    [8, 'Minh Kính Vô Trần', 'training', 'quang', {rate:.065, resist:.023}, 'Soi từng tạp niệm như lau gương, dần mài giũa sức chống ngoại lực.', 'Bản khắc tròn được giấu sau tấm gương đồng của phương trượng.'],
    [9, 'Kim Cương Liên Hoa Ấn', 'body', 'kim', {resist:.033, def:.065, statusResist:.019}, 'Kết hợp độ cứng của kim cương với thế khép mở linh hoạt của đài sen.', 'Hai bài kệ trong kinh hộ thể và phổ liên đài có cùng câu kết.'],
    [10, 'Vô Lượng Phật Quang', 'legacy', 'quang', {statusResist:.052, hp:.105}, 'Giữ tâm sáng và sinh lực dồi dào khi giao tranh kéo dài.', 'Một trang bối diệp vô danh lưu lại lời nguyện của cổ tăng trấn sơn.'],
  ],
  chaos: [
    [1, 'Lưỡng Nghi Nội Quan', 'soul', 'yin', {mana:.035, rate:.032}, 'Quan sát hai luồng khí trái chiều để giữ việc tu luyện ổn định.', 'Đường bút trắng trên nửa trang đen chỉ đọc được nhờ ánh trăng.'],
    [2, 'Âm Dương Hợp Chưởng', 'attack', 'yang', {atk:.03, resist:.009, elemental:.013}, 'Dùng âm lực đón đòn, nối dương lực vào lúc hai bàn tay hợp lại.', 'Một cặp chưởng ấn đối nhau còn in trên hai cánh cửa đá.'],
    [3, 'Ngũ Hành Quy Nguyên Kinh', 'training', 'tho', {rate:.06, elemental:.018}, 'Đổi thứ tự vận khí theo vòng tương sinh để luyện cả tốc độ và nguyên lực.', 'Các học giả Quy Nguyên Các ghép bản này từ ngũ sắc thạch.'],
    [4, 'Hư Không Dịch Bộ', 'move', 'space', {dodge:.024, speed:.045}, 'Bước qua phần trống của thế trận, giữ khoảng cách với đối thủ.', 'Bản đồ hành lang các cửa đá thay chỗ chính là đồ phổ bộ pháp.'],
    [5, 'Âm Dương Vô Cực Kinh', 'heart', 'yin', {hp:.032, mana:.065, rate:.028}, 'Luân chuyển khí âm và khí dương để nuôi đồng thời thể lực và khí hải.', 'Hai bản kinh của hai anh em thất lạc được đoàn thương nhân tìm đủ.'],
    [6, 'Tứ Tượng Phản Chiếu', 'secret', 'time', {elemental:.029, pierce:.022}, 'Chớp lấy thời khắc khí tượng đảo chiều để pháp lực xuyên qua màn chắn.', 'Một đồng hồ nước khắc bốn tượng linh thú trên vành miệng.'],
    [7, 'Thái Hư Chân Kinh', 'support', 'space', {mana:.07, dodge:.025, elemental:.01}, 'Tạo khoảng trống trong vòng dẫn khí để vừa né đòn vừa chứa thêm linh lực.', 'Nửa trang kinh ở Thái Hư Các được cố ý để trắng.'],
    [8, 'Nghịch Luân Đoạt Tức', 'forbidden', 'time', {speed:.075, leech:.018, crit:.009}, 'Phát kình vào khe ngắt giữa hai nhịp tim để giành lại sinh lực.', 'Hình bánh xe quay ngược trên lưng tiểu tượng chính là khóa đọc bản kinh.'],
    [9, 'Hỗn Độn Quy Nguyên Quyết', 'heart', 'chaos', {rate:.08, elemental:.033, resist:.014}, 'Gộp khí ngũ hành và hai nghi về một vòng để dưỡng sức thi pháp.', 'Văn tự xuất hiện ở phần giao nhau của trang đen và trang trắng.'],
    [10, 'Vô Danh Khai Thiên Thư', 'legacy', 'chaos', {elemental:.049, mana:.08, pierce:.014}, 'Dẫn hỗn khí qua khe đầu tiên của pháp ấn để phá lớp giáp và phát phép.', 'Vô Danh Cổ Tu cất thiên thư trong chiếc hộp có nắp khắc bầu trời sơ khai.'],
  ],
};

// Book number controls its learning tier and acquisition route. The first two
// sword books are the guaranteed beginner introductions; no school is mandatory.
const grades = [0, 0, 1, 1, 2, 2, 3, 3, 4, 5];
const stages = [0, 5, 5, 6, 9, 10, 13, 14, 15, 17];
const sources = ['shop', 'hunt', 'shop', 'hunt', 'shop', 'hunt', 'boss', 'boss', 'fusion', 'legacy'];
const arts = {2:1, 4:2, 6:3, 7:4, 9:5, 10:6};
const naturalAffinity = {spell4:'thuy', beast4:'moc', buddha3:'kim', array4:'hoa', body5:'tho'};

const SCROLLS = Object.freeze(Object.fromEntries(
  Object.entries(paths).flatMap(([path, books]) => books.map(
    ([number, name, kind, element, bonus, desc, lore]) => {
      const id = path + number;
      const source = path === 'sword' && number <= 2 ? 'starter' : sources[number - 1];
      return [id, Object.freeze({
        id, name, desc, lore, path, kind, element, bonus: Object.freeze(bonus),
        grade: grades[number - 1], stage: stages[number - 1], source,
        spell: arts[number] ? path + 'Art' + arts[number] : null,
        root: naturalAffinity[id] || null, physique: null,
      })];
    }
  ))
));

return {SCROLLS};
}
let state=0;
export let SCROLLS=deferredObject(CATALOG_IDS.SCROLLS,()=>materializeScrolls().SCROLLS);
const tables={SCROLLS};
export function materializeScrolls(){
 if(state===2)return tables;if(state===1)throw Error('Recursive scrolls catalog');state=1;
 try{const built=buildScrolls();
 for(const name of Object.keys(tables)){const keys=Object.keys(built[name]),expected=CATALOG_IDS[name];if(keys.length!==expected.length||keys.some((id,i)=>id!==expected[i]))throw Error('Catalogue metadata is stale: '+name);}
 SCROLLS=tables.SCROLLS=built.SCROLLS;state=2;return tables;
 }catch(error){state=0;throw error}
}
export const scrollsMaterialized=()=>state===2;
