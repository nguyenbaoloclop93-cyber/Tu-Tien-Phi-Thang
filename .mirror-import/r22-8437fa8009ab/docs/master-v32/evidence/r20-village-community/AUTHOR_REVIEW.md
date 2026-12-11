# Thanh Vân Thôn — 14 NPC cộng đồng

Đã đọc toàn bộ 28 câu và đối chiếu vai trò, địa điểm, hội thoại cũ cùng các nhiệm vụ được ghi trong dossier. Nội dung giữ đường thuốc, bến, cửa hầm, ngọc giản và Miếu Cổ; không thêm cơ chế hộ tống, vật phẩm, phần thưởng hoặc điều kiện mở chương. Hai câu của Lâm Tâm nói về tình huống chiến đấu trong game. Tất cả lời thoại đọc được trước hoặc sau nhiệm vụ, không khẳng định người chơi đã hoàn thành một mốc.

Bộ fixture đã thu 14 trace / 84 state bằng handler thực trước khi sửa runtime. Setup cấp sẵn tiến độ bốn nhiệm vụ mở đầu rồi claim qua owner thật để mở các khu vực; không gọi đó là tiến triển tự nhiên. Hai lỗi dựng fixture ban đầu (hội thoại sai vùng ném lỗi; khu vực còn khóa trước intro) được xử lý theo hợp đồng hiện hữu, trước khi tạo baseline. Không đổi runtime để làm fixture chạy.

Chờ review độc lập trước tích hợp.
