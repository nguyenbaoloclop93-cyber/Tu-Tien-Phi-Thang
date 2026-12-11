# Thái Cổ Bí Cảnh — nội dung cho 20 nhiệm vụ chính hiện hữu

Task: `SITE-R13-VALLEY-STORY-01`. Base: `0f146fd28c549493a5b3a6b142d186f956a7ce1d`.

Chương Vạn Thú Cốc có thêm 20 mô tả riêng và 16 tiêu đề thay cho tên theo mẫu. Bốn nhãn mục tiêu legacy được giữ nguyên. Mạch truyện đi từ dấu ngự thú trong đầm độc, đối đầu Vạn Thú Chi Vương và ý định nghiên cứu di vật đến những việc cụ thể của người sống quanh đầm: đường tiếp tế, linh thảo, chữa độc, cửa hang và trạm dịch. Cuối chương, câu hỏi về di vật gắn với trách nhiệm của người nghiên cứu, không trao thêm vật phẩm hoặc mở cơ chế mới.

Tên và nhiệm vụ đều dựa trên catalog đang chạy. Người chơi gặp Mạc An và Mạc Thanh ở Bờ Trạch Lộ; Mạc Lan và Mạc Tâm ở Đầm Huyết Liên; Mạc Khôi ở Hang Hổ Phách; Mạc Ấn, Mạc Trận và Mạc Hạc ở Trụ Tam Xà. Hai lần đánh Xà Rêu Lục giữ số lượng lần lượt là ba và hai. Trư Răng Móc giữ mục tiêu hai con. Khai lộ vẫn yêu cầu thắng Thiết Vệ Vạn Thú Cốc; Tiên phong vẫn yêu cầu thắng Viêm Sư Vạn Thú Cốc trong một phút tại Bờ Trạch Lộ.

## Phạm vi thay đổi

Module `dist/game/site-master/valley-story-copy.js` chỉ trả về các trường trình bày cho 20 ID đã có. Hai catalog `story.js` và `campaign-catalog.js` thêm module này sau các lớp nội dung village, forest và mountain. Không thay ID, thứ tự, prerequisite, target, goal, stage, reward, receipt hoặc handler. Mốc `.04` tiếp tục là nhiệm vụ trung gian; bằng chứng hoàn tất chương vẫn là `master.quest.03.main.20`.

Tổng số nhiệm vụ vẫn là 220 chính và 330 phụ. Sáu mươi mô tả chính đã viết trước đó giữ nguyên. Sau lô này có 80 nhiệm vụ chính được bổ sung nội dung riêng trong bốn chương đầu; 470 nhiệm vụ khác chưa được tuyên bố hoàn tất biên tập. Không tái tạo catalog R17 hoặc các bản vẽ đã có.

## Kiểm chứng

Baseline được chụp từ commit gốc trước khi sửa hai catalog. Hash của toàn bộ 550 record cơ chế giữ nguyên; 530 record ngoài 20 nhiệm vụ chính Vạn Thú Cốc giữ đầy đủ mọi trường. Toàn bộ 200 NPC, hội thoại và 60 record chính của ba chương trước giữ nguyên. Mô tả mới dài 115–143 ký tự, tiêu đề dài tối đa 27 ký tự.

Sáu kiểm thử mới chạy trước tích hợp cho kết quả 1 PASS / 5 FAIL: kiểm tra bảo toàn đã đạt, còn nội dung chưa được nối vào runtime. Sau tích hợp, 76 kiểm thử liên quan đạt, gồm các chương trước, ghim nhiệm vụ, campaign, receipt, endpoint và NPC art. Các view thật đọc nhân vật qua strict Save8 reader và không thay đổi state. Handler nhận thưởng thật trả đúng tổng 612 linh thạch cho 20 nhiệm vụ chương này, giữ các quyền chương trước và từ chối nhận lại.

Các baseline lịch sử của village, forest, mountain và pins không bị thay hash mong đợi. Helper trước hết xác minh toàn bộ phạm vi thay đổi Vạn Thú Cốc, rồi chỉ chiếu 20 record này về nội dung cũ khi đối chiếu baseline có trước. Kiểm tra đầy đủ 530 record ngoài phạm vi ngăn việc che giấu thay đổi không liên quan.

Nhân vật kiểm thử có tiến trình trước đó được cấp bằng fixture. Đây là bằng chứng cho hợp đồng, render và nhận thưởng, không chứng minh người chơi đã tự kiếm đủ tiến trình, cân bằng dài hạn hay giao diện trên thiết bị thật. Browser/IndexedDB của source tích hợp cuối còn chờ luồng điều phối; lô này không push hoặc phát hành riêng.

## Bàn giao tích hợp

Giữ nguyên các module văn bản đã có và thêm module mới vào manifest/cache khi chuẩn bị source phát hành. Browser cần xem bảng cốt truyện ở chương 3 và campaign của Vạn Thú Cốc tại 320/375 px, xác minh mục tiêu và mô tả xuất hiện một lần, tên NPC và đích đi đúng catalog, nút nhận thưởng dùng command cũ. Lô văn bản không sửa schema, data migration, image bytes, release ID hoặc cấu hình deployment.

Rollback development có thể gỡ riêng lớp nội dung Vạn Thú Cốc và hai import tương ứng, giữ mọi quest ID và receipt đã lưu. Không reset bản lưu người chơi.
