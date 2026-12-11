# Site 0.4.27: bản thay đổi để kiểm tra

Bản này phát triển tiếp từ đúng Site đang chạy (`89f45f2`). Nó giữ catalog 1.257 vật phẩm, 992 trang bị, 600 kỹ năng, 55 khu vực, dữ liệu mở rộng và quyền sở hữu đang có.

## Hành vi thay đổi

- **377 SVG nguyên byte** được gắn theo 112 ID trang bị gốc và 265 ID vật phẩm. 44 WebP cũ còn nguyên; ảnh lỗi hiện glyph và khung dự phòng. SVG tải khi cần, tránh thêm 377 yêu cầu lúc cài cache.
- Giảm linh lực và hồi chiêu áp dụng cho kỹ năng cơ bản và đạo thuật dự phòng. Hệ 600 kỹ năng không bị giảm lần hai. Trận Master1 và trận cũ giữ quy tắc trước.
- Chương mới kết thúc bằng nhiệm vụ thứ 20. Quyền mở chương đã kiếm ở mốc `.04` của bản lưu cũ vẫn còn; không phát thưởng bù. Toàn bộ 44 story ID và 506 campaign ID giữ nguyên.
- Kết quả trận trước không còn bị đếm lại khi bắt đầu trận mới hoặc chia thời gian ngoại tuyến thành nhiều nhịp.
- Lệnh lint kiểm từng module; phần tổng kết trang bị hiển thị đúng 38 ô. Bản bảo vệ vật phẩm yêu thích và lô quý trong AUTO đã được commit trước tại `1e4d644`.

## Kiểm chứng

**745/745 Node tests đạt**, không có bài bỏ qua. Đã kiểm cú pháp 262 module và đích của 1.160 import tương đối; 609 tài nguyên runtime build thành công. Bộ kiểm Worker thực hiện 8.055 assertions trên byte, MIME, manifest, cache, routing và identity với tài khoản tổng hợp. Các nhóm kiểm thử trọng điểm có chồng lặp và không được cộng thêm vào 745.

Browser và IndexedDB thật chạy riêng sau commit. Báo cáo 70 browser checks của fork GitHub R4 không được gán cho bản Site này. Xem `SITE_R4_INTEGRATION.json` và các báo cáo trong `evidence` để kiểm tra nguồn, hash và các gate còn lại.

## Dữ liệu và rollback

Save V8, DB3 và OPT6 giữ nguyên. Story đọc v1/v2 và ghi v2 trong mutation. Envelope gốc được lưu trong cùng giao dịch trước lần nâng đầu. Reader cũ chỉ biết story v1 sẽ chặn save v2.

Không rollback đơn giản về mã Site v13 sau khi có tiến trình mới. Phải giữ reader tương thích, hoặc bảo toàn và xuất tiến trình về sau khi phục hồi snapshot. Không reset dữ liệu người chơi.

## Trạng thái

Đây là bản development đã qua kiểm thử cục bộ, đang chờ browser và đích phát hành. Chưa đổi Site v13, main, Beta hoặc STABLE. 400 mục R4 và toàn bộ backlog lịch sử chưa được chứng nhận hoàn tất.
