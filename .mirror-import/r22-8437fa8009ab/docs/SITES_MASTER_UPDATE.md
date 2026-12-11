# Site V0.4.25 — Tu Tiên Phi Thăng

## Kết quả tích hợp

Bản này tiếp nối Site V0.4.24 (Site version 11), lấy mã thực tế tại commit `14efbcb43729a92c1d151b00b00d2ac096762906` làm nền. Các phần dùng được của Master `783f1c89a9573d199acda247ab352e025121b693` được chuyển vào từng module, cùng tài nguyên mới của Asset Studio. Đây là cập nhật Site; không triển khai, promote hoặc sửa nhánh Beta.

| Nhóm | Nội dung chạy thật trong bản này |
|---|---|
| Đan Các V3 | 30 ID × 6 phẩm chất; ba dòng tu vi tức thời, tốc độ và bạo kích; 30 recipe; kho phẩm chất, chế tạo, mua bán, dự trữ, AUTO và giao diện. |
| Chiến trận | Trận mới có thể mở quy mô đến 20 đối thủ; kiểm tra cảnh giới, chiến thắng quy mô trước và chương truyện. Đòn diện rộng chia ngân sách theo N^0.65; biên nhận chặn thanh toán lại. |
| Hành trình | 44 mốc thuộc 11 chương; tổng thưởng 2.450 linh thạch; mục tiêu gắn vùng và đối thủ có thật; nhận thưởng một lần. |
| Kinh mạch | 12 chính kinh mới và 8 kỳ kinh hiện có; giữ đúng 8 điều kiện Chu Thiên cũ. |
| Thuộc tính | 300 định nghĩa được đối chiếu; 15 chỉ số có consumer thực tế. Nguồn cộng thêm vĩnh viễn có kiểm tra cộng trùng và giới hạn dữ liệu. |
| Tài nguyên hình ảnh | 4 tranh gốc, 6 WebP runtime (379.382 byte), 19 SVG glyph mới và 10 mapping trạng thái chiến đấu. |
| Bản lưu | SaveVersion 8 và IndexedDB 3 giữ nguyên; policy 5 chặn client cũ ghi đè các namespace mới. Bản gốc OPT4 được giữ đúng nguyên envelope trước lần ghi nâng cấp. |

Ba lane đã chạy song song: chiến đấu/tiến trình; đan dược/kinh tế; tài nguyên hình ảnh. Lane tích hợp nối engine, lưu dữ liệu, UI, cache, kiểm thử và phát hành.

## Cách dùng trong game

- **Tu luyện → Đan Các**: chọn dòng, phẩm chất, xem nguồn hoặc mở công thức. AUTO mặc định tắt; quyền dùng Cực phẩm/Hoàn mỹ và số lượng giữ lại là thiết lập riêng.
- **Bản đồ / Đồ Giám & NV → Hành trình Phàm Giới**: bắt đầu ghi hành trình, hoàn thành mục tiêu rồi nhận thưởng. Render không tự phát thưởng.
- **Chiến đấu → Quy mô chiến trận**: xem điều kiện mốc tiếp theo và mở khi đã đạt đủ. Các quyền đã mở được giữ trong bản lưu.
- **Tu đạo → Kinh mạch**: hai nhóm chính kinh/kỳ kinh dùng dữ liệu tiến trình thật.
- **Linh Thú & Trận** và **Hắc Phong Lâm**: banner mới; portrait riêng cho Thanh Vân Linh Hồ (`bt_ex_0`) và Mộc Ngẫu Cơ Quan (`pp_01`).

## Tương thích và kiểm chứng

Luật tu luyện nền `beta-a69dd2d` được giữ. Đan dùng cùng hash giây của luật nền, không lấy thêm RNG chiến đấu. Thời gian hiệu lực chỉ giảm khi tu luyện thật, tạm dừng khi khai khoáng/sản xuất chủ động. Tính hữu tỉ với BigInt giữ phần lẻ khi chia tick, ngoại tuyến và tải lại. Trạng thái AUTO có cursor theo giây và receipt/revision.

Trận đang dở không có marker mới tiếp tục theo đường xử lý cũ. Các oracle Site 7 giữ nguyên expected SHA; fixture chỉ ngừng tự tạo 30 vật phẩm vừa bổ sung vào túi đồ lịch sử. Bản lưu có phiên bản tương lai bị từ chối trước khi xét bản sao dự phòng, tránh quay về dữ liệu cũ và mất phần đã quyết toán.

Kiểm thử và bằng chứng:

- `SITES_V0425_TESTS.log`: full suite Node; kết quả được ghi vào `dist/release.json` bởi script chuẩn bị phát hành.
- `SITES_V0425_BROWSER_QA.json`: 15 tình huống IndexedDB trên trình duyệt; kiểm tra UI Đan Các, truyện, cap và bốn banner trên nhân vật QA.
- `SITES_V0425_WORKER_QA.json`: byte/hash/MIME của từng file đã đóng gói, cache, routing, loại QA khỏi production và giữ rào nhận diện người dùng.
- `ASSET_STUDIO_MANIFEST.json`, `ASSET_STUDIO_AUDIT.json`: file ảnh, kích thước, hash, nguồn, mapping ID; audit 41 bảng/1.531 dòng, có thể trùng thực thể giữa các bảng.
- `SITES_CULTIVATION_PILLS.md`: hợp đồng đan và các bài kiểm thử cụ thể.

Nâng cấp policy là tiến tới phiên bản mới. Không hạ policy, đặt lại nhân vật hoặc đưa client cũ trở lại ghi bản lưu mới; nếu cần sửa sự cố, dùng bản sửa tương thích và bản gốc đã được giữ.

## Phạm vi còn thiếu trong đặc tả Master

Không đánh dấu toàn bộ 20 gói Master hoàn thành. Mã nguồn hiện có không chứa đủ bản ghi và consumer cho các mục tiêu số lượng lớn. Số liệu trực tiếp của bản này:

| Danh mục | Hiện có | Mục tiêu Master khi được nêu | Khoảng thiếu |
|---|---:|---:|---:|
| Khu vực | 11 | 55 | 44 |
| Đối thủ | 241 | 300 | 59 |
| Kỹ năng cơ bản + thần thông | 71 | 600 | 529 |
| Chỉ số có consumer | 15 | 300 | 285 |
| Mốc truyện mới | 44 | 220 chính tuyến | 176 |
| Nhiệm vụ phụ trong bộ truyện Master | 0 | 330 | 330 |
| NPC trong bộ truyện Master | 0 | 200 | 200 |

Đồ giám/nhiệm vụ/nghề và các catalog cũ vẫn tồn tại. Các số 0 ở hai dòng cuối chỉ nói về catalog truyện Master mới, không xóa hoặc phủ nhận hệ thống hiện hành. Modifier có thời hạn/combat scope chưa được chấp nhận trong namespace Master vì cần scheduler thống nhất. 300 ID Phàm Giới R3 là bảng truy vết của bản đã phát hành; không đồng nghĩa 300 tính năng độc lập mới hoặc 300 consumer thuộc tính.

Đồ họa lần này tạo thật bốn tranh và sáu file runtime. Phần chưa có ảnh riêng tiếp tục dùng glyph/chữ và được đánh dấu trong audit; chưa tuyên bố hoàn thành chỉ tiêu 3.200 tài nguyên. Không dùng dịch vụ ảnh bên thứ ba có phí hoặc cài plugin trả phí trong lần cập nhật này.

## Checkpoint phát hành

Commit runtime, version/deployment ID, hash gói, URL chính thức và trạng thái checkpoint Drive được ghi trong `SITES_CHECKPOINT.json`. Log, dữ liệu QA và provenance phải đi cùng bundle để phiên sau tiếp tục từ kết quả đã xác minh.
