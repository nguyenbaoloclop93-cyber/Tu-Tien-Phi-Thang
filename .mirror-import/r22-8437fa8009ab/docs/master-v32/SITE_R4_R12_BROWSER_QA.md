# R12 — kiểm thử trình duyệt trên nguồn cố định

**VERIFIED theo phạm vi: 130/130 nhóm PASS, 0 FAIL; không có lỗi trong mảng errors của bộ kiểm thử.** Lượt thực thi duy nhất dùng commit **db0c07c5b408b8e5ef7af0ae5f424b360879821c** và giữ nguyên HEAD, hai harness cùng toàn bộ runtime từ đầu đến cuối. Đây là bằng chứng kiểm thử local bằng Chromium và tài khoản tổng hợp riêng; không phải bằng chứng đã cập nhật Site chính thức.

## Nguồn và bằng chứng

| Mục | Giá trị |
| --- | --- |
| Release | 0.4.27-site-r4-r12 |
| Thời gian thực thi UTC | 2026-12-11T04:53:32.987Z → 2026-12-11T04:54:13.441Z |
| Thời gian Việt Nam | 11:53:32–11:54:13, ngày 11/12/2026 |
| Runtime trực tiếp | 623 file; SHA256 f57935016067362338157fe484a10fd072c952350df6d885ca11a886ec576891 |
| Manifest runtime | SHA256 dc371d7bfd8d3ad3a370aac1f87bcb3588acdf3ddbd1ce4d150488e37f3a49c9 |
| Browser HTTP | 622 nội dung được khai báo trong manifest đã so khớp hash |
| Harness | 270,030 byte; SHA256 906f01371e24e850b9748fcd23b0e33a90aad740a729191d0eba8a4d54ceff48 |
| Raw report | 144,054 byte; SHA256 e6b1164fa2ed786204a621b11659157ca034690d696f973e9b8323853e8fcced |
| Hình thức | Chromium cloud; iframe cùng nguồn có chiều rộng CSS xác định |

Bản JSON trong DOM khớp từng byte với artifact do server lưu. Chênh lệch 623 file trực tiếp và 622 phản hồi HTTP khai báo là hai tập đo khác nhau, không phải một file kiểm tra thất bại. SourceStart và SourceEnd trong JSON ghi đầy đủ commit, hash runtime, hash harness và thời điểm.

## Ba nhóm mới

### Nhận diện đối thủ và chuyển mục tiêu

Đã kiểm tra **60/300 hồ sơ đối thủ**, đúng mẫu 20% cho phần này, với heading, glyph/ảnh và kích thước khung 64px. Bốn boss rootboar, woodking, firedragon và ascensionkeeper có ảnh được giải mã thật. Mỗi boss có một fixture 20 đối thủ; tất cả 20 ô và nhãn truy cập được đối chiếu với actor tương ứng ở 320px và 375px.

Ảnh trong lưới có khung ngoài 32px, vùng ảnh 30px; glyph 18px và vương miện boss 12px. Khi cố tình làm hỏng nguồn ảnh, glyph và dấu boss vẫn hiện; dựng lại từ cache khôi phục ảnh. Cả quá trình xem, lỗi ảnh và dựng lại giữ nguyên toàn bộ envelope lưu.

Bốn thao tác đổi focus đi qua controller thật và settleSlot/IndexedDB thật, rồi so toàn bộ trạng thái với một bản đối chứng cũng được lưu độc lập và gọi controller chuẩn. Backup và RNG được đối chiếu. Mục tiêu thường mới có đúng tên, cảnh giới và glyph riêng; ảnh boss mở trận không bị dùng nhầm ở khung đối thủ đã chọn. Mục tiêu ngoài biên hoặc đang dự bị bị từ chối mà không ghi dữ liệu.

Hai selector boss được giữ từ R11 đã thu hẹp vào .duel để vẫn kiểm tra đúng khung fighter 64px; R12 thêm ảnh grid 32px xuất hiện trước khung này trong DOM. Điều kiện kích thước, decode, fallback và độ thuần của các kiểm tra cũ không bị nới.

### Sáu ảnh thực trong đồ giám

Đã kiểm tra **36 trạng thái**: sáu ID × chưa gặp/đã gặp/đã nhận × danh sách/chi tiết. Sáu ID là bốn boss trên, linh thú bt_ex_0 và khôi lỗi pp_01. Khung phẩm chất và huy hiệu nhận thưởng giữ nguyên khi ảnh hiển thị; ảnh lỗi chuyển về glyph; dựng lại từ cache khôi phục ảnh. Năm trường hợp ID không hợp lệ hoặc sai danh mục vẫn dùng glyph.

Khung danh sách 42px chứa ảnh 33.6px; khung chi tiết 48px chứa ảnh 38.4px, đúng CSS 80%. Từng trạng thái được quan sát ở 320px và 375px. Điều kiện mở nút nhận vẫn phụ thuộc trạng thái đã gặp/chưa nhận. Xem danh sách và chi tiết không tạo thay đổi save.

Sáu lần nhận qua nút/controller thực được commit trong IndexedDB, so toàn trạng thái, backup, RNG và phần thưởng với handler chuẩn lưu độc lập. Bốn boss nhận 10 linh thạch mỗi ID, linh thú 25, khôi lỗi 35. Lặp lại lần nhận bị từ chối và giữ nguyên toàn bộ envelope; không chỉ so số tiền.

### Hai mươi nhiệm vụ chính chương núi

Đã xác minh 20 ID cũ, bốn objective legacy, 16 tên campaign và 20 mô tả mới. Mô tả xuất hiện đúng một lần trên phần hiển thị được kiểm tra, với heading/nội dung không tràn ở 320px và 375px. Nhiệm vụ main05 “Vân An chỉ bậc trong mây” đi qua các nút đến khu vực, trò chuyện với Vân An và nhận thưởng trong controller thực.

Cả 20 lượt nhận được commit qua IndexedDB thật, tổng **508 linh thạch** cho chương núi sau baseline hai chương trước. Mốc .04 chưa kết chương; proof kết chương là **master.quest.02.main.20**. Proof làng và rừng cùng trường mở rộng lạ vẫn được giữ. Lặp main20 giữ nguyên current và thông báo đã nhận; báo cáo không gọi điều này là envelope no-write vì giao dịch điều phối có thể tăng revision.

Fixture có stage 5, hai chương trước và phần lớn objective được cấp sẵn; 40 lượt nhận hai chương trước vẫn qua handler chuẩn trước khi đặt baseline thưởng núi. Phạm vi này kiểm tra hợp đồng dữ liệu, controller và phần thưởng, không chứng minh người chơi đã tiến triển tự nhiên qua toàn bộ chương.

## Các kiểm tra giữ lại đã chạy lại

127 nhóm từ R11 thực sự chạy lại trên commit R12 này. Trong đó có SaveV8/DB3, 17 tình huống migration IndexedDB, 20 ghi đồng thời, backup/recovery/import-export, receipt/revision, hai tab ghi với takeover/fencing, chia khoảng offline và chống thưởng lặp; các guard vật tư, kinh tế, đồng hành, automation, Dao preset, summon và HP/MP đã có được giữ.

Giao diện được kiểm ở 320, 375, 768 và 1366px; battle 20, 377 SVG đều giải mã được. Các kiểm tra quest pins, 600 ánh xạ glyph, 470 kỹ năng người chơi / 120 mẫu detail và lazy-forge tiếp tục PASS. Lỗi import 503 là mô phỏng có chủ đích trong namespace QA; retry thực dùng cache của Service Worker trong lúc server QA từ chối đường dẫn tương ứng.

PWA ghi nhận cache release mới với 194 tài nguyên shell và 427 tài nguyên lazy (377 SVG + 50 WebP). Các đường dẫn truy cập tài khoản bị loại khỏi cache. Toàn 622 phản hồi HTTP trong manifest khớp hash, nhưng điều này không được quy đổi thành việc mọi WebP đều đã qua quan sát hình ảnh. Các WebP được giải mã và xem là những ID nêu trong từng kiểm tra.

## Quan sát ảnh và console

Bốn JPEG dưới đây là ảnh viewport nguyên bản của trình duyệt, có iframe CSS 375px. Chúng không bị crop/re-encode và không đại diện cho thiết bị Android/iOS vật lý. Ảnh đối thủ cho thấy lưới 20 và khung Lang Kiếp Lôi sau chuyển focus; đồ giám cho thấy Mộc Ngẫu Cơ Quan có ảnh, màu phẩm chất và dấu đã nhận; chương núi cho thấy nội dung cuối “Ghi tên chặng nhập đạo”.

### SITE_R4_R12_ENEMY_GRID_MOBILE_375.jpg

![Viewport screenshot of 375px CSS iframe: 20 enemy cells and selected ordinary actor. Boss portrait and crown remain specific to opening boss.](assets/SITE_R4_R12_ENEMY_GRID_MOBILE_375.jpg)

SHA256: 5832a9a818c940c01fee0c07ca820517391e9a848d19a53384281be8c8734716; 67782 byte; JPEG 1363×936.

### SITE_R4_R12_ENEMY_IDENTITY_MOBILE_375.jpg

![Same fixture scrolled within frame: focused ordinary Lang Kiếp Lôi uses its mountain glyph, name, stage and HP/MP, not the opening ascensionkeeper portrait.](assets/SITE_R4_R12_ENEMY_IDENTITY_MOBILE_375.jpg)

SHA256: 2e3320a80254ee2cfc5f624d42c5e589aa51b22c182dc445b60e2f6308b08d68; 62676 byte; JPEG 1348×926.

### SITE_R4_R12_CODEX_ART_MOBILE_375.jpg

![Mộc Ngẫu Cơ Quan claimed list card: physical portrait, colored quality text/ring and check badge remain visible, reward marked received.](assets/SITE_R4_R12_CODEX_ART_MOBILE_375.jpg)

SHA256: 0b593a2b3022e065fc0d7b4f66eac182c29d60d9715ef7d4dc1fa8d4063c0704; 51721 byte; JPEG 1348×926.

### SITE_R4_R12_MOUNTAIN_STORY_MOBILE_375.jpg

![Completed mountain history scrolled to final rows: descriptions readable at 375px and final Ghi tên chặng nhập đạo present.](assets/SITE_R4_R12_MOUNTAIN_STORY_MOBILE_375.jpg)

SHA256: a38368c5b670e4d0954eba8fa080a6f55cedbf737ff530d1ebf74367d500f41d; 78791 byte; JPEG 1348×926.

Console được yêu cầu tối đa 100 bản ghi nhưng API trả 20; 17 nằm trong khoảng chạy và đều là lỗi gửi metadata của extension Chrome. Không có bản ghi khác được trả trong mẫu đó. Đây là quan sát có giới hạn, không phải tuyên bố đã thu toàn bộ sự kiện console/network. Những 404 ảnh và 503 module do QA chủ động tạo được ghi trong các nhóm kiểm thử.

Lần chờ peer trước chạy dùng chuỗi em-dash chính xác không khớp ký tự mojibake của trang peer thử nghiệm; trạng thái thực vẫn Ready và suite chưa bắt đầu. Một lần chụp vùng trang dài bị timeout; ảnh lưu dùng API viewport thông thường và cuộn native. Không có thay đổi source hoặc rerun 130 vì hai thao tác chuẩn bị/lưu ảnh này.

## Giới hạn và lịch sử được giữ

Các fixture ảnh chủ động đặt eager trước decode có timeout. Việc cache trống trước yêu cầu và có sau tải được kiểm thật, nhưng không chứng minh trình duyệt tự kích hoạt lazy theo viewport. Tên trường lịch sử có chữ natural trong raw JSON không mở rộng phạm vi đó.

Không có chứng nhận tiến triển tự nhiên, cân bằng dài hạn, mọi 300 detail trên browser, physical offline, nâng cấp cache qua nhiều release, Safari/Firefox hoặc mọi thiết bị. Stress 1/10/20 đối thủ là lượt riêng của agent đo tải; báo cáo này không suy FPS/CPU/GPU hoặc tỷ lệ cải thiện V0.5.0 từ kiểm tra chức năng.

Lịch sử R11 lần đầu 125 PASS/2 FAIL cùng diagnostic vẫn được giữ; QA-only correction sau đó có 127/127 riêng trên e399e88c. Lịch sử R9 lần đầu 118 PASS/2 FAIL và việc mất raw khi môi trường rollback cũng giữ nguyên. R12 không thay nhãn hai lần thử đó. 30 tài liệu browser trước R12 được đối chiếu đúng từng byte với HEAD frozen.

Node 1115/1115, lint 315 module/1201 import, build 1286 tham chiếu/623 file và Worker 8237 PASS là bằng chứng integration của owner đã có trong SITE_R12_SOURCE_QA.json. Lượt browser không chạy lại những bộ đó chỉ để tăng số đếm.

**Trạng thái phát hành: NOT_RELEASED bởi lượt QA này.** Không đổi main, Beta, STABLE hoặc Site chính thức. Protected Vercel browser vẫn NOT_VERIFIED. Dự án toàn diện chưa được đánh dấu hoàn thành; gate phát hành và benchmark do owner hợp nhất với các bằng chứng riêng.

## Artifact

- SITE_R4_R12_BROWSER_QA.json: raw 130 nhóm, kết quả và sourceStart/sourceEnd.
- SITE_R4_R12_BROWSER_QA_OBSERVATION.json: phạm vi, bindings, hình ảnh, console và giới hạn.
- evidence/r12/browser-preflight/R12_HARNESS_FIXTURE_PREFLIGHT.json: 5/5 fixture Node trước chạy, không được tính như browser.
- qa/site-r4-browser.mjs: harness frozen; không có diff runtime/harness sau lượt chạy.
