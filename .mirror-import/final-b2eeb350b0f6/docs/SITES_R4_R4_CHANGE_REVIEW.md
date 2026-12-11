# Site-compatible R4 — thay đổi và điều kiện phát hành

Ứng viên `0.4.27-site-r4-r4` tiếp tục từ source R3
`050db89d6a1aa706c4e8124d13b5f7376e2ef5b0`. Đây là lô sửa runtime
trên catalog Site hiện hữu; chưa phải chứng nhận hoàn tất toàn bộ Master R4.

## Hành vi đã sửa

| Nhóm | Lỗi tái hiện | Hành vi sau sửa |
| --- | --- | --- |
| Bản ghi tu luyện | Writer/reader không chấp nhận khóa critical Master hợp lệ do chính engine phát ra | Reader và writer cùng nhận khóa Master đúng giới hạn; giữ nguyên RNG, tốc độ và giới hạn |
| Trang bị trong bộ lưu | Sell, salvage, fuse, quick fuse hoặc donor inherit có thể tiêu thụ UID của bộ không đang mặc | Các thao tác tiêu hủy/cho nguyên liệu loại trừ UID được bất kỳ preset nào giữ; vẫn cho nâng cấp vật được giữ |
| Triệu hồi | Skill có thể trả MP, tài nguyên và cooldown trước khi phát hiện hết chỗ | Kiểm tra và giữ chỗ trước debit; giải phóng reservation khi từ chối; tuân thủ cap8 summon và cap20 mỗi phía |
| Nhiệm vụ ngày/tuần | Đổi ngày theo UTC, credit cả thời gian không tu luyện và render có thể mutate state | Chu kỳ UTC+7; nhận thời gian tu luyện thực tế, carry phần giây và chống overlap; render trên bản sao |
| Áp dụng bộ Dao | Bộ có UID bị thiếu có thể được áp dụng một phần | Preflight toàn bộ bộ; thiếu hoặc không tương thích thì từ chối trước state/receipt write |
| Bộ trang bị 38 ô | Character38 ô hợp lệ nhưng lưu thành preset vượt bound30 của reader | Bound dùng catalog SLOTS hiện có38; các kiểm tra slot, UID, kiểu dữ liệu giữ nguyên |

Save V8, DB3, OPT6, catalog ID và công thức kinh tế không đổi. Nhiệm vụ có
marker tùy chọn `missions.clock.policy = "utc+7"`; raw read và import preview
không tự chuyển trạng thái. Policy không hiểu bị từ chối để tránh chọn nhầm
bản backup cũ.

## Bằng chứng hiện có

- Node integration: **880/880 PASS**, không fail, skip, cancel hoặc todo.
- Lint: **275 module JavaScript**, **1.164 relative import** hợp lệ.
- Build: **1.258 local references**, **612 runtime files**.
- Generated Worker: **8.094 checks PASS**; đây là gọi Worker cục bộ, chưa là
  browser hoặc production verification.
- Chromium thực tế: **106/106 PASS** trên QA source `58f191e`, runtime
  giống `82b8fcf`;612 tệp giữ cùng digest đầu/cuối,611 tệp manifest tải HTTP
  đúng hash. Lượt đầu105/106 được giữ riêng; đã sửa chờ DOM của harness,
  vẫn kiểm thưởng đúng10 linh thạch, không đổi gameplay để làm bài kiểm tra đạt.
- **377 SVG và 46 WebP** được giữ nguyên trong lô này; boss portrait mới
  được phát triển riêng cho R5.

Chi tiết, hash log và component commits ở
`master-v32/SITE_R4_R4_INTEGRATION_QA.json`. Các báo cáo semantic giữ nguyên
SOURCE_SHA ban đầu. Toàn bộ400 ID/20 gói đã được phân loại; việc phân loại
không tự chứng nhận acceptance hoặc chất lượng nội dung đã hoàn tất.

## Phát hành và khôi phục

Chưa thay đổi GitHub main, native Site main, Beta, STABLE hoặc Site version13.
Registry của skill Tu Tiên DevOps gọi chính URL Site hiện hữu là
“Sites STABLE riêng”, trong khi lệnh người dùng vừa cho cập nhật Site vừa
bảo toàn STABLE. Native save-version còn yêu cầu HEAD của configured main.
Cần làm rõ đúng ngoại lệ đích này sau khi có ứng viên và browser QA đầy đủ;
không cần hỏi lại phạm vi phát triển, commit hoặc push development.

Giữ source R4 đã kiểm thử làm bản khôi phục tương thích cho ứng viên R5
không thêm trường save. Sau khi có state mới, bản khôi phục phải giữ hỗ trợ
story2, Master cultivation records, preset38 ô và mission UTC+7. Không
coi version13/R3 là code-only rollback an toàn chỉ vì cùng nhãn Save V8.
Không xóa refs hoặc reset tiến độ để ép bản lưu về reader cũ. Các phiên bản
và backup lịch sử tiếp tục được bảo toàn.

## Giới hạn còn lại

Natural progression và cân bằng dài hạn chưa được chứng minh bằng các
fixture có sẵn điều kiện. Số lượng quest/NPC không chứng minh mỗi nội dung
đã được biên soạn riêng. Các mục thiếu policy, xung đột đặc tả, map lịch sử
A–F/200/300 chưa đầy đủ, artwork còn thiếu và browser Vercel được bảo vệ vẫn
giữ trạng thái riêng; không gán PASS từ kết quả lô này.
