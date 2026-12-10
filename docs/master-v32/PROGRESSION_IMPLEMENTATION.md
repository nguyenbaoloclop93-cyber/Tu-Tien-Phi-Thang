# Master V3.2 — triển khai tiến trình, đồng hành và chương truyện

## Nguồn và phạm vi

Lane này triển khai từ nguồn recovery `7db9ea91d49ef0a222690a77093af7d716eb280b`, theo MASTER_SPEC V3.0 và các hiệu chỉnh V3.1/V3.2. Quyền triển khai mới của người dùng cho phép viết và tích hợp mã; các trạng thái DESIGN_ONLY trước đó không được dùng để nhận là đã có runtime. Các con số catalog mục tiêu vẫn phải phân biệt với record đã chạy được.

Đây là bằng chứng tại working tree tích hợp. SHA cuối cùng, CI, UI, Preview và gate phát hành do checkpoint tích hợp ghi sau khi đóng băng nguồn. Tài liệu này không chứng nhận Beta hoặc mọi điều kiện nghiệm thu của 20 gói.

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
| R17 Cốt truyện/đồ giám | 44 quest chính thuộc 11 chương, dùng ID V3.1, mục tiêu vùng/địch/boss có trong source. DAG, nhận thưởng một lần, receipt/serial chiến đấu, tôn trọng boss legacy. Giữ `mq_1..mq_9`, daily/weekly và claimed flags độc lập. | Chưa đạt 220 chính/330 phụ/200 NPC. Đoạn hội thoại đầy đủ, side quest và thử thách chưa triển khai. |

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

Module `game/master/story.js` cung cấp:

- `storyProgress(c)`: chỉ đọc, trả44record với progress/unlocked/claimed/ready; không tự khởi tạo hoặc trả thưởng.
- `reconcileStory(c, now)`: gọi sau thay vùng hoặc kết quả trận. Hook `trackMission('wins')` đã dùng lastFight do combat vừa ghi. Root UI/engine gọi khi đổi vùng/khởi tạo nhân vật.
- `claimStoryQuest(c, id, now)`: kiểm catalog, DAG, stage và progress; đánh dấu claim cùng tăng stones; lặp lại trả `{claimed:false,rewardStones:0}`.
- `storyChapterComplete(c, realm)`: xem claim quest `.04` của chương, phục vụ milestone combat.
- `validStory(state)`: version1, miền tiến độ/ID, claim đã hoàn thành và có toàn bộ prerequisite. Unknown extension keys giữ nguyên; version tương lai không bị hạ hoặc ghi đè.

State tùy chọn ở `c.missions.story`: `{version:1,progress,claimed,lastReceipt,lastFightNumber}`. Không chung trường với claimed legacy. `lastFightNumber` đơn điệu cùng `lastReceipt` ngăn cùng trận được đếm lại. Chỉ trận thắng và enemy entry có `defeated:true` đếm; idfocus của trận không được dùng thay danh sách địch đã hạ. Tối đa20entry cho một receipt. Boss flag legacy có thể thỏa mục tiêu sau khi mở prerequisite, không tự tặng tiền.

Quest cuối chương là lựa chọn tiếp diễn sau boss; bấm nhận hoàn tất lựa chọn, không tự mở thế giới mới. Vùng/boss/quest mới không thu hồi quyền nội dung legacy.

Thưởng hữu hạn: các quest vào vùng/hạ địch/hạ boss nhận `10+2*legacyMinStage`LT; kết chương nhận gấp2. Tổng44quest là2450LT cho toàn save, không cấp tu vi, item hoặc tài nguyên qua retry. Đây là ngân sách mới hữu hạn, không thay1580LT của9mqlegacy. Đây chưa phải kết luận cân bằng toàn game.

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
