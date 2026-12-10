# Phân tích natural economy từ CI aca5c49

**60/60 ca hoàn thành 1.095 ngày mô phỏng; verifier economy PASS.** Dữ liệu lấy trực tiếp từ 60 casefiles thuộc sáu artifact của [CI run 48461291780](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48461291780). Commit: `aca5c493591d68cd2e981982ad82fedf5ad86c3e`. Runtime: `ed51c22e55a1b0aea1bec3a3378aee2b356580af1eca8b86654283f954121277`.

Kết quả này chỉ xác nhận phạm vi economy. Nó không gỡ lỗi browser hoặc điều kiện giữ phát hành của các gate khác.

## Phương pháp và giới hạn

Mỗi ca có phiên điều phối 60 giây mỗi ngày, cộng thao tác và thời gian mô phỏng chuẩn bị/đột phá/thu thập/quản lý qua public API. Trung vị tổng thời gian active mô phỏng là 1,1 phút/ngày. Điều phối offline tắt trong matrix natural; tiến độ thụ động vẫn dùng cap theo độ khó. Đây là nhân vật mới mô phỏng, không bơm cảnh giới/tài nguyên. Các fixture mid-game có cấp phát ban đầu của bài offline không nằm trong số liệu này.

Bốn build được xoay vòng trong 60 ca, không chạy đầy đủ mọi tổ hợp build × chiến lược. Chênh lệch giữa chiến lược vì vậy chỉ có giá trị mô tả. Ngưỡng AUTO-02 ghi nhận trong bài thử là 50%; đây là lựa chọn của workload.

## Trung vị tại tám checkpoint

| Ngày | Rank trung vị | LT trung vị | Thắng trung vị | Căn cơ | Tầng tháp | Số ca đạt 600 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 6 | 213 | 4 | 1 | 0 | 0 |
| 7 | 160 | 340,5 | 29 | 1 | 1 | 0 |
| 30 | 290 | 1.582 | 124 | 2 | 4 | 0 |
| 90 | 350 | 6.459,5 | 372 | 2 | 12 | 0 |
| 180 | 360 | 15.544 | 745 | 2 | 25 | 3 |
| 365 | 360 | 46.681 | 1.512 | 2 | 52 | 3 |
| 730 | 360 | 118.520 | 2.990 | 2 | 70 | 3 |
| 1095 | 360 | 180.000,5 | 4.450 | 2 | 70 | 3 |

Rank được tính bằng (cảnh giới − 1) × 60 + cấp, phàm nhân = 0. JSON giữ thêm trung vị Qi raw bằng số thập phân chính xác, chỉ số đạo tâm và phân bố min/max.

## Kết quả cuối theo độ khó

| Độ khó | Ca | Rank min / trung vị / max | Đạt 600 | Thử thách cuối hoàn tất | Dưới ngưỡng chance | Chance trung vị còn áp dụng |
| --- | --- | --- | --- | --- | --- | --- |
| easy | 12 | 540 / 540 / 600 | 3 | 3 | 9 | 46,74% |
| normal | 12 | 420 / 420 / 480 | 0 | 0 | 12 | 43,27% |
| hard | 12 | 350 / 350 / 420 | 0 | 0 | 12 | 48,34% |
| inverse | 12 | 230 / 260 / 350 | 0 | 0 | 12 | 47,93% |
| destiny | 12 | 290 / 350 / 360 | 0 | 0 | 12 | 48,33% |

Tổng cộng 3/60 ca đạt rank 600 và 3/60 ca ghi nhận finalComplete=true. Hai kết quả được đếm riêng. Chance của nhân vật đã đạt rank 600 là giá trị cuối luồng, không phải điều kiện đột phá còn thiếu; các ca đó được loại khỏi thống kê chance còn áp dụng. Hoàn tất thời gian mô phỏng với dữ liệu hợp lệ là tiêu chí PASS; bài thử không ép mọi nhân vật lên cấp tối đa.

## Điều kiện dừng quan sát ở ngày 1.095

| Phân loại từ snapshot cuối | Số ca |
| --- | --- |
| Cơ hội thấp hơn ngưỡng đã chọn | 57 |
| Đã hoàn tất thử thách cuối | 3 |

Các nhãn chưa hoàn tất là suy luận từ snapshot, không phải thông báo lỗi mới. JSON lưu đủ 60 dòng gồm breakthroughChance, minimumAutoChance, chanceApplicable, coreBlockers và lý do AUTO-02 nguyên bản để kiểm tra từng ca. Có 57 ca có chance thấp hơn ngưỡng đã chọn và 0 ca có coreBlockers; các điều kiện này có thể chồng nhau.

## Phạm vi automation và đồng hành

| AUTO | Ca có thực thi | Tổng số thực thi |
| --- | --- | --- |
| AUTO-01 | 60 | 60 |
| AUTO-02 | 60 | 2.255 |
| AUTO-03 | 0 | 0 |
| AUTO-04 | 0 | 0 |
| AUTO-05 | 0 | 0 |
| AUTO-06 | 21 | 44 |
| AUTO-07 | 21 | 33 |
| AUTO-08 | 60 | 306.523 |
| AUTO-09 | 0 | 0 |
| AUTO-10 | 0 | 0 |
| AUTO-11 | 60 | 64.787 |
| AUTO-12 | 60 | 249.369 |
| AUTO-13 | 60 | 1.840 |
| AUTO-14 | 60 | 16.721 |
| AUTO-15 | 60 | 9.710 |
| AUTO-16 | 60 | 5.725 |
| AUTO-17 | 60 | 30.517 |
| AUTO-18 | 40 | 130 |
| AUTO-19 | 60 | 65.639 |
| AUTO-20 | 30 | 30 |
| AUTO-21 | 0 | 0 |
| AUTO-22 | 0 | 0 |
| AUTO-23 | 60 | 100 |
| AUTO-24 | 20 | 92 |

Count 0 chỉ cho biết chức năng không được thực thi trong chính sách và điều kiện của workload; không được dùng làm kết luận chức năng hỏng hoặc đã được bao phủ. Có 11.520 kiểm tra quan sát về bộ đếm tích lũy không giảm qua checkpoint.

| Hệ thống sở hữu | Ca có ít nhất 1 | Min / trung vị / max |
| --- | --- | --- |
| artifacts | 60 | 1 / 1 / 1 |
| formations | 60 | 1 / 1 / 1 |
| beasts | 60 | 1 / 1 / 1 |
| puppets | 0 | 0 / 0 / 0 |

Các chặn hoạt động tùy chọn như nguyên liệu chế tạo khôi lỗi được giữ riêng trong JSON; không gộp chúng với điều kiện dừng đột phá.

## Dữ liệu và ngân sách

CI ghi 66.180 validation checks, 480 replay checks và 0 lỗi case. Cả 480 snapshot có wallet/Qi và các trường ngân sách không âm.

| Budget cuối | Min | Trung vị | Max |
| --- | --- | --- | --- |
| spent | 0 | 0 | 0 |
| opening | 88.884 | 180.000,5 | 549.121 |
| reserve | 17.776 | 36.000 | 109.824 |
| available | 300 | 300 | 300 |

Đây là budget view của ngày tại snapshot cuối, không phải tổng chi tự động suốt 1.095 ngày. Không đổi các thống kê này thành khẳng định cân bằng cho mọi lối chơi, thời gian chơi của người thật, hay kiểm thử thiết bị thực.

## Nguồn kiểm tra

- [Verifier 67 file](economy-verification.json)
- [Kết quả phân tích và 60 trạng thái cuối](natural-analysis-ci.json)
- ZIP gốc, manifest file và receipt không chứa signed URL nằm trong từng thư mục `economy/TTPT-V045-natural-N`. SHA-256 của 60 file đầu vào được ghi trong JSON phân tích và so sánh lại với verifier trước khi tính thống kê.
