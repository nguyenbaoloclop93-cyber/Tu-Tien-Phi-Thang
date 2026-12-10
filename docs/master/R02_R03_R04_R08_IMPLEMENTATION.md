# R02 / R03 / R04 / R08 — mã triển khai tích hợp

Nguồn khởi đầu: `7db9ea91d49ef0a222690a77093af7d716eb280b`. Tài liệu này mô tả phần mã đã tạo trong nhánh làm việc; SHA ứng viên và CI do bản tích hợp chung ghi. Đây không phải tuyên bố nghiệm thu toàn bộ Master Specification.

## Ma trận giao hàng

| Gói | Hành vi đã có | Phần chưa được tuyên bố hoàn tất |
|---|---|---|
| R02 | Registry 300 ID từ CSV V3.2, 15 adapter có consumer thật; ledger có nguồn, chủ thể, scope, expiry; flat trước BPS; alias `critDamage` → `crit_damage`; chống cộng nguồn trùng; giữ cap legacy | 285 định nghĩa chưa có consumer được ghi `deferred_consumer`, không cộng hiệu ứng giả; chưa đạt 300 cơ chế đang hoạt động |
| R03 | `shadowPower` chạy chính engine chiến đấu trên bản sao; 4 tình huống DPS và một phép đo EHP; K cố định theo fixture/cảnh giới; cache calibration; `powerDelta` tính sai phân toàn trạng thái | Điểm mới vẫn là shadow; legacy LC là điểm chính; chưa nghiệm thu cân bằng toàn bộ build/cảnh giới hoặc thay LC mặc định |
| R04 | 1–20 đối thủ gồm slot dự trữ triệu hồi; snapshot cap; ID instance; cùng cap cho formation/hunt/validator và API UI; mở khóa bất biến; AoE dùng một ngân sách; receipt chống nhận thưởng lặp gần đây | Không bổ sung 59 enemy ID để ép đủ 300; chưa có wave authoring mới; kiểm thử browser/hiệu năng mobile thuộc tích hợp R06/R20 |
| R08 | Registry 71 kỹ năng thật gồm 11 cơ bản + 60 đạo thuật; giữ ID/chi phí/hồi chiêu/nguồn học; root giới hạn 32 hiệu ứng và depth 4; mana/cooldown/target validation; nguyên tố độc giữ cap 3 | Không tạo 529 kỹ năng chưa thiết kế. Danh mục pilot 12 dòng chưa đủ source/cost/effect được giữ ngoài runtime |

## Các API tích hợp

- `master/modifiers.js`: `aggregateModifiers(base, entries, options)`, `applyCharacterModifiers(c, base, {now, includeTemporary})`, `nextModifierBoundary(c, at)`, `statDetails(stats)`.
- `stats.js`: `stats(c, at=c.lastAt)`, `normalizeVitals(c, at=c.lastAt)`; `combat.js`: `refreshMasterBattleStats(c, at)`.
- `encounters.js`: `battlePackCap(c)`, `battleUnlockStatus(c)`, `unlockBattleTier(c, realm)`.
- `master/skill-contract.js`: `SKILL_CATALOG`, `beginEffectRoot`, `admitEffect`, `canUseSkill`, `areaDamageScale`.
- `master/power.js`: `shadowPower(c, {includeTemporary})`, `powerCalibration(realm)`, `powerDelta(before, after, options)`.

Ledger mới lưu ở `c.master = {version:1, modifiers:[...]}`. Mỗi entry có `origin:'master'`, `sourceId`, `targetId:'character'`, `statId`, `operation:'add'|'multiplyBps'`, `value`, `scope:'permanent'|'combat'`, `expiry?`. Adapter không thu thập lại trang bị, công pháp hoặc companion đã đi vào stats legacy. Mỗi alias cùng consumer chỉ được tính một lần cho cùng nguồn và phép toán. Trùng nguồn nhưng khác giá trị bị từ chối để kết quả không phụ thuộc thứ tự danh sách.

Expiry dùng timestamp mô phỏng rõ ràng. Engine chia cửa sổ tại expiry và chiến đấu cập nhật snapshot trước pulse/attack cùng timestamp; HP/MP chỉ giảm về trần mới, không hồi khi cập nhật. Điều này áp dụng với trận Master có ledger thời hạn. Trận legacy đang chạy giữ nguyên quy tắc cũ.

## Mở khóa đội hình

Giới hạn cũ vẫn giữ `min(10,max(2,1+realm))`. Quyền đã mở theo hệ mới lưu ở `journey.masterBattle.unlocks`; thắng đội hình ghi `journey.masterBattle.wins[count]`. Đối với mốc mới vượt cap hiện có, phải đủ cảnh giới, thắng đội hình của mốc trước, và đã nhận nhiệm vụ kết chương trước `v31.quest.XX.04`. Engine tự ghi chiến thắng; UI gọi action mở khóa. Đang chiến đấu hoặc săn liên tục thì không thay quyền.

**Quyết định tích hợp:** LC mới đang ở chế độ shadow nên chỉ dùng để tham khảo trong đợt này. Không dùng một điểm chưa được nghiệm thu cân bằng làm cổng bắt buộc gây kẹt tiến trình. Các cổng cảnh giới, chương và chiến thắng vẫn bắt buộc. Quyết định này cần được ghi cùng phần chênh lệch so với đặc tả ban đầu.

Formation chụp `capSnapshot`, `groupLimit` và `instanceId:'hostile:N'`. Validator kiểm quyền nhân vật/snapshot, không kiểm bằng cảnh giới khu vực đang đứng. Trận legacy thiếu snapshot vẫn nhận giới hạn legacy hợp lệ. Dormant reinforcement chiếm sẵn một slot trong cap 20; không sinh loot riêng.

## Ngân sách sát thương và hiệu ứng

Với N mục tiêu hợp lệ được chụp tại lúc cast, mỗi mục tiêu nhận hệ số `N^0.65 / N`; tổng ngân sách trước phòng ngự bằng `D*N^0.65`. Mitigation, hit và crit vẫn xử lý riêng. Kỹ năng tối hậu có thể phủ 20 mục tiêu, các chiêu lan cũ giữ giới hạn mục tiêu phù hợp. Không nhân thêm hệ số loot mới; công thức thưởng nhóm cũ vẫn là nguồn chuẩn.

Mỗi lượt hành động mới reset root. Strike, status và hiệu ứng hỗ trợ có admission trước khi áp dụng; cùng key không kích hoạt lại trong một root. Trần 32 và depth 4 được kiểm bằng contract. Độc combat giữ tối đa 3 stack. Hút máu ở luật mới lấy sát thương HP thực đã gây, tránh hồi từ sát thương vượt quá máu còn lại.

Phối hợp R10–R13: khôi lỗi tốn 5 năng lượng mỗi lần kích hoạt; chiến linh tốn 10 hồn lực và chờ ít nhất 8 giây giữa lần kích hoạt; cộng hưởng có cooldown 8 giây; trận pháp tốn 2 MP mỗi nhịp; pháp bảo bản mệnh tốn 3 MP mỗi lần. Chủ thể thiếu tài nguyên vẫn giữ passive bonus đã sở hữu. Trận pháp snapshot yêu cầu thật sự sở hữu formation tương ứng.

## Bảo toàn trận đang chạy

Trận mới có `masterRules:1`. Trận save cũ thiếu cờ này tiếp tục dùng quy tắc cast, RNG, AoE, tài nguyên hỗ trợ và hình dạng receipt cũ đến khi kết thúc. Điều này giữ nguyên fixture executable V0.2, bao gồm tu vi, loot và RNG. Không đổi fixture để hợp thức hóa thay đổi phần thưởng.

## LC shadow và giới hạn phép đo

Engine chạy trên clone, không tiêu vật phẩm, năng lượng hay hồn lực của người chơi. Seed, thời điểm và baseline từng cảnh giới cố định. Mỗi tình huống yêu cầu tối đa 60 giây mô phỏng; trận có thể dừng sớm khi nhân vật chết hoặc chạm cap số hành động thật của engine. Kết quả ghi `elapsedMs`, `steps` và `stopped`, không giả định mọi case đều chạy đủ 60 giây. DPS chuẩn hóa theo thời gian thực sự đã mô phỏng. EHP là tổng áp lực sát thương thô đến khi chết; nếu còn sống thì đánh dấu censored/lowerBound.

Baseline K được hiệu chỉnh từ nhân vật tham chiếu cố định, không tính lại theo trang bị của nhân vật đang xem. Chỉ số sản xuất/tu luyện không cộng trực tiếp vào LC. Companion đã đóng góp vào stats không được cộng LC riêng lần nữa; phần hỗ trợ thực tế chạy qua engine. Buff chiến đấu tạm thời được tách qua `includeTemporary` và không hồi sinh modifier đã hết hạn.

UI chỉ gọi phép đo khi người chơi yêu cầu. Không đặt simulator trong vòng render. Số liệu Node trong `evidence/power-benchmark.json` là CPU đo trên fixture mô phỏng, không phải browser, FPS hoặc thiết bị thật.

## Kiểm chứng

Lệnh kiểm tra phạm vi:

```sh
node --test tests/master-combat-power.test.js tests/squad.test.js tests/turns.test.js tests/dao-integration.test.js
node --test tests/master-save-contract.test.js
node scripts/master-power-benchmark.mjs
```

14 test mới kiểm ledger, duplicate/overflow/alias/expiry, cap/gate 1–20, restore legacy, target đã chết, ngân sách AoE, resource và cooldown, deterministic partition và LC shadow không sửa input. Tổng cùng các bộ squad/turns/dao-integration: 28 test đã chạy và đạt tại thời điểm báo cáo. Bộ dao-integration có 600 encounter seed và kiểm V0.2 settle theo executable fixture. CI cuối phải chạy trên SHA tích hợp sau khi các luồng kết thúc.

14 test save-contract bổ sung kiểm migration/future guards, raw-preservation predicate, settle retry, writer helpers, fractional income và timed modifiers. Cả năm bộ chạy chung đạt 42/42, không skip. Hai case combat expiry kiểm batch 10 giây so với từng giây và thứ tự expiry trước đòn đánh ở 600ms.

Benchmark ghi hash từng module, Node/platform/architecture, một lượt cold và 21 lượt warm mỗi cảnh giới 0 và 10; `deterministic:true`, `inputUnchanged:true`. Đây là hai fixture tham chiếu, không thay ma trận cân bằng build hoặc QA thực tế trên mobile.
