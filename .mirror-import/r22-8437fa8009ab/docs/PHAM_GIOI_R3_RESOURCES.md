# TTPT-PHAM-GIOI-300-R3 — Đồng hành, sản xuất và tài nguyên

Nguồn bắt đầu đợt năm gói: `37432399c2d567ead107b140c9aa592e66245dc2`; runtime trước nâng cấp V0.4.12 là `e8ab50f2f1ced5fa9f7959565de64f6bf82adb94`. Tài liệu giữ120ID thuộc nhóm4–8. [Gói B](PHAM_GIOI_R3_PACKAGE_B.md) xử lý21ID đồng hành và [gói C](PHAM_GIOI_R3_PACKAGE_C.md) xử lý9ID kinh tế/công trình. V0.4.24 đang nghiệm thu, chưa được tài liệu này xác nhận đã deploy; xem [QA bản ghép](SITES_R3_FIVE_QA.md).

## 1. Quy tắc phạm vi và nguồn chuẩn

`dist/game/companions.js` là nguồn chuẩn cho 44 linh thú, 16 khôi lỗi, 12 trận pháp và 8 pháp bảo bản mệnh. Mỗi loại chỉ có một vị trí đang kích hoạt. Linh thú và khôi lỗi có ba kỹ năng, bốn vị trí trang bị/cấu kiện. Không tạo lại catalog trong `expansion`, không thêm cảnh giới hoặc vùng chơi.

Các trần giữ nguyên: linh thú cấp 60/cảnh 10/phẩm 9; khôi lỗi cấp 60/bậc 10/phẩm 9; kỹ năng 10; thú trang/cấu kiện +50; trận pháp 10; pháp bảo tầng 30/thức tỉnh 5/thân hòa 100. Phần thưởng, phí và xác suất sử dụng hàm đang vận hành.

Phân biệt ba hệ đang tồn tại: bốn công trình OPT trong `optimization/domicile.js` có chỉ số bị động và một lần thu hoạch herb mỗi ngày; bốn phòng Tiên Đạo Các trong `systems.js` có chỉ số bị động; linh điền/nghề/sản xuất trong `trades/` có mẻ thật, nguyên liệu ký quỹ và thời gian nghề. Không suy diễn công trình tăng phòng ngự thành nhà máy sinh nguyên liệu.

Năng lượng khôi lỗi nạp bằng tu luyện hoặc `chargePuppet`. Mode legacy giữ chi phí0/hệ số1; ba mode opt-in eco/balanced/burst tiêu2/5/10 năng lượng mỗi lượt trợ chiến và nhân uy lực/khiên0,75/1/1,25. Hết pin bỏ trợ chiến chủ động, không mất bonus bị động. Nạp tu luyện2năng lượng/giây giữ phần dư milli để chia lát nhất quán. Không có công việc tự đào mỏ hay drain sản xuất riêng. Linh thú chiến đấu có thân mật riêng từ chăm sóc, không lấy bond của pet nghề làm thân mật chiến đấu.

## 2. Các hợp đồng triển khai

| Mã | Hàm/module chuẩn | Hợp đồng thực thi |
|---|---|---|
| C1 | `pham-gioi/companions.js`: `companionUpgradeQuote`, `executeCompanionUpgrade` | 1–50 bước thao tác đã chọn; báo tổng chi phí hợp lệ đến trần và riêng các bước đủ ngân sách. Lặp chính `performCompanion`, `feedCompanion`, `chargePuppet`, `startCompanionExpedition`. Báo giá không đổi RNG, tiền, túi hoặc khởi tạo save. Thực thi so token, clone toàn bộ rồi reconcile thành công. |
| C2 | `previewCompanionLoadout`, `applyCompanionLoadout` | Thay đồng thời `{pet,puppet,formation,artifact}`; ID sở hữu hoặc null; cấm khi bận, cấm linh thú đang thám hiểm; không tạo hồi HP/MP. Có trước/sau chỉ số, cộng hưởng mất/thêm. |
| C3 | `companionMechanics`, `companionOperationsView` | Đọc nhịp/hệ số gốc, policy đang chọn và counters thật. Chính sách/công suất được snapshot đầu trận; hệ số trước phòng thủ không phải sát thương bảo đảm; không dựng số đếm trước lúc bật. |
| C4 | `optimization/adapter.js`, `expeditionDevelopmentQuote` | Chuyến legacy vẫn đọc/nhận đúng receipt cũ. Chuyến theo tuyến dùng AREAS đã mở, nhịp30/45/60phút, chọn Yêu đan hoặc nguyên liệu đặc trưng; phí5+realm khu vực và hỗ trợ tùy chọn. Một chuyến đang chạy/chờ nhận; đầy túi giữ nguyên reward. |
| C5 | `saveCompanionPreset`, `removeCompanionPreset`, `recommendCompanionLoadout` | Tối đa 12 cấu hình; đề xuất công/phòng/tu luyện/tốc/cân bằng qua chỉ số thật đã áp trần; tìm hai lượt theo từng vị trí, không tuyên bố tối ưu tổ hợp toàn cục. |
| C6 | `companions.history`, `companion-ledger.js` | Nhật ký96 sự kiện adapter và hồ sơ/tổng cá thể từ operations: đầu tư, trận/thắng/phát/sát thương/thời gian/chuyến, thân mật và năng lượng dùng/nhận. Không dựng lịch sử trước lúc bật. |
| C7 | `companionOverview` | Catalog + sở hữu + kích hoạt + điều kiện + giới hạn + tiến độ; dữ liệu đọc không khởi tạo namespace. |
| C8 | `companion-operations.js` | Chăm sóc, hành vi pet, drain công suất, chuyển pin, trigger bản mệnh, tuyến và ba thử thách có receipt. [Công thức và validator B](PHAM_GIOI_R3_PACKAGE_B.md); opt-in giữ vận hành cũ khi chưa chọn mode mới. |
| R1 | `resourcePolicy`, `resourceCostReason` | Dùng chung ví và kho; gộp dự trữ tuyệt đối, phần trăm, đột phá Beta, nguyên liệu và quỹ mục tiêu. Mỗi đơn vị sở hữu được cấp cho tối đa một quỹ. |
| R2 | `configureResourceReserves`, `saveResourceGoal`, `removeResourceGoal` | Tối đa 12 quỹ, 40 loại nguyên liệu/quỹ; ưu tiên 0–100. Xóa quỹ chỉ giải phóng earmark, không cộng tài sản. |
| R3 | `productionTargetQuote`, `enqueueProductionTarget` | Mẻ đúng `RECIPES`, chỉ sản phẩm stack; số mẻ dựa tồn thực + số lần đang chờ, tối đa 20 theo giới hạn nghề; phí, linh lực, vật liệu được ký quỹ đúng một lần. |
| R4 | `saveProductionGoal`, `configureProductionGoals`, `runProductionGoals` | Mục tiêu sản xuất bền vững, tối đa 12; bật riêng và cho phép offline riêng; mỗi biên 5 giây tối đa một lần đặt mẻ hoặc nhận mẻ của mục tiêu. Giới hạn tiền/mẻ riêng nằm dưới ledger Thiên Cơ chung. |
| R5 | `harvestReady` | Thu kết quả mẻ, linh điền, thu thập, thám hiểm, động phủ và đấu giá đã có receipt. Mỗi kết quả chạy trên clone riêng. Một túi đầy không xóa receipt và không hủy các kết quả độc lập đã nhận. |
| R6 | `cappedTradeQuote`, `executeCappedTrade`, `resourceOrders`, `deliverResourceOrder` | Mua đến tồn kho với giá đơn vị tối đa; bán phần dư sau dự trữ; ≤20 đơn vị/lệnh; giữ giá phẩm chất của engine; khóa/yêu thích/vật liệu tiến cảnh bảo vệ. Đơn NPC dùng cycle và chất lượng thật. |
| R7 | `buildingPlan`, `executeBuildingPlan` | Danh sách ≤12 mục, từng mục tiêu ≤10; chạy theo thứ tự, tôn trọng trần cảnh giới và ngân sách; báo giá từng bước, dừng tại thiếu hụt. Không sinh doanh thu giả từ công trình tăng chỉ số. |
| R8 | `materialPlan`, `resourceDashboard`, `economyOverview`, `economyAuditView` | Nguồn/công thức/giá và thiếu hụt thật. Sổ mới giữ tổng từ lúc bật,160giao dịch và90ngày; log64giao dịch cũ chỉ là lịch sử nguồn cũ, không đại diện toàn tháng. Giá trị tài sản dùng giá NPC tham chiếu. |
| R9 | `buildingReturnAnalysis`, `warehouseForecast`, `daoActionQuote`, `saveDaoPlan`, `startEconomicChallenge` | Hoàn vốn chỉ ở nguồn yield thật, ETA hàng chờ,19op hệ gốc và phân tích cộng hưởng; planner chung ledger, proof tự cung/tăng vốn. [Hợp đồng C](PHAM_GIOI_R3_PACKAGE_C.md). |

### Công thức và ràng buộc dữ liệu

- Dự trữ linh thạch nền: `max(userAbsolute, OPT.absolute, max(wallet, ledger.opening) × reservePercent / 100, gate.cost nếu có)`. Phần trăm làm tròn xuống bằng BigInt. Cấp sơ nhập Beta giữ herb/mat01 theo `advanceInfo.materials`, không giữ chi phí linh thạch giả. Khi chính thao tác đột phá chạy, tùy chọn `protectBreakthrough:false` bỏ riêng phần dự trữ cổng, vẫn giữ quỹ và dự trữ cứng.
- Các quỹ xếp ưu tiên giảm dần, rồi ID ổn định. `allocated=min(requested,max(0,owned-reservedBefore))`; `missing=requested-allocated`. Cùng một herb không thể nằm đủ ở hai quỹ. Không có số dư tài nguyên riêng có thể đem tiêu lần hai.
- Số sản phẩm đặt: `min(missingAfterPending,20,canonicalRecipeMax,freeInputs/recipeInput,freeStones/fee)`. Các mẻ đang chờ được tính theo số lần chế tác; sản phẩm thành công thật chỉ được ghi khi nhận. `expectedOutput=n×chance/100` là kỳ vọng, không bảo đảm.
- Thời gian nghề offline vẫn bằng 80% tốc độ online: ETA offline thuần nghề là `ceil(durationMs/0.8)`. Không thay luật cấp nguyên liệu hay bảo đảm số thành phẩm. Mẻ mới có thể tiếp tục cho đến khi đủ thành phẩm thật, nhưng chịu cùng ngân sách và giới hạn ngày.
- `runProductionGoals` ghi chi phí thực vào `optimization.automation.ledger.spent`, `byCategory.cultivation`, `items`; chi phí được kiểm trước và sau. Không tạo hành động AUTO-25 hoặc ghi giả bộ đếm AUTO-11. Giới hạn ngày theo `dayAt` hiện có, không lùi ngày khi đồng hồ chạy ngược.
- Hệ số linh thú: `(.75+.08×skillLevel) × clamp(beastATK/heroATK,.35,2.2)`, mỗi kỹ năng lặp sau 6 lượt chủ nhân; lượt khởi đầu `[6,2,4]` cho ba vị trí.
- Hệ số khôi lỗi: `(.9+.1×skillLevel) × clamp(puppetATK/heroATK,.5,2.8)`, lượt khởi đầu `[1,3,5]`, lặp 6 lượt. Khiên `max(5,round(puppetHP×.25))`, bắt đầu lượt 1 rồi mỗi 4 lượt, chỉ khi chưa có khiên, 4.200 ms.
- Trận pháp phát động mỗi 3 lượt; hệ số công kích `pulseMul×(1+.18×(level−1))`. Pháp bảo phát động mỗi 4 lượt hoặc 3 lượt khi `syn_puppet_art` hoạt động; hệ số `mul×(1+.06×(level−1)+.22×(awaken−1))`.
- Chăm sóc pet dùng2LT+2Hồi Xuân Thảo, +10bond/cap100, tối đa3lần/cá thể/ngàyUTC+7. Hệ số trợ chiến `1+bond/1000`, tối đa1,10; không nhân bonus bị động. Bốn policy giữ nhịp2lượt và chọn kỹ năng hiện có.
- Tuyến thám hiểm yêu cầu AREAS mở và cấp thú≥`1+2×area.realm`; phí`5+area.realm`. Nhịp30/45/60phút cho1/2/3Yêuđan hoặc2/3/4nguyên liệu vùng, cùng petQi`floor(baseQi×max(1,realm)×(1+bond/500))`. Hỗ trợ2thảo nhân thời gian0,9 và cộng50Qi, không nhân vật phẩm.
- Công suất và hiệu suất năng lượng dùng chi2/5/10, uy lực0,75/1/1,25; `floor(energy/costPerCast)` là số lượt còn lại, không ETA lịch khi chưa biết khống chế/nghỉ trận. Chuyển pin1–1000 giữ tổng và trần1000.
- Thử thách đồng hành yêu cầu ba thắng có phát động thật; Ngự Thú cùng pet, Công Xưởng tổng≤90năng lượng, Cộng Hưởng ba cấu hình khác nhau có≥2synergy. Đối thủ realm≥max(0,realm lúc nhận−1), thua/rút thất bại; không thưởng tài nguyên riêng.
- Preview lợi ích biên dùng lại `stats(c)`. Trần bucket tu luyện +45% và trần tham chiếu Beta vẫn có hiệu lực; tăng một mục đã bão hòa có thể cho delta tu vi bằng 0.

### Dữ liệu lưu thêm

`c.phamGioi.resources` và `c.phamGioi.companions` là hai namespace tùy chọn version 1, không được khởi tạo bằng view. Đọc bản cũ chưa có namespace vẫn hợp lệ. Unknown keys trong các object được giữ khi mutate/reconcile. Reader fence OPT4 giữ Save8/DB3; OPT1/OPT2/OPT3 đọc thuần, lần ghi nâng OPT3 lưu envelope gốc một lần với reason `pham-gioi-r3-five-pack-upgrade`. Version tương lai của operations/ledger/planner/snapshot bị chặn trước fallback.

Resources gồm `reserveStones` decimal string, `itemReserve`, `goals[<=12]`, `history[<=96]`, `serial`. Mỗi quỹ có `{id,name,stones,items,priority,at}`. Giá trị inventory dùng safe integer 0–999.999.999; tiền dùng decimal tối đa 500 chữ số.

Resources.production tùy chọn: `{version,enabled,offline,periodLimit,maxBatches,day,spent,batches,clock,nextAt,serial,goals}`. Mỗi mục tiêu có `{id,recipeId,target,mode,priority,status,jobs,batches,produced,at,reason}`. `status` là active/paused/done. `jobs` giữ ≤8 ID hàng đợi thật. Tạm dừng mục tiêu giữ nguyên mẻ đã trả phí; xóa chỉ khi không còn mẻ chưa giải quyết. Nhận thủ công hoặc hủy mẻ được điều phối nhận biết ở lần tiếp theo. Nếu nguồn khác đã cung cấp đủ tồn kho, dừng đặt mẻ mới nhưng tiếp tục nhận mọi mẻ đã trả phí; chỉ chuyển done khi hết receipt thuộc mục tiêu. Bật điều phối không đồng nghĩa cho phép offline.

Companions gồm `presets[<=12]`, `history[<=96]`, `serial`. Preset có `{id,name,loadout,at}`; loadout đúng bốn key nullable. Chỉ áp dụng ID đang sở hữu, không đặt một linh thú vừa xuất chiến vừa thám hiểm. Thay cấu hình chỉ được giảm HP/MP về trần mới, không tăng lượng đã mất. `operations.version=1` tùy chọn giữ hồ sơ và chính sách; `battle.companionRuntime.version=1` giữ quyết định/counters xuyên reload. `companionExpedition.development.version=1` giữ route/pace/target/support và reward đã xác lập.

`resources.economy.version=1` giữ tổng BigInt,160receipt,90ngày,40tổng theo kế hoạch, quan sát tám công trình và12thử thách. Frame lồng nhau trừ phần đã ghi bên trong để không cộng lặp. Provenance nguyên liệu là tập con của kho thật; tự cung chỉ công nhận input mới được chứng nhận và claim thành công. Vốn thử thách gồm ví, vật phẩm, gear và ký quỹ có thể hoàn; cả tiền mặt và vốn phải tăng đủ đích.

`resources.daoPlanner.version=1` chứa tối đa16bước, UI nhập bốn bước, mỗi op1–20lần; một thao tác/5giây,1–200lượt/ngày, budget/stock chung và offline opt-in riêng. Planner không thêm AUTO25 hoặc ví mới. Cộng Hưởng 30 Ô là hệ phân tích từ `resonanceInfo`, không có thao tác mua cấp riêng; rootRefine thuộc nhánh Tẩy tủy.

## 3. Truy vết 120 ID và loại trùng

**E**: hợp đồng đã có trong nguồn V0.4.11. **N**: hành vi mới đã có trong mã và đường điều khiển; nghiệm thu tích hợp xem hồ sơ bản ghép. **A**: thu hẹp về khả năng thật đang có; tên đề án không đồng nghĩa thêm engine. **P**: còn thiếu một phần yêu cầu gốc. **D**: chưa triển khai cơ chế cần thiết. Một ID có thể dùng chung hợp đồng; không đếm hai lần cùng logic chỉ vì tên khác. Các trạng thái không bao gồm chứng nhận giao diện hoặc phát hành.

### Nhóm 4 — Linh thú

| ID | Yêu cầu | Trạng thái, hợp đồng và giới hạn nghiệm thu |
|---|---|---|
| 025 | Vai trò linh thú | A/C5: chọn đội công/phòng/tu luyện theo stats thật; không gắn một class mới tăng chỉ số ngoài catalog. |
| 026 | Phân tích kỹ năng | N/C3: tên, cấp, chu kỳ, hệ số và tác dụng đúng combat.js; không đổi RNG khi xem. |
|027|Thân mật|N: Thân mật riêng từng pet, chăm sóc có phí/cap/ngày và hiệu lực trợ chiến  Nghiệm thu: Không ghi bond pet nghề; 3 lần/ngày, kho bảo vệ và cap100 [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 028 | Huyết mạch | A/C1: tiến hóa phẩm chất hiện hữu tới 9; chưa thêm nhánh huyết mạch riêng. |
| 029 | Thiên phú chuyên biệt | A/C1: ưu tiên một trong ba kỹ năng và thú trang có sẵn; không có cây thiên phú mới. |
|030|Thám hiểm nhiều khu vực|N: Tuyến theo khu vực Phàm Giới hiện hữu  Nghiệm thu: Không thấy tuyến vượt stage/realm; kiểm cấp thú [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 031 | Đội hình linh thú | N/C2/C5: 12 preset, một activePet; lưu/apply/reload giữ giới hạn. |
| 032 | Đồ giám linh thú nâng cao | E+C7: nguồn, điều kiện và tiến độ 44 ID; cơ chế thưởng đồ giám vẫn dùng codex hiện có. |
|125|Hồ sơ cá thể linh thú|N: Hồ sơ cá thể từ thời điểm bật  Nghiệm thu: Receipt một lần; không hồi tố lịch sử cũ [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 126 | Kế hoạch nuôi dưỡng | N/C1: quote nhiều bước, cap, dự trữ, báo thiếu và thi hành đúng phần có thể chi. |
| 127 | Thức ăn chuyên dụng | E/C4: thức ăn hiện hữu qua feedCompanion; không tạo tiền tệ hay thực phẩm mới. |
| 128 | Phân công linh thú | N/C2/C4: nhìn trạng thái xuất chiến/thám hiểm; linh thú đi thám hiểm bị chặn bồi dưỡng/đổi đội. |
| 129 | Phối hợp kỹ năng | E+C3: nhịp pet và synergy gốc được giữ; tùy chọn thứ tự kỹ năng mới truy vết riêng tại225/C8, không tính lại thành engine mới. |
| 130 | Phân tích lợi nhuận thám hiểm | A/C4: hiển thị riêng receipt chuyến legacy và báo giá route/pace/target mới theo B; không quy đổi petQi thành lợi nhuận tiền hay hứa bán vật phẩm ở giá tham chiếu. |
|131|Thành tựu linh thú|N: Mốc 10 thắng/3 chuyến/100bond theo từng loài  Nghiệm thu: Từ counters thật, không nhận tài nguyên lặp [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 132 | Chuyển đổi vai trò | N/C2/C5: chuyển loadout an toàn khi rảnh, không mất nâng cấp và không hồi máu miễn phí. |
|225|Hành vi linh thú|N: Bốn ưu tiên kỹ năng có hành vi chiến đấu  Nghiệm thu: Chọn skill hiện có, nhịp cũ, không RNG phụ [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 226 | Phối hợp chủ nhân | E/C3: hoạt động theo lượt chủ nhân và cộng hưởng sẵn có; không thêm trigger mới. |
|227|Thám hiểm chuyên vật phẩm|N: Mục tiêu nguyên liệu vùng hoặc Yêu đan  Nghiệm thu: Reward đúng một loại; không vượt catalog [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
|228|Lựa chọn tuyến thám hiểm|N: Chọn tuyến/nhịp30/45/60phút  Nghiệm thu: Quote khóa điều kiện, receipt xác thực công thức [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
|229|Hỗ trợ linh thú thám hiểm|N: Tiếp tế2thảo tăng tốc10%/+50Qi  Nghiệm thu: Trừ đúng trước mở chuyến, vật tư dự trữ chặn [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 230 | Phát triển kỹ năng ưu tiên | N/C1: chỉ định sub 0/1/2, dự tính phí từng cấp và cap 10; test so với performCompanion. |
| 231 | Luân phiên xuất chiến | A/C2/C5: đổi preset khi rảnh; chưa có tự xoay đội theo đối thủ. |
|232|Thử thách ngự thú|N: Thử thách pet có phát động thật  Nghiệm thu: Thắng với pet khác hoặc pet chưa cast không được credit [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|

### Nhóm 5 — Khôi lỗi

| ID | Yêu cầu | Trạng thái, hợp đồng và giới hạn nghiệm thu |
|---|---|---|
| 033 | Chuyên môn khôi lỗi | A/C5: vai trò công/phòng từ cấu hình thật; chưa có nghề đào mỏ tự hành. |
| 034 | Lõi năng lượng | E/C4: energy0–1000, tiếp năng5LT+1mat01 gốc giữ nguyên; drain công suất mới là opt-in tại036/233, không tự áp phí lên modelegacy. |
| 035 | Cấu kiện tùy chỉnh | A/C1: bốn cấu kiện core/blade/frame/rune nâng tới +50; chưa tháo lắp hay chuyển giữa hai khôi lỗi. |
|036|Quản lý năng lượng|N: Công suất có drain thật và số lượt pin còn lại  Nghiệm thu: Thiếu pin bỏ lượt, không âm; recharge phân lát tương đương [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 037 | Công việc theo mục tiêu | A/R8: lập kế hoạch nguyên liệu và thu thập bằng nhân vật; không đặt nhãn khôi lỗi đang khai khoáng khi engine không có tác vụ đó. |
| 038 | Bảo trì thông minh | E: AUTO-21 tiếp năng có budget; C1 cung cấp báo giá thủ công chung. |
| 039 | Phối hợp chiến đấu | E+C2/C3: một pet + một puppet + formation + artifact; cộng hưởng và nguồn sát thương thật. |
|040|Thống kê hiệu suất|N: Sát thương/phút trận và sát thương/năng lượng quan sát  Nghiệm thu: Không chia cho thời gian hoặc năng lượng chưa ghi [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
|133|Chế độ tiết kiệm năng lượng|N: Chế độ tiết kiệm2pin/.75uy lực  Nghiệm thu: Chi và uy lực khác cân bằng thật [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 134 | Lịch vận hành khôi lỗi | A/C2: chuyển khôi lỗi trong preset; chưa có lịch công việc tự hành. |
| 135 | Cấu hình chuyên môn | N/C5: preset đồng hành và quote cấu kiện theo mục tiêu công/phòng/tốc. |
| 136 | Đánh giá hiệu suất cấu kiện | N/C1: delta stats thực sau từng nâng và tổng phí; trần +50 giữ nguyên. |
|137|Phân phối năng lượng|N: Chuyển năng lượng giữa hai cá thể  Nghiệm thu: Tổng pin bảo toàn; overflow không sửa trạng thái [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 138 | Quản lý vật liệu bảo trì | N/R1/R2: dự trữ mat01/LT và quỹ ưu tiên; không được chi cùng một vật liệu cho hai quỹ. |
|139|Thống kê vòng đời khôi lỗi|N: Tổng đầu tư/tiêu/nạp/trận theo khôi lỗi  Nghiệm thu: Lệnh gốc và tiếp năng ghi phần đã quan sát [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 140 | Phối hợp nhiệm vụ | A/R4/R8: kế hoạch nguyên liệu chung và hàng đợi thật; không phân công khôi lỗi vào slot không tồn tại. |
|233|Điều chỉnh công suất|N: Công suất eco/balanced/burst  Nghiệm thu: Chi2/5/10 và hệ số.75/1/1.25; defaultlegacy giữ nguyên [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 234 | Khai khoáng chọn lọc | A/R8: chọn node hiện hữu cho nhân vật; chưa giao node cho khôi lỗi. |
| 235 | Thu thập theo đơn hàng | N/R8: materialPlan chỉ ra thiếu hụt và nguồn, action resource.gather mở đúng node thật. Tự lặp thu thập thuộc điều phối chung. |
| 236 | Luân phiên tiếp năng | A/C1/C5: nạp đúng ID và đổi preset một khôi lỗi; chưa tự luân phiên. |
| 237 | Khôi lỗi hộ vệ | E/C3: khiên gốc mỗi4lượt khi chưa có khiên,4.200ms; trong modeopt-in chịu chi năng lượng và hệ số công suất của233. |
| 238 | Khôi lỗi trợ chiến | E/C3: lượt lẻ, ba kỹ năng vòng 6 lượt, break/pierce hiện hữu. |
| 239 | Tối ưu cấu kiện chuyên dụng | N/C1: quote từng cấu kiện với delta toàn nhân vật; không chế tác cấu kiện mới. |
|240|Thử thách Thiên Cơ Công Xưởng|N: Thử thách ngân sách90pin  Nghiệm thu: Energy thật; failoverbudget; receipt không đếm đôi [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|

### Nhóm 6 — Pháp bảo, trận pháp, cộng hưởng

| ID | Yêu cầu | Trạng thái, hợp đồng và giới hạn nghiệm thu |
|---|---|---|
| 041 | Pháp bảo chuyên tu | E+C5: so các pháp bảo có rateMul/regen/atk/def theo stats thật. |
| 042 | Pháp bảo thức tỉnh | E+C1: tăng awaken hiện hữu tới 5, giữ phí 180×bậc và essence×bậc. |
| 043 | Điều kiện kích hoạt | N/C3: mỗi4 hoặc3lượt khi đúng cộng hưởng; policy HP/địch/Boss/overlap tại241 lọc chu kỳ hiện có, không dồn phát bị hoãn. |
| 044 | Trận pháp chuyên dụng | E+C2: chọn 12 trận thật bằng cấu hình, chỉ đổi khi rảnh. |
| 045 | Tinh thông trận pháp | A/C1: cấp trận 1–10 hiện hữu; chưa thêm kinh nghiệm phát động. |
| 046 | Cộng hưởng đa hệ thống | E: 12 SYNERGIES hiện hữu; C2 preview dùng cùng evaluator. |
| 047 | Phân tích cộng hưởng | N/C2/C7: hiện điều kiện, trạng thái và cộng hưởng mất/thêm khi đổi đội. |
| 048 | Thử nghiệm cấu hình | N/C2/C5: preview không chạm RNG/tài nguyên; so đúng trần tốc độ/kháng/bạo kích/tu luyện. |
|141|Hồ sơ pháp bảo|N: Hồ sơ bản mệnh, số phát/chi phí/sát thương  Nghiệm thu: Không gộp damage từ relic trang bị [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 142 | Kế hoạch thức tỉnh | N/C1: quote tối đa 50 thao tác nhưng dừng trần awaken 5; không bị tính phí vượt trần. |
|143|Hiệu suất kích hoạt|N: Tỷ lệ phát thật/chu kỳ có cơ hội, số hoãn  Nghiệm thu: Đọc điều kiện hai lần không nhân counters [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 144 | Khắc chế trận pháp | A/C2/C5: hiệu ứng thật công/phòng/khống chế; không cộng hệ số khắc chế mới ngoài combat. |
| 145 | Thư viện tổ hợp | N/C5: 12 preset có ID/name/loadout bền vững; apply kiểm lại sở hữu và trạng thái. |
|146|Phát hiện xung đột hiệu ứng|N: Detector tĩnh và overlap thực trong trận  Nghiệm thu: Đúng target self/địch; report không thay trạng thái [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
|147|Thử thách cộng hưởng|N: Thử thách ba cấu hình cộng hưởng  Nghiệm thu: Cấu hình lặp không được tính lại [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 148 | Phân tích lợi ích biên | N/C1/C2: chênh lệch stats/power/cost thật; không xếp hạng lợi nhuận vô căn cứ. |
|241|Kích hoạt pháp bảo theo điều kiện|N: Chính sách HP/địch/Boss/overlap  Nghiệm thu: Chỉ lọc chu kỳ cũ, hoãn không dồn phát [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_B.md).|
| 242 | Pháp bảo hộ chủ | E/C3: fx shield/regen hiện hữu giữ nguyên; policyHP tùy chọn tại241 quyết định chu kỳ có phát, không phát thêm ngoài nhịp gốc. |
| 243 | Pháp bảo phá địch | E+C2: chọn break/burn/freeze/stun từ catalog; mục tiêu theo combat thật. |
| 244 | Trận pháp chuyển thế | N/C2: chuyển trước trận, không đổi khi battle/farm/study/mine/active production. |
| 245 | Trận pháp tiết kiệm | A/C3/R1: trận chiến đấu không có phí duy trì, không tạo chi phí giả để giảm. Trận nghề có fuel là hệ riêng hiện có. |
| 246 | Chuỗi hiệu ứng cộng hưởng | E+C3: nhịp synergy mỗi 5 lượt và các fx hiện hữu; chưa thêm chuỗi đệ quy mới. |
| 247 | Cộng hưởng chuyên Boss | A/C2/C5: preset chiến đấu dùng trong Boss thật; không cộng bonus riêng chỉ vì preset mang tên Boss. |
| 248 | Cộng hưởng phi chiến đấu | E+C2: giữ rateMul và bonus sẵn có; không suy diễn bonus khai khoáng/sản xuất mới từ trận chiến đấu. |

### Nhóm 7 — Động phủ, sản xuất

| ID | Yêu cầu | Trạng thái, hợp đồng và giới hạn nghiệm thu |
|---|---|---|
| 049 | Tổng quan động phủ | N/R8: bốn công trình OPT, linh điền và hàng đợi thật; phân biệt với phòng Tiên Đạo Các. |
| 050 | Hàng đợi nâng cấp | N/R7: danh sách mục tiêu, báo từng cấp, chỉ thi hành bước đủ tài nguyên; không tạo timer nâng nhà giả. |
| 051 | Thu hoạch đồng loạt | N/R5: từng receipt atomic, fullbag giữ phần chưa nhận, không lặp thưởng. |
| 052 | Kho sản lượng | A/R5: mẻ COMPLETED/FAILED là sản lượng chờ thật; kho không tăng số item vượt 999.999.999. Không có kho bị động mới. |
| 053 | Chuyên môn động phủ | A/R7: ưu tiên nâng công trình có hiệu quả phù hợp; chưa có chế độ tăng sản lượng ngoài catalog. |
| 054 | Cộng hưởng công trình | A/R7: delta gồm các cộng hưởng/bonus hiện hữu qua stats; không thêm hệ số bộ nhà mới. |
|055|Phân tích hoàn vốn|A: `buildingReturnAnalysis`: dùng `buildingPlan` để lấy chi phí và delta thật. Chỉ Linh điền OPT có dòng sản lượng trực tiếp `1 + floor(level/2)` Linh thảo/ngày khi đã xây. Hoàn vốn tham chiếu = `ceil((LT + giá NPC vật tư) / (sản lượng tăng × giá NPC Linh thảo))`. Nếu tăng sản lượng bằng 0 thì ETA là null, giải thích bằng chỉ số. Biểu mẫu công trình, cấp đích, giờ tu luyện/ngày; phân tích chi phí, sản lượng, điều kiện còn thiếu. Nghiệm thu: Quote không đổi state; trường công trình thu hoạch có yield; phòng Tụ Linh không được báo doanh thu giả. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 056 | Quản lý sản xuất ngoại tuyến | N/R3/R4: chỉ chạy mục tiêu offline đã bật; nghề giữ tỷ lệ 80%, có remaining/stop reason và receipt. |
| 149 | Kế hoạch sản xuất | N/R3/R4: mục tiêu tồn kho, recipe thật, một enqueue/claim mỗi 5 giây. |
|150|Cảnh báo đầy kho|N: `warehouseForecast` cộng phần sắp nhận từ queue, linh điền, thu thập, động phủ; cả phụ phẩm và hoàn nguyên liệu. Mẻ chưa xong dùng giới hạn tối đa, mẻ xong dùng kết quả có thật. ETA theo tổng `left` của hàng đợi; offline chia 0,8; mẻ tạm dừng không có ETA. Cảnh báo khi tổng dự kiến vượt chỗ trống. Bảng ngăn, chỗ trống, lượng tối đa sắp về, lượng có thể tràn và ETA. Nghiệm thu: Một ngăn còn một chỗ và mẻ hai sản phẩm báo nguy cơ tràn một; đọc không xóa receipt. Dao adapter chặn nhận rương khi thiếu chỗ. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 151 | Dự trữ nguyên liệu sản xuất | N/R1/R2/R4: quỹ + item reserve; ký quỹ khi đặt mẻ, giới hạn nguyên liệu ngày dùng ledger chung. |
| 152 | Phân tích nút thắt sản xuất | N/R3/R8: báo thiếu nghề/phương/công cụ/nguyên liệu/MP/ngân sách/slot mẻ. |
|153|Nhật ký công trình|N: Công trình giữ `initialLevel`, `level`, số cấp nâng đã quan sát, thời điểm bắt đầu và `observedMs`. Thời gian chỉ cộng nếu công trình tồn tại đầu khoảng được quyết toán. Receipt nâng có `{from,to}` từng công trình. Bảng lịch sử cấp và thời gian vận hành, cùng giao dịch thực tế. Nghiệm thu: Công trình cấp 2 trước lúc bật vẫn có `initialLevel=2`, chỉ tăng một cấp và 5.000 ms được ghi; quan sát lặp không nhân đôi. Không dựng uptime hoặc chi phí trước khi bật. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 154 | Lịch thu hoạch | A/R4/R5: điều phối tại phiên chơi và lúc settle offline có quyền; không có cron máy chủ tự chạy khi ứng dụng đã đóng. |
| 155 | Mô phỏng đầu tư nhiều công trình | N/R7: quote một danh sách nhiều phòng/công trình trên clone, phí nối tiếp thực. |
| 156 | Cân bằng cung cầu nội bộ | N/R4: nhiều mục tiêu ưu tiên, không đặt vượt tồn kho+pending, dừng khi đủ sản phẩm thật, hạn mức chung. |
| 249 | Phân bổ sản lượng | N/R1/R2: earmark vật phẩm sở hữu theo ưu tiên; không nhân số dư khi nhiều quỹ cần cùng nguyên liệu. |
| 250 | Chuyển đổi chế độ công trình | A/R7: giữ chức năng catalog, đổi thứ tự đầu tư; chưa thêm chế độ sản xuất cho nhà tăng chỉ số. |
| 251 | Sản xuất theo đơn đặt hàng | N/R4: target stack, số thành công thật quyết định hoàn tất; pause/resume không đặt lại mẻ đã trả phí. |
| 252 | Sản xuất theo lô | E+R3/R4: 8 mẻ, cap lô theo recipe/furnace/nguồn; escrow/outcomes nguyên bản. |
| 253 | Ưu tiên vật tư khan hiếm | N/R1/R4: mục tiêu cao trước, một hành động mỗi event, gộp dự trữ/quỹ và day itemLimit. |
| 254 | Phối hợp động phủ và khôi lỗi | A/R8/C1: nguồn sản xuất phục vụ nâng khôi lỗi, cùng kho/quỹ; không khai báo khôi lỗi đang sản xuất. |
| 255 | Phối hợp động phủ và linh thú | N/R5/R4: nhận đúng chuyến rồi vật liệu dùng chung; không tiêu vật phẩm chưa nhận hoặc cộng yield linh thú giả. |
|256|Thử thách tự cung tự cấp|N: Thử thách tự cung cho công thức stack đã học, mục tiêu 1–20 thành phẩm, thời hạn 1–168 giờ. Chứng nhận nguyên liệu chỉ từ biên nhận thu thập mới hoặc cây có hạt được chứng nhận từ lúc trồng. Mọi tiêu hao giảm chứng nhận; vật tư cũ/mua/không rõ nguồn không được chứng nhận. Chỉ job mới có toàn bộ escrow được chứng nhận và thực sự claim thành công mới tính. Chọn công thức/mức đích/thời hạn; xem vật tư chứng nhận, tiến độ và kết quả; có thể kết thúc. Nghiệm thu: Mua nguyên liệu hoặc dùng kho cũ không đạt; thu thập thật → enqueue → outcome thành công → claim đạt; reload/quan sát lại không cộng lần hai; engine ghi biên thu thập trước auto-enqueue cùng chu kỳ. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|

### Nhóm 8 — Kinh tế, kho, Tiên Đạo Các

| ID | Yêu cầu | Trạng thái, hợp đồng và giới hạn nghiệm thu |
|---|---|---|
| 057 | Túi đồ thông minh | E: bag.js/queryBag đã tìm/lọc/khóa/yêu thích; R8 chỉ dùng lại không tạo inventory thứ hai. |
| 058 | Theo dõi nguyên liệu | N/R8: quantity/available/shortage/source/recipe/node thật; mục tiêu do quỹ hoặc planner giữ. |
|059|Sổ thu chi linh thạch|N: `economicFrame`/`recordEconomicTransition` ghi biến động ví, vật phẩm tại ranh giới hành động và engine. Thu/chi là phần dương/âm của biến động từng giao dịch. Bộ quan sát ngoài trừ phần đã ghi bên trong để chống cộng lặp. Tổng tồn tại suốt thời gian theo dõi; giữ 160 receipt và 90 ngày để hiển thị. Tiền dùng BigInt. Bật ghi sổ; tổng thu/chi/ròng; nguồn; thời lượng; giao dịch; mốc bắt đầu. Nghiệm thu: Quan sát lồng nhau, gọi lại cùng frame không cộng lần hai; số dư 120 chữ số; 190 sự kiện vẫn giữ tổng nhưng giới hạn 160 receipt; thao tác `performSystem` nguyên bản qua `settleSlot` cũng được ghi. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 060 | Thương hội luân phiên | E/R6: PERIOD 600.000 ms theo clock nghề, quote đổi kỳ được kiểm lại. |
| 061 | Mua bán hàng loạt | N/R6: ≤20, dự trữ, quality-aware sale, max unit price, stale-token không chi. |
| 062 | Trao đổi nguyên liệu | A/R3/R6: recipe/NPC order có sẵn; không thêm tỷ giá chuyển đổi tùy ý hoặc vòng chênh lệch. |
|063|Phân tích Tiên Đạo Các|N: Đối chiếu 10 tab canonical `SYSTEM_TABS`: `daoActionCatalog` phủ 19 loại thao tác của 9 nhánh có hành động; `rootRefine` thuộc Tẩy tủy, không phải nhánh thứ mười riêng. Nhánh Cộng hưởng đọc `resonanceInfo`, không có thao tác mua hay nâng cấp riêng. `daoActionQuote` chạy clone bằng `performSystem`, báo chi phí LT/vật tư/cống hiến/Đạo Nguyên/HP, chỉ số trước/sau và lý do bị chặn. Chọn thao tác, số lần 1–20, xem trước rồi xác nhận. Tôn trọng nhân vật hiện tại và quyền ghi. Nghiệm thu: Tất cả lựa chọn có quote đọc thuần; nâng động phủ trả đúng tổng 75 LT cho hai cấp; stale quote không tiêu tiền; cống hiến và Đạo Nguyên không bị coi là miễn phí. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 064 | Ngân sách phát triển | N/R1/R2/R4: quỹ và ledger ngày/chuyên mục chung; không tạo allowance thứ hai ngoài budget. |
| 157 | Phân tích tài sản | N/R8: tách ví, stack, gear, định giá NPC tham chiếu; loại quest/special/treasure không bán. |
| 158 | Danh sách mua sắm | N/R2/R6/R8: mục tiêu vật phẩm + trần giá mua; chưa tự mua mọi mặt hàng tùy ý khi chưa bật planner tương ứng. |
| 159 | Cảnh báo dư thừa | N/R6/R8: excess=max(0,held−max(target,reserved)); đồ khóa/yêu thích/tiến cảnh không bán tự động. |
|160|So sánh nguồn thu|A: `sourceIncomeComparison` tách tiền mặt trực tiếp và giá trị hàng tham chiếu. Tông vụ/Tháp/bí cảnh dùng phần thưởng, cooldown thật; sản xuất dùng cơ hội, phí, input và thời lượng của `preview`. Sản xuất báo kỳ vọng sản phẩm chính sau giá vật tư, không cộng phụ phẩm chưa biết. Dữ liệu quan sát từ sổ đặt riêng. So sánh tốc độ lý thuyết, trạng thái mở, giả định từng nguồn, và số liệu ròng/giờ đã theo dõi. Nghiệm thu: Tông vụ hạng 1: 16 LT/20 giây = 2.880 LT/giờ lý thuyết; quét tầng 4: 24/30 giây = 2.880; không gộp hàng vào tiền mặt. Tốc độ không tự cộng giữa các hoạt động cạnh tranh cùng hàng đợi. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 161 | Quỹ phát triển dài hạn | N/R2: quỹ theo đích, ưu tiên, thiếu hụt rõ; xóa quỹ không cộng thêm tiền. |
| 162 | Bảo vệ nguyên liệu hiếm | N/R1/R6: khóa/yêu thích, dự trữ cổng Beta và đồ thuộc protectedStack khi bán. |
|163|Kế hoạch Tiên Đạo Các|N: `saveDaoPlan`: tối đa 16 bước trong dữ liệu; UI nhập bốn bước. Mỗi bước dùng một op/arg thật và 1–20 lần. Tối đa một thao tác/5 giây, 1–200 thao tác/ngày, ngân sách riêng dưới ledger Thiên Cơ và phân bổ tu luyện. Offline opt-in riêng. Lập chuỗi, giới hạn LT/lượt, cho phép offline; xem tiến độ, tạm dừng/tiếp tục/hủy. Nghiệm thu: Thứ tự hai cấp Tụ Linh rồi một cấp Linh Tuyền chi đúng 95 LT; ghi cùng ledger một lần; own/shared/reserve/material limits; engine offline chia lát và reload cho kết quả bằng nhau. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|
| 164 | Chi phí cơ hội | N/R1/R7: phân bổ thực cho thấy thiếu hụt quỹ khác và chênh delta giữa danh sách đầu tư; không dự báo lợi nhuận tưởng tượng. |
| 257 | Mua hàng theo hạn mức | N/R6: dừng ở target, stock, budget, maxUnitPrice, cap inventory, limit 20. |
| 258 | Bán tài nguyên dư thừa | N/R6: chỉ phần dư không bảo vệ, giá phẩm chất thật, chuyển tiền và giảm phẩm chất cùng transaction. |
| 259 | Đơn hàng trao đổi NPC | E+R6: cycle/reward/quality thật; token cũ, favorite hoặc dự trữ chặn toàn bộ giao dịch. |
| 260 | Dự trữ theo mục đích | N/R1/R2: nhiều quỹ cùng một kho, ưu tiên độc quyền số lượng, không double count. |
| 261 | Tái phân bổ ngân sách | N/R2: sửa/xóa quỹ rồi tính lại phân bổ, không đổi tổng tiền; budget Thiên Cơ hiện có giữ nguyên. |
| 262 | Đầu tư Tiên Đạo Các chuyên biệt | A/R7: trình tự các phòng có bonus phù hợp; không tạo specialization buff mới. |
| 263 | Tích lũy bộ nguyên liệu | N/R2/R8: nhiều nguyên liệu và tiền của một quỹ cùng snapshot; chưa dùng đủ không làm mất phần đã giữ. |
|264|Thử thách kinh tế Phàm Giới|N: Thử thách vốn yêu cầu **cả** tiền mặt và tổng vốn tham chiếu tăng ít nhất mức đích. Vốn gồm ví, stack, trang bị, ký quỹ có thể hoàn hoặc phần thưởng đã xác định. Mục tiêu 1–1.000.000 LT, thời hạn 1–168 giờ. Không thưởng tài nguyên. Bắt đầu mục tiêu vốn, xem tăng tiền mặt và điều kiện vốn; trạng thái đạt/hết hạn/kết thúc. Nghiệm thu: Bán vật tư có sẵn không tự biến thành lợi nhuận; hoàn tiền mẻ chưa chạy làm tiền mặt tăng nhưng vốn không tăng, nên không đạt; chỉ nhận thành tích khi cả hai điều kiện thỏa. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_C.md).|

## 4. Phụ thuộc và tiêu chí nghiệm thu chung

C1/C2/C5 phụ thuộc trạng thái đồng hành và stats/synergy hiện có, R1 dự trữ và write lease của root. R3/R4 phụ thuộc nghề, recipe, trạng thái nghề/MP, ledger ngày và scheduler; không chạy trong render. R5 phụ thuộc receipt của hệ cấp thưởng, không tự cấp vật phẩm trực tiếp thay nguồn. R6 luôn dùng market quote/cycle tại thời điểm commit. R7 dùng luật công trình sẵn có và dừng trần cảnh giới.

Yêu cầu bắt buộc cho bản tích hợp: mọi nút sửa gọi `mutate`/`editSlot`, không viết từ view; escape tên quỹ/preset/import; quote stale phải được thông báo và yêu cầu xem lại; một view không tạo state hoặc tiêu RNG; lỗi ở một candidate clone không để lại thanh toán hay cấp thưởng; namespace và unknown fields sống qua JSON export/import; các mục D/P không được quảng bá hoàn thành.

Bằng chứng module trước đợt năm gói:31 kiểm thử trong `tests/pham-gioi-resources.test.js` và `tests/pham-gioi-companions.test.js` đã PASS ở lần triển khai đó. Bộ mới ở `tests/pham-gioi-package-b.test.js` và `tests/pham-gioi-package-c.test.js`; kết quả theo từng gói được ghi tại [B](PHAM_GIOI_R3_PACKAGE_B.md), [C](PHAM_GIOI_R3_PACKAGE_C.md), còn kết quả bản ghép hiện tại tại [QA năm gói](SITES_R3_FIVE_QA.md). Không lấy số kiểm thử module cũ làm chứng nhận deployment V0.4.24. Chúng kiểm: pure views; chi phí nhiều bước so engine gốc; trần nâng; tài nguyên được bảo vệ; thiếu ngân sách; stale quote; loadout không hồi máu; slot và expedition exclusivity; preset/readSave; kết quả chờ khi fullbag; giới hạn quỹ; không double allocation; nguyên liệu cổng sơ nhập và tiền cổng trả phí; recipe escrow/pending; giá thị trường; bán phẩm chất; công trình nhiều bước; offline opt-in; một event một hành động; shared budget; reload/resume; thứ tự ưu tiên; pause giữ mẻ; namespace tương lai bị validator từ chối. Regression tích hợp kiểm `advance` giữa xem trước và xác nhận: tích tu vi pet, nạp năng lượng puppet, đếm ngược thám hiểm và hồi MP không làm mất hiệu lực báo giá nếu chi phí/kết quả giữ nguyên; thay đổi cấp sẽ đạt hoặc số lượng đủ phí vẫn yêu cầu xem lại. Tồn kho đủ từ nguồn khác không khiến planner bỏ quên mẻ đã trả phí.

Đây không phải bằng chứng UI/browser hoặc mô phỏng cân bằng dài hạn. Preview/gameplay QA và toàn bộ test suite phải được ghi từ bản tích hợp thực tế trước phát hành.

## 5. API cho bộ điều phối và giao diện

```js
const quote = companionUpgradeQuote(character, {
  op: 'puppetGear', id: 'pp_01', sub: 'core', steps: 3
});
// Hiển thị quote.steps.length, quote.stones/items, quote.delta và quote.reasons.
// Sau xác nhận trong transaction đang giữ quyền ghi:
dispatchCompanionAction(character, {
  id: 'companion.upgrade', params: {request: quote.request, token: quote.token}
}, now);

saveProductionGoal(character, {recipeId, target: 10, mode: 'auto', priority: 70}, now);
configureProductionGoals(character, {
  enabled: true, offline: false, periodLimit: '100', maxBatches: 10
}, now);
// Engine đưa nextProductionGoalAt vào tập biên và gọi tại biên 5 giây:
runProductionGoals(character, now, {offline});
```

Trạng thái điều phối dùng `productionGoalView`, trạng thái kho/nhà dùng `resourceDashboard`, trạng thái đồng hành dùng `companionOverview`. Không lưu toàn bộ kết quả quote vào save; token chỉ dùng cho lần xem/xác nhận đó. Các bộ đếm/receipt được lưu trong nguồn gốc hoặc namespace tương ứng, không lưu bản sao đầy đủ của nhân vật trong nhật ký.
