# PROMPT CẬP NHẬT GAME TU TIÊN PHI THĂNG

## V0.2.0 – BƯỚC VÀO TU CHÂN

**Thông điệp phiên bản: Nhất kiếm nhập thế – Vạn lý cầu đạo**

## 1. Yêu cầu tổng quát

Tiếp tục phát triển dự án Tu Tiên Phi Thăng dựa trên Master Prompt V1.0 và phiên bản V0.1.0 – Khởi Nguyên đã được triển khai.

Hãy trực tiếp cập nhật mã nguồn dự án hiện tại lên phiên bản V0.2.0 – Bước Vào Tu Chân.

Không tạo một dự án mới.

Trước khi thực hiện cập nhật:

- Kiểm tra toàn bộ mã nguồn hiện tại.
- Kiểm tra kiến trúc và cấu trúc dữ liệu.
- Kiểm tra các tính năng đã triển khai.
- Xác định những chức năng cần bổ sung hoặc nâng cấp.
- Kiểm tra các lỗi tồn tại trong phiên bản trước.
- Tái sử dụng các thành phần đang hoạt động tốt.

Tuyệt đối không:

- Xóa dữ liệu nhân vật hiện tại.
- Đặt lại tiến trình tu luyện.
- Xóa tài nguyên và vật phẩm đã sở hữu.
- Thay đổi cảnh giới người chơi ngoài ý muốn.
- Xóa chức năng đang hoạt động.
- Tạo các nút bấm hoặc tính năng giả.
- Xây dựng lại toàn bộ dự án khi không cần thiết.

Các tính năng mới phải tương thích với hệ thống cũ và định hướng phát triển lâu dài của Master Prompt.

## 2. Nâng cấp hệ thống chiến đấu

Xây dựng hệ thống chiến đấu tự động hoàn chỉnh hơn, có khả năng mở rộng cho các phiên bản sau.

Mỗi trận chiến phải sử dụng các chỉ số thực tế của nhân vật và đối thủ.

Các chỉ số chiến đấu bao gồm:

- Sinh mệnh tối đa.
- Sinh mệnh hiện tại.
- Linh lực tối đa.
- Linh lực hiện tại.
- Công kích.
- Phòng ngự.
- Tốc độ.
- Chính xác.
- Né tránh.
- Tỷ lệ bạo kích.
- Sát thương bạo kích.
- Xuyên giáp.
- Kháng sát thương.
- Hút máu.
- Hồi phục.
- Kháng hiệu ứng.
- Sát thương nguyên tố.

Nếu phiên bản trước đã có các chỉ số tương đương, hãy tái sử dụng thay vì tạo dữ liệu trùng lặp.

### 2.1. Cơ chế chiến đấu

- Chiến đấu hoàn toàn tự động.
- Tốc độ quyết định tần suất hành động.
- Nhân vật và đối thủ có thể sử dụng kỹ năng.
- Kỹ năng tiêu hao linh lực và có thời gian hồi chiêu.
- Có cơ chế đòn đánh thường.
- Có cơ chế bạo kích, né tránh và xuyên giáp.
- Có hiệu ứng trạng thái.
- Có giới hạn thời gian trận đấu.
- Có kết quả thắng, thua hoặc rút lui.
- Phần thưởng chỉ được nhận một lần cho mỗi chiến thắng hợp lệ.

Cho phép người chơi lựa chọn tốc độ hiển thị chiến đấu:

- x1.
- x2.
- x3.
- x5.

Tốc độ hiển thị không được làm tăng phần thưởng hoặc thay đổi kết quả mô phỏng ngoài quy tắc thiết kế.

### 2.2. Công thức sát thương

Sử dụng công thức cơ sở:

Phòng ngự hiệu dụng = max(0, Phòng ngự đối thủ × (1 − Tỷ lệ xuyên giáp))

Sát thương cơ sở = Công kích × Hệ số kỹ năng × K / (K + Phòng ngự hiệu dụng)

Trong đó K là hệ số cân bằng phòng ngự, được cấu hình theo cấp sức mạnh hoặc cảnh giới.

Sát thương cuối cùng tiếp tục chịu ảnh hưởng bởi:

- Bạo kích.
- Nguyên tố.
- Hiệu ứng trạng thái.
- Kháng sát thương.
- Hệ số biến động ngẫu nhiên.

Biến động sát thương mặc định nằm trong khoảng 95% đến 105%.

Phải giới hạn các chỉ số phần trăm để tránh trường hợp miễn nhiễm hoàn toàn, né tránh tuyệt đối hoặc sát thương vô hạn ngoài cơ chế đặc biệt được thiết kế.

Tất cả công thức phải được đặt trong module chiến đấu riêng, không viết trực tiếp vào giao diện.

### 2.3. Hiệu ứng trạng thái

Triển khai các hiệu ứng cơ bản:

- Thiêu đốt: gây sát thương theo thời gian.
- Trúng độc: gây sát thương liên tục.
- Đóng băng: hạn chế hành động.
- Choáng: tạm thời không thể tấn công.
- Suy yếu: giảm công kích.
- Phá giáp: giảm phòng ngự.
- Hồi phục: phục hồi sinh mệnh theo thời gian.
- Hộ thuẫn: hấp thụ sát thương.
- Cường công: tăng công kích.
- Hộ thể: tăng phòng ngự.

Mỗi hiệu ứng phải có thời gian tồn tại, nguồn tạo hiệu ứng, quy tắc cộng dồn và điều kiện kết thúc.

Boss có thể kháng một phần hiệu ứng để tránh bị khống chế liên tục.

## 3. Hệ thống chiến thuật tự động

Cho phép người chơi lựa chọn một trong các chiến thuật:

### Công kích

- Ưu tiên kỹ năng gây sát thương.
- Tập trung kết thúc trận đấu nhanh.
- Sử dụng tài nguyên linh lực tích cực hơn.

### Cân bằng

- Kết hợp tấn công và phòng thủ.
- Sử dụng kỹ năng theo tình huống.
- Là chiến thuật mặc định.

### Phòng thủ

- Ưu tiên hồi phục và hộ thuẫn.
- Hạn chế tiêu hao tài nguyên.
- Phù hợp với đối thủ mạnh.

### Tùy chỉnh

Cho phép người chơi thiết lập:

- Thứ tự ưu tiên kỹ năng.
- Ngưỡng sinh mệnh sử dụng đan dược.
- Ngưỡng linh lực sử dụng đan dược.
- Ngưỡng sinh mệnh tự động rút lui.
- Số lượng đan dược tối đa sử dụng mỗi trận.
- Mức độ ưu tiên kỹ năng phòng thủ.
- Điều kiện dừng săn quái.

## 4. Hệ thống quái vật

Phân loại đối thủ thành:

1. Dã thú.
2. Yêu thú.
3. Linh thú hoang dã.
4. Ma thú.
5. Tà tu.
6. Ma tu.
7. Tu sĩ đối địch.
8. Khôi lỗi.
9. Cổ thú.
10. Boss khu vực.

Mỗi quái vật phải có:

- ID duy nhất.
- Tên.
- Mô tả.
- Hình đại diện hoặc biểu tượng.
- Loại quái vật.
- Cảnh giới.
- Tiểu cảnh giới.
- Thuộc tính nguyên tố.
- Sinh mệnh.
- Linh lực.
- Công kích.
- Phòng ngự.
- Tốc độ.
- Kỹ năng.
- Độ hiếm.
- Bảng phần thưởng.
- Khu vực xuất hiện.
- Điều kiện xuất hiện.

Phân loại độ mạnh:

- Thông thường.
- Tinh anh.
- Thủ lĩnh.
- Boss.
- Boss ẩn.

Quái vật phải có dữ liệu cấu hình riêng để dễ dàng bổ sung trong các phiên bản sau.

## 5. Hệ thống bản đồ Phàm Giới

Xây dựng giao diện bản đồ theo dạng danh sách khu vực hoặc các thẻ địa điểm hiện đại.

Không yêu cầu xây dựng bản đồ di chuyển 3D hoặc điều khiển nhân vật trực tiếp.

### 5.1. Danh sách khu vực

1. Thanh Vân Thôn – Phàm Nhân.
2. Hắc Phong Lâm – Luyện Thể.
3. Thanh Vân Sơn – Luyện Khí.
4. Vạn Thú Cốc – Trúc Cơ.
5. Xích Viêm Sơn Mạch – Kim Đan.
6. Huyền Băng Cốc – Nguyên Anh.
7. U Minh Cấm Địa – Hóa Thần.
8. Vô Tận Hải – Luyện Hư.
9. Thượng Cổ Chiến Trường – Hợp Thể.
10. Thiên Uyên – Đại Thừa.
11. Phi Thăng Đài – Độ Kiếp.

Mỗi khu vực có:

- Cảnh giới đề xuất.
- Điều kiện mở khóa.
- Mật độ linh khí.
- Mức độ nguy hiểm.
- Danh sách quái vật.
- Boss khu vực.
- Tài nguyên có thể thu thập.
- Tỷ lệ xuất hiện quái tinh anh.
- Tỷ lệ xuất hiện Boss ẩn.
- Phần thưởng đặc trưng.
- Tiến độ khám phá.

Người chơi có thể lựa chọn khu vực đã mở khóa để chiến đấu.

Không bắt buộc cảnh giới nhân vật phải bằng cảnh giới đề xuất nếu đã đáp ứng điều kiện mở khóa.

Hiển thị cảnh báo nếu sức mạnh đối thủ vượt quá khả năng dự kiến của nhân vật.

## 6. Hệ thống Boss

Mỗi khu vực có ít nhất một Boss riêng.

Danh sách Boss đề xuất:

- Hắc Phong Lang Vương.
- Thanh Mộc Yêu Vương.
- Tam Đầu Huyền Xà.
- Xích Viêm Hỏa Long.
- Huyền Băng Ma Giao.
- U Minh Quỷ Vương.
- Thâm Hải Cự Kình.
- Thượng Cổ Chiến Hồn.
- Thiên Uyên Ma Tôn.
- Thủ Hộ Giả Phi Thăng Đài.

Boss phải có:

- Sinh mệnh cao hơn quái thông thường.
- Kỹ năng đặc trưng.
- Cơ chế chiến đấu riêng.
- Giai đoạn chiến đấu.
- Phần thưởng đặc biệt.
- Điều kiện khiêu chiến.
- Thời gian hồi phục hoặc tái xuất hiện.

Các cơ chế Boss có thể gồm:

- Cuồng bạo khi sinh mệnh thấp.
- Tạo hộ thuẫn.
- Hồi phục.
- Triệu hồi quái phụ.
- Tấn công diện rộng.
- Thay đổi thuộc tính nguyên tố.

Không sử dụng cùng một bộ kỹ năng cho toàn bộ Boss.

Phần thưởng Boss phải có giá trị tương xứng với độ khó.

## 7. Hệ thống phần thưởng chiến đấu

Sau khi chiến thắng, người chơi có thể nhận:

- Linh thạch.
- Tu vi.
- Yêu đan.
- Linh dược.
- Khoáng thạch.
- Trang bị.
- Pháp bảo.
- Đan dược.
- Nguyên liệu cường hóa.
- Vật phẩm đặc biệt.

Xây dựng hệ thống Loot Table.

Mỗi phần thưởng có:

- ID vật phẩm.
- Số lượng tối thiểu.
- Số lượng tối đa.
- Xác suất rơi.
- Điều kiện nhận.
- Độ hiếm.

Phân biệt phần thưởng chắc chắn và phần thưởng ngẫu nhiên.

Tỷ lệ rơi vật phẩm chịu ảnh hưởng có giới hạn bởi khí vận, độ khó và hiệu ứng phù hợp.

Không cho phép người chơi tải lại trang để nhận lại phần thưởng của trận chiến đã hoàn thành.

## 8. Hệ thống trang bị

### 8.1. Các vị trí trang bị

- Vũ khí.
- Pháp bảo.
- Mũ.
- Áo giáp.
- Giày.
- Dây chuyền.
- Nhẫn.
- Ngọc bội.
- Hộ thân phù.

### 8.2. Phân loại vũ khí

- Kiếm.
- Đao.
- Thương.
- Côn.
- Cung.
- Pháp trượng.
- Phi kiếm.
- Quyền sáo.
- Pháp khí đặc biệt.

Mỗi loại vũ khí có đặc điểm riêng về tốc độ, công kích và hiệu ứng.

### 8.3. Phẩm chất trang bị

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

Trong phiên bản V0.2.0, ưu tiên triển khai từ Thường đến Linh phẩm.

Các phẩm chất cao hơn chỉ chuẩn bị cấu trúc dữ liệu, chưa đưa vào bảng rơi vật phẩm thông thường của Phàm Giới.

### 8.4. Thuộc tính trang bị

Mỗi trang bị có:

- ID vật phẩm gốc.
- ID cá thể trang bị duy nhất.
- Tên.
- Phẩm chất.
- Cấp độ.
- Cảnh giới yêu cầu.
- Loại trang bị.
- Chỉ số cơ bản.
- Thuộc tính bổ sung.
- Cấp cường hóa.
- Hiệu ứng đặc biệt.
- Giá bán.
- Trạng thái khóa.
- Trạng thái đang sử dụng.

Các trang bị có thuộc tính ngẫu nhiên phải được lưu đầy đủ sau khi tạo.

Không tạo lại thuộc tính ngẫu nhiên khi tải game.

### 8.5. Quản lý trang bị

Cho phép người chơi:

- Trang bị.
- Tháo trang bị.
- So sánh với trang bị hiện tại.
- Khóa trang bị.
- Mở khóa trang bị.
- Bán.
- Phân giải.
- Cường hóa.
- Trang bị nhanh theo bộ lọc.

Khi thay đổi trang bị, các chỉ số nhân vật phải được cập nhật chính xác.

Không cộng trùng chỉ số khi tải lại trang hoặc thay đổi trang bị nhiều lần.

## 9. Hệ thống pháp bảo

Pháp bảo là một loại trang bị đặc biệt có khả năng tạo hiệu ứng chiến đấu.

Triển khai tối thiểu các pháp bảo sau:

- Tụ Linh Châu: hỗ trợ tốc độ tu luyện.
- Hộ Tâm Kính: tạo hộ thuẫn.
- Thanh Vân Phi Kiếm: gây sát thương bổ sung.
- Huyền Thiên Tháp: tăng khả năng phòng thủ.
- Trấn Hồn Linh: có khả năng gây choáng.
- Xích Viêm Châu: gây hiệu ứng thiêu đốt.
- Huyền Băng Ấn: làm chậm hoặc đóng băng đối thủ.
- Thanh Mộc Hồ Lô: hỗ trợ hồi phục.

Mỗi pháp bảo có điều kiện kích hoạt, hiệu ứng, cấp độ, phẩm chất và thời gian hồi chiêu nếu cần thiết.

Chuẩn bị cấu trúc cho hệ thống pháp bảo bản mệnh trong các phiên bản sau.

## 10. Hệ thống cường hóa trang bị

Cho phép cường hóa trang bị từ +0 đến +15.

Cường hóa sử dụng:

- Linh thạch.
- Cường Hóa Thạch.
- Nguyên liệu đặc biệt ở cấp cao.

Cường hóa thành công giúp tăng chỉ số cơ bản của trang bị.

Tỷ lệ thành công đề xuất:

- +1 đến +3: 100%.
- +4 đến +6: 85%.
- +7 đến +9: 65%.
- +10 đến +12: 45%.
- +13 đến +15: 25%.

Các tỷ lệ trên là dữ liệu cấu hình ban đầu, được phép điều chỉnh sau kiểm thử.

Ở độ khó mặc định:

- Thất bại không phá hủy trang bị.
- Thất bại không làm giảm cấp cường hóa.
- Chỉ tiêu hao nguyên liệu và linh thạch.

Hiển thị đầy đủ tỷ lệ thành công, chi phí và chỉ số sau khi nâng cấp trước khi xác nhận.

Mỗi lần cường hóa phải được xử lý như một giao dịch thống nhất, tránh tiêu hao hoặc nhận kết quả nhiều lần.

## 11. Hệ thống phân giải trang bị

Cho phép phân giải trang bị không sử dụng thành nguyên liệu.

Phần thưởng phân giải phụ thuộc vào:

- Phẩm chất.
- Cấp độ.
- Cấp cường hóa.
- Loại trang bị.

Cho phép phân giải hàng loạt theo bộ lọc.

Không cho phép tự động phân giải:

- Trang bị đang sử dụng.
- Trang bị đã khóa.
- Vật phẩm nhiệm vụ.
- Vật phẩm đặc biệt được bảo vệ.

Hiển thị danh sách vật phẩm và nguyên liệu dự kiến nhận được trước khi xác nhận phân giải hàng loạt.

## 12. Nâng cấp hệ thống túi đồ

Phân chia túi đồ thành các danh mục:

- Tất cả.
- Trang bị.
- Pháp bảo.
- Đan dược.
- Linh dược.
- Yêu đan.
- Khoáng thạch.
- Nguyên liệu.
- Vật phẩm nhiệm vụ.
- Vật phẩm đặc biệt.

Bổ sung:

- Tìm kiếm theo tên.
- Sắp xếp theo phẩm chất.
- Sắp xếp theo cấp độ.
- Sắp xếp theo số lượng.
- Sắp xếp theo thời gian nhận.
- Lọc theo loại vật phẩm.
- Khóa vật phẩm.
- Chọn nhiều vật phẩm.
- Bán hàng loạt.
- Phân giải hàng loạt.
- Xem nguồn gốc vật phẩm.

Các nguyên liệu thông thường có thể cộng dồn.

Trang bị có thuộc tính riêng phải được lưu dưới dạng cá thể độc lập.

Nếu có giới hạn sức chứa, phải có cơ chế xử lý khi túi đồ đầy, không được âm thầm làm mất vật phẩm.

## 13. Hệ thống đan dược cơ bản

Triển khai các đan dược:

- Hồi Xuân Đan: hồi phục sinh mệnh.
- Hồi Linh Đan: hồi phục linh lực.
- Tụ Khí Đan: hỗ trợ tu luyện.
- Bạo Khí Đan: tăng công kích tạm thời.
- Kim Cương Đan: tăng phòng ngự tạm thời.
- Thanh Tâm Đan: hỗ trợ loại bỏ hiệu ứng bất lợi.
- Giải Độc Đan: giải độc.

Mỗi đan dược có:

- Phẩm chất.
- Hiệu quả.
- Thời gian tác dụng.
- Thời gian hồi sử dụng.
- Điều kiện sử dụng.
- Giới hạn cộng dồn.

Cho phép sử dụng thủ công hoặc tự động theo cấu hình.

Chưa triển khai hệ thống luyện đan chuyên sâu trong phiên bản này.

## 14. Hệ thống thương nhân NPC

Bổ sung cửa hàng cơ bản tại Phàm Giới.

Người chơi có thể:

- Mua đan dược.
- Mua trang bị cơ bản.
- Mua nguyên liệu.
- Bán vật phẩm.
- Xem giá mua và giá bán.
- Mua bán theo số lượng.

Giá mua và giá bán phải được cấu hình hợp lý.

Không tạo vòng lặp mua bán sinh lời vô hạn.

Không cho phép giao dịch nếu tài nguyên không đủ.

Các giao dịch phải được lưu ngay sau khi hoàn thành.

## 15. Hệ thống săn quái tự động – Auto Farm

Cho phép người chơi chọn một khu vực để săn quái liên tục.

Các tùy chọn bao gồm:

- Tự động tìm đối thủ.
- Tự động bắt đầu trận chiến.
- Tự động nhận phần thưởng.
- Tự động hồi phục.
- Tự động sử dụng đan dược.
- Tự động rút lui.
- Tự động bán vật phẩm theo bộ lọc.
- Tự động phân giải theo bộ lọc.
- Tự động dừng khi túi đồ đầy.
- Tự động dừng khi hết tài nguyên.
- Tự động dừng sau số trận nhất định.
- Tự động dừng khi thua liên tiếp.

Mặc định không tự động bán hoặc phân giải vật phẩm nếu người chơi chưa thiết lập bộ lọc.

Hiển thị thống kê phiên săn quái:

- Thời gian săn.
- Số trận chiến.
- Số trận thắng.
- Số trận thua.
- Tu vi nhận được.
- Linh thạch nhận được.
- Vật phẩm nhận được.
- Đan dược đã sử dụng.
- Tài nguyên tiêu hao.
- Lý do dừng.

## 16. Nâng cấp tiến trình ngoại tuyến

Tích hợp hệ thống chiến đấu vào cơ chế offline hiện có.

Khi người chơi thoát game trong lúc Auto Farm đang hoạt động, lưu lại trạng thái săn quái.

Khi quay lại:

- Xác định thời gian offline hợp lệ.
- Áp dụng giới hạn offline hiện tại.
- Mô phỏng số trận chiến phù hợp.
- Tính toán tỷ lệ thắng dựa trên sức mạnh thực tế.
- Tính toán tiêu hao sinh mệnh, linh lực và đan dược.
- Áp dụng điều kiện tự động dừng.
- Tính toán phần thưởng.
- Cập nhật dữ liệu.
- Hiển thị báo cáo thu hoạch.

Không cho phép nhận phần thưởng chiến đấu nếu nhân vật không đủ khả năng chiến thắng.

Không cho phép tiêu hao tài nguyên vượt quá số lượng sở hữu.

Không tự động khiêu chiến Boss mới hoặc thực hiện hành động có rủi ro lớn trong thời gian offline nếu chưa được cho phép.

Phải quy định rõ mối quan hệ giữa tu luyện và chiến đấu.

Mặc định, người chơi chỉ có một hoạt động chính tại cùng một thời điểm: tu luyện hoặc săn quái.

Các nguồn thu thụ động hợp lệ vẫn có thể hoạt động song song.

Không cộng trùng thời gian tu luyện và thời gian chiến đấu.

Sử dụng mô phỏng theo lô hoặc theo sự kiện để tối ưu hiệu suất.

Kết quả offline phải được lưu thống nhất trước khi cho phép nhận hoặc tiếp tục hoạt động.

## 17. Nâng cấp hệ thống độ khó

Tích hợp cấu hình độ khó hiện tại vào:

- Sinh mệnh quái vật.
- Công kích quái vật.
- Phòng ngự quái vật.
- Phần thưởng chiến đấu.
- Tỷ lệ rơi vật phẩm.
- Chi phí cường hóa.
- Mức tổn thất khi thất bại.
- Giới hạn săn quái offline.

Không tự ý thay đổi độ khó người chơi đã lựa chọn.

Khi người chơi thay đổi độ khó trong lúc đang chiến đấu, áp dụng cấu hình mới từ trận tiếp theo.

Không cho phép thay đổi độ khó giữa trận để khai thác phần thưởng.

## 18. Nâng cấp giao diện chiến đấu

Thiết kế giao diện tối giản, hiện đại và responsive.

Giao diện chiến đấu phải hiển thị:

- Tên nhân vật.
- Tên đối thủ.
- Cảnh giới hai bên.
- Hình đại diện hoặc biểu tượng.
- Thanh sinh mệnh.
- Thanh linh lực.
- Hiệu ứng đang hoạt động.
- Kỹ năng.
- Thời gian trận đấu.
- Tốc độ chiến đấu.
- Chiến thuật.
- Nhật ký chiến đấu.
- Nút bắt đầu.
- Nút dừng.
- Nút rút lui.
- Nút bật Auto Farm.

Hiển thị hiệu ứng sát thương và bạo kích nhẹ nhàng, không gây giảm hiệu suất.

Có tùy chọn tắt hoạt ảnh.

Giao diện điện thoại phải dễ thao tác bằng một tay và không bị tràn chiều ngang.

## 19. Nâng cấp Dashboard tổng quan

Bổ sung các thông tin:

- Lực chiến hiện tại.
- Trang bị đang sử dụng.
- Khu vực săn quái hiện tại.
- Trạng thái chiến đấu.
- Số trận thắng.
- Số Boss đã đánh bại.
- Linh thạch kiếm được.
- Vật phẩm hiếm gần nhất.
- Trạng thái Auto Farm.
- Hoạt động gần đây.

Không làm giao diện trở nên quá tải.

Ưu tiên các thông tin quan trọng, cho phép mở rộng để xem chi tiết.

Giữ nguyên phong cách thiết kế tổng thể của V0.1.0.

## 20. Hệ thống thông báo và nhật ký

Phân loại nhật ký thành:

- Tu luyện.
- Đột phá.
- Chiến đấu.
- Boss.
- Vật phẩm.
- Trang bị.
- Cường hóa.
- Giao dịch.
- Offline.
- Hệ thống.

Bổ sung thông báo khi:

- Nhận vật phẩm hiếm.
- Đánh bại Boss.
- Mở khóa khu vực mới.
- Cường hóa thành công.
- Cường hóa thất bại.
- Sinh mệnh xuống thấp.
- Túi đồ đầy.
- Auto Farm kết thúc.

Giới hạn số lượng nhật ký lưu trữ để tránh tăng dung lượng dữ liệu không kiểm soát.

## 21. Hệ thống thành tựu chiến đấu cơ bản

Triển khai các thành tựu:

- Trận chiến đầu tiên.
- Tiêu diệt 10 quái vật.
- Tiêu diệt 100 quái vật.
- Tiêu diệt 1.000 quái vật.
- Đánh bại Boss đầu tiên.
- Nhận trang bị hiếm đầu tiên.
- Nhận trang bị truyền thuyết đầu tiên.
- Cường hóa trang bị lên +5.
- Cường hóa trang bị lên +10.
- Cường hóa trang bị lên +15.
- Khám phá toàn bộ khu vực Phàm Giới.

Phần thưởng thành tựu chỉ được nhận một lần.

Chuẩn bị cấu trúc để mở rộng hệ thống thành tựu ở các phiên bản sau.

## 22. Dữ liệu và kiến trúc kỹ thuật

Bổ sung hoặc mở rộng các module tương đương:

- Combat Engine.
- Enemy Database.
- Boss Database.
- World Map.
- Loot System.
- Equipment System.
- Enhancement System.
- Inventory System.
- Item Database.
- Shop System.
- Auto Farm System.
- Offline Simulator.
- Achievement System.

Không bắt buộc đổi tên thư mục hoặc module hiện tại nếu kiến trúc đang hoạt động tốt.

Tách dữ liệu cấu hình khỏi logic xử lý.

Sử dụng ID ổn định để liên kết vật phẩm, trang bị, kỹ năng, quái vật và khu vực.

Sử dụng cơ chế ngẫu nhiên có seed hoặc giải pháp tương đương để hỗ trợ kiểm thử và tái hiện lỗi.

Bảo đảm tương thích với thư viện số học lớn đang sử dụng trong dự án.

## 23. Nâng cấp dữ liệu lưu

Cập nhật cấu trúc dữ liệu để hỗ trợ:

- Trang bị đang sử dụng.
- Cá thể trang bị.
- Túi đồ mở rộng.
- Tiến độ khám phá bản đồ.
- Boss đã đánh bại.
- Thống kê chiến đấu.
- Cấu hình Auto Farm.
- Trạng thái chiến đấu.
- Thời điểm hoạt động gần nhất.
- Thành tựu.
- Cấu hình chiến thuật.

Thực hiện migration dữ liệu từ V0.1.0 sang V0.2.0.

Tạo bản sao lưu trước khi chuyển đổi dữ liệu.

Không ghi đè bản lưu cũ cho đến khi dữ liệu mới được xác thực thành công.

Nếu migration thất bại, phải có khả năng khôi phục bản lưu trước đó.

Bổ sung cơ chế ngăn nhiều tab trình duyệt đồng thời nhận phần thưởng hoặc ghi đè dữ liệu của nhau.

## 24. Yêu cầu cân bằng game

Kiểm tra các tình huống:

- Nhân vật mới bắt đầu.
- Nhân vật không có trang bị.
- Nhân vật có trang bị mạnh.
- Nhân vật vượt cấp khiêu chiến.
- Nhân vật săn quái yếu hơn.
- Nhân vật có nhiều hiệu ứng cộng dồn.
- Nhân vật sử dụng đan dược tự động.
- Nhân vật săn quái offline trong thời gian dài.
- Nhân vật ở cảnh giới cao nhất Phàm Giới.

Bảo đảm:

- Không có sát thương âm.
- Không có chỉ số NaN hoặc Infinity ngoài cơ chế biểu diễn số hợp lệ.
- Không có linh thạch âm.
- Không có vật phẩm âm.
- Không có trận chiến vô hạn.
- Không có phần thưởng trùng lặp.
- Không có nhân đôi trang bị.
- Không có vòng lặp kinh tế vô hạn.
- Không có cộng dồn chỉ số ngoài kiểm soát.

Các giá trị cân bằng ban đầu phải được cấu hình tập trung để dễ điều chỉnh.

## 25. Nội dung tối thiểu cần triển khai

Phiên bản V0.2.0 cần hướng tới tối thiểu:

- 11 khu vực Phàm Giới.
- 50 loại quái vật.
- 10 Boss.
- 60 mẫu trang bị.
- 8 loại pháp bảo.
- 7 loại đan dược.
- 20 loại nguyên liệu.
- 10 hiệu ứng trạng thái.
- 4 chiến thuật chiến đấu.
- 10 thành tựu chiến đấu.

Ưu tiên chất lượng và tính liên kết của nội dung thay vì tạo nhiều dữ liệu trùng lặp chỉ để đủ số lượng.

Nếu chưa thể hoàn thành toàn bộ, hãy triển khai một nhóm nội dung hoàn chỉnh có thể chơi được trước, sau đó bổ sung dần và báo cáo rõ phần còn thiếu.

## 26. Kiểm thử bắt buộc

Thực hiện kiểm thử:

1. Tải dữ liệu nhân vật từ V0.1.0.
2. Chiến đấu với quái thông thường.
3. Chiến đấu với quái tinh anh.
4. Khiêu chiến Boss.
5. Thắng trận.
6. Thua trận.
7. Rút lui.
8. Nhận phần thưởng.
9. Trang bị và tháo trang bị.
10. Cường hóa thành công và thất bại.
11. Phân giải trang bị.
12. Mua bán vật phẩm.
13. Auto Farm.
14. Tự động sử dụng đan dược.
15. Tiến trình offline.
16. Tải lại trang trong lúc chiến đấu.
17. Tải lại trang khi nhận phần thưởng.
18. Xử lý túi đồ đầy.
19. Thay đổi độ khó.
20. Chơi trên điện thoại.
21. Chơi khi mất kết nối Internet.
22. Mở nhiều tab trình duyệt.
23. Kiểm tra migration và khôi phục dữ liệu.

Không tuyên bố kiểm thử thành công nếu chưa thực sự chạy kiểm thử.

## 27. Cập nhật thông tin phiên bản

Cập nhật phiên bản game thành:

V0.2.0 – Bước Vào Tu Chân.

Bổ sung trang hoặc cửa sổ Nhật ký cập nhật.

Nội dung nhật ký phải phản ánh đúng các chức năng đã được triển khai thực tế.

Giữ nguyên thông tin tác giả, bản quyền và các thông tin nhận diện đã có trong phiên bản trước.

## 28. Tiêu chí nghiệm thu

Phiên bản chỉ được xem là hoàn thành khi:

- Dữ liệu V0.1.0 vẫn có thể sử dụng.
- Hệ thống tu luyện cũ hoạt động bình thường.
- Chiến đấu tự động hoạt động thực tế.
- Quái vật và Boss có dữ liệu riêng.
- Phần thưởng được tính chính xác.
- Trang bị ảnh hưởng đúng đến chỉ số nhân vật.
- Cường hóa và phân giải hoạt động đúng.
- Auto Farm có điều kiện dừng.
- Offline không nhận trùng phần thưởng.
- Giao diện hoạt động trên máy tính và điện thoại.
- Không có lỗi nghiêm trọng làm gián đoạn gameplay.

## 29. Yêu cầu báo cáo sau triển khai

Sau khi cập nhật, hãy báo cáo:

- Các chức năng đã hoàn thành.
- Các chức năng đã nâng cấp từ phiên bản cũ.
- Các module hoặc tệp mã nguồn đã thay đổi.
- Kết quả migration dữ liệu.
- Số lượng nội dung game thực tế.
- Các kiểm thử đã chạy.
- Các lỗi đã phát hiện và xử lý.
- Các chức năng chưa hoàn thành.
- Các giới hạn kỹ thuật còn tồn tại.
- Các quyết định thiết kế đã tự thực hiện.
- Đề xuất chuẩn bị cho V0.3.0.

Hãy trực tiếp thực hiện cập nhật dự án hiện tại thay vì chỉ trình bày kế hoạch hoặc mô tả tính năng.

Nếu gặp giới hạn kỹ thuật, ưu tiên hoàn thiện các hệ thống cốt lõi trước và không đánh đổi tính ổn định của game để chạy theo số lượng tính năng.

Mục tiêu của V0.2.0 là tạo ra một vòng lặp chiến đấu, thu thập tài nguyên và phát triển trang bị hoàn chỉnh, làm nền tảng cho các phiên bản tiếp theo của Tu Tiên Phi Thăng.