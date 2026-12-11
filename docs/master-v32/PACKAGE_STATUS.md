# Master V3.2 — ma trận triển khai 20 gói

**Trạng thái: bản tích hợp phát triển, còn thiếu phạm vi và nghiệm thu. Không phải 20/20 hoàn tất.** Mỗi gói đã có phần thực thi hoặc công cụ hỗ trợ, nhưng báo cáo này không chứng nhận bất kỳ gói nào đạt toàn bộ specification.

Runtime `0.4.10`, save `8`, DB `3`. Kiểm kê source `4c057abc3e471ebca80ce50b914062fadcb74c1592f874074f5c2f409fd15c0d` (103 file dưới dist); nguồn không đổi trong lúc kiểm kê. Đây là hash file, không phải kết quả CI trên commit.

## Catalog đang chạy

| Nhóm | Runtime thực | Mục tiêu/giới hạn |
|---|---|---|
| Thuộc tính | 300 định nghĩa; 15 consumer | 285 chưa có consumer |
| Vật phẩm | 377 ID = 112 gear + 265 stack | 1000 mục tiêu; không nhân ID theo grade |
| Kỹ năng | 71 = 11 cơ bản + 60 đạo thuật | 600 mục tiêu |
| Slot trang bị | 30 nhân vật; 4 thú; 4 khôi | 6 slot mỗi owner thú/khôi/linh, 4 trận/pháp bảo, 24 tool slot chưa đủ |
| Đồng hành | 44 thú; 16 khôi; 5 chiến linh; 12 trận; 8 pháp bảo | Giữ ID legacy; catalog owner mới chưa hoàn chỉnh |
| Kinh mạch / tông môn | 20 =12+8; 10 tông môn | Không tặng tiến độ khi import |
| Thế giới | 11 vùng; 241 địch | 55 vùng; 300 địch; 110 trial; 200 NPC mục tiêu |
| Cốt truyện | 60 chính +22 phụ / 11 chương; 11 NPC; lifetime2972LT | 220 chính +330 phụ; legacy mq không dùng để lấp số |
| Đan / nghề | 30 đan ×6 grade; 30 recipe đan; 8 nghề; 277 recipe tổng | 24 tool slots chưa có; 8 tool definitions không phải slot |
| Mỹ thuật | 8 file ảnh, 2 font, 41 glyph SVG inline | 3200 asset mục tiêu; file JS/CSS trong shell không phải art |

Toàn bộ ID, consumer, file asset/hash nằm trong [RUNTIME_INVENTORY.json](RUNTIME_INVENTORY.json). Bộ [PACKAGE_STATUS.json](PACKAGE_STATUS.json) chứa dependency, đường dẫn mã và giới hạn theo gói. Kiểm kê được tái tạo bằng `node scripts/master-package-inventory.mjs`.

## Trạng thái từng gói

| Gói | Đã thực thi | Đã kiểm chứng | Còn thiếu |
|---|---|---|---|
| R01 Kiểm kê runtime | Phục hồi import closure từ nguồn recovery và 5 module dữ liệu Bách Nghệ; thống nhất version runtime/package. Có kiểm kê ID từ export thật và SHA-256 file asset; build giữ dist là nguồn. | Node import toàn bộ game/UI, render và HTTP file đã có kết quả riêng; không dùng catalog tĩnh thay startup. | CI và boot browser theo SHA commit cuối; xác minh Preview sau build. |
| R02 300 thuộc tính | 300 định nghĩa có ID, 15 consumer hoạt động, 285 consumer deferred. Ledger mới có source/target/scope/expiry; add trước multiplyBps; alias/dedup/cap, không cộng lại nguồn legacy. | Unit test duplicate, overflow, filter owner/expiry, alias và stats adapter. | 285 consumer còn lại, derived DAG và ma trận tương tác đầy đủ 300 stat. |
| R03 Engine lực chiến | Chạy combat thật trên clone: 4 DPS scenario và EHP, tối đa 60 giây mô phỏng. K calibration theo realm; delta toàn state; đánh dấu censored/lowerBound; UI gọi diễn võ theo yêu cầu. | Seed lặp, clone không đổi input; benchmark CPU Node có metadata, không phải FPS browser. | Chưa thay LC chính hoặc bộ tối ưu Quick bằng LC shadow; chưa hiệu chỉnh mọi build/realm; cache delta theo revision chưa hoàn chỉnh. |
| R04 20 đối thủ | Formation 1–20 với ID instance, capSnapshot, slot triệu hồi trong cap và target snapshot. AoE tổng D×N^0.65; root 32 effect/depth 4; shared cap cho hunt, save validator và UI. Mốc mới theo realm/chương/thắng quy mô trước; giữ quyền legacy. | Cap 1–20, dead target, frame partition, nhận thưởng một lần và fixture V0.2 legacy. | 59 enemy tới mục tiêu 300; authoring wave mới; browser/performance mobile. LC shadow chỉ tham khảo, không dùng như cổng bắt buộc trong đợt này. |
| R05 Một chạm | Các action đã đăng ký dùng cùng handler manual/quick/auto/offline; preview clone, budget/reserve/revision và receipt. Batch 1–100, thứ tự deterministic, loại thao tác phá hủy/ngẫu nhiên khỏi Quick mặc định. | Stress 100 bước, retry sau eviction, ID collision, protected stack, reserve và cancel/reentry. | Các controller legacy chưa chuyển hết vào shared contract; không tuyên bố mọi thao tác đã hợp nhất. Đánh giá tối ưu theo LC shadow đã calibrated; browser tương tác và mọi action family còn thiếu. |
| R06 UI thống nhất | 5 tab di động; 6 stat chính; thanh LC/nâng nhanh, ngân sách, Đan Các, mốc chiến trận/chương truyện. Import preview trước ghi; rate/crit hiển thị theo buff thật; control năng lượng/sửa khôi, hồn lực; fallback màu nhật ký; quest đầu khởi tạo trước save. | Node render 19 route và các phân mục, escape tên, đọc UI không sửa state; 50 kiểm tra render/import/HTTP. | Viewport 360/390/768/1366, landscape, keyboard, hit target 44px, reduced motion và accessibility trong browser. Owner card/detail drawer chưa đồng nhất toàn bộ hệ thống. |
| R07 Trang bị | 112 template, 30 ô nhân vật, 4 ô thú và 4 ô khôi; giữ ID/owner. Quick Equip/cleanGear giữ locked/favorite/preset; transfer có preview/confirm/receipt, nguồn về +0. Quick enhance/refine đếm lần thử đúng ở gần cap; debit lò rèn dùng take/protectedStack giữ quality lots. | 6 test equipment/UI mới cùng progression/v049: tổng lượt 31 PASS, không skip. Quote stale, đổi slot, protected target/material, retry, cap và lô phẩm chất. | Catalog đồ đồng hành 80 pilot chưa có recipe hợp lệ nên chưa bật; chưa đủ mục tiêu 1000 item, 16 loại nâng cấp, 24 ô nghề hoặc owner slots mới. |
| R08 Kỹ năng | 71 kỹ năng thực: 11 cơ bản + 60 đạo thuật; resource/target/cooldown giữ handler thật. Contract root hiệu ứng và AoE được áp dụng trong combat mới; giữ trận legacy. | Registry, mana/cooldown, root/depth và combat partition đã có test. | 529 kỹ năng tới mục tiêu 600; 12 pilot chưa có mapping runtime; ownerTypes/8 cơ chế và XP formula mới chưa đầy đủ. |
| R09 Tam Thập Linh Đan | 30 ID ổn định, 6 grade/180 tổ hợp, fixed/rate/crit đúng realm; poison, resistance và rational carry. AUTO opt-in, reserve/rare protection; recipe thật và queue escrow; expiry theo thời gian tu luyện. | 14 test đan gồm 180 tổ hợp thực thi, BigInt, counter cap5, reject không debit, batch/step và receipt eviction. Profile 7 ngày tự kiếm chế 13 đan = 6 dùng + 6 bán + 1 Hoàn mỹ giữ lại; không cấp tài nguyên. | Mục tiêu giảm thời gian tiến cảnh không quá 35% chưa xác nhận; matched baseline và cung ứng dài hạn; V4 dùng đan thấp realm vẫn hoãn. |
| R10 Linh thú/huyết mạch | 44 thú giữ ID/gate cũ, unlockRealm thật, 4 slot hiện hữu. Qi dùng integer carry, không lệch tick nhỏ; chi vật liệu qua take, chỉ đổi/bồi dưỡng ngoài trận. | Partition, owner/gate, locked material và save v8; contribution không cộng tăng trưởng lần hai. | 6 slot mục tiêu, bloodline/evolution tách biệt và catalog vật phẩm thú mới. |
| R11 Khôi lỗi | 16 khôi, 4 bộ phận; energy 0–1000, durability; skill trả 5 energy/1 durability. Hồi 2 energy/s có carry; nạp/sửa trả tài nguyên thật; thiếu energy chặn active, giữ passive. | No minimum tick grant, repair/recharge bounds/cost, active-only consumption và save. | 6 slot mục tiêu, catalog core/parts mới và cân bằng sink dài hạn. |
| R12 Chiến linh | 5 chiến linh hiện hữu; soul chung 0–100, skill trả 10, cooldown ít nhất 8s. Swap/open không reset soul; hồi 1/s có carry, soulCrystal hồi tối đa 50. | Owner active, cap/carry, swap không refill, combat resource và passive. | 6 slot chiến linh, trigger/link hoàn chỉnh và toàn bộ ma trận counter/root. |
| R13 Pháp bảo/trận pháp | 12 trận pháp, 8 pháp bảo riêng; aura chỉ từ formation sở hữu, tách namespace item relic. Active formation trả 2 MP, artifact trả 3 MP; đổi ngoài trận, giữ passive khi thiếu upkeep. | Ownership, upkeep chỉ khi proc thật, không debit lúc inactive. | 4 slot mỗi loại, nhóm aura highest-only tổng quát và catalog hỗ trợ mới. |
| R14 Đạo thể/kinh mạch | 20 tuyến gồm 12 chính kinh và 8 kỳ mạch legacy; DAG/gate/cost theo depth. Dùng chung offer/perform và candidate Quick; Chu Thiên vẫn kiểm đúng 8 ID cũ đạt tầng3. | DAG không vòng, không bypass, cost/debit chất lượng, mở mạch9 không mất bonus legacy. | Đạo thể/linh căn mở rộng giữ adapter legacy; không có thêm full catalog ngoài các tuyến đã giao. |
| R15 Bách Nghệ/kinh tế | 8 nghề, 277 recipe runtime gồm 30 recipe đan mới, 30 dược liệu và 20 quặng. Queue escrow/claim, chi phí/thời gian dương, luật material protection và phẩm chất. | 34 focused tests; ledger/cost/retry; profile tự kiếm ngày1/7/30/90 và profile học đan 7 ngày có kết quả. Bằng chứng 90 ngày có source đổi trong lúc chạy, không dùng cho release exact-SHA. | 24 tool slots chưa có (8 tool definitions không phải24 slot). Mọi vòng kinh tế, toàn bộ build/độ khó và pacing35% chưa xác nhận; chạy lại mô phỏng sau freeze. |
| R16 Sơn Hà/tông môn | 11 vùng/241 enemy runtime giữ ID; 10 tông môn gồm5 legacy+5 mới có gate/consumer thật. Mốc đội hình/chương gắn vào world/enemy hiện hữu. | 10 sect gate, 11 chapter reachability và target FK; battle/hunt có contract cap. | 44 vùng để đạt55; 110 trial catalog chưa có; pilot11 trial chưa kích hoạt thưởng. |
| R17 Cốt truyện/đồ giám | 60 main/22 side/11 NPC có mục tiêu, hội thoại và handler thật; 44 main và 22 side pilot giữ ID. Chương đầu có20 main; endpoint metadata thay suffix .04. Thưởng trọn đời 2620LT main +352LT side; save8/DB3 giữ nguyên, storyv2 đọc được v1 và giữ quyền chương cũ. | DAG, catalog references, one-time reward, delivery với bảo vệ/lô phẩm chất, NPC replay, receipt và tương thích save được ghi theo candidate trong R17_QA.json. | Còn 160 main, 308 side, 189 NPC; cân bằng tự kiếm dài hạn, browser/PWA và CI đúng SHA chưa được thay thế bằng Node tests. Bản vá chờ phê duyệt; chưa commit, push hoặc phát hành. |
| R18 Mỹ thuật | File ảnh/font có thật; inline SVG fallback và frame rarity tái dùng; banner lazy loading. Shell manifest từ byte thật có path/hash/provenance; cache version theo nội dung. | HTTP mọi file runtime và5 image source đang render không404; asset byte/hash nằm trong inventory. | Mục tiêu3200 art chưa có;690 ID manifest thiết kế không phải690 file. Không khẳng định license ngoại sinh mới; cần browser/PWA update và asset mapping mọi catalog tương lai. |
| R19 AUTO/offline/save | Savev8/DB3, writer lease+epoch+nonce, transaction save/backup/receipt, import preview/recovery. Giữ raw migration và unknown extension; chặn future schema; canonical carry; bounded settlement cùng handler. | 14 independent Node contract tests: carry/future/roundtrip/lease helper, simulated transactional retry và timed rate/ATK/HP expiry. 42/42 trong lượt combat/save/squad/turns/dao cuối; action/pill/companion partition có bằng chứng riêng; IndexedDB thực do tích hợp cuối bổ sung, không suy từ test double. | Browser nhiều tab/crash/quota/abort/raw archive readback và PWA/account isolation. Timed modifier đã có test batch/step và không hồi máu khi hết hạn; CI đúng SHA cuối vẫn cần chạy. |
| R20 QA/Preview | Có test runtime theo lane, báo cáo kinh tế/CPU và script UI render/browser. Workflow kiểm test/lint/build và build Preview; dữ liệu QA chỉ synthetic. | Các evidence tại mỗi lane là local working-tree hoặc source hash ghi rõ; không thay required CI exact SHA. | CI xanh đúng commit cuối; Preview live smoke/auth; thiết bị/browser/PWA/FPS; gate A–I còn mở. Không suy diễn quyền hoặc trạng thái Beta/STABLE từ kết quả local. |

## Nơi đọc mã và bằng chứng

### R01 — BASELINE_RECOVERED_LOCAL_CHECKS

Phụ thuộc: không.

Mã: `package.json`, `dist/game/trades/materials.js`, `dist/game/trades/remedies.js`, `dist/game/trades/sigils.js`, `dist/game/trades/supplies.js`, `dist/game/trades/merchants.js`, `scripts/check-source.mjs`.

Bằng chứng: `docs/master-v32/UI_RENDER_QA.json`.

### R02 — RUNTIME_PARTIAL_15_CONSUMERS

Phụ thuộc: R01.

Mã: `dist/game/master/stat-catalog.js`, `dist/game/master/modifiers.js`, `dist/game/stats.js`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R03 — SHADOW_IMPLEMENTED

Phụ thuộc: R02.

Mã: `dist/game/master/power.js`, `dist/ui/master-views.js`, `scripts/master-power-benchmark.mjs`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`, `docs/master/evidence/power-benchmark.json`.

### R04 — BATTLE_CORE_IMPLEMENTED

Phụ thuộc: R02, R03.

Mã: `dist/game/combat.js`, `dist/game/encounters.js`, `dist/game/master/battle-unlocks.js`, `dist/game/hunt.js`, `dist/game/validate-adventure.js`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R05 — SAFE_ACTION_CORE_IMPLEMENTED

Phụ thuộc: R02, R03.

Mã: `dist/game/master/actions.js`, `dist/game/master/progression.js`, `dist/ui/master-views.js`, `tests/master-action-review.test.js`.

Bằng chứng: `docs/master-v32/ECONOMY_FOCUSED_QA.json`.

### R06 — UI_PARTIAL_BROWSER_BLOCKED

Phụ thuộc: R03, R04, R05.

Mã: `dist/ui/views.js`, `dist/ui/master-views.js`, `dist/ui/companions-views.js`, `dist/ui/systems-views.js`, `dist/master.css`, `dist/app.js`, `qa/master-browser.mjs`.

Bằng chứng: `docs/master-v32/UI_RENDER_QA.json`, `docs/master-v32/BROWSER_QA.json`, `docs/master-v32/BROWSER_ENVIRONMENT.json`.

### R07 — EQUIPMENT_PARTIAL_RUNTIME

Phụ thuộc: R02, R05.

Mã: `dist/game/equipment.js`, `dist/game/items.js`, `dist/game/bag.js`, `dist/ui/adventure-actions.js`, `dist/ui/adventure-views.js`, `tests/master-equipment-ui.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`, `docs/master-v32/PROGRESSION_IMPLEMENTATION.md`.

### R08 — SKILL_CATALOG_PARTIAL

Phụ thuộc: R02, R04, R05.

Mã: `dist/game/arts.js`, `dist/game/adventure.js`, `dist/game/master/skill-contract.js`, `dist/game/combat.js`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R09 — PILL_CORE_IMPLEMENTED_BALANCE_OPEN

Phụ thuộc: R01, R02, R05.

Mã: `dist/game/master/pill-catalog.js`, `dist/game/master/pills.js`, `dist/game/trades/production.js`, `dist/game/engine.js`, `tests/master-pills-economy.test.js`.

Bằng chứng: `docs/master-v32/ECONOMY_FOCUSED_QA.json`, `docs/master-v32/ALCHEMY_APPRENTICE_7D.json`, `docs/master-v32/ECONOMY_REVIEW.md`.

### R10 — COMPANION_PARTIAL_RUNTIME

Phụ thuộc: R07, R08.

Mã: `dist/game/companions.js`, `dist/ui/companions-views.js`, `tests/master-progression.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`.

### R11 — PUPPET_PARTIAL_RUNTIME

Phụ thuộc: R07, R08.

Mã: `dist/game/companions.js`, `dist/game/combat.js`, `dist/ui/companions-views.js`, `tests/master-progression.test.js`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`, `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R12 — SPIRIT_PARTIAL_RUNTIME

Phụ thuộc: R07, R08.

Mã: `dist/game/systems.js`, `dist/game/combat.js`, `dist/ui/systems-views.js`, `tests/master-progression.test.js`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`, `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R13 — AURA_ARTIFACT_PARTIAL_RUNTIME

Phụ thuộc: R07, R08.

Mã: `dist/game/companions.js`, `dist/game/combat.js`, `dist/game/synergy.js`, `tests/master-combat-power.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`, `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R14 — TWENTY_MERIDIAN_CORE_IMPLEMENTED

Phụ thuộc: R02, R05.

Mã: `dist/game/traits.js`, `dist/game/dao-play.js`, `dist/game/dao-rules.js`, `dist/game/master/progression.js`, `tests/master-progression.test.js`, `tests/dao.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`.

### R15 — ECONOMY_PARTIAL_VALIDATION

Phụ thuộc: R07, R09.

Mã: `dist/game/trades/production.js`, `dist/game/trades/market.js`, `dist/game/trades/state.js`, `dist/game/trades/time.js`, `scripts/master-economy-review.mjs`, `scripts/master-alchemy-apprentice.mjs`.

Bằng chứng: `docs/master-v32/ECONOMY_FOCUSED_QA.json`, `docs/master-v32/ECONOMY_EVIDENCE.json`, `docs/master-v32/ALCHEMY_APPRENTICE_7D.json`.

### R16 — WORLD_CATALOG_PARTIAL

Phụ thuộc: R04, R15.

Mã: `dist/game/world.js`, `dist/game/systems.js`, `dist/game/hunt.js`, `dist/game/master/story.js`, `tests/master-progression.test.js`.

Bằng chứng: `docs/master-v32/PROGRESSION_QA.json`, `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

### R17 — R17_BATCH_01_03_REVIEW_PENDING

Phụ thuộc: R16.

Mã: `dist/game/master/story.js`, `dist/game/master/story-content.js`, `dist/game/master/battle-unlocks.js`, `dist/game/master/actions.js`, `dist/game/storage.js`, `dist/ui/master-views.js`, `tests/master-story-r17.test.js`, `tests/master-story-ui.test.js`.

Bằng chứng: `docs/master-v32/R17_QA.json`.

### R18 — EXISTING_ASSETS_RESTORED_PARTIAL

Phụ thuộc: R01.

Mã: `dist/assets`, `dist/asset-manifest.json`, `dist/ui/art.js`, `dist/ui/icons.js`, `dist/sw.js`, `scripts/prepare-shell.mjs`.

Bằng chứng: `docs/master-v32/UI_RENDER_QA.json`, `docs/master-v32/RUNTIME_INVENTORY.json`.

### R19 — PERSISTENCE_CORE_BROWSER_PENDING

Phụ thuộc: R04, R05, R07, R08, R09, R10, R11, R12, R13, R14, R15, R17, R18.

Mã: `dist/game/storage.js`, `dist/game/save-session.js`, `dist/game/settle.js`, `dist/game/engine.js`, `tests/master-save-contract.test.js`.

Bằng chứng: `docs/master/R19_INDEPENDENT_REVIEW.md`, `docs/master-v32/ECONOMY_FOCUSED_QA.json`, `docs/master-v32/PROGRESSION_QA.json`, `docs/master-v32/BROWSER_QA.json`.

### R20 — QA_IN_PROGRESS_NOT_RELEASE_ACCEPTED

Phụ thuộc: R06, R19.

Mã: `.github/workflows/ci.yml`, `scripts/build-preview.mjs`, `qa/master-browser.mjs`, `docs/master-v32`.

Bằng chứng: `docs/master-v32/UI_RENDER_QA.json`, `docs/master-v32/BROWSER_QA.json`, `docs/master-v32/ECONOMY_FOCUSED_QA.json`, `docs/master-v32/PROGRESSION_QA.json`, `docs/master/R02_R03_R04_R08_IMPLEMENTATION.md`.

## Các giới hạn khi nghiệm thu

- Node render/HTTP kiểm tra chuỗi HTML, module và file; không đo layout, overflow, thao tác, accessibility hoặc IndexedDB trong browser. Browser local bị chặn do thiếu binary và CDN tải chuẩn trả HTTP 403.
- LC mới ở chế độ shadow, chưa thay công thức LC chính/Quick; yêu cầu LC bắt buộc cho unlock mới chưa kích hoạt.
- 90 ngày kinh tế có source đổi trong lúc chạy; profile học đan 7 ngày chế 13 viên = 6 dùng + 6 bán + 1 Hoàn mỹ giữ lại, nhưng chưa chứng minh pacing ≤35%.
- Không tạo ID giả để đạt 1000 item / 600 skill / 3200 asset / 300 enemy / 200 NPC / 220 main / 330 side / 110 trial / 55 area. Các pilot 80 gear / 12 skill / 11 trial chưa đủ contract được giữ ngoài runtime. 22 side pilot có handler trong lô R17; phần còn thiếu tiếp tục ghi riêng.
- CI đúng SHA, Preview thật, kiểm mobile/PWA, crash/quota/two-tab và gate phát hành phải nằm trong checkpoint tích hợp cuối. Chứng cứ ở đây không tự mở Beta hoặc STABLE.
