# Nhật ký thay đổi

## Chiến Đấu Vô Hạn – Vạn Vật Khai Linh · Bản phát triển

- Điều khiển thủ công dùng lịch lượt, linh lực và hồi chiêu của cùng engine chiến đấu. Có thể đổi đồng hành thường tại mốc lượt và lưu đội hình cho trận kế tiếp khi trận đang dùng hồ sơ Master hoặc biên nhận đặc biệt.
- Cường hóa, tinh luyện, học công pháp, luyện đan bằng hàng đợi và nâng công trình theo các luồng hỗ trợ trong trận. Nâng công trình cập nhật giới hạn HP/MP mà vẫn giữ lượng hiện có.
- 12 chủng loại quái, chín phẩm chất, tám độ khó, Boss thế giới và bốn ấn Boss. Trảm Yêu Nhật Ký tổng kết theo ngày, tuần, tháng và toàn thời gian.
- Kho mở rộng có 11 cấp túi, tối đa 2.000 ô, kho chờ và biên nhận khi đầy. Rương Bí Cảnh giữ nguyên trang bị đã rơi khi túi hết chỗ, kể cả khi kho chờ đầy. Có thể giữ nguyên ô R22 và tạo bản sao phục hồi độc lập. [Nghiệm thu](docs/ttpt-combat-expansion-001/official-release-verification.md)

## V0.4.1-rc.1 · READY_FOR_QA

Tích hợp M01–M03 trên nền V0.4.0. Đạt 106/106 Node, 53 kiểm tra Chrome, 80.000 trận áp lực, 66 phiên farm theo vùng, 35 ca vắng mặt và 5 chuỗi 90 phiên. Giữ bản chính và dự phòng khi migration. Báo cáo chi tiết trong docs/QA_V0.4.1_RC1.md.

Build: 73 game assets compiled. Node: 106 đạt. Điểm tiếp tục: READY_FOR_QA. Reviewer đối chiếu diff tích hợp và P0/P1. QA độc lập kiểm tài khoản thật, PWA vật lý, hiệu năng thiết bị và phân bố kinh tế/Boss dài hạn. Chỉ chủ quy trình phát hành quyết định nghiệm thu.


## V0.4.1-dev.6 · DEVELOPMENT_CHECKPOINT

M03. Tám chế độ săn, chọn vùng và đội hình, ngưỡng HP/MP và thắng ước tính, dự trữ đan, mục tiêu trận, thời gian và tài nguyên. Ghi thống kê, giới hạn hồi phục, xử lý vắng mặt từng giao dịch năm phút, tiếp tục được sau gián đoạn.

Build: 73 game assets compiled. Node: 102 đạt. Điểm tiếp tục: Tích hợp rc.1. Kiểm thử trình duyệt và mô phỏng áp lực, kiểm tra giao dịch, kinh tế đan, sau đó chuyển Reviewer/QA độc lập.


## V0.4.1-dev.5 · DEVELOPMENT_CHECKPOINT

M03. Đội hình 1–10 mục tiêu có ID theo vị trí, giới hạn vùng, lượt, hiệu ứng riêng, chọn đích, đánh lan, Boss chuyển pha và quân dự bị trong ngân sách. Danh mục gồm 150 thường, 50 tinh anh, 30 thủ lĩnh/Boss và giữ cả 11 Boss ẩn cũ. Phân bổ linh thạch một lần theo trận và mục tiêu.

Build: 71 game assets compiled. Node: 100 đạt. Điểm tiếp tục: dev.6 — chính sách săn liên tục, hồi phục, dừng và thống kê. Đối chiếu cân bằng và UI ở rc.1.


## V0.4.1-dev.4 · DEVELOPMENT_CHECKPOINT

M03. Ordre des actions selon tốc độ, bộ đếm lượt, hồi chiêu, sát thương và giới hạn trận. Sáu tốc độ trình chiếu có điều kiện mở khóa, giữ nguyên RNG, thời gian mô phỏng và phần thưởng. Trận đang dở đời cũ giữ định dạng kết quả cũ.

Build: 70 game assets compiled. Node: 98 đạt. Điểm tiếp tục: dev.5 — đội hình đa mục tiêu, kỹ năng vùng, Boss; QA trình duyệt và thiết bị thật còn mở.


## V0.4.1-dev.3 · DEVELOPMENT_CHECKPOINT

M02. Túi đồ phân trang, lọc kết hợp và sắp xếp hai tiêu chí. Giữ riêng số lượng từng phẩm, bảo vệ bán/phân giải và kiểm tra lại giao dịch. Lọc 100/1.000/10.000 bản ghi. Dùng màu phẩm cấp, nhãn chữ, cờ khóa, ghim và yêu thích.

Build: 69 game assets compiled. Node: 97 đạt. Điểm tiếp tục: dev.4 — lượt chiến đấu và tốc độ; QA độc lập cho giao diện di động và giao dịch hàng loạt.


## V0.4.1-dev.2 · 09/12/2026 · M01
Tiếp tục từ dev.1 (5ee66c7). Chi phí tu vi theo cảnh giới, kỳ và cấp; bảo hiểm +2 điểm mỗi lần trượt, tối đa 20; giá trị đan theo phẩm. Có kiểm tra đan khóa/phế, dự trữ, số lần thất bại, mốc dừng. Giữ lược đồ 5 và giao dịch IndexedDB. Có nguồn mua đan trước mốc bắt buộc. Build 66 tài nguyên; 95/95 Node. Đã chạy 96 ca vắng mặt qua advance (8 thời hạn, 6 độ khó, 2 build), và 144 lượt mô phỏng theo sự kiện tới đỉnh (12 seed). Sau hiệu chỉnh ×1,171, trung vị Bình Thường: 2.905,35 giờ build thường; 2.199,32 giờ build tối ưu thử nghiệm. Mô phỏng theo sự kiện cấp đủ đan và phí, dùng kỳ vọng bạo kích, không đo thời gian kiếm nguyên liệu.

Điểm tiếp tục: QA trên trình duyệt cho thiết lập tự động mới, kiểm tốc độ thực chiến và thu nhập đan theo hành trình khi tích hợp M02/M03. Đối chiếu M02 với 02_INVENTORY khi tiếp tục. QA độc lập, kiểm tra trực tiếp trên thiết bị và nghiệm thu RC còn mở. CURRENT và Sites vẫn chỉ V0.4.0 STABLE.


## V0.4.1-dev.1 · M01
601 vị trí gồm Phàm Nhân và 10 đại cảnh giới × 60 cấp. Schema 5 giữ stage làm khóa mở nội dung cũ; bốn kỳ cũ vào cấp 1/11/21/31, nhân vật đã đạt stage 40 giữ đỉnh cấp 60. Tu vi và tài sản giữ nguyên. Bản gốc trước migration theo giao dịch IndexedDB hiện có. 54 bước nội kỳ miễn phí và chắc chắn. Build 65 tài nguyên, Node 93/93. Bước tiếp: dev.2 thay chi phí, đan và xác suất cũ, chạy mô phỏng cân bằng. Chưa nghiệm thu tích hợp.


## V0.4.0-rc.1 · Thiên Tài Địa Bảo

Tám nghề, hàng đợi có đặt trước, linh điền, tài nguyên ở 11 vùng, bản mệnh, khí linh, giao dịch NPC và đấu giá. Chặn nhận hai lần, trả nguyên phẩm chất và đan văn khi đấu giá thua, giữ nguyên giao dịch nếu thiếu phí hoặc túi đầy. Cùng kho RC3 cho chủ cũ đã xác minh, tách kho cho danh tính khác.

## V0.4.0 RC1 · Giao dịch và cân bằng

90/90 ca Node, 46 kiểm tra Chrome và build Worker đạt. Đã bổ sung ca từ chối giao dịch, túi đầy, hoàn trả đan văn, chặn chồng phiên tĩnh tâm và giới hạn danh tiếng. Đã chạy 35 kịch bản vắng mặt và 5 chuỗi 90 ngày. Điểm tiếp tục là kiểm tra hai danh tính trên Chrome, đóng gói cùng commit, triển khai Sites và xác nhận ZIP trên Drive.

## V0.4.0 · D–F · Tài nguyên và thương hội

Đã tích hợp bách nghệ, nguồn 11 vùng, thương hội NPC, đơn hàng, đặt cọc và quyết toán vào đồng hồ sự kiện. 83 ca Node đạt. Kiểm tra nguồn cạn/hồi, cây, trứng, bí vật, khảm, khí linh, đấu giá và tự động ngoại tuyến.

## V0.4.0 · B–C · Sản xuất và khí đạo

Đã thêm danh mục, đặt trước vật tư, hủy/hoàn, tạm dừng, nhận mẻ, đan độc, lô/hỏa, trang bị chế tạo, khảm và bản mệnh. 75 ca Node đạt, kiểm thử riêng cho khí linh và giao diện còn mở.

## V0.4.0 · A · Tiếp nhận và chuyển bản lưu

Đối chiếu bản RC3, lưu prompt tối ưu do tác giả cung cấp và fixture thật. Thêm chuyển đổi lược đồ 3 → 4 trên bản sao, giữ 8 nghề độc lập và lựa chọn cũ. 73 ca Node đạt.

## V0.3.0-rc.3 · Tu luyện liên tục

Nhân vật mới tự tu luyện ngay khi nhập đạo. Có thể bật hoặc tạm dừng trong trận, phiên săn và bế quan. Mỗi giây tu luyện có 10% cơ hội nhận gấp đôi tu vi cơ bản. Khi tính ngoại tuyến hoặc tải lại giữa giây, kết quả dùng cùng seed và mốc thời gian. Tự đột phá chờ hoạt động đang diễn ra kết thúc.

Nhập tệp JSON có bản chính bị hỏng hoặc null sẽ dùng bản dự phòng hợp lệ và tạo ô mới. Nâng phiên bản kết nối IndexedDB lên 2 để chặn thẻ game cũ ghi vào bản lưu mới. Lược đồ nhân vật vẫn là 3.

## V0.3.0-rc.2 · Đăng nhập và lưu khi thoát

Mỗi lần khởi động đều cần truy cập Site riêng bằng một phiên ChatGPT hợp lệ. Trang đăng nhập và phép kiểm tra quyền luôn đi qua mạng. Game chỉ khởi tạo dữ liệu sau khi kiểm tra thành công. Có thể chơi và lưu khi phiên đang mở bị mất mạng. Thêm Lưu và đăng xuất, khóa các thẻ còn mở và lưu bổ sung khi thẻ bị ẩn hoặc đóng. Giữ lược đồ nhân vật 3.

## V0.3.0-rc.1 · Vạn Pháp Quy Tông

Mở Tàng Kinh Các, 10 trường phái, 100 công pháp, 60 thần thông, căn cơ, kinh mạch, thiên phú, tiến hóa, ngộ đạo, dung hợp và truyền thừa. Thêm cấu hình nhân vật, hướng dẫn lần đầu và hạn mức tự động theo hoạt động. Ô lưu lược đồ 3 giữ nguyên bản gốc và kết quả trận cũ. Sửa số linh thạch báo cáo từ trận V0.1 ngoại tuyến và điểm từ thức tỉnh trùng thể chất.

Kết quả tại docs/BAO_CAO_V0.3.0.md. Chưa chốt bản ổn định.

## V0.2.0 – Bước Vào Tu Chân · In Development

- **Added** · Bản đồ 11 vùng. 55 đối thủ thường/tinh anh/thủ lĩnh, 11 Boss khu vực và 11 Boss ẩn. Bốn chiến thuật, mười hiệu ứng, hai giai đoạn Boss, bảng rơi và 11 thành tựu.
- **Added** · 62 mẫu trang bị thường, 8 pháp bảo, 9 ô trang bị, 7 loại đan và 20 nguyên liệu. Khóa, mặc/tháo, so sánh, cường hóa đến +15, phân giải và giao dịch có xác nhận. Săn liên tục có điều kiện dừng.
- **Changed** · Chiến đấu mới chuyển sang lịch sự kiện theo tốc độ, linh lực và hồi chiêu. Bảng tổng quan hiển thị lực chiến, trang bị và kết quả đi săn. Có bản đồ, thương nhân, trang bị và thành tựu.
- **Improved** · Xử lý trận và phiên săn ngoại tuyến bằng cùng mô phỏng. Chọn tốc độ trình diễn ×1/×2/×3/×5 cho trận trực tiếp và phát lại.
- **Fixed** · Ngưỡng tự dùng đan 100% khi đã hồi đầy, tiền thưởng tu vi khi giải quyết đơn trận ngoại tuyến, cộng trùng tốc độ Tụ Linh Châu, HP/MP sau tháo đồ và xác nhận lặp.
- **Added** · Di vật Ngọc Tâm Bí Cảnh từ Boss ẩn và thông báo khi mở vùng, thắng Boss, máu thấp, nhận đồ hiếm, đầy túi hoặc dừng săn.
- **Migration** · Chuyển saveVersion 1 → 2, giữ trường cũ, RNG và trận đang dở. Giữ thêm bản nguyên trạng trong preserved và cho xuất bản đó từ Cài đặt.
- **Known Issues** · Xem kết quả tích hợp và giới hạn kiểm tra thiết bị trong DEVELOPMENT_STATUS.md.

## V0.1.0 – Khởi Nguyên

- **Added** · Tạo và chọn nhân vật theo ô, linh căn, thiên phú, tu luyện theo thời gian thực, 41 bậc Phàm Giới, đột phá, ba bãi săn, túi đồ, độ khó, nhật ký, tiến trình ngoại tuyến và PWA.
- **Added** · Giao dịch IndexedDB, bản dự phòng, nhập/xuất JSON và kiểm tra phiên bản bản lưu. Mốc mã nguồn 88ed459.

## V0.3.0 – Vạn Pháp Quy Tông · Đang phát triển
Bổ sung schema 3, điểm thiên phú hồi tố theo đại cảnh giới và lưu nguyên trạng trường phái chưa chọn.

Thêm 15 nguyên tố, 100 công pháp, 60 thần thông, 18 thể chất, 40 thiên phú mới, 48 nút, 8 kinh mạch, 10 truyền thừa. Thêm quản lý bí tịch, bộ cấu hình tham chiếu UID, ngộ đạo/bế quan, dung hợp và giới hạn tự động chi tiêu.


F · Tàng Kinh Các, mười mục Tu đạo, xác nhận chi phí, cấu hình và 13 màn hình chính đã tích hợp. Đạt 53 ca Node và 32 ca Chrome hai thẻ (320/390/768/1366 px). Điểm tiếp tục là kiểm thử dài hạn, kiểm tra ngoại tuyến thực và đối chiếu nghiệm thu.
