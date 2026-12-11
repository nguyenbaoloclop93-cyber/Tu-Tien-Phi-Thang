# Tu Tiên Phi Thăng V0.4.0-rc.1 · Thiên Tài Địa Bảo

## Bản ứng viên

Bách Nghệ, Thương hội, hàng đợi, vật phẩm theo phẩm chất, đan độc, linh điền, khai thác, nuôi thú, bản mệnh, khí linh, đơn hàng và đấu giá NPC hoạt động trong game. Có 8 nghề, 7 bậc, 203 công thức, 40 đan, 70 mẫu trang bị, 8 lò, 10 hỏa, 16 trận, 16 phù, 30 dược, 20 khoáng, 30 nguyên liệu tinh, 20 kỳ vật, 8 thú, 6 thương hội, 30 đơn hàng và 23 thành tựu nghề.

| Phần kiểm tra | Kết quả |
|---|---|
| Mã nguồn và trình phục vụ Sites | Build Worker với 64 tài nguyên. Thiếu danh tính trả HTTP 401. Các trang kiểm thử chỉ phục vụ ở máy phát triển. |
| Hồi quy Node | 90/90. Bao gồm mẻ thất bại, thiếu phí sau khi đã đặt vật tư, hàng khóa, túi đầy, phiên đấu thua, nhận lặp lại và dữ liệu không hợp lệ. |
| Chrome | 47/47. Hai thẻ đồng thời, mở lại nhân vật, cách ly hai danh tính thử, nhập dự phòng, nâng cấp bản lưu, tải lại khi đang chế tạo. Kiểm 15 màn hình ở 320, 390, 768 và 1366 px. |
| Bản lưu | Mẫu RC3 chuyển 3 → 4. Chrome đối chiếu mọi trường cũ ngoài hai trường phiên bản, cùng bản chính và dự phòng còn nguyên trong kho preserved. Dữ liệu mới hơn bản đang chạy bị chặn ghi. |
| Cân bằng | 35 tổ hợp vắng mặt, thêm 5 chuỗi 90 lần trở lại theo ngày. Mỗi lần kiểm tra giới hạn và mở lại cùng mốc thời gian. [Bảng kết quả](CAN_BANG_V0.4.0.md). |

Mở phiên mới cần mạng để xác minh ChatGPT. Phiên đã xác minh có thể tiếp tục ngoại tuyến. Đăng xuất đợi ghi IndexedDB. Game lưu trên từng trình duyệt. Chủ RC3 đã xác minh tiếp tục sử dụng kho cũ. Tài khoản khác có kho riêng và có thể nhập tệp sao lưu của mình vào ô mới.

Chưa xác minh đăng xuất và đăng nhập lại bằng hai tài khoản ChatGPT thật trên Sites, hoặc cài PWA trên điện thoại vật lý. Kiểm thử kinh tế dùng seed cố định. Bản đối chiếu yêu cầu là tài liệu gộp 11 nhóm trong docs/prompts.
