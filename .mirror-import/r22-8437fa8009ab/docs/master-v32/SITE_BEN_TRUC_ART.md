# R7 — Tranh riêng cho Bến Trúc

Task: `ASSET-SITE-AREA-002`  
BASE_SHA: `1e2f710cce478eb785e825bfbc189d5ef3916873`  
Trạng thái: **VERIFIED trong worktree riêng; chưa phát hành**.

## Nguồn và phạm vi

`master.area.village.road` — Bến Trúc — là địa điểm con có sẵn của Thanh Vân Thôn, mở sau `v31.quest.00.01`. Trước lô này, địa điểm dùng chung ảnh `thanh-van-thon.webp` của vùng cha. Lô R7 thêm đúng một tranh gốc, không thay catalog, nhiệm vụ, NPC hoặc cơ chế di chuyển.

Nguồn đã xác minh gồm đường tiếp tế và đường thuốc của thôn, người dẫn đường Lâm An, trinh sát Lâm Dực và trạm dịch Lâm Thanh. Ba nhiệm vụ `master.quest.00.main.06`, `.side.02`, `.side.26` có mục tiêu vào đúng địa điểm này. Các thí luyện `master.trial.village.scout`, `.swift`, `.route` cũng dùng ID Bến Trúc. Nội dung biên tập R6 tại commit `151d6f0` tiếp tục mô tả đường thuốc nối với lối vào làng, thư tín và vật tư.

Đường hiển thị hiện hữu là `worldView(c) → masterRegionBanner(AREAS[c.journey.area].id, ...)`. Đã kiểm bằng handler mở quest đầu rồi `visit` thật; hình xuất hiện trên trang Sơn Hà của nhân vật đang ở Bến Trúc.

## Hình ảnh và tích hợp

Ảnh được tạo mới bằng imagegen tích hợp, không dùng ảnh đầu vào. Master PNG 2172×724 được giữ ở `art-source/master-r7/ben-truc-v1.png`. Bản WebP 1440×480, quality 83, method 6 nặng **179.618 byte**. Prompt, hash và contact sheet được ghi trong `SITE_BEN_TRUC_MANIFEST.json`.

Tranh thể hiện đường đất qua lũy trúc, dược điền và chỗ tập kết vật tư dưới mái che nhỏ. Mặt nước và sàn gỗ là cách diễn họa tên Bến Trúc; không đặt tên sông mới, thêm phương tiện vận chuyển, phần thưởng hay sự kiện. Crop mobile giữ lối tiếp tế và một phần trạm dịch.

Runtime chỉ thêm một entry bất biến vào `AREA_ILLUSTRATIONS`. Renderer, fallback và UI dùng lại nguyên byte của lô Miếu Cổ. Banner giữ biểu tượng compass, tên và mô tả khi tải ảnh hoặc khi lỗi; không tự tải ảnh vùng cha lần nữa. Descriptor và provenance ảnh cha vẫn còn trong resolver.

## Bảo toàn và kiểm chứng

- **44/44** focused asset tests đạt, gồm **5 test mới** cho Bến Trúc.
- Build đạt **1.259 tham chiếu** và **615 tệp** runtime đóng gói; lint ghi trong báo cáo QA đi kèm.
- **47 WebP cũ** và bộ **377 SVG** giữ nguyên byte/hash.
- Golden của **54 banner ngoài Bến Trúc** giữ nguyên, bao gồm toàn bộ output Miếu Cổ.
- Golden của **53 banner ngoài hai tranh địa điểm được duyệt** giữ nguyên; manifest R6 lịch sử không sửa.
- Cơ chế của **506 campaign quest** giữ nguyên; các trường văn bản biên tập được kiểm riêng bởi lô cốt truyện.
- Renderer NPC và các test tài nguyên trước đó vẫn đạt; view của nhân vật không bị thay trạng thái khi render.

Registry không bị khóa cứng ở hai entry. Test kiểm trực tiếp mapping Bến Trúc/Miếu Cổ, mọi binding phải có ID catalog thật, dữ liệu hình hợp lệ và tệp tồn tại. Điều này cho phép các lô hình được duyệt tiếp theo mở rộng registry theo cùng hợp đồng.

Contact sheet được xem ở desktop 1080×360, tablet 640×213 và mobile crop 360×220. Các kích thước này là bản review bố cục. Trong browser, ảnh có natural size 1440×480, còn rendered size theo khung banner thực tế; không được coi hai kích thước là một.

## Còn lại trước phát hành

Lô này không sửa SW, release ID, cache manifest hoặc các checkout đang chạy browser QA. Worktree riêng có 48 WebP; sau khi ghép cùng boss R5 sẽ có 49. Root cần tái tạo release/cache, chạy kiểm thử tích hợp và browser trên SOURCE_SHA cuối.

Browser cần kiểm decode, tên/mô tả dễ đọc ở màn hình nhỏ, fallback khi lỗi, cached redraw và render không đổi save. Còn **42 địa điểm con** tiếp tục dùng ảnh vùng cha. Đây không phải báo cáo hoàn tất toàn bộ asset pack hay toàn bộ dự án.
