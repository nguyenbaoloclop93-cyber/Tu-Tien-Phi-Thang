# V0.4.5: bảo toàn dữ liệu và phương án khôi phục mã

## Phạm vi

V0.4.5 giữ `saveVersion: 8` và thêm `optimization.version: 1`. IndexedDB dùng schema 3 để chặn trình ghi V0.4.4 vốn mở schema 2. Không được hạ schema, xóa database, xóa `preserved`, sửa số phiên bản của bản lưu hoặc chép bản cũ đè tiến độ mới để khởi động mã cũ.

Một alias trỏ thẳng về deployment V0.4.4 chưa phải phương án rollback tương thích: mã đó không thể mở database đã nâng lên schema 3. Phương án dự phòng có sẵn là trang **`/recovery.html`** và bộ đọc độc lập **`/game/rollback-storage.js`**. Đây là chế độ bảo toàn chỉ đọc, không phải tuyên bố rằng engine V0.4.4 chạy được trên dữ liệu V0.4.5.

## Reader tương thích

`rollback-storage.js` chỉ phụ thuộc `scope.js`. Reader mở phiên bản database đang tồn tại, không yêu cầu nâng hoặc hạ schema và chỉ tạo transaction `readonly`. Reader không tải engine, không tính ngoại tuyến, không chạy migration, không nhận quyền ghi và không thử sửa dữ liệu hỏng.

Reader cung cấp `listRollbackSlots()`, `rawRollbackSlot(id)` và `exportRollbackSlot(id)`. Tệp xuất có đầy đủ trường của envelope gốc, `current`, `backup`, mọi bản `preserved` thuộc nhân vật và mọi `receipts` thuộc nhân vật. Các trường chưa biết và số lớn dạng chuỗi được giữ nguyên. Reader vẫn xuất được bản có `saveVersion` hoặc `optimization.version` cao hơn runtime; việc xuất không phụ thuộc validator gameplay. `exportMeta` mô tả thời điểm xuất, chế độ chỉ đọc và schema database đang đọc.

Tài khoản phải được xác minh bằng `session.js`/`access-check.json` hiện hành rồi mới bind bằng `scope.js`. Kho riêng dùng đúng tên có scope; kho legacy kiểm tra `account-owner` nếu đã có. Không bỏ qua xác thực và không tự nhận dữ liệu của tài khoản khác. Trang phục hồi xác minh lại trước khi tải danh sách hoặc xuất tệp, đồng thời đóng nội dung khi phiên truy cập đổi.

## Công thức tạo deployment phục hồi khi cần

1. Ghi checkpoint của source, deployment, manifest và dữ liệu mô phỏng kiểm thử. Giữ nguyên các nhánh, source archive, checkpoint và deployment đã biết tốt. Không thao tác trên save người chơi.
2. Tạo một bản build phục hồi riêng từ source đã kiểm. Trong **thư mục đầu ra của bản build đó**, phục vụ nội dung `recovery.html` làm `index.html`. Giữ các tệp `recovery.html`, `recovery.js`, `recovery.css`, `game/rollback-storage.js`, `scope.js`, `session.js`, biểu tượng và adapter xác thực/hosting hiện hành. Không thay entry của nhánh sản phẩm đang phát triển chỉ để thử cách phục hồi.
3. Nếu bản build dùng service worker, giữ logic xác thực network-only và cập nhật cache manifest cho đúng bộ phục hồi. Không để cache chuyển hướng sang entry gameplay cũ. Không dùng thao tác xóa database/localStorage để xử lý cache.
4. Tạo Preview trong project hiện có và kiểm bằng dữ liệu mô phỏng: database schema 2/3 hoặc cao hơn; bản chính hỏng; bản dự phòng; bản nguyên gốc migration; bản save mới hơn; dữ liệu 500 chữ số; receipts; tên chứa markup; xác thực bị từ chối; phạm vi tài khoản. So sánh từng trường trước/sau để chứng minh không có ghi dữ liệu.
5. Khi thực sự cần phục hồi trong phạm vi được phép, dùng bản build reader tương thích trên **đúng project/origin Beta hiện có**. Dữ liệu IndexedDB thuộc origin trình duyệt; Preview có origin khác không tự nhìn thấy dữ liệu trên domain Beta. Không thay STABLE, không merge main và không mở dịch vụ trả phí.
6. Sau khi bản sửa engine tương thích vượt đủ release gate, triển khai bản đó và giữ nguyên database schema 3/save8. Việc đọc lại tiến độ phải qua validator và quyền ghi hiện hành; không chép dữ liệu từ bản lưu cũ vào bản mới một cách tự động.

Tài liệu này mô tả phương án sẵn sàng. Việc có reader và quy trình không đồng nghĩa đã triển khai một rollback lên Beta.

## Các bảo đảm của storage gameplay

- `current`, `backup`, preservation, revision và receipt của một thao tác được ghi trong cùng strict transaction. Promise chỉ hoàn tất khi transaction commit. Lỗi validation, callback, structured clone hoặc quota hủy toàn bộ transaction.
- Migration từ schema save cũ và lần đầu thêm `optimization` bảo toàn envelope gốc một lần. `importSlot` tạo ID mới, giữ nguyên nguồn nhập; với nguồn văn bản, lưu cả văn bản JSON nguyên văn.
- `editSlot(id, action, {operationId})` lưu receipt nguyên tử. Gọi lại cùng mã trả về kết quả đã ghi với trạng thái hiện tại và không chạy lại action.
- Lease cùng database dùng owner, nonce, epoch và thời hạn. Mọi ghi gameplay kiểm lease trong cùng transaction ghi save. BroadcastChannel chỉ hỗ trợ thông báo, không quyết định quyền ghi.
- `prepareWriterHandoff(id)` tạo proof đồng bộ trong sessionStorage khi cùng tab chuẩn bị rời trang. Reload/back-forward chỉ tiếp nhận proof còn khớp lease và xoay cả owner, nonce, epoch. Tab mới bình thường không được dùng proof, proof trước một lần takeover không thể chiếm lại quyền ghi, callback từ document cũ bị fence chặn.
- Bản lưu mới hơn và extension optimization mới hơn được xuất nguyên trạng, không tự fallback để ghi tiến độ cũ đè dữ liệu mới.
- `recoverSlot` cần revision vừa xem trước và bảo toàn nguyên trạng envelope bị thay trước khi khôi phục. Cả bản chính và dự phòng sau khôi phục đều phải hợp lệ.
- Hết hạn, mất quyền, đóng phiên hoặc chuyển phiên bản database làm dừng ghi; các API đọc/xuất không cần lease.

## Bằng chứng kiểm thử

`tests/opt-storage.test.js` kiểm decimal, schema độc lập, migration, tương thích extension và fencing/handoff. `qa/opt-storage-browser.mjs` chạy IndexedDB thật: corruption/recovery, quota fault injection, migration/import/export, lease takeover khi BroadcastChannel bị tắt, ít nhất 100 trường hợp matrix và 20.000 transaction commit thực. Stress ghi rõ số caller đồng thời; độ trễ có hàng đợi không được trình bày như độ trễ save đơn lẻ.

`runOptStorageHandoffBrowser` kiểm cùng tab reload, normal new tab, proof stale sau takeover và export khi mất quyền. `runOptRecoveryBrowser` kiểm reader trên schema tương lai, future save, chế độ readonly thực, fullraw download và access-check hiện hành. Kết quả máy đọc được nằm trong `qa/results/opt-storage-browser.json`, `qa/results/opt-storage-handoff.json` và `qa/results/opt-recovery-browser.json` sau khi runner hoàn tất.
