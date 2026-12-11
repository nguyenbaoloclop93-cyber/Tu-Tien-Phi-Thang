# Nghiệm thu phát hành V2

## Giai đoạn 0 · Nguồn và đích phát hành

Nhánh `development/ttpt-combat-expansion-001` bắt đầu tại `bb3698deee4223d1272c19602bc2629d8d39ffd4`, source tree `df7b80f203ae51ccf04cda271b3a5866d47aceab`. Base GitHub `876feed5a7ab2fcd8e00513ff536dab3f79fc4d0`. Checkpoint vận hành `0355e542ef6ad7be43192efcfd5c22203586408b`, runtime SHA-256 `49f8fc9856c8180b97142ad19fdf76708dc1c9eae36291b964bc11dbf240af32`. Commit tài liệu cuối xác nhận cùng nội dung runtime. [CI nguồn](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48880130705).

| Môi trường | Release đang chạy | Sites | Bằng chứng |
| --- | --- | --- | --- |
| Production | `0.4.27-site-action-dots` | Version 8, role owner | Metadata đọc trực tiếp và deployment trạng thái succeeded. [Site](https://tutienphithang.coralwatermelon256.chatgpt.site/) |
| Kho lưu trữ đóng băng | `0.4.26-site-master-20-r2` | Version 13 | Metadata đọc trực tiếp và deployment trạng thái succeeded. [Site lưu trữ](https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site/) |

Ghi riêng Site ID, commit bản phát hành và deployment theo đúng origin. [Registry phát hành](../PROJECT_REGISTRY.json).

| Yêu cầu | Trạng thái ở đầu V2 | Bằng chứng |
| --- | --- | --- |
| Đối chiếu nguồn, tree, runtime và CI | COMPLETED | Nguồn khớp checkpoint bàn giao và GitHub CI. |
| Liên kết đúng Production, đích cũ đóng băng | COMPLETED | Kiểm tra Site ID và hostname bằng tool Sites và thông tin trực tiếp. |
| Mọi nguồn vật phẩm dùng chung hợp đồng giao dịch | FAILED | Giai đoạn trước đã xác định các nguồn ngoài chiến đấu có thể tăng dung lượng vượt giới hạn. |
| Kho mở rộng, backup và phục hồi R22 | PARTIAL | Cơ chế đã qua thử nghiệm cục bộ. Chưa chạy vòng nâng cấp từ đúng bản Production sang ứng viên V2. |
| Combat và điều khiển | PARTIAL | Trận đã lưu hỗ trợ đột phá và đổi đồ. Điều khiển thủ công và thay đồng hành chưa đủ. |
| 12 chủng loại, Boss thế giới, phần thưởng riêng | PARTIAL | Có chín phẩm chất và tám độ khó. Thiếu phần phân loại và hệ thưởng bắt buộc. |
| Kiểm kê 610+ và túi 11 cấp | NOT_VERIFIED | Danh mục có biến thể theo chủ thể. Chưa chứng minh đủ công dụng độc lập. |
| Cân bằng ngày 730 và 1095 | NOT_IMPLEMENTED | Đã có tám hồ sơ, kết quả mới nhất dừng ở ngày 365. |
| Thiết bị vật lý | NOT_VERIFIED | Chứng cứ cũ dùng Chromium với kích thước màn hình mô phỏng. |
| RC, Preview đã nghiệm thu, phát hành và hậu kiểm | BLOCKED | Chờ remediation và Gate A–G trên cùng source và runtime. |

## Hướng dẫn triển khai và phục hồi

Trước khi chuẩn bị archive native, chạy `node scripts/verify-official-site-target.mjs <project_id từ get_site> <current_live_url từ get_site>`. Chỉ lấy thông tin từ Site Production vừa xác minh. Kiểm tra manifest của checkout native và so byte runtime với ứng viên đã nghiệm thu. Lưu lại ID của phiên bản đang chạy và bằng chứng phục hồi. Site cũ thuộc trạng thái đóng băng vĩnh viễn theo chỉ thị V2.

Rollback mã vận hành là triển khai lại phiên bản trước trên đúng Site ID Production. SaveVersion 8, DB3 và OPT6 được giữ. Bảo toàn dữ liệu mới trong kho mở rộng độc lập. Phục hồi R22 tạo ô độc lập từ checkpoint cùng origin. Khi chuyển từ Site cũ, người chơi chủ động xuất, kiểm tra bản xem trước tại Site mới và nhập vào ô độc lập. Hai origin có IndexedDB, localStorage và service worker riêng.

## Giai đoạn 1 · Nhận thưởng và bảo toàn tài sản

- PARTIAL. Kiểm tra phần tăng ròng theo lô ở cả mốc quyết toán thời gian và giao dịch lưu. Khi đầy túi, chuyển phần mới sang kho chờ. Khi kho chờ không đủ chỗ, lưu một biên nhận có thể nhận từng phần, giữ phẩm, đan văn, xuất xứ và UID trang bị.
- Mua tại Thương nhân, Thương hội hoặc đặt lệnh đấu giá kiểm tra chỗ nhận trước khi chi. Khi đang có biên nhận giữ, các bộ tự động và thu thập trả thưởng tạm dừng từ lát thời gian tiếp theo. Tu luyện và hoàn tất trận đang chạy tiếp tục dùng engine hiện có.
- Kho mở rộng cũ đã vượt giới hạn có thể dùng hoặc bán tài sản để giảm dần. Lần ghi mới không thêm ô vượt mức đã có. Trang bị liên kết với chủ thể được giữ nguyên. Giao dịch mới không thể bảo toàn được liên kết sẽ hủy trọn vẹn trước khi ghi.
- 19 bài kiểm thử đích qua, gồm giữ phẩm và đan văn, thu hoạch ngoại tuyến, mã cũ khi nhận một phần, bất biến linh thạch và oracle nguồn R22. Nghiệm thu nâng cấp trên cùng origin của Production vẫn phải chạy trước RC.
- [CI checkpoint giai đoạn 1](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48899242669).

## Giai đoạn 2 · Điều khiển trận và đồng hành

- PARTIAL. Trận thường trong kho mở rộng có thể chọn đánh thường, kỹ năng nền, đạo thuật và kỹ năng Master trong loadout. Hành động nhập hàng đợi một lượt, quyết toán qua engine khi tới lịch. Điều kiện, MP và hồi chiêu được kiểm lại ở mốc thực thi. Kỹ năng phản ứng và các lượt của đối thủ vẫn đi theo lịch.
- Linh thú và khôi lỗi thường có thể đổi hoặc thu hồi ở mốc xử lý tiếp theo. Đổi qua lại giữ HP đã mất theo từng UID và dùng cùng lịch lượt của trận. Trận có chủ thể Master hoặc bằng chứng tiến trình vẫn giữ quy tắc lớp chủ thể cũ để tránh gán sai công lao hoặc đặt lại hồi chiêu.
- 21 phép thử đích đạt, gồm thực thi sau reload, giữ điều kiện và timeline, đổi linh thú mà không hồi HP đã mất và oracle R22. Các guard luyện đan/chủ thể nâng cao chưa hoàn tất V2.
- Sửa tiếp sau giai đoạn 5: hàng đợi sản xuất tự động nhận mẻ trong trận thường. Chi phí linh lực đi vào cả nhân vật và tác nhân chiến đấu trong cùng giao dịch. Luyện chủ động vẫn cần một hoạt động chính riêng.
- [CI checkpoint giai đoạn 2](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48899775526).

## Giai đoạn 3 · Chủng loại và Boss

- COMPLETED đối với các trận mới dùng hồ sơ mở rộng. 12 chủng loại lấy từ danh mục quái hiện có với bộ cơ chế kháng hiệu ứng, giảm sát thương, tốc độ hoặc chỉ số tấn công riêng. Giữ chín phẩm chất và tám độ khó. Các quái có hồ sơ loại và vai trò lưu cùng trận.
- Tiểu Boss, Đại Boss, Boss ẩn và Boss thế giới có ấn trang bị theo nhóm, chỉ cấp một lần mỗi nhóm, có chỉ số chủ động thực. Boss thế giới dùng một trận đơn tại vùng cao với độ khó Thiên kiếp trở lên, tối đa một chiến thắng mỗi ngày UTC+7.
- 12 kiểm thử đích qua, gồm hành vi của 12 loại, chiến đấu và thưởng thật trên trận Boss QA, tải lại, giới hạn tham gia và ngăn nhận lại ấn. Cân bằng dài hạn với Boss thế giới vẫn thuộc Gate E.
- [CI checkpoint giai đoạn 3](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48900219331).

## Giai đoạn 4 · Kiểm kê vật phẩm

- COMPLETED đối với ngưỡng 610+. Kiểm kê 992 mẫu trang bị, 265 vật phẩm cộng dồn và bốn ấn Boss. Chứng minh 710 mẫu chế tạo khác nhau bằng ô/chủ thể sử dụng, hiệu ứng và kết quả tính chỉ số thật. Tên, hình ảnh và điều kiện mở khóa không được dùng để tăng số đếm. Danh mục hiện có vượt ngưỡng nên giữ các ID cũ.
- Lệnh `node scripts/audit-item-registry.mjs /đường/dẫn/item-audit.json` xuất từng ID, phẩm, nguồn, điều kiện, chỉ số, vị trí sử dụng, icon, giá, giới hạn cộng dồn và trạng thái kiểm kê. Các vật phẩm cộng dồn chưa có công dụng chứng minh trong script được đánh dấu riêng.
- PARTIAL đối với kiểm thử dùng từng ID. Giao diện kho mở rộng lấy pool trang bị trực tiếp từ engine, ghi xác suất của lượt rơi cơ bản từ cùng cấu hình, và hiển thị nguồn riêng cho ấn Boss.

## Giai đoạn 5 · Túi và giao diện

- Nhân vật tạo mới trong kho mở rộng bắt đầu từ Phàm Nhân Túi 100 ô và có đường nâng qua đủ 11 cấp. Nhân vật nhập hoặc sao từ R22 tiếp tục dùng mức chọn giữ nguyên phần trống của túi cũ. Ô đã mua được cộng với cấp túi và giữ trong dữ liệu ngay cả khi chạm trần 2.000.
- Điều khiển thủ công có tín hiệu cho thao tác đã chọn, bảng chi phí MP và hồi chiêu, vùng hiển thị phản hồi và bố cục nút trên màn hình hẹp. Kho giữ thưởng hiển thị phẩm, đan văn và biên nhận có thể nhận lại. Kiểm bố cục cụ thể thuộc giai đoạn 7.
- CI sau khi trích hàm chọn trang bị phát hiện một sai khác trên trận đã lưu từ V0.2. Khôi phục bộ lọc ô trang bị cũ cho trận không mang `turnRules`. Kiểm thử nguyên bản V0.2 xác nhận chiến lợi phẩm và RNG lại khớp.

## Giai đoạn 6 · Điều chỉnh kinh tế dài hạn

- Mở rộng tám hồ sơ lên ngày 730 và 1.095, giữ seed và số lượt bắt đầu trận mỗi ngày. Dữ liệu đo qua hợp đồng giữ thưởng mới để tránh tính vật phẩm vượt túi như thể đã nhận.
- Lần chạy trước hiệu chỉnh tại ngày 1.095 cho thấy hồ sơ Lực chiến cao thu 132.400 linh thạch trong 2.362 trận thắng. R22 thu 23.936 trong 748 trận, có ảnh hưởng từ giới hạn 150 trang bị của R22. Vì số trận khác nhau, cần xét cả tổng thu và thu mỗi trận.
- Chính sách thưởng 4 giảm hệ số linh thạch cận biên và giảm tỷ trọng rơi trang bị tại khu vực bậc cao. Trận có chính sách 1–3 giữ nguyên công thức đã chốt. Kiểm thử seed và oracle trận cũ qua sau điều chỉnh.
