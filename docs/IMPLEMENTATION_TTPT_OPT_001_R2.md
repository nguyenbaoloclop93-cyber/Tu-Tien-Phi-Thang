# V0.4.5 — Căn Cơ Vững Đạo: implementation và điều kiện phát hành

Mã triển khai thuộc `TTPT-OPT-001-R2`, trên nhánh `feature/ttpt-opt-001-v045`. Chủ dự án đã cho phép lập trình, commit, CI, checkpoint, xuất nguồn, Preview và Beta khi toàn bộ gate đạt, không còn P0/P1. Không cần phê duyệt lại trong phạm vi này. Việc triển khai tính năng không đồng nghĩa bản Beta đã được phát hành.

## Nguồn và giới hạn

Nền consolidated-source được đối chiếu là `4db4f86f3261aa415ee85cc86cc56747de86bb94`, tree `8b13283176297d0f3b243f452556585bee6a66df`. Runtime nền tương ứng V0.4.4-alpha.1 ở `e8d55847901d47d1b8a22caa79dd65c05a338165`; khác biệt consolidated là hồ sơ phát hành. Bản zip phục hồi có SHA-256 `f251f8ddc8e6527bb88df0fa327fd286d3f408fe4c09cc442ba752c241a7b34a`.

Mọi fixture, browser context, mô phỏng và stress đều dùng dữ liệu giả lập. Không sửa `main`, không cập nhật Sites STABLE, không xóa dữ liệu người chơi, không mở dịch vụ hoặc cấp build trả phí. Git auto-deploy vẫn tắt; workflow QA không có lệnh triển khai. Đích được phép sau khi đủ gate là project Beta hiện hữu tại `https://tu-tien-phi-thang-beta.vercel.app/`.

## Mười lăm nhóm đã có mã triển khai

| Nhóm | Hành vi triển khai | Điểm cần giữ khi kiểm thử |
|---|---|---|
| OPT-01 | Tu luyện, ETA, nguồn tốc độ, căn cơ, đạo tâm và checklist đột phá dùng thông tin thực của engine. | Giữ tu vi dư; chọn đúng đan/phẩm; thất bại theo RNG vẫn trả phí đúng luật. |
| OPT-02 | Dùng chung engine cho chiến đấu, Boss, kỹ năng và tự động; kết quả có bảy nguồn sát thương tách biệt. | Tổng sát thương nguồn bằng sát thương thực, gồm DoT; giữ giới hạn sức mạnh và bản battle cũ. |
| OPT-03 | Lọc, so sánh bộ đồ, phân trang và thao tác hàng loạt có bảo vệ; tự động nâng/giải đồ qua API gốc. | Không phân giải đồ đang mặc, khóa, yêu thích, preset, có cải tiến hoặc tài sản được bảo vệ. |
| OPT-04 | 24 AUTO thật, cài điều kiện và mục tiêu riêng; tác vụ rủi ro mặc định tắt. | Chỉ chạy tác vụ đã chọn; mỗi thao tác có kiểm tra trước và sau trên bản nháp. |
| OPT-05 | Một ngân sách chung, dự trữ tiền/vật liệu/đột phá, trọng số chiến lược, hạn mức ngày và giới hạn từng tác vụ. | Không âm tiền, vượt ngân sách, dùng vật liệu bảo vệ hoặc cấp thưởng trùng. |
| OPT-06 | Tính tu vi ngoại tuyến bằng số nguyên theo lô, giữ RNG; UI tải theo trang, snapshot chỉ số trong một render; lịch sử có giới hạn; giảm ghi thụ động. | So với V0.4.4 bằng oracle thực. Mục tiêu hiệu năng là gate riêng, không tự suy PASS từ tối ưu đã viết. |
| OPT-07 | Ghi current/backup/revision/receipt/preserved trong strict transaction; lỗi hủy toàn bộ thao tác. | Promise chỉ thành công sau commit; bản gốc migration và bản bị thay khi recovery được giữ. |
| OPT-08 | Quản lý dữ liệu, xem trước nhập, nhập thành ô mới, xuất raw đầy đủ, xem sức khỏe bản lưu và khôi phục có xác nhận. | Không ghi đè ô gốc; future version không fallback để ghi bản cũ; reader khẩn cấp độc lập. |
| OPT-09 | Một writer mỗi nhân vật, lease có owner/nonce/epoch, takeover và reload handoff. | Tab khác chỉ xem; callback cũ bị chặn ngay trong transaction, kể cả không có BroadcastChannel. |
| OPT-10 | Thiên Đạo UI 2.0 trên 26 route, ngọc/xanh-vàng, desktop/mobile, chế độ sáng/tối, giảm chuyển động và ba mức hiển thị. | Giữ các nút điều khiển thật, nội dung tài nguyên thật, khả năng đọc và nhập trên 320–1366 px. |
| OPT-11 | Động Phủ: bốn công trình, mỗi công trình tối đa mười cấp, khóa theo cảnh giới và bonus giới hạn. | Tu luyện tối đa5%, HP/DEF tối đa3%, linh lực tối đa5%; vẫn nằm trong tổng cap mở rộng. |
| OPT-12 | Thiên Cơ: scheduler5 giây, sáu chiến lược, dự toán ngân sách, lượt chạy và lý do dừng; offline cần opt-in. | Thống nhất thứ tự/chi phí online và offline; không để auto cũ tiêu tiền ngoài ngân sách. |
| OPT-13 | Nhật ký ngày/tuần/tháng từ các thay đổi thực; tối đa120 sự kiện và90 bucket ngày. | Ghi đúng mốc ngày UTC+7, không tạo tài nguyên hay receipt từ thao tác xem. |
| OPT-14 | Sáu loại Cơ Duyên, tối đa ba lựa chọn ngày; kết quả theo seed và ngày. | Reload hoặc nhập bản sao không đổi lại lựa chọn; mỗi lựa chọn chỉ nhận một lần. |
| OPT-15 | Vấn Đạo Tháp100 tầng, thử thách/Boss mỗi mười tầng, dùng engine chiến đấu thật. | Thưởng lần đầu theo receipt; nếu túi/tiền chạm giới hạn thì giữ chiến thắng chờ nhận, không mất thưởng. |

Các cap cũ được giữ: cộng hưởng25%, tổng mở rộng45%, synergy12%, ATK linh thú16% của chủ, khôi lỗi24%, hấp thụ của hộ vệ40%. Đây là giới hạn trên, không phải mức cộng cố định cho mọi nhân vật.

## Hai mươi bốn chức năng tự động

| Mã | Chức năng | Mặc định của tác vụ |
|---|---|---|
| AUTO-01 | Tu luyện theo chế độ đã chọn | Bật |
| AUTO-02 | Đột phá khi đủ điều kiện và cơ hội tối thiểu | Tắt |
| AUTO-03 | Tĩnh tâm tới mục tiêu | Tắt |
| AUTO-04 | Rèn căn cơ | Tắt |
| AUTO-05 | Dùng đan tu luyện | Tắt |
| AUTO-06 | Hồi HP theo ngưỡng | Tắt |
| AUTO-07 | Hồi linh lực theo ngưỡng | Tắt |
| AUTO-08 | Săn quái theo khu vực và số trận ngày | Tắt |
| AUTO-09 | Khiêu chiến Boss được chỉ định rõ | Tắt |
| AUTO-10 | Phái linh thú thám hiểm | Tắt |
| AUTO-11 | Thu hoạch hoạt động hoàn tất | Bật |
| AUTO-12 | Nhận nhiệm vụ hoàn tất | Bật |
| AUTO-13 | Nhận thành tựu hoàn tất | Bật |
| AUTO-14 | Nhận thưởng đồ giám | Bật |
| AUTO-15 | Cường hóa đồ đang mặc | Tắt |
| AUTO-16 | Tinh luyện đồ đang mặc | Tắt |
| AUTO-17 | Phân giải đồ dư qua bộ lọc bảo vệ | Tắt |
| AUTO-18 | Nâng pháp bảo | Tắt |
| AUTO-19 | Cho linh thú ăn | Tắt |
| AUTO-20 | Nâng kỹ năng linh thú | Tắt |
| AUTO-21 | Tiếp năng khôi lỗi | Tắt |
| AUTO-22 | Huấn luyện khôi lỗi | Tắt |
| AUTO-23 | Nâng trận pháp | Tắt |
| AUTO-24 | Mua vật tư trong danh sách cho phép | Tắt |

Bộ điều phối tổng mặc định **tắt**. Năm tác vụ được chọn sẵn không tự chạy trước khi người chơi bật bộ điều phối. Offline có quyền bật riêng. Mua vật tư chỉ chấp nhận danh sách thiết yếu đã định nghĩa; không có mua bằng tiền thật hoặc tự mua vật phẩm lạ.

Khi Thiên Cơ bật, các chế độ cũ có thể chi tiền/vật liệu bị nhường quyền để tránh vượt ngân sách. UI có chú thích và liên kết về Thiên Cơ; preferences cũ vẫn được giữ. Kỹ năng, rút lui và các hoạt động tự luyện miễn phí còn phù hợp vẫn hoạt động theo luật riêng.

## Sáu chiến lược

Đây là trọng số phân bổ hạn mức, cùng chịu dự trữ và hạn mức tổng của người chơi.

| Chiến lược | Tu luyện | Chiến đấu | Trang bị | Đồng hành | Phần giữ lại |
|---|---:|---:|---:|---:|---:|
| Chuyên tu | 80 | 5 | 5 | 5 | 5 |
| Chiến đấu | 15 | 50 | 20 | 10 | 5 |
| Tích lũy | 20 | 15 | 5 | 5 | 55 |
| Đồng hành | 15 | 10 | 10 | 60 | 5 |
| Cân bằng | 30 | 20 | 20 | 20 | 10 |
| Tùy chỉnh, giá trị khởi tạo | 20 | 20 | 20 | 20 | 20 |

Tùy chỉnh yêu cầu tổng bằng100. Chọn chiến lược không tự cho phép một hành động đang tắt và không hạ mức cơ hội đột phá người chơi đã chọn.

## Dữ liệu và cập nhật

`saveVersion` vẫn là8. Trường `optimization.version:1` là phần mở rộng tùy chọn. IndexedDB schema3 độc lập với phiên bản save; việc tăng schema giúp code cũ không tiếp tục ghi qua một writer không biết fencing. Không được rollback bằng cách xóa/hạ schema database.

`/recovery.html` dùng reader chỉ đọc độc lập, xuất cả envelope, current, backup, preserved và receipts; có thể đọc future schema/save để cứu bản gốc. Phương án phục hồi chi tiết ở `RECOVERY_OPT_STORAGE.md`.

PWA dùng hash nội dung và recipe worker để phân biệt cache. Bản thay thế chờ tới khi các tab cũ đóng, tránh ghép lazy UI mới với engine đang chạy cũ. Install thất bại chỉ xóa cache mới, không xóa cache đang hoạt động. Chỉ tài nguyên tĩnh được cache; trang vào game vẫn xác minh truy cập bằng mạng theo hợp đồng hiện hữu.

## Lỗi đã xử lý và kiểm chứng

| Phát hiện | Mức | Cách sửa và kiểm chứng |
|---|---|---|
| Reload cùng tab có thể mất quyền ghi trong30 giây | P1 | Proof handoff đồng bộ; rotate owner/nonce/epoch; sáu tình huống browser, gồm copied/stale proof. |
| Nhập thành ID mới có thể đổi lượt Cơ Duyên | P1 | Seed lựa chọn dựa seed nhân vật + ngày; giữ nguyên receipt và nguồn nhập. |
| Thưởng/chi tiêu tự động có thể tạo state vượt giới hạn sau thao tác | P1 | Draft + full postcondition trước reconcile; lỗi không chạm nhân vật gốc, wallet/item cap được giữ. |
| Auto cũ có thể đi ngoài ngân sách chung | P1 | Chặn đúng đường chi phí legacy khi manager hoạt động; preferences vẫn giữ. |
| AUTO-02 quên đan hỗ trợ tùy chọn trong báo giá | P1 | Quote và dự trữ dựa viên thực được chọn `grade>0`, gồm minGrade;20 regression mới, trước sửa13 ca thất bại. |
| PWA có thể đổi cache giữa phiên có lazy UI | P1 | Không ép skipWaiting; thử hai tab, lazy module, close/reopen và install thất bại trên Chromium thật. |
| Thiết lập auto cũ có thể gây hiểu nhầm khi Thiên Cơ bật | P2 | Chú thích có điều kiện tại các trang bị ảnh hưởng; không thay lựa chọn đã lưu. |

Không có P0/P1 đang mở được biết sau review độc lập. Đây là kết luận trong phạm vi mã và tình huống đã kiểm; CI trên commit cuối vẫn là điều kiện bắt buộc.

## Gate và bằng chứng

`player-beta-ci.yml` chạy unit, build, browser, migration/storage20.000 commits, kiểm tra click, PWA update, mô phỏng economy cũ, sáu shard natural đủ60 ca ×1.095 ngày và matrix24 offline có manager bật. `qa/verify-opt-ci.mjs` kiểm đúng release SHA, runtime hash,60 case duy nhất, tám checkpoint và24 offline case từ artifact thật.

`qa/opt-performance-gate.mjs` bắt buộc so sánh các mục tiêu R2 sau [điều chỉnh được chủ dự án yêu cầu ngày 10/12/2026](qa/opt-r2-boot-heap/acceptance-adjustment-20261210.json): mở game20%, ngoại tuyến40%, trang nặng40%, whole retained JS heap20%, ghi save dư50%, click60%. Metric thiếu hoặc chưa đạt giữ trạng tháiHOLD và trả exit1. Không thay mục tiêu bộ nhớ bằng số DOM node, không lấy lượng assertion làm số kịch bản, không coi chỉ số trên Node là đo thiết bị di động.

Mã nguồn được đóng gói từ Git commit trong CI, có `SOURCE_SHA.txt` và SHA-256 của zip. Checkpointv2 và báo cáo kết quả được lưu ở commit hồ sơ tiếp theo để trỏ đúng candidate SHA mà không tự tham chiếu vô hạn. Drive mirror bổ sung bị auto-review từ chối trong phiên này; checkpoint vẫn được giữ trong Git đã được chủ dự án cho phép.

## Giới hạn phải công bố

Chromium desktop và mobile emulation đã có runner; chưa có kiểm chứng trực tiếp Android/iOS vật lý hoặc Safari/Firefox. Natural matrix là workload60 giây chủ động mỗi ngày cộng thao tác chuẩn bị/thu thập bằng API, không phải mọi kiểu chơi. Bốn build được luân phiên qua60 ca, không phải ma trận đầy đủ mọi build × độ khó × chiến lược. Không ép hạ ngưỡng rủi ro để mọi ca phải đạt600.

Kết quả local trước patch cuối cho thấy bậc trung vị dừng trong khi tiền tiếp tục tích lũy, phần lớn do ngưỡng cơ hội50% của workload. Đây là giới hạn về pacing cần tiếp tục theo dõi; không tuyên bố đã chứng minh cân bằng toàn bộ endgame hoặc con đường khôi lỗi tự nhiên. Kết quả cuối phải được đọc từ CI đúng SHA; không chuyển bằng chứng của runtime cũ sang runtime mới.
