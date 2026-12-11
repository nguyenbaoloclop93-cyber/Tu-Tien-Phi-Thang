# TTPT-PHAM-GIOI-300-R3 — Chỉ mục đặc tả và hợp đồng tích hợp

## Kết quả và phạm vi

Bộ hồ sơ có **300 ID duy nhất**, phân vào bốn tài liệu kỹ thuật bên dưới. Bản ghép **V0.4.24 đã phát hành và xác minh trên Site version 11**, lúc 22:02 ngày 10/12/2026 (Việt Nam). Năm gói xử lý 65 ID trước đây còn P/D: **60 ID có hành vi mới (N), 5 ID thích nghi có giới hạn rõ (A)**. Toàn chỉ mục gồm 176 N, 39 E, 77 A, 8 S, 0 P và 0 D. Đây là độ phủ truy vết yêu cầu, không phải 300 cơ chế mới hoặc 300 luồng đã được chứng nhận trên thiết bị thực. Một số ID dùng lại engine, chia sẻ hợp đồng hoặc được thu hẹp theo hệ hiện có.

Nguồn bắt đầu của đợt năm gói: `37432399c2d567ead107b140c9aa592e66245dc2`; runtime trước nâng cấp là **V0.4.12**, SHA `e8ab50f2f1ced5fa9f7959565de64f6bf82adb94`. Runtime phát hành từ commit `5061e750b6ea725dd0ba01025ab6ce26449faa36`; SHA nền chỉ dùng đối chiếu. Hồ sơ nghiệm thu là [SITES_R3_FIVE_QA](SITES_R3_FIVE_QA.md); [chứng cứ phát hành](SITES_R3_FIVE_PUBLICATION.json) và [checkpoint](SITES_CHECKPOINT.json) ghi kết quả native Sites cùng metadata trực tiếp đã xác minh. Mốc V0.4.11 trong hồ sơ cũ chỉ là lịch sử trước R3.

| Gói hoàn thiện | Số ID xử lý | Hợp đồng chi tiết |
|---|---:|---|
| A — Tu luyện và trang bị | 7 | [Gói A](PHAM_GIOI_R3_PACKAGE_A.md) |
| B — Đồng hành | 21 | [Gói B](PHAM_GIOI_R3_PACKAGE_B.md) |
| C — Kinh tế và công trình | 9 | [Gói C](PHAM_GIOI_R3_PACKAGE_C.md) |
| D — Kế hoạch, thử thách và tiến trình | 18 | [Điều phối D](PHAM_GIOI_R3_PACKAGE_D.md), [Tiến trình D](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md) |
| E — Trải nghiệm và bản lưu | 10 | [Gói E](PHAM_GIOI_R3_PACKAGE_E.md) |

| Tài liệu | Các ID | Số ID | Trọng tâm |
|---|---|---:|---|
| [Tu luyện, chiến đấu, trang bị](PHAM_GIOI_R3_TACTICS.md) | 001–024, 101–124, 201–224 | 72 | Công thức Beta, báo cáo thật, đấu thử, quote và nâng đồ có ngân sách |
| [Đồng hành, sản xuất, tài nguyên](PHAM_GIOI_R3_RESOURCES.md) | 025–064, 125–164, 225–264 | 120 | Catalog hiện hữu, cấu hình atomic, dự trữ/quỹ, mẻ nghề, giao dịch và công trình |
| [Kỳ ngộ, tháp, tiến trình](PHAM_GIOI_R3_PROGRESS.md) | 065–072, 081–088, 165–172, 181–188, 265–272, 281–288 | 48 | Nhánh có receipt, thử thách trận thật, mục tiêu và chứng nhận |
| [Thiên Cơ, giao diện, nền tảng](PHAM_GIOI_R3_CORE.md) | 073–080, 089–100, 173–180, 189–200, 273–280, 289–300 | 60 | DAG và ngân sách, UI có điều khiển, schema, offline và phục hồi |

**N**: hành vi mới đã có trong mã. **E**: hành vi hiện hữu được tái sử dụng. **A**: thích nghi đề án vào khả năng thật của hệ thống; xem giới hạn tại tài liệu chuyên môn. **S**: dùng chung hợp đồng với ID khác, không đếm thêm engine. **P**: còn thiếu một phần yêu cầu. **D**: chưa triển khai cơ chế cần thiết. Các trạng thái đều cần nghiệm thu tích hợp trên bản phát hành thực tế; riêng P/D không được quảng bá hoàn tất. Cột nguồn của P/D chỉ là hệ liên quan hoặc điểm tích hợp, không chứng minh tính năng đã tồn tại.

## Giới hạn sản phẩm được giữ nguyên

Phạm vi chỉ là Phàm Giới đang có, không mở V0.5/V0.6, thế giới hoặc cảnh giới mới. Trần chính: Độ Kiếp cấp 60; 30 ô trang bị; +50 cường hóa, 25 tinh luyện, 3 ngọc cấp tối đa 5. Vấn Đạo Tháp OPT có 100 tầng; không trộn với hệ tháp cũ của `systems`. Catalog đồng hành chuẩn có 44 linh thú, 16 khôi lỗi, 12 trận pháp, 8 pháp bảo và 12 cộng hưởng. Thân mật từng linh thú, công suất khôi lỗi và tuyến thám hiểm mới là phần mở rộng có điều khiển của đồng hành hiện hữu; công suất tốn năng lượng phải được người chơi bật, vận hành cũ giữ chi phí cũ. Không tạo nghề khôi lỗi khai khoáng hoặc catalog thế giới mới. Hub có chín tab, gồm tab Trải nghiệm; kỳ ngộ có 74 kết cục của sáu loại đang có.

Luật tu luyện và đột phá vẫn là `beta-a69dd2d`. Catalog và luật `systems`, `companions`, `codex`, `missions`, `trades`, `optimization` hiện tại giữ vai trò nguồn chuẩn. Nhánh `expansion` được đọc và bảo toàn để tương thích, không âm thầm bật làm hệ gameplay thay thế.

## Schema và quyền sở hữu dữ liệu

| Nơi lưu | Phiên bản / giới hạn | Module chịu trách nhiệm | Hợp đồng |
|---|---|---|---|
| Envelope nhân vật | saveVersion 8; IndexedDB 3 | `dist/game/storage.js`, `dist/game/save-session.js` | Revision, write lease, primary/backup/preserved và receipts cùng hợp đồng hiện tại |
| optimization | version 4; cultivationRuleset beta-a69dd2d; 24 action | `dist/game/optimization/state.js`, `dist/game/optimization/catalog.js` | Reader nhận OPT1/OPT2/OPT3 hợp lệ và thuần đọc; chỉ nâng policy khi ghi; cùng ledger chi phí |
| phamGioi | version 1; toàn namespace tùy chọn | `dist/game/pham-gioi/state.js` | Không khởi tạo trong view; validator gọi từng module; unknown fields được giữ |
| phamGioi.workflows | version 1; 16 bước, 8 mẫu, 40 lịch sử, 5 stock rules | `dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js` | DAG, lịch UTC+7, ưu tiên nhu cầu, fallback hữu hạn, policy/report/samples tùy chọn version1; mô phỏng chỉ trên clone |
| phamGioi.cultivation | 60 kết quả gần nhất và tổng quan sát | `dist/game/pham-gioi/cultivation-records.js` | Tổng gốc và detail tùy chọn đếm roll, base/bonus/clipped numerator, carry và biên giây; không hồi tố |
| phamGioi.combat | version 1; 60 trận, tổng và mỗi enemy | `dist/game/pham-gioi/battle-records.js` | observedFightCount/lastReceipt; metrics thật; mẫu số loot là eligibleWins của enemy chính |
| phamGioi.equipment | 60 bản ghi adapter mỗi loại; audit version1 giữ 120 receipt và tổng | `dist/game/pham-gioi/equipment.js`, `dist/game/pham-gioi/equipment-observations.js` | Observer rèn gốc, bộ lọc đánh dấu đồ mới, chứng nhận 30 ô hoàn mỹ; không đổi loot/RNG hoặc hồi tố đầu tư |
| phamGioi.companions | version 1; 12 preset; 96 lịch sử; operations version1 tùy chọn | `dist/game/pham-gioi/companions.js`, `dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js` | Hồ sơ cá thể, thân mật, hành vi, drain opt-in, chuyển pin, thử thách; battle runtime và expedition development có receipt version1 |
| phamGioi.resources | version 1; 12 quỹ; 40 loại nguyên liệu/quỹ; 96 lịch sử | `dist/game/pham-gioi/resources.js` | Một ví/kho; earmark không tạo tài sản; thứ tự ưu tiên cấp phát độc quyền |
| resources.production | version 1; 12 goal; mỗi goal giữ tối đa 8 job ID | `dist/game/pham-gioi/resources.js` | Opt-in online/offline riêng, periodLimit/maxBatches, cùng ledger Thiên Cơ, escrow nghề gốc |
| resources.economy / daoPlanner | Tùy chọn version1; 160 giao dịch, 90 ngày, 12 thử thách; planner16bước | `dist/game/pham-gioi/economy-observations.js`, `dist/game/pham-gioi/resources.js` | Tổng dài hạn, proof nguyên liệu/vốn, cùng ledger và kho; planner có lịch biên và offline opt-in |
| phamGioi.progress | 24 goal × 1–8 bước; wishlist80; history120; metrics version1; 12 chuỗi | `dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/progress-plans.js` | 7 chứng nhận gốc và 20 chuyên sâu; nhiệm vụ thích ứng, 10 nhánh đúng SYSTEM_TABS, 60 kỷ lục, proof và snapshot trận |
| phamGioi.challenges | modes, records, medals, encounters, trail, pendingEncounter, sweep; personalEncounter/outcomes | `dist/game/pham-gioi/challenges.js` | Điều kiện trận thật, phân tích thất bại, nhiệm vụ giữ thưởng; 74 kết cục, thiếu thống kê giữ null |
| Tùy chọn và lịch sử UI | uir3 version1; 160 thông báo/nhân vật, 12 phím tắt | `dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js` | Lưu account scope trên trình duyệt, tách nhân vật; không phải ví/kho/save gameplay hoặc thông báo server |
| offlineRun | version 1; aggregate gắn lastAt | `dist/game/settle.js`, `dist/game/storage.js` | Commit theo lát tối đa 5 phút khi có quản lý; resume không ghi nhận thời gian hai lần |

Tiền và tu vi dùng chuỗi thập phân tối đa 500 chữ số, tính bằng BigInt. Bộ ledger có trường opening riêng có thể rộng hơn một chữ số theo validator gốc; không ép mọi số dư sang Number. Inventory giữ cap 999.999.999 của hệ stack, phần lẻ Qi giữ carry đúng đơn vị. Số đếm dùng safe integer và cap từng module. Không tạo thêm ví, bảng trang bị, RNG hay bản sao tiến trình có thể chi song song.

### OPT4, migration và client cũ

`readSave` là reader không tự ghi IndexedDB. OPT1/OPT2/OPT3 hợp lệ giữ nguyên khi chỉ đọc; `ensureOptimization` nâng lên OPT4 trong đường ghi hợp lệ. Trước lần ghi nâng OPT3 đầu tiên, `editSlot` giữ đúng envelope gốc một lần với reason `pham-gioi-r3-five-pack-upgrade`, rồi policy và hành động cùng transaction. OPT2 giữ reason `pham-gioi-r3-upgrade`; policy cũ hơn giữ reason tương thích hiện có. Save8/DB3 và công thức Beta không đổi.

Một primary mang optimization.version, phamGioi.version hoặc version namespace tùy chọn tương lai (operations, ledger/audit, metrics, policy/report/samples, battle snapshot) hay cultivationRuleset không hỗ trợ phải ném `NewerSave`; `selectCopy` không được chọn backup policy cũ để tiếp tục ghi. Dữ liệu primary lỗi thường vẫn được kiểm backup theo quy trình phục hồi hiện có. Không đổi DatabaseVersion để né quyền thẻ khác. Nhập JSON tạo nhân vật riêng và giữ bản gốc; khôi phục yêu cầu expectedRevision của slot đã xem.

### Token báo giá và giao dịch

Quote đồng hành, loadout, sản xuất, thị trường, đơn NPC và công trình chứa fingerprint của request cùng các phần trạng thái liên quan. Confirm phải tính lại quote và so token, rồi kiểm lại quyền sở hữu, điều kiện bận, ngân sách/dự trữ và cap. Token là điều kiện tránh dùng preview cũ, không phải chữ ký xác thực hoặc mã chống gian lận.

Rèn theo mục tiêu kiểm cấp ban đầu/chi phí tối thiểu rồi kiểm phí từng lần thật; đổi ngọc kiểm cặp ban đầu; phân giải kiểm fingerprint và vật được bảo vệ. Chỉ candidate thành công mới reconcile. UI không giữ tiền trong state riêng; xác nhận không được lấy số dư từ DOM. Mọi thao tác qua `settleSlot(editSlot,...)` khi có write lease và đúng characterId. Lỗi quote, đổi nhân vật, mất lease hoặc validator thất bại không được để lại phí/thưởng một nửa.

### Offline và tính nhất quán

Hệ điều phối dùng biên sự kiện, không có cron máy chủ chạy sau khi đóng ứng dụng. Offline có trần giờ theo độ khó, hiệu suất tu luyện/nghề 0,8, và opt-in riêng cho workflow/production/Dao planner/sweep. Lịch ngày theo UTC+7. Quyết toán lặp từ `lastAt` đã commit, giữ aggregate qua crash, không nhận lại biên đã xử lý.

Một receipt đã thanh toán/chốt kết quả vẫn tồn tại khi tạm dừng kế hoạch hoặc đầy túi; việc đang chạy không được xóa để làm sạch bảng UI. Các phép thử nhất quán phải so cùng chế độ, cùng seed, cùng tập biên và cùng khoảng được ghi nhận; không đòi online/offline cho cùng số Qi khi luật công khai khác nhau.

## Ranh giới kiểm chứng

Chạy `node scripts/verify-pham-gioi-roadmap.mjs` từ checkout hoặc bất kỳ cwd để kiểm:

- Bốn tài liệu có đúng 72 + 120 + 48 + 60 hàng và đúng nhóm ID.
- Hợp của đặc tả là đúng 001–300, không thiếu, trùng hay ngoài phạm vi.
- Chỉ mục có đúng 300 hàng, tên/trạng thái/tài liệu khớp nguồn chuyên môn.
- Mọi đường dẫn nguồn rõ ràng và liên kết tài liệu cục bộ được khai báo đều tồn tại, không thoát repository.
- Trả số lượng theo trạng thái, kèm nhắc đây là coverage, không phải chứng nhận gameplay/UI/phát hành.

Verifier chỉ đọc Markdown và đường dẫn. Nó không chạy engine, không thay thế các bộ test hoặc preview/browser QA, không so công thức cân bằng bằng mô phỏng, không build và không publish. Nghiệm thu runtime cần dùng tiêu chí từng ID cùng test có hành động thật, số dư thật, reload/receipt và UI route thực.

## Chỉ mục 300 ID

Mỗi ID chỉ xuất hiện một lần trong bảng này. Các hợp đồng gộp được ghi ngay trong tài liệu chuyên môn; một hàng S không làm phát sinh chi phí, phần thưởng hay implementation thứ hai.

| ID | Yêu cầu | Trạng thái | Đặc tả | Nguồn đối chiếu |
|---|---|---|---|---|
|001|Phân tích tu vi|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|002|Dự báo đột phá|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|003|Bế quan mục tiêu|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|004|Chuẩn bị đột phá thông minh|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|005|Đại bình cảnh chuyên sâu|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|006|Đột phá hoàn mỹ|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|007|Thống kê bạo kích|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|008|Thành tựu cảnh giới|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/progress.js`|
|009|Chiến thuật chiến đấu|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|010|Phân tích địch|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|011|Báo cáo chiến đấu|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|012|Chuỗi săn quái|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|013|Quái tinh anh|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|014|Boss biến thể|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|015|Cảnh báo nguy hiểm|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|016|Thống kê săn|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|017|So sánh thông minh|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|018|Bộ thiết lập sẵn|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|019|Cường hóa mục tiêu|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|020|Tinh luyện chuyên sâu|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|021|Tẩy luyện|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|022|Kế thừa đầu tư|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|023|Cộng hưởng bộ|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|024|Phân giải thông minh|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|025|Vai trò linh thú|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|026|Phân tích kỹ năng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|027|Thân mật|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|028|Huyết mạch|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|029|Thiên phú chuyên biệt|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|030|Thám hiểm nhiều khu vực|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|031|Đội hình linh thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|032|Đồ giám linh thú nâng cao|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|033|Chuyên môn khôi lỗi|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|034|Lõi năng lượng|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|035|Cấu kiện tùy chỉnh|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|036|Quản lý năng lượng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|037|Công việc theo mục tiêu|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|038|Bảo trì thông minh|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|039|Phối hợp chiến đấu|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|040|Thống kê hiệu suất|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|041|Pháp bảo chuyên tu|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|042|Pháp bảo thức tỉnh|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|043|Điều kiện kích hoạt|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|044|Trận pháp chuyên dụng|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|045|Tinh thông trận pháp|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|046|Cộng hưởng đa hệ thống|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|047|Phân tích cộng hưởng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|048|Thử nghiệm cấu hình|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|049|Tổng quan động phủ|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|050|Hàng đợi nâng cấp|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|051|Thu hoạch đồng loạt|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|052|Kho sản lượng|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|053|Chuyên môn động phủ|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|054|Cộng hưởng công trình|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|055|Phân tích hoàn vốn|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|056|Quản lý sản xuất ngoại tuyến|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|057|Túi đồ thông minh|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|058|Theo dõi nguyên liệu|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|059|Sổ thu chi linh thạch|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|060|Thương hội luân phiên|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|061|Mua bán hàng loạt|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|062|Trao đổi nguyên liệu|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|063|Phân tích Tiên Đạo Các|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|064|Ngân sách phát triển|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|065|Kỳ ngộ nhiều lựa chọn|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|066|Kỳ ngộ liên hoàn|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|067|Kỳ ngộ theo nhân vật|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|068|Nhật ký cơ duyên|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|069|Quét Vấn Đạo Tháp|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|070|Thử thách biến thể|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|071|Kỷ lục vượt tháp|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|072|Phân tích thất bại|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|073|Tự động theo mục tiêu|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`|
|074|Chuỗi hành động|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`|
|075|Ngân sách đa tài nguyên|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/optimization/budget.js`, `dist/game/pham-gioi/resources.js`|
|076|Ưu tiên động|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|077|Mô phỏng trước khi chạy|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|078|Giải thích hành động|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/optimization/automation.js`|
|079|Lịch hoạt động|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|080|Báo cáo Thiên Cơ|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|081|Đồ giám liên kết|E|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|082|Bộ sưu tập chuyên đề|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|083|Nhiệm vụ thích ứng|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|084|Chuỗi nhiệm vụ dài hạn|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|085|Thành tựu chuyên sâu|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|086|Danh hiệu sưu tập|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|087|Mục tiêu cá nhân|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|088|Báo cáo tiến trình|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|089|Trang chủ thông minh|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|090|Điều hướng nhanh|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/views.js`, `dist/app.js`|
|091|Bảng thuộc tính chi tiết|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/cultivation.js`, `dist/ui/pham-gioi-views.js`|
|092|Tooltip vật phẩm|E|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/item-label.js`, `dist/ui/codex-views.js`|
|093|Trung tâm thông báo|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|094|Hiệu ứng thành tựu|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|095|Tùy chỉnh giao diện|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|096|Đồng bộ mỹ thuật|E|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/art.js`, `dist/style.css`|
|097|Báo cáo offline tổng hợp|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/settle.js`, `dist/app.js`|
|098|Tối ưu xử lý nền|E|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/app.js`, `dist/game/engine.js`|
|099|Trung tâm quản lý bản lưu|E|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/storage.js`, `dist/ui/optimization-views.js`|
|100|Cập nhật PWA an toàn|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/sw.js`, `dist/boot.js`, `dist/release.json`|
|101|Tu luyện theo phương châm|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|102|Hiệu suất đầu tư|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|103|Dự trữ nhiều cấp|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|104|Hộ đạo khi bế quan|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|105|Hồ sơ đột phá|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|106|Phân tích bình cảnh|S|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|107|Kế hoạch dài hạn|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|108|Viên mãn Phàm Giới|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/progress.js`|
|109|Quy tắc hồi phục|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|110|Ưu tiên mục tiêu|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|111|Hiệu quả phòng thủ|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|112|Đối kháng|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|113|Đấu thử|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|114|Lợi nhuận săn|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|115|Thống kê vật phẩm hiếm|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|116|Tái hiện trận|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|117|Đánh giá theo mục đích|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|118|Lịch sử đầu tư|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`, `dist/game/pham-gioi/equipment-observations.js`, `dist/game/equipment.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|119|Mốc hoàn thiện|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|120|Tối ưu điểm yếu|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|121|Lọc vật phẩm rơi|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`, `dist/game/pham-gioi/equipment-observations.js`, `dist/game/equipment.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|122|Xếp hạng nâng cấp|S|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|123|Lịch sử tẩy luyện|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|124|Bộ sưu tập hoàn mỹ|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`, `dist/game/pham-gioi/equipment-observations.js`, `dist/game/equipment.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|125|Hồ sơ cá thể linh thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|126|Kế hoạch nuôi dưỡng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|127|Thức ăn chuyên dụng|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|128|Phân công linh thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|129|Phối hợp kỹ năng|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|130|Phân tích lợi nhuận thám hiểm|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|131|Thành tựu linh thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|132|Chuyển đổi vai trò|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|133|Chế độ tiết kiệm năng lượng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|134|Lịch vận hành khôi lỗi|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|135|Cấu hình chuyên môn|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|136|Đánh giá hiệu suất cấu kiện|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|137|Phân phối năng lượng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|138|Quản lý vật liệu bảo trì|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|139|Thống kê vòng đời khôi lỗi|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|140|Phối hợp nhiệm vụ|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|141|Hồ sơ pháp bảo|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|142|Kế hoạch thức tỉnh|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|143|Hiệu suất kích hoạt|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|144|Khắc chế trận pháp|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|145|Thư viện tổ hợp|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|146|Phát hiện xung đột hiệu ứng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|147|Thử thách cộng hưởng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|148|Phân tích lợi ích biên|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|149|Kế hoạch sản xuất|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|150|Cảnh báo đầy kho|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|151|Dự trữ nguyên liệu sản xuất|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|152|Phân tích nút thắt sản xuất|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|153|Nhật ký công trình|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|154|Lịch thu hoạch|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|155|Mô phỏng đầu tư nhiều công trình|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|156|Cân bằng cung cầu nội bộ|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|157|Phân tích tài sản|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|158|Danh sách mua sắm|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|159|Cảnh báo dư thừa|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|160|So sánh nguồn thu|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|161|Quỹ phát triển dài hạn|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|162|Bảo vệ nguyên liệu hiếm|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|163|Kế hoạch Tiên Đạo Các|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|164|Chi phí cơ hội|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|165|Đồ giám kết quả kỳ ngộ|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|166|Điều kiện cơ duyên|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|167|Kỳ ngộ đồng hành|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|168|Kỳ ngộ tài nguyên|E|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|169|Giới hạn hồi phục|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|170|Giới hạn trang bị|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|171|Huy chương Vấn Đạo Tháp|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|172|Luân phiên thí luyện|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|173|Quy tắc điều kiện|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/optimization/automation.js`|
|174|Mục tiêu nhiều giai đoạn|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`|
|175|Xử lý xung đột tác vụ|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/optimization/automation.js`, `dist/game/engine.js`|
|176|Chế độ quan sát|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/optimization/automation.js`|
|177|Phục hồi khi gián đoạn|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/settle.js`|
|178|So sánh chiến lược|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|179|Giới hạn rủi ro|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/cultivation-records.js`|
|180|Thư viện chiến lược cá nhân|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/ui/pham-gioi-actions.js`|
|181|Bản đồ nguồn vật phẩm|S|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|182|Danh sách mong muốn|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|183|Hoàn thiện hệ thống|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|184|Nhiệm vụ chuyên môn|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|185|Thành tựu thử thách|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|186|Kỷ lục cá nhân|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|187|Biên niên sử|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|188|Tổng kết Phàm Giới|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|189|Thanh tìm kiếm toàn game|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|190|Trung tâm công việc|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/pham-gioi-views.js`, `dist/game/pham-gioi/workflows.js`|
|191|Phím tắt cá nhân|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|192|Giao diện theo tiến trình|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|193|Hướng dẫn theo ngữ cảnh|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/cultivation.js`, `dist/ui/pham-gioi-views.js`|
|194|Chế độ chuyên gia|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/battle-records.js`|
|195|Tùy chỉnh thông báo|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|196|Thao tác hàng loạt|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/equipment.js`, `dist/game/pham-gioi/resources.js`, `dist/ui/pham-gioi-actions.js`|
|197|Mô phỏng offline theo sự kiện|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/engine.js`, `dist/game/settle.js`|
|198|Kiểm tra toàn vẹn nhân vật|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/storage.js`, `dist/game/pham-gioi/state.js`|
|199|So sánh bản lưu phục hồi|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|200|Tối ưu thích ứng thiết bị|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`; [Gói](PHAM_GIOI_R3_PACKAGE_E.md)|
|201|Tu hành luân phiên|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/workflows.js`|
|202|Đạo tâm chuyên chú|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|203|Linh vật trợ tu|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/resources.js`|
|204|Tích lũy có điểm dừng|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`; [Gói](PHAM_GIOI_R3_PACKAGE_A.md)|
|205|Chuẩn bị khảo nghiệm|S|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/cultivation-records.js`|
|206|Điều chỉnh bế quan|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/workflows.js`|
|207|Tu luyện phối hợp tài nguyên|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/resources.js`|
|208|Thử thách đạo lộ|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/challenges.js`|
|209|Boss đa giai đoạn|S|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|210|Phá thế phòng thủ|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|211|Phản kích|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/combat.js`|
|212|Chu kỳ kỹ năng Boss|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|213|Chiến đấu tiêu hao|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/challenges.js`|
|214|Săn chuyên vật phẩm|S|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|215|Boss theo điều kiện|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/battle-records.js`|
|216|Chuỗi chiến thắng|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/tactics.js`, `dist/game/pham-gioi/challenges.js`|
|217|Chuyên hóa thuộc tính|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|218|Cộng hưởng theo vị trí|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|219|Tinh luyện theo mục tiêu|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|220|Tái chế vật liệu rèn|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|221|Khảm ngọc chuyên dụng|E|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|222|Thay ngọc an toàn|N|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|223|Cộng hưởng khác bộ|S|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/equipment.js`|
|224|Thử thách đồ hoàn thiện|A|[TACTICS](PHAM_GIOI_R3_TACTICS.md)|`dist/game/pham-gioi/challenges.js`, `dist/game/pham-gioi/equipment.js`|
|225|Hành vi linh thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|226|Phối hợp chủ nhân|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|227|Thám hiểm chuyên vật phẩm|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|228|Lựa chọn tuyến thám hiểm|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|229|Hỗ trợ linh thú thám hiểm|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|230|Phát triển kỹ năng ưu tiên|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|231|Luân phiên xuất chiến|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|232|Thử thách ngự thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|233|Điều chỉnh công suất|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|234|Khai khoáng chọn lọc|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|235|Thu thập theo đơn hàng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|236|Luân phiên tiếp năng|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|237|Khôi lỗi hộ vệ|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|238|Khôi lỗi trợ chiến|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|239|Tối ưu cấu kiện chuyên dụng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|240|Thử thách Thiên Cơ Công Xưởng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|241|Kích hoạt pháp bảo theo điều kiện|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companion-operations.js`, `dist/game/pham-gioi/companion-ledger.js`, `dist/ui/pham-gioi-package-b.js`; [Gói](PHAM_GIOI_R3_PACKAGE_B.md)|
|242|Pháp bảo hộ chủ|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|243|Pháp bảo phá địch|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|244|Trận pháp chuyển thế|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|245|Trận pháp tiết kiệm|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|246|Chuỗi hiệu ứng cộng hưởng|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|247|Cộng hưởng chuyên Boss|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|248|Cộng hưởng phi chiến đấu|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/companions.js`, `dist/game/companions.js`|
|249|Phân bổ sản lượng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|250|Chuyển đổi chế độ công trình|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|251|Sản xuất theo đơn đặt hàng|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|252|Sản xuất theo lô|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|253|Ưu tiên vật tư khan hiếm|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|254|Phối hợp động phủ và khôi lỗi|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|255|Phối hợp động phủ và linh thú|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|256|Thử thách tự cung tự cấp|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|257|Mua hàng theo hạn mức|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|258|Bán tài nguyên dư thừa|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|259|Đơn hàng trao đổi NPC|E|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|260|Dự trữ theo mục đích|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|261|Tái phân bổ ngân sách|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|262|Đầu tư Tiên Đạo Các chuyên biệt|A|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|263|Tích lũy bộ nguyên liệu|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`|
|264|Thử thách kinh tế Phàm Giới|N|[RESOURCES](PHAM_GIOI_R3_RESOURCES.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`; [Gói](PHAM_GIOI_R3_PACKAGE_C.md)|
|265|Kỳ ngộ đánh đổi|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|266|Kỳ ngộ tiếp nối|S|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|267|Kỳ ngộ khảo nghiệm chiến đấu|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|268|Kỳ ngộ giải trận|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|269|Tháp không đổi cấu hình|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|270|Tháp tiêu hao|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|271|Tháp đa cấu hình|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|272|Tháp hoàn mỹ|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/challenges.js`|
|273|Điều phối mục tiêu cạnh tranh|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/resources.js`|
|274|Tác vụ dự phòng|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|275|Tự động theo mức tồn kho|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/optimization/automation.js`|
|276|Tự động theo hiệu suất|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/pham-gioi/workflow-policy.js`, `dist/game/pham-gioi/workflow-simulation.js`, `dist/ui/pham-gioi-package-d.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D.md)|
|277|Điều phối trạng thái nhân vật|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/optimization/automation.js`, `dist/game/engine.js`|
|278|Quy tắc hoàn thành mục tiêu|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`|
|279|Giới hạn thời gian thực thi|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/adventure.js`|
|280|Thiên Cơ hậu kỳ|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/progress.js`|
|281|Nhiệm vụ liên hệ thống|A|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|282|Chọn phần thưởng|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|283|Nhiệm vụ khắc phục điểm yếu|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|284|Nhiệm vụ chuyên vật phẩm|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|285|Đa phong cách|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|286|Thành tựu tiết kiệm|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|287|Chuỗi hoàn thiện bộ sưu tập|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/challenges.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|288|Chứng nhận viên mãn|N|[PROGRESS](PHAM_GIOI_R3_PROGRESS.md)|`dist/game/pham-gioi/progress.js`|
|289|Xem trước chuỗi nâng cấp|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/equipment.js`, `dist/game/pham-gioi/companions.js`, `dist/game/pham-gioi/resources.js`|
|290|Chuyển cấu hình nhanh|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/companions.js`, `dist/game/dao-play.js`|
|291|Điều động đồng hành tập trung|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/companions.js`, `dist/ui/pham-gioi-views.js`|
|292|Xử lý điều kiện còn thiếu|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/cultivation.js`, `dist/game/pham-gioi/resources.js`, `dist/ui/pham-gioi-actions.js`|
|293|Tạm dừng hoạt động tập trung|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/ui/pham-gioi-actions.js`, `dist/game/pham-gioi/challenges.js`|
|294|Xác nhận đổi cấu hình|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/companions.js`, `dist/ui/pham-gioi-actions.js`|
|295|Thao tác theo mục tiêu|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/progress-plans.js`, `dist/game/pham-gioi/progress.js`, `dist/ui/pham-gioi-package-d-progress.js`; [Gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md)|
|296|Bảng điều khiển hậu kỳ|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/progress.js`, `dist/game/pham-gioi/equipment.js`|
|297|Chuỗi mục tiêu offline|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/workflows.js`, `dist/game/engine.js`, `dist/game/settle.js`|
|298|Phần thưởng chờ nhận an toàn|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/challenges.js`|
|299|Phục hồi tác vụ đang thực hiện|N|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/storage.js`, `dist/game/pham-gioi/state.js`|
|300|Nhất quán online/offline|A|[CORE](PHAM_GIOI_R3_CORE.md)|`dist/game/engine.js`, `dist/game/settle.js`|

## Phân bố trạng thái tại lần đối chiếu này

| Trạng thái | Số ID |
|---|---:|
|N|176|
|E|39|
|A|77|
|S|8|
|P|0|
|D|0|

Các số được đếm từ từng hàng, giữ nguyên trạng thái E/A/S của 235 ID trước đợt này. Trong 65 ID được xử lý, 055, 102, 160, 200 và 295 là A: hoàn vốn tham chiếu theo sản lượng thật; so đầu tư một bước; so nguồn thu theo giả định/mẫu quan sát; thích ứng theo thời gian render; và một thao tác goal mỗi lần xác nhận. Các giới hạn này được ghi trong hàng và tài liệu gói, không dùng P/D=0 để tuyên bố 300 cơ chế độc lập hoặc tất cả đã phát hành. Kiểm chứng runtime/build/browser xem [QA bản ghép](SITES_R3_FIVE_QA.md); verifier chỉ xác nhận truy vết Markdown.
