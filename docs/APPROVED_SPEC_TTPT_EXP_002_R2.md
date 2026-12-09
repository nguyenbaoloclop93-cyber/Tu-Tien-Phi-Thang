# TTPT-EXP-002-R2 · V0.4.4 Vạn Pháp Đồng Tu — Phàm Giới Thiên

## Quyền và nguồn

Chủ dự án đã phê duyệt toàn bộ Revision 2 và Gate A–I trong hội thoại, cho phép tự thiết kế chi tiết, lập trình, commit, CI, QA và cân bằng. Yêu cầu tiếp quản ngày 10/12/2026 (Asia/Ho_Chi_Minh) giữ nguyên quyền đó. Lệnh dọn dẹp gần nhất quy định **không deploy**; H/I phải ghi BLOCKED nếu cần tạo bản triển khai mới. Không merge main, không force push, không ghi STABLE, không xóa dữ liệu thật, không phát sinh chi phí. Phiên bản không vượt 0.5.0; chỉ Phàm Giới.

Nền đã xác minh: caddce14d41f2504c23c9812c8611a7399cf057c (runtime giống Beta705001944bda91bcf81da02585a3b5bf220b6f30); save7. Nhánh duy nhất cho phát triển tiếp: development/consolidated-source. V0.4.3 chỉ có tài liệu lỗi, không dùng làm nền.

## Hợp đồng nghiệm thu R2

- Ưu tiên cân bằng tu luyện/căn cơ/đạo tâm/đột phá; hướng dẫn thiếu gì, cách kiếm và lối đi trực tiếp. EXP001 V2 giữ tu vi BigInt dư, trừ đúng chi phí, thất bại chỉ mất tỷ lệ chi phí, giữ tự động có ngưỡng và dự trữ. Căn cơ luyện tập không đổi linh căn bẩm sinh.
- 20 ô trang bị khác nhau; +50, tinh luyện25 sao, tẩy luyện xem trước/chọn giữ, khóa thuộc tính, tối đa5 lỗ ngọc và cấp10; dung hợp3 cùng loại/phẩm chất/đại cảnh giới. Giữ trang bị đang mặc, khóa, yêu thích; xem chi phí trước thao tác; hoàn trả ngọc khi tháo. Cộng hưởng tổng cường hóa/tinh luyện/ngọc/phẩm chất/bộ2/4/6/8.
- Pháp bảo riêng:36 mẫu/6loại,4vai trò (bản mệnh/chiến đấu/tu luyện/thám hiểm), không cùng một pháp bảo trong2ô; ôn dưỡng, nâng cấp, thức tỉnh, khí linh và hiệu ứng chiến đấu có hồi chiêu.
- Linh thú tối đa50loại,40trong bản này (gồm kế thừa khi có); mỗi đại cảnh giới có loại độc quyền,1xuất chiến. Có tu vi/cấp/cảnh giới,10ô trang bị, phẩm chất, tiến hóa, kỹ năng, huyết mạch, thân mật, nuôi dưỡng/ấp/truy tìm.
- Khôi lỗi20loại, mở sau linh thú,1xuất chiến;12ô trang bị, lõi, năng lượng, kỹ năng, tu vi, chiến thuật. Linh thú và khôi lỗi dùng trạng thái chiến đấu thật và tài nguyên riêng.
- Trận pháp30mẫu,1tâm4kỳ;1chiến trận và1ngoài chiến đấu; bối cảnh quyết định cộng chỉ số. Cơ duyên liên kết trang bị–ngũ hành–pháp bảo–đồng hành–trận pháp; ≥30 kết hợp được mô tả và kiểm thử giới hạn, không vòng lặp kích hoạt.
- Đồ giám phân loại đủ nội dung thực có (quái, trang bị, nguyên liệu, đan, công pháp, kỹ năng, đồng hành, pháp bảo, trận...); thưởng một lần, nghiên cứu và mốc sưu tầm. Thông tin nguồn luôn mở.
- Nhiệm vụ ngày/tuần theo Asia/Ho_Chi_Minh, thành tựu tương ứng, thích nghi hệ thống đã mở; chống nhận lặp và quay ngược đồng hồ.
- Mọi vật phẩm có thông tin và nguồn/điều kiện/đường dẫn tới hoạt động kiếm được; công thức đầu vào và đầu ra; không gán nguồn bịa.
- Tăng bản lưu lên8 chỉ khi có dữ liệu mới không thể đọc an toàn bằng7. Migration7→8 bổ sung expansion, không tái nhân carry; V0–6 qua V7 vẫn nhân100 đúng1lần. Snapshot trước nâng cấp và từ chối bản lưu tương lai; không ghi lên dữ liệu người chơi để kiểm thử.

## Gates và bằng chứng

A: nguồn và phạm vi; B: implementation+unit; C: UI/engine/storage/offline; D: migration GateH thực fixture STABLE; E: tiến trình tự kiếm7/30/90/180/365 ngày và stress có ghi rõ injected; F: Chromium320/390/768/1366 và PWA; G: CI đúngSHA; H: bản triển khai và nghiệm thu trong quyền; I: sau phát hành/rollback. Không đổi BLOCKED thành PASS bằng báo cáo. Android giả lập không phải thiết bị thật.

## Dọn dẹp

Chỉ trash từng tệp đã kiểm chứng không còn phụ thuộc trong nhóm dev1–6/rc1–2/TEMP. Bảo vệ STABLE/Beta/rollback/EXP001/GateH và bản sửaRC3 nằm trong thư mụcRC2. Lưu manifest chứa hash, thay thế và khả năng phục hồi. Tài liệu lịch sử giữ dưới archive khi cần, entry point hiện tại trỏ checkpoint mới.
