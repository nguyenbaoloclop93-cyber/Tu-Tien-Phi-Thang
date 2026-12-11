# Hợp nhất lời văn bảy chương Phàm Giới

## Phạm vi và nguồn

Lô này tích hợp **140 đoạn chính tuyến đã tồn tại trên nhánh phát triển song song** vào source tương thích Site. Nó giữ nguyên 80 đoạn của bốn chương đầu, bao gồm bản Vạn Thú Cốc đã được kiểm tra tại nhánh hiện tại.

- BASE_SHA: `96b8ca5da6478d6d5e6e5f7d7682f432ba142e2c`.
- Nguồn bảy module nguyên byte: native `development/resume-master-r13`, commit `2c8a455dda7c9c590705b5efe3faf4eecd0487d6`. Các module này giống hệt tại tip song song R14 `3d6acadec1ccdb794aae5a289b6fc5d88e7d38c7`.
- Đối chiếu nhánh: `PARALLEL_NATIVE_BRANCH_AUDIT_R13_R14.json`, SHA256 `2d411f63d2ab9dc0a0fa603df0bf2b714f8826d953a05bc3ffde3428a40d40f7`. Hai nhánh có tổ tiên chung R12 `db0c07c5b408b8e5ef7af0ae5f424b360879821c`; không được thay toàn bộ cây source hiện tại bằng nhánh song song.
- Ở BASE_SHA, 28 mục legacy thuộc bảy chương chưa có `desc`, 112 mục chính tuyến mở rộng vẫn dùng mô tả cũ. Không mục nào đã mang đúng payload lời văn được tái sử dụng trong lô này. Các nhiệm vụ, mục tiêu và phần thưởng vốn đã hoạt động.

| Chương hiện hữu | Realm | Mục chính tuyến | Tổng thưởng canonical |
|---|---:|---:|---:|
| Xích Viêm Sơn Mạch | 4 | 20 | 716 linh thạch |
| Huyền Băng Cốc | 5 | 20 | 820 linh thạch |
| U Minh Cấm Địa | 6 | 20 | 924 linh thạch |
| Vô Tận Hải | 7 | 20 | 1.028 linh thạch |
| Thượng Cổ Chiến Trường | 8 | 20 | 1.132 linh thạch |
| Thiên Uyên | 9 | 20 | 1.236 linh thạch |
| Phi Thăng Đài | 10 | 20 | 1.340 linh thạch |

Giữ toàn bộ ID `v31.quest.04..10.01..04` và `master.quest.04..10.main.05..20`. Bốn mục legacy mỗi chương chỉ nhận `desc`; 16 mục mở rộng mỗi chương nhận `nameVi` và `desc`. Hai catalog chỉ thêm import và lớp ghép lời văn. Các view hiện hữu hiển thị dữ liệu này, không cần thay handler hoặc renderer.

## Bảo toàn và đối chiếu nội dung

Hash canonical của toàn bộ **550 hợp đồng nhiệm vụ sau khi bỏ hai trường trình bày** vẫn là `f6d8d9aef676da126262bcf46d8396e9626cfa1b24eaa95e8ed812906d8a397d`. Tất cả 410 record ngoài phạm vi lô, 80 chính tuyến đã biên tập trước đó và 200 NPC/hội thoại giữ nguyên. Không đổi nhiệm vụ phụ, giá, điều kiện mở khóa, mục tiêu, số lượng, thưởng, receipt hoặc endpoint chương `.20`.

Kiểm tra tham chiếu bao phủ cả 140 ID: tên NPC/địa điểm/đối thủ, số lượng hai hoặc ba đối thủ và điều kiện hai khảo nghiệm mỗi chương khớp catalog. Đọc ngữ nghĩa lấy mẫu 4/20 mục ở mỗi chương mới; hai tên dễ gây hiểu nhầm cũng được kiểm riêng. `snowstoat` mang tên hiển thị **Bạch Tuyết Điêu**, nhưng mô tả canonical là chồn tuyết; lời văn giữ đúng loài đó. `cloudwarden`/Vệ Binh Vân Ngọc có giáp tự kết lại trong mô tả canonical; chi tiết này đã có trong nguồn.

## Giữ golden lịch sử

Fixture mới chụp source BASE_SHA trước khi tích hợp. Helper mới xác minh chính xác payload 140 mục, toàn bộ 550 mechanics, 410 record ngoài phạm vi, 80 mục cũ và 200 NPC **trước khi** chiếu 140 mục về bản lời văn cũ để chạy golden lịch sử.

Chỉ mở rộng adapter kiểm thử của Valley. Chuỗi kiểm tra Mountain → Forest → Village và các kiểm thử chân dung/kho ghim dùng lại adapter này. Không đổi một byte fixture/golden lịch sử nào. Một subset bị đổi mục tiêu, thưởng hoặc lời văn cũng bị từ chối trước khi chiếu; không dùng phép chuẩn hóa để che thay đổi gameplay.

## Kiểm chứng và giới hạn

- 26/26 kiểm thử trọng điểm đạt; gồm 140 ID, render thực tế của hai panel, toàn bộ 7×20 lần nhận thưởng, `.04` chưa kết chương, `.20` kết chương và từ chối nhận lại.
- 14 lần gọi controller UI thật được so toàn trạng thái với handler trực tiếp tương ứng. Đây là fixture Node hợp lệ dùng tiến độ điều kiện được cấp sẵn; không phải chứng cứ chơi tự nhiên hoặc giao dịch IndexedDB trong browser.
- 118/118 kiểm thử bị ảnh hưởng đạt, đã bao gồm 26 ca trọng điểm. Bao phủ bốn chương cũ, ghim nhiệm vụ/bản đồ, ba chân dung NPC, hai hình địa điểm, Hydra và campaign.
- Kết quả lint và hash file/log được ghi trong báo cáo QA cùng thư mục. Không chạy lại full suite hoặc build Worker ở component; parent điều phối QA tích hợp và metadata/cache.
- Chưa kiểm browser cho source đã hợp nhất. Báo cáo browser 132/137 ca của nhánh song song chỉ có giá trị đối với source riêng của nhánh đó; không gán cho component này.

Không mang theo audio, VFX, receipt đột phá, preview config hoặc báo cáo release từ nhánh song song. Không tạo asset mới. SaveVersion8, DB3, main/Beta/STABLE và Site đang vận hành không bị thay đổi bởi lô này. 220 chính tuyến hiện có lời văn ở source sau tích hợp; điều đó không chứng nhận hoàn thành toàn bộ 400 feature hoặc toàn bộ dự án.
