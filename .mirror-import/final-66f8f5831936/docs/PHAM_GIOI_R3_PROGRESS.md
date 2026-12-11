# TTPT-PHAM-GIOI-300-R3 — Kỳ ngộ, Vấn Đạo Tháp và tiến trình

## Phạm vi và bằng chứng

Đối chiếu bản ghép V0.4.24 đang nghiệm thu trên nguồn nền `37432399c2d567ead107b140c9aa592e66245dc2`; runtime trước nâng cấp V0.4.12 là `e8ab50f2f1ced5fa9f7959565de64f6bf82adb94`. Tài liệu giữ48ID tiến trình/thử thách; mười ID trước đây còn P ở đây đã có cơ chế mới trong [D tiến trình](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md), cùng ID295 truy vết ở CORE. Không kích hoạt expansion hoặc mở cảnh giới, bản đồ, đối thủ/tầng tháp mới. [QA bản ghép](SITES_R3_FIVE_QA.md) ghi kết quả thật, chưa phải chứng cứ deployment.

Nguồn chính:

- `dist/game/optimization/tower.js`, `deterministic.js`: Vấn Đạo Tháp 100 tầng, mỗi tầng ánh xạ đối thủ hiện có; thưởng lần đầu dùng biên nhận trận.
- `dist/game/optimization/events.js`, `catalog.js`: 3 cơ duyên xác định mỗi ngày, 6 loại, lựa chọn gốc `accept`/`decline`.
- `dist/game/codex.js`: 7 nhóm đồ giám, danh mục và mốc thưởng hiện có.
- `dist/game/missions.js`: 5 nhiệm vụ ngày, 4 nhiệm vụ tuần, 9 chính tuyến, 10 thành tựu mở rộng.
- `dist/game/sources.js`: các nguồn vật phẩm và lối điều hướng thực tế.

Các trạng thái bên dưới mô tả **hành vi của nhóm mã này**, không chứng nhận UI, tích hợp lưu trữ hay phát hành. `Có sẵn` cần giữ và dùng lại; `Đã bổ sung` có API và kiểm thử; `Thích nghi` là cách triển khai có giới hạn rõ; `Một phần` và `Chưa làm` không được tính là ID hoàn tất.

## Hợp đồng module

### `dist/game/pham-gioi/challenges.js`

State tùy chọn `c.phamGioi.challenges` gồm:

| Trường | Kiểu / giới hạn | Ý nghĩa |
|---|---|---|
| `active` | `null` hoặc một chuỗi đang chạy | Chỉ một chuỗi thử thách mỗi nhân vật |
| `history` | 60 bản ghi gần nhất | Hoàn thành, thất bại, hủy hoặc gián đoạn |
| `records` | Tối đa 900 khóa `mode:floor` | Kỷ lục thời gian, hành động, đan và HP cuối trận |
| `medals` | Tối đa 900 khóa `mode:floor` | Huy chương không cộng thuộc tính/tài nguyên |
| `encounters` | 90 lựa chọn gần nhất | ID cơ duyên gốc, cách xử lý, thời điểm |
| `encounterChain` | `lastDay`, `streak ≤ 3650`, tối đa 6 loại | Nhật ký chuỗi ngày tiếp nhận |
| `trail` | `null` hoặc reward escrow + nguồn + loại cần gặp + hạn7ngày | Chuỗi cơ duyên hai bước trên offer có sẵn |
| `pendingEncounter` | `null` hoặc receipt trận + reward + phase | Chứng cứ chiến thắng và thưởng chờ nhận bền vững |
| `stories`, `trailCompletions` | 30 kết quả gần nhất; số chuỗi tối đa3650 | Hoàn thành, nhận lại, thắng hoặc bỏ lỡ |
| `sweep`, `sweepDay` | Một chuỗi1–10trận; tối đa20 lượt bắt đầu/ngày | Quét bằng chiến đấu thật, kiểm soát đan và ngoại tuyến |
| `personalEncounter` | Một nhiệm vụ giữ thưởng; phase task/reward | Mục tiêu theo HP, mind, pet, gearUID, ô mặc hoặc thắng mới; không nhân phần thưởng offer |
| `outcomes` | 74 khóa catalog; count và lastAt | Hiện đã thấy/chưa thấy, không hồi tố bộ đếm cũ |
| `active.startEvidence`, `history[].analysis` | Quan sát đầu trận và phân tích kết quả | Chỉ receipt/enemy khớp; số liệu không có giữ null, không giả thiếu mana/sát thương |

`startChallenge(c,{mode,floor},now)` chỉ nhận tầng `1…min(100,cleared+1)`. Chuỗi phải kết thúc trước tầng 101. Tầng kế tiếp gọi `startTowerChallenge`; tầng đã vượt gọi `visit` và `startBattle` với đối thủ gốc. Cửa khu vực, hồi Boss, ba chiến thắng khu vực, túi trang bị, trạng thái bận và HP tối thiểu vẫn do engine gốc kiểm tra. Động tác được thử trên bản sao và chỉ đồng bộ toàn bộ khi thành công.

| Chế độ | Số trận | Điều kiện huy chương |
|---|---:|---|
| `standard` | 1 | Thắng đối thủ của tầng đã mở |
| `no_pills` | 1 | Thắng, số đan trong trận bằng 0 |
| `light_gear` | 1 | Tối đa 12 ô trang bị, cấu hình không đổi trong trận |
| `fixed` | 3 | Ba tầng liên tiếp cùng cấu hình và chiến thuật |
| `endurance` | 3 | Tổng đan trong ba trận không quá 2 |
| `variety` | 3 | Ba cấu hình có nội dung khác nhau |
| `perfect` | 1 | Thắng, không dùng đan, HP cuối ≥80%, tổng hành động ≤40 |
| `weekly` | 1 | Tuần luân phiên `no_pills`, `light_gear`, `perfect` theo ngày UTC+7 |
| `masterwork` | 1 | Có ít nhất một món đang mặc đạt+50/25sao/3ngọc cấp5; dùng `equipmentCompletion` chung nhóm trang bị |

Đây là **ngưỡng thử thách**, không thay đổi sát thương hoặc phẩm vật phẩm. `endurance` chỉ giới hạn đan trong các trận được ghi nhận; người chơi vẫn được hồi phục và thao tác giữa các lượt. Không được quảng bá là chuỗi cấm mọi hồi phục ngoài trận.

`challengeConfiguration` lưu chuỗi JSON chuẩn hóa nội dung trang bị, cộng hưởng đồng hành đang chọn, công pháp và chiến thuật. Tên bộ và UID trang bị không tạo cấu hình mới. Năng lượng và tu vi tích lũy của đồng hành bị loại khỏi so sánh vì tự biến đổi trong tiến trình. Cấp, phẩm, linh kiện, ngọc và thuộc tính vẫn có hiệu lực. Cấu hình đổi trong trận làm lượt đó không đủ huy chương; không hoàn tác chiến lợi phẩm hợp lệ.

`settleChallenges(c,now)` yêu cầu `lastFight.receipt`, đối thủ và thời gian khớp lượt đã bắt đầu. Với điều kiện đan/HP, thiếu thống kê trong trận cũ dẫn đến kết quả không đủ chứng cứ, không suy đoán từ chênh lệch tồn kho. Mỗi lượt thắng tiến `completed` đúng một lần rồi chờ `continueChallenge(c,now)`. Nạp lại tiếp tục từ receipt đã lưu. Hủy chuỗi giữ mọi tầng và phần thưởng đã nhận; chỉ rút khỏi trận hiện tại nếu receipt thuộc chuỗi.

Huy chương không phát thêm linh thạch, tu vi, vật phẩm hay chỉ số. Trận đánh lại vẫn có chiến lợi phẩm thông thường giống việc đánh đối thủ đó; phần thưởng tháp lần đầu **không** lặp lại. Quét tháp là chuỗi chiến đấu thật, không tạo kết quả tức thì.

`encounterChoices(c,now)` đọc danh sách cơ duyên gốc và bổ sung phương án `resolve` cho năm loại không phải hành thương. Phương án này đổi **toàn bộ** phần thưởng gốc thành đúng một điểm đạo tâm, chặn ở 100. `chooseEncounterApproach` dùng receipt của `chooseDailyEncounter`, giữ seed/RNG và số lượt mỗi ngày. Không thể nhận lại bằng đường cũ hoặc mới. Qi, minh tâm, tồn kho và dấu `journey.received` của phần thưởng bị đổi đều được phục hồi trước khi ghi điểm đạo tâm. Trong trường hợp túi vật phẩm gốc đã đầy, phương án vẫn bị kiểm tra đầy túi gốc chặn và không ghi receipt; người chơi cần tạo chỗ trống trước. Đây là giới hạn đã biết, không mất thưởng.

#### Chuỗi cơ duyên và các nhánh có điều kiện

`follow` giữ phần thưởng gốc trong `trail`; offer bị tiêu thụ để cả đường cũ lẫn mới không thể nhận thêm. Bước kế tiếp tìm một loại đã tồn tại theo bảng: tu luyện→thiên tượng; linh dược→dấu vết linh thú; di tích→tu luyện; thiên tượng→di tích; dấu vết linh thú→linh dược. `continue_trail` tại offer phù hợp trong7ngày nhận đúng tổng hai phần thưởng gốc, ghi một dấu hoàn thành và xóa escrow. Không cộng thêm tài nguyên ngoài hai offer. `refundEncounterTrail` có thể trả lại phần thưởng nguồn bất kỳ lúc nào, kể cả quá hạn; đầy túi giữ nguyên escrow. Không làm mất thưởng chỉ vì người chơi vắng mặt.

`companion` nhận offer rồi gọi `feedCompanion`: đúng2LT +2Hồi Xuân Thảo đổi50tuvi linh thú. Chỉ chọn linh thú đang sở hữu, chưa cấp60, không thám hiểm. Ưu tiên con đang xuất chiến, sau đó cá thể hợp lệ đầu tiên. Đường debit gốc giữ vật phẩm khóa/yêu thích. Nếu phí không thanh toán được, cả offer vẫn chưa bị nhận.

`formation` chỉ có tại di tích, yêu cầu trận pháp đang dùng thật sự sở hữu và ngũ hành trùng linh căn. Đổi1Cường Hóa Thạch của offer lấy1minh tâm, giới hạn100. Đây là nhánh giải trận dựa cấu hình hiện có, không tạo minigame hoặc phí bảo trì trận pháp.

`battle` chọn một quái thường của khu vực hiện tại bằng hash seed/offer, hiển thị tên trước khi nhận. Offer được đặt chỗ trong receipt và chỉ phát phần thưởng sau trận thật có receipt, đối thủ và thời gian khớp. Thua/rút lui/mất chứng cứ không nhận thưởng offer. Chiến lợi phẩm trận giữ luật gốc. Khi thắng mà túi đầy, phase chuyển `reward` và giữ `wonAt`; những trận về sau hoặc đổi ngày không xóa chứng cứ này. `settleEncounterBranches` thử nhận lại sau khi có chỗ trống. Không cần đụng lại offer của ngày mới.

#### Khảo nghiệm theo hồ sơ và đồ giám kết cục

Phương án `personal` giữ offer gốc rồi tạo nhiệm vụ theo hồ sơ: HP75%, tăng mind, tăng một cấp thú đang dùng, tăng món đang mặc theo UID, thêm ô mặc hoặc thắng mới. Mục tiêu đạt chuyển sang reward; túi đầy giữ chứng cứ qua reload. Người chơi có thể dừng và nhận nguyên thưởng gốc, không nhận thêm thưởng hoàn thành. `encounterOutcomeCatalog` liệt kê74kết cục, gồm cả chưa thấy; count mới bền qua cắt nhật ký, dữ liệu cũ chỉ đánh dấu thấy với count=null. Phân tích thất bại dùng số liệu receipt khớp và gợi ý giới hạn, không cam kết build thắng.

#### Quét tháp có thời gian thực

`startTowerSweep(c,{floor,repeats,offline,maxLosses,maxPills,minHp},now)`:

- Chỉ tầng đã vượt; `repeats`1–10, tối đa20 lần bắt đầu trận/ngàyUTC+7.
- Mặc định `offline=false`, `maxLosses=1`, tổng đan=`repeats×2`, HP tối thiểu50%; input cho phép thua/rút lui1–3, tổng đan0–200, HP25–100%.
- Mỗi trận dùng `startBattle` gốc. Không dùng thưởng lần đầu của tower; không bỏ hồiBoss, cửa khu vực, giới hạn túi hoặc điều kiện bận.
- `battle.strategy.maxPills=min(strategy.maxPills,maxPills−spent)` cho từng trận; giữ nguyên chiến thuật ngoài trận.
- `settleTowerSweep` chỉ tăng số lượt từ receipt thật một lần. Tổng thua+rút lui chạm hạn thì dừng; không mở thêm trận sau `cancelTowerSweep`.
- Lượt sau đợi `lastFight.at+BALANCE.delay` (2200ms). Thiếu HP hoặc bận giữ ở trạng thái chờ, lý do hiện trên UI.
- Engine đã gọi `runTowerSweep(c,t,offline)` trước tính sự kiện và đưa `nextTowerSweepEvent(c,t,offline)` vào biên sự kiện. Thứ tự cùng thời điểm giữ automation gốc→production→sweep. Ngoại tuyến chưa bật không khởi động thêm lượt; trận người chơi đã bắt đầu vẫn được engine gốc settle.
- Đầy túi không giả định chiến thắng, không sinh phần thưởng. Tiến trình chờ được serialize cùng nhân vật và ledger20lượt/ngày.
- Retry bị chặn được lưu trong `nextAt`:5giây khi thiếuHP/bận; hết20lượt thì chờ biên ngàyUTC+7; Boss giữ thời điểm hồi gốc. Không dùng thời gian render làm lịch retry.
- `cancelTowerSweep(c,now,{finishCurrent:true})` phục vụ tạm dừng mọi tự động: không rút trận đang chạy, lưu cờ `stopAfterCurrent`, ghi nhận kết quả thật rồi chuyển `cancelled`. Mặc định `cancelTowerSweep(c,now)` vẫn rút ngay theo lệnh dừng chuỗi riêng.

### `dist/game/pham-gioi/progress.js`

State tùy chọn `c.phamGioi.progress` giữ `serial`,24goals,80wishlist,7titles gốc,120history và observed. Phần mới tùy chọn gồm `metrics.version=1` (tổng và60kỷ lục),20khóa achievements chuyên sâu,adaptive với quota3/ngày,12collectionTrials và tối đa2economyProofs đã hoàn thành. Không tạo namespace khi chỉ render.

- Mỗi mục tiêu có tên tối đa 80 ký tự, 1–8 bước, loại và ID nằm trong catalog. Các mục tiêu không tự tiêu tài nguyên và không tạo phần thưởng kinh tế.
- 16 loại: tồn kho vật phẩm; thắng kể từ bước hiện tại; tầng tháp; số mục đồ giám; số ô mặc; cường hóa/tinh luyện cao nhất; cấp linh thú/khôi lỗi/pháp bảo/trận pháp; đại cảnh giới hiện có; %HP; %MP; cường hóa/tinh luyện một UID cụ thể.
- Vật phẩm dùng **tồn kho hiện tại**, không diễn giải là tổng đã từng nhặt. Chiến thắng dùng `max(0,wins−baseline)`; `baseline` được chụp khi bước bắt đầu. Trận thắng trước khi hoàn thành bước trước không tự hoàn thành bước mới.
- Bước hoàn thành được giữ như một mốc đã đạt. Bán một vật phẩm sau đó không xóa lịch sử đã đạt mốc.
- `settleProgress` chạy tối đa 8 lượt kiểm tra mỗi mục tiêu và chỉ ghi mốc khi giá trị thay đổi. Không chạy hành động gameplay hay lăn RNG.
- `progressionView` gọi `codexSummary` trên bản sao. Hàm gốc có đồng bộ dấu đã gặp, vì vậy không được gọi thẳng trên state được view nắm giữ.
- Báo cáo ngày/7ngày/30ngày dùng nhật ký90ngàyUTC+7. `lifetimeProgressReport` giữ riêng tổng kể từ lúc bật metrics; sổ tu luyện và kinh tế có mốc bắt đầu riêng. Không gọi phần mới là toàn bộ lịch sử trước khi ghi nhận.
- `adaptiveQuestOffers/acceptAdaptiveQuest` tạo mục tiêu thật theo điểm yếu, tối đa3/ngày; ngày lùi không mở lại hạn mức.
- `systemCompletion` phải khớp đúng10SYSTEM_TABS: tower/sect/expedition/resonance/tribulation/cave/spirit/marrow/titles/seals. Cộng hưởng tính28mốc từ6axes của đồ đang mặc; Tẩy tủy cần cảrank12/purity100. UI hiển thị chi tiết từng trục; không coi chỉ30ô là đủ mọi mốc hoặc tách purity thành hệ riêng.
- Chuỗi sưu tập giữ đúng activeID/gearUID tại đầu và cuối trận, yêu cầu phát triển xong trước lúc bắt đầu thắng; receipt không tính lại. Chứng nhận20mục chỉ ghi dấu, dùng proof kinh tế từ C.
- Goal vẫn chỉ theo dõi khi tạo; `progress-plans.js` cung cấp xem trước/xác nhận một thao tác canonical cho16loại, không tự bật cả chuỗi chi. ID295 là thích nghi A tại CORE.

`claimMainQuestChoice(c,id,choice,now)` dùng khóa đã nhận của chính tuyến gốc. `original` giữ nguyên gói thưởng. `materials` chuyển một phần linh thạch trong **cùng gói thưởng** thành Cường Hóa Thạch theo `shopPrice('mat01')`:

```text
extra = floor(quest.stones / shopPrice(mat01))
stonesReceived = quest.stones − extra × shopPrice(mat01)
materialsReceived = quest.mat01 + extra
```

Không tạo thêm ngân sách thưởng, không tái nhận nhiệm vụ, không dùng giá bán để đổi thành lợi nhuận. Kiểm tra trần tồn kho 999,999,999 trước ghi. Cả phát thưởng và chuyển phần thưởng nằm trên cùng bản sao giao dịch.

Các chứng nhận `gear30`, `tower100`, `beasts`, `puppets`, `formations`, `artifacts`, `pham_gioi` chỉ lưu danh hiệu. Chứng nhận tổng yêu cầu Độ Kiếp cấp 60, đủ 30 ô mặc, vượt 100 tầng và đủ bốn đồ giám đồng hành. Nó không tuyên bố mọi hệ thống khác đều đạt tối đa.

`weaknessGoals(c)` chỉ đề xuất từ thiếu hụt có thể quan sát: HP<75%, MP<50%, ô chưa mặc, món đang mặc có cấp cường hóa thấp nhất chưa+50, tồn kho Hồi Xuân Đan<3. Không suy ra xác suất thắng giả. `acceptWeaknessGoal(c,id,now)` kiểm tra lại gợi ý và tạo mục tiêu tự nguyện; không mua, dùng, cường hóa hoặc hồi máu tự động. Gợi ý cường hóa gắn đúng UID nên một món khác đang+50 không tự hoàn thành nó. Gợi ý đang được theo dõi bị loại khỏi danh sách để tránh trùng.

### Tích hợp bắt buộc của bản tổng

1. Namespace `c.phamGioi.version=1`, Save8/DB3 giữ nguyên; OPT4 reader fence. OPT1/OPT2/OPT3 đọc thuần; lần ghi nâng OPT3 lưu envelope gốc một lần với reason `pham-gioi-r3-five-pack-upgrade`.
2. Reader gọi `validateChallenges(c)` và `validateProgress(c)`. Chúng chấp nhận namespace vắng mặt, kiểm giới hạn, khóa catalog, enum, số và timestamp; không tự sửa bản lỗi.
3. Đầu trận gọi `beginProgressBattle` sau khi có receipt/fights, lưu `progressEvidence.version=1`. Kết thúc combat ghi pills/turns/hpRemaining/hpMax/endedMana/damage thật, bỏ battle rồi gọi `finishProgressBattle`; `settleChallenges` đọc receipt trước khi trận khác thay lastFight. `validProgressBattleEvidence` và future guard bảo vệ snapshot.
4. Gọi `settleProgress` sau settle/actions trong transaction có quyền ghi. UI chỉ gọi view; mọi action qua đường `settleSlot/editSlot` đang dùng.
5. Chuỗi thử thách huy chương đợi lệnh tiếp tục giữa các trận. Chuỗi quét được tích hợp với biên sự kiện của `advance`; khi offline cần `sweep.offline=true`. Không tự sinh kế hoạch quét nếu người chơi chưa bật. `settleSlot` chia5phút khi sweep ở phase`waiting` hoặc`battle`, gồm cả lúc ngoại tuyến chưa bật; mỗi slice và timestamp dùng transaction gốc.
6. UI render chuỗi từ save bằng escape/text, hiện rõ phần thưởng, trạng thái chờ, lý do không đạt; không đặt thao tác phát thưởng trong render.

## Đối chiếu từng ID — nhóm kỳ ngộ và tháp

| ID | Yêu cầu | Trạng thái | Hành vi / tiêu chí nghiệm thu / phần còn thiếu |
|---|---|---|---|
|065|Kỳ ngộ nhiều lựa chọn|Đã bổ sung|Lựa chọn gốc + đổi phần thưởng lấy đạo tâm; merchant chỉ nhận/bỏ qua. Một receipt, không nhân đôi.|
|066|Kỳ ngộ liên hoàn|Đã bổ sung|`follow`→offer có loại yêu cầu→`continue_trail`; escrow hai bước,7ngày, có thu hồi an toàn; phần thưởng đúng tổng hai offer.|
|067|Kỳ ngộ theo nhân vật|Đã bổ sung|Khảo nghiệm kỳ ngộ sinh mục tiêu theo HP, minh tâm, thú đang dùng hoặc UID món đang mặc; dự phòng một thắng mới. Giữ đúng reward offer gốc trong personalEncounter. Nghiệm thu: Nhận/dừng không nhân thưởng; hoàn thành với túi đầy giữ phase reward và receipt qua reload; không đổi danh sách sáu loại kỳ ngộ. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|068|Nhật ký cơ duyên|Đã bổ sung|Giữ 90 quyết định gần nhất kèm ID/cách xử lý/thời điểm, ngoài nhật ký OPT120; đọc không đổi save.|
|069|Quét Vấn Đạo Tháp|Thích nghi|Chuỗi1–10trận thật trên tầng đã vượt,20lượt/ngày, capđan/thua/HP, opt-in offline; không quét tức thì hoặc lặp thưởng lần đầu.|
|070|Thử thách biến thể|Đã bổ sung|9 chế độ trên 100 tầng; không cho tầng101 hoặc bỏ cửa Boss/khu vực.|
|071|Kỷ lục vượt tháp|Đã bổ sung|Lưu kỷ lục theo mode/tầng: elapsed, actions, pills, HP; thời gian thấp hơn, rồi hành động ít hơn thắng hòa.|
|072|Phân tích thất bại|Đã bổ sung|Phân tích thất bại theo receipt/enemy khớp; số liệu sát thương, nguồn gây sát thương, đan, né, thời gian và mana thật. Trường chưa ghi giữ null. Nghiệm thu: Không suy nguyên nhân từ trận khác; mana thiếu không biến thành cạn mana; gợi ý nêu giới hạn và liên kết cấu hình, không hứa thắng. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|165|Đồ giám kết quả kỳ ngộ|Đã bổ sung|encounterOutcomeCatalog có 74 kết cục của sáu loại hiện có, hiện cả chưa gặp; outcomes giữ count/lastAt riêng khỏi lịch sử 90 lựa chọn. Nghiệm thu: Bằng chứng cũ chỉ đánh dấu đã gặp với count=null; bộ đếm mới tồn tại sau cắt lịch sử; không sinh thêm loại kỳ ngộ. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|166|Điều kiện cơ duyên|Đã bổ sung|View cho availability của từng lựa chọn; thao tác kiểm tra lại ngày, trạng thái bận, cap, receipt và chi phí gốc.|
|167|Kỳ ngộ đồng hành|Thích nghi|Nhận cơ duyên +feed cá thể hợp lệ bằng chi phí gốc; kiểm sởhữu/cấp/thámhiểm/bảo vệ vật tư, atomic với receipt.|
|168|Kỳ ngộ tài nguyên|Có sẵn|Hành thương đổi4LT→1herb qua debit gốc; 6 loại cơ duyên hiện tại vẫn giữ nguyên.|
|169|Giới hạn hồi phục|Đã bổ sung|`no_pills`:0 đan; `endurance`:tổng2 đan/3trận; chỉ tính thống kê battle-end thật.|
|170|Giới hạn trang bị|Đã bổ sung|`light_gear`:tối đa12ô; đổi cấu hình trong trận mất điều kiện huy chương, không mất loot.|
|171|Huy chương Vấn Đạo Tháp|Đã bổ sung|Khóa mode/tầng một lần; danh hiệu không phát tài nguyên hoặc chỉ số.|
|172|Luân phiên thí luyện|Đã bổ sung|Lịch tuần UTC+7, ba bộ luật vòng; lưu rule lúc bắt đầu nên qua tuần không thay luật giữa trận.|
|265|Kỳ ngộ đánh đổi|Thích nghi|Đổi nguyên phần thưởng thành đạo tâm; các nhánh battle/trail/personal giữ thưởng có điều kiện theo receipt riêng, không nhân lợi ích của cùng offer.|
|266|Kỳ ngộ tiếp nối|Chung066|Bước tiếp nối kiểm `requiredKind`, thời hạn, sourceId và offer mới; không tạo engine truyện thứ hai.|
|267|Kỳ ngộ khảo nghiệm chiến đấu|Đã bổ sung|Offer đặt chỗ→trận thật→thưởng sauwin; receipt sống qua đổi ngày/đầy túi; thấtbại không phát thưởng offer.|
|268|Kỳ ngộ giải trận|Thích nghi|Trận pháp đang dùng trùngngũhành linhcăn tại di tích:đổi mat01thưởng thành1minh tâm,cap100.|
|269|Tháp không đổi cấu hình|Đã bổ sung|`fixed`:ba tầng liên tiếp, JSON nội dung cấu hình giống nhau; tên và UID không ảnh hưởng.|
|270|Tháp tiêu hao|Thích nghi|Ba trận, tổng tối đa2đan. Hồi ngoài trận được phép; chưa phải chế độ tài nguyên liên tục không hồi.|
|271|Tháp đa cấu hình|Đã bổ sung|`variety`:ba cấu hình có nội dung khác nhau; đổi tên/UID đồ không tạo tiến độ.|
|272|Tháp hoàn mỹ|Đã bổ sung|Win +0đan +HP≥80% +actions≤40; tất cả điều kiện cùng đạt, không mở tầng mới.|

## Đối chiếu từng ID — nhóm đồ giám, nhiệm vụ và tiến trình

| ID | Yêu cầu | Trạng thái | Hành vi / tiêu chí nghiệm thu / phần còn thiếu |
|---|---|---|---|
|081|Đồ giám liên kết|Có sẵn|`resolveItemSources` + lối điều hướng thật; wishlist dùng cùng nguồn, không nhân bản catalog.|
|082|Bộ sưu tập chuyên đề|Thích nghi|7 nhóm catalog gốc, tiến độ và nguồn mục thiếu; chưa thêm tập chủ đề cắt ngang nhiều catalog.|
|083|Nhiệm vụ thích ứng|Đã bổ sung|Tạo mục tiêu thích ứng từ HP/MP, ô trống, món yếu, đan hoặc pet đang dùng; tối đa ba nhiệm vụ/ngày UTC+7, có mục tiêu luyện chiến dự phòng. Nghiệm thu: Nhận trùng hoặc vượt ba/ngày bị chặn; ngày lùi không làm mới quota; hoàn thành đếm một lần; không thêm tiền/chỉ số. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|084|Chuỗi nhiệm vụ dài hạn|Thích nghi|Mục tiêu cá nhân tối đa8bước theo thứ tự; không thêm tuyến NPC hay thưởng tự sinh.|
|085|Thành tựu chuyên sâu|Đã bổ sung|20 chứng nhận: đủ 10 nhánh Tiên Đạo Các, bốn đồ giám đồng hành, thành phẩm, thắng không đan, hai thử thách kinh tế, cộng hưởng và nhiệm vụ thích ứng. Nghiệm thu: Điều kiện thật được kiểm khi nhận, nhận lặp không thêm phần thưởng; các chứng nhận mới chỉ mỹ thuật, không thay 10 thành tựu gốc. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|086|Danh hiệu sưu tập|Đã bổ sung|7 chứng nhận, prerequisite thật, claim một lần, zero stat/zero currency.|
|087|Mục tiêu cá nhân|Đã bổ sung|16loại,24mục tiêu,8bước; lưu/đọc lại không hoàn thành trùng; tồn kho khác thắng kể từ bước.|
|088|Báo cáo tiến trình|Đã bổ sung|lifetimeProgressReport giữ tổng trận, sát thương, sản lượng và kỷ lục ngoài nhật ký 90 ngày; ghép tổng tu luyện/kinh tế cùng thời điểm bật riêng. Nghiệm thu: Save cũ không bị hồi tố số thắng/thu nhập; xóa cửa sổ nhật ký vẫn giữ tổng mới; view không tạo hoặc ghi dữ liệu. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|181|Bản đồ nguồn vật phẩm|Trùng081|Cùng bộ phân giải `resolveItemSources`, không viết engine nguồn thứ hai.|
|182|Danh sách mong muốn|Đã bổ sung|80ID catalog duy nhất; thêm/xóa idempotent, nguồn và dấu đã thấy hiện cùng mục.|
|183|Hoàn thiện hệ thống|Đã bổ sung|systemCompletion khớp đúng SYSTEM_TABS: tower, sect, expedition, resonance, tribulation, cave, spirit, marrow, titles, seals. Cộng hưởng lấy đủ 28 mốc của sáu axes resonanceInfo; Tẩy tủy gồm bậc12 và tinh khiết100%. Nghiệm thu: Đồ trong túi không góp cộng hưởng, lấp30ô chưa đủ các trục; UI hiện từng mốc, marrow99% chưa hoàn thiện; không trộn hai tháp hoặc tách purity thành hệ riêng. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|184|Nhiệm vụ chuyên môn|Thích nghi|Người chơi chọn mục tiêu cấp đồng hành/forge/tu hành; không tự áp nghề hoặc sinh phần thưởng.|
|185|Thành tựu thử thách|Đã bổ sung|Dùng điều kiện và receipt của9chế độ tháp, không thêm một engine chứng nhận khác.|
|186|Kỷ lục cá nhân|Đã bổ sung|Kỷ lục DPS=floor(damageDealt×1000/elapsedMs), chuỗi thắng thật và số thành phẩm thành công đã nhận giữa hai lần quyết toán; 60 dòng và tổng dài hạn. Nghiệm thu: Receipt khớp chỉ tăng một lần; queued/failed job không tính sản lượng; không gọi số nhận theo đợt là tốc độ sản xuất; giữ RNG/loot gốc. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|187|Biên niên sử|Đã bổ sung|120mốc gần nhất:tu hành/tháp/forge/đồnghành/mụctiêu/danhhiệu; không quảng bá là nhật ký trọn đời.|
|188|Tổng kết Phàm Giới|Đã bổ sung|`capstone` tại ĐộKiếp60 +board trạng thái thật và điều kiện chứng nhận cụ thể.|
|281|Nhiệm vụ liên hệ thống|Thích nghi|Một mục tiêu8bước có thể phối hợp nhiều loại hiện có; không auto chi tiêu hoặc thưởng nhiệm vụ giả.|
|282|Chọn phần thưởng|Đã bổ sung|Chính tuyến:giữ gói gốc hoặc đổi phần LT của gói sang mat01 giáshop; khóa claimgốc chống trùng, cap trướcghi.|
|283|Nhiệm vụ khắc phục điểm yếu|Đã bổ sung|Gợiý từHP/MP/ôtrống/món yếu/tồn đan thật; người chơi chọn theo dõi; khôngauto chi tiêu, khôngcamkếtthắng.|
|284|Nhiệm vụ chuyên vật phẩm|Đã bổ sung|Mục tiêu stock vật phẩm + nguồn thật; trạng thái đã giữmốc đượcphân biệt lượng hiện có.|
|285|Đa phong cách|Đã bổ sung|Dùng huy chương `variety` và so sánh cấu hình có ý nghĩa, không theo tênbộ.|
|286|Thành tựu tiết kiệm|Đã bổ sung|Chứng nhận tiết kiệm/tự cung và tăng vốn dựa thử thách self/capital đã complete trong sổ C; metrics.economyProofs giữ một bằng chứng cho mỗi loại. Nghiệm thu: Kho cũ hoặc hoàn ký quỹ không chứng minh lời; gather→job→claim thật được công nhận; proof còn khi lịch sử 12 thử thách xoay vòng. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|287|Chuỗi hoàn thiện bộ sưu tập|Đã bổ sung|Tối đa 12 chuỗi acquire→develop→victory→completed, đích cấp trong cap và 1–20 thắng. Gear ràng UID; các đồng hành ràng ID được dùng đầu và cuối trận. Nghiệm thu: Thắng trước developedAt, dùng đối tượng khác, gear cùng mẫu khác UID hoặc receipt lặp không hoàn thành chuỗi; snapshot/reload/offline giữ đúng chứng cứ. [Hợp đồng gói](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).|
|288|Chứng nhận viên mãn|Đã bổ sung|7tiêuchí/chứngnhận rõràng, giữ hiệncó30ô/100tầng/4catalogđồnghành; không ngụý thêm cảnhgiới.|

## Kiểm chứng nhóm

Bộ mới: `tests/pham-gioi-package-d-progress.test.js` có23ca, gồm exact set SYSTEM_TABS, cộng hưởng đủ6trục đồ đang mặc và Tẩy tủy hai mốc. Lần chạy A+D+progress+sweep được ghi78/78 trong [D tiến trình](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md). Kết quả full suite/build/browser của bản ghép đọc [QA năm gói](SITES_R3_FIVE_QA.md); không tự suy thành đã phát hành.

Lệnh hồi quy module: `node --test tests/pham-gioi-progress.test.js`.

Bộ kiểm thử hiện có 25 ca: view thuần đọc; mục tiêu tuần tự/stock/delta; giới hạn và dữ liệu không hợp lệ; wishlist/nguồn; lựa chọn thưởng/claim trùng/đầy túi; chứng nhận không tăng sức mạnh; tầng khóa và atomic start; trận thật với tower replay; điều kiện đan/HP/actions; tiếp tục sau serialize; semantic configuration; cơ duyên đổi thưởng và cùng receipt; receipt mất và validator; escrowchuỗi/hoàn trả/đầy túi; feedchuẩn và vật tư được bảo vệ; trận pháp đúng điều kiện; trận cơ duyên thật qua ngày mới; thưởng đã chứng minh thắng không mất khi bị thay lastFight; đồ hoàn thiện; mục tiêu yếu điểm; sweeptrận thật/ngoại tuyến/budget/giới hạn ngày/hủy.

Các ca tower replay, cơ duyên qua ngày và sweep dùng engine trận thật. Các ca điều kiện hiếm dùng fixture ghi rõ là mô phỏng bookkeeping. Kết quả này không thay cho QA UI, PWA, IndexedDB, offline dài hạn hoặc nghiệm thu toàn bộ300ID. Kết quả tích hợp và source SHA phát hành thuộc báo cáo tổng của root.

### Bằng chứng tích hợp scheduler bổ sung

`node --test tests/pham-gioi-sweep-integration.test.js`:11/11đạt. Các ca chạy `advance`/`settleSlot` thực: phân chia online khác nhau; so phần thưởng với cùng số trận thường; ngoại tuyến tắt mặc định/bật rõ; online/offline cùng battle receipts khi tắt tu luyện; giới hạn20lượt qua ngày; retry thiếuHP qua update nhỏ và reload; capđan qua reload; gián đoạn slice rồi tiếp tục đúng một lần; phasewaiting vẫn chia slice; dừng sau trận hiện tại qua reload/offline; production+sweep cùng vòng sự kiện không lặp batch.

Kiểm tra hồi quy liên quan: batch119/119gồm25progress,10integration ban đầu, engine, hunt, offline storage và56Betaoracle đạt;17/17resource đạt riêng. Sau đó bổ sung ca thứ11tích hợp production+sweep và chạy lại11/11. Không cộng hai lần các ca integration trùng trong những lượt chạy này. Chưa dùng các kết quả này để tuyên bố QA browser hoặc publish.
