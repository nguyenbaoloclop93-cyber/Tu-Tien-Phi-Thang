# R20 — 14 NPC cộng đồng Thanh Vân Thôn

Component đổi đúng 28 câu thoại của 14 NPC đã có. ID, tên, vai trò, địa điểm, điều kiện, hiệu ứng, phần thưởng và asset giữ nguyên; không thêm nhiệm vụ hoặc cơ chế. Bốn NPC trong lô R19 và hai NPC đặc biệt nằm ngoài component này.

Đã review độc lập toàn bộ 28 câu, chạy 7/7 kiểm thử hợp đồng. 14 trace qua controller và settleSlot giữ nguyên 84 envelope có current/backup/revision cùng 84 hash panel; 28 lần mở hội thoại chỉ đổi 28 câu riêng, xuất hiện tổng cộng 56 lần. Sai vùng và NPC không tồn tại vẫn ném lỗi; trò chuyện lặp không nhận thưởng mới. Writer là mô hình đồng bộ dùng readSave, chưa phải IndexedDB trong trình duyệt.

Fixture trước thay đổi được chụp trên f1fc803, đủ 200 NPC, 550 nhiệm vụ và 110 khảo nghiệm. Setup cấp sẵn tiến độ bốn nhiệm vụ mở đầu rồi claim bằng owner thật. Không coi đó là hành trình tự nhiên. Bản capture thiếu 44 nhiệm vụ legacy ban đầu được giữ riêng và sửa trước khi nối runtime; bằng chứng nằm trong BASELINE_SCOPE_CORRECTION.json.

Chờ ghép các component R20 và phép đối chiếu lịch sử nghiêm ngặt; không thay golden cũ hoặc đánh dấu toàn bộ suite/CI/browser đã đạt. Chi tiết và hash nằm trong SITE_VILLAGE_COMMUNITY_NPC_R20_QA.json cùng evidence/r20-village-community/.
