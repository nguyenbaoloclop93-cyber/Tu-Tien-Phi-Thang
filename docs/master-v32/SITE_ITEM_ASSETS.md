# Site — tích hợp bộ 377 SVG hiện có

Task: `R4-SITE-377-SVG-FORWARD-PORT`. Base: `1e4d644020b0289ae9c941108728efe9e4f8b81f`, nhánh `development/site-compatible-r4`. Đây là chuyển cùng bộ tài nguyên sang nguồn Site đang vận hành; **không tạo thêm 377 ảnh mới**.

## Tích hợp

377 file SVG giữ nguyên byte, tổng 550.476 byte. Các ID bao gồm 112 mẫu trang bị gốc và 265 vật phẩm xếp chồng, đều tồn tại trên Site. Toàn bộ 992 mẫu trang bị, 265 ID vật phẩm, 38 ô trang bị và 44 WebP cũ vẫn giữ nguyên. Trong số WebP đó có 38 tài nguyên studio/master được bổ sung trước đây.

Bộ phân giải `artForMaster` hiện hữu có thêm `preferredImage` cho đúng 377 ID. Descriptor và binding cũ giữ nguyên để bảo toàn metadata và nguồn gốc. Khi SVG lỗi, renderer hiện glyph/khung đã có; không tự tải thêm ảnh WebP dùng chung để thử lại. `masterArtThumb` và các wrapper trong `art.js` dùng chung bộ phân giải này. Không tạo một hệ ánh xạ NPC/campaign mới.

Kho đồ, ô trang bị, hộp chọn trang bị, chi tiết vật phẩm, rèn, cửa hàng và đồ giám vật phẩm truyền template ID vào renderer. UID trang bị và khóa lô phẩm chất/đan văn không trở thành đường dẫn. Các 880 mẫu trang bị mở rộng ngoài bộ SVG giữ renderer cũ.

Glyph và khung phẩm cấp còn hiển thị khi ảnh chưa tải hoặc lỗi. Chỉ ảnh hoàn tất và có kích thước thực mới bật lớp ảnh. Listener capture load/error cài một lần; sau render, cập nhật DOM và mở modal có bước khôi phục trạng thái ảnh đã nằm trong cache. Khung phẩm cấp và badge tinh luyện vẫn hiện. Cơ chế này cũng áp dụng cho thumbnail WebP hiện hữu.

## Kiểm chứng

28/28 kiểm thử trọng điểm đạt, gồm 8 bài mới và 20 bài có sẵn. Kiểm toàn bộ 377 hash/ID/path và mọi hộp chi tiết vật phẩm, giữ 992 GEAR / 265 GOODS / 38 ô trang bị, toàn bộ 44 WebP cùng mapping/provenance cũ, 880 mẫu mở rộng, tính thuần của render, lọc ID không hợp lệ, cached refresh và error fallback. Kiểm cú pháp 9 file thay đổi và `git diff --check` đạt.

91/377 SVG gốc đã được kiểm trực quan qua contact sheet trong phiên này; vì nội dung byte không đổi, bằng chứng nguồn được giữ. Đây chưa phải kiểm giao diện Site bằng trình duyệt. Hash từng file, lệnh test, mẫu trực quan và phạm vi còn thiếu có trong `SITE_ITEM_ASSETS_QA.json` và `SITE_ITEM_ASSETS_MANIFEST.json`.

## Điều kiện trước phát hành

Luồng root phụ trách release ID, service worker, manifest và build sau khi các luồng tích hợp xong. SVG trong `assets/items/` nên vào vùng cache hình ảnh tải khi dùng cùng 44 WebP để không tăng 377 request lúc cài shell. Cần kiểm ảnh SVG thực, lỗi tải, cache, badge và kho–rèn–cửa hàng–đồ giám ở 320/375 px; kiểm cả thumbnail NPC cũ sau thay đổi lifecycle chung.

Chưa phát hành hoặc đẩy commit riêng bởi luồng asset. Site, main, Beta và STABLE không được sửa trong lô này. Bản lưu không có field/schema/ID mới do lô hình ảnh này. Không ghi công tạo ảnh mới cho lần tích hợp lại.
