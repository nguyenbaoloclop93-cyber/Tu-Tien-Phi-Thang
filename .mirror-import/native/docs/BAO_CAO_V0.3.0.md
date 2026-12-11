# Tu Tiên Phi Thăng · Vạn Pháp Quy Tông

**V0.3.0-rc.1 · In Development · 08/12/2026**

Có thể tiếp tục nhân vật V0.1.0 và V0.2.0 hoặc tạo nhân vật mới. Từ **Tu đạo → Tàng Kinh Các**, mở **Dẫn Khí Quyết**, lĩnh ngộ rồi trang bị vào ô Tâm pháp. Tại Luyện Khí, người chơi chọn chủ tu và trang bị thần thông đầu tiên. Mốc Kim Đan mở phụ tu và dung hợp.

## Phạm vi có thể chơi

| Nhóm | Nội dung trong bản thử |
|---|---|
| Trường phái | 10 con đường, chủ tu và phụ tu, điều kiện mở, chi phí đổi, cơ chế hoặc hệ số riêng trong giao chiến. Hỗn Độn Tu cần Nguyên Anh, thức tỉnh hai lần và 12 ngộ tính. |
| Công pháp | 100 bí tịch có ID, mô tả, nguồn gốc, điều kiện và bộ chỉ số. Tìm, lọc, so sánh, yêu thích, khóa, học, trang bị, nâng cấp và xử lý bản trùng. Trang bị công pháp thay đổi chỉ số thực. |
| Chiến đấu | 60 thần thông gắn với công pháp nguồn. Tối đa ba ô theo cảnh giới. Chọn thứ tự và điều kiện xét, dùng linh lực và tính hồi chiêu. 15 nguyên tố, cơ chế sát thương và cộng hưởng. |
| Căn cơ và thiên phú | 18 thể chất gồm ba thể chất kế thừa, 40 thiên phú bồi dưỡng, 48 nút trong tám nhánh và tám kinh mạch. Có thức tỉnh linh căn, tiến hóa thể chất, đặt lại cây, củng cố căn cơ và đột phá hoàn mỹ. |
| Ngộ đạo | Bế quan một phút theo mục tiêu, tĩnh tâm 30 giây, tâm ma, đạo tâm, Đốn Ngộ và cơ duyên tìm sách. Có nghi thức dung hợp và 10 truyền thừa gắn với thắng trận tại khu vực. |
| Kinh tế | 15 vật liệu tu đạo và tám loại đan dược mới. Nhận sách qua chiến đấu, thành tựu, thương nhân, việc của thủ thư, ngộ đạo và truyền thừa. 16 thành tựu tu đạo có điều kiện nhận thưởng một lần. |
| Cấu hình | Năm bộ ban đầu và tối đa 12 bộ. Tạo, lưu, đổi tên, sao chép, xóa và áp dụng lúc nghỉ. Bộ lưu giữ mã trang bị, ô công pháp, thần thông, thứ tự, điều kiện, chiến thuật và thiết lập dùng đan. Báo ô thiếu khi trang bị đã bán hoặc phân giải. |
| Tự động và ngoại tuyến | Bật riêng từng hoạt động. Hạn mức chung, hạn mức riêng theo hoạt động có tiêu hao, mức dự trữ linh thạch/vật liệu và chọn kinh mạch mục tiêu. Bảng thu hoạch hiển thị cả thuần thục, điểm ngộ đạo, tầng mạch và số lượt đã dùng. |
| Giao diện | 13 màn hình chính, gồm tổng quan và trang Tu đạo với 10 mục. Hỗ trợ sáng/tối, hướng dẫn ngắn theo nhân vật, PWA và tài nguyên cục bộ. |

## Bảo toàn bản lưu

Lược đồ nhân vật tăng từ 2 lên 3. Phép chuyển đổi sao chép bản cũ, giữ nguyên ID, tài nguyên, trang bị, cấu hình săn, lịch sử, độ khó, trạng thái RNG và trận đang dở. Chủ tu và phụ tu để trống. Điểm thiên phú hồi tố bằng ba lần số đại cảnh giới đã đạt. Sau lần cấp đầu, game theo dõi đại cảnh giới đã tính.

IndexedDB dùng cùng tên và cùng kho trên cùng địa chỉ Site. Việc lưu bản gốc trước chuyển đổi, cập nhật bản chính và bản dự phòng nằm trong một giao dịch. Ô mới hơn lược đồ hỗ trợ bị chặn ghi. Có thể xuất bản gốc trong Cài đặt. Nhập tệp JSON tạo ô riêng. Để giữ tiến trình khi đổi máy, trình duyệt hoặc xóa dữ liệu trang, người chơi có thể mang theo bản xuất JSON.

## Kết quả kiểm thử

| Phép thử | Kết quả quan sát |
|---|---|
| Node.js | 64/64 đạt. Bao gồm hồi quy Khởi Nguyên và Bước Vào Tu Chân. |
| Chrome | 34/34 đạt trên hồ sơ cục bộ. Bao gồm 20 lượt ghi đồng thời, hai thẻ nhận thu hoạch cùng thời điểm, khôi phục, từ chối lược đồ mới hơn, học, trang bị, chọn trường phái, cấu hình và hạn mức. |
| Bố cục | Đo 13 màn hình và 10 mục Tu đạo tại 320, 390, 768 và 1.366 px. Chiều rộng nội dung nằm trong khung ở toàn bộ trường hợp đã đo. |
| Migration | Mẫu V0.1 đang đánh giữ tài nguyên và lượt đánh. Đối chiếu từng trường V0.2 với mẫu sau migration. Chạy chính bản V0.2 ở commit 3486751 để lấy kết quả đối chứng sau trận. Bản mới cho cùng kho đồ, hành trình, tiền, tu vi, RNG và số trận thắng. |
| Ngoại tuyến | Mô phỏng từ 10 phút tới 365 ngày, áp trần của độ khó và chặn cộng lần hai. Chạy tự săn bốn trận mỗi trường phái. Tắt máy chủ cục bộ, mở lại đúng nhân vật Kim Đan, đánh dấu bí tịch và tải lại lần nữa. Dấu yêu thích vẫn còn. |
| Cập nhật PWA | Quan sát bộ giao diện cũ và mới cùng tồn tại khi tab cũ đang mở. Đóng các thẻ rồi chạy lại bộ kiểm thử bằng bộ cache mới. |
| Thần thông | Đã học, trang bị và đọc lại dữ liệu chiến đấu của đủ 60 thần thông. Có ca riêng cho kỹ năng chủ động, bị động, hồi chiêu, linh lực và thuần thục qua sử dụng. |

### Cân bằng trong 600 trận có thể tái lập

Mỗi trường phái đấu 60 trận ở cùng cảnh giới 17, với một thần thông nhập môn của phái. Mỗi nhóm gồm bốn đối thủ từ quái đầu game đến Boss vùng, ba độ khó và năm hạt giống ngẫu nhiên. Các số liệu mô tả cấu hình thử này. Một đợt riêng kiểm tra các tổ hợp ở ba mốc cảnh giới dưới đây.

| Trường phái | Thắng / 60 | Giây mỗi trận, trung bình | Tổng đan đã dùng |
|---|---:|---:|---:|
| Kiếm Tu | 51 | 6,8 | 35 |
| Thể Tu | 51 | 8,1 | 31 |
| Pháp Tu | 50 | 8,1 | 36 |
| Ma Tu | 50 | 7,4 | 36 |
| Hồn Tu | 50 | 10,1 | 33 |
| Trận Tu | 52 | 11,1 | 34 |
| Đan Tu | 50 | 8,5 | 38 |
| Thú Tu | 50 | 7,0 | 32 |
| Phật Tu | 51 | 8,2 | 34 |
| Hỗn Độn Tu | 50 | 8,7 | 36 |

### Thử tổ hợp đầu, giữa và cuối Phàm Giới

Thêm 504 trận với đối thủ thường, tinh anh và Boss tại vùng tương ứng, ba độ khó và hai hạt giống. Ở mốc 5 dùng một thần thông của chủ tu. Ở các mốc 13 và 37 dùng ba thần thông, trong đó một thần thông từ phụ tu. Ở mốc cuối có cả bí tịch dung hợp và bí tịch truyền thừa. Hỗn Độn Tu chỉ tham gia ở mốc đã mở. Nhân vật thử nhận trang bị ngang nhau và đủ vật liệu để cô lập ảnh hưởng của cấu hình.

| Mốc | Thắng / trận | Giây/trận | Tổng đan dùng | Linh lực giảm ròng/trận |
|---|---:|---:|---:|---:|
| Luyện Khí, bậc 5 | 142 / 162 | 8,2 | 114 | 24,3 |
| Kim Đan, bậc 13 | 130 / 162 | 5,6 | 122 | 25,5 |
| Cuối Phàm Giới, bậc 37 | 136 / 180 | 28,3 | 168 | 143,5 |

Mức linh lực giảm ròng tính ngay lúc kết thúc trận, sau tác động của hồi linh và đan dược. Các trận cuối dài hơn và đòi hỏi lượng linh lực lớn hơn. Cả 1.104 trận kết thúc trong giới hạn và cho bản lưu đọc lại được.

## Sửa lỗi và quyết định thiết kế

- Sửa cộng hai lần linh thạch ở bảng thu hoạch khi một trận theo luật V0.1 kết thúc ngoại tuyến. Số tiền thực tế và bộ đếm thu nhập dùng cùng nguồn kết quả.
- Một loại thể chất chỉ cấp điểm thiên phú cho lần thức tỉnh đầu. Cấu hình đã bán trang bị được áp dụng từng ô và có thông báo cụ thể.
- Xác nhận trả phí đọc lại điều kiện trong giao dịch lưu. Hành động có mã riêng để ngăn gửi lại cùng lệnh. Hai tab đặt cùng trạng thái công tắc sẽ lưu đúng ý định.
- Người chơi chọn đột phá hoàn mỹ cần hoàn tất một phiên ngộ đạo ở cảnh giới hiện tại trước mỗi lần thử. Ngộ đạo và săn quái chiếm cùng vị trí hoạt động chính.
- Dùng game tĩnh chạy trực tiếp qua HTTPS. Các module, tranh, biểu tượng và phông chữ đi trong bộ PWA. Game không yêu cầu máy chủ lưu nhân vật. Hệ thống tông môn, nghề nghiệp và các giới sau nằm trong lộ trình.

## Trạng thái nghiệm thu và bàn giao

**Giai đoạn F.** Phần còn mở là kiểm tra cài từ trình duyệt, khởi chạy từ màn hình chính và phục hồi sau khi hệ điều hành thu hồi tiến trình trên Android/iOS vật lý. Đã thử các cấu hình cấp cao trong mô phỏng. Nhịp tiến triển khi người thật chơi từ đầu tới cuối còn cần phản hồi. Tình trạng phát hành là **In Development**. Chưa phát hiện lỗi làm mất ô lưu trong các phép thử nêu trên.

Mã luật ở `dist/game`, màn hình và thao tác ở `dist/ui` và `dist/app.js`. Các bộ thử và mẫu dữ liệu nằm trong `tests`. Cấu hình Sites, tài nguyên, bản khóa phụ thuộc, Master Prompt và các prompt cập nhật đi cùng gói nguồn. Đọc HANDOVER.md để tái chạy. Khi nghiệm thu tiếp, dùng bản sao JSON trên hai thiết bị thật, chỉ phát hành bản ổn định sau khi hoàn tất các điều kiện còn mở.

## Bản triển khai trên Sites

Ngày 08/12/2026, Sites xác nhận triển khai thành công mã 624b44e2dd1481eee49ee424ff2173c1c51033e3 vào đúng dự án đang vận hành. Địa chỉ https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site/ dùng quyền truy cập riêng hiện có. Phiên triển khai appgdep_6b1763a2b27c8191901049c31067bb99 đạt trạng thái succeeded. Trình duyệt kiểm tra đã mở được cổng đăng nhập của Site. Các ca chơi, nhiều thẻ và ngoại tuyến chạy trên bản cục bộ cùng mã game.
