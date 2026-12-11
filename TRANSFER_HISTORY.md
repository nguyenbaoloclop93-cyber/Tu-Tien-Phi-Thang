# Lịch sử chuyển giao

## 08/12/2026 · Bàn giao V0.4.0 RC1

Bản gốc là RC3, commit 9eccee4. Các checkpoint A, B–C, D–F, G và hồi quy có trong lịch sử Git. Bản ZIP chứa mã, ảnh, cấu hình, fixture giả lập và tài liệu. Dữ liệu nhân vật của người chơi nằm trên trình duyệt của họ. Kiểm tra commit và hàm băm trong CURRENT.json để chọn bản tiếp tục.

## Tích hợp lên Site · 08/12/2026

Ghép phần Tu Luyện của gói RC1 vào bản RC2 đã triển khai, phát hành mã RC3. Kiểm tra quyền khi mở game và giao dịch lưu khi thoát tiếp tục áp dụng. 71 ca Node và 42 ca Chrome đạt trong lượt kiểm nâng cấp. C07 còn chờ thiết bị thật.

## Cập nhật tu luyện · 08/12/2026

TTPT-20261208-02 · Tiếp tục từ bản chuyển giao 01 trên tài khoản tạm. Gói Tu-Tien-Phi-Thang_V0.3.0-rc.1_Tu-Luyen.zip. Đã cập nhật luật tu luyện, UI, cache và kiểm thử. Giữ schema 3 và bản quyền; 67/67 ca Node đạt. C07/C10 còn mở.


## TTPT-20261208-01 · 08/12/2026 (giờ Việt Nam)

| Hạng mục | Ghi nhận |
|---|---|
| Nguồn → đích | Tài khoản ChatGPT chính qua ZIP → tài khoản tạm thời, nhánh cục bộ `development/temporary-account` |
| Phiên bản | V0.3.0-rc.1 → V0.3.0-rc.1, In Development, giai đoạn F |
| ZIP nguồn | Tu-Tien-Phi-Thang-V0.3.0.zip · SHA-256 `933baa2e3ced19cafe6d8d92586279f64738492fa468879fd5090bea769831b9` |
| Mã nguồn | `13f85813af0c0611979b3a653a29144feb883fd2` trong comment ZIP gốc. Mốc sửa mã cục bộ `e6778e2`. |
| ZIP bàn giao | Tu-Tien-Phi-Thang_V0.3.0-rc.1_IN-DEVELOPMENT_20261208-0941.zip |
| Thay đổi | Khôi phục từ bản dự phòng khi bản chính là null trong JSON xuất, cho phép nhập bản chính hợp lệ khi bản dự phòng là null. Cache shell4. Hai ca hồi quy. |
| Tệp thay đổi | dist/game/storage.js, dist/sw.js, tests/dao-migration.test.js, CHANGELOG.md, DEVELOPMENT_STATUS.md, TASKS.md, README.md, HANDOVER.md, TRANSFER_HISTORY.md |
| Kiến trúc và dữ liệu | Cùng kiến trúc tĩnh, schema 3, IndexedDB và tên các kho. Giữ luật migration, cấp ID mới khi nhập. Không bổ sung thư viện. Chỉ có fixture QA trong gói. |
| Kiểm thử | ZIP nguồn qua kiểm tra toàn vẹn. Cài đặt theo lockfile thành công. Node 64/64 trước và 66/66 sau thay đổi. Cú pháp JS và phục vụ HTTP cục bộ đạt. |
| Điểm tiếp tục | C10 kiểm tra trên Chromium, C07 nghiệm thu Android/iOS vật lý. Bản này được bàn giao dưới dạng mã nguồn để kiểm tra tiếp. |
