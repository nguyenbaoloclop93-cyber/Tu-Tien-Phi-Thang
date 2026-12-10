# MASTER R09 / R15 — Tam Thập Linh Đan và Bách Nghệ

## Nguồn và phạm vi

Triển khai nối tiếp recovery `7db9ea91d49ef0a222690a77093af7d716eb280b` với 5 catalog nghề được phục hồi từ `4db4f86f3261aa415ee85cc86cc56747de86bb94`. Giữ nguyên 30 ID của catalog nhánh pill `fec00a7cdf4c41c5591c82487418eeed95b9ce98`. Đổi tên hiển thị đan tốc độ Hóa Thần thành **Tụ Thần Ngộ Đạo Đan** để phân biệt `insightPill`; không đổi vật phẩm cũ.

## Đã triển khai

| Phần | Module | Hành vi |
|---|---|---|
| 30 định nghĩa, 6 phẩm chất | `dist/game/master/pill-catalog.js` | Ba dòng fixed/rate/crit × 10 cảnh giới; phẩm chất là biến thể, không tạo 180 ID |
| Action chung | `dist/game/master/pills.js` | Preview → kiểm cảnh giới/phẩm chất/bảo vệ/reserve/độc/cap/buff → consume + effect + receipt; lỗi không tiêu vật phẩm |
| Tu vi tức thời | `useCultivationPill` | BigInt; cap target; 5 viên chung/cấp; không tự đột phá; tự dùng tránh phần thưởng bị cắt |
| Buff tốc độ và bạo kích | `cultivationPillFrame` | Một buff/dòng; hiệu lực có thời hạn; pause khi không tu luyện; hết ở đại cảnh giới mới; một roll seeded dùng xác suất tổng |
| Số lẻ tu vi | `cultivationPillIncome`, `cultivationPillTimeToTarget` | Phân số BigInt; carry v8 0–99999; phần nhỏ hơn lưu `qiRemainder` 0–999999 |
| Đan độc/kháng dược | `useCultivationPill`, `tickCultivationPills` | Dùng `trades.poison`; mức tăng 25/15/8/3/0/0; kháng lưu nửa điểm, giảm theo giờ tu luyện hiệu dụng |
| Tự dùng | `configureCultivationPillAuto`, `autoCultivationPill` | Mặc định tắt; reserve ID+grade; Cực/Hoàn mỹ cần opt-in; dừng khi độc ≥30; không tự thay buff |
| Catalog hàng hóa | `trades/catalog.js` | Đưa 30 đan vào registry/GOODS với effect `cultivation`; giữ thứ tự đan cũ trong nhóm |
| Luyện chế | `trades/production.js` | 30 công thức dùng 2 dược liệu thực cùng cảnh giới; mẻ/grade/thất bại/lò/hỏa diễm qua queue sẵn có |
| Thương hội | `trades/market.js` | Đan mua hoặc thắng đấu giá được ghi phẩm chất Trung phẩm, không sinh stack không rõ phẩm chất |
| Học nghề | `trades/state.js` | Học việc Luyện Đan từ stage 1; mọi phương đan cũ vẫn có gate tối thiểu stage 5 |
| Giao dịch Bách Nghệ | `trades/commands.js` | `pill` chuyển đan mới tới action chung; `pillAuto` cấu hình chung; giữ draft/receipt/revision của sổ nghề |
| Biên thời gian | `trades/time.js` | AUTO đan đặt biên phút nghề ngay từ độc 0, bảo đảm decay độc giữa batch và bước nhỏ giống nhau |
| Tương thích trang bị nghề | `trades/artisan.js` | Không nhập engine expansion thứ hai; giữ bảo vệ vật phẩm còn được gán trong companion legacy |

## Quyết định về công thức và mở khóa

Mỗi công thức dùng hai dược liệu đầu tiên trong catalog HERBS có stage thuộc cảnh giới tương ứng. Số lượng lần lượt là 3+2, 4+2, 4+3; thời gian nền 60/90/120 giây × `1 + 0.5 × (realm − 1)`. Phí nền bằng 10% giá tham chiếu nguyên liệu, làm tròn lên. Các hệ số nghề/độ khó/lò đã có tiếp tục áp dụng trong preview và queue.

Gate công thức bằng stage cao nhất của hai nguyên liệu. Vì vậy công thức Luyện Thể đầu tiên mở ở stage 2, còn công thức Độ Kiếp cần stage 40. Không giả tạo dược liệu ở stage chưa tồn tại. Học việc Luyện Đan từ stage 1 cho phép người chơi Luyện Thể tiếp cận công thức của chính cảnh giới mình; không hạ gate đan legacy.

Giá tham chiếu sản phẩm bằng một nửa giá trị nguyên liệu, làm tròn xuống. Mức giá NPC đấu giá cao nhất theo luật hiện tại là 1.45 lần giá sản phẩm, thấp hơn giá tham chiếu nguyên liệu. Đây là ràng buộc chống vòng craft→sale ở mức giá tham chiếu; chưa phải kết luận cân bằng kinh tế dài hạn hay bảo đảm mọi đường giao dịch có lợi nhuận bằng không.

## Dữ liệu và giới hạn

Extension `cultivationPills.version=1` là tùy chọn; nhân vật cũ không phải sở hữu extension nếu chưa dùng/cấu hình đan. Validator không tin bonus nhập từ save mà tính lại theo ID, grade và mức kháng lúc dùng. Save version 8 được giữ; root tích hợp chuẩn carry và storage transaction.

Receipt dùng cửa sổ 48 thao tác và chữ ký ID/grade/mode/replace/reserve. `expectedRevision` bắt buộc cho mọi cách dùng: retry còn receipt được trả lại kết quả mà không tiêu; ID trùng khác nội dung bị từ chối; request gốc đã bị loại khỏi cửa sổ bị chặn bởi revision cũ. Bên gọi phải giữ revision của request gốc khi retry, không tạo request mới rồi gọi đó là retry. Việc ghi durable và kiểm writer/fencing do tầng storage sở hữu. Module linh đan không tự ghi IndexedDB và không tự cấp quyền cho tab; tầng điều phối vẫn phải xác thực revision nhân vật và persistence chung.

Stack đan mới phải có phẩm chất được ghi rõ. Không đoán phẩm chất cho stack không ghi grade. Nguồn hiện thực là queue và thương hội/đấu giá có grade; catalog thưởng bổ sung sau này phải gọi `give` kèm grade.

## Bằng chứng đã chạy

Lệnh: `node --test tests/master-pills-economy.test.js`.

14 test PASS trên trạng thái tích hợp cục bộ: 180 tổ hợp ID/phẩm chất thực sự chạy action; cap 5; reject không tiêu; retry; tiến cấp/rewind; pause/expiry/đổi realm; một roll bạo kích; BigInt/carry/JSON round trip; kháng nửa điểm; AUTO/reserve/rare/độc; giả mạo save; 30 recipe; queue escrow/claim; online và offline 180 giây so với 180 bước một giây; ID va chạm và retry sau khi 48 receipt đã bị thay thế.

Lệnh hồi quy: `node --test tests/master-pills-economy.test.js tests/production.test.js tests/economy.test.js tests/economy-failures.test.js` đã đạt 28/28 trước khi thêm test partition và receipt eviction. Lần chạy tổng hợp cuối cần được root ghi theo source SHA được commit; đây chưa phải bằng chứng CI exact SHA.

Đã tái hiện và sửa lỗi AUTO bắt đầu ở độc 0: batch 180 giây cho 784184 tu vi còn 180 bước cho 790006. Nguyên nhân là biên nghề chưa tính AUTO đan nên decay độc chạy muộn. Sau sửa, cả online và offline đạt partition parity trong regression.

## Nghiệm thu còn cần đối chiếu

- UI Đan Các, các nút dùng/grade/preview/AUTO: root tích hợp, cần smoke browser.
- Save/reload/transaction hai tab/crash/quota: phụ thuộc R19 và QA tích hợp.
- Cân bằng nguồn cung thực ở ngày 1/7/30/90 và mục tiêu giảm thời gian tiến cảnh ≤35%: chưa chạy đủ, không đánh dấu PASS.
- R15 giữ 8 nghề và công cụ của hệ thống hiện có. Chưa tạo 24 slot công cụ riêng vì chưa có catalog/hợp đồng slot đã kiểm chứng.
- Không claim 1.000 item/600 skill/3.200 ảnh đã hoàn thiện từ việc đăng ký 30 linh đan.
