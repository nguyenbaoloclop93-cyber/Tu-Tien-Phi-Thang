# R15 — Hiệu ứng kỹ năng từ lượt thi triển đã ghi nhận

Trạng thái: **IMPLEMENTED_NODE_VERIFIED_BROWSER_PENDING**. Đây là component giao diện được dựng trên `118c7060524e4315656d3d1faa4189d51efcf03e`; chưa phải bản phát hành hoặc chứng nhận toàn bộ R4-19-15.

## Nguồn và thay đổi

Tái sử dụng chính xác module, CSS và bảy bài kiểm thử từ commit nhánh song song `1541ef45bd6ff1cef7ff0ae8fa2be68dd8a2e201`. Chỉ ghép các hook cần thiết vào app đang dùng `ui-audio.js`; không lấy app hoặc audio của nhánh khác. Bỏ bảy hook VFX và một link CSS sẽ khôi phục `app.js` cùng `index.html` đúng từng byte của BASE. Mọi file game, tài nguyên ảnh và owner audio hiện có giữ nguyên. Bằng chứng hash nằm trong `SITE_SKILL_EFFECTS_R15_QA.json`.

Hiệu ứng đọc `character.id`, receipt trận đấu và tổng lượt thi triển kỹ năng Master đã ghi nhận. Cả 600 ID có token trình bày. Tổng số particle được chặn ở 32 khi chất lượng cao, 16 khi cân bằng, 0 khi tiết kiệm/giảm chuyển động/tạm dừng/ẩn trang. Layer không nhận con trỏ và được ẩn khỏi cây hỗ trợ tiếp cận. Particle tự dọn sau 700 ms; CSS hoạt ảnh 600 ms. Không có thao tác sát thương, vật phẩm, RNG hoặc dữ liệu lưu trong module hiệu ứng.

Cast counter tăng sau bước admission, tiêu hao và thực thi effects của scheduler. Nó xác nhận một lượt thi triển, không khẳng định đòn đánh trúng đích. Counter tổng hợp không chứa vị trí tác nhân/đích, nên hiệu ứng đặt ở vùng giao chiến và không bịa danh tính tác nhân. Khi trận kết thúc và battle đã bị xóa, không tạo hiệu ứng sau trận từ log.

## Lỗi nạp lại cùng slot được sửa khi ghép

`selectSlot` dùng settlement ngoại tuyến ngay cả lúc chuyển quyền ghi trên chính nhân vật đang xem. Sáu hook gốc chỉ reset offline trong `mutate`, còn `remember` giữ nguyên quan sát nếu ID và receipt không đổi. Kiểm thử actual function `selectSlot` với engine/settlement/reader thật tái hiện hai lỗi: takeover phát một burst lịch sử, và nạp lại ở cùng thời điểm giữ tám particle cũ.

Bổ sung một reset sau khi `selectSlot` nạp thành công. Hai bài kiểm thử có baseline 0/2 PASS và sau sửa 2/2 PASS. Chúng đối chiếu toàn bộ nhân vật với settlement chuẩn, giữ unknown fields, và chứng minh lượt thi triển trực tuyến kế tiếp vẫn phát hiệu ứng. Writer và DOM trong kiểm thử là mô hình bộ nhớ; chưa phải kiểm thử IndexedDB hay browser.

## Kiểm chứng

- Bảy ca VFX gốc: 7/7 PASS; mapping 600, ngân sách, high-water chống phát lại, cleanup, chuyển route/slot/receipt, giảm chuyển động, hidden, pause và các trường hợp thiếu DOM.
- Lần chạy cuối trên app đã sửa: 26/26 PASS, gồm 7 VFX, 2 hồi quy slot và 17 audio/settings. Audio panel vẫn giữ node focus và bản nháp difficulty theo mô hình DOM của bài kiểm thử hiện hữu.
- Nhóm liên quan trước reset thêm: 44/44 PASS. 17 audio được chạy lại ở trên; 27 Master skill/combat/summon còn lại dùng owner game không đổi, được đối chiếu byte với BASE. Có 53 ca khác nhau đã PASS; không gọi đây là một lần chạy toàn bộ suite.
- Lint: 339 module JavaScript và 1.221 relative import PASS; `git diff --check` PASS.
- App/index projection và toàn bộ game/ảnh giữ nguyên được kiểm tra bằng Git và SHA-256. Các log thô giữ tại QA scratch; chỉ hash và kết quả có cấu trúc được đưa vào Git.

## Gate còn mở

Browser thực tế, animation trên màn hình 320/375, reduced-motion của trình duyệt, save/load IndexedDB thật, hiệu năng hiển thị và PWA vẫn **PENDING**. Preview đang được tiến trình khác giữ nên không start/stop/retry để giành quyền. Parent sẽ tạo lại manifest/SW/version cho R15 rồi đóng những gate này trên SOURCE mới nếu có Preview đúng nguồn. Kết quả Node không thay thế quan sát browser.

Không sửa Save V8, DB3, OPT6, ID cũ hoặc schema. Không publish. Rollback component chỉ gỡ phần trình bày, không cần chuyển đổi dữ liệu người chơi.
