# R19 — rà soát độc lập save, migration và writer

Phạm vi đọc: `storage.js`, `save-session.js`, `settle.js`, luồng tu luyện trong `engine.js`, adapter modifier và các test migration/remediation hiện có. Đây là kiểm tra mã và test Node; không thay bằng chứng IndexedDB thật hoặc nhiều thẻ trình duyệt.

## Phát hiện và xử lý

| ID | Phát hiện có thể tái hiện | Xử lý | Bằng chứng |
|---|---|---|---|
| SAVE-01 | `offlineRun.version:2` ở current bị xem là hỏng và `selectCopy` tự dùng backup cũ. Điều tương tự áp dụng story/masterBattle phiên bản mới. | Bổ sung `NewerSave` guard cho offlineRun, story, masterBattle và masterRules combat trước validation/fallback. | Test future current + backup hợp lệ chặn đúng mọi subtype đã biết; raw input giữ nguyên. |
| SAVE-02 | Save v8 recovery đổi carry từ thang 1/1000 sang 1/100000, nhưng điều kiện archive chỉ so saveVersion. Backup trước ghi đã canonical hóa nên không giữ nguyên payload raw đặc biệt này. | `needsSaveMigration(raw)` dùng chung trong addSlot, editSlot và previewImport. Cùng saveVersion nhưng có chuyển representation vẫn archive raw và báo migrated. | Predicate/preview test đạt; đường archive được review trong cùng transaction. Cần browser QA kiểm receipt archive thực. |
| SAVE-03 | Modifier rate hết hạn sau 5 giây cho kết quả khác khi advance 10 giây một lần so với từng giây: 26.158 so với 38.048 đơn vị tu vi trong fixture. | `stats(c,at)`, `applyCharacterModifiers(...,{now})`, `nextModifierBoundary(c,at)`; engine lấy rate theo thời gian mô phỏng và chia tại expiry. | Test batch/split hiện bằng nhau, giữ cả phần carry. |
| SAVE-04 | Snapshot chỉ số chiến đấu giữ modifier có thời hạn sau khi nguồn đã hết hạn, nếu chỉ sửa nhánh tu luyện. | Trận `masterRules:1` có modifier expiry làm mới stats theo thời gian mô phỏng trước pulse/attack; HP/MP chỉ bị clamp xuống, không hồi thêm. Trận legacy đang chạy giữ quy tắc cũ. | Test ATK/HP hết hạn ở giây 5: batch 10 giây bằng từng giây; test expiry trùng attack 600ms dùng chỉ số sau expiry, giữ RNG và không hồi HP. |

## Các kiểm tra đã đạt

`node --test tests/master-save-contract.test.js`: **14/14 PASS**, không skip tại thời điểm review. Chạy cùng `master-combat-power`, `squad`, `turns` và `dao-integration`: **42/42 PASS**, gồm 600 encounter seed và fixture V0.2 không đổi tài sản/RNG.

- Migration v5/v6 nhân phần carry đúng một lần; đọc lần hai không nhân tiếp.
- Save v8 recovery có marker phiên bản nguồn được canonical hóa đúng; v7 và v8 canonical giữ phần lẻ.
- Clone/round-trip giữ unknown extension, cấu trúc lồng nhau và tiền tệ 499 chữ số; chỉnh clone không đổi input.
- Future current không được fallback tới backup cũ, kể cả các version mở rộng đã biết.
- Offline report malformed bị từ chối; chỉ backup hợp lệ mới phục hồi được lỗi dữ liệu không phải phiên bản tương lai.
- Import preview không đổi nguồn, nhận diện backup/migration; importCopy tạo ID mới.
- Fractional income giữ đúng qua reload và phân mảnh offline.
- Modifier rate xử lý phần thời gian trước expiry giống nhau giữa batch và step.
- Snapshot ATK/HP hết hạn đúng thời gian, cho cùng trạng thái trận khi chia frame; expiry ở đúng timestamp của đòn đánh được xử lý trước đòn đánh và không hồi HP.
- Settlement bị ngắt sau một slice đã commit tiếp tục từ timestamp đã ghi; không cộng lại slice đó khi retry.
- Lease takeover tăng epoch, token cũ bị chặn; token expired/retired không viết được theo helper thuần.
- Clock lùi không hạ mốc renew; handoff chỉ chấp nhận reload/back-forward, nonce và epoch còn đúng.

Test settlement dùng một transactional test double để tạo lỗi commit có kiểm soát. Nó kiểm hợp đồng engine/settle và retry; **không chứng minh** IndexedDB xử lý quota, crash hoặc hai tab đúng ngoài thực tế.

## Đọc mã persistence

`editSlot` đọc current/backup và lease trong một transaction readwrite, lấy state mới nhất, kiểm fencing token, chạy callback đồng bộ, validate clone rồi ghi current/backup/receipt. Callback trả Promise bị từ chối; kết quả callback được clone trước commit. Chỉ resolve khi transaction complete. Đây là thiết kế phù hợp; cần nối với kiểm thử IndexedDB thật trên bản ứng viên.

Future save vẫn có đường export raw; phục hồi không được hạ phiên bản current tương lai. `recoverSlot` kiểm expectedRevision, archive bản bị thay và giữ backup hợp lệ. DB3 tạo thêm stores/indexes, không drop stores cũ. Việc đổi DB version ngăn code schema2 mở lại để ghi mà không qua lease.

## Fixture cũ: sửa metadata, không nới validation

Các assertion `saveVersion === 5` trong test migration lịch sử phải tham chiếu saveVersion hiện hành 8. Phần tài sản, RNG, field chưa thay đổi vẫn phải giữ nguyên. Các fixture dùng carry khác 0 cần so giá trị tương đương sau đổi đơn vị.

Test remediation GAP-01 khởi tạo nhân vật bằng factory hiện hành rồi chỉ gán `gameVersion='0.4.1-rc.1'`. Để kiểm migration lịch sử, fixture phải có `saveVersion:5` và không mang marker masterRuntime mới. Không nên mở rộng logic migration mọi save v8 chỉ vì một fixture được gắn nhãn cũ.

## Phần chưa được chứng nhận bởi lượt review này

- IndexedDB thật: quota/crash, transaction abort, raw archive readback, cùng lúc hai tab, takeover và resume sau tab bị treo.
- Trình duyệt/PWA, origin/account isolation trên phiên chạy thật và rollback giữa schema2/schema3.
- Registry vẫn chỉ có 15 consumer thật; expiry của 285 định nghĩa deferred không được dùng để tuyên bố cơ chế chiến đấu chưa triển khai.
- CI phải chạy lại trên SHA ứng viên cuối; hash/tên file hoặc test Node ở working tree không thay CI theo SHA.
