# R17 — 30 nhiệm vụ phụ Thanh Vân Sơn

Task: `SITE-R17-MOUNTAIN-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Phạm vi và nội dung

Ba mươi ID `master.quest.02.side.01` đến `.30` đã có mục tiêu, chuỗi điều kiện và thưởng thật. Trước lô này, cả 30 cùng dùng bộ tên mẫu của catalog và không có mô tả. Module `mountain-side-story-copy.js` thêm tên cùng mô tả cho đúng các ID đó; `campaign-catalog.js` áp dụng phần văn bản khi tạo catalog. Đây là hai file runtime duy nhất thay đổi.

Tên vùng hiện hành là **Thanh Vân Sơn**, `areaId=mountain`, `realm=2`. Tên Cổ Kiếm Sơn trong lời giao việc đã được root xác nhận là nhầm tên, không phải chỉ thị đổi lore. Địa danh Bậc Vân Kiều, Vườn Tùng Lộ, Động Đồng Vân và Kiếm Bia được giữ đúng nguồn. Nội dung đã đối chiếu toàn bộ 30 mục tiêu, 18 NPC cùng lời thoại, 10 khảo nghiệm của vùng, các đối thủ và 20 nhiệm vụ chính hiện hữu.

Năm chuỗi sáu bước có lời văn riêng, nối đường mây, dược điền, cửa động và văn bia với từng hành động thật. Mỗi mô tả dài 136–165 ký tự, tên dài tối đa 28 ký tự. Năm nhiệm vụ giao vật tư đều dùng **Răng Nanh Thú** (`mat05`), số lượng lần lượt 1–5; không đổi vật liệu theo tên nhiệm vụ cũ hoặc suy ra từ chiến lợi phẩm. Mục `.06`, `.12`, `.18`, `.24`, `.30` viết theo `targetId` hội thoại, không dùng `npcId` metadata làm người phải gặp. Mục `.23` nói rõ **linh thú Vân Hạc**, phân biệt với trưởng lão cùng tên. Mục `.29` giữ đúng Giác Dương Vân Lĩnh và giới hạn **75 giây**.

Không thêm điều kiện quay về NPC, vật phẩm, phần thưởng, kỹ năng, khu vực hay quyền kết chương. Không sửa 20 nhiệm vụ chính đã biên tập. Chỉ 30 nhiệm vụ phụ trong lô này được xét chất lượng nội dung; 300 nhiệm vụ phụ khác được bảo toàn, chưa được chứng nhận nội dung bởi lô này.

Root đã review độc lập đúng 6/30 mục `.04`, `.06`, `.15`, `.17`, `.23`, `.29` theo target nguồn và không thấy blocker. Biên nhận được chép nguyên byte vào `evidence/mountain-side-r17/ROOT_EDITORIAL_REVIEW.json`, gắn hash module `3a769b1764b84668830e66c6c8a2affac24a608d2e8f6412b7552c40288d7126`. Đây là review biên tập và đối chiếu mục tiêu, không thay bằng chứng gameplay hay browser.

## Bảo toàn catalog và gameplay

Hai baseline được chụp từ base thật **trước khi gắn wrapper**. Hợp đồng mới đối chiếu nguyên 550 bộ trường gameplay, 220 nhiệm vụ chính, 300 nhiệm vụ phụ ngoài phạm vi, 200 NPC cùng hội thoại, 110 khảo nghiệm, 55 khu vực và 300 đối thủ. Chỉ `nameVi` và `desc` của đúng 30 ID được phép khác. Payload văn bản đã đóng băng bằng hash; phép chiếu từ chối văn bản chưa được review, trường gameplay đổi, NPC đổi và thay đổi ngoài phạm vi.

Fixture tổng hợp được cấp trước cảnh giới 40, 100 Răng Nanh Thú và 10.000 linh thạch. Mục tiêu hai chương trước được cấp tiến độ để dựng quyền vào vùng, nhưng mọi lần nhận nhiệm vụ và chứng nhận chương đều đi qua handler canonical. Sau phần dựng đó, đủ 30 mục tiêu của lô này được thực hiện bằng handler thật: thăm vùng, hội thoại, **20 trận diệt địch** và **9 trận khảo nghiệm** để mở đúng chuỗi thử thách. Cả 30 claim đi qua `claimCampaignQuest`, tổng thưởng riêng của nhiệm vụ phụ **435 linh thạch**. Fixture không nhận thưởng riêng của khảo nghiệm.

So sánh toàn bộ `{character, receipts, events}` trước/sau, chưa chiếu dữ liệu, cho đúng **30 khác biệt**: tiền tố tên nhiệm vụ trong `c.logs.N.text`. File `CANONICAL_BEFORE_AFTER_DELTA.json` ghi từng đường dẫn và hai giá trị. Sau khi xác minh đúng ID, tên và số thưởng, phép chiếu chỉ đổi đúng 30 tiền tố ấy về baseline. RNG, vật phẩm, đá, HP/MP, dấu trận, tiến độ, thời gian và mọi trường khác phải bằng nguyên trạng. Nhận lại cả 30 nhiệm vụ là no-op. Chứng nhận chương 0/1 vẫn còn và không tạo chứng nhận kết chương 2.

Mỗi nhiệm vụ giao hàng có kiểm tra input hợp lệ cho thiếu vật tư, khóa, dấu yêu thích trong `bagStars`, dự trữ Master và dự trữ OPT. Từ chối giữ nguyên toàn bộ state, kể cả RNG; khi còn đúng mức dự trữ 5, claim trừ đúng số cần giao và trả thưởng một lần. `trades.favorite.mat05` không phải khóa hợp lệ của trade catalog; ca âm giữ reader từ chối cấu trúc này, không dùng nó để tuyên bố hành vi của người chơi.

Save V8, DB3 và schema không đổi. `readSave` kiểm tra toàn trạng thái sau từng mục tiêu, trận đấu và claim. Xem trước nhập raw/envelope giữ nguyên character cùng dữ liệu mở rộng chưa biết. Các writer trong kiểm thử controller là mô hình clone/validate trong Node, **chưa phải IndexedDB thật**.

## Giao diện và kết quả kiểm thử

Renderer `campaignPanel` hiện hữu đã có chỗ hiển thị mô tả ở mục đang mở và lịch sử; không cần sửa UI. Kiểm thử giữ mỗi mô tả xuất hiện một lần, không sửa save, và sau phép chiếu văn bản thì HTML mục tiêu, nút thao tác, điều kiện cùng thưởng bằng baseline. Chính thân renderer được thử với chuỗi có thẻ và dấu nháy để kiểm tra escape. Controller thật nhận cả 30 nhiệm vụ qua writer nghiêm ngặt; toàn state bằng gọi handler canonical trực tiếp.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Baseline cuối trước wrapper | 9 PASS / 4 FAIL | Cùng 13 test; bốn ca thiếu văn bản đã duyệt |
| Component | 13/13 PASS | Catalog, prose/target, chain, full-state, guards, UI/controller |
| Liên quan | 37/37 PASS | Component, campaign, receipt, endpoint chương |
| Hợp đồng main mountain lịch sử | 5 PASS / 1 FAIL | Golden ngoài phạm vi cũ cần adapter tích hợp cho 30 side mới |
| Lint | PASS | 363 module JavaScript, 1.251 import tương đối |
| Browser / IndexedDB thật | PENDING | Root điều phối sau tích hợp |

Lượt baseline nháp đầu có cùng 9/4 nhưng vòng kiểm tra mô tả UI còn dùng realm0 từ scaffold. Trước lượt baseline cuối và trước khi đổi runtime, vòng đó đã được sửa thành realm2 với assertion số mục hiển thị 5/30. Log nháp giữ riêng; bằng chứng before/after của component dùng bộ test cuối. Không đổi reader hoặc gameplay để làm fixture hợp lệ.

## Tích hợp và giới hạn

Một failure lịch sử nằm trong `seven-chapter-contract.js`: hash 410 bản ghi ngoài bảy chương chính có chứa 30 side nay được viết lại. Golden, helper cũ và expected hash **không bị sửa** trong component. Root sở hữu adapter chung khi ghép ba vùng: trước hết xác minh nguyên payload được duyệt và toàn gameplay, sau đó mới chiếu riêng phần text. Hợp đồng component này giữ 300 side ngoài phạm vi nguyên byte trên base116; khi ghép village/forest, adapter phải chứng minh hai delta đó riêng.

Base116 cố ý chưa có producer combat R16. Nếu nhánh tích hợp thêm `combatEvents`, baseline full-state trận đấu của lô này cần adapter chứng minh đúng journal mới trước khi chiếu; không được bỏ qua RNG, debit, receipt hay các trường gameplay để đổi expected hash. Tệp `tests/helpers/mountain-side-story-fixture.js` xuất cấu hình vùng, rows, hàm dựng nhân vật, chuẩn bị mục tiêu và hoàn tất chuỗi để harness ba vùng tái sử dụng có kiểm tra scope. QA-only helper không được đóng gói vào runtime.

Full suite, build, manifest, cache và browser được root thực hiện trên source tích hợp đã đóng băng. Không thay Site, nhánh chính, Beta, STABLE hoặc dữ liệu người chơi. Fixture cấp trước tiến độ/tài nguyên không chứng minh cân bằng hay tiến trình chơi tự nhiên. Không chứng nhận cả 330 side hoặc toàn 550 nhiệm vụ đã đạt chất lượng biên tập.
