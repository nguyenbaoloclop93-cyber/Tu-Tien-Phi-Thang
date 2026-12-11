# R18 — tiếp tục nhiệm vụ phụ từ bản lưu đã kiếm được

Batch QA-only cho `SITE-SIDE-QUEST-LIVENESS-01` (`R4-12-04`, `R4-12-20`). Không sửa runtime, gameplay, server, main harness hoặc release metadata. Base worktree: `ca0d4def8a25d46ddcd910dcc30097722324a86b`; game tree `cd338606a5cf6850285ffe618e7f352b1182565e`.

## Nguồn cố định

| Nguồn đã được giữ | SHA-256 của report | SHA-256 của `JSON.stringify(report.character)` |
| --- | --- | --- |
| `evidence/natural-main/COMMAND_PATH_220_REPORT.json` | `61f4f5ce775a2c60f852967333d26fa97c9927b951fe42b669a63b0ec9786d6b` | `0b5692f4200f64e8de54861c1683ca509e66ae7ff1df7afdd89c48b7ce61a9e2` |
| `evidence/world-content/WORLD_CONTENT_REPORT.json` | `1a071220d17fdbe7dc9d507f0d5189a4346c4a4537865bc08fd2c5131353271e` | `f23ce44603ff3f5e2d8e0eaa08b98fcbc04a7d78f1c3f457f2ffc0afd8786257` |

Đây là hai report headless đã có bằng chứng trước batch. Không chạy lại 220/550 nhiệm vụ trong Node hoặc tự tạo nhân vật thay thế. Bản chính tuyến ban đầu có 44 claim story +176 claim campaign main, 0 claim side, 22 thí luyện và 88 NPC. `journey.visits` của bản này có 55 khóa địa điểm, trong đó 22 counter dương và 33 bằng0. Bộ đếm `areas` của helper yêu cầu ID catalog có counter >0, cùng định nghĩa của world report; bản world có đủ55 counter dương. Một số counter của nhiệm vụ phụ đã được tích lũy trong chính tuyến; helper giữ nguyên số đó và đo sáu claim mới.

Server QA của root cung cấp:

```text
/_qa/natural-main-character
/_qa/natural-world-character
```

Mỗi response là `{reportSha256, characterSha256, character}` từ chính `report.character`. Server phải xác minh byte hash của report và character trước khi phục vụ. Browser so khớp cả hai metadata hash với hằng số và tự tính SHA-256 character bằng Web Crypto; strict reader phải giữ nguyên character hash. Node preflight đọc trực tiếp hai file và xác minh full report bytes. Vì browser nhận character, không được ghi rằng browser tự băm toàn bộ report file.

## Helper và cách ghép

```js
export const R18_SIDE_CONTINUATION_GROUP_COUNT = 3;
export async function runR18SideContinuationBrowserGroups({
  cfg, check, assert, equal, wait, s, e, statsModule, settlement, rpc
});
```

File: `qa/r18-side-continuation-browser.js`, chỉ phục vụ qua route QA. Root ghép ba group, bind helper hash và cả hai report hash trong sourceStart/sourceEnd, giữ run lease/runtime prefix/report ACK/first evidence. Không đóng gói helper hay saved report vào runtime.

### Nhóm1: sáu nhiệm vụ phụ đầu

Nhập đúng character từ bản chính tuyến bằng `s.importSlot(JSON.stringify(character))`. Owner nhập tạo UUID mới và archive nguyên source text. So toàn bộ character ngoại trừ ID cấp cao nhất trước khi thực hiện thao tác.

`campaignPanel`, `campaignControls`, `settleSlot` và `editSlot` thật thực hiện `master.quest.00.side.01` đến `.06`. Các lệnh tiến trình mới được lấy từ nút DOM thật, mở ancestor `details`, kiểm nút có kích thước rồi dùng `HTMLElement.click()`. Việc phát lại claim đã nhận gọi controller trực tiếp, được ghi riêng vì nút claim đã biến mất khỏi UI.

Thứ tự dựa trên driver đã giữ `qa/natural-side-continuation.mjs`: nhận claim đầu đã đủ counter; đi đến đường tuần tra; thắng hai trận Sói bằng combat owner; giao `mat01 ×1`; nhận claim thí luyện đã đủ từ chính tuyến; đến di tích và trò chuyện với thư lại. Không cấp tài nguyên, sửa level, HP, mana, RNG, counter, enemy hay cờ claim. Không vô hiệu hóa training/auto của source.

Clock lấy từ character đã nhập. Hai lần settlement chiến đấu dùng `lastAt + 90000`, không dùng `Date.now()` để quay ngược mốc ảo tương lai trong saved path. Node preflight xác nhận hai trận, tổng 180000ms ảo, vật tư giao 3→2, linh thạch 5904→5961; đây không phải thời gian chơi của con người.

Sau mỗi commit, strict reader phải nhận save và 220 cặp claim/progress cùng 11 mốc chương phải còn nguyên. Mobile check đo card của cả sáu claim tại viewport thật 320/375px; chỉ thao tác read/layout nên envelope không đổi. Kết thúc có peer read và export preview. Claim replay thông thường giữ nguyên current nhưng tăng writer revision theo owner hiện tại; không gọi nó là no-write. `settleSlot` trả nguyên kết quả `editSlot` cuối, bao gồm `revision`; report dùng trường public owner đó.

### Nhóm2: rollback thật ở ranh giới IndexedDB

Nhập riêng đúng source main, kiếm ba claim đầu bằng cùng luồng. Ở nhiệm vụ giao nộp `.04`, chỉ inject `QuotaExceededError` trong `IDBObjectStore.add` của đúng operation receipt và đúng imported slot. Source storage đã queue `characters.put` trước điểm này. Ghi nhận callback owner đã thực hiện claim/debit trên draft rồi kiểm:

- Live character chưa nhận draft thất bại; không có thông báo thành công.
- Current, backup, revision và archives giữ nguyên.
- Operation receipt chưa tồn tại.
- Retry cùng operation ID commit đúng một lần, trừ đúng một vật tư và cộng đúng reward; RNG không đổi.
- Replay operation ID qua **`editSlot` trực tiếp** không gọi callback, không đổi envelope hoặc receipt.

Không đặt storage duplicate vào vòng `settleSlot`: storage duplicate cố ý bỏ qua callback, trong khi biến `done` của settlement được đặt trong callback. Hai mức replay được tách rõ để không tạo loop hoặc giả no-write của controller.

Phép duplicate so sánh character envelope và operation receipt; không so sánh lease records, nên không tuyên bố mọi object store đều không có hoạt động ghi. Review độc lập của agent backlog trên `aef0170` không thấy P1 trong sequencing của draft, late abort, live adoption, retry và duplicate; lần review đó không chạy browser.

Quota là lỗi được inject; atomicity được đo trong IndexedDB thật khi root chạy browser. Hook được scope theo slot/operation và khôi phục trong `finally`.

### Nhóm3: lưu trữ bản hoàn tất thế giới

Nhập đúng source world, export, preview, nhập export thành UUID thứ hai và đọc từ peer document. Kiểm toàn character ngoài ID cấp cao nhất, cùng tất cả historical owners/receipt IDs, main220+side330, 110 thí luyện đã hoàn thành và nhận thưởng, 200 NPC và 55 địa điểm.

Nguyên source text được archive ở cả hai lần nhập; historical slot, first imported envelope và archives không đổi. Không gọi settlement hoặc gameplay action trong nhóm này. Các UUID của hai bản nhập được trả trong detail để root có thể chọn bằng UI bình thường khi kiểm tra app tiếp theo.

**Phạm vi nhóm3 chỉ là storage/import/export của bản kiếm được bằng headless. Không có claim 550 nhiệm vụ, 110 trận thí luyện, 200 cuộc hội thoại hoặc 55 lần di chuyển đã được chạy trong browser.**

## Kiểm thử đã thực hiện trước browser

```sh
node --test tests/side-continuation-browser-preflight.test.js tests/site-campaign-receipts.test.js
```

11/11 PASS, gồm 4 preflight mới. Các ca mới kiểm hash/tamper, chạy cùng driver từ exact earned main qua controller/settlement với strict in-memory writer hiện hữu, dừng đúng trước giao nộp, và importCopy world giữ đầy đủ lịch sử. Bảy ca campaign receipt cũ vẫn PASS. Preflight không có DOM hoặc IndexedDB, không chứng minh quota/lease/browser.

Một assertion ban đầu so toàn story object trong lúc hai trận mới diễn ra đã được sửa đúng phạm vi: claim/progress/completedChapters và mọi field story khác giữ nguyên; `lastFightNumber` phải tăng đúng2 và `lastReceipt` phải bằng canonical lastFight receipt mới. Không đổi owner để giữ một counter lịch sử đứng yên.

Raw targeted output: `evidence/r18/SIDE_CONTINUATION_PREFLIGHT.tap`. File `R18_SIDE_CONTINUATION_BROWSER_QA.json` giữ source hashes, report bindings và trạng thái. Browser **NOT_RUN** tại commit helper; source review/syntax/Node không nâng trạng thái đó. Root chạy ba group trên exact frozen integration trước khi ghi kết quả hoặc release eligible.

## Hiệu chỉnh phép đo viewport sau lượt tích hợp đầu

Lượt browser `3dbd6824e2bd3797`, nguồn `b37e1c3e3dfbd8ebc0cb626a4db70b2620f194ae`, có 146/153 nhóm PASS. Nhóm continuation đầu dừng tại assertion `clientWidth === requestedWidth`; nhóm late-abort/retry và nhóm import/export world đã PASS trong chính lượt đó. Báo cáo gốc được giữ nguyên tại `evidence/r18/R18_FIRST_BROWSER_QA.json`, SHA-256 `ce4ef54fda07472a36085a231f4b133848eabf0ec4d3d39557e182b852de442f`. Đây không phải kết quả của helper đã hiệu chỉnh.

Helper mới xác nhận viewport bằng `frame.contentWindow.innerWidth === requestedWidth`, rồi dùng `documentElement.clientWidth` cho biên tràn/cắt nội dung. Mỗi card ghi `innerWidth`, `documentClientWidth`, `documentWidth` và `scrollbarWidth`; lỗi chứa cả ID quest và kích thước phần tử. Thanh cuộn, CSS ứng dụng, saved inputs, luồng sáu claim và hai nhóm storage giữ nguyên. Root đã quan sát chênh lệch 15px ở frame retained; lượt browser tiếp theo cần đo trực tiếp frame continuation để xác nhận nguyên nhân. Giữ ba group và trạng thái helper hiệu chỉnh **RERUN_PENDING**; chỉ syntax/diff được kiểm tra trong follow-up này, không chạy lại Node suite hoặc browser ở worktree riêng.
