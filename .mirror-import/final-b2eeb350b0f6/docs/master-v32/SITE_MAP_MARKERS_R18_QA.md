# R18 — ghép kiểm chứng ghim bản đồ

Runtime local commit: `209733236506bbe5b0b796a8f934271be7b88751`. Base: `1711b9eccd8ca3d61c11ad002b70fef5f729cf64`. Phạm vi semantic: `R4-11-18` / `SITE-MAP-MARKERS-01`.

## Bằng chứng đã chạy

38/38 Node tests của module marker, quest pins, Mieu Co và asset-studio PASS. 12 ca marker dùng nguyên character/reader/controllers; so sánh toàn bộ character để kiểm tra không đổi gameplay, RNG, thời gian, unknown fields. Source syntax và `git diff --check` PASS. Fixture helper đã được chạy preflight bằng Node: bản lưu mới strict-valid; thực hiện claim nhiệm vụ đầu qua owner mở 5 địa điểm; importCopy tạo ID mới và giữ các trường khác. Preflight này không phải bằng chứng DOM, IndexedDB hoặc localStorage thực của trình duyệt.

## Ghép helper vào harness tích hợp

File `qa/r18-map-markers-browser.js` nằm ngoài `dist`, export:

```js
export const R18_MAP_MARKERS_GROUP_COUNT = 3;
export async function runR18MapMarkersBrowserGroups({
  cfg, check, assert, equal, wait, s, e, settlement, rpc
});
```

Root phục vụ helper bằng route QA riêng, thêm hash helper vào metadata trước/sau và source-stability guard, rồi gọi với cùng context như các nhóm R14/R15. Ví dụ sau khi cấp route:

```js
const markers = await import('/_qa/r18-map-markers-runner.js');
assert(markers.R18_MAP_MARKERS_GROUP_COUNT === 3);
await markers.runR18MapMarkersBrowserGroups({
  cfg, check, assert, equal, wait, s, e, settlement, rpc
});
```

Không gắn helper vào bundle runtime hoặc đổi nhãn báo cáo R16 đã hoàn tất. Count tổng của R18 cần cộng các nhóm được ghép thật; không suy ra tổng từ tài liệu này. Giữ run lease, runtime prefix, exact HEAD, report path riêng, ACK máy chủ và first-evidence policy hiện có.

| Nhóm | Cách xác minh | Ranh giới chứng cứ |
| --- | --- | --- |
| 1 — nút và lưu lại | Fresh character; claim đầu qua `settleSlot`; `worldView` và `adventureControls`; `.click()` trên HTMLElement; pin/unpin; localStorage thật; so toàn envelope current/backup/revision; peer read; module được nạp trong document mới; 320/375px và touch target ≥44px | Các DOM click là programmatic. Không tự tuyên bố physical/trusted pointer. Không resource/stage/boss/quest-progress override. |
| 2 — owner và import | Nút DOM cũ bị từ chối sau đổi nhân vật; original/second envelopes nguyên; export/import owner thật; ID mới không có ghim; fresh document đọc cùng account; document khác chỉ bind synthetic foreign scope cho đúng ID QA đã tạo | Foreign scope dùng để kiểm prefix adapter thực, không truy vấn dữ liệu tài khoản khác. Khóa fixture được xóa sau thử. |
| 3 — lỗi và giới hạn | Corrupt/future prefs đọc không ghi; hidden/unknown IDs bị từ chối; known hidden ID được giữ; quota injection chặn đúng một key của `Storage.prototype.setItem`; handler không báo thành công; retry lưu lại; full envelope nguyên | Quota được inject. Giới hạn 100/101 test ở bounded-list helper với chuỗi trừu tượng vì catalog thật chỉ55. Không giả lập101 địa điểm được mở. |

Helper đợi document hoàn tất và các stylesheet có `sheet` trước đo layout. Các frame được dọn trong `finally`; quota hook được khôi phục ngay sau click thất bại. Save fixture và preference trong synthetic scope được giữ để xem lại. Metadata mỗi nhóm có `fixtureId`/`fixtureIds` để chọn đúng nhân vật trong app nếu cần.

## Kiểm tra thêm trong app gốc

Sau khi root đóng băng nguồn tích hợp, dùng app của cùng prefix/synthetic account với helper; không dùng tài khoản người chơi. Một recipe cho điều khiển app thật:

1. Chọn `fixtureId` của nhóm1 qua modal nhân vật (`choose:<id>`). Dùng nút điều hướng Bản đồ/Sơn Hà (`data-nav="world"`). Đọc live DOM trước thao tác.
2. Xác nhận Thanh Vân Thôn đang ghim từ helper. Bấm **Bỏ ghim** bằng browser pointer thật, kiểm panel cập nhật và `aria-pressed=false`. Tải lại trang, vào Bản đồ nếu cần, kiểm ghim vẫn vắng.
3. Bấm **Ghim địa điểm** ở thẻ Thanh Vân Thôn. Kiểm panel và `aria-pressed=true`; đổi route rồi quay lại; tải lại và kiểm giữ ghim. Không phát popup gameplay hay reward.
4. Chọn nhân vật thứ hai của nhóm2; kiểm ghim Thanh Vân Thôn của nhân vật đầu không xuất hiện. Quay lại nhân vật đầu; ghim vẫn còn. Nếu chọn imported ID của nhóm2, không nhận ghim của original.
5. Ở 320/375px, xem panel và nút; caption/tên khu vực gói dòng, không che nhau. Nếu dùng nhân vật nhóm1, mở phần Đường tuần tra và kiểm thao tác district với quyền mở thật đã có.

Chu kỳ app thật có thể tự cập nhật thời gian theo owner hiện hữu. Bằng chứng không đổi toàn bộ envelope của **chính thao tác ghim** lấy từ nhóm helper không chạy vòng tick app; không nhầm thời gian chơi tiếp tục với hiệu ứng của ghim.

## Chưa xác minh tại commit helper

Ba nhóm trình duyệt và recipe app gốc **NOT_RUN**. Root cần full integration gate, cache/release regeneration và trình duyệt trên exact SHA trước khi ghi DONE/release eligible. Giới hạn trên không được đổi thành PASS chỉ bằng source review hoặc syntax check. Bản ghi source/owner hashes nằm trong `SITE_MAP_MARKERS_R18_QA.json`.

## Hiệu chỉnh phép đo viewport sau lượt tích hợp đầu

Lượt browser `3dbd6824e2bd3797`, nguồn `b37e1c3e3dfbd8ebc0cb626a4db70b2620f194ae`, có 146/153 nhóm PASS. Nhóm layout map dừng ở assertion `clientWidth === requestedWidth`; kết quả đầu được giữ nguyên tại `evidence/r18/R18_FIRST_BROWSER_QA.json`, SHA-256 `ce4ef54fda07472a36085a231f4b133848eabf0ec4d3d39557e182b852de442f`.

Helper hiệu chỉnh dùng `frame.contentWindow.innerWidth` để xác nhận viewport 320/375px và `documentElement.clientWidth` làm biên nội dung khả dụng cho kiểm tra tràn/cắt. Report ghi cả hai số, `documentWidth` và `scrollbarWidth`; lỗi kèm kích thước viewport và phần tử. Không ẩn thanh cuộn, không thay CSS ứng dụng hoặc fixture. Root đã quan sát chênh lệch 15px ở frame retained; các số đo mới cần được xác nhận trong lượt browser tiếp theo trước khi kết luận nguyên nhân trên frame map. Bản helper hiệu chỉnh **RERUN_PENDING**; không chuyển kết quả đầu sang PASS. Chỉ chạy syntax và kiểm tra diff cho thay đổi QA này, không chạy lại Node suite hoặc browser ở worktree riêng.
