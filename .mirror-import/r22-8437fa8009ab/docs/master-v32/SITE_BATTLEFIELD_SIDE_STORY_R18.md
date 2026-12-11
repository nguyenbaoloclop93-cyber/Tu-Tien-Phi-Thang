# R18 — 30 nhiệm vụ phụ Thượng Cổ Chiến Trường

Task: `SITE-R18-BATTLEFIELD-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Nội dung và phạm vi

Module `battlefield-side-story-copy.js` viết riêng `nameVi`/`desc` cho 30 ID hiện hữu `master.quest.08.side.01` đến `.30`. Catalog chỉ thêm import/map để dùng text. Hai file runtime thay đổi; toàn bộ objective, target, số lượng, chi phí, thưởng, điều kiện, chapter-end, ID và dữ liệu bản lưu giữ nguyên. Không thêm quest, NPC, vật phẩm, vùng hoặc cơ chế.

Nguồn được đọc gồm cả 30 mục tiêu, 18 NPC/hội thoại, 10 thử luyện, đối thủ liên quan và 20 main của Thượng Cổ Chiến Trường. Năm chuỗi kể công việc trên tuyến tiếp tế qua cờ mục, luống thuốc trên cát đỏ, hầm binh thiết và văn bia cạnh trống cổ. Lời văn đặt bước đi của người đang sống bên quân lệnh còn vọng từ tàn niệm; không tuyên bố đã đánh boss hoặc kết chương trước điều kiện thật. Mô tả dài 137–155 ký tự; tên tối đa 32 ký tự.

Năm đơn giao giữ **Ma Văn Cốt** (`mat17`), lượng 1–5 mảnh. Hình ảnh đường ma văn còn nguyên trên xương lấy từ mô tả vật phẩm; không thêm công dụng hồi phục, nghi lễ hoặc sức mạnh. Những lần nói chuyện cuối chuỗi vẫn tìm Lục Văn/Lục An/Lục Tâm theo `targetId`, không sinh thêm người cần gặp từ metadata NPC.

Thạch Khôi Chiến Hồn dùng hộ thể/phá giáp; Linh Lộc dùng hỏa pháp/chém; **Lôi Điểu dùng độc/làm choáng**, không tự gán sét từ tên. Lang Chiến Hồn có hồi phục/phá giáp. Mục `.27` giữ **sáu Tinh Anh Sơn Viên Chiến Hồn** (`battlefield_elite_2`, rank elite), có hộ thể và gây suy yếu theo skill; không thay bằng quái thường. `.23` thắng Mâu Binh Gỉ Đỏ tại Trống Chiến Cổ; `.29` thắng Đao Dực Trùng tại Lối Cờ Gãy trong **75 giây**. Ngọn mâu tìm khe giáp và cánh mài qua binh khí là hình ảnh từ catalog.

Root đã review độc lập sáu mục `.04`, `.06`, `.15`, `.21`, `.27`, `.29`, không có blocker trong mẫu. Biên nhận nguyên byte tại `evidence/battlefield-side-r18/ROOT_EDITORIAL_REVIEW.json` gắn module SHA `692bb929d5e5da8e71fd824084bc6081067a9e0317d2824e01e977070fc25f5b`. Review này đối chiếu lời văn và target; bằng chứng gameplay, browser và phát hành được theo dõi riêng.

## Bảo toàn gameplay, RNG và bản lưu

Baseline catalog và full-state được ghi từ base116 trước wrapper. Hợp đồng so **550 bộ trường gameplay**, **220 main đầy đủ**, **300 side ngoài phạm vi đầy đủ**, **200 NPC/hội thoại**, **110 thử luyện**, **55 khu vực**, **300 đối thủ**. Payload text có hash cố định; mọi thay đổi chưa duyệt trong text, gameplay, main hoặc NPC làm phép chiếu từ chối. Golden lịch sử không sửa.

Fixture cấp trước cảnh giới 40, 100 Ma Văn Cốt và 10.000 linh thạch. Objective tám chương trước được provision để dựng quyền vào vùng; claim/proof `main.20` vẫn qua owner canonical. Ba mươi side dùng handler thật: 10 lần hội thoại, 5 thăm nơi, **20 trận diệt địch** gồm đúng sáu `battlefield_elite_2`, và **9 trận thử luyện** theo thứ tự. Ba mươi claim trả đúng **915 linh thạch**. Không claim thưởng trial riêng; đây không phải chứng nhận nhịp chơi tự nhiên hoặc cân bằng.

So sánh mọi khóa `{character, receipts, events}` trước chuẩn hóa chỉ có **30 delta `c.logs.N.text`**: tên quest trong thông báo thưởng. Cap 180 log vẫn giữ đủ 30 claim của lô. Mỗi delta phải khớp ID, tên cũ/mới và số thưởng canonical trước khi phép chiếu thay tiền tố. RNG, vật phẩm, tiền, HP/MP, tu vi, thời gian, receipt, tiến độ, kết quả trận và trường mở rộng chưa biết đều bằng baseline. Từng đường dẫn được lưu trong `CANONICAL_BEFORE_AFTER_DELTA.json`.

Nhận lại 30 claim giữ nguyên state; proof chương 0–7 được giữ và không sinh kết chương 8. Reader được kiểm sau mỗi objective/trận/claim; preview nhập raw/envelope không sửa dữ liệu. Save V8, DB3 và schema không đổi.

Năm đơn giao kiểm thiếu vật tư, khóa, dấu `bagStars`, dự trữ Master và OPT trên save hợp lệ. Từ chối không đổi state/RNG; đúng biên dự trữ 5 thì trừ đúng số và trả thưởng một lần. `trades.favorite.mat17` không hợp lệ với good này chỉ là ca reader từ chối, không được trình bày như thao tác gameplay hợp lệ.

## UI và kiểm thử

UI runtime giữ nguyên. `campaignPanel` đọc mô tả catalog, hiện active/history mỗi text một lần, không đổi save; HTML objective/nút/thưởng giữ nguyên ngoài phần lời văn. Renderer thật escape dữ liệu có thẻ và dấu nháy. Controller nhận đủ 30 claim qua writer clone/validate, toàn state bằng gọi handler canonical trực tiếp. Writer Node này chưa phải IndexedDB thật.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Baseline trước wrapper | 9 PASS / 4 FAIL | Cùng 13 test, thiếu text runtime |
| Component | 13/13 PASS | Catalog, prose/target, chain, state, guard, UI |
| Liên quan | 37/37 PASS | Component, campaign, receipt, endpoint |
| Bảy main chapter lịch sử | 24 PASS / 2 FAIL | Golden full-record ngoài phạm vi cần adapter side |
| Lint | PASS | 363 module, 1.251 import tương đối |
| Review 6/30 độc lập | PASS | Root đối chiếu target và module hash cố định |
| Browser / IndexedDB thật | PENDING | Root điều phối trên source tích hợp |

Hai failure lịch sử đều chặn ở `all410 outside records retained` trong `seven-chapter-contract.js`, do 30 side biên tập mới nằm trong hash full-record ngoài phạm vi của baseline main cũ. Ca âm thứ hai bị cùng gate chặn trước lỗi `projection requires` dự kiến. Không sửa expected hash, helper hoặc fixture lịch sử; root sở hữu adapter text khi tích hợp.

## Bàn giao tích hợp

Root cần ghép phép chiếu đã xác minh cho từng payload, giữ golden cũ. Component từ base116 giữ 300 side khác nguyên trạng trên nguồn đó. Khi ghép combat producer R16, cần chứng minh delta optional journal của trận cuối trước khi chuẩn hóa đúng field mới; không loại bỏ unknown journal hoặc trường gameplay.

Helper xuất cấu hình vùng, rows, hàm dựng/chuẩn bị/hoàn tất để harness tái dùng có kiểm scope. Full suite/build/cache/manifest/browser chờ source tích hợp đóng băng. Component không push hay cập nhật Site/main/Beta/STABLE. Chỉ 30 side Thượng Cổ Chiến Trường được biên tập tại đây, không chứng nhận toàn 330 side hoặc các vùng khác. Raw logs giữ ngoài Git; báo cáo có cấu trúc chứa nguồn, hash và kết quả.
