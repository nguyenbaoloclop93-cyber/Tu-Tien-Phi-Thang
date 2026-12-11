# R18 — 30 nhiệm vụ phụ U Minh Cấm Địa

Task: `SITE-R18-SHADOW-SIDE-01`

Base: `11658275e6bf77bb47cc396e8d846f2e42dd8178`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Nội dung và phạm vi

Ba mươi ID `master.quest.06.side.01` đến `.30` có hành vi sẵn nhưng vẫn dùng tên mẫu chung, chưa có mô tả. Module `shadow-side-story-copy.js` viết riêng `nameVi`/`desc`; import và map hẹp trong `campaign-catalog.js` đưa text vào runtime. Chỉ hai file runtime thay đổi. Các mục tiêu, chi phí, thưởng, điều kiện, ID, schema và mọi nhiệm vụ chính giữ nguyên.

Đã đọc cả 30 mục tiêu, 18 NPC/hội thoại, 10 thử luyện, đối thủ liên quan và 20 nhiệm vụ chính của vùng. Lời văn đi theo công việc ở hàng đèn dẫn hồn đã tắt, Vườn U Lan, Mạch Minh Thạch và Bia Vô Danh. Những người còn chăm cây, giữ đường và chép sử tạo diễn biến riêng giữa miền mộ mất tên. Mỗi mô tả dài 135–158 ký tự, tên dài tối đa 31 ký tự. Không thay đoạn văn vùng khác bằng tên mới, không thêm NPC/địa điểm/vật phẩm hay quyền nhận thưởng.

Năm đơn giao giữ **Mẫu Thiết Biển Sâu** (`mat13`), lượng 1–5 khối. Mô tả khối sắt đặc nặng dựa vào good thật; không đổi thành vật liệu âm khí, không thêm yêu cầu đi biển. Những mục hội thoại cuối chuỗi vẫn tìm Uông Văn/Uông An/Uông Tâm đúng `targetId`, không dùng NPC metadata để sinh thêm mục tiêu.

Thiết Giáp Trùng U Minh dùng độc/làm choáng; Cự Mãng U Minh hồi phục/gây suy yếu; Sơn Viên U Minh chém/hỏa pháp; Yêu Thiềm U Minh hỗ trợ bằng hộ thể/làm choáng; Thạch Khôi U Minh dùng hỏa pháp/gây suy yếu. Lời văn căn cứ role/skill thật, không mặc định mãng hay thiềm phải dùng độc. Mục `.23` giữ Phệ Âm Bức tại Bia Vô Danh với hình ảnh cánh hút dư âm. Mục `.29` giữ Minh Khuyển Tro Tàn tại Đường Dẫn Đăng trong **75 giây**; hơi thở tro thiêu linh phù lấy từ mô tả đối thủ.

Root đã review độc lập sáu mục `.04`, `.06`, `.09`, `.21`, `.23`, `.29`, không có blocker trong mẫu. Biên nhận nguyên byte tại `evidence/shadow-side-r18/ROOT_EDITORIAL_REVIEW.json` gắn module SHA `a8ba1f0536f41d66e393ecf82e3d86bb0d4164d3f114fe3e99dfb88ac573ffc7`. Review này đối chiếu lời văn và target, không thay bằng chứng gameplay hoặc actual browser.

## Bảo toàn gameplay và bản lưu

Baseline catalog và canonical full-state được chụp trước khi gắn wrapper từ đúng base116. Hợp đồng so nguyên **550 bộ trường gameplay**, **220 main đầy đủ**, **300 side ngoài phạm vi đầy đủ**, **200 NPC/hội thoại**, **110 thử luyện**, **55 khu vực**, **300 đối thủ**. Payload text có hash cố định; phép chiếu từ chối mọi text, gameplay, main hoặc NPC chưa duyệt. Các expected hash và fixture lịch sử cũ không đổi.

Fixture tổng hợp cấp trước cảnh giới 40, 100 Mẫu Thiết Biển Sâu và 10.000 linh thạch. Objective sáu chương trước được provision để dựng quyền đến vùng; claim và chứng nhận `main.20` đều do owner canonical thực hiện. Ba mươi objective side tiếp theo dùng handler thật: 10 lần nói chuyện, 5 lần thăm nơi, **20 trận diệt địch**, **9 trận thử luyện** theo chuỗi. Ba mươi claim trả đúng **755 linh thạch**; không nhận thưởng trial riêng. Đây không phải chứng nhận nhịp chơi tự nhiên hoặc cân bằng.

So sánh mọi khóa của `{character, receipts, events}` trước chuẩn hóa cho đúng **30 delta** tại `c.logs.N.text`, là tên nhiệm vụ trong thông báo nhận thưởng. Log cuối có 180 mục, vẫn giữ đủ 30 claim. Mỗi delta phải khớp tên cũ, tên mới, ID và số thưởng canonical trước khi phép chiếu được phép thay tiền tố. Mọi trường khác — RNG, vật phẩm, tiền, HP/MP, tu vi, thời gian, receipt, tiến độ, kết quả trận, trường mở rộng chưa biết — bằng baseline. Danh sách trước/sau cụ thể nằm trong `CANONICAL_BEFORE_AFTER_DELTA.json`.

Nhận lại toàn bộ 30 nhiệm vụ giữ nguyên state. Proof chương 0–5 được bảo toàn; không sinh kết chương 6. Reader được kiểm sau từng objective, trận và claim; xem trước import raw/envelope giữ dữ liệu. Save V8, DB3 và schema không đổi.

Năm đơn giao đều được kiểm thiếu vật tư, khóa, dấu `bagStars`, dự trữ Master và OPT trên save hợp lệ. Từ chối giữ toàn state/RNG; đúng biên dự trữ 5 thì trừ đúng lượng và trả đúng thưởng một lần. `trades.favorite.mat13` không hợp lệ với good này chỉ được dùng làm ca reader từ chối, không trình bày như gameplay trên save hợp lệ.

## UI và QA

UI runtime không đổi: `campaignPanel` hiện hữu nhận mô tả từ catalog. Active/history hiển thị text một lần, renderer không đổi save, các objective/nút/thưởng giữ nguyên ngoài phần biên tập. Renderer thật được thử với chuỗi có thẻ/dấu nháy để kiểm escape. Controller nhận đủ 30 claim qua writer clone/validate và giữ toàn state bằng gọi owner canonical trực tiếp. Writer mô hình Node này chưa phải IndexedDB thật.

| Kiểm tra | Kết quả | Phạm vi |
| --- | --- | --- |
| Baseline trước wrapper | 9 PASS / 4 FAIL | Bốn ca thiếu text runtime |
| Component | 13/13 PASS | Preservation, prose/target, chain, state, guards, UI |
| Liên quan | 37/37 PASS | Component, campaign, receipt, endpoint |
| Bảy chương main lịch sử | 24 PASS / 2 FAIL | Golden ngoài phạm vi cần adapter text side |
| Lint | PASS | 363 module, 1.251 import tương đối |
| Review 6/30 độc lập | PASS | Root đối chiếu nguồn, module hash cố định |
| Browser / IndexedDB thật | PENDING | Root điều phối trên source tích hợp |

Hai failure lịch sử đều dừng ở `all410 outside records retained` trong `seven-chapter-contract.js`; 30 side mới thuộc hash full-record ngoài phạm vi của baseline main cũ. Ca âm thứ hai bị gate này chặn trước lỗi `projection requires` dự kiến. Không sửa expected hash, helper hoặc fixture cũ để che delta. Root sở hữu adapter text chung khi tích hợp.

## Hướng tích hợp

Root ghép phép chiếu đã xác minh của từng vùng, giữ golden lịch sử. Component này xuất phát từ base116 nên 300 side ngoài vùng giữ nguyên theo source đó. Nếu runtime tích hợp có combat producer R16, phải chứng minh delta optional journal của trận cuối trước khi chuẩn hóa đúng field mới; không bỏ unknown journal hay trường gameplay.

Helper riêng xuất cấu hình vùng, rows, hàm dựng nhân vật, chuẩn bị objective và hoàn tất để harness dùng lại có kiểm phạm vi. Full suite/build/cache/manifest/browser chờ nguồn tích hợp đóng băng. Component không push hoặc cập nhật Site/main/Beta/STABLE. Chỉ 30 side U Minh Cấm Địa được biên tập tại đây; không chứng nhận toàn 330 side hoặc các vùng khác. Raw log giữ ngoài Git; báo cáo có cấu trúc lưu tên kiểm tra, kết quả, nguồn và hash.
