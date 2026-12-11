# Vạn Yêu Tranh Phong — 20 nhiệm vụ chính tại Xích Viêm Sơn Mạch

Task `SITE-R13-EMBER-STORY-01`, base `b7b36a9cd0a5e4e473ea970d0c7af03f6833737f`.

Lô này thêm 20 mô tả riêng và16 tiêu đề cho các ID đang có của chương 4. Bốn mục tiêu legacy giữ nguyên. Nội dung dựa trên địa điểm, NPC, đối thủ và điều kiện thử thách thực tế trong catalog; không tạo vật phẩm thưởng, nhánh lựa chọn hoặc cơ chế mới. Mốc kết chương vẫn là `master.quest.04.main.20`.

Toàn bộ550 record cơ chế,530 record ngoài phạm vi,80 nhiệm vụ chính đã biên tập trước đó và200 NPC/hội thoại giữ nguyên theo baseline. Tổng thưởng20 nhiệm vụ vẫn là716 linh thạch. Cả hai view và handler nhận thưởng thật được kiểm bằng nhân vật fixture hợp lệ qua strict Save8 reader; render không thay state, nhận lại không thêm thưởng.

Bộ kiểm thử liên quan đạt82/82, không lỗi hoặc skip. Trước tích hợp, kiểm bảo toàn đã đạt và5 kiểm nội dung/hiển thị chưa đạt vì module chưa nối vào catalog. Các baseline lịch sử không thay hash mong đợi; helper chỉ chiếu nội dung chương mới về snapshot cũ sau khi xác minh toàn bộ phạm vi thay đổi.

Có100/220 main quest với overlay văn bản riêng sau lô này; đây không phải chứng nhận mọi objective là cơ chế độc lập hoặc toàn bộ400 tiêu chí R4 đã đạt. Browser ở320/375px, IndexedDB thật trên source tích hợp và tiến trình tự kiếm vẫn có phạm vi kiểm chứng riêng. Không push/phát hành riêng; không sửa Save8,DB3,asset hoặc metadata release.
