# Tống An — phục hồi chân dung đã tạo

Trạng thái: **component đã kiểm thử, chưa phát hành**. BASE_SHA là `c9015d03bc3fc14dd35ce61784fc988395070a06`, được clone và xác minh từ nhánh development native sau khi môi trường làm việc bị đặt lại. Đây là commit phục hồi mới, không phải commit local `4e74955b8bc22164f865cb123925f5a16d7bb41d` đã mất.

## Nội dung giữ nguyên

Chân dung gắn đúng `master.npc.forest.guide`, Tống An, người dẫn đường tại Đèo Phong Ngữ thuộc Hắc Phong Lâm. Nguồn là `world-catalog.js` và nhiệm vụ `master.quest.01.main.05` đang có tên **Tống An đọc dấu rừng**. Nhiệm vụ vẫn cần `v31.quest.01.04`, một sự kiện `npcTalked` và thưởng 14 linh thạch một lần. Bốn nhiệm vụ phụ liên quan vẫn giữ mọi trường gameplay.

Ảnh thể hiện người dẫn đường mang sổ hành trình, áo đi rừng và rừng tùng. Các đặc điểm khuôn mặt, tuổi và trang phục là lựa chọn mỹ thuật; không thêm vật phẩm sở hữu, cảnh giới, phần thưởng hoặc cốt truyện mới.

## Phục hồi và nguồn gốc

PNG 1254 × 1254 được lấy lại từ kết quả imagegen còn trong bộ nhớ phiên. SHA-256 `57a2e647b889843214adddaa59e0b5602fc599f2cebb0a1d5ed78a39798b8adf` khớp master trước reset. WebP 256 × 256, 13.510 byte, được phục hồi với đúng SHA-256 `ab38c50b51fea224e4214b5d2e253ae6c9641f160744cc1408ebc5f8baf146b0`. Không tạo ảnh mới, không gán lại ảnh của NPC khác.

Văn bản prompt gốc chưa phục hồi được. Checkpoint còn giữ kích thước 1.727 byte và SHA-256 `7fd748956fff5a58fc0341136ef47fde5e6012086c2859b45732b63b1caedbc9`; manifest ghi rõ phần thiếu này. Không viết một prompt suy đoán rồi gán hash lịch sử. Contact sheet cũ cũng đã mất; bản kiểm tra 64/80/128/256 mới được tạo từ WebP đã đối chiếu hash và được xem trực tiếp. Mặt, sổ và áo đọc được ở các kích thước đó.

## Tích hợp và bảo toàn

Chỉ thêm một entry bất biến trong `npc-portrait-map.js`. Renderer hiện hữu của `campaignPanel` dùng `masterArtThumb('npc', id, 80)` tự chọn ảnh này. Descriptor `npc-guide-r2` và đường dẫn ảnh vai trò cũ vẫn giữ nguyên để truy nguồn. Trong lúc tải hoặc lỗi ảnh, glyph la bàn hiện hữu được giữ; không có chuỗi tải lại ảnh vai trò thứ hai.

Các bài thử khóa toàn bộ 199 card/descriptor NPC khác, 55 banner khu vực, 200 record NPC, gameplay của 506 nhiệm vụ campaign, 49 WebP cũ và 377 SVG. Kiểm thử Kỷ Vọng vẫn giữ manifest lịch sử và golden 200 NPC: chỉ project hàng Tống An về descriptor/card baseline đã ghi, sau khi xác minh descriptor cũ của Tống An còn nguyên. Đây là mở rộng chính xác một binding, không bỏ bảo vệ các card khác.

## Kiểm chứng

30/30 kiểm thử trọng điểm PASS, gồm sáu bài mới về ID/quest thật, registry, card/glyph, load/error/cached redraw, hash ảnh và pure render bằng Save V8/DB3 hợp lệ. Lint kiểm 290 module và 1.172 import tương đối. Build preflight kiểm 1.270 tham chiếu, đóng gói 620 file.

Các kiểm tra này không thay thế kiểm thử trình duyệt thực tế. Root sẽ tái tạo release manifest/service worker để thêm WebP vào cache lazy và kiểm tra lại source tích hợp. Component không thay release ID, generated cache, gameplay, Save V8, DB3, main, Beta, STABLE hoặc Site đang vận hành.
