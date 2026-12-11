# 30 nhiệm vụ phụ Huyền Băng Cốc — component R17, tích hợp dự kiến R18

Task: `SITE-R17-GLACIER-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Nội dung và phạm vi

Ba mươi ID `master.quest.05.side.01` đến `.30` đã có handler và thưởng, nhưng dùng tên mẫu chung, chưa có mô tả. Module `glacier-side-story-copy.js` bổ sung riêng `nameVi`/`desc`; một import và map trong `campaign-catalog.js` gắn nội dung vào runtime. Chỉ hai file runtime thay đổi. Tên file component giữ R17 theo lúc bắt đầu; root xếp lô này vào R18 sau ba vùng đã chốt của R17.

Tác giả đã đọc cả 30 mục tiêu, 18 NPC/hội thoại, 10 thử luyện, đối thủ liên quan và 20 nhiệm vụ chính của Huyền Băng Cốc. Năm chuỗi sáu bước kể những việc giữa dấu chân cổ thú dưới băng, đường hiện tại, vườn còn được chăm sóc và văn bia phản chiếu ở Kính Hồ. Mỗi mô tả dài 135–152 ký tự; tên dài tối đa 30 ký tự. Không thêm NPC, địa điểm, vật phẩm, hiệu ứng, cơ chế hoặc yêu cầu quay về ngoài mục tiêu có sẵn.

Năm đơn giao giữ **Quỷ Vụ Sa** (`mat11`) và lượng 1–5, không tự đổi thành nguyên liệu băng. Những mục hội thoại cuối chuỗi giữ `targetId` Hàn Văn/Hàn An/Hàn Tâm, không dùng `npcId` metadata làm người cần gặp. Lang Hàn Sương có hồi phục/băng pháp; Ưng Hàn Sương dùng chém/phá giáp; Thiết Giáp Trùng Hàn Sương hỗ trợ bằng hộ thể; Cự Mãng Hàn Sương dùng cả hỏa pháp và băng pháp; Sơn Viên Hàn Sương dùng độc/phá giáp. Các mô tả dựa vào role/skill thực.

Mục `.23` ghi **Bạch Tuyết Điêu là chồn tuyết**, theo mô tả `snowstoat`, tại Kính Hồ. Mục `.29` giữ Tuyết Thứu tại Cầu Tuyết Tức và hạn **75 giây**. Root review độc lập 6/30 mục `.04`, `.06`, `.15`, `.21`, `.23`, `.29`; hai câu `.04`/`.23` được sửa để bỏ lời kiểm chứng kỹ thuật khỏi truyện. Biên nhận cuối được sao chép nguyên byte, gắn module SHA `b72a5ec025d5ff206dc2f761dc847a96c577b9e34ad87a27d875c438b5b512cf`. Review này xác nhận mẫu lời văn/target, không thay bằng chứng gameplay hoặc browser.

## Bảo toàn toàn trạng thái

Hai baseline được chụp từ base116 trước khi gắn wrapper: toàn catalog và kết quả chạy objective/claim. Hợp đồng giữ nguyên **550 bộ trường gameplay**, **220 main đầy đủ**, **300 side ngoài phạm vi đầy đủ**, **200 NPC/hội thoại**, **110 thử luyện**, **55 khu vực**, **300 đối thủ**. Payload text có hash bất biến; projection từ chối văn bản, gameplay, main hoặc NPC chưa duyệt. Golden lịch sử không bị sửa.

Fixture tổng hợp cấp trước cảnh giới 40, 100 Quỷ Vụ Sa và 10.000 linh thạch. Objective của năm chương trước được provision để dựng quyền vào vùng; mọi claim và proof `main.20` vẫn qua owner canonical. Cả 30 objective side đi qua handler thật: 10 lần hội thoại, 5 lần thăm nơi, **20 trận diệt địch**, **9 trận thử luyện** theo thứ tự điều kiện. Ba mươi claim trả tổng cộng **675 linh thạch**; không nhận thưởng riêng của thử luyện trong fixture. Đây là kiểm tra hành vi, không phải chứng nhận tốc độ tiến trình tự nhiên.

So sánh mọi khóa của `{character, receipts, events}` trước chuẩn hóa cho đúng **30 delta**, tất cả tại `c.logs.N.text`: tên nhiệm vụ trong thông báo thưởng. Log cuối đạt cap 180 nhưng vẫn giữ đủ 30 claim của lô. Mỗi delta phải khớp ID, tên mới, tên cũ và số thưởng canonical trước khi phép chiếu được phép thay tiền tố. RNG, tiền, vật phẩm, HP/MP, tu vi, thời gian, receipt, tiến độ, kết quả trận và trường mở rộng chưa biết bằng baseline. Danh sách từng delta được lưu trong `CANONICAL_BEFORE_AFTER_DELTA.json`.

Nhận lại cả 30 nhiệm vụ giữ toàn state. Proof chương 0–4 còn nguyên; không sinh quyền kết chương 5. `readSave` được kiểm sau từng objective, trận và claim. Xem trước nhập raw/envelope không đổi dữ liệu; Save V8, DB3 và schema giữ nguyên.

Mỗi đơn giao kiểm thiếu vật tư, khóa, dấu `bagStars`, dự trữ Master và OPT trên save hợp lệ. Từ chối giữ toàn state/RNG; khi còn đúng dự trữ 5 thì trừ đúng số lượng, trả đúng thưởng một lần. Khóa `trades.favorite.mat11` không hợp lệ cho base good này chỉ xuất hiện trong kiểm thử reader từ chối, không dùng làm bằng chứng hành vi save hợp lệ.

## UI và kiểm thử

`campaignPanel` hiện hữu tự đọc mô tả từ catalog, không cần sửa UI runtime. Kiểm tra active/history hiển thị mỗi mô tả một lần, giữ HTML objective/nút/thưởng ngoài phần text, escape chuỗi có thẻ/dấu nháy và không thay save. Controller thật nhận cả 30 nhiệm vụ qua writer clone/validate, so toàn state với handler canonical trực tiếp. Đây là writer mô hình Node; chưa phải IndexedDB thật.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Baseline trước wrapper, bộ test cuối | 9 PASS / 4 FAIL | Bốn ca thiếu text runtime |
| Component cuối | 13/13 PASS | Catalog, prose, chain, claim, guard, UI |
| Liên quan cuối | 37/37 PASS | Component, campaign, receipt, endpoint |
| Bảy chương main lịch sử | 24 PASS / 2 FAIL | Golden full-record ngoài phạm vi cần adapter side mới |
| Lint | PASS | 363 module, 1.251 import tương đối |
| Browser / IndexedDB thật | PENDING | Chờ source tích hợp do root điều phối |

Bản prose đầu đã đạt 13/13 và 37/37. Sau sửa câu theo review, kiểm tra từ “chồn tuyết” phân biệt hoa/thường báo lỗi vì từ ấy chuyển lên đầu câu thành “Chồn tuyết”. Chỉ assertion nhận diện loài được chuyển sang so chữ thường; không sửa runtime để né. Logs của lần lỗi 12/13 và 36/37 được giữ riêng. Bộ test cuối được chạy cả trên catalog gốc trước wrapper và candidate; các kết quả trong bảng là lần cuối đó.

Hai failure lịch sử cùng do `all410 outside records retained` tại `seven-chapter-contract.js`: 30 side mới nằm trong hash full-record cũ. Ca âm thứ hai dừng ở cùng gate trước khi đến lỗi `projection requires` dự kiến. Không thay expected hash, fixture hoặc helper lịch sử. Root sở hữu adapter tích hợp có kiểm chứng.

## Tích hợp và giới hạn bàn giao

Root cần mở rộng phép chiếu text chung cho payload vùng này, giữ nguyên các golden cũ. Component được tạo từ base116 nên 300 side ngoài phạm vi còn nguyên trên base đó. Khi ghép với combat producer R16, cần chứng minh riêng delta optional journal của trận cuối trước khi chuẩn hóa đúng field đó; không bỏ unknown journal hoặc bất kỳ trường gameplay nào.

Helper riêng xuất cấu hình vùng/rows và hàm dựng, chuẩn bị objective, hoàn tất để harness tích hợp dùng có kiểm scope. Full suite, build/cache/manifest, browser và release chờ root trên nguồn đóng băng. Component không push hay cập nhật Site/main/Beta/STABLE. Chỉ 30 side Huyền Băng Cốc được biên tập ở đây; không chứng nhận toàn 330 side, các vùng khác hoặc cân bằng dài hạn. Báo cáo có cấu trúc chứa nguồn/hash/kết quả; raw log giữ riêng ngoài Git.
