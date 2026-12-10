# Mô phỏng cân bằng V0.4.0 RC1

Cùng một nhân vật Luyện Khí, 240 linh thạch ban đầu, độ khó Bình Thường và cùng seed. Mỗi cột là một lần trở lại sau thời gian vắng mặt ghi trên hàng. Sản xuất và kết hợp bắt đầu với nguyên liệu cho hai mẻ. Tu luyện, săn và nghề đều chịu trần ngoại tuyến. Đây là phép thử kinh tế tái lập, mỗi ô ghi linh thạch cuối kỳ / số sản phẩm đã nhận / trận thắng / tu vi (đơn vị hiển thị).

| Vắng mặt | Tĩnh tọa | Chiến đấu | Sản xuất | Giao thương | Kết hợp |
|---|---|---|---|---|---|
| 10 phút | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |
| 30 phút | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |
| 1 giờ | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |
| 1 ngày | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |
| 7 ngày | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |
| 30 ngày | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |
| 90 ngày | 240 / 0 / 0 / 577 | 317 / 0 / 12 / 118 | 236 / 2 / 0 / 0 | 224 / 0 / 0 / 0 | 313 / 2 / 12 / 577 |

Mỗi lần vắng mặt được tính tối đa 8 giờ ở độ khó Bình Thường. Các mốc sau đây mô phỏng 90 lần mở game liên tiếp, mỗi ngày một lần. Mỗi phiên có thể bắt đầu tối đa ba trận, một mẻ hoặc một lượt mua bán. Chỉ cấp nguyên liệu ban đầu cho tám mẻ. Không tự đột phá. Khi thiếu vốn hoặc nguyên liệu, hoạt động đó dừng.

| Ngày | Tĩnh tọa | Chiến đấu | Sản xuất | Giao thương | Kết hợp |
|---|---|---|---|---|---|
| 1 | 240 / 0 / 0 / 577 | 260 / 0 / 3 / 31 | 238 / 1 / 0 / 0 | 232 / 0 / 0 / 0 | 258 / 1 / 3 / 577 |
| 7 | 240 / 0 / 0 / 577 | 382 / 0 / 21 / 221 | 226 / 7 / 0 / 0 | 183 / 0 / 0 / 0 | 368 / 7 / 21 / 577 |
| 30 | 240 / 0 / 0 / 577 | 940 / 0 / 90 / 577 | 224 / 8 / 0 / 0 | 12 / 0 / 0 / 0 | 924 / 8 / 90 / 577 |
| 90 | 240 / 0 / 0 / 577 | 2351 / 0 / 270 / 577 | 224 / 8 / 0 / 0 | 3 / 0 / 0 / 0 | 2335 / 8 / 270 / 577 |

Các cột dùng cùng seed và cùng cảnh giới. Bảng đo dòng tài nguyên và giới hạn tích lũy trong các kịch bản trên; chưa đại diện phân bố của người chơi thực.
