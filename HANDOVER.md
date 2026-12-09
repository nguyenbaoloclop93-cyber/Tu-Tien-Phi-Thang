# Bàn giao Tu Tiên Phi Thăng

## V0.4.1-rc.3 · DEVELOPMENT CANDIDATE, NOT RELEASED (09/12/2026)
G4: validated recipe availability and merchant purchases; required pill formula source standardized to Thương hội; actual profession/tool/crafting/claim-once and save-load tests. Natural full-life economy simulation remains unverified.
G5: per-slice offline progress and receipt in the same storage transaction, crash recovery, one user-facing report, 8h equivalence and same-timestamp checks.
G6: Healer/Support do not act while stunned or frozen, action guard now 300–1200 for multi-enemy teams while retaining 90s timeout.
G7: RC3 labeling, version consistency, PWA cache key, six display-only speed options. No schema change (saveVersion 5).
G4–G7 are DEVELOPER-VERIFIED by Node tests/CI only; browser, multi-real-account, physical PWA, full natural economy and independent QA are NOT VERIFIED.
No deploy, no stable promotion and no merge into main. GitHub development branch: development/v0.4.1-g4. Production remains V0.4.0 STABLE.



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

Đã tích hợp bách nghệ, nguồn 11 vùng, thương hội NPC, đơn hàng, đặt cọc và quyết toán vào đồng hồ sự kiện. 83 ca Node đạt. Kiểm tra nguồn cạn/hồi, cây, trứng, bí vật, khảm, khí linh, đấu giá và tự động ngoại tuyến. Tiếp theo: nối các màn hình, thử thao tác trong Chrome, kiểm tài khoản và nghiệm thu.

## V0.4.0 · B–C · Sản xuất và khí đạo

Đã thêm danh mục, đặt trước vật tư, hủy/hoàn, tạm dừng, nhận mẻ, đan độc, lô/hỏa, trang bị chế tạo, khảm và bản mệnh. 75 ca Node đạt, kiểm thử riêng cho khí linh và giao diện còn mở. Tiếp theo: linh điền, thu thập, bách nghệ và thương hội NPC.

## V0.4.0 · A · Tiếp nhận và chuyển bản lưu

Đối chiếu bản RC3, lưu prompt tối ưu do tác giả cung cấp và fixture thật. Thêm chuyển đổi lược đồ 3 → 4 trên bản sao, giữ 8 nghề độc lập và lựa chọn cũ. 73 ca Node đạt. Tiếp theo: danh mục và hàng đợi có đặt trước, kiểm tra nhận một lần.

## Tiếp tục từ V0.3.0-rc.3

Đọc báo cáo docs/BAO_CAO_V0.3.0.md, TASKS.md, docs/prompts/PROMPT_V0.3.0.md và docs/prompts/TIEP_TUC_V0.3.0.md. Điểm dừng là nghiệm thu trên thiết bị thật. Giữ cùng URL, kho IndexedDB, mã nhân vật và ID danh mục. Chỉ đổi lược đồ bằng bước migration có fixture.

Chạy npm test với Node 22 trở lên. Trang game được phục vụ từ dist. Để chạy thử Chrome hai thẻ trong **bản sao cục bộ**, sao chép tests/browser.html thành dist/qa-check.html cùng hai fixture tests/fixtures/v0.1.0.json và tests/fixtures/v0.2.0.json thành dist/qa-v010.json và dist/qa-v020.json. Mở qa-check.html?peer=1 rồi qa-check.html. Bộ thử tạo ô giả lập. Chờ 42 phép thử trên lần nâng cấp từ IndexedDB 1, hoặc 41 khi chạy lại trên kho đã nâng cấp. Để kiểm tra cập nhật PWA, cho phép worker tải đủ và đóng mọi thẻ game trước khi mở lại. Từ RC2, sau khi tắt máy chủ, phiên đã mở còn chơi và lưu được. Mở lại trang khi mất mạng phải hiện màn hình yêu cầu kết nối. Khởi động máy chủ để kiểm tra lại nhân vật. Trang cục bộ phục vụ mẫu phản hồi được phép truy cập để kiểm gameplay. Kiểm cổng đăng nhập thật bằng trình duyệt chưa đăng nhập trên URL Sites riêng. Chỉ đóng gói tài nguyên chạy game trong dist.

**C07, trên điện thoại vật lý.** Dùng bản sao JSON, chọn nhân vật, cài PWA, đóng tất cả thẻ, mở từ màn hình chính, bật chế độ máy bay, chơi một lượt rồi buộc đóng ứng dụng. Xác minh game bị khóa khi mở lại ngoại tuyến, sau đó bật mạng, mở lại và kiểm tra bản lưu. Đối chiếu ID, tu vi, tiền và trạng thái trước/sau. Lặp trên Android và iOS. **C08 đã đạt** trong mô phỏng. Báo cáo có số liệu 504 trận phối hợp kỹ năng ở đầu, giữa và cuối Phàm Giới. Ghi lại thiết bị, hệ điều hành, thời gian, kết quả.

Lệnh xuất lại là `git archive --format=zip --prefix=Tu-Tien-Phi-Thang-V0.3.0/ -o ../Tu-Tien-Phi-Thang-V0.3.0.zip HEAD`. Các hướng dẫn V0.2 bên dưới ghi lại quy trình của bản trước.

Game idle RPG chơi đơn tiếng Việt cho web và điện thoại. Bản ổn định là V0.1.0 Khởi Nguyên. V0.2.0 Bước Vào Tu Chân mở rộng hành trình săn quái, phát triển trang bị và khám phá Phàm Giới trên cùng nền dữ liệu.

## Tiếp tục công việc

1. Đọc DEVELOPMENT_STATUS.md, TASKS.md, HANDOVER.md, MASTER_PROMPT.md rồi docs/prompts/PROMPT_V0.2.0.md và docs/prompts/TIEP_TUC_V0.2.0.md.
2. Đối chiếu với git status, git log và mã thực tế. Khi nhận ZIP, giải nén và chạy thử trước khi sửa. Nếu cần lịch sử commit, sử dụng kho Git gốc của dự án.
3. Chọn công việc chưa nghiệm thu có ưu tiên cao nhất. Đánh dấu IN PROGRESS, ghi điểm khôi phục, chạy kiểm thử và cập nhật tài liệu khi kết thúc từng nhóm.
4. Khi chuyển tài khoản, giao cả ZIP và mã phiên bản cho người tiếp nhận. Để cập nhật chính Site đang vận hành, tài khoản tiếp nhận cần quyền trên dự án đó. Cấu hình triển khai ở .openai/hosting.json. Không đưa thông tin đăng nhập vào mã nguồn.

## Chạy và triển khai

Yêu cầu Node.js 22 hoặc mới hơn để chạy bộ kiểm thử. Có thể dùng Python 3 để chạy thử game qua HTTP cục bộ. Không cần tải gói thư viện hoặc tạo khóa API.

```sh
npm test
python3 -m http.server 8000 --directory dist
```

Mở http://localhost:8000. Với Sites, dùng đúng dự án đã liên kết, xuất bản thư mục dist ở gốc địa chỉ hiện tại. Chờ trạng thái triển khai thành công. Với máy chủ khác, phục vụ nội dung dist qua HTTPS, giữ MIME của module JS, cùng phạm vi manifest và worker. Thay đổi tên miền sẽ tạo vùng dữ liệu trình duyệt riêng.

## Kiểm thử trình duyệt

Dùng một bản sao checkout và hồ sơ thử riêng. Sao chép tests/browser.html vào dist/qa-check.html và tests/fixtures/v0.1.0.json vào dist/qa-v010.json. Mở /qa-check.html?peer=1 trước, rồi mở /qa-check.html ở tab thứ hai. Trang này tạo các ô QA, kiểm migration, hai tab, thao tác giao diện và 12 màn hình ở 4 kích thước. Bỏ hai tệp tạm trước khi đóng gói. Để thử PWA, chờ thông báo đã tải đủ ở Cài đặt, tắt máy chủ, tải lại trang chính và chơi tiếp.

## Bố cục và phạm vi

- dist/game chứa dữ liệu và luật mô phỏng. storage.js quản lý giao dịch và migration, engine.js điều khiển đồng hồ, combat.js quyết định và kết thúc trận, equipment.js quản lý kinh tế.
- dist/ui và dist/app.js nối các màn hình, điều khiển và trạng thái giao diện. dist/assets và dist/sw.js cung cấp tài nguyên ngoại tuyến.
- tests có bộ Node, bài thử trình duyệt và mẫu V0.1.0 đang chiến đấu. ARCHITECTURE.md ghi cấu trúc trạng thái và công thức.
- Bản đồ, chiến đấu, pháp bảo, thành tựu, thương nhân và túi đồ đã có vòng chơi. Công pháp chuyên sâu, tông môn, nghề nghiệp, các giới cao và phi thăng thuộc các mốc trong ROADMAP.md.

## Dữ liệu và khôi phục

Giữ tên kho IndexedDB, URL gốc, mã ô và ID vật phẩm. Mỗi thay đổi lược đồ cần fixture, phép chuyển từng phiên bản và bản gốc phục hồi. Tránh phục vụ lại bản V0.1 trên nhân vật đã chuyển sang V0.2. Nếu quay về để điều tra, xuất bản lưu gốc trước cập nhật từ phần Cài đặt, giữ một bản sao độc lập và thử ở hồ sơ riêng. Người chơi có thể dùng JSON để mang tiến trình sang thiết bị khác. ZIP dự án chỉ chứa mã, tài nguyên và fixture QA.

## Xuất lại gói nguồn

```sh
git archive --format=zip --prefix=Tu-Tien-Phi-Thang-V0.2.0/ -o ../Tu-Tien-Phi-Thang-V0.2.0.zip HEAD
```

Điểm lưu của nhóm mô phỏng và migration là 442b787. Kết quả kiểm thử gần nhất, phần chưa xác minh và điểm tiếp tục nằm ở DEVELOPMENT_STATUS.md và TASKS.md.

Bản đang phục vụ tại Sites dùng commit 3486751. Khi tiếp tục, thực hiện B10 trong TASKS.md ở hai thiết bị thật. Báo cáo và số liệu hiệu năng nằm tại docs/BAO_CAO_V0.2.0.md.

Điểm lưu V0.3 A: fixture tests/fixtures/v0.2.0.json được tạo từ runtime V0.2.0. Tiếp tục qua C02–C06.

Điểm tiếp tục V0.3 B–E: hoàn tất tích hợp engine; kiểm tra từng nhóm qua tests/dao.test.js. Tiếp tục UI và nghiệm thu C06.


F · Tàng Kinh Các, mười mục Tu đạo, xác nhận chi phí, cấu hình và 13 màn hình chính đã tích hợp. Đạt 53 ca Node và 32 ca Chrome hai thẻ (320/390/768/1366 px). Điểm tiếp tục là kiểm thử dài hạn, kiểm tra ngoại tuyến thực và đối chiếu nghiệm thu.

Bản ứng viên V0.3 đang phục vụ tại https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site/ với mã 624b44e. Bản bàn giao bổ sung kết quả triển khai sau mốc này. Source ZIP chứa mã đầy đủ, khoanh vùng dữ liệu QA trong tests/fixtures. Trang Sites riêng yêu cầu đăng nhập bằng tài khoản có quyền.
