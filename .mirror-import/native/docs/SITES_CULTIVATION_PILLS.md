# Đan Các V3 trên Site

## Nguồn và phạm vi

Gói này chuyển hợp đồng linh đan từ Master `783f1c89a9573d199acda247ab352e025121b693` vào Site đang phát triển từ `14efbcb43729a92c1d151b00b00d2ac096762906`. Danh mục giữ nguyên 30 ID của TTPT-PILL-001 R1 (`fec00a7`); không thay ID của đan dược cũ. Mã mới dùng module Site riêng, không thay toàn bộ runtime Master vào Site.

Phạm vi thực thi gồm 30 linh đan, 180 tổ hợp ID/phẩm chất, 30 công thức thật trong hàng đợi Bách Nghệ, giao dịch có phẩm chất rõ ràng, sử dụng thủ công và tự động, bộ đếm/kháng/hiệu lực, UI Đan Các, và kiểm thử tích hợp engine. Đây là một gói trong đợt cập nhật hiện tại; không đại diện cho việc nghiệm thu tất cả 20 gói Master hoặc 300 mục nâng cấp.

Chỉ cập nhật Site. Beta được giữ nguyên. Luật tu luyện và đột phá nền vẫn là `beta-a69dd2d`; khi không có linh đan đang có hiệu lực, engine tiếp tục dùng đường tính toán hiện hành. SaveVersion 8 và IndexedDB 3 được giữ. Chính sách tương thích client thuộc phần tích hợp phát hành của root.

## Danh mục và luật dùng

Mỗi hậu tố dưới đây có ba ID: `pill_fixed_exp_<hậu tố>`, `pill_time_rate_<hậu tố>`, `pill_crit_rate_<hậu tố>`.

| Cảnh giới | Hậu tố ID | Tu vi tức thời | Tốc độ tu luyện | Bạo kích tu vi |
|---|---|---|---|---|
| Luyện Thể | `luyen_the` | Tụ Khí Tán | Hoạt Huyết Hoàn | Khai Khiếu Đan |
| Luyện Khí | `luyen_khi` | Dẫn Linh Đan | Thanh Linh Đan | Linh Giác Đan |
| Trúc Cơ | `truc_co` | Bồi Nguyên Đan | Tụ Linh Đan | Thông Mạch Đan |
| Kim Đan | `kim_dan` | Tụ Nguyên Đan | Thiên Nguyên Đan | Kim Tủy Đan |
| Nguyên Anh | `nguyen_anh` | Uẩn Anh Đan | Tử Phủ Đan | Linh Hồn Đan |
| Hóa Thần | `hoa_than` | Ngưng Thần Đan | Tụ Thần Ngộ Đạo Đan | Thần Niệm Đan |
| Luyện Hư | `luyen_hu` | Thái Hư Đan | Động Hư Đan | Phá Vọng Đan |
| Hợp Thể | `hop_the` | Hỗn Nguyên Đan | Quy Nhất Đan | Thiên Tâm Đan |
| Đại Thừa | `dai_thua` | Vạn Pháp Đan | Vô Cực Đan | Đại Đạo Đan |
| Độ Kiếp | `do_kiep` | Tạo Hóa Tiên Đan | Cửu Chuyển Linh Đan | Hồng Mông Đan |

| Phẩm chất | Mã grade | Hệ số công hiệu | Đan độc mỗi viên |
|---|---:|---:|---:|
| Phế phẩm | 0 | 25% | 25 |
| Hạ phẩm | 1 | 60% | 15 |
| Trung phẩm | 2 | 100% | 8 |
| Thượng phẩm | 3 | 135% | 3 |
| Cực phẩm | 4 | 175% | 0 |
| Hoàn mỹ | 5 | 220% | 0 |

Chỉ dùng đúng đại cảnh giới và ngoài trận. Phẩm chất phải có trong tồn kho đã phân loại; một stack chưa có grade không được tự chuyển thành Trung phẩm. Kiểm tra vật phẩm khóa/yêu thích, dự trữ từng phẩm, dự trữ Thiên Cơ, dự trữ Phàm Giới và các quỹ mục tiêu trước khi tiêu hao. Không cho đan độc vượt 100.

- Tu vi tức thời: cơ sở 5% ngưỡng tu vi hiện tại, nhân công hiệu và kháng. Tính bằng BigInt; nhận tối đa khoảng trống còn lại của ngưỡng. Mỗi cấp tối đa 5 viên, chỉ tiến cấp về phía trước mới đặt lại bộ đếm. Không tự đột phá, không tịch thu tu vi dư đang có.
- Tốc độ: cơ sở 15–40% theo cảnh giới; công hiệu sau phẩm chất và kháng tối đa +60%. Thời lượng từ 30 phút đến 24 giờ tu luyện đã được quyết toán.
- Bạo kích: cộng xác suất vào nền hiện hành của Site, trần tổng 50%. Hệ số tu vi khi bạo kích 2–2,5 lần theo cảnh giới, tối đa 2,5 lần. Dùng cùng số ngẫu nhiên xác định theo giây của engine; không lấy thêm RNG chiến đấu.
- Kháng tách theo đại cảnh giới và dòng đan: mỗi viên thường tăng 2 điểm phần trăm giảm công hiệu, Hoàn mỹ tăng 1; trần 20. Mỗi giờ tu luyện hữu hiệu giảm 2 điểm. Buff giữ công hiệu tại thời điểm sử dụng.
- Thời lượng buff và hồi kháng chỉ chạy khi có quyết toán tu luyện; nghỉ, khai khoáng và sản xuất chủ động giữ nguyên. Buff tiếp tục khi nhân vật đang tu luyện trong trận. Chuyển đại cảnh giới xóa buff của cảnh giới trước.

## Tự động và tính nhất quán

AUTO mặc định tắt. Cực phẩm và Hoàn mỹ cần bật quyền riêng. AUTO tạm dừng khi đan độc đạt 30, không thay buff đang chạy, không dùng đan tu vi nếu phần vượt ngưỡng sẽ bị lãng phí, và tuân theo mọi dự trữ giống thao tác thủ công.

Engine chỉ thử một lần trong mỗi giây thực; `auto.lastSecond` được lưu để tránh dùng thêm khi chia nhỏ tick hoặc tải lại trang. Ưu tiên dòng buff trước tu vi tức thời, sau đó chọn ít độc hơn và công hiệu cao hơn theo thứ tự ổn định. Nút dùng, hành động túi đồ và Bách Nghệ đều đi qua cùng một hàm tiêu hao V3. Nhiệm vụ phục dụng đan được ghi một lần tại thời điểm giao dịch, sau chốt receipt.

Namespace tùy chọn `cultivationPills.version = 1` chứa revision, bộ đếm cấp, hai buff, kháng, phần lẻ tu vi, AUTO và tối đa 48 receipt. Save cũ không tự có namespace chỉ vì mở UI. Các trường chưa biết được giữ. Thao tác có mã giao dịch và revision; retry cùng mã trả lại kết quả trước, mã trùng khác payload hoặc revision cũ bị từ chối trước khi tiêu hao.

Phần lẻ cũ `carry` vẫn có đơn vị 1/100000 tu vi. `qiRemainder` lưu phần dưới một đơn vị carry để các hệ số phẩm chất không mất số lẻ khi chia nhỏ thời gian. Các kiểm thử xác nhận số dư trên trần kỹ thuật và số dư 200 chữ số được giữ nguyên.

## Kinh tế và đường nhận

30 công thức `brew_<pill ID>` tái sử dụng hai thảo dược thật thuộc cùng cảnh giới. Lượng nguyên liệu theo dòng lần lượt là 3+2, 4+2 và 4+3; phí cơ sở bằng 10% tổng giá tham chiếu nguyên liệu, làm tròn lên. Thời gian cơ sở tăng theo cảnh giới; không sinh sản phẩm tức thời.

Nghề Luyện Đan được mở từ Luyện Thể để có đường tiếp cận gói mới. Toàn bộ công thức đan cũ vẫn giữ yêu cầu stage tối thiểu 5. Công thức mới chỉ mở khi hai nguyên liệu cùng cảnh giới đã mở. Chúng dùng hàng đợi hiện hành với escrow nguyên liệu, phí, linh lực, xác suất, phẩm chất, hủy và nhận đúng một lần. Phân phối phẩm chất sản xuất cũ được giữ; grade 0 vẫn được hỗ trợ khi có trong tồn kho hợp lệ.

Thương hội và lô NPC đấu giá cấp grade 2 rõ ràng cho đan mới. Ký gửi thất bại hoàn đúng grade đã ký gửi. Giá tham chiếu sản phẩm mới bằng tối đa một nửa tổng giá nguyên liệu; biên giá NPC tối đa được kiểm tra thấp hơn giá trị tham chiếu nguyên liệu.

## Giao diện và tệp

Đan Các nằm trong trang Tu luyện. Người chơi chọn dòng, phẩm chất và phạm vi cảnh giới; xem công hiệu, kháng, độc, tồn kho và số lượng giữ lại; dùng hoặc chuyển đến công thức/nguồn nhận. AUTO và quyền dùng phẩm hiếm là hai thao tác tách biệt. Tĩnh tọa hiển thị tốc độ và bạo kích đã tính linh đan, kèm chỉ số nền khi có buff. Toàn bộ view chỉ đọc; thay đổi nhân vật đi qua controller và transaction đang có của ứng dụng.

Các module chính:

- `dist/game/cultivation-pill-catalog.js`: 30 ID và hệ số V3.
- `dist/game/cultivation-pills.js`: preview, kiểm tra, giao dịch, AUTO, thời lượng và phép tính phần lẻ.
- `dist/ui/cultivation-pill-views.js`: Đan Các.
- `dist/ui/cultivation-actions.js` và `dist/ui/cultivate-view.js`: thao tác và metric trang Tu luyện.
- `dist/game/trades/{catalog,production,state,market,commands,validate}.js`: công thức, nghề, phẩm chất nhận, đường dùng và kiểm tra save.
- Root tích hợp tại `engine.js`, `storage.js`, observer R3 và chính sách phiên bản.

## Bằng chứng kiểm thử trọng điểm

Lệnh kiểm thử ngày 10/12/2026:

```sh
node --test tests/sites-cultivation-pills.test.js tests/sites-cultivation-pill-engine.test.js tests/sites-cultivation-ui.test.js
```

Kết quả tại lane: **36/36 đạt** (21 test hợp đồng/giao diện/kinh tế V3, 8 test engine bổ sung, 7 test UI tu luyện hiện hành).

Kiểm thử bao phủ 180 tổ hợp, 30 công thức, giới hạn 5 viên, BigInt/gần ngưỡng, thao tác bị từ chối không đổi trạng thái, receipt/revision, kháng, dừng buff, AUTO/dự trữ/phẩm hiếm/độc, thị trường và auction có grade, escrow/once-only claim, save JSON, trường chưa biết, UI chỉ đọc và chống stale, metric hiệu lực, nhiệm vụ đúng một lần. Kiểm thử engine đo công hiệu thực với nền cùng độc, expiry 377/623 ms, crit đổi ngưỡng trong cùng giây, observer R3, ngày mới theo Asia/Saigon, phân lát online/offline, reload cursor, pause khi làm việc và giữ số dư lớn.

Nghiệm thu full suite, build, browser preview, deployment và checkpoint phát hành thuộc lane tích hợp chính. Báo cáo này không thay bằng chứng xuất bản.
