## R17 lô 04–06 — tích hợp đủ catalog mục tiêu

Nguồn lô 01–03: commit `1c2f783a4cec6cb71323d844a5d62fb5d5848069`. Lượt này bổ sung 160 main (.05–.20 ở chương 1–10), 308 side (.3–.30 ở 11 chương) và 189 NPC (.02 trở đi). Tổng **220 main / 330 side / 200 NPC**, 11 chương, mỗi chương 20 main và 30 side. 82 quest và 11 NPC tiền nhiệm giữ nguyên record. Các phần cũ dưới đây là lịch sử, không phải số lượng hiện tại.

- Catalog mới: `dist/game/master/story-r17-full.js`. 154 tuyến phụ hai bước: xác nhận lời nhờ bằng hội thoại và mục tiêu chiến đấu/giao vật liệu thật. 154 nhân vật theo tuyến phụ, 35 chuyên gia địa phương; tên, nghề, bối cảnh, thoại và mục tiêu gắn với vùng. Không thêm vùng, địch, vật phẩm, cảnh giới hoặc hệ hộ tống mới. Các tuyến chính dùng hợp đồng hiện hữu và kết tại .20; không lặp boss chỉ bằng cờ thắng lịch sử.
- `missions.story.version=3` (saveVersion 8, DB3 giữ nguyên). Đọc v1/v2 theo registry lịch sử; v2 đã hoàn thành .04 vẫn giữ marker, không cấp quest mới/thưởng tự động. Mọi chapter mới dùng .20; v2 chưa hoàn thành .04 chuyển v3 trước claim. Reader của commit lô 01–03 có kiểm tra phiên bản story tương lai. Không bảo đảm reader Beta cũ nếu chưa kiểm thử.
- Thưởng hữu hạn: main 5850 LT, side 2508 LT, tổng 8358 LT/save. 154 nhiệm vụ hội thoại phụ mới 0 LT; claim cuối mới trả thưởng. Mỗi vùng dùng vật liệu rơi thực tế, số lượng 1–2 ở side, 1–2 ở main. Đây là ngân sách theo catalog, không phải bằng chứng cân bằng tự kiếm.
- UI hiển thị địch mục tiêu, gom nhật ký theo chương và thu gọn danh sách NPC/side mở rộng. Index sự kiện theo target để tránh quét toàn bộ 550 quest mỗi trận.
- Kiểm thử: các assertion đếm cũ được cập nhật theo catalog, giữ ca dữ liệu/receipt/giao vật phẩm; thêm fixture v2, endpoint 11 chương, NPC 200, nguồn vật liệu tại vùng, mục tiêu đúng stage. Trạng thái thực thi và CI ghi theo SHA, không tự coi thiết kế test là PASS. Browser/PWA/tiến trình tự kiếm và Beta reader vẫn cần xác minh; chưa phát hành.

## Nghiệm thu

Nguồn và kết quả kiểm thử theo workflow trên commit chứa thay đổi này. Không đổi Beta, main hoặc STABLE. Không ghi PASS trước khi có bằng chứng.
