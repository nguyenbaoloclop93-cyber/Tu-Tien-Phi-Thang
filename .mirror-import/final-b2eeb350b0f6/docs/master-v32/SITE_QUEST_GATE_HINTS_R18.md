# R18 — Gợi ý điều kiện mở nhiệm vụ hiện hữu

## Boundary và trạng thái

Batch `SITE-QUEST-GATE-HINTS-01` bổ sung phần trình bày còn thiếu của
`R4-12-06`, trên base `a12fddef03231e99e0352c4d6c0d7a9f6c688371`. Source
audit ban đầu là `POST_R16_CONTENT_CONTRACT_AUDIT.md/json` tại `d955a89`;
exact contract được giữ trong `evidence/R4_SEMANTIC_11_20_R3.json`.

Hợp đồng có phần prerequisites, stage, area, flags và bảo lưu quyền cũ.
Owner hiện tại chỉ định nghĩa stage, prerequisite và chính sách kết chương.
Catalog chưa có mapping unlock flag/area tổng quát. Vì vậy trạng thái đầy
đủ của **R4-12-06 vẫn PARTIAL**; batch này không dựng flag, điều kiện vị trí,
quest ID hay entitlement mới để lấp chỗ thiếu. Không đánh DONE toàn bộ 400 mục.

## Thay đổi sản phẩm

`dist/ui/quest-gate-hints.js` tìm tối đa một mục còn khóa cho mỗi loại được
yêu cầu: mốc hành trình, chính tuyến Sơn Hà và nhiệm vụ giúp dân. Hai view
gắn đúng ba vị trí này; campaign dùng chương đang chọn. Đây là gợi ý kế
tiếp có giới hạn, không phải toàn bộ đồ thị nhiệm vụ bị khóa. Năm chuỗi phụ
song song vẫn do owner hiện tại quản lý.

Mỗi thẻ hiện tên nhiệm vụ và các điều kiện thực còn thiếu bằng nhãn ngắn:
cảnh giới/phase từ `STAGES`, tên nhiệm vụ trước từ catalog, hoặc tên mốc kết
chương chính tuyến từ metadata chương. Thẻ bị khóa không có nút claim,
visit, pin hoặc link thực thi. Các mục đang mở và lý do chưa đủ vật tư/dự
trữ vẫn dùng UI/owner cũ. Chưa khởi tạo journal thì view giữ CTA đang có,
không gọi ensure/reconcile để tạo dữ liệu từ một lần đọc.

Nguồn quyết định quyền vẫn là `storyProgress(...).unlocked` và
`campaignProgress(...).unlocked`. Projection chỉ giải thích những điều
kiện đã có trong source; nếu owner tương lai có predicate chưa biết mà
không tìm được deficit hiện hữu, nó không tự sáng tác lời giải thích.
Các view chuyển trực tiếp progress rows vừa đọc để tránh tính lại owner.
Nếu nhiệm vụ trước đã có thẻ đang mở trong cùng panel, chip ghi “Hoàn thành
nhiệm vụ đang mở ở trên.” để tên truyện chuẩn chỉ xuất hiện một lần. ID
chính xác vẫn có trong `data-quest-prerequisite`; projection vẫn giữ nguyên
tên đầy đủ. Khi chưa có thẻ của nhiệm vụ trước trong panel, chip tiếp tục
ghi tên chuẩn. Đây chỉ là cách trình bày theo ngữ cảnh.

| Điều kiện | Owner hiện tại được tôn trọng |
| --- | --- |
| Campaign stage | `c.stage >= q.realmGate` |
| Campaign prerequisite | `campaignClaimed(c,q.prerequisite)`, gồm cả legacy story receipt và campaign receipt |
| Story stage | `c.stage >= q.legacyMinStage` |
| Story prerequisite | Receipt trong `missions.story.claimed` |
| Mốc đầu chương sau | `storyChapterComplete(c,realm-1)` theo đúng version/proof policy; không thay bằng chỉ `canonicalChapterComplete` |
| Quyền cũ | v1 `.04` đã nhận và v2 proof lưu `.04` tiếp tục được công nhận; đọc không nâng version |

`q.areaId` và `targetId` mô tả mục tiêu/địa điểm hiện có, không trở thành
unlock predicate mới. Lý do khóa vật tư, favorite và reserve của delivery
là readiness, không bị đổi thành điều kiện mở nhiệm vụ.

## Bằng chứng Node đã chạy

- **50/50 PASS**, gồm 8 kiểm thử consumer/controller mới, 2 fixture
  preflight mới và các regression campaign, story endpoints, quest pins,
  NPC notebook. Raw TAP: `evidence/r18/QUEST_GATE_HINTS_NODE.tap`.
- Full Node của root tại `7a866cc` sau tích hợp phát hiện 22 lỗi title-once:
  chip lặp tên nhiệm vụ đang có thẻ, ở cả story và campaign của 11 chương.
  Bản sửa chỉ đổi cách trình bày tham chiếu như trên. Tất cả 11 bộ kiểm thử
  truyện và helper cũ giữ nguyên. Lần chạy cụ thể sau sửa: **77/77 PASS**
  trên 13 file, bao gồm 22 ca từng lỗi và 11 kiểm thử mới. Raw TAP bổ sung:
  `evidence/r18/QUEST_GATE_AUTHORED_TITLE_REGRESSION.tap`. Không thay bằng
  assertion yếu hơn để né hợp đồng mỗi tiêu đề chỉ xuất hiện một lần.
- Syntax PASS cho 6 file JS mới/thay đổi; staged diff check PASS.
- Fresh first quest được claim qua `siteMasterControls`: deficit của mục
  thứ hai biến mất, mục còn khóa kế tiếp không có action.
- Fixture strict-valid có 19 receipt lịch sử rồi claim mốc 20 qua
  `campaignControls`: chapter proof xuất hiện, điều kiện chương sau biến
  mất, thưởng đúng một lần và replay không đổi current character.
- v2 mới có 4 mốc legacy vẫn thiếu `.20`; v1/v2 giữ quyền `.04` không bị đòi
  lại kết chương. Legacy ở stage 0 chỉ còn thiếu stage 1.
- Render trên dữ liệu frozen không tạo root, đổi metadata/RNG/tài nguyên
  hoặc upgrade policy. Delivery readiness và unknown metadata giữ nguyên.
- So sánh `dist/game` và 8 owner/catalog source hashes với base: không đổi.
  Tất cả logic gameplay/schema/quest cost/reward vẫn thuộc owner ban đầu.

Test lịch sử 19 receipt và các variant v1/v2 là fixture **provisioned** để
cô lập điều kiện hiển thị; không chứng nhận chúng được kiếm tự nhiên. Bằng
chứng natural 220/330 ở batch khác vẫn độc lập. Một assertion đầu tiên đã
bị sửa phạm vi: visit đến cùng vùng có thể thuộc nhiệm vụ đang mở khác;
assertion cuối kiểm không có action **bên trong thẻ bị khóa**.

## Browser handoff — PENDING tại commit này

`qa/r18-quest-gates-browser.js` xuất:

```js
R18_QUEST_GATES_GROUP_COUNT // 3
runR18QuestGatesBrowserGroups({
  cfg, check, assert, equal, wait,
  s, e, statsModule, settlement, rpc
})
```

Root gắn helper vào dashboard run-lease hiện hữu, route QA và metadata
hash của helper, cộng đúng 3 group. Không cần server/browser riêng.
`qa-render.html` dùng CSS thật; frame border 0 và assertion
`documentElement.clientWidth === 320/375` xác nhận đúng chiều rộng đo.
Independent source review của asset agent trên commit `90258952` không
thấy P1. QA follow-up chờ document hoàn tất và mọi linked stylesheet đã
có sheet trước khi đo, vì cùng frame còn chứa campaign/NPC layout. Runtime
không đổi; review không chạy browser.

| Nhóm | Bằng chứng sẽ thu khi chạy browser |
| --- | --- |
| First claim | Fresh synthetic slot không có quest claim grant; actual button→story controller→settleSlot; một reward; hint thứ hai biến mất; locked claim bị từ chối bằng đúng thông báo owner; full envelope trước/sau các lần đọc giữ nguyên |
| Claim thứ 20 | Fixture stage 1 và 19 receipt đã khai báo; actual button→campaign controller→settleSlot tạo proof `.20`; next chapter unlock; replay giữ current nhưng revision tăng 1, không gọi đó là storage no-write |
| Legacy read | v1, v2 retained, legacy thiếustage và v2 thiếucanonical proof được đọc/render/reload; không settle/claim trong nhóm này; version và cả current/backup/revision giữ nguyên, peer document đọc cùng envelope |

Mỗi nhóm kiểm actual DOM ở 320/375 CSS px: tên và từng chip khớp projection,
không clip/tràn ngang và không có action trên thẻ bị khóa. Layout là các mẫu
đầu chương đang nêu, không chứng nhận mọi chuỗi văn bản của 550 nhiệm vụ
trên thiết bị vật lý. Browser helper lấy nút từ DOM rồi gọi controller bằng code; không
tuyên bố trusted pointer hoặc full-app navigation. Read-only ở đây là
consumer không có mutation trong khoảng đo, không phải chứng nhận quyền
session/lease. Root giữ các gate IndexedDB/lease chung riêng.
Helper đối chiếu text ngữ cảnh với thẻ nhiệm vụ đang mở thực sự trong DOM,
kiểm ID prerequisite giữ nguyên và ghi cả deficit chuẩn lẫn text đã hiển
thị vào evidence. Không yêu cầu text chuẩn lặp lại trong chip khi tiêu đề
đã hiện ở thẻ bên trên.

Native app recipe: trên prefix, tài khoản và slot QA riêng, mở Hành trình
và Sơn Hà. Đối chiếu chip thiếu nhiệm vụ trước; claim mốc đầu đã ready rồi
xác nhận hint cũ biến mất. Ở fixture 19, claim mốc 20 và đọc chương sau.
Với import legacy v1/v2, đọc hint sau settlement bình thường của app; đối
chiếu envelope **sau** settlement rồi thao tác đọc. Không gán write của
settlement thành write của notebook hoặc gate hint. Ghi riêng actual click,
layout, screenshot và source SHA của bản tích hợp.

Worktree này không chạy full suite, Worker, browser, build/release/cache,
push remote hoặc sửa main/Beta/STABLE. Save V8, DB3, OPT6 và dữ liệu người chơi
được giữ nguyên.
