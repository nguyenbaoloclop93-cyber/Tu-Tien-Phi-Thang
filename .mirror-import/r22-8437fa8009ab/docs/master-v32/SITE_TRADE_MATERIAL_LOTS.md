# Nguyên liệu khi đặt mẻ

Task `SITE-R13-TRADE-MATERIAL-LOTS-01`; phạm vi hiển thị liên quan `R4-08-02`.

Mỗi mẻ trong hàng đợi chế tạo có một mục native details đang thu gọn. Khi mở, người chơi thấy đúng từng vật phẩm, số lượng và phẩm chất đã được hệ thống lấy vào `job.escrow` lúc đặt mẻ. Các tuple cùng ID và cùng phẩm chỉ được cộng lại để trình bày; bản lưu không bị chỉnh sửa. Phế phẩm cấp 0 giữ riêng với lô chưa ghi phẩm (`null`). Không đọc tồn kho hiện tại để suy ra nguyên liệu đã dùng.

Nhãn “Nguyên liệu khi đặt mẻ” vẫn đúng sau khi hủy và hoàn nguyên liệu. Các nút tạm dừng, tiếp tục, ưu tiên, hủy và nhận kết quả giữ nguyên. Không thêm thao tác kinh tế, RNG, thay đổi giá, schema, công thức, số lượng tối đa hay luật phẩm chất đầu ra.

## Bằng chứng

- Baseline 1/5 đạt trước thay đổi; bốn kiểm tra thiếu markup thất bại như dự kiến.
- 36/36 kiểm thử liên quan đạt, gồm 5 kiểm tra mới về escrow, grade 0/null, trạng thái hàng đợi, hoàn trả, chống nhận lặp và tối đa tám mẻ.
- Lint: 317 module; 1.206 import tương đối hợp lệ.
- Save V8/DB3 và trạng thái đầy đủ giữ nguyên sau render; strict-reader round trip đạt.
- Kiểm tra trình duyệt và IndexedDB thật chờ bản R13 đã cố định nguồn.

## Phạm vi chưa hoàn thành

Lô này không hoàn thành toàn bộ `R4-08-02`. Chưa có quy tắc đã xác minh cho điểm trung bình chất lượng nguyên liệu, quy đổi nguyên liệu không ghi phẩm hay tác động tới đầu ra. Không tự đặt hệ số hoặc tạo trường dữ liệu mới để tuyên bố tính năng ấy đã xong.
