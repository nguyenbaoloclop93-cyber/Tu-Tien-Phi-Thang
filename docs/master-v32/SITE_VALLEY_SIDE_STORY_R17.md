# R17 — 30 nhiệm vụ phụ Vạn Thú Cốc

Task: `SITE-R17-VALLEY-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Phần nội dung được thực hiện

Ba mươi ID `master.quest.03.side.01` đến `.30` đã có chuỗi mục tiêu và thưởng thật. Trước lô này, chúng cùng dùng bộ tên mẫu `sideNames` và không có mô tả. Module `valley-side-story-copy.js` bổ sung `nameVi`/`desc` cho đúng 30 ID; một wrapper trong `campaign-catalog.js` đưa văn bản ấy vào runtime. Đây là hai file runtime duy nhất thay đổi.

Đã đọc toàn bộ mục tiêu của 30 nhiệm vụ, 18 NPC cùng lời thoại, 10 khảo nghiệm, các đối thủ liên quan và 20 nhiệm vụ chính hiện hành. Văn bản riêng của Vạn Thú Cốc theo hơi độc, đường qua đầm, mùa thay vảy và dấu cổ trong đá. Các chuỗi giữ đúng Bờ Trạch Lộ, Đầm Huyết Liên, Hang Hổ Phách, Trụ Tam Xà cùng những người đang ở đó. Mô tả dài 130–161 ký tự, tên dài tối đa 31 ký tự.

Năm lần giao hàng dùng **Vảy Hỏa Tích** (`mat07`), số lượng 1–5. Mục `.09` nói đúng Thạch Khôi Vạn Thú dùng pháp công; `.15` ghi Linh Lộc Vạn Thú dùng độc; `.21` ghi Lôi Điểu Vạn Thú hồi phục theo role `healer` và skill `mend`, không suy ra lôi pháp từ tên. Mục `.23` đánh Xà Rêu Lục tại Trụ Tam Xà, `.29` đánh Thiềm Thạch Thanh tại Bờ Trạch Lộ trong **75 giây**. Hội thoại `.06`, `.12`, `.18`, `.24`, `.30` theo `targetId` thật, không đặt thêm yêu cầu gặp `npcId` metadata.

Root đã review độc lập đúng sáu mục `.04`, `.06`, `.09`, `.15`, `.21`, `.29`; không có blocker trong mẫu. Biên nhận nguyên byte nằm tại `evidence/valley-side-r17/ROOT_EDITORIAL_REVIEW.json`, gắn module SHA `fc05e9c8fe6df2f4bfc63d767d1fa3e1104d5798a108c04e299833f12ba3c741`. Review này kiểm văn bản và mục tiêu, không thay kết quả gameplay hay browser.

Không thêm NPC, vùng, vật phẩm, cơ chế, điều kiện giao hàng, thưởng hoặc quyền kết chương. Hai mươi nhiệm vụ chính đã viết trước đây được giữ nguyên. Lô này chỉ xét 30 side của Vạn Thú Cốc; không chứng nhận chất lượng biên tập cho 300 side ngoài phạm vi.

## Bằng chứng gameplay và dữ liệu

Baseline được lấy từ base116 trước khi nối wrapper. Hợp đồng đối chiếu giữ nguyên **550 bộ trường gameplay**, **220 main đầy đủ**, **300 side ngoài phạm vi đầy đủ**, **200 NPC/hội thoại**, **110 khảo nghiệm**, **55 vùng** và **300 đối thủ**. Hash văn bản mới cố định phần được duyệt; phép chiếu từ chối bất kỳ thay đổi text, gameplay hoặc NPC chưa được xác minh.

Nhân vật QA tổng hợp được cấp cảnh giới 40, 100 Vảy Hỏa Tích và 10.000 linh thạch. Tiến độ mục tiêu của ba chương trước là phần dựng dữ liệu; các claim cùng chứng nhận `main.20` vẫn do owner canonical tạo. Sau khi vào cốc, 30 mục tiêu side được thực hiện bằng `visit`, `talkToNpc`, `startBattle`/`advance`, `startWorldTrial` và `claimCampaignQuest`. Đã chạy **20 trận diệt địch** và **9 trận khảo nghiệm** để mở đủ chuỗi; cả 30 claim nhận tổng cộng **515 linh thạch**. Không nhận thưởng riêng của khảo nghiệm trong fixture này.

Trước mọi phép chiếu, so sánh đệ quy toàn bộ `{character, receipts, events}` cho đúng **30 delta**, tất cả ở `c.logs.N.text`. Chỉ tên nhiệm vụ trong thông báo nhận thưởng khác. Sau khi xác minh đúng tên, ID, số thưởng và đúng 30 lần, phép chiếu khôi phục riêng tiền tố cũ. Toàn bộ RNG, vật phẩm, HP/MP, tu vi, linh thạch, thời gian, battle receipts, tiến độ và trường mở rộng còn lại bằng baseline. Artifact ghi từng đường dẫn cùng giá trị trước/sau tại `CANONICAL_BEFORE_AFTER_DELTA.json`.

Cả 30 claim lặp lại giữ nguyên state. Chứng nhận chương 0/1/2 còn nguyên; không tạo quyền kết chương 3. Reader kiểm sau từng mục tiêu, trận và claim. Raw/envelope import preview giữ nguyên dữ liệu; Save V8, DB3 và schema không thay đổi.

Năm lần giao vật tư đều kiểm input hợp lệ cho thiếu số lượng, khóa, dấu yêu thích `bagStars`, dự trữ Master và dự trữ OPT. Từ chối không đổi bất kỳ field nào; mức biên còn đúng dự trữ 5 được phép trừ đúng số lượng, thưởng một lần và giữ RNG. `trades.favorite.mat07` là cấu trúc không hợp lệ của trade catalog, được giữ làm ca reader từ chối riêng; không dùng nó làm dữ liệu gameplay hợp lệ.

## UI và kiểm thử

Không cần sửa UI: `campaignPanel` hiện hữu hiển thị tên/mô tả từ cùng catalog ở mục đang mở và lịch sử. Bộ thử xác nhận mỗi mô tả xuất hiện một lần, renderer không đổi save, HTML của mục tiêu/nút/thưởng giữ nguyên sau khi chiếu phần văn bản. Chính thân renderer xử lý chuỗi chứa thẻ và dấu nháy để xác minh escape. Controller thật nhận cả 30 nhiệm vụ qua writer mô phỏng clone/validate; kết quả nguyên state bằng gọi canonical trực tiếp. Đây chưa phải IndexedDB thật.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Baseline trước wrapper | 9 PASS / 4 FAIL | Cùng bộ 13 test; bốn ca thiếu phần văn bản mới |
| Component | 13/13 PASS | Catalog, mục tiêu/copy, chain, canonical state, guard, UI |
| Liên quan | 37/37 PASS | Campaign, receipt, endpoint và component |
| Hợp đồng main valley cũ | 5 PASS / 1 FAIL | Snapshot cũ chứa 30 side mới; cần adapter tích hợp |
| Lint | PASS | 363 module JavaScript, 1.251 import tương đối |
| Browser / IndexedDB thật | PENDING | Root điều phối trên source tích hợp |

## Việc cần giữ khi ghép

Failure lịch sử đi qua `seven-chapter-contract.js` ở hash 410 bản ghi ngoài bảy chương chính. Không đổi fixture lịch sử, expected hash hoặc helper chung trong component. Root mở rộng phép chiếu side chung sau khi chứng minh từng vùng; lô này giữ các side vùng khác nguyên trạng so với base116. Không được dùng số lượng hoặc tên test để thay bằng chứng đó.

Source116 cố ý chưa có combat producer R16. Khi ghép vào nhánh có journal mới, cần chứng minh chính xác optional `combatEvents` của trận cuối trước khi chiếu cho baseline toàn state. Không xóa/chuẩn hóa RNG, tài nguyên, receipt hoặc tiến độ để làm test đạt. Helper vùng xuất cấu hình, rows và ba hàm dựng/chuẩn bị/hoàn thành để harness chung tái sử dụng; dữ liệu QA không thuộc gói runtime.

Full suite, build, cache, manifest, browser và phát hành do root thực hiện trên source đóng băng. Chưa cập nhật Site, main, Beta hoặc STABLE. Fixture được cấp trước tài nguyên và tiến độ không chứng minh tốc độ chơi tự nhiên. Các raw log chỉ lưu riêng; component chứa báo cáo có cấu trúc cùng hash và nguồn đối chiếu.
