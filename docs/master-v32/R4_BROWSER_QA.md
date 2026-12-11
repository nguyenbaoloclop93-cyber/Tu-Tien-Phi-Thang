# R4 — kiểm thử bằng trình duyệt thật

Runner: `qa/r4-browser.mjs`.

Runner này phục vụ nguyên byte các file runtime trong `dist/` dưới một tiền tố URL riêng cho mỗi lần chạy. Nó tạo scope tài khoản tổng hợp mới với `legacy: false`, vì vậy không mở, xóa hoặc reset kho `tu-tien-phi-thang` có thể đã tồn tại trong trình duyệt. Nhân vật và các bản lưu được tạo trong quá trình kiểm thử là fixture tổng hợp.

## Cách chạy

Trong môi trường có trình duyệt cục bộ có thể dùng server QA này với công cụ browser hiện có. Trong môi trường Sites managed Linux, dùng `sites-preview` và CUA cloud browser theo workflow được hỗ trợ. Môi trường của đợt này có Playwright nhưng không có Chromium executable sử dụng được; wrapper `/usr/bin/chromium` trỏ đến file không tồn tại. Không tải lại browser từ CDN.

1. Khởi động server bằng `node qa/r4-browser.mjs --port <port>`, hoặc để preview daemon chạy lệnh này qua `scripts.dev` của một thư mục host QA tạm.
2. Mở URL do preview daemon trả về. Dashboard cung cấp một link **Open separate writer peer tab**. Mở link này ở một tab riêng, giữ cả hai tab.
3. Bấm **Run isolated browser QA**. Dashboard thực thi code kiểm thử trong Chromium thật và cập nhật từng kết quả trên trang.
4. Runner lưu kết quả vào `docs/master-v32/R4_BROWSER_QA.json`. Chỉ sử dụng bằng chứng nếu `status` đạt, `sourceStart.source.sha256` trùng `sourceEnd.source.sha256`, và SHA/source hash khớp ứng viên cần đánh giá.
5. Nếu runtime thay đổi trong quá trình chạy, runner ghi `STALE_SOURCE_RETRY_REQUIRED`; kết quả không được gán cho một release mới.

Không đưa QA host hoặc các route `/_qa/` lên production. Runner, dashboard và peer nằm trong `qa/`; build game không phục vụ chúng. Các thay đổi runtime phải do owner của lane tương ứng thực hiện; runner không sửa gameplay, schema hoặc SW.

## Phạm vi bằng chứng

- Save V8 và IndexedDB schema DB3 thực; 20 giao dịch đồng thời; current/backup/revision.
- Transaction receipt chống nhận lặp, revision lỗi thời, lỗi quota được tiêm có kiểm soát và rollback giao dịch IndexedDB thực.
- JSON export/import qua API thật, UI import preview, tạo slot mới và bảo toàn slot/input gốc; trường extension chưa biết.
- Migration legacy được hỗ trợ; bản current hỏng và backup hợp lệ; current thuộc save tương lai bị từ chối ghi.
- Writer đang hoạt động, takeover qua **hai tab top-level thật**, tăng epoch và chặn writer cũ.
- Offline settlement qua storage thật, tính bất biến khi quyết toán lại cùng mốc thời gian và số thông báo tổng hợp.
- R17 `.20` cho kết chương mới, quyền `.04` của bản lưu lịch sử và bản ghi runtime 220/330/200.
- Trận có 20 đối thủ, instance riêng, victory, Save V8 round-trip và chống lặp thưởng.
- Khởi động, tạo nhân vật, nhận nhiệm vụ đầu, import và reload qua DOM ứng dụng thật.
- 12 màn hình tại CSS viewport 320/390/768/1366; viewport của iframe dùng `innerWidth`, đồng thời ghi riêng `clientWidth` để phân biệt gutter thanh cuộn desktop.
- SW thực, cache chứa file đã kê khai, không cache access-check; mô phỏng origin ngắt kết nối, tài nguyên được đọc từ cache, navigation mới bị khóa và bản lưu còn nguyên.
- Decode 377 SVG trên DOM thật và fallback khi một request ảnh bị làm lỗi có chủ đích; kiểm HTTP của toàn bộ asset manifest.

## Giới hạn

Đây là Chromium cloud browser và iframe có kích thước CSS được kiểm soát. Không phải Android/iOS thật, Safari hoặc Firefox. Outage được mô phỏng bằng cách server ngắt kết nối tại tiền tố QA; không phải chế độ máy bay của thiết bị. Kiểm quota tiêm lỗi rồi xác nhận rollback của IndexedDB; không phải đo quota đầy trên thiết bị thật hoặc cố ý kill browser giữa commit. Upgrade service worker giữa hai release và cửa sổ vận hành dài hạn phải có bằng chứng riêng. Fixture cấp sẵn để kiểm combat/catalog không chứng minh cân bằng tiến trình tự nhiên.

## Các lần chạy trước khi freeze

- `R4_BROWSER_QA_BASELINE_01.json`: chạy browser thật, xác nhận các hợp đồng storage/boot/combat/PWA; đồng thời phát hiện runner đo `clientWidth` thay `innerWidth` và nhiều log của các lát offline. Không phải release PASS.
- `R4_BROWSER_QA_BASELINE_02.json`: ghi `STALE_SOURCE_RETRY_REQUIRED` khi các lane khác đang đổi runtime. Nó xác nhận việc quyết toán lại không đổi bất kỳ trường current nào; lỗi offline còn lại là số log tổng hợp. Race khởi tạo modal trong runner được sửa bằng cách chờ slot dialog hoàn tất trước tạo nhân vật.

Kết quả cuối cùng và nhận diện nguồn được giữ trong `R4_BROWSER_QA.json`; không suy PASS từ tài liệu phương pháp này.

## Kết quả đã xác minh ngày 11/12/2026

**70 PASS / 0 FAIL**, trên Chromium cloud thật, từ `2026-12-11T01:30:21.940Z` đến `2026-12-11T01:30:41.040Z`. Đây là 08:30:21–08:30:41 giờ Việt Nam.

Runtime gồm **485 file**, digest đầu/cuối giống nhau: `646ea69bdd31e30fb54fbf37f66cece4d3b2557e57aed634609337f96d9487ae`. Cách tính: sort đường dẫn tương đối của mọi file trong `dist/`; bỏ các thư mục `server/`, `.openai/` và tên bắt đầu `qa-`; nối từng `path + NUL + bytes + NUL`, sau đó SHA-256.

HEAD Git quan sát khi chạy là `693331cf7b78aaaf4db019cc38bd7ada1a55f5cb`; runtime đang có các thay đổi tích hợp chưa commit. Không gán lượt chạy này cho commit HEAD ấy. Release owner phải ánh xạ digest nguyên byte sang candidate commit sau khi push. Hash runner đã chạy: `e0dbf7791897cfcf9c122ef94e69d74e61a2e0258297468d2cd455f63360687a`.

Các kết quả bổ sung: portrait Hứa An Nhiên decode đúng 192×192 và card 64 px; 377/377 SVG decode trong DOM thật; fallback item/NPC sau request lỗi có chủ đích; toàn bộ file trong asset manifest trả HTTP thành công và khớp SHA-256. Offline settlement chỉ ghi một thông báo tổng hợp, quyết toán lại không đổi current. Hai tab top-level thật xác nhận takeover tăng epoch và writer cũ không thể ghi.

CUA console capture trong cửa sổ chạy không có error có URL thuộc origin ứng dụng. Lỗi browser extension lịch sử không tính là lỗi game. Bằng chứng này không khẳng định mọi client hoặc thiết bị không có lỗi.

Kết quả này là QA của source R4 đã đóng băng, không phải bằng chứng tương thích bản lưu khác nhánh đang chạy trên Site chính thức hoặc chứng nhận Site đã được phát hành.
