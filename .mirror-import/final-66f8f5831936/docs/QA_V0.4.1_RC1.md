# V0.4.1 RC1 · Bàn giao kiểm thử độc lập
Ngày 09/12/2026. ChatGPT 2 thực hiện phát triển. Ứng viên ở trạng thái READY_FOR_QA. Sites #6 và V0.4.0 STABLE là bản phát hành hiện hành.

| Phép kiểm của Developer | Kết quả |
|---|---|
| Build Worker | 73 tài nguyên. Chạy `npm run build`. |
| Node | 106/106. Chạy `npm test`. |
| Chrome | 53 phép kiểm. Chạy `npm run dev`, mở /qa-check.html?peer=1 rồi /qa-check.html cùng hồ sơ thử. Có 15 trang × 4 độ rộng. |
| Bảo toàn dữ liệu | Fixture sinh bởi runtime V0.4.0 từ ZIP có SHA-256 fc6b51cd2fd76083ffdba1941a1c096d70936515962d2a9a05a0bc2778748fd0. Kiểm từng trường, hai bản gốc IndexedDB, migration lặp, tiếp tục trận đang dở, nhận thưởng một lần. |
| Túi đồ | 100, 1.000 và 10.000 bản ghi tra cứu. 10.000 giao dịch theo lô phẩm/đan văn. Kiểm giao dịch lỗi, bảo vệ đồ và reload. |
| Săn liên tục | 8 chế độ × 10.000 trận. Mỗi chế độ có mốc 100, 1.000, 10.000. Fixture mạnh, hồi HP/MP và dọn trang bị thử giữa các trận. Kiểm ID giao dịch, tổng phần thưởng và đọc lại bản lưu. |
| Kinh tế | 66 lượt farm một giờ trên 11 bản đồ và 6 độ khó bằng chính sách an toàn, có kiểm nguồn và giá mua đan tại mọi mốc bắt buộc. 35 kịch bản vắng mặt và 5 chuỗi kinh tế × 90 phiên đạt trên mã RC1. |
| Tu luyện kế thừa | Dev.2 đã có 96 ca ngoại tuyến và 144 lượt theo seed. Nguồn và REVIEW_PACK khớp hai checksum Drive. Mô phỏng dài hạn của M01 cấp sẵn đan và phí. |

## Đo kinh tế theo vùng
Một nhân vật thử tại cuối cảnh giới tương ứng cho từng độ khó, vùng và seed khai báo trong scripts/field-economy.mjs. Trên Bình Thường, các số dưới đây là số thắng / tổng trận trong một giờ được cấp, và linh thạch rơi gộp.

| Vùng | Thắng / trận | Linh thạch |
|---|---:|---:|
| village | 647/647 | 3882 |
| forest | 457/457 | 3418 |
| mountain | 407/407 | 4477 |
| valley | 299/299 | 4186 |
| ember | 527/527 | 9491 |
| glacier | 266/266 | 5586 |
| shadow | 122/122 | 3050 |
| sea | 274/274 | 7946 |
| battlefield | 91/91 | 2912 |
| abyss | 215/215 | 7740 |
| altar | 106/106 | 4198 |

## Điểm tiếp tục cho Reviewer và QA
Đọc MANIFEST.json, REVIEW_CONTEXT.md, INTEGRATION_DIFF.patch, SOURCE_REVIEW.txt, TEST_CASES.txt và các tệp evidence trong REVIEW_PACK. Đối chiếu P0/P1 qua bằng chứng và trả kết quả QA độc lập. Nguồn M01–M03 và mọi fixture trong gói là mã dự án và dữ liệu kiểm thử.

Cần QA độc lập cho đăng nhập bằng tài khoản thật, PWA trên thiết bị vật lý, hiệu năng thiết bị tầm thấp và phân bố kinh tế tự nhiên xuyên toàn hành trình. Mẫu farm một giờ dùng một seed tại mỗi tổ hợp. Dải P50/P90 của Boss ngang cấp, chi phí kiếm đủ từng loại đan xuyên hành trình và toàn bộ ma trận cân bằng đề xuất còn mở. 11 Boss ẩn được giữ để bảo toàn nội dung cũ.
