# R18 — checkpoint đã kiểm chứng

Bản **0.4.27-site-r4-r18** đã qua các cổng kiểm tra cục bộ. Đây là bằng chứng cho phạm vi ghi rõ bên dưới; chưa phải chứng nhận hoàn tất toàn bộ 400 yêu cầu.

## Nguồn và kết quả

- Nguồn trình duyệt cố định: `82803d413aa5dc5a17a9818e722ff5042285fee7`.
- Runtime SHA-256: `fceeff7eb267bc9ad311847cd5ce12803d652c58e423ec91d9fbaee917a94de3`.
- Node: **1.297/1.297**, không lỗi hoặc bỏ qua, trên nguồn `8240de04d9b2ebd3cab9485caaa864da55331eda` trước bước chuẩn bị nhãn phát hành/cache.
- Worker sinh từ runtime cuối: **8.497** kiểm tra đạt, 643 tài nguyên, không gọi mạng.
- Chromium thực: **153/153** nhóm đạt; toàn bộ mã, harness và báo cáo đầu vào được ràng buộc hash không đổi trong phiên chạy.
- Ghim Bến Trúc, tải lại, mở sổ tay 200 NPC, chuyển trang và lọc Độ Kiếp được thao tác qua giao diện thật. Bộ lọc trở về Tất cả sau tải lại, dấu ghim vẫn còn.

Chiều rộng iframe yêu cầu 320/375 px có phần nội dung 305/360 px do thanh cuộn dọc 15 px. Không tràn ngang; các biên được kiểm theo phần nội dung thực. Không sửa CSS để che thanh cuộn.

## Thay đổi runtime

1. Ghim địa điểm theo nhân vật, lưu ngoài Save V8; xác minh quyền mở vùng, chủ sở hữu hiện tại và giới hạn 100.
2. Sổ tay chỉ đọc cho NPC đã trò chuyện, 12 thẻ mỗi trang, lọc theo giới và điều khiển gắn với nhân vật đang chọn.
3. Hiển thị điều kiện nhiệm vụ từ quy tắc mở khóa hiện hành, giữ quyền cũ và tránh lặp tên nhiệm vụ đã hiển thị.

Cây gameplay và tài nguyên giữ nguyên byte so với R15/R16. Bằng chứng âm thanh R16 chỉ được dùng lại khi module/harness khớp hash; không ghi nhận một lượt thử âm thanh R18 mới.

## Tiến trình đạt được bằng cơ chế thật

Hành trình headless dùng lệnh/chủ sở hữu/settlement hiện hành đã nhận đủ **220 chính tuyến + 330 nhiệm vụ phụ**, hoàn thành và nhận thưởng **110 thử luyện**, trò chuyện **200 NPC**, có lượt thăm dương ở **55 địa điểm**. Không cấp tài nguyên, sửa cấp độ hoặc ghi đè RNG để vượt điều kiện. Đồng hồ mô phỏng và một cấu hình nhân vật được dùng; chưa xác nhận thời lượng chơi của người thật hoặc cân bằng mọi cấu hình.

Trình duyệt nhập đúng nhân vật đã kiếm được 220 nhiệm vụ chính, tiếp tục 6 nhiệm vụ phụ bằng lệnh giao diện và IndexedDB thật. Báo cáo riêng xác minh nhập/xuất/sao chép toàn bộ nhân vật hoàn tất thế giới, giữ lịch sử và bản lưu nguồn. Điều này không có nghĩa là 550 nhiệm vụ được chơi lại toàn bộ trong trình duyệt.

## Lỗi đã giữ bằng chứng và sửa

- Lượt Node đầu: 1.274 đạt, 22 lỗi do gợi ý mới lặp tên nhiệm vụ đang được hiển thị. Sửa giao diện và thêm hồi quy; các kiểm thử cũ được giữ nguyên.
- Lượt trình duyệt đầu: 146 đạt, 7 lỗi do bộ đo giả định không có thanh cuộn desktop. Sửa cách đo viewport trong QA, không sửa runtime.
- Clone CI depth1 đầu không có đối tượng commit lịch sử. Chuyển sang ràng buộc cây gameplay bất biến đã xác minh, giữ kiểm tra hash và nguồn sạch; clone depth1 đạt 3/3.

## Chuyển giao và phần còn lại

Đã đồng bộ đủ 427 phần của gói nguồn 76.749.100 byte lên đúng kho riêng được cho phép. Actions nhập nguồn thành công; cây gốc 1.284 tệp được kiểm tra độc lập. Bước tiếp theo là delta R18, CI đúng candidate và nâng Preview riêng. CI nhập gói nguồn không được tính là CI của candidate R18.

Checkpoint 12 luồng đã được cập nhật, giữ nguyên các phụ thuộc phối hợp có vòng. Lập chỉ mục 400 yêu cầu lịch sử được giữ nguyên. Toàn bộ 35 mục thiếu chính sách đã có phạm vi rà soát nguồn (5 mục trước và 30 mục mới), nhưng chưa có cơ sở để tự đặt chính sách hay chuyển đổi owner dữ liệu. Bản gốc đầy đủ Ultimate A–F và phép đo hiệu năng với điều kiện thiết bị/CPU/heap tương đương vẫn chưa đủ.

Site chính thức hiện trỏ vào native main và được registry ghi là STABLE, nằm trong chỉ thị bảo toàn. Chỉ xử lý ngoại lệ hẹp cho mục tiêu này sau khi có candidate, CI và Preview cụ thể để duyệt. GitHub main, Beta, dữ liệu người chơi và Save V8/DB3 được bảo toàn.

Báo cáo JSON cùng tên liên kết toàn bộ bằng chứng theo SHA-256 và phân biệt nguồn Node, nguồn trình duyệt, nguồn checkpoint và nguồn GitHub.
