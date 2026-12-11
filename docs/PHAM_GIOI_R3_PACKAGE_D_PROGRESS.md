# Gói D — Hoàn thiện tiến trình, thử thách và mục tiêu

## Phạm vi và trạng thái

Triển khai ngày 10/12/2026 cho **067, 072, 083, 085, 088, 165, 183, 186, 286, 287, 295**. Các thay đổi này dùng những hệ đã có trong Phàm Giới, không bổ sung cảnh giới, thế giới, tiền tệ, công thức chiến đấu hoặc tài nguyên. Đây là ghi nhận hành vi thực, nhiệm vụ có điều kiện, chuỗi xuất chiến và thao tác mục tiêu có thể thực hiện trên giao diện.

Nguồn được duy trì trực tiếp trong `dist/`. Các phần điều phối workflow của gói D được triển khai riêng; tài liệu này chỉ xác nhận 11 ID nêu trên.

| Module | Trách nhiệm |
| --- | --- |
| `dist/game/pham-gioi/challenges.js` | Kỳ ngộ theo hồ sơ, giữ thưởng, đồ giám kết cục, phân tích thất bại |
| `dist/game/pham-gioi/progress.js` | Nhiệm vụ thích ứng, hoàn thiện 10 hệ, thành tựu, tổng dài hạn, kỷ lục, chuỗi sưu tập |
| `dist/game/pham-gioi/progress-plans.js` | Xem trước và thực hiện một thao tác chính thức cho cả 16 loại mục tiêu |
| `dist/ui/pham-gioi-package-d-progress.js` | Các khối giao diện bổ sung ở tab Mục tiêu và Thử thách |
| `dist/game/combat.js` | Tích hợp snapshot đầu trận và biên nhận cuối trận do lớp tích hợp gọi |
| `dist/game/validate-adventure.js` | Kiểm tra snapshot đầu trận tùy chọn |
| `dist/game/storage.js` | Hàng rào dữ liệu tương lai của `progress.metrics` và `battle.progressEvidence` |

SaveVersion 8, IndexedDB 3 và `phamGioi.version=1` được giữ. Bản tích hợp dùng reader fence OPT4 cho toàn bộ đợt cập nhật. Không dùng lại phần thưởng Beta hoặc dữ liệu người chơi ngoài nhân vật hiện tại.

## Hợp đồng chung

- View chỉ đọc, kể cả khi `codexSummary` cần đồng bộ đồ giám: phép đó chạy trên bản sao.
- Hành động từ giao diện chạy qua `mutate`, kiểm tra nhân vật và quyền ghi, rồi `settleProgress`. Không có đường ghi trực tiếp từ hàm render.
- Mua, chiến đấu, thu thập, chế tác, nâng cấp và đột phá đều gọi API gameplay hiện có. Chế độ xem trước thực hiện trên bản sao; khi xác nhận sẽ tính lại điều kiện và token rồi mới chép kết quả đã thành công về trạng thái thật.
- Các huy hiệu, chuỗi và nhiệm vụ thêm ở đây chỉ ghi dấu hoàn thành, không cấp thêm tài nguyên hoặc chỉ số. Kỳ ngộ giữ và trả đúng phần thưởng gốc của một offer.
- Không dựng lại thời gian tu luyện, thu nhập, DPS, số lần kỳ ngộ hay sản lượng trước thời điểm bật ghi nhận. Trường thiếu trong biên nhận cũ mang giá trị chưa biết.
- Quy tắc Beta của tu luyện, đột phá, trần trang bị và chi phí nghề được giữ nguyên.

## 067 — Kỳ ngộ cá nhân hóa thành nhiệm vụ thực

Mỗi offer không phải thương nhân có thêm lựa chọn **Khảo nghiệm theo đạo lộ**. Nhiệm vụ được sinh lại từ trạng thái hiện tại khi người chơi chọn, theo thứ tự ưu tiên:

1. HP dưới 75%: đạt ít nhất 75% HP tối đa hiện tại.
2. Dị tượng và minh tâm dưới 100: tăng minh tâm thêm một điểm.
3. Kỳ ngộ linh thú, có thú đang dùng dưới cấp 60: tăng một cấp đúng loài đó.
4. Di tích: tăng một cấp cường hóa thành công cho món đang mặc có mức thấp nhất; nếu chưa có món phù hợp và còn ô trống thì mặc thêm một ô.
5. Trường hợp còn lại: thắng thêm một trận kể từ lúc nhận.

Mục tiêu gear giữ UID, pet giữ catalog ID. Thay món tương tự không hoàn thành nhiệm vụ cường hóa của món cũ. HP dùng `floor(hp * 100 / stats(c).hp)`; thắng dùng mốc `wins lúc nhận + 1`.

`personalEncounter` giữ `id`, `kind`, `reward`, `task`, `started`, `phase`, `completedAt`, `reason`. Chỉ có một nhiệm vụ đang giữ. Offer được đánh dấu đã chọn qua API kỳ ngộ gốc, vì vậy không thể quay lại nhận lần hai. Khi đạt mục tiêu, phase chuyển từ `task` sang `reward`; túi đầy giữ nguyên bằng chứng và phần thưởng. Khi đủ chỗ, trả thưởng một lần rồi xóa pending. Nút dừng trả lại phần thưởng gốc; đây là lối thoát có thể dùng nếu mục tiêu không còn thực hiện được, không cộng thưởng hoàn thành.

Các API chính: `encounterChoices`, `chooseEncounterApproach`, `personalEncounterView`, `returnPersonalEncounter`, `settleEncounterBranches`. Engine quyết toán điều kiện đã đạt, không tự dùng vật phẩm hoặc tự phát động trận để làm nhiệm vụ.

**Nghiệm thu:** hồ sơ HP thấp/thú đang dùng/UID đang mặc tạo nhiệm vụ khác nhau; tiền, vật phẩm, tu vi nhận được bằng đúng offer gốc; nhận offer lần hai và dừng lần hai không cấp thêm gì; tải lại với túi đầy không mất pending.

## 072 — Phân tích thất bại có căn cứ

Mỗi lượt tháp lưu HP và mana đầu trận. Khi thất bại hoặc bị ngắt, chỉ sử dụng `journey.lastFight` nếu **cùng receipt và enemy** của lượt đang chờ. Kết quả phân tích lưu trong dòng lịch sử, không phụ thuộc trận kế tiếp ghi đè `lastFight`.

Số liệu gồm thời gian, đan đã dùng, HP và mana cuối trận, HP/mana đầu trận nếu có, sát thương gây/nhận, số đòn, né và chí mạng của đối thủ. Nguồn sát thương của nhân vật được lấy từ `damageSources` đã ghi, không chia lại bằng ước lượng. Trường chưa từng ghi giữ `null`, không biến thành số 0.

Gợi ý được kích hoạt bằng những dấu hiệu có thể kiểm tra:

| Dấu hiệu | Gợi ý |
| --- | --- |
| Thời gian trận ≥ 85 giây | So sánh cấu hình sát thương trước giới hạn thời gian |
| Đối thủ né ít nhất 20% số đòn nhân vật đã đánh | Xem chính xác và thứ tự kỹ năng |
| Sát thương nhận ≥ sát thương gây, hoặc HP cuối bằng 0 | Đối chiếu phòng ngự, giảm thương, đan |
| Mana cuối được ghi là 0 | Xem chi phí kỹ năng và ngưỡng hồi phục |
| Không đạt luật đan/HP/hành động/cấu hình | Nhắc điều kiện chính xác đã làm thử thách thất bại |

Đây là gợi ý kiểm chứng tiếp, không kết luận nguyên nhân duy nhất hoặc cam kết thắng. Thiếu biên nhận khớp chỉ trả thông báo không đủ quan sát.

**Nghiệm thu:** biên nhận khớp cung cấp đúng sát thương và actor; biên nhận trận khác không tạo phân tích số liệu; receipt cũ thiếu mana/sát thương không bị kết luận cạn mana; lịch sử và validator đọc được sau tải lại.

## 083 — Nhiệm vụ thích ứng theo ngày

`adaptiveQuestOffers(c, now)` dùng cùng các điểm yếu đã có: thiếu HP, mana, ô trang bị, nâng một món đang mặc, thiếu đan hồi phục; đồng thời có đề nghị nâng thú đang dùng. Nếu không còn điểm yếu, tạo nhiệm vụ luyện chiến có đích `min(5, 1 + floor(realm / 3))` trận thắng.

Hiện tối đa ba đề nghị tại một thời điểm. Nhận tối đa ba nhiệm vụ mỗi ngày UTC+7; ngày lưu không lùi nếu đồng hồ được kéo về quá khứ. Sau khi nhận, đề nghị trở thành mục tiêu cá nhân có điều kiện và mốc thật. Thay đổi hồ sơ có thể đổi đề nghị chưa nhận; nhiệm vụ đã nhận giữ đích của nó.

`adaptive={day, accepted, completed}` lưu hạn mức và tổng hoàn thành. Mỗi goal có `adaptiveId`, `adaptiveCounted`; tải lại hoặc quyết toán lại không tăng tổng lần hai. Không tự chi tiền và không cấp phần thưởng kinh tế mới.

**Nghiệm thu:** nhận nhiệm vụ tạo goal đúng loại/đích, nhận trùng bị từ chối, tổng ba/ngày được giữ khi tải lại, ngày sau mở hạn mức mới, ngày lùi không mở lại hạn mức, hoàn thành chỉ cộng một lần.

## 085 — Thành tựu xuyên hệ thống

`deepAchievementView` cung cấp 20 chứng nhận:

- Mười chứng nhận hoàn thiện hệ Tiên Đạo Các ở các mốc của ID183.
- Bốn chứng nhận hoàn thiện đồ giám linh thú, khôi lỗi, trận pháp và pháp bảo.
- Nhận 100 thành phẩm trong cửa sổ ghi nhận mới.
- Thắng 10 trận có bằng chứng không dùng đan.
- Hoàn thành thử thách tự cung và tăng vốn đã có biên nhận.
- Từng kích hoạt đủ 12 cộng hưởng đang có.
- Hoàn thành 10 nhiệm vụ thích ứng.

`claimDeepAchievement` kiểm tra điều kiện rồi lưu timestamp; nhận lại chứng nhận đã có là thao tác không cấp lại. Các chứng nhận không cộng thuộc tính. Điều kiện có thể dựa trên trạng thái hiện tại hoặc bộ đếm đã ghi; giao diện mô tả rõ loại điều kiện.

**Nghiệm thu:** chưa đạt bị chặn trước khi ghi; đạt được nhận đúng ID; gọi lại không cấp tài nguyên; tiền, inventory và `stats` không đổi do nhận chứng nhận.

## 088 — Tổng tiến trình ngoài cửa sổ 90 ngày

Namespace tùy chọn `phamGioi.progress.metrics.version=1` bắt đầu khi người chơi dùng hoặc bật tiến trình. Các tổng gồm số trận, thắng/thua/rút lui, thời gian trận, sát thương, thắng không đan, số thành phẩm đã nhận, chuỗi thắng và kỷ lục DPS. Bộ đếm là số nguyên an toàn có chặn tràn; danh sách kỷ lục giữ 60 mục gần nhất.

`lifetimeProgressReport` ghép tổng tiến trình với tổng tu luyện và kinh tế nếu các sổ đó được bật. Tiền dùng chuỗi thập phân, không ép sang Number. Mỗi sổ giữ thời điểm bắt đầu riêng. Việc cắt nhật ký 90 ngày không cắt các tổng. Không lấy số thắng hiện tại của save cũ làm số thắng đã quan sát.

**Nghiệm thu:** nhân vật đã có 100 trận thắng nhưng vừa bật báo cáo hiển thị 0 trận đã quan sát; trận kế tiếp tăng đúng một; cắt nhật ký không làm mất tổng; replay cùng receipt không tăng lại; view không tạo namespace khi chỉ mở tab.

## 165 — Đồ giám 74 kết cục kỳ ngộ

Catalog gồm 3 kết cục thương nhân, 14 kết cục cho mỗi loại kỳ ngộ còn lại và một kết cục giải trận riêng của di tích: tổng **74**. Hiện cả kết cục chưa gặp cùng trạng thái đã thấy. Catalog này liệt kê nhánh của sáu loại kỳ ngộ hiện có, không sinh loại kỳ ngộ mới.

`outcomes['kind:ending']={count,lastAt}` giữ số lần từ khi bản mới bắt đầu ghi. Khóa hợp lệ được giới hạn vào catalog; validator chặn khóa thêm hậu tố hoặc loại không biết. Nhật ký cũ chỉ đủ đánh dấu “đã gặp”, `count=null`; không suy ra tổng số lần lịch sử. Các kết cục nhận nhánh, thắng/thua nhánh, hoàn thành/hoàn trả mạch và nhiệm vụ cá nhân có bộ đếm riêng.

**Nghiệm thu:** 74 hàng duy nhất, trạng thái chưa gặp trước lần đầu, bộ đếm đúng sau hành động, nhật ký bị cắt vẫn giữ bộ đếm mới, chứng cứ cũ không giả số lần.

## 183 — Tiến độ của đủ 10 hệ Tiên Đạo Các

`systemCompletion(c)` đọc trực tiếp `c.systems`:

| Nhánh | Dữ liệu | Mốc |
| --- | --- | --- |
| Tháp Thí Luyện | `tower.best` | 120 tầng |
| Tông môn | `sect.rank` | Bậc 5 |
| Bí cảnh | `expedition.completed` | 25 lượt, mốc thử thách cho hoạt động lặp |
| Cộng Hưởng 30 Ô | `resonanceInfo(c).axes` của đồ đang mặc | Đủ 28 mốc trên sáu trục chuẩn |
| Độ Kiếp Luyện Thể | `tribulation.level` | 30 bậc |
| Động phủ | Tổng bốn `cave.chambers` | 40 cấp |
| Chiến linh | Tổng cấp năm chiến linh đã mở | 50 cấp |
| Tẩy tủy | `marrow.rank` và `marrow.purity` | Đủ hai mốc: bậc 12 và tinh khiết 100% |
| Danh hiệu | Số `titles.unlocked` | Đủ 8 |
| Thiên Đạo Ấn | Tổng bốn `seals.marks` | 40 cấp |

Tập ID phải khớp chính xác `SYSTEM_TABS`: tower, sect, expedition, resonance, tribulation, cave, spirit, marrow, titles, seals. Tinh khiết là một phần của Tẩy tủy, không phải hệ thứ 11 hoặc nhánh thay thế Cộng hưởng.

Tỷ lệ `min(100, floor(current * 10000 / target) / 100)`. Với cộng hưởng, `current=sum(axes.level)` và `target=sum(axes.maxLevel)=28`; UI có bảng con hiện từng trục, giá trị hiện tại, các mốc và số mốc đã đạt. Sáu trục lấy trực tiếp từ `resonanceInfo`: số ô (6/12/18/24/30), tổng cường hóa (150/300/600/1000/1500), tổng tinh luyện (25/75/150/300/500), tổng cấp ngọc (10/25/50/80/120), tổng phẩm chất (20/45/90/150/220) và số nhóm đủ 8 ô (1/2/3). Đủ 30 ô mới chỉ hoàn thiện trục số ô, không tự coi các trục còn lại đã xong. Gear nằm trong túi nhưng không mặc không góp tiến độ.

Tẩy tủy dùng `current=Number(rank>=12)+Number(purity>=100)`, `target=2`; bảng con giữ riêng cấp bậc và độ tinh khiết hiện tại. Tháp Thí Luyện 120 tầng và Vấn Đạo Tháp 100 tầng được giữ riêng. Bí cảnh không bị khóa sau 25 lượt; UI ghi đó là mốc thử thách, không phải trần hệ thống. Nếu bản preview từng có khóa chứng nhận `system_purity`, reader giữ nguyên khóa đó để tương thích; không tự biến thành `system_resonance` hoặc thêm một chứng nhận hiển thị thứ 21.

**Nghiệm thu:** tập ID bằng đúng `SYSTEM_TABS`, không chỉ kiểm số hàng; gear trong túi không tăng cộng hưởng; 30 món chưa nâng không đạt đủ sáu trục; đủ mốc đồ đang mặc mới hoàn thiện cộng hưởng; bậc tẩy tủy 12 với tinh khiết 99% chưa hoàn thiện; vượt 100 tầng Vấn Đạo không tự hoàn thành Tháp Thí Luyện; tính toán thuần đọc, không dùng dữ liệu expansion cũ.

## 186 — Kỷ lục cá nhân có biên nhận

Trận đấu mới:

`DPS = elapsedMs > 0 ? floor(damageDealt * 1000 / elapsedMs) : 0`

`streak = result === 'win' ? streak + 1 : 0`

Chỉ lưu dòng kỷ lục nếu vượt mức tốt nhất đã ghi. Dòng DPS và chuỗi thắng giữ enemy, receipt và thời gian. `finishProgressBattle` chỉ nhận kết quả đúng receipt, sau khi trận đã được engine giải quyết; `lastFight` counter chống xử lý lặp.

Sản lượng lấy tăng trưởng thật của `trades.counts.craft`, vốn chỉ tăng khi **nhận thành phẩm thành công**. Mẻ đang xếp, đã hoàn thành nhưng chưa nhận hoặc thất bại không được tính. Kỷ lục sản xuất là **số thành phẩm nhận giữa hai lần quyết toán**, không gọi đây là tốc độ sản xuất hoặc số thành công của toàn bộ hàng đợi.

**Nghiệm thu:** sát thương/thời gian bằng biên nhận trận thật, queued job không tính sản lượng, claim tính đúng số outcomes thành công, replay không thêm kỷ lục, chỉ bật ghi nhận không đổi RNG hoặc phần thưởng trận.

## 286 — Chứng nhận kinh tế từ bằng chứng thật

Dùng `economyAuditView` và biên nhận của gói C. Không dùng số dư giàu có hiện tại để thay cho thành tựu:

- Tự cung: thử thách `kind='self'`, `status='complete'`, nguyên liệu mới được chứng nhận qua thu thập và thành phẩm thật đã nhận.
- Tăng vốn: thử thách `kind='capital'`, `status='complete'`, cả tiền mặt lẫn tổng vốn tham chiếu gồm ký quỹ tăng đủ đích. Hoàn ký quỹ hoặc bán tài sản cũ không tự tạo lời thật.

Sau quyết toán, giữ tối đa hai bằng chứng — một cho mỗi loại — trong `metrics.economyProofs`. Vì vậy lịch sử thử thách kinh tế chỉ giữ 12 mục vẫn không xóa chứng nhận đã chứng minh. Bằng chứng lưu ID thử thách và thời gian hoàn thành, không giữ thêm ví tiền hay bản sao tài sản.

**Nghiệm thu:** tiền hiện tại lớn vẫn chưa đạt; một trận thật có thu nhập đủ có thể hoàn thành tăng vốn; gather mới → job thật → claim thật đạt tự cung; chứng nhận vẫn sẵn sàng khi thử thách gốc rời cửa sổ 12 mục; nhận chứng nhận không trả thưởng lần hai.

## 287 — Sở hữu → phát triển → xuất chiến đúng đối tượng

Tối đa 12 chuỗi theo dõi. Người chơi chọn một pet, puppet, formation, artifact hoặc mẫu gear trong catalog hiện có, đích cấp trong cap chính thức và 1–20 trận thắng. Một đối tượng chỉ có một chuỗi chưa xong.

Các phase: `acquire → develop → victory → completed`. Gear ràng vào **UID cá thể đầu tiên phù hợp** khi sở hữu, không chỉ base ID. Cấp phát triển được đọc từ level hoặc plus hiện tại. Khi đạt đích, ghi `developedAt`.

`beginProgressBattle` lưu snapshot tùy chọn `battle.progressEvidence={version:1,startedAt,pet,puppet,formation,artifact,gear}`. Trận được tính cho chuỗi khi đồng thời:

1. Kết quả engine là thắng, receipt mới và khớp.
2. Chuỗi đã ở phase victory; trận bắt đầu không trước `developedAt`.
3. Đúng cá thể gear/đúng catalog đồng hành hiện diện trong snapshot đầu trận.
4. Đối tượng vẫn sở hữu, vẫn đang dùng tại thời điểm quyết toán.

Nếu gear đã rời túi, món cùng mẫu khác không thay thế UID. Người chơi có thể bỏ chuỗi và bắt đầu chuỗi mới. Chứng nhận này giữ trình tự, không hồi tố các trận thắng trước khi phát triển.

**Nghiệm thu:** mở pet chỉ chuyển sang phát triển; nâng cấp chuyển sang đợi thắng; thắng khi thu hồi pet không tính; thắng sau xuất chiến tính một; gear cùng base khác UID không tính; reload/offline/tick lớn và tick nhỏ cho cùng kết quả.

## 295 — Mục tiêu thành một thao tác có thể duyệt

`goalActionPlan(c, goalId)` trả đề xuất của bước đang hoạt động: action, điều kiện, phí tiền/vật tư chính xác, các bước còn lại, token và lý do nếu chưa làm được. `executeGoalAction(c, goalId, token, now)` tính lại đề xuất và yêu cầu cùng token trước khi thực hiện trên clone rồi reconcile.

| Loại mục tiêu | Thao tác chính thức được đề nghị |
| --- | --- |
| `item` | Mua NPC; mua offer thương hội; nhận job đã xong; thu thập ở khu vực hiện tại; đặt một mẻ từ phương đã học; chuẩn bị một nguyên liệu thiếu; chiến đấu đối thủ thường có nguồn rơi |
| `wins` | Bắt đầu một trận thường ở khu vực hiện tại |
| `tower` | Bắt đầu tầng Vấn Đạo Tháp kế tiếp, hiện rõ đây là trận thử thách |
| `codex` | Chọn mục chưa thấy có nguồn hiện mở: đối thủ, mẫu gear, vật phẩm hoặc đồng hành |
| `pet_level`, `puppet_level`, `artifact_level`, `formation_level` | Mở khóa nếu thiếu hoặc nâng một lần đối tượng đã chọn |
| `health`, `mana` | Dùng một đan đang có, hoặc mua một đan |
| `equipped` | Mặc đồ đang có vào ô đầu tiên thiếu, hoặc mua một mẫu phù hợp |
| `enhance`, `refine`, `gear_plus`, `gear_refine` | Một lần thử rèn đúng món, đích tối đa một cấp, trần một lần thử |
| `realm` | Đột phá khi đủ điều kiện; bật luyện nếu thiếu tu vi; chuẩn bị vật tư; tĩnh tâm; giải thích và dẫn tới khảo nghiệm cần làm thủ công |

Tối đa 99 vật phẩm ở NPC, 20 ở thương hội, một mẻ nghề, một trận hoặc một lần nâng/rèn mỗi lần xác nhận. Tìm nguyên liệu của công thức chỉ sâu ba bước. Những nguồn khóa, Boss cần chọn thủ công hoặc khảo nghiệm chưa đủ điều kiện hiển thị lý do, không tự vượt khóa.

Token ràng goal/bước/đích, action, phí, ví, inventory, trang bị và cấp đồng hành. Tu vi tích lũy thụ động của pet và năng lượng thụ động của puppet không làm token hết hạn khi thao tác/giá không đổi; tăng cấp hoặc đổi giá vẫn làm proposal cũ không hợp lệ. Cơ chế reserve, khóa vật phẩm và quyền ghi hiện có tiếp tục áp dụng. Rèn và đột phá giữ nguyên xác suất; preview không hiển thị trước kết quả RNG.

Giao diện modal cho xem chi phí và hành động; nút xác nhận chỉ thực hiện bước đã xem. Trận, mẻ hoặc tu luyện cần hoàn tất thật trước khi goal chuyển bước. Không bật workflow tự tiêu liên tục cho cả mục tiêu.

**Nghiệm thu:** cả 16 loại có kế hoạch hoặc lý do rõ ràng; preview giữ nguyên save/RNG; mua và dùng đan đúng API gốc; khóa đan chặn; đổi ví/cấu hình làm token cũ bị từ chối nguyên tử; trang bị/mở trận tác động thật; mục tiêu thắng chỉ hoàn thành sau trận thắng.

## Tích hợp UI, offline và dữ liệu

- Export UI: `renderPackageDProgress(c, ctx)`, `packageDProgressControls(deps)` với `handle`, `submit`, `formIds`, `change`.
- Prefix action `pgdp:`; form `pgdp-collection`. Đổi loại đối tượng tự chỉnh max đích cấp trên input. Dữ liệu chữ đều được escape trước khi render.
- Tab Mục tiêu: bảng nhiệm vụ, kế hoạch mục tiêu, tạo chuỗi sưu tập, tiến độ mười hệ, thành tựu, tổng và kỷ lục. Tab Thử thách: nhiệm vụ kỳ ngộ đang giữ, phân tích thất bại và 74 kết cục.
- Thời gian hiển thị theo `Asia/Ho_Chi_Minh`; hạn mức ngày theo UTC+7 như engine hiện có.
- Không có scheduler riêng. Engine đang chạy trận sẽ quyết toán trận; ghi nhận không tự bắt đầu thêm trận hoặc tự chi tiền offline.
- Hàng rào future schema cho `metrics.version` và `progressEvidence.version` đã được nối vào lớp lưu trữ. `validateProgress` và `validateChallenges` kiểm tra các phần tùy chọn còn lại, giới hạn danh sách và các catalog ID.

## Kiểm chứng thực tế

Lệnh đã chạy:

```sh
node --test tests/pham-gioi-package-d-progress.test.js tests/pham-gioi-progress.test.js tests/pham-gioi-sweep-integration.test.js tests/pham-gioi-package-a.test.js
```

Kết quả: **78/78 pass, 0 fail, 0 skip**; trong đó **23 kiểm thử mới cho 11 ID tiến trình D**, 19 kiểm thử A và 36 hồi quy progress/sweep.

Các kiểm chứng mới gồm trận thật và sản xuất thật, receipt lặp, snapshot đồng hành, gear UID, tải lại đang chiến đấu, offline/chia tick, RNG và loot đối chiếu với nhân vật không bật theo dõi, giữ thưởng ở túi đầy, ngày lùi, proposal stale, trường lịch sử thiếu, kỷ lục ngoài cửa sổ nhật ký và proof kinh tế sau khi vòng lịch sử bị cắt. Fixture gán dữ liệu chỉ dùng để cô lập validator, cap hoặc phân tích biên nhận và được chú thích trong test; không được dùng làm chứng cứ chơi tự nhiên.

Kiểm thử tích hợp toàn bộ, build, preview và phát hành do lớp tích hợp thực hiện. Tài liệu này không tự xác nhận một deployment đã lên Site.
