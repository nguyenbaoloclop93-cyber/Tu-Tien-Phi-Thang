# Kỷ Vọng — chân dung riêng tại Thanh Vân Thôn

## Phạm vi đã tích hợp

Lô `ASSET-SITE-NPC-002` thêm một chân dung nguyên bản cho `master.npc.village.storyteller`, Kỷ Vọng, trên nguồn Site `0b93f072497bf7f91ca540ea63d983729a0085eb`. Nhân vật thuộc vai trò historian, có hội thoại về ngọc giản bên miếu cổ và nhiệm vụ thật `master.quest.00.side.19`: trò chuyện một lần, 11 linh thạch, sau `v31.quest.00.01`.

Chỉ thêm một entry bất biến vào `dist/ui/npc-portrait-map.js`. Resolver, card, CSS, action và fallback dùng nguyên mã đã có. `data-npc-art="master.npc.village.storyteller"` phân biệt ảnh với vật phẩm; lỗi tải hiện lại glyph `codex`. Descriptor vai trò `npc-historian-r2` được giữ làm provenance, không có cơ chế tự tải chân dung thay thế khi lỗi.

Tề Chứng Đạo và 44 WebP ban đầu được giữ nguyên byte. Tổng hiện có 2 chân dung NPC riêng và 198 NPC dùng ảnh vai trò chung; không báo hoàn tất 200 chân dung. Tất cả ID, hội thoại, nhiệm vụ, reward, Save V8 và DB3 không đổi.

## Tài nguyên và nguồn gốc

Ảnh gốc được tạo bằng công cụ `image_gen.imagegen` tích hợp. Không dùng ảnh đầu vào, không đổi tên hoặc sửa lại ảnh Tề Chứng Đạo/Hứa An Nhiên. Hướng mỹ thuật người kể chuyện nữ lớn tuổi phù hợp ảnh historian chung đã có; tuổi, ngoại hình và trang phục là diễn giải hình ảnh, không thêm lore hoặc vật phẩm sở hữu. Ngọc giản chỉ xuất hiện nhỏ trên bệ đá xa cạnh miếu.

Bản PNG gốc 1254×1254 và prompt đầy đủ ở `art-source/master-r4/ky-vong-v1.*`. Runtime `dist/assets/npc/ky-vong-v1.webp` có kích thước 256×256, 16,626 byte, SHA256 `3044e547f6e099ee46bfb0abd0efbeeb5b8e103d5226be84b38c0d747efc3af3`. WebP dùng resize Lanczos, quality 86, method 6; không có sửa đổi nội dung bằng mã.

Manifest cùng thư mục ghi hash master/runtime/prompt/contact sheet, khóa ngoại của NPC/nhiệm vụ và hash các file catalog/renderer được bảo toàn. Hình đã được xem ở 64, 128 và 256 px.

## Kiểm chứng và phần chờ tích hợp

25/25 kiểm thử liên quan đạt, gồm 5 kiểm thử mới và 20 kiểm thử NPC/vật phẩm/registry cũ. Bộ mới khóa mapping đúng hai NPC đặc biệt; kiểm toàn bộ 198 fallback còn lại, byte Tề cũ, namespace, glyph, nguồn ảnh và card thực tế không sửa trạng thái người chơi. Test NPC001 được điều chỉnh hẹp để xác nhận ID thuộc lô cũ thay vì khóa toàn registry chỉ có một entry; bộ mới kiểm chính xác toàn registry hiện tại.

Syntax và diff check đạt. Build preflight đạt 1255 tham chiếu, 612 file đóng gói. Runtime WebP được giải mã thật bằng libwebp/Pillow ở 256×256. Đây chưa phải chứng cứ browser của ảnh mới; cloud browser và full regression trên source hợp nhất vẫn chờ root điều phối.

Không đổi release ID, service worker hoặc generated manifest trong nhánh riêng này. Sau hợp nhất, thêm WebP mới vào lazy cache và đổi tổng WebP từ 45 lên 46; `assets/master/` vẫn 32 và SVG vật phẩm vẫn 377. Không phát hành Site hoặc đẩy nhánh trong lô độc lập này.
