# PROMPT CẬP NHẬT GAME TU TIÊN PHI THĂNG

## V0.3.0 – VẠN PHÁP QUY TÔNG

**Thông điệp phiên bản: Vạn pháp đồng nguyên – Dĩ thân chứng đạo**

## 1. Nhiệm vụ tổng quát

Tiếp tục phát triển dự án Tu Tiên Phi Thăng dựa trên Master Prompt V1.0, phiên bản V0.1.0 – Khởi Nguyên và phiên bản V0.2.0 – Bước Vào Tu Chân đã triển khai.

Hãy trực tiếp cập nhật dự án hiện tại lên phiên bản V0.3.0 – Vạn Pháp Quy Tông.

Mục tiêu của phiên bản này là xây dựng hệ thống phát triển nhân vật chuyên sâu, cho phép mỗi người chơi hình thành con đường tu luyện, phong cách chiến đấu và hệ thống công pháp riêng biệt.

Không xây dựng lại dự án từ đầu.

Không tạo dự án mới thay thế dự án hiện tại.

Không chỉ trình bày kế hoạch hoặc mã nguồn minh họa nếu có thể trực tiếp chỉnh sửa dự án.

## 2. Khôi phục ngữ cảnh và kiểm tra dự án

Trước khi lập trình, hãy đọc các tài liệu hiện có:

- MASTER_PROMPT.md.
- DEVELOPMENT_STATUS.md.
- TASKS.md.
- CHANGELOG.md.
- ARCHITECTURE.md.
- ROADMAP.md.
- HANDOVER.md.
- Các prompt cập nhật phiên bản trước.
- Toàn bộ mã nguồn và cấu hình liên quan.

Kiểm tra trạng thái thực tế của V0.2.0.

Xác định:

- Các chức năng đã triển khai.
- Các chức năng chưa hoàn thiện.
- Các lỗi còn tồn tại.
- Kiến trúc kỹ thuật hiện tại.
- Cấu trúc dữ liệu hiện tại.
- Các module có thể tái sử dụng.
- Những thay đổi cần thực hiện cho V0.3.0.

Nếu phát hiện lỗi nghiêm trọng từ phiên bản trước, ưu tiên xử lý trước khi tích hợp hệ thống mới.

Tạo điểm sao lưu hoặc commit trước khi bắt đầu nếu môi trường hỗ trợ.

Lưu prompt cập nhật này vào docs/prompts/PROMPT_V0.3.0.md hoặc vị trí tương đương.

## 3. Nguyên tắc bảo toàn dự án

Tuyệt đối không tự ý:

- Xóa dữ liệu nhân vật.
- Đặt lại cảnh giới.
- Đặt lại tu vi.
- Xóa linh căn và thiên phú hiện có.
- Xóa tài nguyên.
- Xóa vật phẩm và trang bị.
- Đặt lại tiến độ bản đồ.
- Xóa thành tựu.
- Xóa lịch sử chiến đấu.
- Thay đổi độ khó người chơi.
- Xóa cấu hình Auto Farm.
- Xóa dữ liệu lưu ngoại tuyến.
- Xóa chức năng đang hoạt động.
- Thay đổi thông tin tác giả và bản quyền.
- Thay đổi kiến trúc kỹ thuật không cần thiết.

Tái sử dụng toàn bộ hệ thống chiến đấu, trang bị, tu luyện, túi đồ, bản đồ, kinh tế và lưu trữ hiện có.

Các hệ thống mới phải được tích hợp vào gameplay thực tế, không chỉ tồn tại dưới dạng giao diện.

## 4. Hệ thống con đường tu đạo

Xây dựng 10 trường phái tu luyện:

### 4.1. Kiếm Tu

Đặc điểm:

- Công kích cao.
- Bạo kích.
- Xuyên giáp.
- Tốc độ ra đòn.
- Sát thương đơn mục tiêu.

Cơ chế đặc trưng:

- Kiếm khí.
- Kiếm ý.
- Kiếm tâm.
- Phi kiếm.
- Kiếm trận.

### 4.2. Thể Tu

Đặc điểm:

- Sinh mệnh cao.
- Phòng ngự cao.
- Kháng hiệu ứng.
- Hồi phục.
- Phản kích.

Cơ chế đặc trưng:

- Khí huyết.
- Luyện cốt.
- Kim thân.
- Cường hóa nhục thân.

### 4.3. Pháp Tu

Đặc điểm:

- Linh lực cao.
- Sát thương pháp thuật.
- Sát thương nguyên tố.
- Giảm thời gian hồi chiêu.
- Khống chế.

Cơ chế đặc trưng:

- Pháp lực cộng hưởng.
- Tích lũy nguyên tố.
- Pháp thuật liên hoàn.

### 4.4. Ma Tu

Đặc điểm:

- Sát thương bộc phát.
- Hút máu.
- Tăng sức mạnh khi sinh mệnh thấp.
- Đánh đổi tài nguyên để gia tăng thực lực.

Cơ chế đặc trưng:

- Ma khí.
- Huyết sát.
- Nghiệp lực.
- Ma hóa.

Ma Tu phải có ưu điểm và nhược điểm rõ ràng, không được trở thành lựa chọn vượt trội tuyệt đối.

### 4.5. Hồn Tu

Đặc điểm:

- Thần thức cao.
- Khống chế.
- Tấn công thần hồn.
- Suy yếu đối thủ.
- Kháng tâm ma.

Cơ chế đặc trưng:

- Hồn lực.
- Hồn ấn.
- Thần thức áp chế.
- Thần hồn phòng ngự.

### 4.6. Trận Tu

Đặc điểm:

- Phòng thủ.
- Tăng cường hiệu ứng.
- Khống chế chiến trường.
- Sức mạnh tăng dần theo thời gian chiến đấu.

Cơ chế đặc trưng:

- Trận nhãn.
- Trận vực.
- Trận pháp cộng hưởng.

### 4.7. Đan Tu

Đặc điểm:

- Tăng hiệu quả đan dược.
- Hồi phục.
- Tăng tốc độ tu luyện.
- Giảm tác dụng phụ của đan dược.

Cơ chế đặc trưng:

- Đan khí.
- Dược lực.
- Kháng đan độc.

Chưa triển khai toàn bộ nghề Luyện Đan Sư trong phiên bản này.

### 4.8. Thú Tu

Đặc điểm:

- Cộng hưởng huyết mạch.
- Tăng cường sức mạnh thông qua thú hồn.
- Khả năng hỗ trợ chiến đấu.

Trong V0.3.0, triển khai thú hồn và hiệu ứng nội tại cơ bản.

Chuẩn bị kiến trúc tích hợp linh thú hoàn chỉnh trong V0.6.0.

### 4.9. Phật Tu

Đặc điểm:

- Phòng ngự.
- Hồi phục.
- Thanh tẩy.
- Kháng tâm ma.
- Khắc chế hiệu ứng bất lợi.

Cơ chế đặc trưng:

- Phật quang.
- Công đức.
- Kim cương hộ thể.

### 4.10. Hỗn Độn Tu

Là trường phái ẩn có điều kiện mở khóa đặc biệt.

Có khả năng dung hợp nhiều loại công pháp và nguyên tố.

Đổi lại:

- Chi phí tu luyện cao.
- Yêu cầu ngộ tính lớn.
- Điều kiện đột phá phức tạp.
- Tiêu hao nhiều tài nguyên.

Không được cho phép Hỗn Độn Tu vượt trội mọi trường phái mà không có đánh đổi tương xứng.

## 5. Lựa chọn và chuyển đổi con đường tu đạo

Mặc định đề xuất:

- Mở khóa lựa chọn con đường tu đạo tại Luyện Khí.
- Mỗi nhân vật có một chủ tu.
- Mở khóa một con đường phụ tu tại Kim Đan.
- Mở rộng số lượng phụ tu ở các cảnh giới cao hơn trong tương lai.

Cho phép người chơi:

- Xem trước ưu điểm và nhược điểm.
- Lựa chọn trường phái.
- Xem công pháp tương thích.
- Xem chỉ số được hưởng lợi.
- Chuyển đổi con đường tu đạo.
- Xem trước chi phí chuyển đổi.

Không xóa toàn bộ công pháp đã học khi chuyển đổi trường phái.

Có thể áp dụng chi phí chuyển đổi hoặc giới hạn hiệu quả công pháp không tương thích.

Đối với nhân vật đã tồn tại từ V0.2.0, cho phép lựa chọn trường phái lần đầu miễn phí khi đáp ứng điều kiện.

Không tự động áp đặt trường phái lên nhân vật cũ.

## 6. Hệ thống công pháp

Phân chia công pháp thành:

1. Tâm pháp.
2. Công pháp tu luyện.
3. Công pháp chiến đấu.
4. Công pháp luyện thể.
5. Công pháp luyện thần.
6. Thân pháp.
7. Bí thuật.
8. Cấm thuật.
9. Công pháp phụ trợ.
10. Công pháp truyền thừa.

Phẩm chất công pháp:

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

Trong V0.3.0, tập trung triển khai từ Phàm cấp đến Linh cấp.

Các phẩm chất cao hơn chỉ chuẩn bị dữ liệu và kiến trúc, không đưa vào nguồn thu thông thường của Phàm Giới.

Mỗi công pháp có:

- ID duy nhất.
- Tên.
- Mô tả.
- Tiểu sử hoặc nguồn gốc.
- Loại công pháp.
- Phẩm chất.
- Nguyên tố.
- Trường phái tương thích.
- Cảnh giới yêu cầu.
- Linh căn yêu cầu.
- Thể chất yêu cầu nếu có.
- Cấp độ.
- Cấp độ tối đa.
- Độ thuần thục.
- Kinh nghiệm công pháp.
- Chi phí học tập.
- Chi phí nâng cấp.
- Hiệu ứng chủ động.
- Hiệu ứng bị động.
- Điều kiện lĩnh ngộ.
- Điều kiện tiến hóa.
- Nguồn thu thập.

Không tạo nhiều công pháp chỉ khác tên nhưng có cùng toàn bộ hiệu ứng.

## 7. Hệ thống độ thuần thục công pháp

Mỗi công pháp có các giai đoạn:

1. Chưa lĩnh ngộ.
2. Nhập môn.
3. Tiểu thành.
4. Đại thành.
5. Viên mãn.
6. Đăng phong tạo cực.
7. Phản phác quy chân.

Độ thuần thục tăng thông qua:

- Tu luyện.
- Chiến đấu.
- Sử dụng công pháp.
- Tiêu hao tài nguyên.
- Ngộ đạo.
- Cơ duyên.
- Truyền thừa.

Mỗi giai đoạn phải mang lại lợi ích thực tế.

Có thể mở khóa:

- Hiệu ứng mới.
- Tăng hệ số kỹ năng.
- Giảm tiêu hao linh lực.
- Giảm thời gian hồi chiêu.
- Tăng tỷ lệ kích hoạt.
- Thay đổi cơ chế công pháp.

Không chỉ tăng chỉ số theo tỷ lệ giống nhau ở mọi cấp độ.

## 8. Hệ thống trang bị công pháp

Thiết lập các ô công pháp:

- 1 tâm pháp chủ tu.
- 1 công pháp tu luyện.
- 1 công pháp luyện thể.
- 1 công pháp luyện thần.
- 1 thân pháp.
- 3 thần thông chiến đấu.
- 2 công pháp phụ trợ.

Số ô được mở khóa dần theo cảnh giới.

Các giới hạn trên phải được cấu hình tập trung.

Phân biệt rõ:

- Công pháp đã sở hữu.
- Công pháp đã học.
- Công pháp đang trang bị.
- Công pháp đang tu luyện.
- Công pháp chưa đủ điều kiện sử dụng.

Chỉ áp dụng hiệu ứng từ công pháp đang trang bị, trừ những hiệu ứng vĩnh viễn được thiết kế rõ ràng.

Không cộng trùng hiệu ứng khi thay đổi công pháp hoặc tải lại game.

Không cho phép thay đổi bộ công pháp giữa trận đấu để khai thác cơ chế chiến đấu.

## 9. Danh mục công pháp đề xuất

### Tâm pháp và công pháp tu luyện

- Dẫn Khí Quyết.
- Thanh Vân Tâm Kinh.
- Tụ Linh Quyết.
- Ngũ Hành Quy Nguyên Kinh.
- Thái Hư Chân Kinh.
- Huyền Thiên Tạo Hóa Quyết.
- Âm Dương Vô Cực Kinh.
- Hỗn Độn Quy Nguyên Quyết.

### Kiếm Tu

- Thanh Phong Kiếm Quyết.
- Thanh Vân Kiếm Kinh.
- Lôi Đình Kiếm Pháp.
- Vạn Kiếm Quy Tông.
- Thái Hư Kiếm Điển.
- Trảm Thiên Kiếm Quyết.

### Thể Tu

- Thiết Cốt Công.
- Kim Cương Luyện Thể Quyết.
- Long Tượng Bá Thể.
- Bất Diệt Kim Thân.
- Hoang Cổ Luyện Thể Kinh.

### Pháp Tu

- Hỏa Linh Quyết.
- Huyền Băng Quyết.
- Ngự Lôi Chân Pháp.
- Ngũ Hành Thiên Pháp.
- Phần Thiên Quyết.

### Ma Tu

- Huyết Ma Công.
- Thiên Ma Giải Thể.
- Phệ Linh Ma Quyết.
- Tu La Huyết Kinh.
- Vạn Ma Quy Nguyên.

### Hồn Tu

- Ngưng Thần Quyết.
- Dưỡng Hồn Kinh.
- Trấn Hồn Thuật.
- Thái Hư Luyện Thần Quyết.
- Bất Diệt Thần Hồn Kinh.

### Thân pháp

- Khinh Thân Thuật.
- Thanh Phong Bộ.
- Lưu Vân Bộ.
- Lôi Ảnh Bộ.
- Huyễn Ảnh Thân Pháp.
- Tiêu Dao Du.

Bổ sung các công pháp phù hợp cho Trận Tu, Đan Tu, Thú Tu, Phật Tu và Hỗn Độn Tu.

Danh mục trên là nội dung định hướng. Mỗi công pháp phải có dữ liệu và cơ chế riêng.

## 10. Hệ thống thần thông

Thần thông là kỹ năng đặc biệt được sử dụng trong chiến đấu tự động hoặc tạo hiệu ứng phụ trợ.

Phân loại:

- Công kích.
- Phòng ngự.
- Hồi phục.
- Khống chế.
- Di chuyển.
- Phụ trợ.
- Phản kích.
- Bị động.
- Tuyệt kỹ.

Mỗi thần thông có:

- ID.
- Tên.
- Mô tả.
- Phẩm chất.
- Cấp độ.
- Nguyên tố.
- Hệ số sát thương.
- Chi phí linh lực.
- Thời gian hồi chiêu.
- Điều kiện kích hoạt.
- Mục tiêu.
- Hiệu ứng trạng thái.
- Thời gian tồn tại hiệu ứng.
- Quy tắc cộng dồn.
- Điều kiện mở khóa.
- Công pháp nguồn nếu có.

Các thần thông đề xuất:

- Ngự Kiếm Thuật.
- Vạn Kiếm Tề Phát.
- Hỏa Cầu Thuật.
- Lôi Đình Thiên Phạt.
- Huyền Băng Phong Ấn.
- Kim Cương Hộ Thể.
- Long Tượng Trấn Sơn.
- Huyết Ma Phệ Hồn.
- Trấn Hồn Ấn.
- Thanh Mộc Hồi Sinh.
- Ngũ Hành Hộ Thuẫn.
- Phật Quang Phổ Chiếu.
- Hư Không Bộ.
- Thiên Ma Giải Thể.
- Hỗn Độn Chi Quang.

Tích hợp trực tiếp với Combat Engine của V0.2.0.

Không xây dựng một hệ thống chiến đấu riêng biệt chỉ dành cho thần thông.

## 11. Nâng cấp chiến đấu tự động

Cho phép cấu hình thứ tự ưu tiên thần thông.

Mỗi kỹ năng có thể được thiết lập điều kiện:

- Sử dụng khi đủ linh lực.
- Sử dụng khi sinh mệnh thấp.
- Sử dụng khi đối thủ có sinh mệnh thấp.
- Sử dụng khi đối thủ có hộ thuẫn.
- Sử dụng khi gặp Boss.
- Sử dụng khi có hiệu ứng bất lợi.
- Sử dụng khi đạt đủ điểm tích lũy.
- Sử dụng ngay khi hết thời gian hồi chiêu.

Chiến thuật hiện có phải tương thích với các thần thông mới.

Nếu không có kỹ năng phù hợp, nhân vật sử dụng đòn đánh thường.

Không cho phép:

- Linh lực âm.
- Bỏ qua thời gian hồi chiêu.
- Kích hoạt kỹ năng vô hạn.
- Cộng dồn hiệu ứng vượt giới hạn.
- Chuỗi phản kích vô hạn.
- Hồi phục vô hạn khiến trận chiến không thể kết thúc.

Hiển thị nhật ký chiến đấu rõ ràng, bao gồm nguồn sát thương, hiệu ứng, công pháp và thần thông đã kích hoạt.

## 12. Hệ thống nguyên tố và ngũ hành

Triển khai các nguyên tố cơ bản:

- Kim.
- Mộc.
- Thủy.
- Hỏa.
- Thổ.

Các nguyên tố đặc biệt:

- Phong.
- Lôi.
- Băng.
- Quang.
- Ám.
- Âm.
- Dương.
- Không gian.
- Thời gian.
- Hỗn Độn.

### Quy luật tương sinh

- Mộc sinh Hỏa.
- Hỏa sinh Thổ.
- Thổ sinh Kim.
- Kim sinh Thủy.
- Thủy sinh Mộc.

### Quy luật tương khắc

- Kim khắc Mộc.
- Mộc khắc Thổ.
- Thổ khắc Thủy.
- Thủy khắc Hỏa.
- Hỏa khắc Kim.

Tương sinh hỗ trợ hiệu quả phối hợp công pháp, hấp thu linh khí hoặc hiệu ứng phù hợp.

Tương khắc ảnh hưởng đến sát thương và kháng nguyên tố.

Hệ số tương khắc đề xuất ban đầu:

- Có lợi: 120% sát thương.
- Trung tính: 100% sát thương.
- Bất lợi: 85% sát thương.

Các nguyên tố đặc biệt phải có ma trận tương tác riêng được cấu hình tập trung.

Không để nguyên tố trở thành yếu tố duy nhất quyết định thắng thua.

Không cộng nhiều hệ số tương khắc cho cùng một đòn đánh ngoài quy tắc được xác định.

## 13. Nâng cấp hệ thống linh căn

Kế thừa linh căn từ phiên bản trước.

Bổ sung:

- Linh căn đơn hệ.
- Linh căn song hệ.
- Linh căn tam hệ.
- Linh căn đa hệ.
- Dị linh căn.
- Linh căn đặc biệt.

Mỗi linh căn có:

- Nguyên tố.
- Phẩm chất.
- Độ tinh khiết.
- Mức độ thức tỉnh.
- Tốc độ hấp thu linh khí.
- Độ tương thích công pháp.
- Sát thương nguyên tố.
- Kháng nguyên tố.
- Tiềm năng tiến hóa.

Phẩm chất:

1. Tạp Linh Căn.
2. Hạ phẩm.
3. Trung phẩm.
4. Thượng phẩm.
5. Cực phẩm.
6. Thiên phẩm.
7. Tiên phẩm.
8. Thần phẩm.
9. Đạo phẩm.

Trong Phàm Giới, các phẩm chất vượt Thiên phẩm chỉ xuất hiện nếu có điều kiện đặc biệt được cân bằng rõ ràng.

Không tự động thay đổi linh căn của nhân vật cũ.

## 14. Thức tỉnh và tiến hóa linh căn

Cho phép nâng cấp linh căn thông qua:

- Tẩy Linh Đan.
- Linh Căn Tinh Hoa.
- Ngũ Hành Tinh Thạch.
- Thiên tài địa bảo.
- Truyền thừa.
- Cơ duyên đặc biệt.

Mỗi lần tiến hóa phải hiển thị:

- Điều kiện.
- Chi phí.
- Tỷ lệ thành công.
- Kết quả có thể xảy ra.
- Chỉ số dự kiến thay đổi.

Ở độ khó mặc định, thất bại không được làm mất hoàn toàn linh căn.

Cho phép bảo lưu linh căn hiện tại nếu người chơi chưa muốn thay đổi.

Không cho phép tải lại trang để liên tục tạo lại kết quả ngẫu nhiên của cùng một lần thức tỉnh.

## 15. Hệ thống thể chất

Triển khai các thể chất:

### Thể chất thông thường

- Phàm Thể.
- Linh Thể.
- Tiên Thiên Linh Thể.

### Thể chất nguyên tố

- Thuần Dương Thể.
- Huyền Âm Thể.
- Thanh Mộc Linh Thể.
- Huyền Băng Linh Thể.
- Lôi Đình Chi Thể.
- Ngũ Hành Linh Thể.

### Thể chất chiến đấu

- Long Tượng Bá Thể.
- Bất Diệt Kim Thân.
- Tiên Thiên Kiếm Thể.
- Vạn Độc Bất Xâm Thể.
- Hoang Cổ Thánh Thể.
- Thiên Ma Thể.

### Thể chất đặc biệt

- Tiên Thiên Đạo Thể.
- Hỗn Độn Thể.
- Hồng Mông Đạo Thể.

Mỗi thể chất phải có cơ chế riêng.

Ví dụ:

- Tiên Thiên Kiếm Thể: cộng hưởng công pháp kiếm.
- Bất Diệt Kim Thân: tăng hiệu quả phòng ngự và phản kích.
- Huyền Âm Thể: tăng hiệu quả công pháp âm và băng.
- Vạn Độc Bất Xâm Thể: tăng kháng độc.
- Hỗn Độn Thể: mở rộng khả năng tương thích nhưng tăng chi phí phát triển.

Thể chất có cấp độ thức tỉnh và điều kiện tiến hóa.

Các thể chất vượt phạm vi Phàm Giới chỉ chuẩn bị kiến trúc hoặc điều kiện mở khóa dài hạn.

## 16. Hệ thống thiên phú

Phân loại thiên phú:

- Tu luyện.
- Chiến đấu.
- Sinh tồn.
- Ngộ đạo.
- Linh căn.
- Thể chất.
- Cơ duyên.
- Kinh tế.
- Nghề nghiệp.

Phẩm chất thiên phú:

- Trắng.
- Lục.
- Lam.
- Tím.
- Cam.
- Đỏ.
- Kim.
- Hồng Mông.

Mỗi thiên phú có:

- ID.
- Tên.
- Mô tả.
- Phẩm chất.
- Cấp độ.
- Điều kiện mở khóa.
- Hiệu ứng.
- Chi phí nâng cấp.
- Điều kiện thức tỉnh.
- Thiên phú phụ thuộc nếu có.

Các thiên phú đề xuất:

- Thiên Tư Trác Việt.
- Ngộ Tính Siêu Phàm.
- Kiếm Tâm Thông Minh.
- Căn Cốt Kỳ Giai.
- Bách Chiến Bất Bại.
- Phúc Duyên Thâm Hậu.
- Đan Đạo Kỳ Tài.
- Thần Hồn Cường Đại.
- Vạn Pháp Thông Hiểu.
- Thiên Mệnh Sở Quy.
- Nghịch Thiên Cải Mệnh.
- Đạo Tâm Kiên Định.

Thiên phú hiếm phải có nguồn thu và điều kiện hợp lý.

Không tạo thiên phú có sức mạnh tuyệt đối làm mất cân bằng game.

## 17. Cây thiên phú

Xây dựng cây thiên phú gồm các nhánh:

1. Tu luyện.
2. Công kích.
3. Phòng ngự.
4. Linh lực.
5. Thần thức.
6. Cơ duyên.
7. Ngộ đạo.
8. Tài nguyên.

Mỗi nút thiên phú có:

- Cấp độ tối đa.
- Chi phí điểm thiên phú.
- Điều kiện cảnh giới.
- Nút phụ thuộc.
- Hiệu ứng.
- Giá trị nâng cấp tiếp theo.

Điểm thiên phú có thể nhận từ:

- Đột phá đại cảnh giới.
- Thành tựu.
- Truyền thừa.
- Nhiệm vụ đặc biệt.
- Thức tỉnh thể chất.

Cho phép đặt lại cây thiên phú với chi phí phù hợp.

Không mất điểm thiên phú đã đầu tư khi thực hiện đặt lại hợp lệ.

Đối với nhân vật cũ, tính toán điểm thiên phú dựa trên các mốc cảnh giới đã đạt được và chỉ cấp bù một lần.

## 18. Hệ thống kinh mạch

Triển khai Kỳ Kinh Bát Mạch:

1. Nhâm Mạch.
2. Đốc Mạch.
3. Xung Mạch.
4. Đới Mạch.
5. Âm Duy Mạch.
6. Dương Duy Mạch.
7. Âm Kiều Mạch.
8. Dương Kiều Mạch.

Mỗi kinh mạch có nhiều tầng khai mở.

Kinh mạch ảnh hưởng đến:

- Tốc độ tu luyện.
- Linh lực.
- Sinh mệnh.
- Công kích.
- Phòng ngự.
- Tốc độ.
- Hồi phục.
- Hiệu quả vận chuyển công pháp.

Khai mở kinh mạch tiêu hao:

- Tu vi hoặc tài nguyên tu luyện chuyên biệt.
- Linh thạch.
- Đan dược.
- Kinh mạch tinh hoa.

Không tự động làm giảm cảnh giới khi tiêu hao tu vi.

Khi khai mở đủ các kinh mạch theo điều kiện, nhận hiệu ứng Chu Thiên Viên Mãn.

Chuẩn bị kiến trúc mở rộng Thập Nhị Chính Kinh trong tương lai.

## 19. Hệ thống căn cơ

Căn cơ phản ánh chất lượng nền tảng tu luyện của nhân vật.

Phân loại:

- Hư phù.
- Bình thường.
- Vững chắc.
- Thâm hậu.
- Hoàn mỹ.
- Vô khuyết.

Căn cơ ảnh hưởng đến:

- Tỷ lệ đột phá.
- Chỉ số nhận được khi đột phá.
- Hiệu quả công pháp.
- Khả năng chống tâm ma.
- Khả năng tu luyện vượt cấp.

Cho phép người chơi lựa chọn:

- Đột phá nhanh.
- Củng cố căn cơ.
- Đột phá hoàn mỹ.

Đột phá nhanh tiết kiệm thời gian nhưng có thể nhận ít lợi ích hơn.

Đột phá hoàn mỹ yêu cầu thêm thời gian và tài nguyên.

Phải có cơ chế bổ cứu căn cơ cho người chơi đã đột phá trước đó.

Không hồi tố giảm chỉ số hoặc làm suy yếu nhân vật cũ vì họ chưa từng có cơ hội sử dụng hệ thống căn cơ.

## 20. Hệ thống tâm cảnh và đạo tâm

Triển khai các chỉ số:

- Tâm cảnh.
- Đạo tâm.
- Ngộ tính.
- Tâm ma.
- Nghiệp lực.
- Công đức.

Tâm cảnh có thể tăng thông qua:

- Tĩnh tọa.
- Bế quan.
- Ngộ đạo.
- Chiến thắng đối thủ mạnh.
- Hoàn thành nhiệm vụ.
- Truyền thừa.
- Trải nghiệm cơ duyên.

Tâm ma có thể tăng khi:

- Đột phá thất bại.
- Sử dụng cấm thuật.
- Tu luyện quá mức theo điều kiện thiết kế.
- Chịu ảnh hưởng từ một số công pháp đặc biệt.

Tâm ma cao có thể ảnh hưởng đến tốc độ tu luyện hoặc tỷ lệ đột phá.

Cho phép giảm tâm ma bằng:

- Thanh Tâm Đan.
- Tĩnh tâm.
- Công pháp phù hợp.
- Công đức.
- Tài nguyên đặc biệt.

Trong V0.3.0 chỉ triển khai cơ chế tâm ma cơ bản.

Hệ thống Tâm Ma Kiếp và thiên kiếp chuyên sâu sẽ phát triển trong V0.7.0.

Không để tâm ma tạo vòng lặp suy yếu không thể phục hồi.

## 21. Hệ thống ngộ đạo

Ngộ đạo là hoạt động phát triển ngộ tính, công pháp và con đường tu luyện.

Cho phép người chơi lựa chọn đối tượng lĩnh ngộ:

- Công pháp.
- Thần thông.
- Nguyên tố.
- Kiếm ý.
- Thể đạo.
- Hồn đạo.
- Ma đạo.
- Pháp đạo.

Ngộ đạo tiêu hao thời gian và tài nguyên phù hợp.

Phần thưởng có thể gồm:

- Kinh nghiệm công pháp.
- Điểm ngộ đạo.
- Tăng độ thuần thục.
- Mở khóa hiệu ứng.
- Tăng tâm cảnh.
- Lĩnh ngộ thần thông.

Bổ sung trạng thái Đốn Ngộ.

Đốn Ngộ là cơ duyên ngẫu nhiên có giới hạn, giúp tăng hiệu suất lĩnh ngộ trong thời gian nhất định.

Không để tiến trình chính phụ thuộc hoàn toàn vào việc gặp Đốn Ngộ.

Chuẩn bị dữ liệu cho hệ thống Đại Đạo chuyên sâu tại các phiên bản Tiên Giới, Thần Giới và Đạo Giới.

## 22. Hệ thống Tàng Kinh Các

Xây dựng Tàng Kinh Các dưới dạng thư viện công pháp.

Các chức năng:

- Xem toàn bộ công pháp đã sở hữu.
- Xem công pháp đã học.
- Xem công pháp chưa lĩnh ngộ.
- Tìm kiếm.
- Lọc theo phẩm chất.
- Lọc theo nguyên tố.
- Lọc theo trường phái.
- Lọc theo loại công pháp.
- Lọc theo cảnh giới.
- So sánh công pháp.
- Đánh dấu yêu thích.
- Khóa bí tịch.
- Xem nguồn thu thập.
- Học công pháp.
- Nâng cấp công pháp.
- Trang bị công pháp.

Cho phép nhận công pháp từ:

- Quái vật.
- Boss.
- Thương nhân.
- Thành tựu.
- Nhiệm vụ.
- Truyền thừa.
- Cơ duyên.

Công pháp chưa phát hiện có thể xuất hiện dưới dạng thông tin ẩn.

Không tiết lộ toàn bộ điều kiện của các truyền thừa bí mật nếu không phù hợp với thiết kế khám phá.

## 23. Hệ thống bí tịch trùng lặp

Khi nhận bí tịch công pháp đã sở hữu, cho phép:

- Chuyển đổi thành Công Pháp Tàn Quyển.
- Chuyển đổi thành điểm lĩnh ngộ.
- Dùng để nâng cấp công pháp tương ứng.
- Bán cho thương nhân nếu vật phẩm được phép giao dịch.

Không tạo công pháp trùng lặp gây lãng phí túi đồ.

Phải phân biệt rõ bí tịch vật phẩm và công pháp đã học.

Việc tiêu hao bí tịch không được làm mất công pháp đã học.

## 24. Hệ thống dung hợp công pháp

Cho phép dung hợp các công pháp tương thích khi đáp ứng điều kiện.

Điều kiện có thể gồm:

- Cùng nguyên tố.
- Cùng trường phái.
- Đạt độ thuần thục yêu cầu.
- Đủ ngộ tính.
- Đủ cảnh giới.
- Đủ tài nguyên.

Dung hợp có thể tạo ra:

- Công pháp phẩm chất cao hơn.
- Công pháp biến dị.
- Hiệu ứng kết hợp.
- Thần thông mới.

Trước khi dung hợp, hiển thị:

- Công pháp nguồn.
- Tài nguyên tiêu hao.
- Tỷ lệ thành công.
- Kết quả dự kiến.
- Các rủi ro.

Trong V0.3.0, sử dụng các công thức dung hợp được thiết kế sẵn.

Không triển khai cơ chế tạo công pháp tùy ý bằng AI trong gameplay offline.

Không xóa công pháp nguồn đã học ở độ khó mặc định.

Phải ngăn việc dung hợp và phân giải tạo ra vòng lặp tài nguyên vô hạn.

## 25. Hệ thống truyền thừa

Triển khai các truyền thừa:

- Thanh Vân Kiếm Tôn.
- Kim Cương Thượng Nhân.
- Huyền Thiên Đạo Nhân.
- Huyết Ma Lão Tổ.
- Thái Hư Hồn Tôn.
- Ngũ Hành Chân Quân.
- Vạn Thú Tôn Giả.
- Thiên Cơ Trận Tôn.
- Dược Vương.
- Vô Danh Cổ Tu.

Mỗi truyền thừa có:

- Tiểu sử.
- Điều kiện mở khóa.
- Cảnh giới yêu cầu.
- Thử thách.
- Công pháp đặc trưng.
- Thần thông đặc trưng.
- Phần thưởng.
- Tiến độ hoàn thành.

Có thể sử dụng hệ thống chiến đấu và Boss hiện có để tạo thử thách truyền thừa.

Phần thưởng chỉ được nhận một lần đối với các mốc không lặp lại.

Chuẩn bị kiến trúc tích hợp bí cảnh và cơ duyên chuyên sâu trong V0.6.0.

## 26. Hệ thống cấu hình nhân vật – Build

Cho phép người chơi lưu nhiều bộ cấu hình nhân vật.

Mỗi bộ cấu hình gồm:

- Công pháp đang trang bị.
- Thần thông.
- Trang bị.
- Pháp bảo.
- Chiến thuật.
- Thứ tự ưu tiên kỹ năng.
- Cấu hình sử dụng đan dược.

Các cấu hình mặc định đề xuất:

- Tu luyện.
- Săn quái.
- Khiêu chiến Boss.
- Phòng thủ.
- Tùy chỉnh.

Cho phép:

- Tạo cấu hình.
- Đổi tên.
- Sao chép.
- Chỉnh sửa.
- Xóa.
- Chuyển đổi nhanh.

Không cho phép chuyển đổi cấu hình trong trận chiến đang diễn ra.

Nếu cấu hình tham chiếu đến trang bị đã bán hoặc phân giải, phải xử lý an toàn và thông báo cho người chơi.

Không tạo bản sao vật phẩm khi lưu cấu hình.

## 27. Công thức tính chỉ số nhân vật

Xây dựng hệ thống tính toán chỉ số tập trung.

Các nguồn chỉ số gồm:

- Cảnh giới.
- Linh căn.
- Thể chất.
- Thiên phú.
- Trường phái.
- Công pháp.
- Kinh mạch.
- Căn cơ.
- Trang bị.
- Pháp bảo.
- Đan dược.
- Hiệu ứng tạm thời.

Phân biệt:

- Chỉ số cơ bản.
- Chỉ số cộng trực tiếp.
- Hệ số cộng theo nhóm.
- Hệ số nhân độc lập được cho phép.
- Chỉ số cuối cùng.
- Giới hạn mềm.
- Giới hạn cứng.

Công thức định hướng:

Chỉ số cuối cùng = (Chỉ số cơ bản + Tổng chỉ số cộng trực tiếp) × Các hệ số bổ trợ hợp lệ.

Các hiệu ứng cùng nhóm phải được cộng hoặc giới hạn theo quy tắc thống nhất trước khi nhân với nhóm khác.

Không cộng trùng chỉ số từ nhiều nguồn tham chiếu đến cùng một hiệu ứng.

Hiển thị bảng phân tích nguồn chỉ số để người chơi hiểu vì sao nhân vật mạnh lên hoặc yếu đi.

Lực chiến tổng hợp phải tính đến khả năng chiến đấu thực tế nhưng chỉ mang tính tham khảo.

## 28. Cân bằng các trường phái

Mỗi trường phái phải có ưu điểm, nhược điểm và tình huống sử dụng riêng.

Không tạo một trường phái mạnh nhất trong mọi hoạt động.

Kiểm tra cân bằng ở các tình huống:

- Săn quái thông thường.
- Săn quái tinh anh.
- Khiêu chiến Boss.
- Chiến đấu kéo dài.
- Chiến đấu ngắn.
- Tiết kiệm linh lực.
- Tiết kiệm đan dược.
- Tu luyện.
- Auto Farm.
- Tiến trình offline.

Các trường phái chưa có hệ thống hỗ trợ hoàn chỉnh ở phiên bản hiện tại phải có cơ chế cơ bản đủ để chơi được.

Không cấp lợi thế vô điều kiện chỉ vì trường phái đó hiếm hơn.

## 29. Nâng cấp hệ thống tự động hóa

Bổ sung:

- Tự động tu luyện công pháp.
- Tự động tăng độ thuần thục.
- Tự động lĩnh ngộ.
- Tự động sử dụng tài nguyên công pháp.
- Tự động nâng cấp kinh mạch.
- Tự động củng cố căn cơ.
- Tự động giảm tâm ma theo điều kiện.
- Tự động lựa chọn thần thông theo chiến thuật.

Mỗi chức năng phải có:

- Công tắc bật hoặc tắt.
- Điều kiện kích hoạt.
- Điều kiện dừng.
- Giới hạn tiêu hao.
- Mức tài nguyên tối thiểu cần giữ lại.
- Mục tiêu nâng cấp.

Không tự động thực hiện các hành động có tính thay đổi lớn như:

- Chuyển đổi trường phái.
- Thay đổi linh căn.
- Thay đổi thể chất.
- Đặt lại thiên phú.
- Dung hợp công pháp hiếm.

Trừ khi người chơi đã thiết lập và xác nhận rõ ràng.

## 30. Nâng cấp tiến trình ngoại tuyến

Tích hợp các hệ thống mới vào Offline Simulator.

Các hoạt động ngoại tuyến hợp lệ:

- Tu luyện nhân vật.
- Tu luyện công pháp.
- Tăng độ thuần thục.
- Ngộ đạo.
- Củng cố căn cơ.
- Khai mở kinh mạch nếu đã cấu hình.
- Săn quái tự động.
- Hồi phục theo cơ chế hiện có.

Phân biệt hoạt động chính và hoạt động phụ trợ.

Kế thừa quy tắc một hoạt động chính tại cùng một thời điểm của V0.2.0.

Ví dụ:

- Tu luyện nhân vật có thể đồng thời tăng độ thuần thục tâm pháp đang sử dụng nếu công pháp cho phép.
- Săn quái có thể tăng độ thuần thục thần thông thực sự được sử dụng.
- Ngộ đạo chuyên sâu là hoạt động chính riêng.
- Không cộng toàn bộ phần thưởng của nhiều hoạt động chính cho cùng một khoảng thời gian.

Phải tính đúng:

- Thời gian ngoại tuyến hợp lệ.
- Giới hạn offline.
- Tài nguyên tiêu hao.
- Tốc độ lĩnh ngộ.
- Điều kiện dừng.
- Cấp độ tối đa.
- Hiệu ứng hết hạn.
- Phần thưởng.

Không nhận trùng tiến trình khi tải lại trang hoặc mở nhiều tab.

Sử dụng mô phỏng theo sự kiện hoặc theo lô để tối ưu hiệu suất.

## 31. Nâng cấp hệ thống vật phẩm và kinh tế

Bổ sung các tài nguyên:

- Công Pháp Tàn Quyển.
- Thần Thông Tàn Quyển.
- Ngộ Đạo Thạch.
- Linh Căn Tinh Hoa.
- Thể Chất Tinh Hoa.
- Thiên Phú Tinh Hoa.
- Kinh Mạch Tinh Hoa.
- Kiếm Ý Tinh Hoa.
- Hồn Tinh.
- Huyết Tinh.
- Ngũ Hành Tinh Thạch.
- Đạo Tâm Thạch.
- Truyền Thừa Lệnh.

Bổ sung đan dược:

- Tẩy Linh Đan.
- Khai Mạch Đan.
- Ngộ Đạo Đan.
- Cố Bản Đan.
- Dưỡng Hồn Đan.
- Luyện Thể Đan.
- Thanh Tâm Đan nâng cao.
- Tẩy Tủy Đan.

Tái sử dụng các vật phẩm tương đương đã tồn tại.

Tích hợp tài nguyên mới vào:

- Loot Table.
- Phần thưởng Boss.
- Cửa hàng.
- Thành tựu.
- Truyền thừa.
- Nhiệm vụ phù hợp.

Không làm mất giá trị tài nguyên và trang bị đã có từ V0.2.0.

Không triển khai toàn bộ hệ thống luyện đan, luyện khí và nghề nghiệp trong phiên bản này vì đó là trọng tâm của V0.4.0.

## 32. Nâng cấp hệ thống độ khó

Tích hợp độ khó hiện có vào:

- Tốc độ lĩnh ngộ.
- Chi phí nâng cấp công pháp.
- Chi phí khai mở kinh mạch.
- Tỷ lệ thức tỉnh linh căn.
- Tỷ lệ tiến hóa thể chất.
- Tỷ lệ dung hợp công pháp.
- Mức độ ảnh hưởng của tâm ma.
- Chi phí củng cố căn cơ.
- Tỷ lệ xuất hiện cơ duyên.
- Phần thưởng truyền thừa.

Không tự ý thay đổi độ khó đã chọn.

Các hệ số mới phải có giá trị mặc định tương thích với dữ liệu cũ.

Đối với độ khó tùy chỉnh, hiển thị các thông số mới trong nhóm cài đặt nâng cao.

## 33. Nâng cấp giao diện người dùng

Giữ nguyên phong cách tối giản hiện đại của các phiên bản trước.

Bổ sung hoặc nâng cấp các trang:

### Nhân vật

- Thông tin con đường tu đạo.
- Linh căn.
- Thể chất.
- Thiên phú.
- Căn cơ.
- Tâm cảnh.
- Đạo tâm.
- Thần thức.
- Bảng phân tích chỉ số.

### Công pháp

- Công pháp đang trang bị.
- Công pháp đã học.
- Độ thuần thục.
- Tiến độ lĩnh ngộ.
- Nâng cấp.
- So sánh.
- Dung hợp.

### Thần thông

- Danh sách kỹ năng.
- Ô kỹ năng.
- Điều kiện kích hoạt.
- Thứ tự ưu tiên.
- Chi phí linh lực.
- Thời gian hồi chiêu.

### Tu đạo

- Lựa chọn trường phái.
- Tiến độ chủ tu.
- Tiến độ phụ tu.
- Đặc điểm trường phái.
- Công pháp tương thích.

### Kinh mạch

- Sơ đồ kinh mạch đơn giản.
- Tiến độ khai mở.
- Chỉ số nhận được.
- Điều kiện nâng cấp.

### Thiên phú

- Cây thiên phú.
- Điểm còn lại.
- Nút đã mở khóa.
- Điều kiện phụ thuộc.
- Đặt lại thiên phú.

### Tàng Kinh Các

- Thư viện công pháp.
- Bộ lọc.
- Tìm kiếm.
- Công pháp chưa phát hiện.
- Truyền thừa.

### Ngộ đạo

- Đối tượng lĩnh ngộ.
- Tiến độ.
- Chi phí.
- Thời gian dự kiến.
- Hiệu ứng Đốn Ngộ.

Không tạo quá nhiều mục điều hướng chính gây rối giao diện.

Có thể gom các hệ thống liên quan thành tab hoặc nhóm chức năng.

Giao diện phải hoạt động tốt trên desktop và điện thoại.

Không tràn chiều ngang.

Hỗ trợ chế độ sáng và tối nếu phiên bản hiện tại đã có.

## 34. Nâng cấp Dashboard tổng quan

Bổ sung thông tin:

- Con đường tu đạo.
- Công pháp chủ tu.
- Tiến độ lĩnh ngộ.
- Căn cơ.
- Tâm cảnh.
- Điểm thiên phú chưa sử dụng.
- Trạng thái kinh mạch.
- Thần thông đang trang bị.
- Hiệu ứng đang hoạt động.
- Hoạt động tu luyện hiện tại.

Ưu tiên hiển thị thông tin quan trọng.

Cho phép thu gọn các thông tin nâng cao.

Không làm Dashboard trở nên quá tải.

## 35. Hệ thống hướng dẫn và mở khóa

Không mở khóa toàn bộ hệ thống ngay khi tạo nhân vật.

Thiết lập lộ trình đề xuất:

- Phàm Nhân: giới thiệu linh căn, thể chất và thiên phú.
- Luyện Thể: mở khóa luyện thể và kinh mạch cơ bản.
- Luyện Khí: mở khóa trường phái, công pháp và thần thông.
- Trúc Cơ: mở khóa củng cố căn cơ và ngộ đạo nâng cao.
- Kim Đan: mở khóa phụ tu và dung hợp công pháp.
- Nguyên Anh: mở rộng luyện thần và truyền thừa nâng cao.
- Hóa Thần trở lên: mở rộng các giới hạn phát triển phù hợp.

Đối với nhân vật cũ đã vượt qua các mốc trên, mở khóa chức năng tương ứng sau khi migration thành công.

Bổ sung hướng dẫn ngắn khi người chơi lần đầu tiếp cận mỗi hệ thống.

Không bắt buộc người chơi phải đọc hướng dẫn dài hoặc thực hiện lại hướng dẫn đã hoàn thành.

## 36. Hệ thống thành tựu mới

Triển khai các thành tựu:

- Vạn Pháp Khởi Nguyên: học công pháp đầu tiên.
- Nhất Kiếm Nhập Đạo: lựa chọn Kiếm Tu.
- Nhục Thân Thành Đạo: lựa chọn Thể Tu.
- Vạn Pháp Tùy Tâm: lựa chọn Pháp Tu.
- Nghịch Thiên Chi Lộ: lựa chọn Ma Tu.
- Thần Hồn Bất Diệt: lựa chọn Hồn Tu.
- Bách Pháp Tinh Thông: học 100 công pháp.
- Đăng Phong Tạo Cực: đạt độ thuần thục tương ứng.
- Vạn Kiếm Quy Tông: lĩnh ngộ công pháp tương ứng.
- Chu Thiên Viên Mãn: hoàn thành các kinh mạch yêu cầu.
- Căn Cơ Vô Khuyết: đạt căn cơ cao nhất.
- Đạo Tâm Kiên Định: đạt mốc đạo tâm yêu cầu.
- Thiên Phú Dị Bẩm: thức tỉnh thiên phú hiếm.
- Huyết Mạch Thức Tỉnh: tiến hóa thể chất.
- Vạn Đạo Đồng Tu: phát triển nhiều trường phái hợp lệ.
- Truyền Thừa Chi Nhân: hoàn thành truyền thừa đầu tiên.

Các thành tựu phải có điều kiện kiểm tra thực tế.

Không cấp thành tựu nhiều lần.

Không tạo thành tựu không thể đạt được trong phạm vi nội dung hiện tại mà không đánh dấu là nội dung tương lai.

## 37. Kiến trúc kỹ thuật

Bổ sung hoặc mở rộng các module tương đương:

- Cultivation Path System.
- Technique System.
- Technique Mastery System.
- Skill System.
- Element System.
- Spiritual Root System.
- Physique System.
- Talent System.
- Talent Tree.
- Meridian System.
- Foundation System.
- Mental State System.
- Enlightenment System.
- Technique Fusion System.
- Inheritance System.
- Character Build System.
- Stat Calculation Engine.

Tích hợp với:

- Combat Engine.
- Inventory System.
- Equipment System.
- Loot System.
- Shop System.
- Offline Simulator.
- Achievement System.
- Save System.

Không bắt buộc đổi tên hoặc tái cấu trúc module đang hoạt động tốt.

Tách dữ liệu cấu hình khỏi logic gameplay.

Sử dụng ID ổn định.

Sử dụng cơ chế ngẫu nhiên có seed hoặc giải pháp tương đương.

Tương thích với hệ thống số học lớn hiện có.

Tránh phụ thuộc vòng giữa các module.

Không tạo nhiều nguồn dữ liệu khác nhau cho cùng một chỉ số nhân vật.

## 38. Migration dữ liệu V0.2.0 sang V0.3.0

Bổ sung cấu trúc lưu trữ cho:

- Con đường chủ tu.
- Con đường phụ tu.
- Công pháp đã sở hữu.
- Công pháp đã học.
- Công pháp đang trang bị.
- Độ thuần thục.
- Kinh nghiệm công pháp.
- Thần thông.
- Cấu hình kỹ năng.
- Linh căn nâng cao.
- Thể chất.
- Thiên phú.
- Cây thiên phú.
- Điểm thiên phú.
- Kinh mạch.
- Căn cơ.
- Tâm cảnh.
- Đạo tâm.
- Tâm ma.
- Điểm ngộ đạo.
- Truyền thừa.
- Cấu hình nhân vật.
- Thiết lập tự động hóa mới.

Yêu cầu:

- Sao lưu dữ liệu cũ.
- Chuyển đổi dữ liệu an toàn.
- Giữ nguyên dữ liệu hiện có.
- Bổ sung giá trị mặc định hợp lệ.
- Cấp bù phần thưởng hồi tố nếu phù hợp.
- Không cấp bù nhiều lần.
- Không làm thay đổi ngẫu nhiên thuộc tính cũ.
- Kiểm tra tính hợp lệ trước khi ghi dữ liệu mới.
- Hỗ trợ khôi phục nếu migration thất bại.
- Không cho phép migration chạy lặp gây nhân đôi dữ liệu.

Cập nhật saveVersion và gameVersion theo kiến trúc hiện tại.

## 39. Nội dung tối thiểu hướng tới

Phiên bản V0.3.0 hướng tới:

- 10 trường phái tu đạo.
- 100 mẫu công pháp.
- 60 thần thông.
- 15 nguyên tố.
- 18 thể chất.
- 40 thiên phú.
- 48 nút cây thiên phú.
- 8 kinh mạch.
- 10 truyền thừa.
- 15 tài nguyên mới.
- 8 loại đan dược liên quan.
- 16 thành tựu mới.
- 5 bộ cấu hình nhân vật.

Ưu tiên chất lượng, tính khác biệt và khả năng hoạt động thực tế.

Không tạo dữ liệu sao chép chỉ để đủ số lượng.

Nếu giới hạn kỹ thuật không cho phép hoàn thành toàn bộ số lượng mục tiêu, ưu tiên triển khai hoàn chỉnh hệ thống cốt lõi, ghi rõ số lượng thực tế và những nội dung còn thiếu.

## 40. Kiểm thử bắt buộc

Thực hiện kiểm thử các nhóm chức năng:

### Dữ liệu

- Migration từ V0.2.0.
- Khôi phục bản lưu.
- Lưu và tải công pháp.
- Lưu và tải cấu hình nhân vật.
- Không nhân đôi điểm thiên phú.
- Không nhân đôi phần thưởng truyền thừa.

### Nhân vật

- Lựa chọn trường phái.
- Chuyển đổi trường phái.
- Chủ tu và phụ tu.
- Thức tỉnh linh căn.
- Tiến hóa thể chất.
- Nâng cấp thiên phú.
- Đặt lại cây thiên phú.
- Khai mở kinh mạch.
- Củng cố căn cơ.
- Tăng và giảm tâm ma.

### Công pháp

- Nhận bí tịch.
- Học công pháp.
- Trang bị công pháp.
- Tháo công pháp.
- Tăng độ thuần thục.
- Dung hợp công pháp.
- Xử lý bí tịch trùng lặp.
- Kiểm tra điều kiện cảnh giới.

### Chiến đấu

- Thần thông chủ động.
- Thần thông bị động.
- Thời gian hồi chiêu.
- Tiêu hao linh lực.
- Tương khắc nguyên tố.
- Hiệu ứng cộng dồn.
- Chiến thuật tự động.
- Auto Farm.
- Boss.
- Thay đổi cấu hình chiến đấu.

### Offline và hiệu suất

- Tu luyện công pháp offline.
- Săn quái offline.
- Ngộ đạo offline.
- Điều kiện dừng tự động.
- Không cộng trùng thời gian.
- Không nhận trùng phần thưởng.
- Mở nhiều tab.
- Tải lại trang.
- Chơi trên điện thoại.
- Chơi khi mất kết nối Internet.

### Kiểm thử hồi quy

Kiểm tra toàn bộ chức năng cốt lõi của V0.1.0 và V0.2.0 vẫn hoạt động chính xác.

Không tuyên bố kiểm thử thành công nếu chưa thực sự chạy kiểm thử.

Ghi rõ các kiểm thử không thể thực hiện do giới hạn môi trường.

## 41. Quy trình phát triển và quản lý tiến độ

Tiếp tục sử dụng hệ thống quản lý tiến độ đã thiết lập.

Duy trì:

- MASTER_PROMPT.md.
- DEVELOPMENT_STATUS.md.
- TASKS.md.
- CHANGELOG.md.
- ARCHITECTURE.md.
- ROADMAP.md.
- HANDOVER.md.
- docs/prompts/PROMPT_V0.3.0.md.

Chia V0.3.0 thành các nhóm triển khai:

### Giai đoạn A – Nền tảng

- Rà soát V0.2.0.
- Sao lưu.
- Kiến trúc dữ liệu.
- Migration.
- Hệ thống tính chỉ số tập trung.

### Giai đoạn B – Con đường tu đạo

- Trường phái.
- Chủ tu.
- Phụ tu.
- Nguyên tố.
- Linh căn nâng cao.

### Giai đoạn C – Vạn pháp

- Công pháp.
- Độ thuần thục.
- Thần thông.
- Tích hợp chiến đấu.
- Tàng Kinh Các.

### Giai đoạn D – Căn cơ

- Thể chất.
- Thiên phú.
- Cây thiên phú.
- Kinh mạch.
- Căn cơ.
- Tâm cảnh.

### Giai đoạn E – Ngộ đạo

- Ngộ đạo.
- Dung hợp công pháp.
- Truyền thừa.
- Cấu hình nhân vật.
- Tài nguyên mới.

### Giai đoạn F – Hoàn thiện

- Tự động hóa.
- Offline.
- Giao diện.
- Cân bằng.
- Kiểm thử.
- Tối ưu hiệu suất.
- Hoàn thiện tài liệu.

Sau mỗi nhóm công việc:

1. Lưu mã nguồn.
2. Chạy kiểm thử phù hợp.
3. Sửa lỗi phát hiện được.
4. Cập nhật TASKS.md.
5. Cập nhật DEVELOPMENT_STATUS.md.
6. Cập nhật CHANGELOG.md.
7. Cập nhật ARCHITECTURE.md nếu có thay đổi.
8. Cập nhật HANDOVER.md.
9. Ghi rõ điểm dừng và tác vụ tiếp theo.
10. Tạo commit nếu môi trường hỗ trợ.

Không đợi đến cuối phiên bản mới lưu tiến độ.

## 42. Phòng ngừa gián đoạn do hết token

Nếu không thể hoàn thành toàn bộ V0.3.0 trong một lượt:

- Ưu tiên hoàn thành nhóm công việc hiện tại nếu có thể.
- Lưu các thay đổi đã thực hiện.
- Ghi rõ chức năng đang dang dở.
- Ghi rõ tệp mã nguồn liên quan.
- Ghi rõ kết quả kiểm thử gần nhất.
- Ghi rõ lỗi chưa xử lý.
- Ghi rõ tác vụ tiếp theo.
- Duy trì trạng thái dự án có thể chạy được nếu có thể.

Khi nhận yêu cầu tiếp tục:

- Đọc tài liệu quản lý tiến độ.
- Đối chiếu với mã nguồn thực tế.
- Tiếp tục chính xác từ điểm dừng.
- Không làm lại những phần đã hoàn thành.
- Không xây dựng lại dự án từ đầu.

Không tuyên bố hoàn thành hoặc lưu dữ liệu nếu chưa thực sự thực hiện được.

## 43. Tiêu chí nghiệm thu V0.3.0

Phiên bản chỉ được xác nhận hoàn thành khi:

- Dữ liệu V0.2.0 được bảo toàn.
- Migration hoạt động chính xác.
- Các trường phái tu đạo có cơ chế thực tế.
- Công pháp có thể học, trang bị và nâng cấp.
- Thần thông hoạt động trong chiến đấu tự động.
- Nguyên tố ảnh hưởng đúng theo quy tắc.
- Linh căn và thể chất hoạt động.
- Cây thiên phú hoạt động.
- Kinh mạch và căn cơ ảnh hưởng đến nhân vật.
- Tâm cảnh và ngộ đạo có tác dụng thực tế.
- Tàng Kinh Các hoạt động.
- Dung hợp và truyền thừa hoạt động.
- Cấu hình nhân vật không nhân đôi vật phẩm.
- Offline không cộng trùng tiến trình.
- Các chức năng cũ vẫn hoạt động.
- Giao diện hỗ trợ desktop và điện thoại.
- Không có lỗi nghiêm trọng đã biết.
- Các tài liệu quản lý được cập nhật.
- Các kiểm thử bắt buộc được thực hiện và đạt yêu cầu.

Nếu còn nội dung bắt buộc chưa hoàn thành, giữ trạng thái In Development hoặc Unreleased.

## 44. Cập nhật thông tin phiên bản

Sau khi đáp ứng tiêu chí nghiệm thu, cập nhật phiên bản chính thức:

**V0.3.0 – Vạn Pháp Quy Tông**

Thông điệp:

**Vạn pháp đồng nguyên – Dĩ thân chứng đạo**

Cập nhật:

- Số phiên bản.
- Nhật ký cập nhật trong game.
- CHANGELOG.md.
- ROADMAP.md.
- DEVELOPMENT_STATUS.md.
- HANDOVER.md.

Giữ nguyên thông tin tác giả và bản quyền hiện có.

## 45. Báo cáo sau triển khai

Báo cáo:

- Phiên bản hiện tại.
- Các chức năng đã hoàn thành.
- Các chức năng được nâng cấp.
- Các module và tệp đã thay đổi.
- Kết quả migration.
- Số lượng công pháp thực tế.
- Số lượng thần thông thực tế.
- Số lượng trường phái thực tế.
- Số lượng thiên phú và thể chất thực tế.
- Các kiểm thử đã chạy.
- Các lỗi đã sửa.
- Các lỗi còn tồn tại.
- Các chức năng chưa hoàn thành.
- Các giới hạn kỹ thuật.
- Các quyết định thiết kế đã tự thực hiện.
- Trạng thái tài liệu quản lý.
- Đề xuất chuẩn bị V0.4.0.

## 46. Mệnh lệnh thực thi cuối cùng

Hãy bắt đầu thực hiện ngay việc cập nhật Tu Tiên Phi Thăng lên V0.3.0 – Vạn Pháp Quy Tông.

Đọc tài liệu quản lý dự án, kiểm tra mã nguồn hiện tại, tạo điểm sao lưu và triển khai theo từng nhóm công việc.

Không chỉ mô tả ý tưởng.

Không xây dựng lại dự án.

Không làm mất dữ liệu.

Không tạo chức năng giả.

Không bỏ qua quy trình kiểm thử.

Không đợi đến cuối phiên bản mới lưu tiến độ.

Hãy trực tiếp lập trình, tích hợp, kiểm thử, sửa lỗi và cập nhật tài liệu sau mỗi nhóm công việc.

Mục tiêu cuối cùng là biến Tu Tiên Phi Thăng từ một game Idle RPG tu luyện và chiến đấu cơ bản thành một trò chơi có hệ thống phát triển nhân vật chuyên sâu, đa dạng trường phái, nhiều cách xây dựng sức mạnh và khả năng mở rộng lâu dài đến V1.0.0.