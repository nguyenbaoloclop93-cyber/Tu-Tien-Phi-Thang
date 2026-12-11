# R6 — Minh họa riêng cho Miếu Cổ

Task: `ASSET-SITE-AREA-001`  
BASE_SHA: `82b8fcff64d3471c345629e52e1b2ed14b33722a`  
Trạng thái: **VERIFIED trong worktree riêng; chưa phát hành**.

## Mục tiêu và bằng chứng nguồn

Ảnh mới gắn duy nhất với `master.area.village.ruins` — Miếu Cổ, một địa điểm đã tồn tại thuộc Thanh Vân Thôn. Trước lô này, cả 55 khu vực đều có descriptor hình ảnh; 44 địa điểm con dùng chung ảnh vùng cha. Miếu Cổ có ảnh riêng sau lô này, 43 địa điểm con khác tiếp tục dùng ảnh cha.

`worldView(c)` trong `dist/ui/adventure-views.js` truyền chính xác `AREAS[c.journey.area].id` vào `masterRegionBanner`. Vì vậy ảnh xuất hiện khi nhân vật thực sự tới Miếu Cổ. Điều kiện mở vẫn là đã nhận thưởng nhiệm vụ `v31.quest.00.01`.

Catalog hiện hữu liên kết địa điểm với `master.quest.00.main.13`, `master.quest.00.side.20`, cùng ba thí luyện `master.trial.village.tablet`, `.seal` và `.guardian`. ID, mục tiêu, phần thưởng và điều kiện đều được giữ nguyên. Hình minh họa dựa trên miếu bỏ hoang sau lũy trúc, ruộng thuốc, bia cổ và lời kể của Kỷ Vọng về ngọc giản bên miếu; không bổ sung tình tiết gameplay.

## Tài nguyên và tích hợp

Một ảnh gốc được tạo bằng công cụ imagegen tích hợp, không dùng ảnh đầu vào. Master PNG 2172×724 được giữ tại `art-source/master-r6/mieu-co-v1.png`. Bản WebP 1440×480 là kết quả thu nhỏ Lanczos và mã hóa quality 83, method 6, nặng 171.348 byte. Prompt, hash nguồn và bản review desktop/tablet/mobile nằm trong `SITE_MIEU_CO_MANIFEST.json`.

Registry bất biến `dist/ui/area-art-map.js` chứa một ID. Resolver hiện hữu nhận `preferredImage` cho địa điểm này; descriptor cũ `region-village-legacy` và đường dẫn `thanh-van-thon.webp` vẫn là provenance. Không tạo hệ dữ liệu save mới.

Banner giữ biểu tượng scroll, nền trung tính, tên và mô tả trong lúc ảnh đang tải hoặc lỗi. Chỉ ảnh có `complete=true` và `naturalWidth>0` mới hiện. Trình xử lý load/error dùng chung, chỉ đăng ký một lần; reconciliation xử lý trường hợp ảnh đã có trong cache khi DOM được vẽ lại. Khi lỗi, banner không tải ảnh cha lần thứ hai. Ảnh vẫn nằm trong layout để native lazy loading có thể hoạt động. Crop giữa giữ cửa miếu và bia cổ trên màn hình nhỏ.

## Kiểm chứng

| Kiểm tra | Kết quả |
|---|---|
| 6 suite asset liên quan | 39/39 PASS; 7 test mới cho Miếu Cổ |
| Syntax/import | 277 module JavaScript; 1.165 import hợp lệ |
| Build/preflight | 1.259 tham chiếu; 614 tệp runtime đóng gói |
| Các ảnh cũ | 46 WebP và 377 SVG giữ nguyên byte/hash |
| Các banner khác | Golden output của 54 địa điểm giữ nguyên |
| NPC | Golden descriptor + HTML 80px của cả 200 NPC giữ nguyên |
| Catalog nhiệm vụ | Mechanical projection của 506 campaign quest giữ nguyên |
| Route thực tế | Mở quest đầu, visit Miếu Cổ, render worldView; view không đổi trạng thái |
| Fallback | Loading, decode lỗi, load hợp lệ, error và cached redraw đạt trong test Node |
| Review ảnh | Desktop 1080×360, tablet 640×213, mobile crop 360×220 đã xem trực tiếp |

Các golden trên được lấy từ source bất biến trước chỉnh sửa, không tính lại để chấp nhận thay đổi. Manifest NPC lịch sử không bị sửa. Test storyteller dùng cùng hunk semantic golden với lô boss R5, thay cho khóa byte của toàn bộ module renderer dùng chung.

Lô biên tập cốt truyện R6 có thể cập nhật `nameVi`/`desc` ở các nhiệm vụ đã được duyệt. Test asset giữ toàn bộ trường cơ chế và provenance nguồn; không khóa văn bản biên tập bằng hash của cả file catalog.

## Tích hợp tiếp theo

Lô này không sửa release ID, service worker, manifest cache hoặc Worker được sinh. Worktree riêng có 47 WebP; sau khi ghép cùng boss R5 sẽ có 48. Root cần ghép hai nhánh `preferredImage` của enemy và area trong `master-art.js`, dùng cùng hunk storyteller golden, rồi tái tạo cache và chạy QA bản tích hợp.

Browser QA còn phải kiểm tra ảnh decode tự nhiên 1440×480, tên/mô tả dễ đọc ở màn hình nhỏ, fallback thực tế, redraw từ cache và save không đổi. Không gán kết quả Node hoặc contact sheet cho kiểm thử trình duyệt. Site chính thức, main, Beta và STABLE chưa được cập nhật bởi lô này.
