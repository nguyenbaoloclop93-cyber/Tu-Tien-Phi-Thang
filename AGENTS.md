# Tu Tiên Phi Thăng — phát triển từ Site

## Nguồn làm việc hiện tại

Theo chỉ thị V2, đích Production duy nhất là Site `appgprj_6b1b872c93f8819185837b626d06c0b8` có hostname `tutienphithang.coralwatermelon256.chatgpt.site`. Cây nguồn phát triển là `development/ttpt-combat-expansion-001`. Đối chiếu cả manifest native và danh tính Sites trước khi ghi. Đích có dấu gạch nối đã đóng băng. [Registry và hướng dẫn](docs/ttpt-combat-expansion-001/final-remediation.md).

Mốc trước tích hợp Beta là Site version 7, mã phát hành `cfdb7b8867e99b08e02e61bdef3aeb686edddf4d`, checkpoint `d3e9eb483a569e58e06f41eea6ae179d12cf404b`. Beta đối chiếu là deployment `dpl_2TxbW8q15xcKbtjhcf5Msb4rE8vR`, commit `a69dd2daa50a2fb6d41175583e40cd285f788cd6`. Luôn xác minh nguồn đang chạy trước khi dùng một nhánh hoặc tên phiên bản làm bằng chứng.

## Phong cách làm việc theo AI Studio

- Sửa trực tiếp JavaScript ES modules, HTML và CSS trong `dist/`. Đây là mã nguồn được duy trì. `dist/server/` là kết quả build Worker, không sửa tay.
- Giữ module gameplay, dữ liệu, lưu trữ và giao diện riêng. Một thay đổi tính năng đi trọn từ luật chơi đến điều khiển, trạng thái và phản hồi trên giao diện.
- Làm theo từng nhóm nhỏ, kiểm tra hành vi liên quan, ghi commit có thể tiếp tục rồi tích hợp. Không thay toàn bộ hệ thống khi chỉ cần bổ sung một khả năng.
- Bắt đầu từ trạng thái thực của checkout. Đọc `docs/SITES_CHECKPOINT.json`, `docs/SITES_BETA_COMPARISON.md` và thay đổi chưa commit để tránh làm lại phần đã hoàn thành.
- Mặc định tiếp tục đến kiểm thử, preview và cập nhật chính Site khi nhiệm vụ đã yêu cầu thực thi. Chỉ cần hỏi khi thiếu thông tin thực sự quyết định kết quả.

## Hợp đồng game cần giữ

- Hệ v0.4.9 `systems`, `companions`, `codex`, `missions` là dữ liệu gameplay đang hoạt động. Nhánh `expansion` cũ vẫn phải đọc và giữ được nhưng không được âm thầm dùng thay hệ v0.4.9.
- Theo yêu cầu mới nhất “Ghi đè hệ thống tu luyện và đột phá của beta qua site”, dùng quy tắc Beta đã xác minh tại `a69dd2d` cho tu luyện, đột phá, chuẩn bị, khảo nghiệm và tự động liên quan. Quy tắc cũ 10% nhân đôi, cấp nhỏ miễn phí và đột phá giữa trận đã được thay thế có chủ đích; xem `docs/SITES_CULTIVATION_TRANSFER.md` và oracle Beta bất biến. Ngày 11/12/2026, chủ dự án đã duyệt phát triển đủ 20 gói Master và cập nhật Site chính thức; đây là phạm vi hiện tại. Beta tiếp tục đóng băng.
- SaveVersion vẫn là 8, IndexedDB vẫn 3. `optimization.version=6` và `cultivationRuleset=beta-a69dd2d` khóa client Site cũ; namespace R3 tùy chọn `phamGioi.version=1`; không fallback về backup policy cũ khi primary có format mới. Đọc OPT1..OPT5 không tự ghi, lần commit nâng cấp giữ nguyên envelope gốc một lần. Giữ trường chưa biết, 38 ô trang bị nhân vật và loadout chủ thể riêng, số dư tu vi lớn và phần lẻ chính xác. Bộ điều phối chi tiêu mặc định tắt.
- IndexedDB version 3 có quyền ghi theo nhân vật. Mọi thay đổi gameplay qua `settleSlot`/`editSlot` với quyền ghi hợp lệ; không ghi thẳng từ view. Phục hồi cần revision của bản đã xem.
- Dữ liệu nhân vật thuộc tài khoản và trình duyệt tại nguồn hiện tại. Đưa tiến trình từ Beta sang Site bằng xuất/nhập JSON có xem trước, không tự đọc dữ liệu tài khoản khác.

## Kiểm tra và phát hành

Trên nhánh `development/ttpt-combat-expansion-001`, chủ dự án duyệt đột phá thủ công có biên nhận trong trận model 2, kể cả trận đã lưu từ R22. Giữ nguyên oracle Beta cho đột phá tự động và cổng khảo nghiệm. Bản sửa chỉ áp dụng trên nhánh phát triển theo Master Prompt hiện tại. Xem `docs/TTPT_COMBAT_EXPANSION_001.md`.

Chạy kiểm thử trọng điểm trước, `npm test` và `npm run build` cho bản tích hợp. Kiểm chứng giao diện bằng preview Sites và nhân vật QA. Bộ thử IndexedDB nằm ngoài `dist` và chỉ được phục vụ ở preview. Không đóng gói dữ liệu QA.

Giữ adapter đăng nhập Sites trong `server/access.js`, cấu hình Worker và project ID. Đổi release ID đồng bộ trong boot, service worker, HTML và release metadata; cập nhật danh sách cache khi có tài nguyên mới. Đóng gói từ commit thực sự được đẩy lên kho Site rồi save/deploy bằng Sites. Ghi SHA, version, deployment và kết quả thật vào checkpoint.

Không gán chứng cứ QA của Beta cho bản tích hợp. Không tuyên bố phần trăm tăng tốc nếu chưa có phép đo so sánh tương ứng. Các báo cáo cũ nói CURRENT hoặc Sites chỉ ở v0.4.0 là lịch sử; chỉ dẫn hiện tại trong tài liệu này và checkpoint mới hơn được ưu tiên.
