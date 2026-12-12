# Phát hành Tu Tiên Phi Thăng

Tu Tiên Phi Thăng có một đích Production. Danh tính và checkpoint hiện hành nằm trong [registry](PROJECT_REGISTRY.json) và [checkpoint](SITES_CHECKPOINT.json). Tất cả kiểm thử dùng bản lưu tổng hợp. Dùng nhánh `development/ttpt-combat-expansion-001`, build cục bộ hoặc Preview riêng của chính dự án khi hạ tầng hỗ trợ.

## Xác minh nguồn và đích

1. Đọc HEAD của nhánh phát triển và xác minh source tree. Đọc metadata native Sites về Site ID, URL, vai trò cập nhật, bản đang phục vụ và ID phiên bản có thể phục hồi. Đối chiếu `release.json` trực tiếp và các byte runtime trước khi làm phép thử nâng cấp.
2. Chạy `node scripts/verify-official-site-target.mjs <Site ID> <live URL>` bằng giá trị metadata vừa đọc. Worker và `.openai/hosting.json` trong gói build phải khớp checkout. GitHub CI trên nhánh phát triển chỉ kiểm tra và build. Các lần xuất bản dùng native Sites của đúng Site ID.
3. Chạy hồi quy, CT-01–25, kiểm thử lưu trữ và giao dịch, mô phỏng kinh tế, kiểm thử desktop/mobile và cập nhật PWA. Khi relay Preview lỗi, ghi nhận lỗi thật và dùng Chromium cục bộ hoặc Preview riêng được hỗ trợ. Các tiêu chí chưa có bằng chứng vẫn mở.
4. Khi Gate A–G đạt trên cùng source và runtime, xác định số phát hành dựa trên application version đang phục vụ, chuẩn bị bản RC, SHA-256 và archive. Xác minh việc phục hồi với bản đang chạy. Sau đó lưu và triển khai qua native Sites trên đúng Site ID và giữ audience hiện tại.
5. Kiểm tra trực tiếp URL chính thức và runtime sau khi hệ thống báo thành công. Chạy kiểm tra gameplay, dữ liệu và PWA bằng nhân vật QA để hoàn tất Gate H và I. Chỉ ghi `RELEASED` khi phiên bản mới thực sự được phục vụ.

## Phục hồi trên cùng Site

Xác nhận lại `saved_version_id`, deployment, source SHA và runtime checkpoint trước khi khôi phục. Triển khai lại phiên bản native tương thích trên cùng project ID và giữ origin, SaveVersion 8, IndexedDB 3 và OPT6. Đối chiếu runtime ngay sau khi phục hồi. Kho mở rộng có bản xuất riêng và bản sao R22 có thể khôi phục vào một ô độc lập. Giữ lại toàn bộ báo cáo và bản ghi phiên bản đã phát hành.
