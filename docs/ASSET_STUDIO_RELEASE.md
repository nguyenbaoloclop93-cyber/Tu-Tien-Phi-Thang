# Tu Tiên Asset Studio — Site 0.4.25

## Đã tích hợp

Đợt đồ họa này bổ sung bốn tranh gốc, sáu ảnh WebP dùng trực tiếp trong giao diện và 19 biểu tượng SVG. Toàn bộ ảnh runtime mới có tổng dung lượng **379.382 byte (370,5 KiB)**. Bốn bản gốc PNG có tổng dung lượng 9.752.254 byte được giữ ngoài `dist/`, kèm prompt nguồn để tiếp tục sản xuất cùng phong cách.

| ID tài nguyên | ID nội dung / màn hình | File runtime | Kích thước |
| --- | --- | --- | --- |
| banner-pet-r1 | Đồng hành / Linh Thú | assets/studio/ngu-thu-vien-r1.webp | 1440 × 480 |
| banner-puppet-r1 | Đồng hành / Khôi Lỗi | assets/studio/co-quan-duong-r1.webp | 1440 × 480 |
| banner-formation-r1 | Đồng hành / Trận Pháp | assets/studio/tran-phap-r1.webp | 1440 × 480 |
| region-forest-r1 | AREAS.forest — Hắc Phong Lâm | assets/studio/hac-phong-lam-r1.webp | 1440 × 480 |
| portrait-bt-ex-0-r1 | BEAST_SPECIES.bt_ex_0 — Thanh Vân Linh Hồ | assets/studio/thanh-van-linh-ho-r1.webp | 192 × 192 |
| portrait-pp-01-r1 | PUPPET_SPECIES.pp_01 — Mộc Ngẫu Cơ Quan | assets/studio/moc-ngau-co-quan-r1.webp | 192 × 192 |

Ảnh giữ tông ngọc bích, vàng đồng và nền tối của Site. Hai portrait được cắt từ tranh gốc cùng nhân vật, đã xem trực tiếp ở kích thước 192 × 192. Banner vẫn dùng chữ HTML của game; tranh không chứa chữ, watermark hay nút giao diện.

Các SVG mới gồm `beast`, `puppet`, `formation`, `crown`, `hammer`, `codex`, `natal`, `mirror`, `cauldron`, `socket`, `synergy`, `quest`, `pill`, `frost`, `poison`, `lightning`, `brokenShield`, `weaken`, `close`. Tổng thư viện hiện có 60 glyph. Mười trạng thái chiến đấu có biểu tượng tương ứng với nhãn thật, không chỉ dựa vào màu: Thiêu đốt, Trúng độc, Đóng băng, Choáng, Suy yếu, Phá giáp, Hồi phục, Hộ thuẫn, Cường công và Hộ thể. Hiệu ứng sáng nhẹ tắt khi người chơi chọn giảm chuyển động hoặc trình duyệt báo reduced motion.

## Kiểm kê và nguồn

`scripts/audit-asset-studio.mjs` đọc **41 bảng catalog đang dùng**, ghi **1.531 dòng** vào `docs/ASSET_STUDIO_AUDIT.json`. Bao gồm 265 hàng hóa, 112 mẫu trang bị, 11 khu vực, 241 đối thủ, 44 linh thú, 16 khôi lỗi, 12 trận pháp, 8 pháp bảo riêng, 60 công pháp, 100 tàn quyển, 30 ID đan tu luyện, 277 công thức, 20 kinh mạch và 44 nhiệm vụ tuyến truyện cùng các bảng hệ thống liên quan. Dòng của những bảng như hàng hóa, nguyên liệu và công thức có thể tham chiếu cùng sản phẩm; 1.531 không phải số thực thể gameplay duy nhất.

Kết quả quét: **0 glyph được khai báo nhưng thiếu hình**, **0 hiệu ứng chiến đấu thiếu mapping**. Báo cáo giữ từng ID chưa có minh họa riêng ở trạng thái `shared_glyph_or_text`. Bốn tranh gốc, sáu ảnh runtime và hai ảnh vùng cũ đang dùng được phân biệt rõ. Đợt này không tuyên bố đã có 3.200 ảnh, toàn bộ chân dung NPC hay bộ sprite hoạt họa.

`docs/ASSET_STUDIO_MANIFEST.json` ghi ID, đường dẫn, kích thước, dung lượng, SHA-256, file gốc, phép cắt và cấu hình nén của từng ảnh. `art-source/studio-r1/prompts.json` giữ prompt tạo ảnh. Ảnh được tạo mới qua công cụ imagegen tích hợp, không nhập artwork bên ngoài; điều khoản tài khoản/dịch vụ tạo ảnh áp dụng. SVG mới là mã vẽ trực tiếp theo hệ biểu tượng hiện có. Không dùng API CLI tạo ảnh hoặc dịch vụ stock bên ngoài.

## Tích hợp và kiểm thử

Mapping trình bày được đặt riêng trong `dist/ui/asset-studio.js`. Các màn hình đồng hành và bản đồ chỉ đọc mapping qua `art.js`; ID gameplay và bản lưu không bị đổi. Entity chưa có ảnh riêng giữ SVG, và lớp SVG cũng còn dưới portrait để có nội dung khi ảnh không tải được. Các khu vực chưa có tranh giữ banner trung tính. Không sinh URL tài nguyên từ dữ liệu nhập của người chơi. Nhãn động được escape trước khi chèn HTML.

Đã chạy:

- `node scripts/audit-asset-studio.mjs`: thành công, đủ file tham chiếu, không có glyph/hiệu ứng thiếu mapping.
- `node --test tests/asset-studio.test.js`: **7/7 đạt**. Kiểm tra mapping tới ID thật, SHA-256, giới hạn dung lượng, nguồn ngoài gói runtime, fallback, escaping, khả năng giảm chuyển động và render các màn hình thật không sửa trạng thái nhân vật.
- `node --test tests/sites-beta-ui.test.js tests/pham-gioi-ui.test.js`: **23/23 đạt**.
- `git diff --check`: đạt tại thời điểm bàn giao lane đồ họa.

Kiểm chứng giao diện trên preview, cache tài nguyên, kiểm thử toàn bộ và deployment thuộc bước kiểm định bản tích hợp. Kết quả cuối cùng được ghi ở checkpoint phát hành của Site. Đồ họa này chỉ tích hợp vào checkout Site; Beta giữ nguyên.
