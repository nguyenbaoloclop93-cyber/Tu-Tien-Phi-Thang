# Chiến Đấu Vô Hạn – Vạn Vật Khai Linh

## Giai đoạn 0 — Nguồn và phạm vi

- Nhánh phát triển `development/ttpt-combat-expansion-001`, tách từ `main` tại `876feed5a7ab2fcd8e00513ff536dab3f79fc4d0`, tree `9c2f01b93deca5e4c7c5a2cd501434811c78c46c`.
- Site chính thức `tutienphithang.coralwatermelon256.chatgpt.site`, project `appgprj_6b1b872c93f8819185837b626d06c0b8`, version 8, release `0.4.27-site-action-dots`. Commit Sites `9c51d32a83624b9be7de03e402e410d377c9bde8`; cùng tree với nguồn GitHub. Runtime SHA-256 `0932435fbcbe069afdf3952ab209bacee95c317d482ec53f07a83a3144e5b18f`. [CI nguồn](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48823795789).
- `docs/SITES_CHECKPOINT.json` và checkpoint Beta mô tả các lần phát hành trước. Beta V0.4.5 tại `a69dd2d` vẫn là nguồn đối chứng quy tắc tu luyện. Nhánh R2 V0.5.0 tại `752fbf90` là công việc riêng. Cả hai đều đứng ngoài cây nguồn đang vận hành.
- `AGENTS.md`, `package.json`, lockfile và CI đã được đối chiếu. Nguồn là ES modules trong `dist/`. Worker do `npm run build` sinh ra. CI chạy lint, Node, build và kiểm hợp đồng Worker khi push nhánh `development/**`. Bản phát hành hiện có giữ Save 8, IndexedDB 3, OPT 6, ruleset `beta-a69dd2d`.

| Giai đoạn | Hiện trạng ở nền và phạm vi chủ trì | Kiểm thử đích |
| --- | --- | --- |
| 1 | Có bảng gợi ý đường tu và đồ giám. Nhóm UI bổ sung hướng dẫn tùy chọn và cẩm nang trên các route hiện hữu. | CT-17, tạo mới, nhập cũ, tải lại, di động |
| 2 | Đã có ETA, điều kiện, biên nhận và hiệu ứng đột phá. Nhóm UI đối chiếu thiếu sót trong `cultivate-view`, các view chuẩn bị và kết quả. | CT-18 |
| 3 | Trận lưu theo nhân vật, mô phỏng qua `settleSlot`. Nhóm gameplay sở hữu `engine`, `combat`, `turns`, `stats` và ranh giới ghi nhận. CT-01 xung đột với hợp đồng đột phá Beta. | CT-01–07, CT-16 |
| 4 | Có trang chiến, nhật ký lượt và chi tiết quái. Nhóm UI phụ trách thanh thu nhỏ và view trên màn hình hẹp sau khi khóa giao diện engine. | CT-04–05, CT-19 |
| 5 | Có hồ sơ quái, khu vực, kỹ năng và độ khó ở các catalog. Nhóm dữ liệu đấu đối chiếu phân cấp, vai trò và hệ số trước khi bổ sung. | CT-08–09 |
| 6 | Có bảng rơi theo quái, giao dịch thưởng và một số biên nhận chờ. Nhóm chiến lợi phẩm xác minh tỷ lệ seed và xử lý đầy túi trong từng nguồn. | CT-10–11, CT-13, CT-24 |
| 7 | Vật phẩm có nhiều catalog thực thi và dữ liệu mở rộng cũ. Nhóm nội dung đếm ID theo nhóm có công dụng và nguồn nhận trước khi bù số lượng. | Liên kết catalog, vật phẩm cũ và nguồn nhận |
| 8 | Túi hiện có lọc, hạng và các dòng vật liệu. Nhóm túi và kinh tế đối chiếu cách tính dung lượng, mua ô, hoàn trả, khóa vật phẩm và giao dịch nhiều tab. | CT-11–12, CT-20–22 |
| 9 | Đã có sự kiện chiến đấu và Tu Hành Ký. Nhóm giao diện thừa hưởng sự kiện từ nhóm engine để bổ sung thống kê. | Kết quả chiến, tải lại, di động |
| 10 | Có script cân bằng cũ. Nhóm kinh tế chạy 8 hồ sơ ở 6 mốc thời gian sau khi các bảng giao dịch ổn định. | Nguồn/đích tiền, tiến độ, hiệu năng |
| 11 | Có hồi quy Beta, fixture nhập nhiều phiên bản và kiểm quyền ghi. Nhóm QA bổ sung ma trận CT trên cùng SHA ứng viên với các lỗi lưu trữ. | CT-01–25, đặc biệt CT-14–15, CT-23, CT-25 |
| 12 | Chờ kết quả các giai đoạn và Gate A–I; chỉ lập ứng viên khi đủ bằng chứng và không còn P0/P1. | CI, giao diện thực tế, tương thích và cân bằng |

### CT-01

`AGENTS.md`, `SITES_CULTIVATION_TRANSFER.md` và `assertBreakthroughReady` xác nhận quy tắc Beta chặn đột phá khi còn trận. Luồng này có biên nhận và kiểm thử hồi quy riêng. Sau khi xác minh xung đột, chủ dự án chọn cho phép thao tác cả trong trận đã lưu, với điều kiện kiểm chứng HP và tiến trình trận. Hợp đồng giữ HP, danh tính trận, lượt, kết quả đã chốt và biên nhận trong cùng giao dịch là cổng của giai đoạn 3.

Kiểm kê và thiết lập nhánh hoàn tất. Các kết quả lịch sử ở trên là bằng chứng của nền, chưa được tính là nghiệm thu các kịch bản CT của đợt này. Master Prompt đợt này giới hạn ở nhánh phát triển; chưa mở ứng viên hoặc phát hành.

## Giai đoạn 1 — Tiên Lộ Chỉ Nam

- Tạo nhân vật mới trên UI mở lời chào với ba lựa chọn. Hướng dẫn 12 bước có thể đóng, mở lại, quay lui, bỏ qua và tìm khu vực được mô tả. Cẩm nang 13 chuyên mục có tìm kiếm tiếng Việt có dấu và không dấu trên cả menu máy tính và di động.
- Tiến độ hướng dẫn thuộc tài khoản và mã nhân vật trên trình duyệt. Đây là tùy chọn giao diện. Không thay Save 8, DB 3, OPT 6, hợp đồng nhập/xuất, giao dịch hay vòng lặp mô phỏng.
- Tệp nguồn: `dist/app.js`, `dist/ui/views.js`, `dist/ui/immortal-guide.js`, `dist/style.css`, `dist/sw.js`. Kiểm thử đơn vị: `tests/immortal-guide.test.js`.
- Chromium local: tạo nhân vật bằng UI, lưu và nạp lại bước 2, bỏ qua và quay lại, highlight mục thật; mở cẩm nang và hướng dẫn trong khi trận giữ nguyên thời điểm bắt đầu, lượt đấu và tu vi tiếp tục tăng (CT-17); menu 375px không tràn ngang. Một ô có sẵn vẫn mở được với Save 8/OPT 6 và trường mở rộng thử nghiệm còn nguyên. Không có lỗi JavaScript.
- Ảnh UI: [lời chào](ttpt-combat-expansion-001/welcome.jpg), [cẩm nang trên điện thoại](ttpt-combat-expansion-001/handbook-mobile.png). Tiến độ hướng dẫn phụ thuộc bộ nhớ tùy chọn của trình duyệt. Chưa kiểm thử bản lưu thực của người chơi trong đợt này.
- Commit `38343db2a725111bc909034370e6844ef2c7dc3b`. [CI đầu tiên](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48869749584) phát hiện thiếu cảnh báo quyền ghi trên trang cẩm nang và tích hợp harness. Bản sửa ở checkpoint giai đoạn 2 đã qua các suite liên quan.

## Giai đoạn 2 — Hiển thị tu luyện và đột phá

- Bổ sung trạng thái có chữ và biểu tượng, tầng hiện tại, căn cơ, đạo tâm, hệ số và phân nguồn tốc độ. Dùng bảng điều kiện, ETA, báo giá và biên nhận sẵn có.
- Khung xác nhận hiển thị cảnh giới đi/đến, xác suất và chi phí từ lần chuẩn bị thực. Kết quả thành công mới có bảng trước/sau của sáu chỉ số trong phiên vừa thao tác. Khi tải lại vẫn đọc được biên nhận sẵn có. Bảng chênh lệch theo phiên chưa được lưu vào bản lưu.
- Tùy chọn hiệu ứng gồm theo hệ thống, đầy đủ, rút gọn và tắt. Nút đóng hiệu ứng chỉ đóng lớp trang trí. Chưa bổ sung bộ hiệu ứng riêng cho từng cảnh giới hay dự báo mức tăng trong khung trước đột phá.
- Tệp chính: `dist/ui/cultivate-view.js`, `dist/ui/cultivation-actions.js`, `dist/ui/optimization-views.js`, `dist/ui/breakthrough-steps.js`, `dist/ui/breakthrough-effects.js`, `dist/breakthrough-effects.css`, `dist/app.js`.
- Chromium local: CT-18 giữ nguyên cảnh giới, sinh lực, linh lực, tài sản và toàn bộ biên nhận sau khi đóng hiệu ứng và tải lại. Đã xác minh bảng sáu chỉ số và chế độ tắt được ghi nhớ. [Ảnh kết quả thực tế](ttpt-combat-expansion-001/breakthrough-result.jpg).
- Commit `49fa2b85b226595da978d7a2a7e50e3b7cc645a8`. [CI](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48870425876) phát hiện oracle HTML chưa nhận vùng cài đặt mới. Checkpoint kế tiếp giữ nguyên HTML cũ ở ngoài đúng một bộ chọn hiệu ứng và xác minh phần bổ sung riêng.

## Giai đoạn 3 — Chỉ số trong trận đang chơi

- Nhánh phát triển áp dụng xác nhận thủ công có biên nhận cho cả trận model 2 tạo từ R22 và trận mới. Tự động đột phá, khảo nghiệm và các khóa nghề chủ động giữ quy tắc cũ.
- Giao dịch đột phá, mặc/tháo từng món và cường hóa cập nhật chỉ số nhân vật đang giao chiến. Tăng HP/MP tối đa không cộng thêm HP/MP hiện tại. Nếu giảm mức tối đa, giá trị hiện có giảm đến ngưỡng mới. Lắp lại vật phẩm không hoàn trả phần đã giảm.
- Không đổi mã trận, đối thủ, RNG chiến đấu, lịch hiệu ứng, thời gian lượt, nhật ký hay sát thương đã ghi khi thao tác tại cùng một mốc. Hệ thống dùng chỉ số mới ở lượt xử lý tiếp theo. Các bộ thiết lập hàng loạt, tinh luyện/khảm và thiết lập đồng hành giữ phạm vi hỗ trợ hiện hành.
- Tệp gameplay: `dist/game/engine.js`, `dist/game/equipment.js`, `dist/game/stats.js`. UI: `dist/ui/adventure-views.js`, `cultivate-view.js`, `forge-views.js`, `immortal-guide.js`, `ready-actions.js`. Bằng chứng: `tests/ttpt-live-battle.test.js` và fixture tổng hợp tạo bằng chính commit R22 `876feed5a7ab2fcd8e00513ff536dab3f79fc4d0`.
- Node xác minh CT-01, CT-02, CT-03, CT-07 và giữ nguyên oracle Beta cố định. Chromium 390 px xác minh CT-01, CT-04, CT-05, CT-19 trên IndexedDB cục bộ. Fixture không phải bản lưu của người chơi. [Ảnh trận trên điện thoại](ttpt-combat-expansion-001/r22-combat-mobile.jpg).
- Commit `c7a4da0b6a965bd852f687b5764dcaf63f6a04d9`. [CI](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48871196859) phát hiện khác biệt dự kiến trong oracle HTML và băm nguồn cố định. Giai đoạn 4 đảo chính xác các thay đổi đã duyệt để tái lập toàn bộ SHA và HTML cũ. Dữ liệu oracle và kỳ vọng Beta giữ nguyên.

## Giai đoạn 4 — Hiển thị trận và chiến báo

- Thanh trạng thái ở ngoài màn Chiến đấu hiển thị đối thủ, hạng hiện có, HP hai bên, thời gian và số quái đã hạ trong phiên săn. Có thể trở về trận, ẩn diễn biến hoặc dừng săn sau trận. Các điều khiển nằm trong luồng trang trên điện thoại.
- Thẻ nhân vật và đối thủ thêm lực chiến, công kích và phòng ngự. Bảng kết quả trận thủ công đọc tiền, tu vi, sát thương, lượt, bạo kích có ghi nhận và chiến lợi phẩm từ kết quả đã chốt. Vật phẩm có ID hiển thị ô hình ảnh và nút mở chi tiết. Hệ thống săn tự động vẫn dùng báo cáo thu gọn, không mở hộp thoại chặn trận.
- Chromium 390 px xác minh thanh xuất hiện ở Túi đồ, nút mở trận giữ cùng biên nhận và chức năng dừng hiển thị chỉ thay diễn biến. [Ảnh thanh chiến đấu](ttpt-combat-expansion-001/combat-strip-mobile.jpg). CT-06 ghi nhận dùng Hồi Linh Đan đúng một lần, tăng linh lực đúng và giữ mốc trận trong Node.
- Chưa thêm nút thực hiện đòn đánh/kỹ năng bằng tay hoặc tạm dừng mô phỏng. Điều khiển dừng hiển thị diễn biến không dừng mô phỏng.
- Commit nghiệm thu phần đã triển khai `ca64b980e260cbf8fab981cc3bcc502f2cdc88b6`. [CI](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48872409582) hoàn tất.

## Kiểm kê giai đoạn 5–8

- Catalog R22 có 300 quái ở 55 khu vực, gồm 200 thường, 59 tinh anh, 19 thủ lĩnh, 11 boss khu vực và 11 boss ẩn. Các hạng này đang điều khiển hành vi và nguồn thưởng. Chín phẩm chất mới phải là trường độc lập.
- Có 992 mẫu trang bị và 265 ID vật phẩm chồng được trong hai catalog thời gian chạy. Trong đó có 37 mẫu ở ô vũ khí chính và 12 phi kiếm. Không cộng các mẫu chủ thể, công cụ và các danh mục khác vào mục tiêu vũ khí trước khi xác minh công dụng và nguồn nhận.
- R22 đặt giới hạn nhận trang bị thông thường ở 150 món, validator cho phép tối đa 180 món để đọc phần dư hợp lệ. Validator cũng giới hạn hai hệ số trận `enemy` và `reward` ở 2×. Hợp nhất dung lượng chung và dùng các bảng độ khó mới phải giải quyết việc quay lại client R22. Cần kiểm riêng luồng thưởng nguyên tử khi túi và kho chờ đều đầy.
- [Đường cơ sở kinh tế](ttpt-combat-expansion-001/economy-baseline.md) gồm 48 quan sát từ tám hồ sơ tổng hợp tại ngày 1, 7, 30, 90, 180 và 365. Tái lập bằng `node scripts/balance-combat-expansion-baseline.mjs`. Phép đo sử dụng chiến lợi phẩm và dung lượng hiện tại. Ngưỡng bảo hiểm, phí mua ô túi và cân bằng độ khó mới chưa có kết quả.
- Số ô túi, số món trang bị, số lượng trong một lô có phẩm và giới hạn một ID là các đại lượng riêng. Mã R22 chưa có sức chứa dùng chung. Riêng đường nghề có kiểm trần 999.999.999 mỗi ID, còn đường rơi dùng `addStack` theo miền số nguyên an toàn. Phải hợp nhất tính dung lượng tại thương nhân, chiến đấu, nghề, phần thưởng nhiệm vụ/đồ giám, Đồng hành, Động phủ và Tiên Đạo Các trước khi bật các gói mở túi.
- Nếu nhân trực tiếp cả hai bảng đề xuất, HP cơ sở tối đa 12.533 thành 3.759.900 và chỉ số thưởng cơ sở lớn nhất 301 thành 84.280. Đây là cận từ cấu hình, chưa phải độ khó cân bằng hoặc số tiền rơi thực tế. Cần đối chiếu thời hạn trận 90 giây, tỷ lệ thắng và nguồn/đích linh thạch trước khi áp dụng.

## Checkpoint bảo toàn dữ liệu trước giai đoạn 5–8

- Chủ dự án duyệt giữ Save 8, DB3, OPT6, tạo bản sao tương thích R22 trước nâng cấp, dùng ô hoặc vùng độc lập nếu client R22 không thể bị ngăn ghi một cách an toàn. R22 chọn tên DB cố định theo tài khoản và bỏ qua metadata lạ. Mã mở rộng dùng tên DB riêng theo cùng tài khoản, vẫn ở phiên bản schema 3.
- Tại Cài đặt, thao tác tạo bản sao đọc cùng giao dịch bản chính, bản dự phòng, lịch sử và biên nhận. Bản sao tương thích R22 có SHA-256, revision nguồn và bộ phiên bản. Ghi ô mở rộng, bản sao và biên nhận diễn ra trong cùng giao dịch. Sau commit, đọc lại và xác minh khả năng phục hồi.
- Kho mở rộng có xuất/nhập JSON riêng. Công cụ bảo toàn xuất được bản thô kèm checkpoint ngay cả khi bản chính hỏng. Phục hồi ghi một ô R22 có ID mới và giữ bản gốc trong lịch sử. Tệp mở rộng không được client R22 nhận nhầm là JSON tương thích.
- Chromium local chạy với mã R22 bất biến cùng origin: giao dịch cũ chỉ đổi ô R22, giao dịch mở rộng chỉ đổi ô mở rộng; hai lần tạo đồng thời chỉ ghi một lần; writer khác bị chặn trong kho mở rộng; chặn JSON trùng và bản sao có SHA sai; tiêm lỗi quota không tạo ô dở; xuất/nhập cùng tài khoản trên kho mới và phục hồi từ Cài đặt đều qua. Đã kiểm tra nguồn R22 còn nguyên. [Ảnh thao tác phục hồi](ttpt-combat-expansion-001/storage-restore.jpg).
- Tệp chính: `dist/scope.js`, `dist/game/expanded-save.js`, `dist/game/rollback-storage.js`, `dist/app.js`, `dist/ui/views.js`, `dist/recovery.js`, `dist/boot.js`. Kiểm thử `tests/expanded-save-scope.test.js` và `scripts/verify-expansion-storage.mjs`. Bản lưu qua kiểm thử là tổng hợp.
- Phần lưu trữ đã có đường kiểm chứng. Việc ghi trận có hệ số mới và kho 2.000 ô còn cần hoàn thiện validator, giao dịch kho chờ nhận, mô phỏng cân bằng và CT-08–16, CT-20–25 trên dữ liệu mới. Các tính năng đó chưa được mở.
