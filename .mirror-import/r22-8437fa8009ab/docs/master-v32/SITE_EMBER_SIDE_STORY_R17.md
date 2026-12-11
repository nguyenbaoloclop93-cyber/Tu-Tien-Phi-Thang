# R17 — 30 nhiệm vụ phụ Xích Viêm Sơn Mạch

Task: `SITE-R17-EMBER-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Nội dung và ranh giới thay đổi

Ba mươi ID `master.quest.04.side.01` đến `.30` có gameplay sẵn, nhưng vẫn dùng tên mẫu chung và thiếu mô tả. Module mới `ember-side-story-copy.js` viết riêng `nameVi`/`desc` cho các ID này; wrapper trong `campaign-catalog.js` đưa chúng vào catalog runtime. Chỉ hai file runtime thay đổi. Không sửa nhiệm vụ chính, objective, target, goal, reward, prerequisite, chương hoặc dữ liệu bản lưu.

Nội dung được đối chiếu với toàn bộ 30 mục tiêu, 18 NPC cùng hội thoại, 10 khảo nghiệm, đối thủ liên quan và 20 main đang có. Lời văn gắn với đá đen, dòng nham, dược điền, mạch quặng và lịch sử lò rèn ở Lối Hắc Nham, Vườn Xích Chi, Mạch Lưu Hỏa, Lò Cổ. Mỗi mô tả dài 143–163 ký tự; tên dài tối đa 31 ký tự.

Năm nhiệm vụ giao hàng giữ **Hàn Ngọc Thô** (`mat09`), lần lượt 1–5 viên, dù chủ đề vùng là lửa. Không tự đổi vật liệu hoặc thêm yêu cầu đi tới khe băng. Mục `.09` nói đúng Lôi Điểu Xích Viêm có hộ thể/cố thủ; `.15` ghi Lang Xích Viêm dùng hỏa pháp; `.21` ghi Ưng Xích Viêm dùng độc; `.27` ghi Thiết Giáp Trùng Xích Viêm có hồi phục/cố thủ. Các mô tả dựa vào role và skill thật, không suy ra công năng chỉ từ tên. Mục `.23` đánh Thằn Lằn Tàn Lửa tại Lò Cổ; `.29` đánh Phong Châm Lưu Hoàng tại Lối Hắc Nham trong **75 giây**.

Những mục hội thoại cuối chuỗi giữ `targetId` Viêm Văn/Viêm An/Viêm Tâm; không biến `npcId` metadata thành người phải quay về gặp. Không thêm NPC, vùng, item, phần thưởng, tác dụng của ngọc, buff chịu nhiệt hoặc điều kiện hoàn thành.

Root đã review độc lập 6/30 mục `.04`, `.06`, `.09`, `.15`, `.27`, `.29`, không tìm thấy blocker trong mẫu. Biên nhận nguyên byte được lưu tại `evidence/ember-side-r17/ROOT_EDITORIAL_REVIEW.json`, gắn module SHA `d6e2830996b76ec2e069e1deae387fe09cb2f0a1d822d756a5a383f3b61783b4`. Đây là review biên tập/target; browser và gameplay có bằng chứng riêng.

## Bảo toàn dữ liệu và thưởng

Baseline được chụp từ đúng base116 trước wrapper. Hợp đồng kiểm tra nguyên **550 bộ trường gameplay**, **220 main đầy đủ**, **300 side ngoài phạm vi đầy đủ**, **200 NPC/hội thoại**, **110 khảo nghiệm**, **55 khu vực**, **300 đối thủ**. Payload text được khóa bằng hash; các trường gameplay, văn bản chưa duyệt và NPC đổi đều làm phép chiếu từ chối. Những golden lịch sử cũ giữ nguyên.

Fixture tổng hợp cấp trước cảnh giới 40, 100 Hàn Ngọc Thô và 10.000 linh thạch. Các objective của bốn chương trước được provision để dựng quyền vào vùng; claim và chứng nhận `main.20` vẫn qua owner canonical. Cả 30 objective side sau đó đi qua handler thật, gồm hội thoại, thăm nơi, **20 trận diệt địch** và **9 trận khảo nghiệm** theo đúng chuỗi. Ba mươi claim trả tổng cộng **595 linh thạch**; không nhận thưởng riêng của trial trong fixture.

So sánh mọi khóa của `{character, receipts, events}` trước khi chuẩn hóa cho đúng **30 delta**, tất cả ở `c.logs.N.text`: tên nhiệm vụ trong thông báo nhận thưởng. Log cuối đạt cap 180 nhưng vẫn giữ đủ 30 claim của lô. Chỉ sau khi kiểm đúng tên, ID, số thưởng và số lượng log, phép chiếu mới khôi phục tiền tố cũ. Mọi trường còn lại — RNG, chiến lợi phẩm, tiền, HP/MP, tu vi, thời gian, receipt, tiến độ và extension chưa biết — bằng baseline. Chi tiết từng đường dẫn trước/sau nằm trong `CANONICAL_BEFORE_AFTER_DELTA.json`.

Nhận lại cả 30 claim giữ toàn state; chứng nhận chương 0/1/2/3 còn nguyên và không sinh quyền kết chương 4. Reader kiểm tra sau từng objective, trận và claim. Xem trước nhập raw/envelope giữ dữ liệu; Save V8, DB3 và schema không đổi.

Năm lần giao hàng kiểm thiếu vật tư, khóa, dấu `bagStars`, dự trữ Master và dự trữ OPT trên save hợp lệ. Từ chối giữ toàn state và RNG; còn đúng dự trữ 5 thì trừ đúng số lượng, nhận đúng thưởng một lần. Khóa `trades.favorite.mat09` không hợp lệ cho base good này chỉ được dùng để kiểm reader từ chối, không dùng làm bằng chứng hành vi của save hợp lệ.

## UI và QA

`campaignPanel` sẵn có đọc phần mô tả từ catalog; không sửa UI runtime. Bộ thử xác nhận active/history hiện text một lần, view không đổi save, HTML objective/nút/thưởng giữ nguyên sau khi chiếu đúng phần biên tập. Renderer thật escape chuỗi có thẻ và dấu nháy. Controller thật nhận đủ 30 nhiệm vụ qua writer clone/validate; whole state bằng handler canonical trực tiếp. Writer này là mô hình Node, chưa phải IndexedDB thật.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Baseline trước wrapper | 9 PASS / 4 FAIL | Bốn ca thiếu text runtime trong cùng bộ 13 test |
| Component | 13/13 PASS | Preservation, prose/target, chain, canonical state, guard, UI |
| Liên quan | 37/37 PASS | Component, campaign, receipt và endpoint |
| Bảy chương main lịch sử | 24 PASS / 2 FAIL | Hai ca bị chặn bởi golden ngoài phạm vi cần adapter side mới |
| Lint | PASS | 363 module JavaScript, 1.251 import tương đối |
| Browser / IndexedDB thật | PENDING | Do root điều phối trên bản tích hợp |

Hai failure lịch sử đều xuất phát từ `all410 outside records retained` trong `seven-chapter-contract.js`: 30 side vừa được viết có mặt trong hash full-record cũ. Ca âm thứ hai bị chốt đó chặn trước khi tới thông báo `projection requires` dự kiến. Không sửa expected hash, fixture hoặc helper cũ để che delta; 24 ca còn lại của bảy main chapter đã đạt.

## Tích hợp tiếp

Root mở rộng adapter text chung sau khi xác minh các payload của từng vùng. Baseline của component này giữ 300 side khác nguyên trạng trên base116. Khi tích hợp cùng combat producer R16, cần chứng minh chính xác optional journal mới trước phép chiếu full-state trận cuối; không bỏ unknown journal hoặc các trường gameplay. Helper riêng xuất cấu hình vùng, rows và hàm dựng/chuẩn bị/hoàn tất để harness dùng lại có kiểm scope.

Full suite, build, cache, manifest và browser chờ source tích hợp đóng băng. Không push hay cập nhật Site, main, Beta hoặc STABLE trong component. Chỉ 30 side của Xích Viêm Sơn Mạch được biên tập ở đây; không chứng nhận các side vùng khác, toàn 330 side, tốc độ tiến trình tự nhiên hoặc cân bằng dài hạn. Báo cáo chứa nguồn/hash/kết quả có cấu trúc; raw log giữ riêng.
