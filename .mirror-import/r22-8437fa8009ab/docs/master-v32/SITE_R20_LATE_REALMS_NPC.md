# SITE-R20-NPC-LATE-REALMS-54

## Nội dung đã tích hợp

Lô này biên tập hai câu hội thoại riêng cho mỗi NPC thường ở **Thượng Cổ Chiến Trường, Thiên Uyên và Phi Thăng Đài**: 18 NPC mỗi vùng, tổng 54 NPC và 108 câu. Dẫn đường, trinh sát, trạm dịch, người làm thuốc, thợ mỏ, thợ luyện khí và người giữ di tích nói từ địa điểm, vai trò và nhiệm vụ vốn có của họ. Nội dung được viết thành từng câu literal, không dùng mẫu thay tên.

Chỉ ba module dialogue mới và dòng ánh xạ trong `campaign-catalog.js` thay đổi runtime. ID, tên, role, địa điểm, gate, effects, costs, thứ tự catalog và toàn bộ 550 record nhiệm vụ giữ nguyên. 146 NPC ngoài lô được so sánh đầy đủ, gồm **Tề Chứng Đạo** và **Kỷ Vọng**. Không thêm NPC, actor, vật phẩm, phần thưởng, cơ chế hoặc cảnh giới.

## Nguồn và review

BASE: `f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1`. Trước mọi runtime edit, lô đã lưu nguyên catalog200 NPC/550 quests cùng world/trial/enemy và các trace hội thoại canonical. Các gzip là biểu diễn lossless của dữ liệu đã ghi; không dựng lại baseline sau khi thay source.

Tác giả đọc cả108 câu theo anchors trong dossier. Review độc lập của assets cũng đọc đủ108 câu, đối chiếu các quest/trial anchors và metadata; kết luận không có blocker trong phạm vi biên tập. Sau góp ý giọng xưng hô, duy nhất câu1 của Thiên Ấn được chuyển sang “Ta chờ lời đáp…”. Reviewer đã duyệt riêng câu thay thế;107 câu còn lại giữ byte. Cả dossier cũ, dossier cuối và hai receipt đều được lưu.

Final payload SHA256: `833af13421ca47e58d81821f782d337dae5276d43ef0b59f96bacddd4ef2880f`.

## Hành vi đã kiểm chứng

54 nhân vật QA reader-valid được dựng ở các vùng thật, với prior chapter claims qua owner canonical. Những progress cần cho setup được cấp rõ là dữ liệu thử; đây không phải phép đo chơi tự nhiên.

Controller thật thực hiện54 lượt đến nơi và108 lần mở hội thoại. Có28 NPC thực sự là mục tiêu của một nhiệm vụ trò chuyện phù hợp, nên28 claim và28 claim-replay được thực hiện, tổng1425 linh thạch theo reward sẵn có. 26 NPC còn lại chỉ có hội thoại trong fixture; bài thử không tạo nhiệm vụ mới hoặc giả progress để tăng số claim.

Toàn bộ272 snapshot gồm current, backup và revision khớp baseline. RNG, kinh tế, timer, quest progress, journals, unknown fields và prior ending proofs đều nằm trong so sánh đầy đủ. Không cấp ending của vùng đang xét. Chỉ hai giá trị HTML modal trên mỗi NPC thay đổi; thay đúng hai đoạn văn đã escape trong từng modal bằng lời cũ phục hồi toàn trace baseline. 272 panelHTML cũng giữ nguyên hash.

Các trường hợp wrong area, NPC không tồn tại, active battle và fresh-character chưa mở vùng đều bị từ chối trước khi writer nhận trạng thái mới. Render thuần không sửa save. Trả lời từ owner là bản sao độc lập của các câu; đọc lại không cấp thêm tiền hoặc vật phẩm. Renderer thật đã được kiểm tra escape chuỗi có thẻ/script giả bằng binding thử trong Node.

## Kết quả và phần chưa đóng

| Gate cục bộ | Bằng chứng |
|---|---|
| Trước catalog wiring | 11 group:6 PASS/5 expected FAIL, do dialogue chưa được nối |
| Focused sau wiring | 11/11 PASS,0 skip |
| Focused với câu Thiên Ấn cuối | 11/11 PASS,0 skip |
| Lint | 446 JS/1285 imports PASS |
| Final syntax/diff | PASS |
| Affected historical suite | 70 test:61 PASS/9 FAIL ở các guard hashNPC200 cũ |

Chín lỗi affected không bị ẩn hoặc đổi oracle. Chúng nằm trong các hợp đồng giữ nguyên lời thoại200 NPC của những lô cũ và các test đi qua những hợp đồng đó. Parent cần ghép tập108 câu này với các lô NPC được duyệt khác, chứng minh đúng union rồi project riêng dialogue trước khi so oracle lịch sử. Các assert trực tiếp của portrait Tề Chứng Đạo và Kỷ Vọng vẫn phải giữ nguyên.

Affected suite chạy trước chỉnh sửa một câu xưng hô cuối; không có tuyên bố đã chạy lại affected. Focused cuối và capture delta đã dùng đúng payload cuối. Full combined suite do parent thực hiện; lô này chưa nhận chứng nhận full-project PASS.

## Hạn chế và bàn giao

Trạng thái **VERIFIED_COMPONENT_WITH_PARENT_GOLDEN_ADAPTER_PENDING / NOT_RELEASED**. Strict writer là surrogate trong bộ thử Node, chưa phải IndexedDB thật. Chưa có browser, mobile, Preview, CI hoặc cập nhật Site. Repeat có thể tạo revision mới trong khi current state không đổi; không gọi đó là operation receipt no-write.

Runtime độc lập khỏi source của peer. Khi cherry-pick, dòng import/map NPC trong catalog có thể cần hợp nhất cùng các wrapper của vùng khác; các ID của ba module này không chồng lấn. Helper inverse `beforeLateNpcDialogue` chỉ được chạy sau khi kiểm đúng payload54 NPC,146 ngoài phạm vi và mọi metadata/world/quest record. Không dùng nó để bỏ qua một delta chưa được phê duyệt.

Save8/DB3, ID và gameplay owner không đổi; asset count delta bằng 0. Root tiếp tục tạo metadata/cache của bản tích hợp, chạy các gate đầy đủ và xác minh nguồn Preview trước khi có bất kỳ phát hành nào.
