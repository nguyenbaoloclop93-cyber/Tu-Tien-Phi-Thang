# Tu Tiên Asset Pack — Master R2

## Kết quả thực tế

Đợt này tạo **17 master PNG**, gồm 14 tranh/icon riêng và 3 atlas NPC. Ba atlas chứa 18 chân dung vai trò; sau cắt và tối ưu, toàn bộ lô có **32 WebP runtime** với tổng dung lượng **1.412.468 byte (khoảng 1,35 MiB)**. Mỗi WebP có nội dung/khung cắt riêng và SHA-256 khác nhau. Không có bản sao đổi tên để tăng số lượng.

| Nội dung | Master | File runtime | Kích thước | Phạm vi sử dụng |
| --- | ---: | ---: | --- | --- |
| Vạn Thú Cốc, Xích Viêm Sơn Mạch, Huyền Băng Cốc, U Minh Cấm Địa, Vô Tận Hải, Thượng Cổ Chiến Trường, Thiên Uyên, Phi Thăng Đài | 8 | 8 | 1280×720 | 8 vùng gốc và 32 địa điểm con |
| Ba dòng đan: tu vi tức thời, tốc độ tu luyện, bạo kích tu vi | 3 | 3 | 128×128, có alpha | 30 ID đan; dùng lại khung phẩm chất |
| Sơn Trư Vương, Thanh Vân Yêu Hoàng, Xích Viêm Ma Hoàng | 3 | 3 | 512×512 | `rootboar`, `woodking`, `firedragon` |
| 18 vai trò NPC | 3 atlas | 18 | 256×256 | 200 NPC dùng chân dung theo vai trò |
| **Tổng mới** | **17** | **32** | | **273 tham chiếu raster mới** |

Ba vùng gốc đã có tranh từ trước cùng hai portrait linh thú/khôi lỗi tiếp tục được dùng. Tính cả những ảnh này, registry hiện có **290 tham chiếu raster**. Có **3.301 tham chiếu SVG dùng chung**, tạo thành **3.591 binding hình ảnh** từ catalog thật. Con số này gồm 300 định nghĩa chỉ số; việc có biểu tượng cho một chỉ số không tự xác nhận consumer gameplay của chỉ số đó.

Registry hiện có: 1.257 vật phẩm/trang bị, 600 kỹ năng, 300 đối thủ, 55 khu vực, 200 NPC, 550 nhiệm vụ, 110 thử thách, 44 linh thú, 16 khôi lỗi, 12 trận pháp, 8 pháp bảo riêng, 5 chiến linh, 20 kinh mạch, 300 định nghĩa chỉ số, 100 tàn quyển, 10 hiệu ứng và 4 avatar. **Không có ID chưa resolve**. Một binding có thể dùng ảnh theo nhóm hoặc glyph cùng với nhiều ID khác; 3.591 binding không phải 3.591 tranh riêng.

## Đối chiếu 20 gói Master

Nguồn đã đọc: `MASTER_SPEC.md`, `packages.tsv`, `UI_ASSET_RULES.md`, `asset_registry_v32.csv` và `asset_manifest_pilot.csv` trong `TTPT_MASTER_V32_PARALLEL_01.zip`. SHA-256 của archive: `507514ce7af34d6e6fe75fd39c86380d29a35dfd01541b842f3d054b716c5796`.

Registry trong đặc tả có 690 dòng logic: 568 mục legacy chưa xác minh ảnh và 122 mục thiếu ảnh gồm 80 gear đề xuất, 12 skill đề xuất, 30 đan. Nó không chứa 690 file hình đã được cấp quyền sử dụng. Mục tiêu 3.200 asset phải được báo cùng đơn vị đo: đợt này vượt 3.200 binding hiển thị với file hoặc glyph thật, còn số tranh gốc mới là 17.

| Gói | Phần hình ảnh được đối chiếu / hỗ trợ |
| --- | --- |
| R01 Kiểm kê | Kiểm tra ID runtime, đường dẫn, hash và nguồn; dùng catalog hiện tại thay cho snapshot thiết kế. |
| R02 Thuộc tính | 300 ID có glyph theo nhóm; không dùng hình để khẳng định công thức hoặc consumer. |
| R03 LC | Giữ trình bày số liệu từ runtime; không tạo biểu đồ chỉ số bằng ảnh AI. |
| R04 Chiến trận | Ba boss có portrait, toàn bộ 300 đối thủ có glyph/ảnh hợp lệ; icon và HP vẫn do UI quản lý. |
| R05 Một chạm | Dùng glyph hành động thật; không gắn ảnh với thao tác gameplay mới. |
| R06 UI | Thumbnail có kích thước, lazy loading, decoding async, nhãn chữ ở UI và fallback SVG. |
| R07 Trang bị | Dùng ID thật của 992 gear và khung chất lượng hiện hữu; không nhân bản item theo phẩm. |
| R08 Kỹ năng | 600 kỹ năng có glyph theo icon, hiệu ứng hoặc nguyên tố đã khai báo. |
| R09 Đan Các | Ba hình dòng đan dùng cho 30 ID và các phẩm; không gọi 180 tổ hợp là 180 ảnh. |
| R10 Linh thú | Giữ portrait `bt_ex_0`, glyph cho 44 ID; không tự đổi đặc điểm loài. |
| R11 Khôi lỗi | Giữ portrait `pp_01`, glyph cho 16 ID; không sửa năng lượng/độ bền. |
| R12 Chiến linh | Mapping 5 chiến linh theo catalog và glyph hiện hành. |
| R13 Pháp bảo/trận pháp | Glyph phù hợp cho 8 pháp bảo và 12 trận; giữ banner đã tích hợp ở đợt trước. |
| R14 Kinh mạch | 20 tuyến có ký hiệu; quan hệ DAG và tọa độ phải do code giữ. |
| R15 Bách Nghệ | Vật phẩm dùng catalog chung và icon theo loại; không tạo sản phẩm/recipe từ một bức ảnh. |
| R16 Sơn Hà | 55 khu vực resolve về 11 tranh vùng gốc, gồm 8 tranh mới. 44 địa điểm con giữ tên/marker riêng. |
| R17 Truyện/đồ giám | 18 portrait vai trò phủ 200 NPC; 550 nhiệm vụ và 110 thử thách dùng ký hiệu có nghĩa. |
| R18 Mỹ thuật | Manifest file/hash/nguồn/kích thước/fallback; phân biệt master, derivative và binding. |
| R19 Save/offline | Registry trình bày thuần; render không khởi tạo hoặc sửa gameplay/save. |
| R20 QA | Kiểm thử ID/file/hash/render và kiểm tra trực quan; preview/deploy do lane tích hợp xác nhận. |

Đây là bảng đối chiếu phần mỹ thuật của 20 gói, không phải chứng nhận hoàn tất gameplay, cân bằng hay hiệu năng của các gói còn lại.

## Kiến trúc và điểm tích hợp

`scripts/build-master-art-catalog.mjs` sinh `dist/ui/master-art-data.js` từ catalog đang dùng. Registry có 117 descriptor dùng lại, khoảng 113 KB. Nó tách trình bày khỏi graph import gameplay, giúp import `master-art.js` độc lập và tránh vòng khởi tạo của các catalog phức tạp. Nếu catalog thay đổi, chạy generator rồi audit lại; không sửa registry bằng tay.

`dist/ui/master-art.js` xuất:

- `artForMaster(kind, id)`: metadata ảnh/glyph cho ID hợp lệ, `null` với ID không tồn tại.
- `masterArtThumb(kind, id, size)`: thumbnail có SVG fallback và ảnh tải lười.
- `masterRegionBanner(id, title, subtitle)`: banner theo vùng gốc với nhãn HTML được escape.

Các loại chuẩn gồm `item`, `skill`, `enemy`, `area`, `npc`, `quest`, `trial`, `beast`, `puppet`, `formation`, `artifact`, `spirit`, `meridian`, `stat`, `scroll`, `effect`, `avatar`; các tên `gear`, `good`, `pill`, `cultivationPill` là alias trình bày của item, không phải API kiểm tra tương thích trang bị.

NPC cards trong `campaign-views.js` đã nối portrait. Lane phát hành nối banner vào Sơn Hà, icon đan vào Đan Các và portrait boss ở giao diện chiến đấu khi các file tương ứng được ghép. Cần link `master-assets.css` và cache module/ảnh theo release; không tải trước toàn bộ catalog.

## Nguồn và kiểm chứng

Ảnh được tạo mới bằng `image_gen.imagegen` đang có trong tài khoản. Không dùng ảnh stock, artwork cào từ web, API CLI ảnh hoặc một dịch vụ tính phí mới. Điều khoản tài khoản/dịch vụ tạo ảnh áp dụng; không gắn nhãn CC0 cho ảnh khi chưa có cơ sở. SVG dùng mã hình học của project và giữ điều khoản hiện có.

Prompt đầy đủ, đầu ra gốc và trạng thái QA nằm trong `art-source/master-r2/jobs.json`. Master PNG ở cùng thư mục, ngoài `dist/`. `runtime-files.json` ghi crop/encode; `ready-assets.json` chỉ chứa ảnh đã xem và đạt. Bộ 18 portrait được xem sau khi cắt, bản đồ được xem sau nén, ba icon đan được xem ở 128px trên nền tối. Không phát hiện watermark, chữ ngoài ý muốn hoặc crop làm mất khuôn mặt/vật thể chính.

`docs/MASTER_ASSET_PACK_MANIFEST.json` ghi 32 file mới cùng source hash. `docs/MASTER_ASSET_COVERAGE.json` ghi từng binding trong số 3.591 và 38 file được tham chiếu (gồm ảnh cũ và module glyph). `docs/ASSET_PACK_SKILL_INSTALL.json` giữ bằng chứng skill Tu Tiên Asset Pack đã cài và xác minh.

Đã chạy `tests/master-assets.test.js`: **7/7 đạt**, gồm đối chiếu catalog thật, 55 vùng, 200 NPC/18 vai trò, 32 file/hash không trùng byte, path và text an toàn, fallback, render NPC không đổi save. Bộ cũ `tests/asset-studio.test.js` cũng đạt **7/7** sau khi cập nhật audit theo catalog mới. Script của skill đã tạo manifest và xác minh lại **32/32 file**, bao gồm dimensions sniff trực tiếp từ ảnh.

QA trình duyệt, bộ kiểm thử toàn bộ, số đo hiệu năng và URL đang live được ghi riêng trong checkpoint phát hành. Bộ ảnh này chỉ viết vào checkout Site; Beta giữ nguyên.
