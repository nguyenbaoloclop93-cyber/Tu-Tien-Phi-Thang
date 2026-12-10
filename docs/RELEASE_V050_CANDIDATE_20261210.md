# Báo cáo triển khai ứng viên v0.5.0 — Khai Tông Lập Phái

Ngày: **10/12/2026**, giờ Việt Nam. Bản mã: **0.5.0-alpha.1**.

**Đã triển khai tính năng và tạo ứng viên có mã nguồn xác định. Chưa phát hành Preview hoặc Beta vì Gate F chưa đạt hai mục tiêu hiệu năng.** Đây là báo cáo triển khai ứng viên, không phải thông báo phát hành thành công.

## 1. Định hướng nâng cấp và phần đã thực hiện

V0.5.0 mở vòng chơi tông môn trong Phàm Giới: người chơi có thể tiếp tục làm tán tu, gia nhập môn phái hoặc tự lập tông. Phạm vi lấy từ ROADMAP và Phần 18 của MASTER_PROMPT, được cụ thể hóa tại [TTPT-V050-R1](SPEC_TTPT_V050_R1.md). Các mức giá, thời gian và hạn mức là lựa chọn cân bằng của bản alpha, có thể được điều chỉnh qua bằng chứng chơi thử tiếp theo.

| Nhóm | Nội dung đã có trong mã |
|---|---|
| Sơn môn và thân phận | Ba NPC: Thanh Vân Kiếm Tông, Linh Dược Cốc, Thiên Công Môn; gia nhập từ Luyện Khí. Tám thân phận NPC, từ Tạp dịch đến Thái thượng trưởng lão. |
| Nhiệm vụ tông môn | Tu luyện, thắng trận, thu thập và chế tạo; tiến độ bắt đầu sau khi nhận nhiệm vụ và lấy từ hoạt động thật. |
| Công trạng, cống hiến và bổng lộc | Công trạng tích lũy dùng thăng thân phận; cống hiến khả dụng dùng đổi hàng. Chi tiêu không xóa công trạng. Bổng lộc và hạn mức ngày dùng chung toàn nhân vật. |
| Kho và bí tịch | Sáu lựa chọn đổi tài nguyên/bí tịch, có giá, stock và điều kiện rõ ràng. Bí tịch được trao qua hệ thống sách hiện có; học sách vẫn tuân thủ điều kiện của hệ Tu đạo. |
| Khai tông | Từ Kim Đan có thể đặt tên và lập một tông môn riêng; tối đa một tông tự lập cho mỗi nhân vật. |
| Công trình và đệ tử | Chính Điện, Tàng Kinh Các, Bách Nghệ Đường; mỗi công trình năm cấp. Tối đa chín đệ tử với ba nghề và công việc hữu hạn. |
| Giao diện | Mục Tông môn có lựa chọn môn, thân phận, nhiệm vụ, đóng góp, kho và quản lý tông riêng; tải giao diện/hành động khi cần. |
| Dữ liệu | Giữ saveVersion 8; thêm phần tông môn tùy chọn; chống nhận trùng, thao tác sai revision, đổi nhân vật khi dialog đang mở và ghi từ tab không có quyền. |

Các công trình có tác dụng cụ thể: Chính Điện mở chỗ đệ tử và tăng bổng lộc tông chủ; Tàng Kinh Các mở truyền thừa của tông riêng và giảm giá đổi hàng theo cấp; Bách Nghệ Đường tăng lượng nguyên liệu của công việc đệ tử. Bản alpha không thêm một tầng nhân chỉ số chiến đấu mới ngoài các giới hạn đang có.

### Thông số khởi đầu

| Nội dung | Thông số |
|---|---|
| Nhiệm vụ | Một nhiệm vụ đang làm; tối đa ba lần nhận thưởng mỗi ngày Việt Nam |
| Bốn mục tiêu nhiệm vụ | Tu luyện đủ năm phút sau khi nhận; thắng ba trận; hai lượt thu thập; hoặc một mẻ chế tạo |
| Quyên góp | Hai nguyên liệu hợp lệ đổi một điểm; tối đa 60 điểm/ngày; giữ vật phẩm được bảo vệ |
| Chuyển môn | Thời gian chờ sáu giờ; giao diện báo việc kết thúc nhiệm vụ đang làm trước khi xác nhận |
| Lập tông | Kim Đan, 500 linh thạch, 10 Quặng Thiết, 10 Tụ Linh Thảo |
| Công trình/đệ tử | Ba công trình × năm cấp; tối đa chín đệ tử |
| Công việc đệ tử | 30/45/60 phút theo nghề; tốn hai linh thạch khi giao; thưởng nhận một lần |

Công việc đang chạy được lưu qua reload/offline. Chỉ mở giao diện không tự sinh thưởng hoặc tạo thêm dữ liệu tông môn. Khi túi đầy, thao tác nhận/đổi bị từ chối trước khi mất tài nguyên; công việc đã hoàn tất vẫn có thể nhận sau khi có chỗ trống.

Các nội dung chưa thuộc bản alpha này gồm tranh đoạt tài nguyên bằng trận NPC riêng, bang hội nhiều người, chat, PvP, giao dịch người chơi, cloud sync và giới mới. Các mục đó nằm trong backlog và không được trình bày như tính năng đã hoàn thành.

## 2. Nguồn và nhánh

- Nhánh riêng: `feature/ttpt-v050-khai-tong`.
- Source được CI kiểm: **`4ccf96d5e8a4ab217036884f056464a06aff50f4`**.
- Git tree: `0b44711b05a69831f90946a17f3de20c2ae3f7e3`.
- Nền ban đầu: `d9f616bf8f4e0e194be50a07e3d31320a0481d41`; các sửa lỗi an toàn liên quan đã được tích hợp đến upstream `f5ab31f3d4daf5a0b128e315d124af488b5e701e`.
- [Draft PR #1](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/pull/1) hướng vào nhánh nền v0.4.5, không hướng vào main.
- [CI của ứng viên](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48462834195).

Gói source do CI xuất có **311 tệp**. Tất cả Git blob SHA đã được đối chiếu với tree bất biến; comment của git archive và SOURCE_SHA đều trùng commit trên. Build tái tạo không thay đổi các runtime assets được duy trì trong `dist/`.

SHA-256 của source ZIP: `d2989bd10ca11db6350ae8cd088265c744a95f1bc8da20dbc39d25988b08deb9`. Hồ sơ nghiệm thu được lưu sau source đã kiểm để tránh tự tham chiếu SHA; các bản ghi sau đó không được coi là đã nằm trong source ZIP ban đầu.

## 3. Kiểm thử và phạm vi bằng chứng

**CI kết thúc lúc 10:28:51 ngày 10/12/2026: 16/17 job SUCCESS, một job hiệu năng FAIL.** Kết luận chung của workflow là failure; không ghi CI xanh. Toàn bộ dữ liệu kiểm thử là mô phỏng. Không có bản lưu người chơi thật được đưa vào test hoặc artifact.

| Bộ kiểm | Kết quả và phạm vi |
|---|---|
| Node | 674/674 PASS, không FAIL/skip, trên đúng source ứng viên |
| Browser | Sáu job PASS, tổng 392 checks: G8 95, OPT 186, Tông môn 51, lazy UI 7, encounter 12, recovery 41 |
| Harness trình duyệt | Tám checks riêng PASS; không cộng thành gameplay checks |
| Tông môn tự nhiên | 21/21 kịch bản × 365 ngày: năm độ khó × (tán tu + ba NPC), thêm một founder normal |
| Kinh tế kế thừa | 20 kịch bản guided × 365 ngày; hai kịch bản normal × 1.095 ngày; sáu kịch bản EXP × 365 ngày; không lỗi kỹ thuật |
| Fixture cân bằng EXP | 2.400 companion + 30 combat cases PASS; có cấp tài nguyên nên không dùng làm chứng cứ tiến trình tự nhiên |
| Ngoại tuyến | 24/24 case, sáu chiến lược, fixture fresh/mid, giới hạn 8/12 giờ; 2.880 lượt kiểm lát lưu và hai ca phục hồi sau gián đoạn |
| OPT dài hạn | 60/60 case × 1.095 ngày, 66.180 validation và 480 replay, không lỗi kỹ thuật; verifier và đối chiếu độc lập 67/67 tệp đều PASS |

Mô phỏng tông môn dùng một build khởi đầu guardian. Mười lăm cặp NPC/tán tu có cùng stage vào ngày 365 trong chính sách này. Founder normal đạt điều kiện Kim Đan ngày 8, lập tông ngày 9 sau khi tự thu thập nguyên liệu, và đến ngày 365 có ba công trình cấp 5, chín đệ tử, 3.122 công việc nhận thưởng. Chín công việc còn chờ khớp số đệ tử. Sổ thu/chi của cả 21 case đối soát đúng, số dư không âm.

Các mốc trên không phải cam kết tốc độ cho mọi người chơi. Ma trận founder mới có một chính sách normal; không suy diễn thành mọi độ khó/build đều đã được kiểm chứng. Ma trận OPT ba năm dùng sáu chiến lược, hai seed và bốn build luân phiên; không phải tích đầy đủ của năm độ khó × sáu chiến lược × bốn build × hai seed.

Kết quả OPT cuối kỳ có **3/60 case đạt cảnh giới cuối**; 57 case còn lại dừng theo ngưỡng xác suất đột phá 50% của policy. Các case đó không có core blocker còn thiếu ở checkpoint cuối nhưng xác suất dưới mức đã chọn; driver cũng không ép đột phá dưới ngưỡng. Do đó PASS của ma trận chứng minh ổn định và các invariant trong workload, không chứng minh mọi cách chơi hoàn tất tiến trình. Sổ `income/spending` OPT chỉ ghi các thao tác được wrapper theo dõi, không được dùng để khẳng định đã đối soát toàn bộ thu/chi của auto tick.

Ma trận offline bật cả 24 policy nhưng chỉ 23 counter action có thực thi: AUTO-03 đã rèn căn cơ trước khi AUTO-04 cần chạy. Đây là giới hạn coverage, không tự chứng minh lỗi gameplay. [Proof bổ sung tại local](qa/v050-4ccf96d5/auto04-local/review.md) đã PASS 77 assertions trong năm case: ba đường kết toán đều chạy AUTO-04 mười lần, tăng căn cơ 1 → 3, khớp toàn bộ character trừ log trình bày; opt-out và thiếu cảnh giới đều không chạy. Runtime khớp source đã kiểm trước/sau. Đây là bằng chứng bổ sung sau CI, không cộng vào 392 browser checks hoặc sửa số liệu artifact gốc.

### Những lỗi cụ thể đã xử lý

- Nhiệm vụ tu luyện trước đây có thể nhận nhầm phần phút tích lũy trước lúc nhận việc. Hiện kiểm theo mili giây thực, từ chối ở 241.000/299.999 ms và chỉ nhận khi đủ 300.000 ms.
- Màn Tông môn khóa 13 nhóm điều khiển sửa dữ liệu khi tab chỉ đọc; writer fencing vẫn kiểm lần nữa ở tầng lưu.
- Chuyển sang thuật toán cơ duyên ổn định khi import không làm reroll hoặc mất trạng thái nhận thưởng của bộ cơ duyên cũ.
- Dialog xác nhận gắn với nhân vật và snapshot lúc mở; đổi slot, đóng hoặc thay dialog làm mất hiệu lực thao tác cũ.
- Worker mới chờ tab cũ đóng; lỗi cài đặt chỉ xóa cache của bản đang cài.
- Lượt CI đầu phát hiện bộ chờ async của Playwright có thể kết thúc dù predicate trả false. Hai mươi chỗ chờ đã được sửa bằng helper đợi kết quả thật, giữ lỗi gốc và deadline; lượt CI hiện tại xác nhận cả sáu browser suites cùng proof helper đã qua.

Không phát hiện P0/P1 trong phạm vi review và kiểm thử đã nêu. Chromium viewport 320/390/768/1366 px và các luồng PWA không thay thế nghiệm thu Android/iOS vật lý hoặc Safari/Firefox; các nền tảng đó vẫn chưa được xác minh trực tiếp.

## 4. Gate F — điều kiện chặn phát hành

Phép đo so v0.4.4 với source hiện tại dùng bảy mẫu mỗi phía, viewport 390×844, CPU ×4, độ trễ 40 ms, băng thông 10 Mbps, HTTP cache lạnh, Service Worker bị chặn và 180 log. Heap được đo sau GC. Không giảm workload hoặc nới ngưỡng.

| Chỉ số | Baseline v0.4.4 | V0.5.0 | Kết quả | Yêu cầu |
|---|---:|---:|---:|---:|
| Khởi động | 1.893,6 ms | 2.090,6 ms | Chậm hơn 10,40% — FAIL | Giảm ít nhất 30% |
| Kết toán ngoại tuyến | 1,880881 ms | 0,561116 ms | Giảm 70,17% — PASS | Giảm ít nhất 40% |
| Xử lý màn hình nặng | 14,882864 ms | 0,175176 ms | Giảm 98,82% — PASS | Giảm ít nhất 40% |
| JS heap | 4.150.196 B | 3.963.548 B | Giảm 4,50% — FAIL | Giảm ít nhất 20% |
| Ghi lưu dư | 9 | 2 | Giảm 77,78% — PASS | Giảm ít nhất 50% |
| Thao tác lặp | 11 lần bấm | 3 lần bấm | Giảm 72,73% — PASS | Giảm ít nhất 60% |

Phép đo màn hình nặng là thời gian sinh nội dung nhật ký theo harness, không phải FPS hoặc thời gian GPU vẽ trang. Phép đo kết toán là xử lý engine trong workload cố định.

Bài thao tác lặp gồm đúng mười phiên tĩnh tâm 30 giây, tính cả bước thiết lập; nếu thêm một lần bấm dừng tự động thì còn giảm 63,64%. Kết quả tài nguyên/RNG được so bằng nhau. Đây là một workflow đại diện, không phải mức giảm cho mọi thao tác trong game.

Thời gian runner giữa các lượt có dao động. Báo cáo giữ kết quả hiện tại và ghi rõ phạm vi; không chọn lại lượt có số đẹp hơn. Các phép kiểm nguồn, runtime, cấu hình và oracle đều PASS nhưng không thay thế hai ngưỡng còn thiếu.

Tối ưu đã thực hiện gồm tải giao diện theo màn hình, giảm allocation catalog, dùng formatter được cache và hạn chế render/lưu dư. Phân tích heap không cho thấy một bản vá rò rỉ nhỏ có thể giải quyết phần thiếu. Hướng cần đánh giá tiếp là tách phần kiểm dữ liệu/chỉ số/timer khỏi command executor và chuẩn bị module cần thiết trước transaction. Chưa có bằng chứng hướng này đạt đủ mức giảm, nên không được dùng như cam kết. Chi tiết tại [V050_RELEASE_BLOCKERS](V050_RELEASE_BLOCKERS.md).

## 5. Dữ liệu và phát hành

Dữ liệu giữ saveVersion 8 và schema IndexedDB 3 của nền OPT. Phần tông môn mới là tùy chọn. Bản gốc được giữ khi thêm extension lần đầu; unknown keys, current, backup, import/export và nhiệm vụ/công việc đang chờ được kiểm. Save có phiên bản tông môn tương lai bị chặn ghi trước khi xét fallback.

Reader phục hồi chỉ đọc/xuất đã qua 41 kiểm tra cùng origin, gồm chuyển worker và quay lại game tương thích. Nó không phải gameplay rollback. Beta v0.4.4 dùng DB2 nên không thể được ghi là rollback có thể sửa DB3. Chưa có deployment ID cho recovery/v0.5, vì vậy các trường đó vẫn để trống đúng trạng thái.

Xác minh live lại lúc **10:30 ngày 10/12/2026**: Beta vẫn ở source `e8d55847901d47d1b8a22caa79dd65c05a338165`, deployment `dpl_wgYwiU1x4SZ5tRCpnzsALxMpy3ut`; main vẫn `f755eec6d586f13d57df3da1265fd49afa946d04`. Không tìm thấy deployment của source v0.5 hiện tại. Git auto deployment bị tắt.

Theo Tu Tiên DevOps và các tiêu chí R2 đã kế thừa, chỉ phát hành sau khi các gate bắt buộc đạt. Bản này hiện được giữ ở trạng thái **HOLD tại Gate F**. Bước tiếp theo là hoàn tất tối ưu có bằng chứng, chạy lại phần bị ảnh hưởng/CI ứng viên kế tiếp, rồi mới đóng gói đúng contract Beta, tạo Preview, xác minh phương án khôi phục và chuyển Beta. Không có tiến trình triển khai nền được hứa sau khi kết thúc phiên.

### Trạng thái Gate cuối

| Gate | Trạng thái | Phạm vi |
|---|---|---|
| A–E | PASS theo bằng chứng và giới hạn đã ghi | Nguồn, logic, tích hợp, dữ liệu và ma trận mô phỏng |
| F | NEEDS_REWORK | Khởi động và JS heap chưa đạt |
| G | NEEDS_REWORK | CI tổng thể chưa PASS vì job hiệu năng |
| H–I | BLOCKED | Chưa tạo/phát hành deployment v0.5.0 |

## 6. Hồ sơ bàn giao

- [Đặc tả và đề xuất đầy đủ](SPEC_TTPT_V050_R1.md).
- [Phát hiện QA và quyết định kỹ thuật](V050_QA_FINDINGS.md).
- [Điều kiện phát hành còn thiếu](V050_RELEASE_BLOCKERS.md).
- [Kế hoạch phục hồi](V050_RECOVERY_PLAN.md).
- [Bằng chứng source hiện tại](qa/v050-4ccf96d5/).
- [Checkpoint](../CHECKPOINT.json).

Gói bàn giao giữ source ZIP của CI nguyên byte, kèm checkpoint/báo cáo và bằng chứng riêng. Source archive là mã nguồn; chưa phải artifact Vercel/Sites có thể triển khai bằng cách tải nguyên thư mục lên. Cần đóng gói theo access contract của môi trường đích.
