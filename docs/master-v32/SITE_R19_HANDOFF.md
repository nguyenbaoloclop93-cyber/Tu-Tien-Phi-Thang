# R19 — nguồn tích hợp và bản dự phòng đã kiểm chứng cục bộ

SOURCE: `3e2439111e1a1b553eff0924642a6793af61d1c9`

Tree: `786e0627941d67671584fe1fcffdb5fde96f913a`

BASE: `f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1`

Release: `0.4.27-site-r4-r19`

## Thay đổi thực tế

AUTO11 nay kiểm cả chỗ chứa đầu ra vật phẩm hiếm trước khi gọi owner thu thập. Khi kho hiếm đầy, mẻ vẫn chờ nhận; không ghi thành công, cộng bộ đếm hoặc kết thúc workflow giả. Sau khi giải phóng chỗ, owner nhận đúng phần thưởng. Không đổi capacity, reader, engine, finishGather hoặc executeBudgeted.

Bốn NPC Lâm An, Lâm Lan, Lâm Khôi và Lâm Ấn có tám câu thoại riêng, đã review toàn bộ. Chỉ bốn mảng thoại đổi: metadata của 200 NPC, 196 NPC còn lại và toàn bộ 550 nhiệm vụ giữ nguyên. Phép đối chiếu lịch sử xác nhận toàn danh mục trước khi hoàn nguyên đúng tám chuỗi; không thay golden cũ hoặc chiếu bỏ trạng thái người chơi.

## Gate cục bộ

| Kiểm tra | Kết quả |
|---|---:|
| Node đầy đủ | 1.608/1.608 PASS, 0 fail/skip |
| Lint | 447 module, 1.283 import |
| Build | 1.392 tham chiếu, 657 file |
| Worker đã biên dịch | 8.679 kiểm tra PASS |
| Asset hiện hành | 3.591 binding, 213 owner, 431 ảnh giữ nguyên byte |

377 SVG gốc, 52 WebP, hai PNG và hai font vẫn đúng ID/hash/path. Không tạo lại ảnh. Save V8, DB3 và OPT6 giữ nguyên; kiểm tra cục bộ không thay thế kiểm thử IndexedDB thực.

Manifest runtime: `882f4cec86c835a515cf75d548b4c5ff47a3890878f76e6ea89639387c093eb7`. Direct runtime: `bc375cae17d25b20f01cea42e216c2c430e7b1aded4b848c57828b06d4570129`. Các nhóm browser gồm 160 chức năng, 14 UI audio và 10 combat audio vẫn PREPARED_NOT_EXECUTED. Khi Preview được giải quyết quyền sở hữu, dùng checkout đúng SOURCE cùng cờ expected source/harness/runtime; không bỏ gate để chạy nhầm nguồn.

## Dự phòng

Nhánh mới `development/site-r19-compatible-fallback` đã được push và đọc lại đúng SOURCE `d205a904471e769a2a55257e0d0896e0f57f5861`. Bản này giữ sửa AUTO11, đạt 1.344/1.344 Node và 8.497 Worker. Có 237 phép đọc/import đối chiếu 27 trường hợp hiện hành; 16 owner giống R19, hai owner UI khác để bỏ âm chiến đấu mới.

Rollback khôi phục lời cũ của 330 nhiệm vụ phụ và bốn NPC, nhưng giữ ID, tiến độ và journal. Chưa thực hiện rollback/cache/preference trên trình duyệt. Hai fallback lịch sử fbd473 và fe5 được bảo toàn; fbd473 chưa có guard AUTO11 mới.

## Chưa phát hành

GitHub transfer R18 đã bị automatic approval review chặn vì chưa có xác nhận chính xác repository/payload. Hai trong 49 phần đã tải trước khi bị chặn; không có ref/import/CI. Câu hỏi cụ thể đã gửi nhưng chưa có trả lời. Nguồn R19 này chưa thử chuyển sang GitHub, không được gán CI của nguồn khác.

Preview dùng chung chưa được xác định quyền sở hữu. Site chính thức hiện hữu đăng ký STABLE và phát hành qua main đang được bảo vệ; ngoại lệ đúng đích chưa được trả lời. Site vẫn v13; không tạo Site thay thế hoặc tác động main/Beta/STABLE.

## Tiếp tục

R19 giữ 220 nhiệm vụ chính, 330 nhiệm vụ phụ đã có nội dung riêng và 200 NPC thật. Tại nguồn này còn 194 NPC dùng thoại theo mẫu vai trò. Bốn component R20 cho 194 NPC đã được biên tập/kiểm thử riêng; cần ghép qua phép bảo toàn toàn danh mục rồi chạy full gate, không gán kết quả component cho nguồn ghép.

Index giữ 400 phân loại gốc và 53 delta có bằng chứng riêng; không có phần trăm hoàn thành cảm tính hoặc tuyên bố 53 tính năng đã nghiệm thu toàn diện. Hồ sơ QA, asset và fallback nằm trong SITE_R19_SOURCE_QA.json và evidence/r19/. Checkpoint kế tiếp phải ghi HEAD cuối đã push, SOURCE cố định ở trên và đúng trạng thái blocker.
