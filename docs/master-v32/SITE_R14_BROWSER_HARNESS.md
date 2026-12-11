# R14 — kiểm chứng browser cho biên nhận đột phá

Trạng thái: **harness đã triển khai; kiểm fixture Node và syntax đạt; browser chưa chạy trên bản tích hợp**. Không dùng kết quả Node để chứng nhận IndexedDB, layout hoặc thao tác browser.

Nhánh này bắt đầu từ bản R13 đóng băng `2c8a455dda7c9c590705b5efe3faf4eecd0487d6`, nhận receipt `801f0219bc4fd18f80c8e3c2456040ddba80a5d1` follow-up `dca6981eb817fd35d795ef4a85fac2caff126a3f` và consumer FX `2daf3423e7ff18fdbca2d346bbd63d8481377a91`. Khi ghép CSS link, mọi tag release R13 hiện hữu được giữ nguyên; chỉ thêm stylesheet FX. Chủ tích hợp sẽ dựng tag/manifest mới. Các thay đổi riêng của harness nằm trong `qa/`, test fixture và tài liệu; không sửa version, release manifest, service worker hoặc dữ liệu người chơi.

## Phạm vi thêm

Harness giữ 132 nhóm R13 và đăng ký 5 nhóm mới, tổng mong đợi **137**. Module `qa/r14-breakthrough-browser.js` chỉ được phục vụ qua route QA. Hash của module này được ghi và kiểm tra cùng HEAD, runtime và các harness khác ở đầu/cuối lượt. Thiếu nhóm hoặc thay đổi nguồn làm lượt kiểm thất bại.

| Nhóm mới | Điều kiện được kiểm khi chạy browser |
| --- | --- |
| Ba bước và giao dịch thật | Bốn fixture novice, minor, gate thành công, gate thất bại. Lấy lệnh từ nút render thật, gọi cultivation controller qua `settleSlot` và IndexedDB. Chuẩn bị/ổn định không chi thêm; attempt khớp engine owner về cấp, Qi, linh thạch, vật phẩm, phẩm/đan văn, RNG và pity. Quote bị đổi phải abort; gọi lại attempt/ack không đổi character. |
| Abort và quyền ghi | Tiêm lỗi quota ở `receipts.add` sau khi handler đã chạy và character put đã được xếp vào transaction. Bản chính, backup, revision và operation receipt đều phải rollback. Retry cùng operation ID chạy đúng một lần. Writer peer chiếm quyền khiến writer cũ bị chặn trước khi gọi owner. |
| Auto cùng timestamp | Ba nguyên liệu khởi đầu giới hạn engine auto vào ba lần thử tại cùng timestamp. ID riêng, serial tăng, chuẩn bị cũ bị thay thế. So toàn character giữa một lượt 1.000 ms và các mốc 1/137/500/1.000 ms; chỉ chuẩn hóa ID nhân vật fixture và owner trong receipt/signature. |
| Import và dữ liệu mới hơn | Export/import thật tạo ID riêng, giữ unknown fields ở character/ledger/preparation/receipt và lưu nguyên văn nguồn. Import không phát lại attempt lịch sử. Primary có receipt version 2 phải bị read/select/preview/import/edit từ chối dù backup hợp lệ; không tạo slot hoặc archive mới. |
| Hiệu ứng từ receipt đã commit | Module và CSS thật ở 320/375 px: quality/balanced có tối đa một glow; replay, render lại, reset và quay lại trang không phát lại. Economy, motion, reduced-motion control, pause và receipt thất bại đều không phát. Quan sát timeout cleanup thật; ba auto successes trong một commit chỉ tạo một glow; import/đổi nhân vật không dùng lại lịch sử. Toàn character và envelope không đổi bởi observer. |

Nhóm ba bước đo nội dung mỗi phase ở 320/375 px và đọc lại preparation/kết quả qua IndexedDB cùng một browser document thứ hai. “Reload” trong phạm vi này là đọc bản đã commit qua strict reader và document peer; chưa phải tải lại toàn trang chính. Activation đi qua controller lấy command từ DOM; không khẳng định chuỗi click toàn ứng dụng hoặc trusted gesture.

## Isolation và bằng chứng

Toàn bộ fixture dùng identity ngẫu nhiên trong namespace QA nonlegacy hiện hữu. Tiêm quota chỉ tác động prototype trong dashboard và luôn được trả lại trong `finally`. Future-primary được tạo bằng raw put trên slot synthetic do chính nhóm kiểm tạo. Không đọc hoặc reset slot của người chơi.

Browser chính ghi `SITE_R4_R14_BROWSER_QA.json`. Route audio dùng phiên bản QA từ config và ghi `SITE_UI_AUDIO_R14_BROWSER_QA.json`, giữ nguyên các artifact R13. Source manifest cuối vẫn là một gate bắt buộc: chủ tích hợp cần dựng manifest phù hợp runtime R14 trước khi chạy toàn bộ harness.

Bộ kiểm Node nhẹ có 35 ca đạt, gồm hai ca dùng trực tiếp factory/normalizer của browser để xác nhận fixture đúng và parity auto, cùng bảy ca unit của consumer FX. Nó không chạy browser hoặc giả lập IndexedDB. Log và checksum nằm cạnh báo cáo `SITE_R14_BROWSER_HARNESS_QA.json`.

Chưa chạy full suite, build, lint toàn repo, stress, browser hoặc deploy trong worktree này. Consumer `R4-19-16` đã có source và nhóm browser thứ năm; kết quả DOM/CSS/IndexedDB của nhóm này vẫn chờ chạy thật. Hiệu ứng được kiểm trong trang render cô lập sau commit thật; chưa suy ra toàn bộ app hookup hoặc tiến trình tự kiếm từ nhóm đó.
