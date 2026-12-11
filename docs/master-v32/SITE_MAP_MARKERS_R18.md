# SITE-MAP-MARKERS-01 — bản đồ ghim theo nhân vật

## Hợp đồng và quyết định

Nguồn định nghĩa là bản ghi `R4-11-18` trong `docs/master-v32/evidence/R4_SEMANTIC_11_20_R3.json`: tối đa 100 ghim trên hồ sơ cục bộ, chỉ ID hợp lệ đang hiển thị, thao tác thủ công, không thêm trường vào bản lưu hoặc đổi kinh tế. Phụ thuộc mở địa điểm `R4-11-03` dùng owner hiện có `areaOpen` trong `dist/game/combat.js`.

Batch này chọn hồ sơ cục bộ theo **tài khoản hiện đã xác minh + ID nhân vật**. Khóa `map-markers-v1:<characterId>` đi qua `pref`/`setPref` và `accountPref` hiện có; dữ liệu nằm trong localStorage, ngoài Save8/IndexedDB3/OPT6. JSON chỉ gồm `version:1` và danh sách ID. Khi đầy, thêm ghim thứ 101 bị từ chối, không tự xóa ghim cũ. Catalog hiện có 55 địa điểm, nên ca giới hạn 100/101 là kiểm tra thuật toán danh sách riêng, không phải bằng chứng 101 địa điểm thật đã mở.

Chỉ địa điểm mà `areaOpen` trả về true được render hoặc sửa ghim. Điều này giữ nguyên stage, prerequisite nhiệm vụ của district và quyền mở vùng từ boss trước đó. ID đã lưu nhưng hiện khóa bị ẩn, vẫn được bảo toàn trong tùy chọn khi sửa ghim khác. Renderer không sửa dữ liệu lỗi/phiên bản tương lai; hành động ghim rõ ràng mới ghi cấu hình phiên bản hiện tại. Chuỗi quá 16 KiB, danh sách quá 100, ID ngoài catalog và ID kế thừa như `__proto__` không trở thành ghim.

## Mã nguồn và ranh giới

- `dist/ui/map-markers.js`: đọc tùy chọn, xác thực ID/owner, giới hạn, toggle, nút và danh sách ghim. Readback sau ghi phát hiện storage bị chặn hoặc hết quota dù owner cũ nuốt lỗi.
- `worldView` trong `dist/ui/adventure-views.js`: hiển thị ghim trên Sơn Hà và các thẻ địa điểm đang mở. Các nút đi đến khu vực được giữ nguyên.
- `adventureControls` trong `dist/ui/adventure-actions.js`: nhánh `mapPin` chỉ ghi tùy chọn, refresh và thông báo. Command chứa ID nhân vật đã render để từ chối DOM cũ sau đổi nhân vật; hàng đợi app hiện có tiếp tục kiểm tra nhân vật tại thời điểm enqueue.
- `dist/adventure.css`: quy tắc nhỏ được scope bằng data attribute để hàng ghim/header và nút gói dòng ở màn hình hẹp.

Không gọi `visit`, `mutate`, `editSlot`, settlement, claim, RNG hoặc đồng hồ gameplay trong nhánh ghim. Không sửa module gameplay, catalog, công thức, Save8, DB3, OPT6, định danh, asset hoặc cache/release metadata. Không yêu cầu quyền ghi nhân vật để sửa tùy chọn giao diện. Nhập bản sao tạo ID mới theo owner nhập hiện tại nên không nhận ghim của nhân vật gốc.

## Bằng chứng hiện có

Base tích hợp: `1711b9eccd8ca3d61c11ad002b70fef5f729cf64`. Kiểm thử tại nhánh `development/map-markers-r18`:

```sh
node --test tests/site-map-markers.test.js tests/site-quest-pins.test.js tests/site-mieu-co-art.test.js tests/asset-studio.test.js
```

38/38 PASS, gồm 12 ca mới: parser/giới hạn; claim mốc đầu thật để mở district; boss gate lịch sử hợp lệ; render current/legacy bị freeze; giữ mọi trường nhân vật khi ghim, xuất/nhập; account+character isolation; corrupt/future/hidden prefs; quota/read denial; controller trong trận/readonly; stale owner; markup và nút travel cũ. Ca boss gate cung cấp record lịch sử reader-valid, không được gọi là hành trình thắng boss tự nhiên.

Browser acceptance **chưa chạy tại commit runtime**. Helper riêng sẽ kiểm tra DOM thật, localStorage, envelope IndexedDB, reload/import và kích thước 320/375; root ghép vào harness của bản tích hợp rồi chạy trên SHA đóng băng. Root cũng phải cập nhật cache/release metadata theo quy trình tích hợp vì có module runtime mới. Không ghi DONE/release eligible từ kết quả Node.
