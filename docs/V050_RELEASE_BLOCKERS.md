# V0.5.0 — Các điều kiện phát hành còn thiếu

## Trạng thái

Ứng viên `4ccf96d5e8a4ab217036884f056464a06aff50f4` đã được lập trình và đưa vào nhánh riêng. Lượt CI [48462834195](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48462834195) kiểm tra toàn bộ ứng viên. Tệp này không xác nhận Preview hoặc Beta đã được tạo.

## 1. Gate F: khởi động và bộ nhớ

Lượt CI hiện tại trên `4ccf96d5` đã xác nhận cả hai tiêu chí tiếp tục chưa đạt: cold boot **1.893,6 → 2.090,6 ms** (chậm hơn **10,40%** trong lượt đo này), heap **4.150.196 → 3.963.548 B** (giảm **4,50%**, yêu cầu **20%**). Bốn mục tiêu còn lại đạt. Provenance hợp lệ; đủ bảy mẫu cho mỗi phía và không có lỗi JavaScript trong 14 mẫu. [Bằng chứng hiện tại](qa/v050-4ccf96d5/performance-gate.json).

Thời gian giữa các lượt runner có biến động; không dùng lượt tốt hơn để thay kết quả của source đang nghiệm thu. Với baseline hiện tại, cần boot không quá **1.325,52 ms** và heap không quá **3.320.156,8 B**. Đây là phép tính ngưỡng của workload kiểm thử, không phải số đo trên điện thoại của người dùng.

Lượt đo đầu tiên trên source `51e18433` có provenance hợp lệ và giữ nguyên workload. Cold boot giảm 1,42% so với mục tiêu 30%; JS heap giảm 4,33% so với mục tiêu 20%. Các mục tiêu offline settlement, xử lý màn hình nặng, ghi lưu dư và thao tác lặp đều đạt. Chi tiết nguyên bản: [performance-gate.json](qa/v050-51e18433/performance-gate.json).

Trong lượt đó, boot cần giảm thêm khoảng 416,73 ms và heap cần giảm thêm khoảng 650.386 byte. Đây là khoảng thiếu tính từ baseline và candidate của cùng lượt đo, không phải cam kết về thiết bị thật. Mỗi lượt CI mới phải dùng baseline đo lại trong cùng workload; không trộn mẫu giữa các lượt để đạt ngưỡng.

### Những hướng đã kiểm tra

- Tách view/controller theo màn hình và giữ cache promise, điều hướng raced, retry và singleton đã được đưa vào ứng viên.
- Đếm catalog trực tiếp thay vì giữ 1.375 khóa trình bày; cache formatter ngày/giờ đã được kiểm đối chiếu kết quả thật ở bảy múi giờ.
- Prototype đóng gói esbuild được giữ ngoài ứng viên. Kết quả chẩn đoán ba mẫu có biên boot quá nhỏ và heap vẫn thiếu; không đủ làm căn cứ phát hành.
- Heap snapshot không cho thấy nhiều bản sao nhân vật hoặc callback IndexedDB bị giữ đủ lớn để giải quyết khoảng thiếu bằng một bản vá rò rỉ đơn giản. Source bytes/native backing không được tính thành JS heap có thể giải phóng.
- Hợp dữ liệu reachable của 18 catalog được khảo sát khoảng 399 KB, gồm cả dữ liệu bắt buộc và shared refs. Không thể giả định toàn bộ số này sẽ biến mất khi tách import.

### Ranh giới kiến trúc cần xử lý nếu tiếp tục tối ưu

Cold path đang gắn việc đọc/kiểm save với `stats`, còn chọn nhân vật cần `advance` và settlement trước khi sẵn sàng. Automation kéo command executor của nhiều nhóm. Vì vậy tách controller/view chưa loại được phần command và catalog này.

Hướng cần đánh giá là phân tách validation, stat và timer settlement khỏi acquire/upgrade/research/craft commands; tách registry ID/schema bắt buộc khỏi mô tả khám phá; chuẩn bị executor cho những automation hoặc hoạt động thực sự đang bật trước khi vào giao dịch.

Các quy tắc phải giữ:

1. Không import bất đồng bộ bên trong transaction và không bỏ validator khi module chưa sẵn sàng.
2. Save có automation, queue hoặc hoạt động đang chạy phải có đầy đủ dependency trước khi settlement.
3. Giữ nguyên thứ tự 24 action, mốc lịch, RNG, counter, receipt và raw data được bảo toàn.
4. Tải module thất bại phải chặn việc tiến thời gian hoặc phát thưởng của thao tác đó.
5. API engine công khai hiện hữu vẫn đồng bộ; mọi facade cho browser phải chuẩn bị đầy đủ dependency trước khi gọi.
6. Chứng minh parity và đo lại đủ bảy mẫu gốc. Không chuyển phần việc cần thiết ra sau mốc đo để tạo kết quả đẹp.

Một cleanup nhỏ được nhận diện là bỏ barrel `optimization/index.js` khỏi import engine và import trực tiếp các module cần thiết. Nó bỏ hai module và khoảng 3.757 byte source khỏi cold graph `app + start`, nhưng không giải phóng catalog lớn. Cleanup này chưa được đưa vào ứng viên và không được coi là cách đạt mục tiêu.

## 2. Gate H–I: đóng gói và khôi phục thực tế

Mã và kiểm thử phục hồi cùng origin đã có. Đây là reader chỉ đọc/xuất bản gốc, không phải bản game có thể tiếp tục chơi. Quay lại gameplay cần một bản sửa tương thích DB3/save8/sect1.

Beta v0.4.4 dùng database schema 2, nên không được ghi làm rollback có thể sửa dữ liệu schema 3. Checkpoint phải để deployment/source rollback chưa biết là `null` cho đến khi có deployment thật và bằng chứng tương thích.

Đóng gói phải giữ đúng access contract của môi trường: build Sites loại static access-check fixture và dùng server adapter xác minh danh tính; Beta phải giữ chính xác contract đã được quan sát trên origin Beta. Không dùng identity của môi trường QA cho deployment người chơi.

Chỉ sau khi A–G đều đạt mới tạo Preview, kiểm source/artifact, tạo và xác minh recovery tương thích, rồi chuyển Beta. Cần đóng các tab/PWA đang chạy khi phục hồi: đổi alias không dừng JavaScript đã tải trong các tab cũ.

## 3. Điều kiện không được thay thế bằng số lượng test

Node xanh, browser xanh, mô phỏng dài ngày hoặc trạng thái READY của nhà cung cấp không thay thế hai ngưỡng hiệu năng còn thiếu. Những kiểm tra viewport Chromium không được ghi thành nghiệm thu Android/iOS vật lý. Không lấy source của lượt trước làm bằng chứng cho commit mới nếu phần mã hoặc harness liên quan đã thay đổi.

Dữ liệu người chơi thật, main và STABLE không thuộc các thao tác đã thực hiện trong ứng viên này.
