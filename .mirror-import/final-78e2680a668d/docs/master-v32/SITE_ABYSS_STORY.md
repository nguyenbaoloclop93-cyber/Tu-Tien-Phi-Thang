# Phàm Giới Đại Kiếp — 20 nhiệm vụ chính tại Thiên Uyên

Task `SITE-R13-ABYSS-STORY-01`, base `75318293953cdef559439dfd36beebabee80565c`.

Lô này thêm 20 mô tả riêng và16 tiêu đề cho các ID đang có của chương 9. Bốn mục tiêu legacy giữ nguyên. Nội dung dựa trên địa điểm, NPC, đối thủ và điều kiện thử thách thực tế trong catalog; không tạo vật phẩm thưởng, nhánh lựa chọn hoặc cơ chế mới. Mốc kết chương vẫn là `master.quest.09.main.20`.

Toàn bộ550 record cơ chế,530 record ngoài phạm vi,180 nhiệm vụ chính đã biên tập trước đó và200 NPC/hội thoại giữ nguyên theo baseline. Tổng thưởng20 nhiệm vụ vẫn là1236 linh thạch. Cả hai view và handler nhận thưởng thật được kiểm bằng nhân vật fixture hợp lệ qua strict Save8 reader; render không thay state, nhận lại không thêm thưởng.

Bộ kiểm thử liên quan đạt112/112, không lỗi hoặc skip. Trước tích hợp, kiểm bảo toàn đã đạt và5 kiểm nội dung/hiển thị chưa đạt vì module chưa nối vào catalog. Các baseline lịch sử không thay hash mong đợi; helper chỉ chiếu nội dung chương mới về snapshot cũ sau khi xác minh toàn bộ phạm vi thay đổi.

Có200/220 main quest với overlay văn bản riêng sau lô này; đây không phải chứng nhận mọi objective là cơ chế độc lập hoặc toàn bộ400 tiêu chí R4 đã đạt. Browser ở320/375px, IndexedDB thật trên source tích hợp và tiến trình tự kiếm vẫn có phạm vi kiểm chứng riêng. Không push/phát hành riêng; không sửa Save8,DB3,asset hoặc metadata release.
