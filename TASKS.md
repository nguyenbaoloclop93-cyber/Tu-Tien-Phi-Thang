# Công việc phát triển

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


## V0.4.0-rc.1 · Nghiệm thu bản ứng viên

Build đạt, 90/90 ca Node và 47/47 kiểm tra Chrome đạt. Migration RC3 so sánh từng trường, giữ nguyên cả hai bản gốc. Xem [báo cáo nghiệm thu](docs/BAO_CAO_V0.4.0.md) và [mô phỏng cân bằng](docs/CAN_BANG_V0.4.0.md). Đối chiếu phiên bản triển khai và SHA-256 của ZIP trong 00_CONTROL/CURRENT.json trước khi tiếp tục. Còn mở là thử trên thiết bị thật và hai tài khoản ChatGPT thật.

## V0.4.0 RC1 · Giao dịch và cân bằng

90/90 ca Node, 46 kiểm tra Chrome và build Worker đạt. Đã bổ sung ca từ chối giao dịch, túi đầy, hoàn trả đan văn, chặn chồng phiên tĩnh tâm và giới hạn danh tiếng. Đã chạy 35 kịch bản vắng mặt và 5 chuỗi 90 ngày. Điểm tiếp tục là kiểm tra hai danh tính trên Chrome, đóng gói cùng commit, triển khai Sites và xác nhận ZIP trên Drive.

## V0.4.0 · D–F · Tài nguyên và thương hội

Tiếp theo: nối các màn hình, thử thao tác trong Chrome, kiểm tài khoản và nghiệm thu.

## V0.4.0 · B–C · Sản xuất và khí đạo

Tiếp theo: linh điền, thu thập, bách nghệ và thương hội NPC.

## V0.4.0 · A · Tiếp nhận và chuyển bản lưu

Tiếp theo: danh mục và hàng đợi có đặt trước, kiểm tra nhận một lần.
Các dòng B thuộc V0.2.0. P0 là bảo toàn dữ liệu và luồng chơi thiết yếu. P1 là nghiệm thu nội dung hoặc trải nghiệm.

| Mã | Module và việc | Ưu tiên | Trạng thái | Phụ thuộc | Tệp | Tiêu chí và kết quả gần nhất |
|---|---|---|---|---|---|---|
| A01 | V0.1.0 Khởi Nguyên, nền tảng và PWA | P0 | DONE | – | game/engine.js, tests/engine.test.js | 21 ca Node và 13 kiểm tra trình duyệt ở bản gốc |
| B01 | Chuyển nhân vật cũ và giữ bản gốc | P0 | DONE | A01 | game/storage.js, game/validate-adventure.js | Đạt fixture Node và nguyên bản IndexedDB trong Chrome |
| B02 | 11 vùng, quái, boss, ẩn | P1 | DONE | A01 | game/world.js | Đối chiếu định danh, số lượng, điều kiện mở trong bộ Node |
| B03 | Lượt đánh, mana, hiệu ứng và chiến thuật | P0 | DONE | B02 | game/combat.js, game/adventure.js | Mô phỏng có seed, giữ trận khi tải lại |
| B04 | Trang bị, pháp bảo, khóa, bán, phân giải và cường hóa | P0 | DONE | A01 | game/equipment.js, game/items.js | Các giao dịch và bảo vệ trang bị qua Node |
| B05 | Săn và ngoại tuyến | P0 | DONE | B03 | game/engine.js, game/combat.js | Ngưỡng túi, thua, đan, trần trận và thu hoạch một lần |
| B06 | Thành tựu, nhận thưởng và bảng tổng quan | P1 | DONE | B03 | game/adventure.js, ui/adventure-views.js | Đạt Node và tải lại sau khi nhận trên trình duyệt |
| B07 | Điều khiển tốc độ hiển thị trực tiếp | P1 | DONE | B03 | app.js, ui/adventure-views.js | Tốc độ tách khỏi thời gian thực và kết quả |
| B08 | Kiểm thử UI, nhiều tab, offline | P0 | DONE | B01–B07 | tests/browser.html, sw.js | 21/21 đạt; tắt máy chủ, tải lại và thắng trận thành công |
| B09 | Tài liệu kỹ thuật và bàn giao | P1 | DONE | B01–B08 | *.md, docs/prompts | Giữ 3 prompt gốc và sẵn sàng xuất ZIP |
| B10 | Xác minh cài đặt điện thoại vật lý | P1 | BLOCKED | B08 | manifest.webmanifest, sw.js | Cần Android/iOS vật lý; kịch bản ở báo cáo |
| B11 | Đóng gói và cập nhật bản thử trên Sites | P0 | DONE | B08–B09 | dist, package.json | Sites báo succeeded, mã runtime 3486751, cùng địa chỉ |

## V0.3.0 – Vạn Pháp Quy Tông
| Mã | Nhóm | Ưu tiên | Trạng thái | Phụ thuộc | Kết quả |
|---|---|---|---|---|---|
| C01 | Nền tảng, lưu và migration | P0 | DONE | B01 | Tạo fixture từ runtime V0.2.0 đang giao chiến |
| C02 | Chủ/phụ tu, ngũ hành và linh căn | P0 | DONE | C01 | Chủ/phụ tu, chuyển phái, thức tỉnh và tương khắc đã có ca kiểm. |
| C03 | Công pháp, thần thông, thư viện và chiến đấu | P0 | DONE | C02 | 100 sách, 60 thần thông, trận theo seed và thao tác trình duyệt. |
| C04 | Thể chất, thiên phú, kinh mạch và căn cơ | P1 | DONE | C01 | Đầu tư/hoàn điểm, thức tỉnh, 8 mạch và đột phá hoàn mỹ. |
| C05 | Ngộ đạo, dung hợp, truyền thừa, tài nguyên và cấu hình | P1 | DONE | C03 | Dấu mốc một lần, hoạt động ngộ đạo, vật liệu, quản lý cấu hình. |
| C06 | Giao diện, tự động, offline và bộ thử | P0 | DONE | C01–C05 | 64 ca Node, 34 ca Chrome, thử tắt máy chủ; xem báo cáo. |


F · Tàng Kinh Các, mười mục Tu đạo, xác nhận chi phí, cấu hình và 13 màn hình chính đã tích hợp. Đạt 53 ca Node và 32 ca Chrome hai thẻ (320/390/768/1366 px). Điểm tiếp tục là kiểm thử dài hạn, kiểm tra ngoại tuyến thực và đối chiếu nghiệm thu.

| Mã | Tác vụ còn theo dõi | Trạng thái | Điều kiện kết thúc |
|---|---|---|---|
| C07 | Cài PWA, chơi offline, buộc đóng, mở lại trên Android/iOS vật lý | BLOCKED | Có hai thiết bị và ghi lại kết quả từ bản sao nhân vật |
| C08 | Kiểm tra 10 trường phái và tổ hợp thần thông đầu, giữa, cuối Phàm Giới | DONE | 600 trận cơ sở và 504 trận ở các mốc 5, 13, 37. Số liệu chiến thắng, thời gian, mức sử dụng đan và linh lực ghi trong báo cáo |
| C09 | Nhập JSON từ bản dự phòng khi bản chính là null | DONE | Tạo ô mới, giữ bản gốc, từ chối lược đồ mới hơn |
| C10 | Xác minh nhập bản dự phòng trong Chrome | DONE | Nhập tệp qua giao diện, khôi phục tiền và cấu hình, mở lại đúng ô |
| C11 | Tự luyện khi chiến đấu, săn, bế quan và ngoại tuyến | DONE | Bật/tắt được, nhân vật cũ giữ lựa chọn, kết quả không cộng trùng khi tải lại |
