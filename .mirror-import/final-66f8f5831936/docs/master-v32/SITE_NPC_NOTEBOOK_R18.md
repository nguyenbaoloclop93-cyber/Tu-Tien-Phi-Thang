# R18 — Sổ tay những nhân vật đã trò chuyện

## Phạm vi đã triển khai

Batch `SITE-NPC-SEEN-NOTEBOOK-01` dùng phần có owner thật của `R4-13-19`.
Base runtime là `1711b9eccd8ca3d61c11ad002b70fef5f729cf64`; boundary được
chốt trong `POST_R16_CONTENT_CONTRACT_AUDIT.md/json` tại commit `d955a89`.
Exact contract đã giữ ở `evidence/R4_SEMANTIC_11_20_R3.json` yêu cầu seen từ
interaction, không grant khi render và chỉ lộ thông tin đã biết. Mapping
biography flags rộng hơn chưa được tác giả định nghĩa; batch này không
tuyên bố hoàn tất phần đó hoặc toàn bộ 400 mục.

`dist/ui/npc-notebook.js` đọc đúng **own**
`missions.campaign.npcs[id] === true` và giải ID qua catalog hiện hữu. Không
khởi tạo campaign, không đặt marker, không tạo quan hệ/thiện cảm/lịch hoạt
động/tiểu sử mới. Tên, vai trò, địa điểm và từng dòng hội thoại được sao từ
catalog đang chạy; mảng thoại trả về là bản sao. Owner `talkToNpc` vẫn là
đường duy nhất của batch này ghi dấu hội thoại.

Sổ tay được gắn trong `campaignPanel` trước nút mở ký sự, nên nhân vật chưa
có campaign thấy một sổ trống mà không phát sinh write. Mỗi trang tối đa
12 thẻ; lọc chỉ có cảnh giới của người đã gặp. Nút lọc/trang có token nhân
vật và chỉ đổi `ctx.npcNotebook`; nút còn sót từ nhân vật khác bị từ chối.
Context không được ghi Save, IndexedDB hay localStorage. Đổi nhân vật và
khởi tạo lại context không mang bộ lọc của người cũ sang người mới. Render
không sửa cả character lẫn context; một context lỗi được giới hạn khi đọc.

Các thẻ tái sử dụng `masterArtThumb`, `master-owner-grid`, `master-filter`
và `master-npc-card`. Hội thoại nằm dưới header chân dung để đủ chiều rộng
trên màn hình nhỏ. Không có CSS, asset, owner, schema, chi phí, reward,
quest ID hoặc điều kiện mở mới. `dist/game` giữ nguyên toàn bộ byte so với
base; hash owner/catalog và các file thay đổi nằm trong
`SITE_NPC_NOTEBOOK_R18_QA.json`.

## Chính sách ảnh hiện hữu

Catalog có 200 NPC. Ba ID có chân dung riêng trong `NPC_PORTRAITS`; 197 ID
còn lại dùng 18 ảnh vai trò đã có trong registry. Thẻ vẫn hiện đúng tên và
vai trò của NPC. Không sinh ảnh mới hay tuyên bố 200 chân dung riêng. Sự
dùng chung này được ghi trong hồ sơ và kết quả QA, không thêm thông báo
triển khai vào mỗi thẻ người chơi. Glyph dự phòng và image lifecycle dùng
module cũ.

## Bằng chứng đã chạy

- 10 kiểm thử mới: 8 ca projection/controller và 2 fixture browser preflight.
- Tổng 53/53 PASS khi chạy cùng các kiểm thử campaign, campaign receipts,
  ba portrait và quest pins. Raw TAP: `evidence/r18/NPC_NOTEBOOK_NODE.tap`.
- `node --check` PASS cho 5 file JS thay đổi/thêm; `git diff --check` PASS.
- Fresh campaign chưa có root vẫn giữ nguyên khi render; một talk hợp lệ
  qua campaign controller mở đúng Kỷ Vọng. Đọc lại và talk lặp không thêm
  tài nguyên hoặc đổi RNG.
- 200 dấu dương của fixture capacity đều do `talkToNpc` ghi. Fixture này
  **có provision stage/location** để thử 17 trang; không phải hành trình
  tự nhiên. Strict reader chấp nhận toàn bộ fixture, không cấp tài nguyên
  hay nhận quest reward khi tạo nó.
- Controller chỉ đọc dùng writer sentinel: lọc/trang không gọi mutate.
  Kiểm malformed/inherited/non-true markers, stale character command,
  giới hạn trang, metadata lạ và strict reload đều có assertion thực.

Chưa chạy browser trong worktree này. Các kết quả trên không chứng nhận
IndexedDB thực, native click, layout mobile hoặc Preview. Browser helper
đã chuẩn bị nhưng trạng thái tại commit bàn giao là **PENDING**.

## Handoff cho dashboard browser đang có

File `qa/r18-npc-notebook-browser.js` xuất:

```js
R18_NPC_NOTEBOOK_GROUP_COUNT // 3
registerR18NpcNotebookChecks({
  cfg, check, assert, equal, wait,
  s, e, statsModule, settlement, rpc
})
```

Root tích hợp helper vào dashboard có run lease hiện hữu, thêm route QA và
hash file helper vào metadata, cộng đúng 3 vào expected count. Không mở
dashboard thứ hai trong cùng prefix. Helper dùng `cfg.base`,
`qa-render.html`, storage/engine/settlement thật và `rpc('raw', {id})` của
document thứ hai. Không thay route app hoặc owner. Nó chờ stylesheet thật
trước khi đo, không dùng mock CSS.

| Nhóm | Các assertion thực khi chạy browser |
| --- | --- |
| Hội thoại và reload | Sổ trống không init DB; nút `campaignInit`/`campaignTalk` từ DOM gọi controller rồi `settleSlot`; đúng một NPC mới; strict read và peer raw đọc lại; chân dung riêng decode; width 320/375; read giữ nguyên envelope; talk lặp không reward/RNG; talk sai gate rollback |
| Capacity chỉ đọc | 200 actual talk markers trong fixture stage/location provisioned; 17 trang không trùng/thiếu ID; tối đa 12 thẻ; filter realm 10 reset page; dùng ảnh vai trò hiện hữu; full envelope/character không đổi, writer calls 0; layout 320/375 được đo ở trang đầu, trang cuối và trang đầu của realm 10 |
| Cách ly nhân vật | Hai slot; nút cũ bị từ chối; sổ nhân vật mới không lộ người của slot cũ; cảnh giới không biết/page ngoài giới hạn bị từ chối; metadata lạ và toàn bộ cả hai envelope giữ nguyên |

Các nút trong helper được lấy từ actual DOM rồi gọi controller bằng code.
Đó là **programmatic rendered-controller proof**, không phải native input
hay full-app click journey. `readonly:true` cùng writer sentinel kiểm
consumer route; không chứng nhận takeover/lease behavior. Kết quả mobile
là chiều rộng CSS của frame thực, không chứng nhận thiết bị vật lý.

Independent source review của asset agent trên commit `0efc1c5` không thấy
P1. QA follow-up giữ nguyên runtime và siết negative cases phải khớp exact
message của owner/consumer, tránh tính một exception không liên quan là
guard PASS. Tên nhóm và metadata ghi đúng ba mẫu layout trên; kiểm purity
và ID coverage vẫn đi qua cả 17 trang. Review này không chạy browser.

## Recipe kiểm tra app bằng CUA sau khi root tích hợp

1. Dùng prefix và tài khoản QA riêng của dashboard, chỉ các synthetic slot
   vừa tạo. Chụp HEAD/hashes và đọc toàn envelope trước thao tác. Không
   dùng slot người chơi đang có.
2. Trong app thực, chọn nhân vật fresh, vào Sơn Hà, mở Sổ tay. Xác nhận
   trống; thao tác mở/đóng giữ nguyên envelope khi clock đã được giữ bởi
   fixture QA. Sau nút Mở ký sự và Trò chuyện với Kỷ Vọng, mở lại sổ, đọc
   đúng tên/vai trò/địa điểm/hai dòng thoại.
3. Tải lại app và mở sổ để xác nhận marker tồn tại. Việc tải lại app có thể
   chạy settlement bình thường; so envelope **sau settlement và trước các
   thao tác chỉ đọc**, không coi settlement là notebook write.
4. Chọn slot capacity, mở sổ ở 320 và 375 CSS px, đọc một thẻ ở trang đầu
   và cuối, lọc cảnh giới rồi đổi trang. Xác nhận không tràn ngang, thẻ và
   nút đọc được, details vẫn mở khi app patch render giữ cùng summary.
5. Dùng session chỉ đọc đã được app xác nhận, lặp thao tác lọc/trang và
   đối chiếu full envelope sau settlement: current/backup/revision không
   đổi. Cuối cùng đổi nhân vật, xác nhận sổ không còn thông tin của slot
   trước. Ghi riêng bằng chứng native app; không suy từ helper thành PASS.

Nguồn bảo vệ vẫn là Save V8, DB3 và optimization6. Không release/build,
push remote, đổi main/Beta/STABLE hoặc thay dữ liệu người chơi từ worktree
chuyên biệt này.
