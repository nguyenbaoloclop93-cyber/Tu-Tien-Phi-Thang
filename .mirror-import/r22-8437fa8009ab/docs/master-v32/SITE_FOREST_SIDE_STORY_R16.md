# Hắc Phong Lâm: 30 nhiệm vụ phụ hiện hữu

Component bắt đầu từ `79fd8d2fac41928ad40dfb16e0d96020e7af1234`. Thêm lời văn và tên riêng cho đúng30 ID `master.quest.01.side.01..30`, gắn vào catalog runtime. Chỉ `nameVi` và `desc` thay đổi.

Toàn bộ550 cơ chế nhiệm vụ,220 văn bản chính tuyến,300 nhiệm vụ phụ ngoài phạm vi,200 NPC, Save8/DB3/OPT6 và431 ảnh vẫn giữ nguyên. Đơn giao hàng dùng Mộc Tâm (`mat03`) với tổng15; tổng thưởng nhiệm vụ của fixture là355 linh thạch, không cộng chiến lợi phẩm/trial hay tự coi là phần thưởng cố định cho mọi build.

6 kiểm thử mới đạt,20 kiểm thử affected đạt, lint362 module/1251 import đạt. Các ca đi qua20 trận thật,9 trận trial thật,30 lần nhận thưởng, đọc save, import preview, toàn bộ thử nhận lại, pure renderer và5 controller actions. Dữ liệu khởi tạo nâng cao là fixture tổng hợp; không chứng nhận cân bằng tiến trình tự nhiên.

Mẫu biên tập6/30 đã được agent release_audit đối chiếu độc lập với mục tiêu thật. Đặc biệt, đối thoại theo `targetId`, không ép quay lại NPC trong metadata; trial cuối thắng Hùng Thiết Bì tại Đèo Phong Ngữ trong75 giây.

## Gate còn lại

50 kiểm thử lời văn lịch sử có44 PASS/6 FAIL tại cùng assertion ngoài-scope410, vì30 văn bản phụ mới nằm trong hash cũ. Giữ nguyên các expected hashes và helper cũ trong component. Root sẽ tích hợp với30 nhiệm vụ phụ Thanh Vân Thôn, xác minh toàn bộ60 delta trước một adapter chung, rồi chạy full regression. Browser chưa chạy do khóa Preview; chưa phát hành.
