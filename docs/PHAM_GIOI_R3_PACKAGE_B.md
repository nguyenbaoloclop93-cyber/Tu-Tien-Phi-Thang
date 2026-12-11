# Gói B — Điều hành đồng hành Phàm Giới

## Phạm vi và trạng thái

Gói này bổ sung cơ chế cho 21 ID còn thiếu của R3: **027, 030, 036, 040, 125, 131, 133, 137, 139, 141, 143, 146, 147, 225, 227, 228, 229, 232, 233, 240, 241**. Không thêm loài, cảnh giới, thế giới, ví hoặc kho song song. Dùng 44 linh thú, 16 khôi lỗi, 12 trận pháp, 8 pháp bảo và 12 cộng hưởng đang có.

Mã và giao diện đã triển khai; kiểm thử gói riêng 18 ca (gồm một ca chiến đấu thật, lưu giữa trận và kết thúc) và 13 ca đồng hành hiện có đều đạt. Browser QA và trạng thái phát hành do checkpoint bản tích hợp xác nhận. Tài liệu này không tự chứng nhận đã phát hành.

## Dữ liệu và phạm vi quan sát

`phamGioi.companions.operations.version=1` là namespace tùy chọn. Chỉ hành động bật hồ sơ, thiết lập mới, chăm sóc hoặc mở chuyến theo tuyến mới tạo namespace. View và quote không tạo. Mỗi hồ sơ cá thể lưu thời điểm bắt đầu, số trận/thắng/phát động/sát thương/thời gian trận/chuyến, thân mật, đầu tư quan sát, vật tư đã dùng, năng lượng dùng và nhận. Thông tin trước khi bật không được suy diễn thành lịch sử.

`battle.companionRuntime.version=1` chụp chính sách ở đầu trận, giữ quyết định/counters qua reload; không đổi đội trong trận. Kết quả ghi một lần theo receipt và số trận đơn điệu. Bộ đếm có giới hạn safe integer. Tiền là chuỗi BigInt, 500 chữ số. Phần mở rộng chưa biết vẫn giữ.

`optimization.companionExpedition.development.version=1` giữ toàn bộ route/pace/target/support/bond/reward tại thời điểm mở chuyến. Claim kiểm dung lượng trên bản sao, cập nhật vật phẩm và hồ sơ cùng lúc rồi mới xóa receipt. Hết giờ nhưng chưa nhận vẫn chiếm linh thú; đầy túi không mất thưởng. Giữ Save8/DB3; client cũ cần OPT4 fence do tích hợp sở hữu.

## Công thức và cân bằng

### Linh thú

- Chăm sóc dùng **2 linh thạch + 2 Hồi Xuân Thảo**, kiểm dự trữ và bảo vệ vật tư. Tăng 10 thân mật, tối đa 100; tối đa ba lần/cá thể/ngày UTC+7.
- Hệ số trợ chiến `1 + bond/1000`, tối đa **1,10**. Chỉ áp lên cú trợ chiến, không nhân thêm bonus bị động.
- Giữ nhịp hai lượt. Luân phiên dùng thứ tự cũ; Tấn công chọn kỹ năng 0/1 có cấp cao hơn; Hộ Chủ ưu tiên kỹ năng 2 khi chưa có Tăng Công; Thích ứng dùng kỹ năng 2 khi HP ≤ 50% và chưa có Tăng Công, còn lại chọn tấn công.
- Các mốc cá thể: 10 trận thắng, 3 chuyến thám hiểm, thân mật 100. Đây là chứng nhận mỹ thuật từ counters thật.

### Thám hiểm

Tuyến là **AREAS đang mở**: `area.stage <= character.stage`, `area.realm <= realmOf(character)`. Linh thú cần cấp `1 + 2*area.realm`, đang nghỉ chiến. Giới hạn một chuyến đang chạy hoặc đang chờ nhận.

| Nhịp | Thời gian | Yêu đan khi chọn mục tiêu này | Nguyên liệu đặc trưng khi chọn mục tiêu này | Tu vi cơ sở |
|---|---:|---:|---:|---:|
| Gọn nhẹ | 30 phút | 1 | 2 | 30 |
| Cân bằng | 45 phút | 2 | 3 | 45 |
| Kỹ lưỡng | 60 phút | 3 | 4 | 60 |

Chi phí: `5 + area.realm` linh thạch. Chỉ một loại thưởng vật phẩm: `beastCore` hoặc `AREAS[route].resource`. Tu vi linh thú: `floor(baseQi * max(1,area.realm) * (1+bond/500))`. Hỗ trợ tùy chọn tiêu hai Hồi Xuân Thảo, thời gian nhân 0,9 và cộng 50 tu vi; không nhân số vật phẩm. Không dùng RNG mới hoặc tạo bảng vật phẩm mới. Thời gian dùng tick chuyến sẵn có, chịu khoảng offline mà game thực sự quyết toán.

### Khôi lỗi

| Công suất | Năng lượng mỗi lượt trợ chiến | Hệ số uy lực và khiên |
|---|---:|---:|
| Vận hành cũ | 0 | 1 |
| Tiết kiệm | 2 | 0,75 |
| Cân bằng năng lượng | 5 | 1 |
| Bạo phát | 10 | 1,25 |

Hết pin dừng trợ chiến chủ động; bonus bị động từ khôi lỗi/cấu kiện giữ nguyên. Công suất là opt-in nên nhân vật cũ không tự nhận chi phí mới. Một lượt chỉ trừ một lần, kể cả nếu bộ quyết định được đọc lại. Nạp tu luyện 2 năng lượng/giây, giữ phần dư milli để chia lát không đổi kết quả, trần 1000. Nạp đầy dùng lệnh gốc. Chuyển pin yêu cầu hai cá thể khác nhau, lượng 1–1000, không vượt nguồn hoặc trần đích; tổng năng lượng được bảo toàn.

Hiệu suất hiển thị số lượt còn lại `floor(energy/costPerCast)`, sát thương thực/năng lượng đã dùng và sát thương/phút trận đã quan sát. Không quảng cáo ETA thời gian thực khi chưa biết các lượt bị khống chế hoặc thời gian nghỉ giữa trận. Không gọi năng lượng chuyển là sản lượng hay tiêu hao.

### Pháp bảo và xung đột

Giữ chu kỳ gốc ba/bốn lượt. Chính sách: luôn, HP ≤ ngưỡng 10–90%, địch có khiên, chỉ Boss/ẩn, hoặc tránh hiệu ứng đang còn. Không đủ điều kiện thì đợi chu kỳ kế, không tích trữ phát. Đếm riêng chu kỳ đủ nhịp, phát thực sự, lần hoãn, overlap và sát thương HP thật của riêng pháp bảo bản mệnh. Sát thương pháp bảo trang bị cũ không nhập nhầm vào counters này.

Detector nêu trùng hiệu ứng giữa trận đang chọn với pháp bảo và giữa kỹ năng Tăng Công của pet với pháp bảo. Trong trận ghi overlap trên mục tiêu thật với mọi `fx` mà pháp bảo đang dùng. Đây là báo cáo hiệu ứng đang có, không giả định một bộ giải tối ưu mọi tổ hợp chỉ số.

### Ba thử thách có chứng cứ trận

- **Ngự Thú Đồng Tâm:** ba trận thắng cùng một pet, mỗi trận pet thực sự phát động ≥1 lần.
- **Thiên Cơ Công Xưởng:** ba thắng có puppet phát động và công suất sử dụng năng lượng, tổng tiêu ≤90. Vượt 90 hoặc thua/rút thì kết thúc.
- **Tam Thế Cộng Hưởng:** ba thắng với ba bộ bốn slot đồng hành khác nhau, mỗi bộ có ≥2 synergy đang hoạt động.

Đối thủ phải ở khu vực có realm ≥ `max(0, realmAtStart-1)`. Tối đa 10 trận trong một thử thách; thua/rút thất bại. Chỉ một thử thách đồng hành cùng lúc. Kết quả giữ tối đa 40, medal mỗi loại một lần; thử lại không phát tài nguyên. Chiến lợi phẩm vẫn do trận gốc cấp, không nhân đôi.

## Truy vết từng ID

| ID | Hành vi hoàn thiện | Điểm nghiệm thu |
|---|---|---|
|027|Thân mật riêng từng pet, chăm sóc có phí/cap/ngày và hiệu lực trợ chiến|Không ghi bond pet nghề; 3 lần/ngày, kho bảo vệ và cap100|
|030|Tuyến theo khu vực Phàm Giới hiện hữu|Không thấy tuyến vượt stage/realm; kiểm cấp thú|
|036|Công suất có drain thật và số lượt pin còn lại|Thiếu pin bỏ lượt, không âm; recharge phân lát tương đương|
|040|Sát thương/phút trận và sát thương/năng lượng quan sát|Không chia cho thời gian hoặc năng lượng chưa ghi|
|125|Hồ sơ cá thể từ thời điểm bật|Receipt một lần; không hồi tố lịch sử cũ|
|131|Mốc 10 thắng/3 chuyến/100bond theo từng loài|Từ counters thật, không nhận tài nguyên lặp|
|133|Chế độ tiết kiệm2pin/.75uy lực|Chi và uy lực khác cân bằng thật|
|137|Chuyển năng lượng giữa hai cá thể|Tổng pin bảo toàn; overflow không sửa trạng thái|
|139|Tổng đầu tư/tiêu/nạp/trận theo khôi lỗi|Lệnh gốc và tiếp năng ghi phần đã quan sát|
|141|Hồ sơ bản mệnh, số phát/chi phí/sát thương|Không gộp damage từ relic trang bị|
|143|Tỷ lệ phát thật/chu kỳ có cơ hội, số hoãn|Đọc điều kiện hai lần không nhân counters|
|146|Detector tĩnh và overlap thực trong trận|Đúng target self/địch; report không thay trạng thái|
|147|Thử thách ba cấu hình cộng hưởng|Cấu hình lặp không được tính lại|
|225|Bốn ưu tiên kỹ năng có hành vi chiến đấu|Chọn skill hiện có, nhịp cũ, không RNG phụ|
|227|Mục tiêu nguyên liệu vùng hoặc Yêu đan|Reward đúng một loại; không vượt catalog|
|228|Chọn tuyến/nhịp30/45/60phút|Quote khóa điều kiện, receipt xác thực công thức|
|229|Tiếp tế2thảo tăng tốc10%/+50Qi|Trừ đúng trước mở chuyến, vật tư dự trữ chặn|
|232|Thử thách pet có phát động thật|Thắng với pet khác hoặc pet chưa cast không được credit|
|233|Công suất eco/balanced/burst|Chi2/5/10 và hệ số.75/1/1.25; defaultlegacy giữ nguyên|
|240|Thử thách ngân sách90pin|Energy thật; failoverbudget; receipt không đếm đôi|
|241|Chính sách HP/địch/Boss/overlap|Chỉ lọc chu kỳ cũ, hoãn không dồn phát|

## Module, UI và kiểm thử

- `dist/game/pham-gioi/companion-operations.js`: chính sách, validators, quote, sự kiện trận và thử thách.
- `dist/game/pham-gioi/companion-ledger.js`: hồ sơ và đầu tư không phụ thuộc catalog; nạp pin phân lát.
- `dist/game/companions.js`: wrapper quan sát các lệnh gốc; recharge opt-in.
- `dist/game/optimization/adapter.js`: tuyến, tiếp tế, claim nguyên tử; chuyến cũ tiếp tục đọc/nhận được.
- `dist/game/pham-gioi/companions.js`: validator tích hợp vào Save8.
- `dist/ui/pham-gioi-package-b.js`: hồ sơ, hành vi, chăm sóc, route quote, nhận kết quả, công suất, phân phối pin, trigger bản mệnh và thử thách. Thao tác dùng `mutate`, writer lease/character ID, không ghi từ view.
- `tests/pham-gioi-package-b.test.js`:18ca chi phí thật, giới hạn, atomic failure, receipt, passive recharge, chia lát chuyến, counters, schema, UI purity và trận thật lưu giữa chừng. `tests/pham-gioi-companions.test.js`:13ca legacy tiếp tục pass.

Kiểm thử tích hợp phát hiện `fx:'pierce'` của cú khôi lỗi trước đây không có hiệu ứng thời hạn trong catalog, tạo `until=NaN` và làm bản lưu giữa trận không hợp lệ. Engine đã giữ nguyên cú strike nhưng chỉ áp timed status khi có định nghĩa hiệu ứng và thời hạn thật. Luồng pet opt-in cũng giữ Tăng Công trên chủ nhân khi hiệu ứng đang còn, không chuyển nhầm mục tiêu sang địch.

Không có nền server chạy sau đóng app. Không tuyên bố số phát/trận trước ngày bật. Kiểm chứng thiết bị thực và publication không thuộc chứng cứ unit của gói này.
