# Báo cáo V0.2.0 · Bước Vào Tu Chân

Ngày 08/12/2026 (Việt Nam). Bản chạy trên cùng dự án Tu Tiên Phi Thăng. Trạng thái nghiệm thu là **In Development** vì chưa thử cài đặt và chơi trên smartphone vật lý.

## Phần chơi có thể sử dụng

Chọn vùng tại Bản đồ, cấu hình chiến thuật, chiến đấu hoặc săn tự động, nhận chiến lợi phẩm, mặc hoặc cường hóa trang bị và nhận thưởng thành tựu. Mỗi kết quả, phần thưởng và giao dịch được lưu cùng thay đổi nhân vật. Các hoạt động Khởi Nguyên như tĩnh tọa và đột phá vẫn có thể tiếp tục trên ô cũ.

| Nội dung | Số lượng thực tế |
|---|---:|
| Khu vực Phàm Giới | 11 |
| Đối thủ thường / tinh anh / thủ lĩnh | 33 / 11 / 11 |
| Boss khu vực / Boss ẩn | 11 / 11 |
| Trang bị thường / pháp bảo | 62 / 8 |
| Ô trang bị / loại vũ khí | 9 / 9 |
| Đan dược / nguyên liệu | 7 / 20 |
| Hiệu ứng / chiến thuật / thành tựu | 10 / 4 / 11 |

Trang bị có cá thể, nguồn gốc và thuộc tính cố định sau khi nhận. Có 6 phẩm chất trong bảng rơi Phàm Giới, 4 phẩm chất cao hơn dành cho các bản sau. Cường hóa từ +0 đến +15. Ngọc Tâm Bí Cảnh là di vật dùng được từ Boss ẩn, được bảo vệ khi giao dịch và xử lý hàng loạt.

## Kiểm thử đã thực hiện

| Kiểm tra | Kết quả thực tế |
|---|---|
| Node, toàn bộ bộ thử | 40/40. Gồm tạo nhân vật, tu luyện, đột phá, thời gian dài, quái và tinh anh, Boss đổi giai đoạn, thắng/thua/rút lui, mua bán, cường hóa, phân giải, pháp bảo, tự dùng đan, túi đầy, nhận thưởng và thay đổi độ khó |
| Bài thử tích hợp trong Chrome | 21/21. Có một ô V0.1.0 đang đánh dở, bản chính lỗi, bản lưu mới hơn, nhập vào ô mới, 20 giao dịch cùng lúc và hai tab cùng ghi vào một nhân vật |
| Thao tác qua màn hình | Mua Kiếm Trúc, mặc từ túi đồ, kiểm tra ô trang bị, xuất chiến, tải lại giữa trận, nhận thành tựu rồi tải lại, bật và dừng phiên săn sau một trận |
| Responsive | Đo đủ 12 trang với nhân vật đã được chọn, ở 320, 390, 768 và 1366 px. 48 tổ hợp đạt kiểm tra chiều ngang và kiểu điều hướng |
| Tắt máy chủ | Sau khi worker đã tải đủ tài nguyên, tắt máy chủ thử nghiệm, tải lại trang, mở đúng nhân vật, đánh và thắng Thanh Lang |
| Mô phỏng ngoại tuyến có giới hạn | 16 seed độc lập, 200 trận mỗi seed, tổng 3.200 trận, hạch toán một lần. Một lượt chạy trên máy kiểm thử Node đạt trung vị 4,6 ms và cao nhất 33,0 ms mỗi phiên. Đây là số đo mô phỏng phía engine |
| Thiết bị vật lý | Chưa có kết quả cài PWA, đóng/mở lại và chơi trong chế độ máy bay trên Android và iOS |

## Bảo toàn dữ liệu

Đưa fixture V0.1.0 đang chiến đấu qua bước 1 → 2. Đã xác minh giữ ID, tu vi, linh thạch, hành trang và tiến độ trận. Kho lưu giữ nguyên bản trước khi chuyển đổi. Bản chính hỏng phục hồi được từ bản dự phòng hợp lệ, và ô có lược đồ mới hơn được chặn ghi. Khi hai tab xử lý cùng mốc, chỉ một lần thu hoạch được ghi. Xuất/nhập JSON trong Cài đặt cho phép sao lưu độc lập và chuyển thiết bị.

## Lỗi đã sửa và quyết định thiết kế

- Đan tự dùng ở ngưỡng 100% bỏ qua khi tài nguyên đã đầy. Thu hoạch ngoại tuyến tính cả số trận, tu vi, đan và chi phí của trận đơn.
- Tụ Linh Châu chỉ nhân tốc độ một lần. HP/MP được giới hạn lại sau tháo đồ. Xác nhận giao dịch có mã chống xử lý lặp trong cùng ô.
- Trạng thái mở phần chi tiết và giá trị bộ lọc được giữ khi giao diện cập nhật. Tốc độ trình diễn ×1/×2/×3/×5 tách khỏi thời gian, RNG và phần thưởng.
- Trận Khởi Nguyên đang dở dùng luật cũ đến khi kết thúc. Trận mới chụp độ khó lúc bắt đầu. Phiên săn mặc định 10, cho đặt tối đa 200 trận. Khi túi đầy, giữ đồ rơi cuối cùng rồi dừng. Chế độ tự bán/phân giải mặc định tắt.
- Mô-đun mới nằm trong dist/game và dist/ui. Mã điều phối, biểu mẫu, manifest, service worker và các test cũ đã được cập nhật. ARCHITECTURE.md mô tả từng tệp và đường xử lý, CHANGELOG.md liệt kê thay đổi.

## Điểm tiếp tục

Kiểm thử trên Android/iOS thật với một bản sao nhân vật. Các bước là cài PWA, nhập fixture, để máy ngủ giữa một trận, mở lại, bật chế độ máy bay và ghi lại số dư sau hai lần tải lại. Trước V0.3.0, chốt kết quả nghiệm thu, giữ một fixture V0.2.0 đang chiến đấu, rồi thiết kế việc học và trang bị công pháp dựa trên danh mục kỹ năng và bộ tính chỉ số hiện có. Dữ liệu trình duyệt phụ thuộc thiết bị, hồ sơ và tên miền. Bản sao JSON cho phép khôi phục khi dữ liệu trình duyệt bị xóa.

Sites đã xác nhận triển khai thành công bản mã 3486751 trên URL hiện tại. Môi trường Chrome đã kiểm thử bản cùng mã qua máy chủ thử nghiệm. Việc mở trực tiếp URL phát hành từ trình duyệt này gặp net::ERR_FAILED.
