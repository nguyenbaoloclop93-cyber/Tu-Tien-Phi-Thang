# Site-compatible R4 — lô6

Ứng viên `0.4.27-site-r4-r6` giữ nguyên các sửa gameplay R4/R5, bổ sung
nội dung và ảnh cho địa điểm đã tồn tại. Không thêm quest, NPC, phần thưởng,
điều kiện hoặc trường save.

## Nội dung Thanh Vân Thôn

Đúng20 main IDs có nội dung riêng: `v31.quest.00.01`–`.04` và
`master.quest.00.main.05`–`.20`. Giữ bốn objective gốc; bổ sung20 mô tả ngắn
và16 tên mở rộng. Tuyến ngọc giản nối với đường thuốc, Gò Thiết Sa, Miếu Cổ,
các NPC và thử thách thực tế. `storyPanel` và `campaignPanel` đọc cùng catalog.

Golden giữ nguyên toàn bộ trường gameplay của550 quest, full record của530
quest ngoài phạm vi và200NPC. Có kiểm thử claim, thưởng đúng số, proof `.20`,
duplicate-claim và Save V8. Đây là cải thiện nội dung20 main, không làm lại
R17 hoặc dùng số lượng catalog để tuyên bố toàn bộ truyện đã hoàn chỉnh.

## Ảnh Miếu Cổ

Ảnh riêng gắn `master.area.village.ruins`, xuất hiện qua `worldView` và
`masterRegionBanner` hiện hữu. WebP1440×480 nặng171.348 byte. Descriptor ảnh
vùng cha giữ làm provenance; khi ảnh mới lỗi, banner giữ nền, glyph scroll,
tên và mô tả. Bố cục riêng dùng crop giữa để giữ miếu và bia trên mobile.

Giữ377SVG,44ảnh Site gốc,2chân dung NPC vàảnh boss R5. Tổng runtime48WebP;
54banner khác không đổi trong lô này. Còn43địa điểm con dùng ảnh vùng cha.

## Kiểm chứng và hợp nhất

- Node: **927/927 PASS**, không fail, skip, cancel hoặc todo.
- Lint: **284 module**, **1.169 import**.
- Build: **1.266 local references**, **617 runtime files**.
- Generated Worker: **8.159 checks PASS**; đây là kiểm tra cục bộ.
- Browser và R6→R5 cross-reader có báo cáo riêng sau khi đóng băng source.

Hợp nhất đã giữ cả enemy preference của R5 và area preference của R6 trong
`master-art.js`. Test NPC giữ golden renderer và thêm semantic quest guard;
không ghi lại manifest lịch sử. Hash và source từng component nằm ở
`master-v32/SITE_R4_R6_INTEGRATION_QA.json` và `evidence/`.

Đích phát hành vẫn chờ làm rõ cùng URL được registry gọi là STABLE và native
main bắt buộc của Site. Câu hỏi này đã gửi một lần; các luồng development
tiếp tục. Chưa thay GitHub main, native main, Beta hoặc Site version13.
R5 đã được kiểm thử là phương án fallback ưu tiên cho lô presentation này;
không thay bản lưu của người chơi để khôi phục code.
