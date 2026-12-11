# R4 — tính liên tục của tu vi linh thú và khóa đội hình trong trận

BASE_SHA: `0b93f072497bf7f91ca540ea63d983729a0085eb`.

Phạm vi: hợp đồng nhất quán online/offline của R4-17-17 và quyền đổi đội hình R4-09-08/R4-09-19, qua các owner đồng hành hiện hữu. Không đánh dấu hoàn thành toàn bộ các gói này chỉ từ lô sửa này.

## Lỗi đã tái hiện

Linh thú legacy chưa có `qiCarry` làm mất phần lẻ sau mỗi frame. Với cùng một giây ở stage1, `advance` một lần cho5 Qi, mười lần100ms cho0, chia các mốc17/143/333/499/777/1000ms và reload cho3. Ở stage37, các giá trị tương ứng là59/50/57. Lỗi xảy ra cả online và offline. Reader hiện hữu đã hỗ trợ `qiCarry` nguyên từ0 tới999999; chỉ nhánh ghi carry đang phụ thuộc việc chủ thể đã có Master hoặc carry từ trước.

Tuyến điều khiển cũ `companionsControls` gọi trực tiếp `performCompanion`. `petDeploy` và `puppetDeploy` có thể commit qua settlement trong một trận thật, đổi active owner thành bt_02/pp_02 trong khi snapshot của trận vẫn giữ bt_01/pp_01. Adapter loadout mới đã từ chối cùng thao tác. Không cần thêm UI hoặc hệ đội hình mới để khép hai tuyến này.

## Thay đổi

`tickCompanions` giữ phần lẻ vào field tùy chọn `qiCarry` cho mọi linh thú đang luyện. Tốc độ vẫn là `(4 + stage × 1.5 + pet.realm × 3)` Qi/giây, làm việc với số nguyên triệu phần; không đổi tiền, RNG, level, cảnh giới, tốc độ Master hoặc công thức tu luyện nhân vật. Cap Qi vẫn999999999 và level vẫn60. Khi Qi chạm cap, phần lẻ và thời gian dư không được giữ để dùng sau.

`performCompanionRaw` từ chối bốn thao tác `petDeploy`, `puppetDeploy`, `formDeploy` và `artDeploy` nếu có trận đang diễn ra, trước khi khởi tạo hoặc đổi dữ liệu đồng hành. Cả đổi chủ thể lẫn thu hồi đều bị từ chối. Ngoài trận, một slot active hiện hữu, quyền sở hữu, điều kiện expedition và toggle giữ nguyên; thao tác không hồi đầy năng lượng hoặc sửa độ bền. Guard chỉ áp dụng cho bốn thao tác đổi đội hình này.

Save8, DB3, OPT6 và reader được giữ nguyên. Đọc save legacy không tự thêm carry hay ghi tiến trình. Tiến trình đã có, metadata chưa biết, envelope nhập và snapshot trận đang chạy không bị reset.

## Kiểm chứng

Focused test trước sửa:13 ca,10FAIL và3PASS. Chạy thực `advance`, `settleSlot`, controller legacy và `readSave` trên nhân vật tổng hợp; thử controller dùng writer clone có kiểm tra trước commit, không phải bằng chứng IndexedDB/browser thật.

Các ca tập trung kiểm hai tốc độ stage1/stage37, online/offline, mười frame100ms, hai frame500ms, mốc lẻ với reload, preview/import copy, dữ liệu carry không hợp lệ, chuyển legacy→Master, cap, paused/inactive/level60, đổi/thu hồi trong battle, rollback trước commit và positive control ngoài trận.

Sau sửa:169/169 kiểm thử theo phạm vi và772/772 toàn bộ đạt, không skip/fail; lint, build và kiểm tra diff đạt. Kiểm thử trình duyệt/IndexedDB thật và CI của commit tích hợp được parent thực hiện riêng, không suy ra từ writer mô phỏng.

### Giữ oracle độc lập

Lần chạy toàn bộ đầu tiên sau sửa có768/772PASS; bốn thất bại đều thuộc digest Site7. Trước khi thêm adapter, đã đối chiếu toàn bộ raw state giữa BASE_SHA và candidate cho đúng bốn fixture:

| Fixture | Qi cũ | Qi sau sửa | Carry sau sửa |
|---|---:|---:|---:|
| twelve-hour-offline-boundary |1015200|1015200|0|
| high-realm-large-existing-qi |9074|9074|496000|
| simultaneous-v049-combat |2032|2038|750000|
| vietnam-midnight |78|78|325500|

Mọi trường khác đều bằng nhau, gồm RNG, tiền, HP/MP, inventory, player Qi/carry, tiến trình, battle và năng lượng khôi lỗi. Bản adapter kiểm chính xác Qi/carry mới, sau đó chỉ chiếu hai field đó về giá trị Site7 để đối chiếu nguyên digest lịch sử. Adapter puppet đã được duyệt vẫn được giữ. Mảng `goldens[]` và oracle cultivation Beta không đổi; không thay hash kỳ vọng bằng hash candidate hoặc bỏ assertion.

Chứng cứ baseline, delta raw state và log kiểm thử được ghi trong checkpoint `scope-audit/backlog-readonly/COMPANION_INTEGRITY_HANDOFF.json` của phiên triển khai. Commit này chưa tự push, đổi cache, cập nhật Site, Beta, main hoặc STABLE; parent tích hợp và kiểm tra các gate phát hành riêng.

## Follow-up: đóng hai tuyến trận pháp và pháp bảo

BASE của follow-up: `556b4462c232a1921999901073a04eff0d53bfb9`. Đây là commit bổ sung, không amend lô trước.

Kiểm tra cùng controller legacy và settlement cho thấy `artDeploy` có thể commit cả đổi và thu hồi, trong khi snapshot battle vẫn giữ pháp bảo cũ. `formDeploy` cũng tạo draft có active khác snapshot; riêng tuyến này được reader chặn ở cuối transaction với lỗi dữ liệu chiến đấu, nên không có bằng chứng persisted mismatch cho trận pháp. Guard chung nay chặn cả hai trước mutation và trả lý do thao tác trong trận; không thay validator.

Fixture sử dụng trận `wolf` thật; cặp trận pháp `f_batQuai`/`f_tuLinh`, cặp pháp bảo `na_coKinh`/`na_vanKiem`. Test kiểm đổi và thu hồi ở cả canonical handler lẫn controller của cả bốn owner; positive control ngoài trận thực hiện đủ 12 thao tác UI và kiểm không đổi tài nguyên hoặc owner data.

Trước follow-up:17 focused test có4FAIL/13PASS. Sau sửa:173/173 targeted và regression liên quan đạt, gồm các oracle Site7/Beta đã giữ nguyên; syntax và diff check đạt. Toàn bộ R3 tích hợp, CI, build và browser/IndexedDB được parent chạy trên nguồn đã ghép; không tái gán kết quả772/772 của lô trước cho commit bổ sung này. Evidence riêng nằm trong `FORM_ART_DEPLOY_GUARD_HANDOFF.json`.
