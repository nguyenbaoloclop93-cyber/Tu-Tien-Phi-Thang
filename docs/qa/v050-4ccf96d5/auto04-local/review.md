# AUTO-04: bằng chứng ngoại tuyến bổ sung tại local

Kết quả: **PASS — 77 assertions trong 5 case**. Đây là proof độc lập được chạy sau CI của source `4ccf96d5e8a4ab217036884f056464a06aff50f4`; CI và matrix 24 action gốc không được thay đổi hoặc ghi lại kết quả.

## Điều kiện và đường thực thi

Fixture synthetic đặt realm 3, căn cơ 1, resolve/mind bằng 0 và mục tiêu căn cơ 3. Master và offline được bật; chỉ AUTO-04 được chọn. Cả 23 OPT action khác, mọi Dao auto cũ và tu luyện đều tắt. Không có study đang chạy khi niêm phong fixture. Hai case guard lần lượt tắt offline hoặc đặt realm 0.

Các module production được phục vụ nguyên byte qua localhost và chạy trong các Chromium context tách biệt. Proof dùng **IndexedDB thật, `storage.addSlot`, `acquireWriter`, `editSlot`, `readSave`, `advance` và `settleSlot`**. Nó không gọi `runAutomation` trực tiếp để giả lập kết quả scheduler.

| Case | Commit chính | AUTO-04 count | Căn cơ cuối | Resolve / mind | Kết quả |
|---|---:|---:|---:|---:|---|
| Một lần kết toán 15 phút | 1 | 10 | 3 | 20 / 20 | PASS |
| Chia lát 17 giây, JSON/readSave sau mỗi commit | 53 | 10 | 3 | 20 / 20 | PASS |
| Production settleSlot, lát 5 phút | 3 | 10 | 3 | 20 / 20 | PASS |
| Offline opt-out | 3 | 0 | 1 | 0 / 0 | PASS |
| Thiếu cảnh giới | 3 | 0 | 1 | 0 / 0 | PASS |

Mỗi case còn có hai giao dịch kiểm replay và thời gian lùi, ngoài số commit chính trong bảng. Cả current và backup được đọc/validate; JSON roundtrip của current phải giữ nguyên dữ liệu. Đường chia 17 giây xác nhận đã lưu và phục hồi một lượt tĩnh tâm khi timer còn chạy.

AUTO-04 khởi động các lượt tĩnh tâm 30 giây thật; phần `dao-time` production hoàn tất chúng và tăng căn cơ. Số log hoàn tất khớp action count. Không có action khác thực thi; linh thạch, tu vi, vật phẩm và khoản chi ngân sách giữ nguyên. Sau khi đạt mục tiêu, lý do dừng là “Căn cơ đã đạt mục tiêu”.

## Tính nhất quán và chống nhận lặp

Ba đường thực thi có toàn bộ character state giống nhau, chỉ loại presentation `logs` khi so sánh. Budget, journal, RNG, automation clock, world time và trạng thái Dao đều được giữ trong phép đối chiếu. Hash chung là:

`f90d91e8b23e762b3e7f868f9d5d93589b5264c10c0b02c6653ca53daaec8130`

Replay đúng timestamp qua cả `advance` và `settleSlot` trả harvest rỗng và giữ nguyên character. Thời gian lùi cũng không tăng thưởng, căn cơ, action count hoặc tiến trình; chỉ cho phép `clockWarn` và log cảnh báo đúng theo thiết kế. Revision của envelope có thể tăng vì giao dịch kiểm tra vẫn commit; proof không coi revision là thưởng.

## Provenance

- Source: `4ccf96d5e8a4ab217036884f056464a06aff50f4`.
- Game runtime trước/sau: `3821daa11e51128de05703ae3379e75128a115e0e8641da7943b1972912e89ee`.
- Full runtime trước/sau: `28197d27a29c47375d9e66811488c2854d4305c99993ecde884a68e1d73f2437`.
- Script trước/sau: `34a83ba4898378668479e15cf0716477c75e677daae8ee73e4c67014d8a60182`.
- Môi trường: Node `v24.22.3`, Playwright `1.56.1`, Chromium `158.0.8127.0`.

Script đối chiếu hai runtime hash với report của các artifact CI source 4cc đã được tải và xác minh SHA-256. Mỗi lần chạy đều từ chối runtime khác hash trước khi tạo fixture.

```bash
CHROME_PATH=/tmp/chromium node /workspace/scratch/927fb3e4f088/v050-auto04-proof/auto04-offline-proof.mjs /workspace/scratch/927fb3e4f088/ttpt-v050 /workspace/scratch/927fb3e4f088/playwright-1.56.1/package/index.mjs
```

`report.json` chứa cấu hình, hash, từng assertion, trace của mỗi commit, các kết quả guard và lệnh chạy. `states/` chứa fixture đầu và character cuối của từng case; tất cả đều là dữ liệu synthetic.

## Giới hạn kết luận

Proof xác nhận AUTO-04 thực sự hoạt động trong scheduler ngoại tuyến khi được chọn riêng và có điều kiện hợp lệ. Nó không chứng minh AUTO-04 đã thực thi trong matrix bật đồng thời 24 action, không thay đổi số liệu matrix đó, và không phải kiểm tra đã chạy trên CI. Khoảng vắng mặt 15 phút nằm dưới offline cap; proof không bổ sung kết luận về full-cap, long soak, ưu tiên khi nhiều action cạnh tranh, giao diện hoặc cân bằng phát triển tự nhiên.

Không thấy runtime bug trong phạm vi các case đã chạy. Coverage gap được bổ sung bằng bằng chứng local có phạm vi cụ thể.
