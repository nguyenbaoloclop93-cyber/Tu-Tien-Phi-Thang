# Tu Tiên Phi Thăng — bản vá R17, lô 01–03

**Trạng thái: bản vá local đã kiểm thử, chờ người dùng phê duyệt diff. Chưa commit, push hoặc phát hành.**

Ngày: 11/12/2026, giờ Việt Nam. Nhánh nguồn: `development/master-v32-parallel`.

BASE_SHA và HEAD GitHub đã kiểm lại: `783f1c89a9573d199acda247ab352e025121b693`. Đã dựng snapshot riêng và đối chiếu đủ 203 Git blob; không sửa các working tree cũ có thay đổi chưa commit. Candidate chưa có commit SHA. Kết quả kiểm thử gắn với bản vá và hash runtime, không gán vào commit nền.

Runtime SHA-256: `4c057abc3e471ebca80ce50b914062fadcb74c1592f874074f5c2f409fd15c0d` — 103 file dưới `dist`, theo quy tắc hash ghi trong `R17_QA.json`. Manifest shell có 100 entry, không có hash lỗi thời.

## 1. Kết quả và phạm vi

| Nội dung | Trước bản vá | Candidate | Mục tiêu | Còn lại |
|---|---:|---:|---:|---:|
| Nhiệm vụ chính R17 | 44 | 60 | 220 | 160 |
| Nhiệm vụ phụ R17 | 0 | 22 | 330 | 308 |
| NPC có registry và tương tác R17 | 0 | 11 | 200 | 189 |
| Chương | 11 | 11 | 11 | 0 |

Các số trên chỉ đếm record có handler thực. 9 nhiệm vụ chính tuyến legacy, daily/weekly, thương nhân hiện hữu và biến thể phẩm chất không được cộng vào mục tiêu R17. Chưa hoàn thành toàn bộ 220/330/200.

### Lô 01 — sửa hợp đồng tiến độ

Validator lấy số lượng và ID hợp lệ từ catalog tương ứng, thay số 44 cố định. Nó vẫn từ chối ID lạ, số tiến độ ngoài miền, claim thiếu prerequisite và completion không có bằng chứng.

`STORY_CHAPTERS` trở thành nguồn chung cho điều kiện kết chương, điều kiện mở quy mô chiến trận và nhãn UI. Chương đầu mới kết tại `v31.quest.00.20`; `.00.04` là mốc giữa chương. Các chương 1–10 chưa mở rộng vẫn có endpoint `.04` được khai báo trong metadata. `battle-unlocks.js` không còn tự ghép hậu tố `.04`.

### Lô 02 — hoàn thiện chương đầu thành 20 main

Giữ 44 record V3.1; bổ sung `v31.quest.00.05` đến `v31.quest.00.20`. Tuyến mới theo Hứa An Nhiên giải ngọc giản, sửa đường nước và ruộng thuốc, ngăn Sơn Trư tái chiếm, giữ phong ấn rồi chỉ đường tới Hắc Phong Lâm.

16 nhiệm vụ mới gồm 4 đoạn thoại theo tiến độ, 4 mục tiêu hạ địch thường, 6 mục tiêu giao vật liệu, 1 boss cần trận thắng mới và 1 kết chương. Mọi mục tiêu dùng vùng, địch, vật phẩm đã có. Vật liệu chương đầu có nguồn ngay ở stage0: Da Lang từ Thanh Lang, Mộc Tâm từ Điền Thử, Linh thảo từ Thanh Lang; không buộc sang rừng trước khi kết chương.

### Lô 03 — 22 side pilot và 11 NPC

Giữ nguyên ID, vùng, realm, prerequisite và objective của cả 22 side pilot: `v32.side.00.1`/`.2` đến `v32.side.10.1`/`.2`. Hậu tố một chữ số được giữ nguyên. Những mục tiêu thu thập có thao tác giao vật phẩm thật; nhiệm vụ cứu người/hộ tống được cụ thể hóa thành hạ địch cản đường, kèm mô tả NPC. Đây chưa phải hệ thống hộ tống thời gian thực.

11 NPC nguyên bản có tên, vai trò, vùng, gate và lời thoại. UI có trò chuyện, bỏ qua thoại, đọc lại lời thoại và xem các đoạn truyện đã qua. Hành động `story.talk` và `story.deliver` đi qua shared action transaction; chỉ thao tác claim mới trao linh thạch. Không thêm NPC portrait, thử thách thế giới, vùng hoặc cảnh giới.

## 2. Bảo toàn save và tiến độ

**`saveVersion = 8` và `DATABASE_VERSION = 3` giữ nguyên. Riêng `missions.story.version` tăng 1 → 2.**

| Trường hợp | Hành vi |
|---|---|
| Save v1 đã claim `.04` trước bản vá | Lần mutation hợp lệ đầu tiên lưu quyền hoàn thành cũ; chương/nội dung và quy mô trận đã mở tiếp tục khả dụng. |
| Save v1 chưa claim `.00.04`, rồi claim sau bản vá | Chụp quyền cũ trước claim; `.04` không bị cấp nhầm quyền kết chương mới. |
| Nhân vật mới | Kết chương đầu tại `.20`; gate sang chương kế tiếp dùng cùng hợp đồng completion. |
| Quest mới | Không tự cấp progress, claim hay thưởng khi đọc/migrate. |
| Đọc UI, xem thoại, preview | Không khởi tạo hoặc migrate state, không trả thưởng. |
| Claim/delivery lặp hoặc retry sau reload | Không trả thưởng/trừ vật phẩm lần hai. |
| Unknown extension thông thường | Giữ nguyên qua migration. |
| Extension v1 trùng tên `completedChapters` hoặc `npcs` nhưng không tương thích | Từ chối mutation trước khi ghi; dữ liệu gốc giữ nguyên. |
| Story version tương lai | `NewerSave`, không fallback sang backup cũ. |

44 ID main cũ, toàn bộ field mục tiêu/prerequisite/goal/reward của chúng, `mq_1..mq_9`, daily/weekly và các cờ claim độc lập được giữ. Test fixture cố định theo SHA kiểm tra từng field cũ.

State2 bổ sung `completedChapters` (realm → ID endpoint đã hoàn thành) và `npcs` (NPC đã gặp). Quyền đã ghi có bằng chứng claim và được giữ qua các lô mở rộng tiếp theo. Gate truy cập mới tách khỏi prerequisite lịch sử để không làm save đã đi sang chương sau thành vô hiệu.

Thử bằng reader baseline `783f1c8`: candidate story2 bị từ chối bằng `NewerSave`, không fallback, raw và backup không đổi. **Chưa thử reader của Beta đang triển khai.** Không có thao tác đọc/ghi save người chơi thật; Beta, main và STABLE không được cập nhật trong lượt này.

## 3. Thưởng, giao vật liệu và receipt

| Khoản thưởng hữu hạn | Linh thạch |
|---|---:|
| 44 main cũ, giữ nguyên | 2.450 |
| 16 main thêm | 170 |
| 22 side | 352 |
| Tổng 82 quest | 2.972 |

Phần mới bổ sung tối đa **522 LT cho mỗi save**. Talk, replay, skip và giao vật liệu không tự trả linh thạch. Vật phẩm giao được kiểm tra đủ số lượng, đúng vùng và trạng thái ngoài trận/phiên săn; item khóa/yêu thích/được bảo vệ bị từ chối. Debit dùng `trades.take()` trên bản sao trước commit, giữ các quality lot và pill mark khác trong túi. Các delivery target hiện tại là vật liệu legacy; kiểm thử không giả định chúng có phẩm chất mới.

Boss flag lịch sử vẫn phục vụ 11 boss quest legacy. Boss mới `.00.16` cần một trận thắng mới sau khi quest được mở. Receipt/serial bị tiêu trước khi claim prerequisite mở quest kế tiếp; trận thua, enemy chưa defeated hoặc receipt đã dùng không tăng tiến độ mới.

## 4. Diff theo nhóm file

| File/nhóm | Thay đổi |
|---|---|
| `dist/game/master/story.js` | Catalog mở rộng, state2, completion, validation, receipt, talk/delivery và bảo toàn quyền cũ. |
| `dist/game/master/story-content.js` | Dữ liệu 16 main, 22 side, 11 NPC cùng lời thoại. |
| `dist/game/master/battle-unlocks.js` | Dùng completion metadata chung. |
| `dist/game/master/actions.js` | Thêm `story.talk`/`story.deliver` vào shared action engine. |
| `dist/game/storage.js` | Chấp nhận story1/2; guard phiên bản tương lai theo `STORY_STATE_VERSION`. Không đổi DB/save version. |
| `dist/ui/master-views.js` | Phân biệt chính/phụ, NPC và hand-in; nhãn kết chương đúng endpoint; skip/replay thoại. |
| 3 test cũ | Cập nhật số lượng có căn cứ, fixture future3, fixture battle đúng schema; giữ assertions cũ. |
| 2 test R17/UI mới và fixture44record | 29 kiểm thử mới; pin dữ liệu lịch sử theo SHA. |
| `scripts/master-package-inventory.mjs` và hồ sơ sinh lại | Đếm main/side/NPC thật, cập nhật phần thiếu và nguồn evidence. |
| `dist/sw.js`, `dist/asset-manifest.json` | Sinh lại cache/manifest theo byte thực để gồm module mới. |
| Hồ sơ R17/tiến trình/Node render | Hợp đồng, giới hạn, kết quả QA và lộ trình các lô. |

Các đoạn diff trọng yếu:

```diff
- if(Object.keys(s.progress).length>44||Object.keys(s.claimed).length>44)return false;
+ const catalog=s.version===1?LEGACY_QUESTS:QUESTS,capacity=Object.keys(catalog).length;
+ if(Object.keys(s.progress).length>capacity||Object.keys(s.claimed).length>capacity)return false;
```

```diff
- const ... questId='v31.quest.'+...+'.04';
- ... chapter:c.missions?.story?.claimed?.[questId]===true;
+ const ... questId=STORY_CHAPTERS[chapterRealm].endingQuestId;
+ ... chapter:storyChapterComplete(c,chapterRealm);
```

Đoạn trên rút gọn để giải thích thay đổi. File `.patch` trong bộ bàn giao chứa diff đầy đủ, dùng được với `git apply`.

## 5. Bằng chứng QA

| Kiểm tra | Kết quả |
|---|---|
| Baseline 3 bộ liên quan | 48/48 PASS |
| Tái hiện trước sửa | 2 lỗi đúng dự kiến: 44 khác60 và `.04` kết chương sớm |
| Candidate focused | 77/77 PASS =48 test liên quan +22 R17 +7 UI |
| `npm test` | **226/226 PASS; 0 FAIL, 0 SKIPPED** |
| `npm run lint` | PASS — cú pháp và import trên117file |
| `npm run build` | PASS —103asset được biên dịch |
| `npm run build:preview` | PASS — chỉ build cục bộ |
| `node qa/master-browser.mjs --serve --render-only` | **50/50 PASS** |
| Reader baseline với story2 | 3/3 kiểm tra PASS |

77 focused là tập con của226, không cộng thành303. 50 Node render/HTTP là nhóm kiểm tra riêng, không phải50 bài browser. Node local v24.24.0; workflow hiện ghi Node22, nên local PASS chưa thay CI đúng commit sau phê duyệt.

Reachability82mục tiêu dùng fixture cấp tài nguyên và receipt mô phỏng hợp lệ. Kết quả chứng minh DAG/hợp đồng thao tác/retry/save round-trip; chưa chứng minh thời lượng tự kiếm vật liệu hoặc cân bằng kinh tế dài hạn.

Môi trường có package Playwright nhưng thiếu binary Chromium: wrapper `/usr/bin/chromium` trỏ tới `/usr/lib/chromium/chromium` không tồn tại; executable Playwright cũng không có. Không chạy lại tải browser hoặc cài dịch vụ. Layout, keyboard, mobile thật, IndexedDB thật, nhiều tab/crash và PWA upgrade/cold-start chưa được xác nhận cho candidate.

## 6. Các lô tiếp theo tới 220/330/200

| Lô tiếp theo | Main thêm | Side thêm | NPC thêm | Kết quả tích lũy |
|---|---:|---:|---:|---|
| Mở rộng side/NPC chương0 | 0 | 28 | 18 |60 /50 /29 |
| Mở rộng trọn chương1 | 16 | 28 | 18 |76 /78 /47 |
| Chương2–10, mỗi chương một lô | 16 mỗi chương | 28 mỗi chương | 17 mỗi chương |**220 /330 /200** sau9lô |

Mỗi lô phải có nội dung cụ thể, mục tiêu dùng được, nguồn vật liệu, NPC/thoại, ngân sách, DAG, validation và test tương thích; không kích hoạt record rỗng để đủ số. Chuyển endpoint chương sau từ `.04` lên `.20` phải giữ completion đã lưu. Phần này là lộ trình, chưa có nội dung runtime trong patch hiện tại.

## 7. Cách xem và áp dụng sau phê duyệt

Gói bàn giao có patch đầy đủ, manifest SHA-256, checkpoint và log. Patch đã được kiểm tra áp dụng trên bản sao sạch của BASE_SHA và đối chiếu byte sau áp dụng. Thực hiện các bước sau trong checkout riêng, sau khi người dùng phê duyệt:

```sh
git rev-parse HEAD
git status --short
git apply --check TTPT_R17_783f1c8.patch
git apply TTPT_R17_783f1c8.patch
npm test
npm run lint
npm run build
npm run build:preview
```

Nếu HEAD khác BASE_SHA, đọc diff mới và tích hợp trên bản sao/nhánh phù hợp trước khi áp dụng; không force-push hoặc ghi đè việc song song. Chưa thực hiện lệnh commit/push/deploy. Việc phát hành cần quyền mới phù hợp cùng CI/browser/cân bằng theo phạm vi release; tài liệu này không cấp quyền đó.

## 8. Nguồn đối chiếu

- Repository source: `nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang` tại SHA `783f1c89a9573d199acda247ab352e025121b693`.
- Hai file yêu cầu: `dist/game/master/story.js`, `docs/master-v32/PROGRESSION_IMPLEMENTATION.md` tại SHA trên.
- Bộ đặc tả đã có trong workspace: `master_v32/MASTER_SPEC.md`, `V31_INTEGRATION.md`, `V32_INTEGRATION.md`, `story_v32.csv`, `side_quest_pilot.csv`. Hash và ánh xạ nội dung nằm trong `content-notes.md` của bộ bằng chứng; đây là đặc tả pilot trước, không thay thế việc kiểm source runtime hiện tại.
- Báo cáo máy đọc được: `R17_QA.json`, `UI_RENDER_QA.json`, `RUNTIME_INVENTORY.json`, `PACKAGE_STATUS.json`.

**Điểm dừng theo yêu cầu: chờ phê duyệt diff trước commit, push hoặc phát hành.**
