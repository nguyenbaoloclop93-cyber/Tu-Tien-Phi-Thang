# TTPT-PHAM-GIOI-300-R3 — Tu luyện, chiến đấu và trang bị

## Phạm vi và căn cứ

Đối chiếu bản ghép V0.4.24 đang nghiệm thu, bắt đầu từ nguồn `37432399c2d567ead107b140c9aa592e66245dc2`; runtime trước nâng cấp V0.4.12 là `e8ab50f2f1ced5fa9f7959565de64f6bf82adb94`. Hồ sơ giữ 72 ID của nhóm 001–024, 101–124, 201–224. [Gói A](PHAM_GIOI_R3_PACKAGE_A.md) hoàn thiện bảy ID trước đây còn một phần; không thêm cảnh giới, thế giới, trang bị mẫu, quái hoặc tiền. Luật Beta `beta-a69dd2d` giữ nguyên. Chứng cứ bản ghép nằm tại [QA năm gói](SITES_R3_FIVE_QA.md), chưa phải chứng cứ deployment.

Các trạng thái trong bảng phân biệt rõ:

- **Mới:** có logic và đường điều khiển mới trong bản ghép. Trạng thái này không thay cho kết quả QA tích hợp hoặc phát hành.
- **Tái sử dụng:** yêu cầu đã có trong nguồn V0.4.11; không tạo một engine thứ hai hay tính lại là tính năng mới.
- **Điều chỉnh:** giữ mục đích bằng cơ chế thật của hệ hiện có. Các phần không có trong engine không được trình bày như đang hoạt động.
- **Một phần:** hợp đồng có phần đã thực thi và phần còn thiếu được ghi cụ thể. Không được tổng hợp thành “đã hoàn thành300/300”.
- **Tích hợp:** module khác trong gói R3 cung cấp hành vi; không thuộc phạm vi kiểm thử riêng của tệp này.

## Hợp đồng chung áp dụng cho từng ID

### C1 — Hành động và lưu dữ liệu

Mọi nút ghi phải gọi API qua `editSlot` hoặc `settleSlot` hiện có. View chỉ đọc. Không sửa bản lưu từ render. Quyền ghi theo nhân vật và revision do storage hiện có kiểm tra. Các hành động gồm nhiều bước (`runGearGoal`, `prepareCultivation`, `swapSocketGems`, `startTargetHunt`) làm trên `structuredClone`, xác minh đủ điều kiện rồi `reconcileState` một lần. Phần chưa thực hiện không được tính phí. Lỗi trước bước đầu phải giữ nguyên cả RNG, tiền, túi, log và metadata.

`c.phamGioi.version=1` là namespace mở rộng, được khóa bằng OPT4 reader fence; OPT1/OPT2/OPT3 đọc thuần, lần ghi nâng OPT3 giữ envelope gốc đúng một lần theo reason `pham-gioi-r3-five-pack-upgrade`. Các bản lưu chưa có `phamGioi` không tự tạo metadata khi chỉ đọc. Không giảm saveVersion8 hoặc DB3. Trường không biết được giữ trên bản clone và khi reconcile. Các mức trần gốc:30 ô trang bị; +50 cường hóa;25 sao;3 ô ngọc mỗi món, cấp ngọc tối đa5;10 đại cảnh giới Phàm Giới, cấp cuối 60.

### C2 — Ngân sách và bảo vệ tài sản

Mỗi bước rèn gọi `resourceCostReason` để giữ quỹ mục tiêu, dự trữ chung, vật phẩm khóa/yêu thích. Sau đó kiểm ngân sách của lệnh và dự trữ bổ sung do người chơi đặt. Điều kiện chi:

`spent + nextCost <= stoneLimit`, `wallet - nextCost >= reserveStones`, `inventory[item] - nextInput >= itemReserve[item]` và mọi điều kiện quỹ chung đều đạt.

Không cộng số dư dự trữ thành một ví mới. Phân giải kiểm lại trang bị đang mặc, khóa, yêu thích, pháp bảo bản mệnh và mọi preset `dao.builds[].gear`. Quote phải khớp danh sách, phần thưởng và fingerprint hiện tại. Một lô chỉ có một khoản thưởng; không nhận thưởng lặp từ bản xem trước cũ.

### C3 — Automation và offline

Adapter chỉ thực hiện khi được gọi bởi người chơi hoặc bộ điều phối đã được cho phép. Không thêm timer trình duyệt riêng, cron hoặc vòng lặp trong view. `runGearGoal` tối đa50 lần thử/lệnh; mục tiêu đạt thì dừng trước lần chi kế tiếp. Lệnh rèn đếm số lần thử, không giả định mọi lần đều tăng cấp. Automation dùng cùng hàm nghiệp vụ và ngân sách, không sửa số dư trực tiếp.

`startTargetHunt` dùng farm hiện có. Giới hạn thắng/vật phẩm/thời lượng/HP do engine gốc đánh giá ở ranh giới sự kiện. Boss cần lựa chọn rõ ràng; không suy từ “lợi nhuận cao”. Đấu thử dùng `battleSlice` trên clone, tối đa8 mẫu,4096 sự kiện mỗi mẫu; không `advance` thời gian thế giới, không trả clone để lưu, không đụng RNG thật.

Tu luyện offline vẫn nhân `RULES.offlineEfficiency=0.8` và chịu `difficulty(c).hours`. Thống kê chỉ ghi thời gian thật được engine xử lý; thời gian bị cắt do trần offline không được ghi như đã tu luyện. Lặp cùng mốc thời gian không thêm tiến trình. Dự báo1/7/30 ngày là kỳ vọng theo lịch đăng nhập khai báo, không phải phần thưởng đã nhận hay lời hứa thời gian đột phá.

### C4 — Các công thức giữ nguyên

- Tốc độ gốc lấy `innate(c).rate`; lần lượt nhân hệ số trang bị, đạo pháp, nghề, đan độc, công đức và tài sản. Nhóm tài sản = systems + companions + synergy + codex + domicile, chặn tại45%. Từ stage>0, tốc độ cuối trong `[0.4,2.25] × referenceRate(statPosition)`.
- Tu vi lưu bằng số nguyên dạng chuỗi. Với `r=round(rate×efficiency×1000)`, `p` là phần trăm bạo kích, `b` là phần trăm cộng thêm: `E[Qi(ms)] = floor(r × ms × (10000+p×b) / 10000000)`. Đây là kỳ vọng; engine thật vẫn dùng seed và giây tường đã xác minh.
- Cường hóa: giá/chance/nguyên liệu từ `upgradeInfo`; tinh luyện từ `refineInfo`; không sao chép bảng giá vào adapter. Giá tối thiểu nhiều cấp là tổng giá nếu mỗi cấp thành công ngay. Kỳ vọng linh thạch = `ceil(Σ price_i/chance_i)`. Không gọi kỳ vọng là mức chi tối đa.
- Thuộc tính trang bị gốc vẫn `base × qualityScale × (1+plus×0.075) × (1+refine×0.04)` với trạng thái hao mòn, sau đó cộng affix/ngọc/craftedStats. So sánh dùng `stats` trên cấu hình thật nên bao gồm các ngưỡng cộng hưởng và cap.
- Giá phân giải và bán vẫn `salvageYield`/`saleValue`; dung hợp vẫn kế thừa `max(plus)` và `max(refine)` từ ba món, không cộng dồn đầu tư.
- Né và bạo kích thống kê chỉ lấy kết quả của RNG đã chạy trong `strike`. Không gọi RNG lần nữa để “đo”. Mẫu số loot là trận thắng đủ điều kiện của đối thủ chính; quái phụ trong squad không làm tăng giả số lượt roll loot.

### C5 — Schema quan sát

`phamGioi.cultivation` gồm `observedMs:number`, `criticalMs:number<=observedMs`, `gainedQi:decimalString`, `successes:number`, `failures:number`, `history:GateEvent[<=60]`. GateEvent ghi thời điểm, stage/level trước thử, mode, thành công/thất bại, Qi/linh thạch/nguyên liệu thực mất. Các số đếm là safe integer; tiền/Qi tối đa500 chữ số. `criticalMs` vẫn là thời gian được bạo kích. Phần `detail` mới ghi riêng số roll độc lập theo giây/cảnh giới, criticalRolls, baseNumerator, bonusNumerator, clippedNumerator và lastRoll. Các numerator giữ mẫu số100000 và carry; bonus phát sinh trước cap không bị gọi nhầm là toàn bộ bonus đã thực nhận. Chia nhỏ cùng giây không đếm thêm roll, không gọi RNG lần nữa.

`phamGioi.equipment` gồm `investments[<=60]`, `tempers[<=60]`, `gemTransfers[<=60]`. Investment ghi uid, loại, từ/đến, số lần thử/thành công, tiền/vật liệu đã chi và lý do dừng. Temper ghi affix trước/sau và chi phí; không có hoàn tác miễn phí sau khi đã biết kết quả RNG. GemTransfer ghi hai uid/ô; vật phẩm và cấp ngọc được bảo toàn. `audit.version=1` tùy chọn quan sát mọi entry point rèn chính thức, giữ120 receipt và tổng chi/thu/vật tư dài hạn; dung hợp liên kết UID nguồn nhưng chỉ tính chi phí mới. `dropFilter` mặc định tắt, đánh dấu favorite/pin cho món nhận mới theo phẩm/vị trí/gain, không đổi rơi đồ. `certificate` giữ thời điểm và30UID của bộ đã đạt +50/25sao/3ngọc cấp5.

`phamGioi.combat` gồm version1, `observedFightCount`, `lastReceipt`, tổng toàn nhân vật, tổng theo enemyID thật, lịch sử60 trận. Mỗi tổng ghi số trận/thắng/thua/rút, thời gian, damage, pill, tiền nhận/mất, các metric thực và số trận có metric. Loot lưu `eligibleWins`, `positiveAwards`, `quantity`; hiển thị tỷ lệ cùng mẫu số. `consumableReferenceValue` dùng giá NPC để tham khảo, không được cộng vào “đã trả linh thạch trong trận”.

`recordBattleResult` chỉ nhận trận đã hoàn tất có receipt. Counter `journey.fights` đơn điệu và lastReceipt ngăn ghi lại cùng trận sau reload hoặc khi history60 trận đã bị cắt. Namespace không tồn tại thì recorder không tự bật. UI không được ghi lại một trận chỉ vì người chơi mở báo cáo.

### C6 — UI, lỗi và nghiệm thu xuyên suốt

UI phải nêu chi phí, dự trữ, cap, số lần tối đa, phần thiếu và lý do dừng. Kết quả dự báo có nhãn kỳ vọng; dữ liệu thiếu hiện “chưa ghi nhận”, không hiện tỷ lệ0%. Tên nhân vật, log, tên preset và chuỗi từ save phải escape khi đưa vào HTML. Các nút thay cấu hình/chi tiêu bị khóa khi đang bận theo `requirePeace`.

Nghiệm thu cơ bản cho mọi ID: đọc không làm đổi save; từ chối không mất dữ liệu; hành động thật đi qua API gốc; giới hạn không bị tăng; khóa/dự trữ còn hiệu lực; reload không lặp kết quả. Nghiệm thu gameplay không được suy ra chỉ từ việc nút tồn tại hoặc tên ID xuất hiện trong catalog.

## Nhóm1 — Tu luyện,24ID

| ID | Yêu cầu / trạng thái | Module, dữ liệu và hành vi cụ thể | Tiêu chí nghiệm thu riêng / phần còn thiếu |
|---|---|---|---|
|001|Phân tích tu vi — Mới|`cultivationOverview`; factors và assetSources dùng `stats`, `innate`, `allBonuses`, `combined`, `tradeBonus`, các bonus thực.|Rate cuối khớp `stats.rate`; asset bonus không vượt45%; ghi rõ phần nhân và cap, không cộng hai lần. Các mốc giây/phút/giờ/ngày là Qi nguyên chuỗi.|
|002|Dự báo đột phá — Mới|Dự báo phần tu vi, chuẩn bị và vật tư cho lần đột phá kế tiếp. Đọc giá cửa hàng/thương hội hiện tại; nếu không mua được, dùng xác suất catalog và thời lượng/tỷ lệ thắng đã quan sát ở đối thủ đang mở. Nguồn linh thạch trừ giá thay thế đan tham chiếu. `cultivation.forecastBreakthrough`; đọc `advanceInfo`, `resourcePolicy`, `combat.enemies`, `offerList/quote`, không lưu dự báo. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Tab Tu luyện hiển thị từng vật tư thiếu, nguồn, phí và thời gian hoạt động kỳ vọng. Mặc định cần ít nhất 5 trận mẫu. Thiếu mẫu/nguồn hoặc khảo nghiệm thủ công thì ETA toàn bộ là null, hiển thị rõ điều kiện; tuyệt đối không biến null thành 0. Test giá thực, hết tiền, mẫu nhỏ và thu nhập âm.|
|003|Bế quan mục tiêu — Tích hợp|`cultivationGoalDefinition` + workflow template cultivation; điều kiện Qi/ready/preparation.|Đạt mục tiêu thì dừng tại checkpoint điều phối, giữ Qi dư; cancel không hoàn tác phần đã tích lũy. QA workflow do root quản lý.|
|004|Chuẩn bị đột phá thông minh — Tái sử dụng|`engine.advanceInfo`, `heart-trials.cultivationPracticeGuide`; checklist nguồn và điều kiện hard.|Thông tin phản ánh chính lệnh breakthrough; cùng inventory/mode cho cùng blockers. Không tốn phí chỉ khi mở checklist.|
|005|Đại bình cảnh chuyên sâu — Điều chỉnh|Giữ10khảo nghiệm3bước trong `ASCENSION_TRIALS`, dùng resolve/mind/demons và hành động thật.|Không gán attack/gear vào xác suất trial vì engine không dùng chúng. Đúng/sai từng bước vẫn theo Beta; không tạo trial thứ11.|
|006|Đột phá hoàn mỹ — Mới trên cơ chế cũ|`prepareCultivation({mode:'perfect'})` gọi `perform('mode')` và calm30 giây trên clone.|Không đủ mở mode thì không đổi mode; freecalm không trừ tiền; chuẩn bị xong mới đánh dấu perfectStage.|
|007|Thống kê bạo kích — Mới|Đếm riêng số giây/cảnh giới được xét và số roll bạo kích; ghi tu vi cơ bản, bonus sinh ra trước cap và phần không nhận do cap với phần lẻ nguyên chính xác. `cultivation-records.recordCultivationSlice` nhận `detail` từ engine; optional `cultivation.detail` lưu `startedAt,observedMs,rolls,criticalRolls,baseNumerator,bonusNumerator,clippedNumerator,lastRoll`. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Tab Tu luyện trình bày số roll và bonus, cửa sổ ghi nhận rõ. Cùng một giây/cảnh giới chỉ đếm một roll dù chia frame; thời gian được xử lý vẫn cộng chính xác. Không gọi lại RNG chiến đấu hoặc tu luyện để đo. Test chia 3 giây thành 30 lát, cap, malformed và kết quả cùng giây mâu thuẫn. Hook engine đã nối ở cả bulk/tick và kiểm tra tích hợp chunking/cap/RNG đạt.|
|008|Thành tựu cảnh giới — Tích hợp|Mốc cảnh giới của missions/dao hiện có; personal goal realm và completion title trong `progress.js`.|Danh hiệu không cộng cảnh giới hoặc chỉ số; nhận lại không thêm thưởng. Chưa có một thưởng vật chất mới ở mọi cấp nhỏ.|
|101|Tu luyện theo phương châm — Mới|`CULTIVATION_APPROACHES`, `chooseCultivationApproach`; quick/steady/perfect chính là mode Beta.|Mode không hợp lệ/bận bị từ chối trước ghi. Không thêm multiplier tùy ý để quảng cáo phong cách.|
|102|Hiệu suất đầu tư — Điều chỉnh|Bảng đầu tư trợ tu một bước đa hệ, so trực tiếp chênh lệch `stats.rate` trên clone và toàn bộ vector phí. Đánh dấu phương án bị lấn át theo Pareto, giữ chi phí vật tư/cống hiến/đạo nguyên riêng. `cultivationInvestmentFrontier`: trang bị đang mặc, công trình, đồng hành đang dùng/đội hình đã sở hữu, công pháp đang mặc, kinh mạch, thiên phú, căn cơ, các thao tác Tiên Đạo Các khả dụng. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Nút So sánh đầu tư tu luyện mở bảng gain/giờ, chi phí và điều kiện. Không đổi cấu hình hoặc chi tiền từ bảng. Kỳ vọng rèn và nguyên liệu được ghi rõ; không quy đổi vật tư hiếm ra tiền, không tuyên bố tối ưu chuỗi nâng dài. Test read-only, cap45%, không tạo eligibility tài phú từ fixture có tiền giả.|
|103|Dự trữ nhiều cấp — Mới|`forecastGates(count1..60)` gọi advanceInfo cho từng stage/level giả định; tổng Qi/tiền/items.|10 gate nhập môn có tổng7 herb+14 mat01,0 Qi và0 tiền. Chạm Độ Kiếp 60 thì dừng; không tự trừ hàng tồn.|
|104|Hộ đạo khi bế quan — Tái sử dụng|Bonus companions/formations/synergy hiện có; `previewCompanionLoadout` cho chênh lệch thật.|Linh thú được phái đi không xuất chiến đồng thời; không nhân thêm “hộ đạo” ngoài stats đã tính.|
|105|Hồ sơ đột phá — Mới|Snapshot trước gate và `recordBreakthroughResult` sau mỗi kết quả; giữ60 sự kiện gần nhất và tổng.|Novice ghi herb/mat thực dùng và0 Qi; thất bại ghi mất Qi/tiền thực. Không ghi sự kiện cho lời gọi bị từ chối.|
|106|Phân tích bình cảnh — Gộp với004|`cultivationBottlenecks` trình bày checklist hard, thời gian tĩnh tâm và ETAQi từ001/002.|Không có công thức gate thứ hai; đổi vật liệu/mode làm blockers cập nhật ngay.|
|107|Kế hoạch dài hạn — Mới|`forecastCultivation` nhận1/7/30 ngày, số giờ online/ngày và số lượt đăng nhập.|Offline tính0.8 và trần giờ theo độ khó; bỏ qua giờ vượt trần. Không thay thời gian thế giới hoặc cấp nhân vật.|
|108|Viên mãn Phàm Giới — Tích hợp|`cultivationBottlenecks.finalGoals` và `progressionView.capstone` đưa về gear/tháp/codex/trial hiện có.|Nhân vật cuối cấp vẫn có nhiệm vụ hoàn thiện; không có nút sang thế giới mới.|
|201|Tu hành luân phiên — Tích hợp|Workflow DAG dùng action catalog24 tác vụ hiện có; tối đa16 bước.|Phụ thuộc không vòng; hoạt động chủ động xung đột không chạy đồng thời. Không thêm vòng timer riêng.|
|202|Đạo tâm chuyên chú — Mới trên cơ chế cũ|`prepareCultivation({heartPath})` gọi `chooseHeartPath` hiện có.|Lần chọn đầu miễn phí; đổi đường tôn trọng cooldown7 ngày và phí10 LT cùng quỹ dự trữ. Thất bại giữ nguyên cả mode/path.|
|203|Linh vật trợ tu — Điều chỉnh|Dùng consume/useProduct và vật tư hiện có; resource reserves ngăn tự chi vật tư cho mục tiêu khác.|Không tạo loại linh vật/tiền mới. Phần đề xuất tự chọn đan tối ưu chưa được xác nhận hoàn tất trong adapter này.|
|204|Tích lũy có điểm dừng — Mới|Kế hoạch tích lũy đến tu vi đích rồi dừng hoặc chuyển sang tĩnh tâm, mua vật tư hay cường hóa theo lựa chọn rõ ràng. `cultivationStopPlan` tạo DAG canonical: AUTO01 until qi; bước kế phụ thuộc `save-qi`, dùng AUTO03/AUTO24/AUTO15. `startWorkflow` áp dụng; không có scheduler thứ hai. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Biểu mẫu Tu luyện cho phép chọn đích, việc tiếp theo, giới hạn1–24giờ và offline opt-in. Dừng tại checkpoint Thiên Cơ, giữ tu vi dư; phí theo ledger/reserves có sẵn. Test dependency, target đạt, training dừng, Qi không bị cắt, không nhận op/cap ngoài catalog.|
|205|Chuẩn bị khảo nghiệm — Gộp với005/004|Checklist dùng các biến thật resolve/mind/demons và trial.step.|Không khuyên nâng gear để tăng chance của trial không đọc gear. Nguồn tĩnh tâm và số phiên phải tính từ bonus đạo tâm hiện tại.|
|206|Điều chỉnh bế quan — Tích hợp|Workflow pause/cancel/resume và lựa chọn mục tiêu mới; không hủy Qi đã nhận.|Lệnh bị gián đoạn không hoàn trả chi phí đã dùng, không nhận lại reward đã hoàn tất. Root nghiệm thu resume/load.|
|207|Tu luyện phối hợp tài nguyên — Tích hợp|`resourcePolicy`, quỹ mục tiêu và autoBudget kiểm chung một ví/túi.|Một vật liệu không được phân cho hai quỹ. Rèn mới không được tiêu nguyên liệu đã giữ cho gate.|
|208|Thử thách đạo lộ — Điều chỉnh|No-pills/light-gear/fixed challenge trong tháp hiện có; chứng nhận mỹ thuật.|Không nhận chỉ số hoặc cấp mới từ một constraint tự đặt; các điều kiện được đánh giá bằng kết quả thực.|

## Nhóm2 — Chiến đấu,24ID

| ID | Yêu cầu / trạng thái | Module, dữ liệu và hành vi cụ thể | Tiêu chí nghiệm thu riêng / phần còn thiếu |
|---|---|---|---|
|009|Chiến thuật chiến đấu — Mới|5 profile attack/balanced/defense/economy/survival ánh xạ4 tactic gốc và strategy thật.|Economy maxPills0; survival/defense có ngưỡng HP,MP,guard,retreat. Không thêm hệ số damage ẩn.|
|010|Phân tích địch — Mới|`enemyAnalysis`: foeStats, role, element, skills/cooldown, loot hiện tại, readiness.|Đối thủ lạ bị từ chối; đọc không đổi seed; xác suất thắng chỉ là ước tính gốc, không coi là kết quả đấu thật.|
|011|Báo cáo chiến đấu — Mới|`battleStatistics`, metrics/damageSources từ combat.finish; log60 trận.|Tổng damageSources bằng damageDealt; số né/crit/khiên lấy counter thật. Không suy healing từ HP cuối vì có sát thương đan xen.|
|012|Chuỗi săn quái — Mới trên farm cũ|`startTargetHunt`: số trận, kills, vật phẩm, tiền, phút, HP/MP và reserve.|KillGoal1 dừng sau trận đầu đạt mục tiêu; từ chối input không đổi policy. C3 quy định Boss.|
|013|Quái tinh anh — Tái sử dụng|`encounters.expandRoster` và241 enemy của world catalog đã có normal/elite/leader.|Không đếm lại roster cũ như quái mới. Pool tinh anh có khác biệt role/skill/stats thực.|
|014|Boss biến thể — Tái sử dụng/điều chỉnh|Boss/hidden hiện có, phase theo `e.phase`; challenge biến điều kiện người chơi.|Chưa thêm một catalog Boss biến thể ngẫu nhiên mới. Không đổi loot/chance hiện có chỉ vì gắn nhãn “biến thể”.|
|015|Cảnh báo nguy hiểm — Mới|`combatReadiness` trả checks/blockers cho bận,gate,HP,MP,pills,bag,Boss consent.|Đủ25% HP là điều kiện gốc; có thể đặt ngưỡng cao hơn. Tỷ lệ phần trăm hợp lệ, thiếu đan khóa không coi là đủ.|
|016|Thống kê săn — Mới|Tổng toàn nhân vật và từng enemy gồm số trận/thắng, thời gian, cash net, damage và lịch sử.|Tổng tăng đúng một lần mỗi receipt; reload và mở lại view không tăng; lịch sử60 trận không làm mất tổng.|
|109|Quy tắc hồi phục — Tái sử dụng|`journey.strategy.hp/mp/maxPills`, cooldown và consume gốc; profile009 cấu hình các biến này.|Pill giới hạn đếm trên trận; cạn hàng/khóa không được dùng. Không phát thêm đan để profile hoạt động.|
|110|Ưu tiên mục tiêu — Tái sử dụng|`encounters.chooseTarget`, priorities weak/danger/boss/support/element/defense.|Chọn từ quân còn sống và không dormant; snapshot vào battle. Không thêm mục tiêu ngoài squad.|
|111|Hiệu quả phòng thủ — Mới, phạm vi rõ|`enemyAnalysis.mitigationFraction` là ước tính từ công thức def; battle metrics ghi né/khiên thực.|Hiển thị riêng lý thuyết và quan sát. Không gọi chênh HP là tổng giảm sát thương; heal và từng nguồn khiên chưa có counter độc lập.|
|112|Đối kháng — Điều chỉnh|Kết hợp enemyAnalysis, target priority và profile009; vẫn dùng skill/element gốc.|Người chơi có thể so sánh practice cùng seed độc lập; không tự gán điểm khắc chế không được engine đọc.|
|113|Đấu thử — Mới|`simulateCombat`: clone, seed `/r3-practice/`, live battleSlice, không advance/world/rewardcommit.|Kết quả tái lập; save thật, RNG, inventory, wins, lastFight không đổi. Giới hạn8 mẫu4096event.|
|114|Lợi nhuận săn — Mới có điều kiện|Cash net = stonesEarned−stonesLost; metric khác trừ giá tham chiếu vật tư đã consume.|Tách cash net và reference net. Không trộn sale value/chi phí NPC với tiền đã chi thật, không định giá vật không có nguồn mua như giá chắc chắn.|
|115|Thống kê vật phẩm hiếm — Mới|Theo enemy/item: eligibleWins, positiveAwards, quantity và tỷ lệ quan sát; xác suất catalog hiện tại.|Squad10quái vẫn một lượt loot đối thủ chính; thua/rút không tăng mẫu số thắng. Mẫu nhỏ có nhãn; đổi độ khó không sửa lịch sử.|
|116|Tái hiện trận — Mới dạng nhật ký|`battleReplay(receipt)` trả bản ghi tối đa90 dòng cuối và metric snapshot.|Không chạy combat lần hai, không RNG/loot. Không tuyên bố timeline đầy đủ nếu log đã đủ90 dòng.|
|209|Boss đa giai đoạn — Gộp014|`combat.phase`: cảnh báo70%, phaII tại50%, heal/shift/shield/power theo catalog.|Không kích hoạt hai lần cùng phase. Phase và thời gian tiếp tục từ save battle.|
|210|Phá thế phòng thủ — Tái sử dụng|Skill sunder/FX break và tactic/custom priority đã có.|Phá giáp ảnh hưởng def thật trong strike; hết duration thì bỏ. Không đưa một chỉ số “phá thế” mới vào save.|
|211|Phản kích — Tái sử dụng|Thể chất/đạo pháp và passive combat hiện có; counter hợp lệ theo catalog.|Không tự thêm phần trăm phản công cho mọi profile. Hành vi cụ thể phải là skill/passive mà nhân vật đang sở hữu.|
|212|Chu kỳ kỹ năng Boss — Mới trên catalog cũ|enemyAnalysis trả skill.cd; replay ghi mốc hành động và phase thật.|Không hứa một vòng thời gian cố định nếu AI đang thiếuMP hoặc chịu khống chế.|
|213|Chiến đấu tiêu hao — Tích hợp|Challenge endurance dùng3 tầng và ngân sách2 đan của toàn chuỗi.|Đếm b.pills thật qua từng receipt; không reset giới hạn khi reload/đổi tầng.|
|214|Săn chuyên vật phẩm — Gộp012|Mode material kiểm nguồn ở khu vực hiện tại và itemGoal; dùng pickHunt hiện có.|Vật phẩm không có nguồn tại area bị từ chối; không tăng chance drop để rút ngắn mục tiêu.|
|215|Boss theo điều kiện — Mới|combatReadiness kiểm HP/MP/pills/cooldown/visits và allowBoss.|Thiếu consent thì không có “ready”; cùng trạng thái đủ điều kiện cho phép thao tác thủ công. Auto Boss vẫn cần opt-in hiện có.|
|216|Chuỗi chiến thắng — Điều chỉnh|Farm winStreak/bestStreak và challenge fixed3trận, thưởng huy chương hiện có.|Thua/rút cắt chuỗi challenge; không reset cấp/đồ khi thất bại. Không có thưởng tiền vô hạn theo streak.|

## Nhóm3 — Trang bị,24ID

| ID | Yêu cầu / trạng thái | Module, dữ liệu và hành vi cụ thể | Tiêu chí nghiệm thu riêng / phần còn thiếu |
|---|---|---|---|
|017|So sánh thông minh — Mới|`compareEquipment` gọi equip trên clone rồi fullstats; delta và gained/lost synergies.|Hai bộ khác ngưỡng resonance cho chênh lệch thật. Xem trước không equip hoặc chạm RNG của nhân vật.|
|018|Bộ thiết lập sẵn — Tái sử dụng|`dao-play.manageBuild/configCopy`, tối đa12 build;30 ô giữuid thật.|Apply kiểm đồ còn sở hữu, đúngslot/stage; chỉ ngoài trận. Không tạo bảng trang bị song song.|
|019|Cường hóa mục tiêu — Mới|`gearGoalQuote/runGearGoal(kind='enhance')`; cap50,max50attempts,budget,reserves.|Cấp3 từ0 cần3 lần 100%; thất bại tính một attempt và đủcost. Đạt mục tiêu không tiêu tiếp.|
|020|Tinh luyện chuyên sâu — Mới|Cùng hợp đồng019, kind refine, dùng refineInfo, cap25.|Đến25 thì dừng; tỷ lệ0.4/0.55/0.7/0.85/1 lấy từ nguồn; không tự bảo đảm nâng sao.|
|021|Tẩy luyện — Mới trên cơ chế cũ|`temperWithHistory` giữ một affix có thật, dùng temperGear và phụ phí khóa10 LT.|Affix khóa giữ nguyên; mất phí dù roll mới kém; input sai/fund thiếu không tẩy và không đổi RNG.|
|022|Kế thừa đầu tư — Tái sử dụng|`fuseGear` giữ maxplus/maxrefine của bộ 3 món hợp lệ.|Không cộng3 mức thành một; sacrifice bị khóa/đang mặc không được dùng. Chưa có một lệnh chuyển đầu tư độc lập khác dung hợp.|
|023|Cộng hưởng bộ — Điều chỉnh|`systems.resonanceInfo`: số lượng/chất lượng/sao/ngọc/các nhómslot thật.|Không sáng tác set ID không có trong GEAR; mixedset không nhận buff thứhai trùng ngưỡng đang áp dụng.|
|024|Phân giải thông minh — Mới|`disposalQuote/disposeWithPreview`, bảo vệ preset cùngcleanGear.|Thay cấp/affix/ngọc giữa quote/commit thì xác nhận lại. Preset bảo vệ ngay cả món chưa đang mặc.|
|117|Đánh giá theo mục đích — Mới|`gearUpgradeRanking(goal)` với power/atk/hp/def/rate/mana/speed.|Cùng món có thứ hạng khác theo mục đích; điểm dựa chênh fullstats, không dựa rarity đơn lẻ.|
|118|Lịch sử đầu tư — Mới|Theo dõi đầu tư từ mọi entry point rèn gốc và mới, gồm cường hóa/thất bại/nhanh, tinh luyện/nhanh, tẩy luyện, khảm/nâng/tháo/đổi ngọc, dung hợp và xử lý đồ. `equipment-observations.js` là observer độc lập, được `game/equipment.js` gọi sau thành công. Optional `equipment.audit.version=1`: 120 receipts và tổng lifetime chi/thu/vật tư/thao tác. Dung hợp liên kết UID nguồn, chỉ ghi phí mới. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Sổ đầu tư ở tab Trang bị. Recorder không thêm RNG/chi phí; opt-in namespace Phàm Giới. Cũ chưa theo dõi không bị dựng lịch sử. Test tổng actual wallet/inventory, source UID dung hợp, FIFO120 vẫn giữ tổng và reader Save8.|
|119|Mốc hoàn thiện — Mới|`equipmentCompletion`:30 giâylot, capplus/refine/gems từng món.|Món hoàn thiện cần+50,25 sao,3ngọc tier5; rỗng không được tính.|
|120|Tối ưu điểm yếu — Điều chỉnh|Ranking117 và slot completeness119, kết hợp stats nguồn.|Không gọi một loại build là tối ưu tuyệt đối; cung cấp gain/expectedLT và phần nguyên liệu của lựa chọn.|
|121|Lọc vật phẩm rơi — Mới|Tự đánh dấu món trang bị nhận mới theo phẩm chất, vị trí và thuộc tính ưu tiên, tùy chọn phải tốt hơn đồ đang mặc cùng vị trí. Có thể đánh dấu yêu thích hoặc ghim. `equipment.dropFilter`, `markedDrops`; hook `observeGearAcquisition` tại `makeGear` dùng `gearValues` có sẵn. Không sửa tỷ lệ rơi, không tự bán/phân giải. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Biểu mẫu Tự giữ trang bị mới phù hợp. Mặc định tắt. Giá trị phần trăm nhận số thập phân; từ chối ID/âm/NaN không hợp lệ. Test cùng seed và loot/RNG trước/sau bật giống nhau, chỉ mark khác; yếu hơn không mark, favorite được cơ chế canonical bảo vệ.|
|122|Xếp hạng nâng cấp — Gộp117|Cùng một hàm ranking; tie-break cost vàuid ổn định.|Không tạo optimizer chi tiêu riêng chỉ vì hai ID tên khác nhau. Không có gain thì không quảng cáo lợi ích đầu tư.|
|123|Lịch sử tẩy luyện — Mới|Bản ghi before/after vàcost từ021.|Có thể so trước/sau sau khi đã trả phí; không reroll miễn phí bằng quay lại view hoặc hoàn tác save trong giao diện.|
|124|Bộ sưu tập hoàn mỹ — Mới|Chứng nhận riêng cho 30 ô hoàn mỹ, không dùng danh hiệu lấp đầy30ô thay thế. `equipmentCertificateView/claimEquipmentCertificate`, optional `equipment.certificate={at,uids[30]}`. Điều kiện từng món: +50, refine25, đủ3ngọc tier5. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_A.md).|Nút nhận chỉ mở khi đủ cả30ô, nhận một lần. Danh hiệu mỹ thuật không cộng tài nguyên/stats. Kiểm thiếu một ngọc cấp4 bị từ chối; đủ thì nhận, duplicate bị từ chối, lưu/reload được.|
|217|Chuyên hóa thuộc tính — Điều chỉnh|TemperQuick gốc dừng khi gặp stat mong muốn;021giữ dòng tốt.|Không thay pool/RNG hay hứa ra stat đích; tối đa15lần của helper gốc, giới hạn chi bảo vệ theo lệnh mới nếu sử dụng.|
|218|Cộng hưởng theo vị trí — Tái sử dụng|EQUIP_SLOTS/group cùng các trục resonance hiện có.|Không thêm slot 31; đồ không thể có ởhai ô cùng lúc.|
|219|Tinh luyện theo mục tiêu — Điều chỉnh|Chọn món để nâng theo117; tinh luyện vẫn tăng cácstat gốc của món.|Không cho chọn một stat để cộng ngoài công thức scale chung. Chênh lệch rõ trước khi chi.|
|220|Tái chế vật liệu rèn — Tái sử dụng qua024|SalvageYield gốc tínhrarity/level/plus/refine.|Nhận một lần, không hoàn trả toàn bộ đầu tư; không tạo vòng mua-rèn-bán/phân giải có lợi do công thức mới.|
|221|Khảm ngọc chuyên dụng — Tái sử dụng|6 GEMS ×tier1..5;3 ô, cost từsocketCost.|Giữ nguyên catalog/giá/tier; chọn ngọc tác độngstat thật.|
|222|Thay ngọc an toàn — Mới|`swapSocketGems` đổi hai ô đã có ngọc, cùng/khác món; token so cặp hiện tại.|Bảo toàn đa tập(id,tier), không tăng số ngọc hoặc hoàn nguyên liệu; không tạo creditforge từ thao tác miễn phí.|
|223|Cộng hưởng khác bộ — Gộp023/218|Các trục mixedgear hiện có, được compareEquipment tính đầy đủ.|Không cộng cùngbuff hai lần qua“khác bộ” và“cộng hưởng bộ”.|
|224|Thử thách đồ hoàn thiện — Tích hợp mới|`CHALLENGE_MODES.masterwork` yêu cầu ít nhất một món đang mặc đạt +50/25 sao/3 ngọc cấp 5; dùng trận tháp hiện có, khóa cấu hình trong trận.|Thiếu món hoàn thiện bị từ chối; chiến thắng ghi huy chương mỹ thuật, không thêm tiền riêng. Test gameplay thuộc bộ challenge của agent phụ trách.|

## API dành cho UI và bộ điều phối

| API | Kiểu gọi | Kết quả/điều kiện quan trọng |
|---|---|---|
|cultivationOverview(c)|Đọc|JSON-safe; ETA chuỗi/null; records null nếu chưa ghi; đầy đủ gate/checklist.|
|forecastGates(c,count)|Đọc|1..60 gate; chi phí tối thiểu vàshortage, không gọi RNG.|
|forecastCultivation(c,{days,onlineHoursPerDay,visitsPerDay})|Đọc|Ngày chỉ 1/7/30; nêu giả định rõ; không cộng Qi.|
|prepareCultivation(c,{mode,heartPath},now)|Ghi|Clone toàn lệnh; mode/path hợp lệ và đủ quỹ trước calm 30 giây.|
|simulateCombat(c,enemyId,{trials,size,profile})|Đọc nặng theo yêu cầu|Không gọi trong vòng render; tối đa 8 trials; kết quả không được lưu thành nhân vật.|
|startTargetHunt(c,options)|Ghi|Policy huntDefaults; thêm maxBattles vàallowBoss, kiểm nguồn vật phẩm tại area.|
|gearGoalQuote(c,uid,options)|Đọc|kind enhance/refine; target; maxAttempts1..50; stoneLimit/reserveStones dạng chuỗi, itemReserve map.|
|runGearGoal(c,uid,options,now)|Ghi|Kết quả attempts/successes/from/to/spent/reason; một credit mission forge cho một lệnh có chi.|
|temperWithHistory(c,uid,lockKey,now)|Ghi|Không preview RNG miễn phí, không undo sau khi trả phí.|
|swapSocketGems(c,from,to,expected,now)|Ghi|from/to={uid,index0..2}; expected=[gemA,gemB]. Phí 0, chỉ hoán đổi.|
|disposalQuote / disposeWithPreview|Đọc rồi ghi|Quote gắn với danh sách và fingerprint hiện tại, tái kiểm bảo vệ.|
|battleStatistics / battleReplay|Đọc|Tổng và history đã ghi; replay làsummary, không mô phỏng lại.|
|forecastBreakthrough / cultivationInvestmentFrontier|Đọc|ETA có điều kiện/mẫu tối thiểu; vector chi phí và biên Pareto một bước, không tối ưu chuỗi toàn cục.|
|cultivationCriticalStatistics / equipmentInvestmentHistory|Đọc|Roll/bonus/cap và chi phí thực từ lúc bật; không hồi tố lịch sử.|
|configureGearDropFilter / claimEquipmentCertificate|Ghi|Filter opt-in; chứng nhận đủ30món đúng cap, không cấp tiền/chỉ số.|
|cultivationStopPlan|Đọc cấu hình|DAG tu vi đích → hành động tiếp theo đã chọn; chỉ startWorkflow mới bật thực thi.|

## Kiểm thử và giới hạn

Gói A mới có 19 kiểm thử trong `tests/pham-gioi-package-a.test.js`. Bản ghi 55/55 của A + tactics + battle và các điều kiện chi tiết ở [hồ sơ A](PHAM_GIOI_R3_PACKAGE_A.md). Kết quả full suite, build, browser và trạng thái phát hành phải đọc [QA bản ghép](SITES_R3_FIVE_QA.md), không cộng các lần chạy lặp thành số ca mới. Các số cũ dưới đây là hồi quy module, không tự chứng nhận V0.4.24 đã deploy.

`tests/pham-gioi-tactics.test.js` kiểm hành vi thực: profile hợp lệ, Boss opt-in, isolated practice, farm stop, quote/delta, enhancement success/failure/budget/reserve, gem conservation, preset protection, Beta preparation, final cap, telemetry tick partition và offline cap. Kết quả gần nhất tại lúc lập hồ sơ: 25/25 pass, 0 skip.

`tests/pham-gioi-battle-records.test.js`: 11/11 pass, 0 skip sau khi root nối counter thật trong combat. Các ca bao gồm kết quả/RNG/loot giống hệt khi bật/tắt ghi nhận, ghi đúng một lần qua reload, không ghi lại trận đã rời history, từ chối tái ghi trong trận mới, mẫu số loot của squad, kết quả không có loot, chi phí đan tham chiếu, lịch sử giới hạn 60 trận và practice không đi vào thống kê nhân vật thật. Tổng của hai bộ: 36/36 pass.

Các ca QA dùng nhân vật mô phỏng và tài nguyên tự cấp để kiểm tính đúng của giao dịch. Chúng không chứng minh thời gian cày tự nhiên hay cân bằng kinh tế nhiều năm. Không công bố tỷ lệ cải thiện hiệu năng, số người chơi giữ lại hoặc thời lượng hoàn thiện nếu chưa đo. Các kiểm thử tích hợp UI/IndexedDB/PWA/Worker và publication do root thực hiện trên source cuối cùng.
