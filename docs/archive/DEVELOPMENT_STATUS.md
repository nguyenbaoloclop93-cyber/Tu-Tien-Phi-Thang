# Tu Tiên Phi Thăng · Điểm tiếp tục

## V0.4.1-rc.3 · DEVELOPMENT CANDIDATE, NOT RELEASED (09/12/2026)
G4: validated recipe availability and merchant purchases; required pill formula source standardized to Thương hội; actual profession/tool/crafting/claim-once and save-load tests. Natural full-life economy simulation remains unverified.
G5: per-slice offline progress and receipt in the same storage transaction, crash recovery, one user-facing report, 8h equivalence and same-timestamp checks.
G6: Healer/Support do not act while stunned or frozen, action guard now 300–1200 for multi-enemy teams while retaining 90s timeout.
G7: RC3 labeling, version consistency, PWA cache key, six display-only speed options. No schema change (saveVersion 5).
G4–G7 are DEVELOPER-VERIFIED by Node tests/CI only; browser, multi-real-account, physical PWA, full natural economy and independent QA are NOT VERIFIED.
No deploy, no stable promotion and no merge into main. GitHub development branch: development/v0.4.1-g4. Production remains V0.4.0 STABLE.



## V0.4.1-dev.2 · 09/12/2026 · M01
Tiếp tục từ dev.1 (5ee66c7). Chi phí tu vi theo cảnh giới, kỳ và cấp; bảo hiểm +2 điểm mỗi lần trượt, tối đa 20; giá trị đan theo phẩm. Có kiểm tra đan khóa/phế, dự trữ, số lần thất bại, mốc dừng. Giữ lược đồ 5 và giao dịch IndexedDB. Có nguồn mua đan trước mốc bắt buộc. Build 66 tài nguyên; 95/95 Node. Đã chạy 96 ca vắng mặt qua advance (8 thời hạn, 6 độ khó, 2 build), và 144 lượt mô phỏng theo sự kiện tới đỉnh (12 seed). Sau hiệu chỉnh ×1,171, trung vị Bình Thường: 2.905,35 giờ build thường; 2.199,32 giờ build tối ưu thử nghiệm. Mô phỏng theo sự kiện cấp đủ đan và phí, dùng kỳ vọng bạo kích, không đo thời gian kiếm nguyên liệu.

Điểm tiếp tục: QA trên trình duyệt cho thiết lập tự động mới, kiểm tốc độ thực chiến và thu nhập đan theo hành trình khi tích hợp M02/M03. Đối chiếu M02 với 02_INVENTORY khi tiếp tục. QA độc lập, kiểm tra trực tiếp trên thiết bị và nghiệm thu RC còn mở. CURRENT và Sites vẫn chỉ V0.4.0 STABLE.


## V0.4.1-dev.1 · M01
601 vị trí gồm Phàm Nhân và 10 đại cảnh giới × 60 cấp. Schema 5 giữ stage làm khóa mở nội dung cũ; bốn kỳ cũ vào cấp 1/11/21/31, nhân vật đã đạt stage 40 giữ đỉnh cấp 60. Tu vi và tài sản giữ nguyên. Bản gốc trước migration theo giao dịch IndexedDB hiện có. 54 bước nội kỳ miễn phí và chắc chắn. Build 65 tài nguyên, Node 93/93. Bước tiếp: dev.2 thay chi phí, đan và xác suất cũ, chạy mô phỏng cân bằng. Chưa nghiệm thu tích hợp.


## V0.4.0-rc.1 · Nghiệm thu bản ứng viên

Build đạt, 90/90 ca Node và 47/47 kiểm tra Chrome đạt. Migration RC3 so sánh từng trường, giữ nguyên cả hai bản gốc. Xem [báo cáo nghiệm thu](docs/BAO_CAO_V0.4.0.md) và [mô phỏng cân bằng](docs/CAN_BANG_V0.4.0.md). Đối chiếu phiên bản triển khai và SHA-256 của ZIP trong 00_CONTROL/CURRENT.json trước khi tiếp tục. Còn mở là thử trên thiết bị thật và hai tài khoản ChatGPT thật.

## V0.4.0 RC1 · Giao dịch và cân bằng

90/90 ca Node, 46 kiểm tra Chrome và build Worker đạt. Đã bổ sung ca từ chối giao dịch, túi đầy, hoàn trả đan văn, chặn chồng phiên tĩnh tâm và giới hạn danh tiếng. Đã chạy 35 kịch bản vắng mặt và 5 chuỗi 90 ngày. Điểm tiếp tục là kiểm tra hai danh tính trên Chrome, đóng gói cùng commit, triển khai Sites và xác nhận ZIP trên Drive.

## V0.4.0 · D–F · Tài nguyên và thương hội

Đã tích hợp bách nghệ, nguồn 11 vùng, thương hội NPC, đơn hàng, đặt cọc và quyết toán vào đồng hồ sự kiện. 83 ca Node đạt. Kiểm tra nguồn cạn/hồi, cây, trứng, bí vật, khảm, khí linh, đấu giá và tự động ngoại tuyến. Tiếp theo: nối các màn hình, thử thao tác trong Chrome, kiểm tài khoản và nghiệm thu.

## V0.4.0 · B–C · Sản xuất và khí đạo

Đã thêm danh mục, đặt trước vật tư, hủy/hoàn, tạm dừng, nhận mẻ, đan độc, lô/hỏa, trang bị chế tạo, khảm và bản mệnh. 75 ca Node đạt, kiểm thử riêng cho khí linh và giao diện còn mở. Tiếp theo: linh điền, thu thập, bách nghệ và thương hội NPC.

## V0.4.0 · A · Tiếp nhận và chuyển bản lưu

Đối chiếu bản RC3, lưu prompt tối ưu do tác giả cung cấp và fixture thật. Thêm chuyển đổi lược đồ 3 → 4 trên bản sao, giữ 8 nghề độc lập và lựa chọn cũ. 73 ca Node đạt. Tiếp theo: danh mục và hàng đợi có đặt trước, kiểm tra nhận một lần.

## V0.3.0-rc.3 · Tu luyện liên tục

71/71 ca Node và 42/42 ca Chrome cục bộ đạt trong lượt nâng cấp từ IndexedDB 1. Đã xác minh hai bản của nhân vật RC2 giữ nguyên từng trường, thẻ cũ bị chặn ghi, nhập JSON từ bản dự phòng qua giao diện, mở lại đúng nhân vật và cài đặt. Đã sửa lỗi mở trực tiếp màn hình Tu luyện khi nhân vật chưa tải xong. Đã kiểm tra 13 màn hình ở 320, 390, 768 và 1366 px. C07 nghiệm thu PWA trên Android/iOS vật lý còn mở.

## V0.3.0-rc.2 · Kiểm tra đăng nhập và vòng đời bản lưu

66/66 ca Node và 38/38 ca Chrome cục bộ đạt. Đã kiểm lại migration, nhánh tu đạo, chiến đấu, tiến trình ngoại tuyến, bố cục, ghi đồng thời và phục hồi. Đã thử lưu khi máy chủ dừng, mở lại bị khóa, khôi phục mạng rồi vào đúng nhân vật. Đã thử khi lược đồ ô lưu mới hơn, việc ghi thất bại và nút đăng xuất giữ nguyên phiên. Luồng xác nhận ghi thành công và thông báo đăng xuất giữa hai thẻ cũng đã đạt. Lược đồ 3, dữ liệu lưu trên thiết bị. Mục kiểm Android/iOS vật lý vẫn mở.

## Mốc RC1 · 08/12/2026

Bản V0.3.0-rc.1 đang ở giai đoạn F, trạng thái In Development. Điểm khởi đầu V0.2 là 508f0e4. Các mốc lưu V0.3 gồm b9a6952 (fixture và prompt), 1562b0c (migration), c390db6 (mô phỏng), 0331973 (giao diện) và 96039bd (ngộ đạo, tự động, đối chiếu bản cũ).

64/64 ca Node và 34/34 ca Chrome đạt. Đã xác minh PWA hoạt động sau khi tắt máy chủ. 1.104 trận đối chiếu trường phái và phối hợp kỹ năng. Phép thử còn mở C07 nằm trong TASKS.md. Báo cáo chi tiết ở docs/BAO_CAO_V0.3.0.md. Các phần bên dưới là nhật ký theo từng mốc.

Cập nhật ngày 08/12/2026, giờ Việt Nam. Bản ổn định gần nhất là V0.1.0 Khởi Nguyên, commit 88ed459. V0.2.0 Bước Vào Tu Chân đang phát triển trên cùng dự án.

## Lịch sử · Điểm lưu nền 442b787
Đã khôi phục nguyên checkout và viết tiếp trên 88ed459. Đã có dữ liệu thế giới, kỹ năng, chiến thuật, trang bị, thương nhân, pháp bảo, đan dược, phần thưởng, săn tự động, giải quyết ngoại tuyến, bảng tổng quan và thành tựu. Bộ Node đã đạt 38/38. Module và đường dẫn chi tiết trong ARCHITECTURE.md và TASKS.md.

Lược đồ nhân vật chuyển 1 → 2, bổ sung journey. Giữ định danh nhân vật, IndexedDB và nguyên bản trước chuyển đổi. Trận đang đánh theo V0.1.0 vẫn chạy bằng cơ chế cũ đến khi xong. Phần hiển thị tốc độ trận trực tiếp và kiểm thử trình duyệt phiên bản mới đang được thực hiện. Vấn đề đan tự dùng ở ngưỡng 100% khi HP đầy đã sửa. Chưa xác nhận ngoại tuyến và điện thoại cho build V0.2.0 tại điểm lưu này.

Bước kế tiếp là hoàn thiện tốc độ trình diễn, chạy kiểm thử trên IndexedDB và trình duyệt thật, xử lý tràn ngang nếu có, kiểm tra PWA khi tắt máy chủ, rồi ghi kết quả và đóng gói.

## Điểm lưu sau kiểm thử tích hợp

Ngày 08/12/2026. Tốc độ trình diễn trực tiếp, dừng hiển thị và phát lại đã hoàn thành. Phần chọn trong biểu mẫu đồng bộ đúng với dữ liệu và các mục chi tiết giữ trạng thái đang mở. Đã sửa thống kê trận đơn ngoại tuyến và bổ sung hồi quy. 39/39 kiểm thử Node, 21/21 phép thử trong Chrome. Bao gồm 20 giao dịch đồng thời, hai tab thật cùng thu hoạch; migration từ fixture V0.1.0 đang đánh; mua, trang bị, nhận thưởng, tải lại và tự dừng phiên săn. Đo 12 màn hình ở 320, 390, 768 và 1366 px đều đạt. Bước kế là tải lại game khi đã dừng máy chủ, rà soát gói nguồn và triển khai lên cùng Site.


## Trạng thái hiện hành · 08/12/2026

V0.2.0 có thể chơi từ tạo nhân vật đến săn, thu hoạch, phát triển trang bị và nhận thành tựu. Lược đồ nhân vật 2, bộ cache giao diện r4. Bổ sung di vật Boss ẩn có công dụng, chặn mua bán di vật và hiển thị thông báo theo sự kiện mới. Đã thử trực tiếp bằng nhân vật QA sau khi tắt máy chủ. **40/40** kiểm thử Node và **21/21** phép thử trình duyệt đạt ở bản cuối. Kiểm tra thêm 3.200 trận trong 16 phiên ngoại tuyến đủ giới hạn. Chưa ghi nhận lỗi nghiêm trọng trong các ca đã chạy. Xem docs/BAO_CAO_V0.2.0.md cho bằng chứng, giới hạn và số liệu.

Điểm chưa nghiệm thu là cài đặt và chơi trên Android/iOS vật lý, gồm đóng/mở PWA sau khi hệ điều hành thu hồi tiến trình. Trạng thái phiên bản vẫn là In Development. Bước kỹ thuật kế tiếp là chạy kịch bản thiết bị trong báo cáo với bản sao JSON. Các nội dung V0.3 trở đi nằm trong ROADMAP.md. Kho chỉ lưu dữ liệu thử tổng hợp, không chứa nhân vật cá nhân của người chơi.


### Bàn giao bản đang chạy

Sites xác nhận phiên triển khai appgdep_6b171c4d96a881919737cb2ffa7f227e thành công tại https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site. Bản Sites số 2 dùng mã 348675130cca850593ec282ab54975b11558edee. Quyền truy cập đã có trên Site được duy trì. Bộ thử trình duyệt chạy trên bản phục vụ từ cùng mã nguồn. Trình duyệt kiểm thử không mở lại được URL máy chủ Sites sau khi triển khai (net::ERR_FAILED). Cần đối chiếu URL trên điện thoại vật lý khi chạy B10. Bản bàn giao chỉ bổ sung kết quả và trạng thái vào tài liệu sau mốc này.

## V0.3.0 · Điểm khởi đầu
Đã đối chiếu bản nguồn 508f0e4 và kiểm tra lại 40/40 ca V0.2.0. Mốc khôi phục 508f0e4. Bắt đầu giai đoạn A với fixture thật được tạo bằng bản engine trước cập nhật. Mục tiêu là giữ nguyên ô lưu 2, bổ sung hệ phát triển ở schema 3 và giữ snapshot của trận cũ.

A · Migration 2 → 3 bổ sung nhánh dao. Đạt 41/41 kiểm thử. Fixture giữ từng trường và snapshot trận cũ. Điểm tiếp tục C02.

B–E · 10 trường phái, 100 công pháp, 60 thần thông, thể chất và cây thiên phú đã nối với mô phỏng. Đã chạy 53 ca. Giai đoạn F đang xây giao diện và đối chiếu lại trên trình duyệt.


F · Tàng Kinh Các, mười mục Tu đạo, xác nhận chi phí, cấu hình và 13 màn hình chính đã tích hợp. Đạt 53 ca Node và 32 ca Chrome hai thẻ (320/390/768/1366 px). Điểm tiếp tục là kiểm thử dài hạn, kiểm tra ngoại tuyến thực và đối chiếu nghiệm thu.

Kết quả phát hành ứng viên V0.3.0-rc.1 ngày 08/12/2026. Sites xác nhận succeeded cho mã nguồn 624b44e, phiên appgdep_6b1763a2b27c8191901049c31067bb99. URL và quyền truy cập riêng hiện có được giữ nguyên. Trình duyệt mở được trang đăng nhập. Còn C07 trên điện thoại thật.

## Checkpoint V0.4.0-rc.1 · G
Đã nối giao diện Bách Nghệ, Thương hội, danh tính tài khoản và bản lưu v4. Lần chạy Chrome trước đạt 45 kiểm tra. Đang kiểm lại giao dịch lỗi và cân bằng nhiều phiên trước khi phát hành.
