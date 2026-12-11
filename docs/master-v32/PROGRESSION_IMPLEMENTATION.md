# Master V3.2 — triển khai tiến trình, đồng hành và chương truyện

## R17 lô 04–06 — tích hợp đủ catalog mục tiêu

Nguồn lô 01–03: commit `1c2f783a4cec6cb71323d844a5d62fb5d5848069`. Lượt này bổ sung 160 main (.05–.20 ở chương 1–10), 308 side (.3–.30 ở 11 chương) và 189 NPC (.02 trở đi). Tổng **220 main / 330 side / 200 NPC**, 11 chương, mỗi chương 20 main và 30 side. 82 quest và 11 NPC tiền nhiệm giữ nguyên record. Các phần cũ dưới đây là lịch sử, không phải số lượng hiện tại.

- Catalog mới: `dist/game/master/story-r17-full.js`. 154 tuyến phụ hai bước: xác nhận lời nhờ bằng hội thoại và mục tiêu chiến đấu/giao vật liệu thật. 154 nhân vật theo tuyến phụ, 35 chuyên gia địa phương; tên, nghề, bối cảnh, thoại và mục tiêu gắn với vùng. Không thêm vùng, địch, vật phẩm, cảnh giới hoặc hệ hộ tống mới. Các tuyến chính dùng hợp đồng hiện hữu và kết tại .20; không lặp boss chỉ bằng cờ thắng lịch sử.
- `missions.story.version=3` (saveVersion 8, DB3 giữ nguyên). Đọc v1/v2 theo registry lịch sử; v2 đã hoàn thành .04 vẫn giữ marker, không cấp quest mới/thưởng tự động. Mọi chapter mới dùng .20; v2 chưa hoàn thành .04 chuyển v3 trước claim. Reader của commit lô 01–03 có kiểm tra phiên bản story tương lai. Không bảo đảm reader Beta cũ nếu chưa kiểm thử.
- Thưởng hữu hạn: main 5850 LT, side 2508 LT, tổng 8358 LT/save. 154 nhiệm vụ hội thoại phụ mới 0 LT; claim cuối mới trả thưởng. Mỗi vùng dùng vật liệu rơi thực tế, số lượng 1–2 ở side, 1–2 ở main. Đây là ngân sách theo catalog, không phải bằng chứng cân bằng tự kiếm.
- UI hiển thị địch mục tiêu, gom nhật ký theo chương và thu gọn danh sách NPC/side mở rộng. Index sự kiện theo target để tránh quét toàn bộ 550 quest mỗi trận.
- Kiểm thử: các assertion đếm cũ được cập nhật theo catalog, giữ ca dữ liệu/receipt/giao vật phẩm; thêm fixture v2, endpoint 11 chương, NPC 200, nguồn vật liệu tại vùng, mục tiêu đúng stage. Trạng thái thực thi và CI ghi theo SHA, không tự coi thiết kế test là PASS. Browser/PWA/tiến trình tự kiếm và Beta reader vẫn cần xác minh; chưa phát hành.

## Nguồn và phạm vi

Lane này triển khai từ nguồn recovery `7db9ea91d49ef0a222690a77093af7d716eb280b`, theo MASTER_SPEC V3.0 và các hiệu chỉnh V3.1/V3.2. Quyền triển khai mới của người dùng cho phép viết và tích hợp mã; các trạng thái DESIGN_ONLY trước đó không được dùng để nhận là đã có runtime. Các con số catalog mục tiêu vẫn phải phân biệt với record đã chạy được.

Đây là bằng chứng tại working tree tích hợp. SHA cuối cùng, CI, UI, Preview và gate phát hành do checkpoint tích hợp ghi sau khi đóng băng nguồn. Tài liệu này không chứng nhận Beta hoặc mọi điều kiện nghiệm thu của 20 gói.

## Cập nhật R17 đang trình duyệt — 11/12/2026

Bản vá được dựng trên `development/master-v32-parallel`, commit `783f1c89a9573d199acda247ab352e025121b693`. Toàn bộ 203 blob nguồn đã được đối chiếu với GitHub trước khi sửa. Đây là candidate chưa commit/push/phát hành. Chi tiết diff, bảo toàn dữ liệu và các lô tiếp theo nằm trong [R17_PATCH_REVIEW.md](R17_PATCH_REVIEW.md); kết quả kiểm thử candidate nằm trong [R17_QA.json](R17_QA.json). Các kết quả QA lịch sử bên dưới vẫn thuộc lượt tích hợp trước, không tự chứng nhận candidate này.

Ba lô của candidate: (01) validator và kết chương theo catalog, giữ quyền cũ; (02) mở rộng chương Thanh Vân Thôn từ 4 lên 20 main; (03) kích hoạt 22 side pilot cùng 11 NPC có hội thoại và hành động. Tổng runtime là **60 main, 22 side, 11 NPC**. Mục tiêu 220 main/330 side/200 NPC còn lần lượt **160/308/189** record có nội dung và handler cần triển khai.

## Kết quả theo gói

| Gói | Hành vi đã triển khai | Phần chưa nghiệm thu/toàn bộ mục tiêu chưa có |
|---|---|---|
| R07 Trang bị | Giữ 30 ô nhân vật và 4 ô mỗi loại đồng hành; Quick Equip không thay đồ khóa/yêu thích/được bảo vệ/thuộc preset; phân giải và dung hợp tự động giữ đồ preset. Chuyển cường hóa cùng loại ô qua chọn đích → xem giá → xác nhận, nguồn về +0, không nhân bản item hoặc cấp cường hóa. Quick cường hóa/tinh luyện tính số lần thử, tối đa 100 và dừng ở cap; các thao tác lò rèn bảo toàn lô phẩm chất. | Catalog 80 đồ đồng hành pilot không được chuyển thành item runtime do recipe chưa hoàn tất. Chưa đủ 16 loại nâng cấp hoặc 24 ô nghề. |
| R10 Linh thú | Giữ 44 ID nguồn và slot cũ; tu vi đồng hành dùng phần dư nguyên, không mất lợi ích khi tick nhỏ. Vật liệu khóa bị từ chối trước chi tiền. Thay đổi đồng hành chỉ ngoài trận. Thêm `unlockRealm`/`realmLabel` dẫn từ minStage thật. | Chưa thêm hệ huyết mạch tách biệt hoặc 6 ô mới; phần tăng trưởng legacy chỉ tính một lần như trước. Tên/miêu tả thú lịch sử không được dùng thay điều kiện mở khóa. |
| R11 Khôi lỗi | Năng lượng 0–1000, hồi 2/s theo thời gian tu luyện, không tặng tối thiểu một năng lượng mỗi lời gọi. Skill chủ động trả 5 năng lượng và 1 độ bền; thiếu tài nguyên chỉ chặn skill, giữ hỗ trợ thụ động. Nạp và sửa dùng tài nguyên có thật. | Bộ phận vẫn 4 ô legacy; chưa có catalog 6 ô mới. Cân bằng dài hạn của sink mới còn cần mô phỏng tiến trình tự kiếm tài nguyên. |
| R12 Chiến linh | Một quỹ hồn lực 0–100 dùng chung cho các chiến linh đã sở hữu; skill tiêu 10; đổi hoặc mở chiến linh khác không nạp lại. Hồi 1/s tu luyện, có phần dư; dùng 1 Hồn Tinh hồi tối đa 50. Validator kiểm active phải thuộc sở hữu và có cấp hợp lệ. | Slot riêng/trigger-link hoàn chỉnh chưa được triển khai. Cooldown/giới hạn root và điểm gọi tiêu hồn lực thuộc lane combat. |
| R13 Pháp bảo/trận pháp | Giữ 12 trận pháp và 8 pháp bảo; chỉ nhận aura trận pháp đã sở hữu; đổi/bồi dưỡng ngoài trận. Giữ các namespace item relic và natal artifact khác nhau. Chi phí dược liệu bảo toàn số lượng theo phẩm chất. | Upkeep skill và cooldown do combat tích hợp; chưa thêm 4 ô mỗi loại hoặc catalog aura nhóm mới. |
| R14 Đạo thể/kinh mạch | 8 kỳ mạch giữ ID, giá và gate; thêm 12 chính kinh với chuỗi điều kiện tiên quyết, stage và chi phí tăng theo độ sâu. Sử dụng cùng `offer`/`perform` cho manual/AUTO. Không tặng cấp khi import. Chu Thiên giữ điều kiện 8 kỳ mạch đạt tầng 3, không mất khi mở mạch thứ 9. | Không mở thêm thế giới/cảnh giới; tăng trưởng toàn bộ các build/miền số vẫn thuộc mô phỏng cân bằng tích hợp. |
| R16 Sơn Hà/tông môn | Giữ 11 vùng và enemy IDs. Mở 5 tông môn chuyên hóa có gate mới, tổng 10; 5 tông môn cũ giữ điều kiện truy cập. Mỗi loại bonus mới có consumer thật trong `systemsBonuses`. | Chưa tạo 55 vùng hoặc 110 thử thách. 11 trial pilot và 22 side quest chưa có luồng thưởng/runtime hoàn chỉnh, không kích hoạt để đủ số. |
| R17 Cốt truyện/đồ giám | 60 main/22 side/11 NPC. Giữ nguyên 44 main cũ và 22 ID side pilot; 16 main mới hoàn thiện chương đầu. Kết chương/battle/UI dùng metadata, có entitlement cho save cũ. NPC có thoại đọc lại/bỏ qua; giao vật phẩm đi qua hợp đồng trừ kho bảo toàn phẩm chất. | Còn 160 main/308 side/189 NPC; nội dung các chương sau, nhịp chơi tự kiếm dài hạn, browser/PWA và CI đúng SHA chưa nghiệm thu. Candidate chờ duyệt. |

## Hợp đồng runtime và công thức

### Đồng hành

- `tickCompanions(c, ms)` chỉ nhận số ms nguyên hữu hạn, dương, khi đang tu luyện. Phần dư thuộc từng đồng hành, không thuộc phiên UI.
- Tu vi thú: `numerator = qiCarry + ms * (8 + 3 * stage + 6 * realm)`; tăng `floor(numerator / 2000)`, lưu `numerator % 2000`. Tổng tu vi không vượt 999999999; tại cap không giữ phần dư để ngân hàng hóa thời gian.
- Năng lượng khôi: `numerator = energyCarry + 2 * ms`; tăng `floor(numerator / 1000)`, phần dư modulo 1000; tại cap1000 xóa phần dư.
- `spendPuppetEnergy(c, 5)` kiểm owner active, năng lượng và độ bền trước mọi thay đổi. Mặc định độ bền legacy là1000; lần tiêu đầu tiên mới ghi field. Một skill tiêu5energy+1durability; không đủ thì trả false và không đụng state.
- `puppetRecharge`:20LT+1mat01, tăng tối đa200energy. Đã đầy từ chối, không chi.
- `puppetRepair`: `units=ceil((1000-durability)/100)`; chi `units` mat01 và `10*units`LT, trả độ bền1000. Chưa hỏng từ chối.
- `spendSpiritSoul(c, 10)` chỉ dùng chiến linh đang sở hữu; soul legacy mặc định100. Hồi1/s khi tu luyện, phần dư ms0..999. `spiritReplenish` dùng1soulCrystal chưa khóa, tăng tối đa50; đã đầy từ chối.

Các field `qiCarry`, `energyCarry`, `durability`, `soul`, `soulCarry` đều tùy chọn để giữ savev8. Validator chặn ngoài miền. Các vật liệu/đan được trừ qua `trades.take`, bao gồm điều chỉnh các lô phẩm chất và alchemy marks; không chỉ giảm tổng inventory rồi để lại lô đan giả.

### Chuyển cường hóa

`enhancementTransferInfo(c, sourceUid, targetUid)` là preview thuần. Hai item khác nhau, cùng loại slot nhân vật, đích dùng được theo stage và phẩm chất đích không thấp hơn nguồn. Nguồn không đang mặc, không khóa/yêu thích/protected/preset/bản mệnh nghề. Đích không được bảo vệ hoặc thuộc preset. Nguồn có mức+ lớn hơn đích, trong1..50.

Chi phí: `10*sourcePlus`LT và `max(1,ceil(sourcePlus/5))` mat01. Commit kiểm lại hai mức cường hóa từ preview, đủ tiền và vật liệu không khóa/yêu thích/bảo vệ. Đích nhận đúng mức nguồn; nguồn về0. Không cộng hai mức, không xóa item, không chuyển affix/gem/refine. Retry API trực tiếp sau thành công bị từ chối vì nguồn về0, không chi tiếp. Hộp thoại gắn receipt với đúng slot, hai UID và quote; submit lại cùng receipt giữ nguyên state. Thay slot, sửa mức cường hóa hoặc bật bảo vệ sau preview đều bị từ chối trước commit. Đây là hành động manual, không nằm trong tập đề xuất Quick/AUTO.

`enhanceQuick` và `refineQuick` dùng số lần thử yêu cầu trong 1–100, không giới hạn số lần thử bằng số cấp còn thiếu. Ví dụ +48 với 5 lần thất bại vẫn thử đúng 5 lần, không dừng nhầm sau 2. Đạt +50/25★ hoặc thiếu tài nguyên thì dừng; gọi khi đã tối đa bị từ chối. Toàn bộ debit lò rèn dùng `take`, và `protectedStack` chặn nguyên liệu khóa/yêu thích/được bảo vệ trước khi trừ tiền.

### Mười hai chính kinh

Chuỗi không vòng: Phế → Đại Trường → Vị → Tỳ → Tâm → Tiểu Trường → Bàng Quang → Thận → Tâm Bào → Tam Tiêu → Đởm → Can. ID là `main_*`, không dùng lại8ID kỳ mạch. Mỗi mạch tối đa3 tầng; stage lần lượt1,1,5,5,9,9,13,13,17,17,21,21; cần mạch trước mở ít nhất1 tầng.

Chi phí cơ sở `5+4*currentLevel+2*depth`LT, đi qua difficulty `chargeCost` hiện hữu; `1+floor(depth/3)` channelEssence và1channelPill nếu không có hiệu ứng chuẩn bị. Không có một đường action thứ hai dành riêng cho AUTO. Bonus thống nhất qua `dao-rules.sources`, không nhân thêm tại UI hoặc modifier ledger.

### Chương truyện

Module `game/master/story.js` dùng registry hữu hạn thay cho giới hạn 44 khóa:

- `LEGACY_STORY_QUESTS`: 44 record V3.1 giữ nguyên ID, mục tiêu, prerequisite và thưởng. `STORY_QUESTS`: 60 main; `SIDE_QUESTS`: 22 side; `ALL_STORY_QUESTS`: 82 nhiệm vụ. Số khóa và FK được kiểm theo registry đang có, không mở nhận ID tùy ý.
- `STORY_CHAPTERS` khai báo `endingQuestId` và `legacyEndingQuestId`. Chương 0 hiện kết tại `v31.quest.00.20`; 10 chương chưa mở rộng vẫn khai báo endpoint `.04` trong metadata.
- `storyProgress(c, {kind}={})`: đọc thuần, mặc định trả cả 82 nhiệm vụ cùng progress/unlocked/claimed/ready/chapterEnding; không khởi tạo hoặc di chuyển state, không trả thưởng.
- `reconcileStory(c, now)`: cập nhật sự kiện vùng/trận đã commit; chỉ chiến thắng và entry đã defeated được tính. Receipt/serial đã tiêu không được dùng lại khi mở quest kế tiếp. Boss flag lịch sử chỉ áp dụng cho 11 mục tiêu boss legacy; boss mới cần trận thắng mới.
- `claimStoryQuest(c, id, now)`: kiểm catalog, prerequisite, stage và progress; claim cùng tiền thưởng trong action transaction. Claim lặp là no-op; không có payout khi đọc UI, hội thoại hoặc reconcile.
- `storyChapterComplete(c, realm)`: dùng endpoint metadata và quyền hoàn thành đã lưu. `battleUnlockStatus` gọi cùng hợp đồng; không tự ghép đuôi `.04`. Quy mô trận đã mở được giữ.
- `storyNpcProgress(c)`: đọc thuần NPC, `available` và `met`. `talkStoryNpc` yêu cầu đúng vùng/stage, ngoài trận/phiên săn; ghi cuộc gặp và hoàn thành các mục tiêu thoại đang mở. Thoại đọc lại và bỏ qua không tự cấp linh thạch.
- `deliverStoryQuest`: giao đủ số lượng của một mục tiêu `itemDelivered`, đi qua `protectedStack`, favorite và `trades.take`; cập nhật lô phẩm chất/marks theo hợp đồng kho hiện hữu. Thiếu/khóa/sai vùng bị từ chối trước commit. Giao lại mục tiêu đã giao không trừ lần hai; nhận thưởng là thao tác riêng.

`saveVersion=8` và `DATABASE_VERSION=3` không đổi. **Riêng state truyện tăng từ version1 lên version2** để reader baseline `783f1c8` có thể nhận diện dữ liệu tương lai và từ chối an toàn; reader Beta đang chạy chưa được kiểm thử trong lượt này. State2 bổ sung `completedChapters: {realm: endingQuestId}` và `npcs: {npcId: true}`; progress/claimed/lastReceipt/lastFightNumber vẫn giữ ý nghĩa cũ. Reader mới chấp nhận v1/v2; phiên bản truyện tương lai bị `NewerSave` chặn, không phục hồi nhầm backup cũ.

Khi mutation hợp lệ đầu tiên chuyển v1 sang v2, các `.04` đã claim **trước** thao tác được ghi lại thành quyền hoàn thành. Không tự cấp tiến độ hoặc thưởng cho quest mới. Một v1 chưa claim `.00.04` rồi claim nó sau bản vá không nhận nhầm quyền kết chương0. ID/prerequisite của44record cũ không đổi; gate truy cập tuyến mới được tách khỏi lịch sử claim. Unknown extension keys được giữ nguyên; presentation và claim lặp không làm migration.

Thưởng main cũ2450LT giữ nguyên; 16main mới thêm170LT. 22 side có ngân sách riêng 352LT; tổng82quest là2972LT (phần mới522LT); không cộng phần thưởng từ thoại hoặc giao vật phẩm. `mq_1..mq_9`, daily/weekly và cờ claim legacy tiếp tục dùng namespace riêng. Mỗi quest chỉ thưởng một lần, không reset hoặc alias để phát lại.

Đây là hợp đồng tiến độ và thưởng, chưa phải kết luận cân bằng toàn game. Mọi vật liệu/địch dùng ID runtime có thật; không thêm vùng, cảnh giới, tài nguyên hay hệ hộ tống độc lập. Các nhiệm vụ phụ hộ tống được cụ thể hóa thành xử lý địch cản đường theo mô tả nội dung.

## Giao diện và điều phối

`master/progression.js` xuất `progressionCandidates(c)` thuần, trả `{actionId,op,targetId}` cho thú/khôi/trận/pháp bảo/chiến linh đang kích hoạt và các mạch đủ gate. Không chép lại giá, không tiêu tài nguyên, không kích RNG, không tạo state. Shared action engine dry-run trên clone bằng handler thật, rồi kiểm revision/reserve/receipt khi commit.

Tập đề xuất không có fusion, rarity, tier, breakthrough, chuyển cường hóa, nạp/sửa hoặc hành động phá hủy. Các thao tác này có thể được người chơi gọi rõ ràng qua control phù hợp; không thêm vào AUTO mặc định.

Root tích hợp cần phản ánh các nhãn:20mạch gồm12chính+8kỳ; Chu Thiên là8kỳ mạch; pet.realmLabel lấy unlock gate; năng lượng/độ bền/hồn lực hiển thị trước hành động liên quan. Không đưa trạng thái kỹ thuật package/commit vào luồng người chơi.

## Bằng chứng và giới hạn

Lệnh đã chạy trong lane:

```sh
node --test tests/master-progression.test.js tests/dao.test.js tests/bag.test.js
```

Kết quả:34testsPASS,0FAIL,0SKIPPED với Nodev24.24.0. Trong đó20test của lane kiểm ms partition, cap/resource/owner, khóa vật liệu, chi sửa/nạp, DAG20mạch, bonus8legacy, chuyển cường hóa, bảo vệpreset, FK44quest, đọcUIthuần, receipt và claimretry, bosslegacy, budget2450, reachability11chương,10tôngmôn, savev8 vàqualitylots. Có một bài integration dùng trận đánh thật qua `startBattle`/`advance` để chứng minh hook nhiệm vụ.

Không dùng sốtest này thay CI toàn bộ hoặc QA browser. Một lần chạy regression sớm phát hiện baseline UI thiếu export `breakthroughGuide`; lane đã báo root sửa. Test `dao.test.js` cập nhật expectation8→20 duy nhất theo R14, không xóa/skip kiểm tra. Nguồn kiểm tại thời điểm thử là working tree đang tích hợp; cần gắn CI với SHA cuối cùng trước Preview/phát hành.

Sau khi bổ sung UI chuyển cường hóa và sửa Quick gần trần, lệnh `node --test tests/master-equipment-ui.test.js tests/master-progression.test.js tests/v049-expansion.test.js` đạt **31 PASS, 0 FAIL, 0 SKIPPED**. Sáu test mới kiểm số lần thử, cap, quality/mark debit, material locks/favorite, preview thuần, receipt, đổi slot và quote stale. Các lượt có test trùng nhau; không cộng 34 và 31 thành số test duy nhất.

`qa/master-browser.mjs --serve --render-only` chạy Node render/HTTP trên server con của cùng tiến trình, đạt 50 kiểm tra: 19 trang, các phân mục đồng hành/hệ thống/đạo, 5 nút điều hướng, render không sửa save, import game/UI và HTTP asset. Chi tiết hash và số file trong `UI_RENDER_QA.json`. Đã sửa màu log còn `undefined` và reconcile quest vào thôn trước khi ghi nhân vật mới. Đây không phải bằng chứng layout hoặc tương tác trình duyệt.

Browser vẫn bị chặn: Playwright có thư viện nhưng không có binary; chromium wrapper trỏ tới file không tồn tại; CDN chuẩn trả HTTP 403. `BROWSER_QA.json` ghi `BLOCKED_BROWSER_RUNTIME`, 0 kiểm tra browser được thực thi. Các viewport 360/390/768/1366, keyboard, console, IndexedDB thực và PWA cần chạy trên môi trường có browser; script sẵn để chạy lại tại source cuối.
