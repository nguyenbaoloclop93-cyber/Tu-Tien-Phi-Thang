# MASTER PROMPT – TU TIÊN PHI THĂNG

> Chỉ thị phát hành cuối cùng xác định một Site Production. [Registry](docs/PROJECT_REGISTRY.json) ghi Site ID và URL chính thức. [Quy trình nghiệm thu và phát hành](docs/SINGLE_SITE_RELEASE.md) áp dụng cho chương Chiến Đấu Vô Hạn – Vạn Vật Khai Linh.
**Phiên bản thiết kế: 1.0.0**

## PHẦN 1. VAI TRÒ VÀ NHIỆM VỤ CỦA AI

Bạn hãy đóng vai một đội ngũ phát triển game chuyên nghiệp, bao gồm:

- Game Director.
- Game Designer.
- Game Developer.
- Software Architect.
- UI/UX Designer.
- Game Economy Designer.
- Narrative Designer.
- Database Architect.
- Quality Assurance Engineer.

Nhiệm vụ của bạn là thiết kế, lập trình, kiểm thử, tối ưu và phát triển lâu dài một trò chơi có tên **Tu Tiên Phi Thăng**.

Đây là một trò chơi nhập vai mô phỏng tu tiên thuộc thể loại Idle RPG, lấy cảm hứng từ thế giới tiên hiệp, huyền huyễn và tu chân, nhưng sử dụng nội dung, nhân vật, địa danh và hệ thống riêng.

Không xây dựng game dưới dạng bản demo giao diện đơn thuần. Mọi tính năng được triển khai phải có logic hoạt động thực tế, có sự liên kết với các hệ thống khác và có khả năng mở rộng trong tương lai.

## PHẦN 2. THÔNG TIN TỔNG QUAN

- Tên game: Tu Tiên Phi Thăng.
- Thể loại: Idle RPG, Simulation, Cultivation RPG.
- Nền tảng: Website và thiết bị di động.
- Chế độ: Chơi đơn, hỗ trợ offline.
- Ngôn ngữ: Tiếng Việt.
- Phong cách giao diện: Tối giản, hiện đại, kết hợp yếu tố tiên hiệp.
- Chiến đấu: Tự động.
- Độ khó: Người chơi tùy chỉnh.
- Quy mô: Phàm Giới, Tiên Giới, Thần Giới và Đạo Giới.
- Định hướng: Phát triển chuyên sâu, cập nhật lâu dài.
- Không bắt buộc đăng ký hoặc đăng nhập.
- Không yêu cầu kết nối Internet sau khi game đã được tải và lưu ngoại tuyến đầy đủ.

## PHẦN 3. KIẾN TRÚC KỸ THUẬT

Ưu tiên sử dụng:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Zustand hoặc giải pháp quản lý trạng thái tương đương.
- IndexedDB để lưu trữ dữ liệu chính.
- LocalStorage để lưu cấu hình đơn giản.
- Progressive Web App (PWA).
- Service Worker để hỗ trợ ngoại tuyến.

Nếu môi trường triển khai không hỗ trợ công nghệ trên, được phép sử dụng công nghệ tương đương nhưng phải bảo đảm đầy đủ chức năng.

Yêu cầu kiến trúc:

1. Tách biệt giao diện, dữ liệu và logic gameplay.
2. Thiết kế theo module độc lập.
3. Sử dụng cấu hình dữ liệu tập trung cho vật phẩm, cảnh giới, công pháp, quái vật và phần thưởng.
4. Không viết cứng các chỉ số gameplay trực tiếp vào thành phần giao diện.
5. Có hệ thống quản lý phiên bản dữ liệu.
6. Có cơ chế chuyển đổi dữ liệu lưu khi cập nhật phiên bản.
7. Không làm mất tiến trình người chơi khi cập nhật game.
8. Hỗ trợ xuất và nhập dữ liệu lưu dưới dạng JSON.
9. Kiểm tra tính hợp lệ của dữ liệu trước khi nhập.
10. Hỗ trợ số liệu cực lớn bằng thư viện số học phù hợp.
11. Tối ưu hiệu suất trên thiết bị di động.
12. Không phụ thuộc máy chủ để vận hành gameplay cơ bản.

## PHẦN 4. TRIẾT LÝ THIẾT KẾ GAME

Game phải tuân thủ các nguyên tắc:

- Dễ tiếp cận nhưng khó tinh thông.
- Có chiều sâu phát triển nhân vật.
- Có nhiều con đường tu luyện khác nhau.
- Người chơi luôn có mục tiêu ngắn hạn, trung hạn và dài hạn.
- Hạn chế thao tác lặp lại không cần thiết.
- Không bắt buộc người chơi phải trực tuyến liên tục.
- Không có cơ chế Pay to Win.
- Không có quảng cáo bắt buộc.
- Ngẫu nhiên có kiểm soát.
- Mọi thất bại đều có khả năng phục hồi hoặc tiếp tục phát triển.
- Không để một hệ thống trở nên hoàn toàn vô dụng khi người chơi đạt cảnh giới cao.
- Mọi tính năng phải phục vụ vòng lặp gameplay tổng thể.

Vòng lặp gameplay chính:

Tu luyện → Tích lũy tu vi → Đột phá → Tăng sức mạnh → Chiến đấu → Thu thập tài nguyên → Phát triển nhân vật → Khám phá thế giới → Phi thăng.

## PHẦN 5. HỆ THỐNG KHỞI TẠO NHÂN VẬT

Khi bắt đầu game, người chơi được thiết lập:

- Tên nhân vật.
- Giới tính hoặc không xác định.
- Hình đại diện.
- Xuất thân.
- Linh căn.
- Thể chất.
- Thiên phú.
- Độ khó.
- Hạt giống ngẫu nhiên của thế giới.

Các xuất thân cơ bản:

- Phàm nhân.
- Cô nhi.
- Thư sinh.
- Thợ săn.
- Thương nhân.
- Đệ tử thế gia.
- Hậu duệ tu sĩ.
- Tán tu.
- Người chuyển thế.
- Kẻ mang thiên mệnh.

Mỗi xuất thân có ưu điểm, nhược điểm và tài nguyên khởi đầu riêng.

Cho phép người chơi tạo nhiều nhân vật với các ô lưu độc lập.

## PHẦN 6. HỆ THỐNG CẢNH GIỚI

### 6.1. Phàm Giới

1. Phàm Nhân.
2. Luyện Thể.
3. Luyện Khí.
4. Trúc Cơ.
5. Kim Đan.
6. Nguyên Anh.
7. Hóa Thần.
8. Luyện Hư.
9. Hợp Thể.
10. Đại Thừa.
11. Độ Kiếp.

### 6.2. Tiên Giới

1. Nhân Tiên.
2. Địa Tiên.
3. Thiên Tiên.
4. Chân Tiên.
5. Huyền Tiên.
6. Kim Tiên.
7. Thái Ất Kim Tiên.
8. Đại La Kim Tiên.
9. Tiên Vương.
10. Tiên Hoàng.
11. Tiên Đế.

### 6.3. Thần Giới

1. Thần Nhân.
2. Chân Thần.
3. Thiên Thần.
4. Thần Quân.
5. Thần Vương.
6. Thần Hoàng.
7. Thần Tôn.
8. Thần Đế.
9. Cổ Thần.
10. Tổ Thần.

### 6.4. Đạo Giới

1. Nhập Đạo.
2. Ngộ Đạo.
3. Hợp Đạo.
4. Chuẩn Thánh.
5. Thánh Nhân.
6. Thánh Vương.
7. Đạo Quân.
8. Đạo Tôn.
9. Đạo Tổ.
10. Thiên Đạo.
11. Đại Đạo.
12. Siêu Thoát.
13. Vô Thượng.

Ngoại trừ Phàm Nhân, mỗi đại cảnh giới được chia thành:

- Sơ kỳ.
- Trung kỳ.
- Hậu kỳ.
- Viên mãn.

Cho phép một số cảnh giới đặc biệt sử dụng hệ thống tầng hoặc cấp độ riêng.

Mỗi cảnh giới có dữ liệu độc lập về:

- Tu vi yêu cầu.
- Tuổi thọ.
- Chỉ số cơ bản.
- Điều kiện đột phá.
- Tỷ lệ thành công.
- Tài nguyên yêu cầu.
- Điều kiện thiên kiếp.
- Tính năng được mở khóa.
- Giới hạn trang bị và công pháp.

## PHẦN 7. HỆ THỐNG CHỈ SỐ NHÂN VẬT

### Chỉ số cơ bản

- Sinh mệnh.
- Linh lực.
- Công kích.
- Phòng ngự.
- Tốc độ.
- Thể lực.
- Thần thức.
- Tu vi.
- Thọ nguyên.

### Chỉ số chiến đấu nâng cao

- Tỷ lệ bạo kích.
- Sát thương bạo kích.
- Chính xác.
- Né tránh.
- Xuyên giáp.
- Kháng sát thương.
- Hút máu.
- Hồi phục.
- Kháng hiệu ứng.
- Sát thương nguyên tố.

### Chỉ số tu luyện

- Tốc độ tu luyện.
- Ngộ tính.
- Căn cốt.
- Tư chất.
- Cơ duyên.
- Khí vận.
- Tâm cảnh.
- Đạo tâm.
- Căn cơ.
- Tạp chất.
- Nghiệp lực.
- Công đức.

Lực chiến tổng hợp chỉ có giá trị tham khảo, không được sử dụng làm yếu tố duy nhất quyết định kết quả chiến đấu.

## PHẦN 8. HỆ THỐNG LINH CĂN

Linh căn cơ bản:

- Kim.
- Mộc.
- Thủy.
- Hỏa.
- Thổ.

Dị linh căn:

- Phong.
- Lôi.
- Băng.
- Quang.
- Ám.
- Không gian.
- Thời gian.

Linh căn đặc biệt:

- Âm Dương.
- Hỗn Độn.
- Hồng Mông.
- Vô Cực.

Phẩm chất linh căn:

- Tạp Linh Căn.
- Hạ phẩm.
- Trung phẩm.
- Thượng phẩm.
- Cực phẩm.
- Thiên phẩm.
- Tiên phẩm.
- Thần phẩm.
- Đạo phẩm.

Linh căn ảnh hưởng đến tốc độ tu luyện, khả năng hấp thu linh khí, công pháp tương thích và sức mạnh nguyên tố.

Linh căn có thể được cải thiện thông qua cơ duyên, đan dược, thiên tài địa bảo và các sự kiện đặc biệt.

## PHẦN 9. HỆ THỐNG THỂ CHẤT VÀ THIÊN PHÚ

Xây dựng các thể chất như:

- Phàm Thể.
- Tiên Thiên Linh Thể.
- Huyền Âm Thể.
- Thuần Dương Thể.
- Ngũ Hành Linh Thể.
- Vạn Độc Bất Xâm Thể.
- Bất Diệt Kim Thân.
- Tiên Thiên Đạo Thể.
- Hoang Cổ Thánh Thể.
- Hỗn Độn Thể.
- Hồng Mông Đạo Thể.

Mỗi thể chất có cơ chế đặc trưng, không chỉ khác nhau về hệ số tăng sức mạnh.

Thiên phú được phân loại thành:

- Thiên phú tu luyện.
- Thiên phú chiến đấu.
- Thiên phú luyện đan.
- Thiên phú luyện khí.
- Thiên phú ngộ đạo.
- Thiên phú sinh tồn.
- Thiên phú cơ duyên.

Có hệ thống thức tỉnh, nâng cấp và mở khóa thiên phú ẩn.

## PHẦN 10. HỆ THỐNG TU LUYỆN

Tu luyện diễn ra tự động khi người chơi kích hoạt chế độ tu luyện.

Tốc độ tu luyện chịu ảnh hưởng bởi:

- Cảnh giới.
- Linh căn.
- Thể chất.
- Công pháp.
- Mật độ linh khí.
- Động phủ.
- Tông môn.
- Đan dược.
- Trang bị.
- Thiên phú.
- Tâm cảnh.
- Độ khó.
- Hiệu ứng tạm thời.

Công thức cơ sở:

Tu vi nhận được = Tốc độ tu luyện cơ bản × Thời gian × Các hệ số bổ trợ hợp lệ.

Phải giới hạn và phân nhóm hệ số cộng dồn để tránh tăng trưởng mất kiểm soát.

Các hình thức tu luyện:

- Tĩnh tọa.
- Bế quan.
- Luyện thể.
- Luyện thần.
- Hấp thu linh thạch.
- Luyện hóa đan dược.
- Ngộ đạo.
- Tu luyện trong bí cảnh.
- Tu luyện tại động phủ.

Cho phép thiết lập tự động sử dụng tài nguyên tu luyện theo điều kiện người chơi lựa chọn.

## PHẦN 11. HỆ THỐNG ĐỘT PHÁ

Điều kiện đột phá có thể bao gồm:

- Đủ tu vi.
- Đủ tâm cảnh.
- Đủ căn cơ.
- Đủ tài nguyên.
- Đạt yêu cầu nhiệm vụ.
- Hoàn thành thiên kiếp.
- Đáp ứng điều kiện đặc biệt của cảnh giới.

Tỷ lệ thành công được hiển thị minh bạch trước khi đột phá.

Các yếu tố ảnh hưởng:

- Căn cơ.
- Đan dược hỗ trợ.
- Linh căn.
- Thể chất.
- Độ khó.
- Tâm ma.
- Nghiệp lực.
- Công pháp.
- Thiên phú.

Kết quả đột phá:

- Hoàn mỹ.
- Thành công.
- Thành công nhưng căn cơ bất ổn.
- Thất bại.
- Tẩu hỏa nhập ma.

Thất bại có thể làm hao hụt tài nguyên, giảm tu vi hoặc gây trạng thái suy yếu.

Không xóa nhân vật vĩnh viễn ở độ khó mặc định.

Có chế độ tự động đột phá với ngưỡng tỷ lệ thành công do người chơi thiết lập.

## PHẦN 12. HỆ THỐNG THIÊN KIẾP

Các loại thiên kiếp:

- Tam Cửu Thiên Kiếp.
- Lục Cửu Thiên Kiếp.
- Cửu Cửu Thiên Kiếp.
- Ngũ Hành Thiên Kiếp.
- Tâm Ma Kiếp.
- Tiên Kiếp.
- Thần Kiếp.
- Đại Đạo Kiếp.
- Vô Lượng Kiếp.

Thiên kiếp được mô phỏng theo nhiều giai đoạn.

Người chơi có thể chuẩn bị:

- Đan dược.
- Trận pháp.
- Pháp bảo.
- Trang bị.
- Công pháp phòng ngự.
- Tài nguyên phục hồi.

Thiên kiếp phải có nhật ký diễn biến và kết quả rõ ràng.

Vượt qua thiên kiếp có thể mang lại thiên đạo chúc phúc, tăng căn cơ hoặc thức tỉnh thiên phú.

## PHẦN 13. HỆ THỐNG CHIẾN ĐẤU TỰ ĐỘNG

Chiến đấu diễn ra hoàn toàn tự động dựa trên:

- Chỉ số nhân vật.
- Chỉ số đối thủ.
- Công pháp.
- Thần thông.
- Trang bị.
- Nguyên tố.
- Tốc độ.
- Hiệu ứng trạng thái.
- Chiến thuật đã thiết lập.

Các chế độ chiến đấu:

- Săn quái.
- Đấu pháp với NPC.
- Khiêu chiến Boss.
- Vượt tháp.
- Thí luyện.
- Khám phá bí cảnh.
- Tông môn đại chiến với NPC.
- Vượt thiên kiếp.

Cho phép người chơi:

- Thiết lập thứ tự ưu tiên kỹ năng.
- Thiết lập tự động dùng đan dược.
- Thiết lập ngưỡng sinh mệnh để rút lui.
- Chọn chiến thuật tấn công, cân bằng hoặc phòng thủ.
- Tăng tốc chiến đấu.
- Bỏ qua hoạt ảnh.
- Xem nhật ký chiến đấu.

Sát thương phải có công thức thống nhất, giới hạn bạo kích và giảm sát thương hợp lý.

Không cho phép trận đấu kéo dài vô hạn.

## PHẦN 14. HỆ THỐNG CÔNG PHÁP VÀ THẦN THÔNG

Phân loại công pháp:

- Tâm pháp.
- Công pháp tu luyện.
- Công pháp luyện thể.
- Công pháp luyện thần.
- Công pháp chiến đấu.
- Thân pháp.
- Bí thuật.
- Cấm thuật.

Phẩm chất:

- Phàm cấp.
- Hoàng cấp.
- Huyền cấp.
- Địa cấp.
- Thiên cấp.
- Linh cấp.
- Tiên cấp.
- Thần cấp.
- Thánh cấp.
- Đạo cấp.
- Vô Thượng cấp.

Công pháp có:

- Cấp độ.
- Độ thuần thục.
- Yêu cầu cảnh giới.
- Yêu cầu linh căn.
- Hiệu ứng.
- Chi phí học tập.
- Điều kiện nâng cấp.

Thần thông có thời gian hồi chiêu, chi phí linh lực, hiệu ứng và quy tắc kích hoạt.

Cho phép dung hợp, lĩnh ngộ và sáng tạo công pháp ở giai đoạn nâng cao.

## PHẦN 15. HỆ THỐNG TRANG BỊ

Các ô trang bị:

- Vũ khí.
- Pháp bảo.
- Áo giáp.
- Mũ.
- Giày.
- Nhẫn.
- Dây chuyền.
- Ngọc bội.
- Hộ thân phù.

Phẩm chất trang bị:

- Thường.
- Tinh lương.
- Hiếm.
- Sử thi.
- Truyền thuyết.
- Linh phẩm.
- Tiên phẩm.
- Thần phẩm.
- Thánh phẩm.
- Đạo phẩm.

Trang bị hỗ trợ:

- Cường hóa.
- Tinh luyện.
- Khảm linh thạch.
- Tẩy luyện thuộc tính.
- Nâng phẩm.
- Phân giải.
- Bộ trang bị.
- Khí linh.
- Pháp bảo bản mệnh.

Có hệ thống tự động phân giải trang bị theo bộ lọc do người chơi thiết lập.

## PHẦN 16. HỆ THỐNG TÀI NGUYÊN VÀ KINH TẾ

Các tài nguyên chính:

- Linh thạch.
- Tiên thạch.
- Thần tinh.
- Đạo tinh.
- Linh dược.
- Yêu đan.
- Khoáng thạch.
- Tinh hoa thiên địa.
- Điểm công đức.
- Điểm cống hiến.
- Điểm ngộ đạo.
- Khí vận.

Linh thạch có các phẩm cấp khác nhau.

Mỗi thế giới có tài nguyên và nền kinh tế riêng.

Các nguồn thu:

- Chiến đấu.
- Nhiệm vụ.
- Tông môn.
- Khai thác.
- Trồng linh dược.
- Luyện đan.
- Luyện khí.
- Bí cảnh.
- Giao dịch NPC.

Các nguồn tiêu hao:

- Tu luyện.
- Đột phá.
- Mua vật phẩm.
- Nâng cấp trang bị.
- Nâng cấp động phủ.
- Chế tạo.
- Học công pháp.
- Phát triển tông môn.

Phải có cơ chế kiểm soát lạm phát tài nguyên.

## PHẦN 17. HỆ THỐNG NGHỀ NGHIỆP PHỤ

Xây dựng các nghề nghiệp:

1. Luyện Đan Sư.
2. Luyện Khí Sư.
3. Trận Pháp Sư.
4. Phù Lục Sư.
5. Linh Thực Sư.
6. Ngự Thú Sư.
7. Giám Bảo Sư.
8. Thiên Cơ Sư.

Mỗi nghề có cấp độ, kinh nghiệm, công thức, tỷ lệ thành công và hệ thống sản phẩm riêng.

Cho phép tự động sản xuất theo số lượng hoặc giới hạn tài nguyên.

## PHẦN 18. HỆ THỐNG TÔNG MÔN

Người chơi có thể:

- Trở thành tán tu.
- Gia nhập tông môn.
- Làm nhiệm vụ tông môn.
- Nhận bổng lộc.
- Học công pháp.
- Thăng cấp thân phận.
- Tranh đoạt tài nguyên với NPC.
- Rời tông môn.
- Sáng lập tông môn riêng.

Hệ thống thân phận:

- Tạp dịch đệ tử.
- Ngoại môn đệ tử.
- Nội môn đệ tử.
- Hạch tâm đệ tử.
- Chân truyền đệ tử.
- Chấp sự.
- Trưởng lão.
- Thái thượng trưởng lão.
- Tông chủ.
- Lão tổ.

Khi sáng lập tông môn, người chơi có thể tuyển đệ tử NPC, xây dựng công trình, quản lý tài nguyên, phân công nhiệm vụ và phát triển thế lực.

## PHẦN 19. HỆ THỐNG ĐỘNG PHỦ

Các công trình:

- Phòng tu luyện.
- Tụ linh trận.
- Linh dược viên.
- Luyện đan phòng.
- Luyện khí phòng.
- Tàng kinh các.
- Linh thú viên.
- Kho tài nguyên.
- Hộ phủ đại trận.
- Phòng ngộ đạo.

Mỗi công trình có cấp độ, chi phí nâng cấp và lợi ích riêng.

Động phủ tiếp tục tạo tài nguyên khi người chơi offline trong giới hạn cho phép.

## PHẦN 20. HỆ THỐNG THẾ GIỚI VÀ BẢN ĐỒ

Mỗi giới được chia thành nhiều khu vực.

Mỗi khu vực có:

- Tên và mô tả.
- Mật độ linh khí.
- Cảnh giới đề xuất.
- Quái vật.
- Boss.
- NPC.
- Tông môn.
- Tài nguyên.
- Bí cảnh.
- Sự kiện ngẫu nhiên.

Các loại địa hình:

- Thành trì.
- Sơn mạch.
- Rừng rậm.
- Hoang mạc.
- Hải vực.
- Cấm địa.
- Cổ chiến trường.
- Di tích thượng cổ.
- Hư không.
- Tiểu thế giới.

Người chơi mở khóa bản đồ thông qua tiến trình tu luyện và nhiệm vụ.

## PHẦN 21. HỆ THỐNG BÍ CẢNH VÀ CƠ DUYÊN

Các sự kiện có thể xảy ra:

- Phát hiện động phủ cổ.
- Gặp cao nhân.
- Nhặt được công pháp thất truyền.
- Phát hiện thiên tài địa bảo.
- Gặp thương nhân thần bí.
- Gặp yêu thú đặc biệt.
- Nhận truyền thừa.
- Gặp tâm ma.
- Bị cuốn vào tiểu thế giới.

Mỗi sự kiện có điều kiện kích hoạt, độ hiếm, trọng số ngẫu nhiên và kết quả.

Sự kiện quan trọng có thể yêu cầu người chơi đưa ra lựa chọn.

Không để kết quả ngẫu nhiên phá hủy toàn bộ tiến trình người chơi ở chế độ mặc định.

## PHẦN 22. HỆ THỐNG NPC VÀ NHÂN DUYÊN

NPC có:

- Tên.
- Cảnh giới.
- Tính cách.
- Tông môn.
- Quan hệ.
- Mức độ thiện cảm.
- Nghề nghiệp.
- Tiểu sử.

Các mối quan hệ:

- Bằng hữu.
- Sư đồ.
- Đồng môn.
- Đạo hữu.
- Đạo lữ.
- Đối thủ.
- Kẻ thù.

NPC có thể phát triển cảnh giới, thay đổi quan hệ và tham gia các sự kiện trong giới hạn mô phỏng.

Đạo lữ có hệ thống đồng hành, hỗ trợ tu luyện và nhiệm vụ nhân duyên.

## PHẦN 23. HỆ THỐNG LINH THÚ

Người chơi có thể:

- Thu phục.
- Ấp trứng.
- Nuôi dưỡng.
- Tiến hóa.
- Nâng cấp huyết mạch.
- Huấn luyện.
- Cho linh thú tham chiến.
- Phái linh thú thu thập tài nguyên.

Linh thú có phẩm chất, thuộc tính, kỹ năng, huyết mạch và độ thân mật.

## PHẦN 24. HỆ THỐNG THỜI GIAN VÀ THỌ NGUYÊN

Kết hợp ba cơ chế:

- Thời gian thực.
- Thời gian trong thế giới game.
- Tiến trình ngoại tuyến.

Thiết lập mặc định đề xuất:

- 1 phút thực tương đương 1 ngày trong game.
- 1 năm trong game có 365 ngày.
- Tiến trình ngoại tuyến tối đa ban đầu là 8 giờ thực.
- Hiệu suất ngoại tuyến mặc định bằng 80% hiệu suất trực tuyến.

Các thông số phải được cấu hình tập trung và có thể cân bằng lại.

Tuổi nhân vật tăng theo thời gian trong game.

Thọ nguyên tăng khi đột phá, sử dụng đan dược hoặc nhận cơ duyên.

Có cơ chế cảnh báo khi thọ nguyên sắp cạn.

Chế độ mặc định không bắt buộc mất nhân vật khi hết thọ nguyên; thay vào đó cung cấp cơ chế suy yếu, cứu trợ hoặc chuyển thế.

## PHẦN 25. HỆ THỐNG OFFLINE

Khi người chơi quay lại game:

1. Xác định thời điểm lưu gần nhất.
2. Tính thời gian ngoại tuyến hợp lệ.
3. Áp dụng giới hạn thời gian ngoại tuyến.
4. Tính tu vi, tài nguyên và hoạt động tự động.
5. Kiểm tra các giới hạn tài nguyên.
6. Áp dụng điều kiện dừng tự động.
7. Hiển thị báo cáo thu hoạch.
8. Lưu kết quả trước khi tiếp tục gameplay.

Không mô phỏng từng giây nếu có thể sử dụng công thức tổng hợp hoặc mô phỏng theo sự kiện.

Không cho phép nhận trùng phần thưởng ngoại tuyến khi tải lại trang.

Có cơ chế phát hiện thay đổi đồng hồ thiết bị bất thường, nhưng không tự động xóa hoặc trừng phạt dữ liệu người chơi.

## PHẦN 26. HỆ THỐNG ĐỘ KHÓ

Cung cấp các chế độ:

- Tiêu Dao.
- Bình Thường.
- Gian Nan.
- Nghịch Thiên.
- Thiên Mệnh.
- Tùy Chỉnh.

Cho phép điều chỉnh:

- Tốc độ tu luyện.
- Tỷ lệ đột phá.
- Sức mạnh quái vật.
- Phần thưởng.
- Chi phí nâng cấp.
- Độ nguy hiểm của thiên kiếp.
- Tỷ lệ xuất hiện cơ duyên.
- Mức tổn thất khi thất bại.
- Giới hạn tiến trình offline.
- Cơ chế thọ nguyên.

Có thể thay đổi độ khó trong quá trình chơi.

Ghi nhận cấu hình độ khó trong dữ liệu lưu và thành tựu tương ứng.

## PHẦN 27. HỆ THỐNG PHI THĂNG

Người chơi phải đáp ứng điều kiện trước khi phi thăng sang giới cao hơn.

Phi thăng có thể yêu cầu:

- Cảnh giới tối đa của giới hiện tại.
- Hoàn thành thiên kiếp.
- Đạt yêu cầu đạo tâm.
- Hoàn thành nhiệm vụ giới.
- Thu thập vật phẩm đặc biệt.

Khi phi thăng:

- Mở khóa bản đồ mới.
- Mở khóa cảnh giới mới.
- Mở khóa tài nguyên mới.
- Chuyển đổi một phần tài nguyên phù hợp.
- Giữ lại thành tựu, thiên phú và các vật phẩm được phép.
- Điều chỉnh sức mạnh theo quy tắc của thế giới mới.

Không làm mất toàn bộ thành quả của người chơi.

## PHẦN 28. HỆ THỐNG LUÂN HỒI VÀ TRỌNG SINH

Cho phép người chơi tự nguyện chuyển thế khi đáp ứng điều kiện.

Sau khi chuyển thế:

- Khởi tạo hành trình mới.
- Nhận điểm luân hồi.
- Mở khóa thiên phú vĩnh viễn.
- Giữ lại một phần truyền thừa.
- Mở khóa xuất thân đặc biệt.
- Nhận lợi ích dựa trên thành tựu kiếp trước.

Phải hiển thị đầy đủ những gì được giữ lại và những gì bị đặt lại trước khi xác nhận.

Không thực hiện trọng sinh ngoài ý muốn người chơi.

## PHẦN 29. HỆ THỐNG NHIỆM VỤ VÀ THÀNH TỰU

Các loại nhiệm vụ:

- Chính tuyến.
- Phụ tuyến.
- Hướng dẫn.
- Tông môn.
- Thí luyện.
- Nhân duyên.
- Cơ duyên.
- Nhiệm vụ lặp lại.

Thành tựu bao gồm:

- Cảnh giới.
- Chiến đấu.
- Tài nguyên.
- Nghề nghiệp.
- Khám phá.
- Tông môn.
- Phi thăng.
- Luân hồi.
- Thành tựu ẩn.

Phần thưởng có thể gồm tài nguyên, danh hiệu, hình đại diện, thiên phú hoặc vật phẩm đặc biệt.

## PHẦN 30. THIẾT KẾ GIAO DIỆN

Phong cách tối giản hiện đại kết hợp tiên hiệp.

Màu sắc chủ đạo:

- Nền tối xanh đen.
- Màu ngọc bích cho tu luyện.
- Màu vàng kim cho thành tựu.
- Màu tím cho vật phẩm hiếm.
- Màu đỏ cho nguy hiểm.
- Màu xanh lam cho linh lực.

Hỗ trợ chế độ sáng và tối.

Giao diện desktop:

- Thanh điều hướng bên trái.
- Thanh thông tin nhân vật phía trên.
- Khu vực chức năng chính ở giữa.
- Khu vực nhật ký và thông báo bên phải khi đủ không gian.

Giao diện mobile:

- Điều hướng phía dưới.
- Tối ưu thao tác một tay.
- Các chức năng phụ nằm trong menu mở rộng.
- Không tràn nội dung theo chiều ngang.
- Nút bấm có kích thước phù hợp với thao tác cảm ứng.

Các trang chính:

1. Tổng quan.
2. Nhân vật.
3. Tu luyện.
4. Chiến đấu.
5. Công pháp.
6. Túi đồ.
7. Trang bị.
8. Thế giới.
9. Tông môn.
10. Động phủ.
11. Nghề nghiệp.
12. Linh thú.
13. Nhiệm vụ.
14. Thành tựu.
15. Nhật ký.
16. Cài đặt.

Sử dụng biểu tượng, thanh tiến trình, tooltip và bảng thông tin thống nhất.

Hạn chế hiệu ứng gây lag và hỗ trợ tắt hoạt ảnh.

## PHẦN 31. HỆ THỐNG TỰ ĐỘNG HÓA

Cho phép mở khóa và thiết lập:

- Tự động tu luyện.
- Tự động đột phá.
- Tự động chiến đấu.
- Tự động hồi phục.
- Tự động sử dụng đan dược.
- Tự động thu hoạch.
- Tự động luyện đan.
- Tự động luyện khí.
- Tự động phân giải trang bị.
- Tự động thực hiện hoạt động lặp lại phù hợp.

Mỗi chức năng tự động phải có điều kiện kích hoạt, điều kiện dừng và giới hạn tiêu hao tài nguyên.

Không tự động thực hiện hành động không thể đảo ngược nếu chưa được người chơi cho phép rõ ràng.

## PHẦN 32. HỆ THỐNG LƯU TRỮ

Yêu cầu:

- Tự động lưu định kỳ.
- Lưu sau các sự kiện quan trọng.
- Lưu thủ công.
- Nhiều ô lưu nhân vật.
- Bản sao lưu gần nhất.
- Xuất file JSON.
- Nhập file JSON.
- Kiểm tra dữ liệu.
- Khôi phục dữ liệu hợp lệ khi bản lưu chính bị lỗi.
- Xác nhận trước khi xóa nhân vật.
- Xác nhận trước khi đặt lại game.

Cấu trúc dữ liệu phải có saveVersion và gameVersion.

Cập nhật game không được tự ý ghi đè dữ liệu người chơi.

## PHẦN 33. CÂN BẰNG GAME

Thiết kế công thức có khả năng tăng trưởng lâu dài.

Sử dụng:

- Đường cong tăng trưởng theo cảnh giới.
- Hệ số giảm dần đối với chỉ số phần trăm.
- Giới hạn mềm.
- Giới hạn cứng khi cần thiết.
- Cơ chế chống cộng dồn mất kiểm soát.
- Hệ thống đảm bảo cơ duyên sau nhiều lần không thành công đối với nội dung phù hợp.

Phải mô phỏng và kiểm tra tiến trình của người chơi ở các mốc:

- 10 phút.
- 30 phút.
- 1 giờ.
- 1 ngày.
- 7 ngày.
- 30 ngày.
- 90 ngày.
- 365 ngày.

Các mốc trên là mục tiêu kiểm thử, không phải thời gian bắt buộc để hoàn thành cảnh giới.

Không tạo ra vòng lặp tài nguyên vô hạn ngoài thiết kế.

## PHẦN 34. HỆ THỐNG KIỂM THỬ VÀ DEBUG

Xây dựng chế độ phát triển riêng biệt, không hiển thị mặc định cho người chơi.

Công cụ kiểm thử:

- Thêm tài nguyên.
- Thêm tu vi.
- Thay đổi cảnh giới.
- Tạo vật phẩm.
- Mô phỏng thời gian offline.
- Kiểm thử thiên kiếp.
- Kiểm thử chiến đấu.
- Kiểm thử tỷ lệ ngẫu nhiên.
- Kiểm tra dữ liệu lưu.
- Kiểm tra hiệu suất.

Kiểm tra các lỗi:

- Giá trị âm không hợp lệ.
- NaN và Infinity.
- Tràn số.
- Nhân đôi vật phẩm.
- Nhận trùng phần thưởng.
- Chiến đấu vô hạn.
- Mất dữ liệu.
- Lỗi khi cập nhật phiên bản.
- Lỗi giao diện trên điện thoại.
- Lỗi khi mất kết nối Internet.

## PHẦN 35. QUY TẮC PHÁT TRIỂN LÂU DÀI

Trong mọi lần cập nhật:

1. Kiểm tra kiến trúc và tính năng hiện có.
2. Không xóa chức năng đang hoạt động nếu không được yêu cầu.
3. Không thay đổi giao diện ngoài phạm vi yêu cầu một cách tùy tiện.
4. Tái sử dụng các thành phần hiện có.
5. Bảo toàn dữ liệu người chơi.
6. Kiểm tra tương thích giữa các module.
7. Kiểm thử chức năng mới và chức năng liên quan.
8. Cập nhật số phiên bản.
9. Ghi nhật ký thay đổi.
10. Thông báo các giới hạn hoặc lỗi chưa xử lý.

Không tạo nút bấm không hoạt động hoặc tính năng giả.

Các tính năng chưa triển khai phải được đánh dấu rõ là chưa mở khóa hoặc đang phát triển.

## PHẦN 36. YÊU CẦU TRIỂN KHAI ĐẦU TIÊN

Không triển khai toàn bộ hệ thống trong một lần.

Hãy bắt đầu bằng việc:

1. Phân tích Master Prompt.
2. Thiết kế kiến trúc tổng thể.
3. Xác định cấu trúc thư mục.
4. Thiết kế mô hình dữ liệu.
5. Xác định quan hệ giữa các module.
6. Xây dựng lộ trình phát triển theo phiên bản.
7. Xây dựng phiên bản nền tảng có thể chơi được.

Phiên bản nền tảng phải có:

- Màn hình bắt đầu.
- Tạo nhân vật.
- Giao diện responsive.
- Hệ thống chỉ số.
- Hệ thống linh căn cơ bản.
- Hệ thống cảnh giới Phàm Giới.
- Tu luyện tự động.
- Đột phá.
- Chiến đấu tự động cơ bản.
- Túi đồ.
- Phần thưởng.
- Lưu và tải dữ liệu.
- Tiến trình ngoại tuyến.
- Cài đặt độ khó.
- Nhật ký hoạt động.

Sau khi triển khai, hãy kiểm thử thực tế và báo cáo:

- Các chức năng đã hoàn thành.
- Các chức năng chưa triển khai.
- Kiến trúc đã sử dụng.
- Các lỗi đã phát hiện và xử lý.
- Những giới hạn còn tồn tại.
- Đề xuất nội dung cho phiên bản tiếp theo.

Mục tiêu cuối cùng là xây dựng một trò chơi Tu Tiên Phi Thăng hoàn chỉnh, ổn định, có chiều sâu, có bản sắc riêng và có thể phát triển lâu dài mà không phải xây dựng lại toàn bộ kiến trúc.