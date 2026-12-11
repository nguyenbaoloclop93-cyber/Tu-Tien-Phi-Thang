# Nghiệm thu nhánh phát triển TTPT-COMBAT-EXPANSION-001

**Trạng thái tổng thể PARTIAL.** Checkpoint mã vận hành `0355e542ef6ad7be43192efcfd5c22203586408b`, source tree `7f79a775df75a143981af98bf39464990803d005`, runtime SHA-256 `49f8fc9856c8180b97142ad19fdf76708dc1c9eae36291b964bc11dbf240af32`.

Kết quả dùng phiên cục bộ và nhân vật QA tổng hợp. Hợp đồng được kiểm là SaveVersion 8, IndexedDB 3 và Optimization 6. Bản R22 bất biến lấy từ `876feed5a7ab2fcd8e00513ff536dab3f79fc4d0`. Nhánh phát triển đi từ `cdedc63acddd26c930f8736e5dbcf564189bcad5`.

- Hồi quy Node 1.874/1.874, lint 512 module JavaScript với 1.411 import tương đối, build và 9.030 phép kiểm hợp đồng Worker đạt. [CI trên checkpoint mã vận hành](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48879739385).

## Gate A–I

| Gate | Trạng thái | Bằng chứng hoặc điều kiện còn thiếu |
| --- | --- | --- |
| A · Nguồn và phạm vi | COMPLETED | Xác minh commit và manifest của checkpoint đầu, đối chiếu Master Prompt và theo dõi từng đợt. [Ma trận phạm vi](acceptance-matrix.md). |
| B · Logic | PARTIAL | Trận model 2 giữ tiến trình khi tu luyện, đột phá và đổi/nâng đồ. Thiếu một số thao tác đổi đồng hành, kỹ năng thủ công và chuỗi kiểm thử tích hợp riêng. |
| C · Tích hợp | PARTIAL | Độ khó, phần thưởng, kho chờ và nhật ký hoạt động trên kho mở rộng. Thiếu đủ 12 nhóm quái, Boss thế giới, chiều sâu phần thưởng và kiểm kê danh mục 610+ theo công dụng. |
| D · Bảo toàn dữ liệu | PARTIAL | Tách vật lý kho IndexedDB, từ chối bản lưu vượt 180 trên client R22, xác minh 181 ID qua import/export và phục hồi R22 vào ô khác. Còn luồng cộng dồn ngoài chiến đấu đưa túi vượt sức chứa, cần kiểm toàn bộ nguồn thưởng. |
| E · Cân bằng | PARTIAL | 8 hồ sơ × 6 mốc và 20.000 lượt tỷ lệ. Linh thạch và đồ hiếm của các hồ sơ dài hạn vẫn chưa được chốt. [So sánh trước và sau](economy-expanded.md). |
| F · Browser, PWA, hiệu năng | PARTIAL | Chromium 390 px và 1.440 px, service worker chạy, túi 2.000 ô tìm kiếm và hiển thị. Chưa có dữ liệu thiết bị thật. |
| G · CI và review | PARTIAL | Lint, hồi quy và Worker được kiểm trên nguồn và manifest cố định. Review toàn bộ điều kiện P0/P1 vẫn cần các kết quả còn thiếu. |
| H · Preview/Phát hành | NOT_VERIFIED | Đã dùng preview nội bộ. Chưa có ứng viên phát hành đủ điều kiện. |
| I · Hậu kiểm | NOT_VERIFIED | Checkpoint trên nhánh phát triển. Hậu kiểm phát hành chính thức chưa phát sinh. |

## Kịch bản chiến đấu

| Mã | Trạng thái | Bằng chứng |
| --- | --- | --- |
| CT-01 | COMPLETED | Đột phá trên trận R22 tải lại, giữ biên nhận, HP, MP, RNG và lượt. |
| CT-02 | COMPLETED | Thay trang bị trên cùng tác nhân, chỉ số mới được tính với lượng HP/MP đã sử dụng. |
| CT-03 | COMPLETED | Cường hóa, tinh luyện đơn và hàng loạt trừ tài nguyên một lần, giữ mốc trận. |
| CT-04 | COMPLETED | Kiểm tra chuyển túi trên Chromium cùng tiến độ và thanh trạng thái. |
| CT-05 | COMPLETED | Kiểm tra chuyển tu luyện, rồi quay lại cùng trận. |
| CT-06 | COMPLETED | Đan linh lực hợp lệ tăng MP đúng lượng và giảm số đan một lần. |
| CT-07 | COMPLETED | Tháo/lắp liên tục giữ giới hạn sinh mệnh và linh lực. |
| CT-08 | COMPLETED | Trận phẩm cao dùng chính tác nhân quái, chuyển pha một lần sau khi chạm ngưỡng. |
| CT-09 | COMPLETED | Kiểm tra hồ sơ, giá trị thưởng, giới hạn mô hình, tải lại và khóa thay đổi giữa trận. |
| CT-10 | PARTIAL | Thắng thật nhận linh thạch, số lượt thêm và bảo hiểm. Chưa đủ mọi loại Boss và bảng độc quyền. |
| CT-11 | PARTIAL | Tất cả phần thưởng trận thử khi túi đầy được giữ và nhận lại. Các nguồn vật phẩm ngoài chiến đấu cần bổ sung. |
| CT-12 | COMPLETED | Chromium xác nhận mua +10, tiếp tục sau reload. Kiểm thử gói và khóa báo giá cũ. |
| CT-13 | COMPLETED | Tải lại trước quyết toán trên mẫu đủ ngưỡng. Biên nhận và tiền thưởng không phát lại. |
| CT-14 | COMPLETED | Các tab tranh bản sao hoặc quyền ghi nhận được kết quả đơn nhất. |
| CT-15 | COMPLETED | Nhập xuất bản QA R22 và giữ nguyên bản sao phục hồi, tiến độ và ID. |
| CT-16 | COMPLETED | Săn trong 8 giờ ảo, đọc lại 96 lần, 7.534 trận thắng. Dừng theo dung lượng kho chờ. |
| CT-17 | COMPLETED | Hướng dẫn và cẩm nang mở như trình bày, trận tiến theo đồng hồ cũ. |
| CT-18 | COMPLETED | Đóng hiệu ứng chỉ thay đổi trải nghiệm hiển thị, giữ bản lưu và biên nhận. |
| CT-19 | PARTIAL | Chromium ở 390 px đã qua các luồng trận và hành trang. Chưa có điện thoại vật lý. |
| CT-20 | PARTIAL | Đo trực tiếp trên Chromium khi dựng 48 dòng mỗi trang. p95 ở 390 px là 41,3 ms với 150 trang bị và 49,8 ms với túi 2.000 ô. Ở 1.440 px lần lượt 32,7 và 51,6 ms. Số đo gồm dựng DOM và layout trên máy Cloud. |
| CT-21 | COMPLETED | Giao dịch IndexedDB chạy đồng thời mua túi và cường hóa với ngân sách chỉ đủ một, đúng một giao dịch thành công. |
| CT-22 | COMPLETED | Hồi quy giữ bộ đang mặc, khóa, yêu thích, trang bị trong bộ lưu và vật phẩm bảo vệ. |
| CT-23 | COMPLETED | Trận tạm dừng, hồ sơ độ khó và dung lượng được giữ qua tải lại. |
| CT-24 | COMPLETED | 20.000 phép thử seed cố định cho trọng số phẩm và từng dòng rơi. |
| CT-25 | COMPLETED | Tiêm lỗi quota khi tạo checkpoint và khi ghi ô. Dữ liệu, revision, bản sao và biên nhận trước giao dịch được giữ. |

## Bảo toàn bản lưu

- Client R22 tháng 12 chạy cùng origin trong Chromium và tiếp tục ghi vào kho R22. Ô mở rộng giữ 181 UID trang bị và bản checkpoint trước khi mở túi vào giao dịch riêng. R22 từ chối cả tệp xuất mở rộng và payload nhân vật vượt giới hạn cũ.
- Đối chiếu bản sao có SHA-256, dữ liệu nguồn, revision và biên nhận. Thử duplicate import, checkpoint bị sửa và cấp quota lỗi. Khôi phục vào ô độc lập trong kho R22 rồi đọc lại bằng client R22.
- Không có bằng chứng về nhân vật thật khi chạy trên Site chính thức. Phạm vi nghiệm thu dữ liệu chỉ dùng fixture và các tài khoản thử cục bộ.

## Điều kiện đóng gói

Giai đoạn 10 có trạng thái NOT_IMPLEMENTED. Chưa đạt toàn bộ Gate A–I và chưa đủ căn cứ xác nhận hết hạng mục P0/P1. Giữ checkpoint phát triển để tiếp tục mã, kiểm thử và cân bằng.
