# R18 — nguồn phát triển đã kiểm chứng cục bộ

**SOURCE_SHA:** `935d38f8d66cffc48350d21699ec318f304dde7d`
**SOURCE_TREE:** `b288056b82934ea83e73a59ddd708c6ac71765c5`
**BASE:** `87a00c668f3f3aceb11520442b9ddedca3a1cdf8`
**Release:** `0.4.27-site-r4-r18`

## Kết quả

R18 tích hợp thêm 180 lời nhiệm vụ phụ của sáu vùng; tổng cộng 330 nhiệm vụ phụ hiện hữu đã có tên và mô tả riêng, giữ nguyên 220 nhiệm vụ chính. Không đổi mục tiêu, điều kiện, phần thưởng hoặc ID của toàn bộ 550 nhiệm vụ. Sáu chuỗi dùng handler thật để thực hiện 180 claim,120 lượt diệt địch và54 trận thử luyện trong các fixture được cấp sẵn tiến độ ban đầu; kết quả này không chứng nhận nhịp tiến triển tự nhiên.

Âm thanh chiến đấu tùy chọn mặc định tắt, có9 nhóm âm tổng hợp nguyên gốc và giới hạn chung4voice với âm UI. Observer chỉ nhận sự kiện sau commit thành công; giữ chặn lịch sử load/import/recovery/offline, chủ thể khác, root lặp/cũ và trạng thái UI không phù hợp. Đây là âm gợi ý thao tác, không phải bảng ghi sát thương hay xác nhận từng đòn trúng.

## Gate đã chạy

| Gate cục bộ | Kết quả |
|---|---:|
| Node đầy đủ |1564/1564 PASS;0fail/skip|
| Cú pháp/import |440module;1282import|
| Build |1390tham chiếu;656file|
| Worker đã biên dịch |8666kiểm tra PASS|
| Asset hiện hành |3591binding;212owner;431ảnh giữ nguyên byte|
| Đọc/import bản dự phòng với6vùng mới |102phép kiểm tra PASS|

377SVG gốc được giữ đúng hash/ID/path;52WebP,2PNG và2font được bảo toàn. Kiểm tra pixel/XML R15 chỉ được tái dùng nhờ đối chiếu toàn bộ431ảnh byte-exact; không coi đó là giải mã trình duyệt mới. SaveV8/DB3/OPT6 và dữ liệu người chơi được bảo toàn; không reset bản lưu.

## Ràng buộc nguồn

- Runtime manifest: `bf4a358f70d67e10bad22436a08609065202216a61783cbf1d66a5cd7a59d456`.
- Direct runtime656file: `817e8a79570aa5714624e3628370fb3df97b56b365a1b67feab51ed286407965`.
- Main QA160group: `cfe512fa4c2dacfd27b2a03144c53566d119b24bf4fb391def6e272cef07af74`.
- UI audio14group vẫn riêng; combat audio10group qua `/_qa/combat-audio/`.

Cả160+14+10 nhóm browser hiện **PREPARED_NOT_EXECUTED**. Khi Preview khả dụng, dùng checkout tách tại SOURCE trên và các cờ `--expect-source`, `--expect-harness`, `--expect-runtime` đúng hash; không bỏ gate khi runtime không khớp. Không dừng Preview đang thuộc phiên khác hoặc xóa DB/cache người chơi.

## CI, phát hành và rollback

Việc chuyển nguyên cây nguồn này sang repository riêng tư `nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang` bị bộ xét duyệt quyền tự động chặn tại phần thứ ba. Hai trong 49 phần đã được xác minh trước khi bị chặn; chưa tạo nhánh, commit nguồn, chạy importer hoặc CI. Lý do: yêu cầu của người dùng chưa nêu đích repository cụ thể cho payload này. Đã gửi câu hỏi async với đúng SOURCE và hai nhánh `development/site-compatible-r18-ci-import`, `development/site-compatible-r18-ci`; chưa có trả lời. Không thử lại, chuyển kênh hoặc thực thi gián tiếp để vượt chặn. Bằng chứng nằm trong `evidence/r18/ci-transfer/`. Chỉ tái dùng Git object trùng hash từ nhánh song song; không gán CI của nhánh khác cho R18.

Site chính thức chưa phát hành; Preview còn khóa quyền sở hữu. Site hiện hữu được đăng ký STABLE và phát hành qua native main, trong khi chỉ thị bảo toàn main/STABLE vẫn hiệu lực. Câu hỏi ngoại lệ đúng đích đã gửi nhưng chưa có trả lời; không tạo Site thay thế.

Fallback đã có trên nhánh `development/site-r16-compatible-fallback`, SOURCE`fbd473bab4a3e9927c597ba8461e2989bf635555`.102phép kiểm đọc/import trên sáu chuỗi mới giữ nguyên toàn trạng thái và journal.16owner giữ nguyên;2ownerUI khác có chủ ý để bỏ âm chiến đấu mới. Fallback trở về lời nhiệm vụ cũ nhưng giữ ID/tiến độ; chưa có thử rollback/cache/âm thanh trên trình duyệt thực.

## Tiếp tục

Index400mục giữ phân loại nguồn gốc và51delta có bằng chứng riêng; không suy ra51tính năng đã nghiệm thu toàn diện.198NPC còn lời theo mẫu vai trò. Component R19 riêng cho4NPC Thanh Vân Thôn đã có8câu được review toàn bộ và đang chờ tích hợp chứng minh; không thuộc nguồn935 này. Counterexample AUTO11 đã xác nhận sau khi đóng nguồn: khi đầu ra vật phẩm hiếm đầy, workflow có thể báo hoàn thành trong khi thu thập vẫn pending; bản sửa đang được kiểm thử riêng cho R19. Tiếp tục các lỗi có bằng chứng và đặc tả rõ, đồng thời giải quyết điều kiện CI/Preview. Không tuyên bố toàn dự án hoàn thành.

Chi tiết có trong `SITE_R18_SOURCE_QA.json`, `evidence/r18/`, `SITES_R18_QA_WORKER.json` và index. Checkpoint trước đã xác minh nằm trong `evidence/r18/previous-checkpoint/`; checkpoint append-only kế tiếp phải ghi HEAD sau push và trạng thái CI thực tế.
