# TTPT-V050-R1 — V0.5.0: Khai Tông Lập Phái

## 1. Mục tiêu và quyền thực hiện

Yêu cầu trực tiếp của chủ dự án trong phiên ngày 10/12/2026: **“Đề xuất nâng cấp, triển khai phiên bản v0.5.0”**. Đặc tả này cụ thể hóa hướng Tông môn trong ROADMAP và Phần 18 của MASTER_PROMPT. Những con số cân bằng là lựa chọn triển khai ban đầu của bản alpha, cần được kiểm chứng; không gán cho người dùng một phê duyệt chi tiết chưa từng có.

Đích sản phẩm: một vòng chơi tông môn hoàn chỉnh trong Phàm Giới, có lựa chọn làm tán tu, gia nhập một môn phái hoặc xây dựng tông môn riêng. Bản ứng viên mang version `0.5.0-alpha.1`. Công việc triển khai diễn ra trên `feature/ttpt-v050-khai-tong`. Beta chỉ được cập nhật khi các gate của nền kế thừa và tính năng mới đều đạt. Không phát sinh dịch vụ trả phí, không merge main và không thay Sites STABLE.

## 2. Nguồn đã xác minh

| Vai trò | Nguồn tại thời điểm khởi động |
|---|---|
| Consolidated source | `4db4f86f3261aa415ee85cc86cc56747de86bb94` |
| Nền mã v0.4.5 được kế thừa | `d9f616bf8f4e0e194be50a07e3d31320a0481d41`, tree `b4dccded3a58df40a796b1f3f99b06cb07308294` |
| Nhánh nền | `feature/ttpt-opt-001-v045` |
| Source tự ghi trong checkpoint nền | `977d9481338ad1919e3fccdf0b134d352b98fa47` — cũ hơn HEAD thực tế; không coi đây là SHA mã mới đã kiểm thử |
| Beta hiện tại | `0.4.4-alpha.1`, source `e8d55847901d47d1b8a22caa79dd65c05a338165` |
| Deployment Beta quan sát được | `dpl_wgYwiU1x4SZ5tRCpnzsALxMpy3ut` |
| Origin | `https://tu-tien-phi-thang-beta.vercel.app/` |
| Dữ liệu | saveVersion 8; nền OPT dùng IndexedDB schema 3 |

204 file cần thiết cho runtime, test và công cụ đã được đọc từ ref bất biến và tính lại Git blob SHA trước khi sửa. Bộ Node nền chạy 508 test, 508 PASS, 0 FAIL/skip. Kết quả này chỉ mô tả nền d9f616b, không phải nghiệm thu v0.5.0. Checkpoint nền còn các gate B–F đang thực hiện, G–I chưa chạy; CI hiện hữu chưa gọi các runner OPT chuyên biệt. Vì vậy không mặc định kế thừa PASS phát hành từ v0.4.4.

## 3. Trải nghiệm và phạm vi

### SECT-01 — Sơn môn và thân phận

Người chơi có thể giữ thân phận tán tu hoặc chọn một trong ba tông môn NPC từ Luyện Khí. Mỗi thời điểm chỉ có một tông môn đang hoạt động. Mỗi môn có tên, giới thiệu và truyền thừa riêng; chọn môn không khóa người chơi khỏi công pháp đã có.

Tám thân phận của môn phái NPC đi từ Tạp dịch, Ngoại môn, Nội môn, Hạch tâm, Chân truyền, Chấp sự, Trưởng lão đến Thái thượng trưởng lão. Tông chủ thuộc tông môn do người chơi sáng lập; Lão tổ là mốc hoàn thiện cơ sở của tông môn riêng. Thăng thân phận cần đồng thời công trạng và cảnh giới; giao diện cho biết điều kiện còn thiếu.

Tách hai đại lượng: **công trạng tích lũy** xác định tiến trình thân phận và **cống hiến khả dụng** dùng đổi thưởng. Mua vật phẩm không làm giảm công trạng đã đạt. Rời môn giữ hồ sơ đã tích lũy, có thời gian chờ chuyển môn và yêu cầu xác nhận; không xóa tài sản hay tông môn đã lập.

### SECT-02 — Nhiệm vụ có tiến độ thật

Người chơi nhận nhiệm vụ trước, sau đó thực hiện hoạt động đang có: tu luyện, chiến thắng, thu thập hoặc chế tạo. Tiến độ lấy từ chênh lệch các bộ đếm thật của `questMetrics()`; riêng tu luyện dùng tổng mili giây thực tế kể từ lúc nhận, tránh cộng nhầm phút lẻ trước nhiệm vụ. Không có nút tự cộng tiến độ. Một nhiệm vụ đang nhận tại mỗi thời điểm; tối đa ba lần nhận thưởng mỗi ngày Việt Nam. Điều kiện mở nhiệm vụ tương ứng với hoạt động thực sự có thể làm.

Baseline, thời điểm nhận và trạng thái nhận thưởng được lưu cùng nhân vật. Nhiệm vụ đang làm được giữ qua ngày; hạn mức được tính theo ngày nhận thưởng. Tải lại, đổi tab hoặc chuyển môn không được tính lại công việc đã trả thưởng. Rời môn kết thúc nhiệm vụ đang nhận và giao diện báo rõ trước khi xác nhận.

### SECT-03 — Đóng góp và bổng lộc

Cống hiến dùng whitelist nguyên liệu đã tồn tại. Giao diện báo số lượng, giá trị công trạng nhận được và phần hạn mức ngày còn lại trước khi xác nhận. Các vật phẩm khóa, yêu thích hoặc đánh dấu phải được bảo vệ. Nguyên liệu nghề được trừ qua `take()` để bảo toàn số lượng theo phẩm chất và dấu đánh dấu.

Bổng lộc nhận tối đa một lần/ngày cho toàn nhân vật. Đổi môn không tạo thêm lượt. Không truy lĩnh toàn bộ các ngày đã vắng mặt. Hạn mức cống hiến, nhiệm vụ, bổng lộc và stock cửa hàng dùng ledger chu kỳ toàn cục của nhân vật.

### SECT-04 — Kho tông môn và Tàng Kinh Các

Đổi tài nguyên tiêu hao và bí tịch có thật trong game bằng cống hiến. Mỗi mặt hàng có điều kiện thân phận/cảnh giới, giá và stock công khai. Trước khi trừ tiền phải kiểm tra sức chứa toàn bộ phần thưởng; không trừ cống hiến nếu túi hoặc số bản bí tịch đã đầy.

Bí tịch nhận qua hệ thống `grantBook()` hiện hữu. Nhận sách và học sách là hai bước: học vẫn kiểm cảnh giới, điều kiện, chi phí và giới hạn công pháp của hệ Tu đạo. Không tạo bộ chỉ số chiến đấu thứ hai; bản alpha này không thêm một tầng bonus tông môn ngoài các trần hiện có.

### SECT-05 — Khai tông tại Kim Đan

Khi đạt Kim Đan và đủ chi phí công bố, người chơi có thể đặt tên và sáng lập một tông môn riêng. Mỗi nhân vật tối đa một tông môn tự lập, có mã định danh ổn định. Tên là văn bản thuần được kiểm giới hạn và escape khi hiển thị.

Tông môn riêng có ba công trình, mỗi công trình năm cấp nâng cấp. Bậc công trình giới hạn sức chứa hoặc hiệu quả hoạt động tông môn. Xây dựng tiêu hao tài nguyên thật, có bản xem trước và kiểm lại trong giao dịch; không tự động nâng cấp.

### SECT-06 — Đệ tử NPC và công việc

Tuyển tối đa chín đệ tử NPC, trong giới hạn công trình và tài nguyên. Người chơi chọn phân công, xem thời gian cùng phần thưởng rồi xác nhận. Một đệ tử chỉ làm một công việc. Công việc có thời hạn hữu hạn, thưởng nguyên liệu đã có và nhận một lần; không phát sinh vòng sản xuất vô hạn trong lúc offline.

Hệ thống lưu công việc đang chạy và mốc hoàn thành. Hoạt động tiếp tục chờ khi người chơi rời trang; khi quay lại đủ thời gian có thể nhận thưởng. Không dùng renderer hoặc vòng update giao diện để tạo thưởng.

### SECT-07 — Giao diện và hướng dẫn

Một mục **Tông môn** trên điều hướng chính, hoạt động trên desktop và màn hình hẹp. Bố cục gồm lựa chọn sơn môn, hồ sơ/công trạng, bảng nhiệm vụ, đóng góp/bổng lộc, kho/truyền thừa và khu quản lý tông môn riêng. Mọi hành động bị khóa có lý do bằng tiếng Việt.

Tải các module giao diện/hành động tông môn khi người chơi mở mục này để hạn chế tăng chi phí khởi động. Giữ phong cách ngọc/vàng, tương phản chữ, bàn phím, nút chạm và chế độ giảm chuyển động hiện có. Không đưa mã revision, request ID hoặc chi tiết CI vào giao diện người chơi.

### SECT-08 — Dữ liệu và chống nhận trùng

Giữ saveVersion 8, thêm tùy chọn `character.sect.version: 1`. Bản cũ chưa có `sect` đọc và chơi như trước; không thêm state chỉ vì xem màn hình. Chỉ một thao tác thành công mới tạo extension. Giữ unknown keys, bản gốc trước lần thêm extension, current và backup nguyên tử.

`sect.version > 1` báo bản lưu mới hơn và chặn ghi, không tự rơi về backup cũ. Mọi hành động dùng expected revision và request ID; có receipt giới hạn kích thước. Khi receipt cũ hết cửa sổ lưu, revision đã đổi vẫn chặn replay. Dialog gắn với nhân vật, thao tác và snapshot lúc mở. Writer lease/epoch của nền vẫn là lớp quyết định quyền ghi.

## 4. Hợp đồng kỹ thuật

| Thành phần | Trách nhiệm |
|---|---|
| `game/sect/catalog.js` | ID ổn định, môn phái, thân phận, nhiệm vụ, giá/stock, công trình, nghề đệ tử |
| `game/sect/state.js` | Optional state, kiểm hợp lệ, giới hạn, bảo toàn phần mở rộng |
| `game/sect/index.js` và module engine cùng thư mục | Offer, action, view model thuần, time ledger và receipts |
| `ui/sect-views.js` | Hiển thị model, chi phí, điều kiện, kết quả; không sửa nhân vật |
| `ui/sect-actions.js` | Xác nhận, khóa slot/revision/nonce, gọi mutate thực |
| `game/storage.js` | Kiểm future extension và bảo toàn raw trước khi thêm tông môn |
| `app.js`, `ui/views.js` | Tải và điều hướng module tông môn |
| `sw.js`, `index.html`, build | Nhận diện phiên bản, cache module, CSS và tải động |

API công khai: `sectViewModel(c, now)`, `sectOffer(c, command, args, now)`, `performSectAction(c, command, args, {expectedRevision, requestId, now})`, `validSect(c)`. Mỗi command thực thi trên bản sao, kiểm đủ điều kiện trước khi commit trạng thái; lỗi giữ nguyên tài nguyên và tiến độ. Tất cả timestamp/chỉ số/ID được kiểm miền hợp lệ.

## 5. Cân bằng và giới hạn nội dung

Các giá và mốc cụ thể nằm tập trung trong catalog, được đưa vào báo cáo kiểm thử cùng hash mã. Phải phân biệt mô phỏng tự kiếm tài nguyên với fixture cấp sẵn để thử trường hợp biên. Kiểm cả tán tu, ba môn phái và tông môn riêng, nhiều độ khó; quan sát tài nguyên ròng, tiến độ thân phận, chu kỳ nhiệm vụ và thời gian mở chức năng.

Không trả thưởng công huân từ công việc đệ tử để hạn chế vòng tự sinh điểm. Hạn mức ngày không reset khi đổi môn. Stock và chi phí đổi vật phẩm phải tránh vòng mua → cống hiến → mua sinh lời vô hạn. Không tịch thu vật phẩm cũ để cân bằng hệ thống mới.

Những nội dung ngoài bản alpha này: tranh đoạt tài nguyên bằng trận đấu NPC chuyên biệt, bang hội nhiều người, chat, PvP, giao dịch người chơi, tài khoản/cloud sync và giới mới. Đây là backlog được nêu rõ, không hiển thị như tính năng đã hoàn tất. Tranh đoạt NPC sau này phải dùng combat engine thật với kết quả và chi phí có thể kiểm chứng.

## 6. Tiêu chí nghiệm thu và Gate A–I

| Gate | Điều kiện cho ứng viên v0.5.0 |
|---|---|
| A | Nguồn/SHA, scope, Beta, các gate nền đang mở và nhánh độc lập được đối chiếu |
| B | Vòng chơi tông môn, failure cases, ledger ngày, dữ liệu hợp lệ và idempotency có test thực |
| C | Điều khiển UI gọi logic thật; build đầy đủ tài nguyên; module tải động có đường lỗi/thử lại |
| D | Save8/legacy/future/unknown keys; current-backup-preserved; reload/export/import; stale writer và nhận thưởng lặp |
| E | Mô phỏng nguồn/tiêu tông môn, không tiền âm/nhân thưởng/vòng lợi vô hạn; các yêu cầu OPT R2 kế thừa có bằng chứng |
| F | Chromium desktop/mobile, responsive/bàn phím, PWA và đo baseline-candidate; không ghi giả lập là thiết bị thật |
| G | Review độc lập, mọi lỗi P0/P1 được xử lý; CI đúng source commit chạy cả nhóm mới và các nhóm OPT cần thiết |
| H | Preview đúng source READY, smoke tổng hợp và rollback tương thích; chỉ sau đó mới chuyển Beta khi đủ A–G |
| I | Kiểm alias/source/public assets/gameplay sau phát hành, checkpoint và artifact đúng SHA |

Số test không thay độ bao phủ. Không lấy 508 test nền hoặc CI v0.4.4 làm chứng cứ v0.5.0. Các mục tiêu hiệu năng R2 còn hiệu lực với nền đã kế thừa: cold boot −30%, offline settlement −40%, xử lý màn nặng −40%, memory −20%, redundant writes −50%, thao tác lặp mục tiêu giảm ít nhất 60%. Phải đo từng mục, không đổi workload để làm đẹp kết quả.

## 7. Kế hoạch phát hành và khôi phục

Giữ nguyên origin Beta để không thay kho dữ liệu theo origin. V0.4.4 mở DB schema 2, trong khi nền OPT mở schema 3; vì vậy **không dùng v0.4.4 như rollback có thể ghi bản lưu v0.5.0**. Chọn bản sửa tiến hoặc reader tương thích schema 3/save8/sect1. Trang phục hồi chỉ đọc và xuất bản gốc là đường hỗ trợ, không đồng nghĩa đã phục hồi đầy đủ gameplay.

Checkpoint lưu candidate SOURCE_SHA bất biến ở commit hồ sơ riêng để tránh tự tham chiếu. Ghi riêng trạng thái implementation, test, Preview và Beta; READY của Vercel hoặc CI xanh riêng phần mới không thay gate phát hành còn thiếu. Nếu gate chưa đạt, báo điều kiện và bằng chứng cụ thể, tiếp tục phần độc lập trong phạm vi đã giao.

## 8. Nguồn đối chiếu

- [ROADMAP tại nền](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/blob/d9f616bf8f4e0e194be50a07e3d31320a0481d41/ROADMAP.md)
- [MASTER_PROMPT Phần 18](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/blob/d9f616bf8f4e0e194be50a07e3d31320a0481d41/MASTER_PROMPT.md#L612-L639)
- [Checkpoint nền](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/blob/d9f616bf8f4e0e194be50a07e3d31320a0481d41/CHECKPOINT.json)
- [Đặc tả OPT R2](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/blob/d9f616bf8f4e0e194be50a07e3d31320a0481d41/docs/APPROVED_SPEC_TTPT_OPT_001_R2.md)
- [Beta đang phục vụ khi tiếp quản](https://tu-tien-phi-thang-beta.vercel.app/)
