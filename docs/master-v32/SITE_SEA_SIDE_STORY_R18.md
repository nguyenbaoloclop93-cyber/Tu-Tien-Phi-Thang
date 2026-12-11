# R18 — 30 nhiệm vụ phụ Vô Tận Hải

Task: `SITE-R18-SEA-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Nội dung và ranh giới

Ba mươi ID `master.quest.07.side.01` đến `.30` giữ gameplay hiện hữu, thay tên mẫu và bổ sung mô tả riêng. `sea-side-story-copy.js` chỉ chứa `nameVi`/`desc`; import và map trong `campaign-catalog.js` gắn text vào runtime. Chỉ hai file runtime thay đổi. Không tạo quest, NPC, item, địa điểm, hiệu ứng, điều kiện hoặc phần thưởng mới.

Đã đọc đầy đủ 30 mục tiêu, 18 NPC/hội thoại, 10 thử luyện, đối thủ liên quan và 20 main của Vô Tận Hải. Lời văn đi theo những chặng quần đảo mà sóng không giữ dấu chân: Bến Triều Âm, Vườn Hải Chi, Rạn Ngọc San và Điện Thủy Ấn. Tiếng ngân của tinh thiết, tiếng nước và lời kể của người đi biển nối các công việc riêng. Mỗi mô tả dài 134–155 ký tự; tên tối đa 30 ký tự.

Năm đơn giao giữ **Tinh Thiết Chiến Hồn** (`mat15`), 1–5 khối. Tiếng ngân khi chạm nhẹ lấy từ mô tả good, không thêm buff hoặc tác dụng lên thủy triều. Những lần nói chuyện cuối chuỗi theo đúng `targetId` Hải Văn/Hải An/Hải Tâm, không biến `npcId` metadata thành nhiệm vụ quay về thêm.

Sơn Viên Triều Âm dùng hỏa pháp/độc; Yêu Thiềm dùng độc/cố thủ; Thạch Khôi có hồi phục/đòn chém; Linh Lộc có chém/độc. Mục `.27` giữ đúng **sáu Tinh Anh Thiết Giáp Trùng Triều Âm** (`sea_elite_1`, rank elite), không đổi thành quái thường; lời văn nhắc hỏa pháp và phá giáp đúng skill. `.23` thắng Sa Ngư San Hô tại Điện Thủy Ấn; `.29` thắng Thủy Mẫu Độc Lam tại Bến Triều Âm trong **75 giây**. Hình ảnh vây rạch nước, rạn sắc và tua lam bám bong bóng khí đều lấy từ catalog.

Root đã review độc lập sáu mục `.04`, `.06`, `.09`, `.15`, `.27`, `.29`, không có blocker trong mẫu. Biên nhận nguyên byte tại `evidence/sea-side-r18/ROOT_EDITORIAL_REVIEW.json` gắn module SHA `a9389c75ec4a0ab5b0f03685356b6b3f209c4066e4500bc749e99fa86a7c43aa`. Review này đối chiếu lời văn và target; bằng chứng gameplay, browser và phát hành được theo dõi riêng.

## Bảo toàn catalog, bản lưu và thưởng

Hai baseline được ghi từ base116 trước wrapper: catalog và canonical full-state. Hợp đồng giữ **550 bộ trường gameplay**, **220 main đầy đủ**, **300 side ngoài vùng đầy đủ**, **200 NPC/hội thoại**, **110 thử luyện**, **55 khu vực**, **300 đối thủ**. Hash payload text cố định; phép chiếu từ chối thay đổi chưa duyệt ở lời văn, gameplay, main hoặc NPC. Golden lịch sử giữ nguyên.

Fixture cấp trước cảnh giới 40, 100 Tinh Thiết Chiến Hồn, 10.000 linh thạch. Objective bảy chương trước được provision để dựng quyền vào vùng, sau đó claim/proof `main.20` đi qua owner canonical. Ba mươi side dùng handler thật: 10 hội thoại, 5 thăm nơi, **20 trận diệt địch** (gồm đúng sáu `sea_elite_1`) và **9 trận thử luyện** theo thứ tự. Tổng thưởng 30 claim là **835 linh thạch**, không claim thưởng trial riêng. Đây là kiểm hành vi trên fixture tổng hợp, không chứng nhận tiến trình tự nhiên.

So sánh toàn bộ `{character, receipts, events}` trước chuẩn hóa chỉ có **30 delta `c.logs.N.text`**, là tên nhiệm vụ trong thông báo thưởng. Cap log 180 vẫn giữ đủ 30 claim. Từng delta phải khớp ID, tên cũ/mới và số thưởng canonical trước khi phép chiếu đổi tiền tố. Tiền, vật phẩm, RNG, HP/MP, tu vi, thời gian, receipt, kết quả trận, tiến độ và trường mở rộng chưa biết đều giữ nguyên. Từng đường dẫn trước/sau nằm trong `CANONICAL_BEFORE_AFTER_DELTA.json`.

Nhận lại 30 claim giữ nguyên toàn state; proof chương 0–6 còn nguyên và không sinh kết chương 7. Reader được kiểm sau từng objective, trận và claim; preview nhập raw/envelope giữ dữ liệu. Save V8, DB3 và schema không đổi.

Năm đơn giao kiểm thiếu vật tư, khóa, dấu `bagStars`, dự trữ Master và OPT với save hợp lệ. Từ chối không đổi state/RNG; còn đúng dự trữ 5 thì trừ đúng lượng, nhận đúng thưởng một lần. `trades.favorite.mat15` không hợp lệ với good này chỉ được dùng cho ca reader từ chối, không giả làm hành vi trên save hợp lệ.

## UI và kiểm thử

`campaignPanel` hiện có đọc mô tả từ catalog; không sửa UI runtime. Active/history hiển thị text đúng một lần, view không đổi save, HTML objective/nút/thưởng giữ nguyên ngoài lời văn. Renderer thật escape dữ liệu chứa thẻ và dấu nháy. Controller thật nhận 30 claim qua writer clone/validate; toàn state bằng gọi handler trực tiếp. Đây là mô hình writer Node, không phải IndexedDB thật.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Trước wrapper | 9 PASS / 4 FAIL | Cùng bộ test, thiếu text runtime |
| Component | 13/13 PASS | Catalog, prose/target, chain, state, guard, UI |
| Liên quan | 37/37 PASS | Component, campaign, receipt, endpoint |
| Bảy main chapter lịch sử | 24 PASS / 2 FAIL | Golden full-record ngoài phạm vi cần adapter side |
| Lint | PASS | 363 module, 1.251 import tương đối |
| Review 6/30 độc lập | PASS | Root đối chiếu target và module hash cố định |
| Browser / IndexedDB thật | PENDING | Root điều phối trên nguồn tích hợp |

Hai failure lịch sử đều gặp `all410 outside records retained` trong `seven-chapter-contract.js`: 30 side mới nằm trong hash full-record ngoài phạm vi của baseline main cũ. Ca âm thứ hai dừng tại gate này trước thông báo `projection requires` dự kiến. Không sửa expected hash, helper hoặc fixture lịch sử; root sở hữu adapter text tích hợp.

## Tích hợp tiếp

Root ghép phép chiếu payload đã xác minh cho từng vùng, giữ golden cũ. Component từ base116 giữ nguyên 300 side ngoài vùng theo nguồn đó. Khi tích hợp với combat producer R16, cần chứng minh exact optional journal của trận cuối trước khi chuẩn hóa đúng field đó; không xóa unknown journal hoặc dữ liệu gameplay.

Helper xuất cấu hình/rows và các hàm dựng, chuẩn bị objective, hoàn tất để harness dùng với kiểm phạm vi. Full suite/build/cache/manifest/browser chờ nguồn tích hợp đóng băng. Component không push hay cập nhật Site/main/Beta/STABLE. Chỉ 30 side Vô Tận Hải được biên tập ở đây; không chứng nhận toàn 330 side, các vùng khác hoặc cân bằng dài hạn. Raw log ở ngoài Git; báo cáo có cấu trúc lưu nguồn, hash và kết quả.
