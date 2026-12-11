# Tề Chứng Đạo — chân dung riêng trên nguồn Site

## Kết quả của lô

Một chân dung nguyên bản được tạo và tích hợp cho `master.npc.altar.witness`, Tề Chứng Đạo tại Phi Thăng Đài. NPC này có hội thoại thật và nhiệm vụ `master.quest.10.side.19`: trò chuyện một lần, nhận 41 linh thạch, mở sau `v31.quest.10.01`. Catalog, hành động, điều kiện mở khóa và phần thưởng giữ nguyên.

`dist/ui/npc-portrait-map.js` là bảng ánh xạ bất biến cho đúng một NPC. `artForMaster` dùng `preferredImage` trong resolver hiện hữu, đồng thời giữ descriptor `npc-keeper-r2` cũ để bảo toàn nguồn gốc. `masterArtThumb` gắn `data-npc-art`, tách biệt với thuộc tính dành cho vật phẩm. Khi tải lỗi, glyph sách hiện lại; mã không tự chuyển sang một chân dung khác.

199 NPC còn lại tiếp tục dùng tài nguyên trước đó. Toàn bộ 44 WebP cũ, 377 SVG đã tích hợp và bảng ánh xạ gốc được giữ nguyên byte. Lô này có **1 ảnh mới**, không đồng nghĩa 200 NPC đã có chân dung riêng.

## Nguồn và hình ảnh

Nguồn catalog đã xác minh là Site `89f45f209d249941141a7fed73ecb0fa2028c831`; nhánh thực thi bắt đầu từ `c51fe5c211334f3ef6fe8a102e3bbd89ad88ff7b`. Bản gốc 1254×1254 PNG và prompt được giữ ở `art-source/master-r4/`. WebP runtime 256×256 có dung lượng 13,318 byte, được tạo bằng Pillow/Lanczos và WebP quality 86, method 6. SHA256 runtime là `bd29fe43cd932054d1536d010143d807ab30b9d6da0e9f98bc949121078d193f`.

Ảnh dùng `image_gen.imagegen` tích hợp. Không dùng ảnh stock hoặc đổi tên chân dung Hứa An Nhiên của fork R4. Bối cảnh Phàm Giới, cửu trụ, chức năng chứng đạo và hội thoại xuất phát từ catalog. Khuôn mặt trưởng thành, tóc điểm bạc và trang phục ngọc bích/than đen/đồng cổ là diễn giải mỹ thuật, không thêm dữ kiện cốt truyện. Prompt đầy đủ, hash, kích thước, ID nhiệm vụ và nguồn ảnh nằm trong `SITE_NPC_PORTRAIT_MANIFEST.json`.

## Kiểm chứng

20/20 bài kiểm thử liên quan đạt, gồm 5 kiểm thử mới cho NPC, 7 kiểm thử registry cũ và 8 kiểm thử bộ SVG. Các bài thử xác minh khóa ngoại, bất biến mapping, toàn bộ NPC khác, hash ảnh, catalog/reward không đổi, tách marker NPC/vật phẩm, input không hợp lệ và card hội thoại không sửa trạng thái nhân vật.

Lint đạt với 265 module JavaScript và 1161 import tương đối. Build preflight đạt với 1254 tham chiếu và 611 tệp đóng gói. WebP được giải mã pixel thật bằng libwebp/Pillow; hình đã được xem ở 64, 128 và 256 px.

Runner `node tests/site-npc-portrait-browser.mjs /absolute/report.json` chuẩn bị 11 kiểm tra trong Chromium riêng: giải mã 256×256, card thật, hiển thị/fallback, ảnh vai trò cũ, redraw với cache và tính thuần của render. Host hiện có wrapper Chromium nhưng thiếu binary nên lần chạy cục bộ dừng trước fixture. Đây chưa phải bằng chứng browser PASS; cloud browser trên source tích hợp vẫn là gate bắt buộc.

## Phụ thuộc trước phát hành

Root sẽ tái tạo release metadata và service worker sau khi hợp nhất. Module `./ui/npc-portrait-map.js` phải vào shell eager; WebP `./assets/npc/te-chung-dao-v1.webp` phải vào lazy cache. Tổng WebP tăng từ 44 lên 45; số ảnh trong `assets/master/` vẫn 32 và số SVG vật phẩm vẫn 377. Kiểm thử cache đang khóa số cũ cần được cập nhật cùng generated lists. Full regression và browser trên đúng SHA cuối chưa được gán PASS cho lô này.

Không đổi Save V8, DB3 hoặc mã gameplay. Không push hay phát hành trong lô chân dung độc lập này; việc tích hợp nhánh và phát hành do root điều phối sau QA của source trước đó.
