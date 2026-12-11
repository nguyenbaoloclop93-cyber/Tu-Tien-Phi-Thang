# Tu Tiên Phi Thăng · R12 bàn giao đã xác minh

**Phạm vi lô R12: VERIFIED. Toàn dự án: IN_PROGRESS. Chưa phát hành.**

Nguồn kiểm tra chức năng là `db0c07c5b408b8e5ef7af0ae5f424b360879821c`; nguồn helper đo lại là `6b29c76c45fd0a9fb4760f4abde6d8e579cdaeb2`. Giữa hai nguồn, 623 file game được đóng gói và harness 130 nhóm giữ nguyên. Release `0.4.27-site-r4-r12`; manifest `dc371d7bfd8d3ad3a370aac1f87bcb3588acdf3ddbd1ce4d150488e37f3a49c9`.

## Nội dung đã tích hợp

- Danh tính, tên, glyph/ảnh và mục tiêu được chọn trong trận nhiều đối thủ thống nhất theo enemy ID. Bốn chân dung có sẵn dùng trong lưới và chi tiết; không tạo lại ảnh.
- Sáu thực thể enemy/beast/puppet dùng đúng ảnh có sẵn trong bộ sưu tập; giữ khung phẩm, badge, lời dẫn, điều kiện nhận và thưởng.
- Hai mươi nhiệm vụ chính Thanh Vân Sơn có văn bản riêng. Toàn bộ 550 hợp đồng nhiệm vụ, 530 record ngoài phạm vi, 40 văn bản đã làm và 200 record NPC giữ nguyên. Claim 20 nhiệm vụ qua owner hiện hữu trả tổng 508 linh thạch; `.04` không kết chương, `.20` tạo proof, replay không trả thêm.
- Helper đo chiến đấu có kiểm tra toàn iframe, ranh giới/clipping/CSS từng ô ở mỗi rAF, kiểm tra che khuất ở góc/tâm sau từng tick dựng UI và hai đối chứng rAF trống. Game, fixture, nhịp một tick/giây và giới hạn 300 hành động không đổi.

## QA thực tế

| Phạm vi | Bằng chứng |
|---|---|
| Full Node của runtime R12 | 1.115/1.115 đạt, không skip |
| Lint/build | 315 module, 1.201 import; 1.286 tham chiếu, 623 file đóng gói |
| Worker gọi trực tiếp cục bộ | 8.237 kiểm tra đạt; không phải bản deploy |
| Trình duyệt chức năng | 130/130 nhóm đạt, 0 runner error; gồm 17 trường hợp lưu trữ lồng nhau, 377 SVG decode và 622 manifest HTTP/hash |
| QA helper bổ sung | 20/20 đạt, gồm 10 test geometry/control mới và 10 test fixture/server cũ; không cộng thành một full run mới |
| Đo chiến đấu với lưới hiện đầy đủ | 6/6 cửa sổ 1/10/20 đối thủ × 30/60 giây; 3.306 kiểm tra rAF và 270 tick kiểm che khuất đạt |
| Giới hạn và thưởng | 0 vượt cap; triệu hồi/AoE và nhận thưởng một lần đạt trong fixture/strict memory writer |

Ảnh giao diện chức năng và ảnh lưới 20 ô trong lúc đo đã được root xem trực tiếp. Kích thước là viewport CSS trong Chrome từ xa; không nhận là điện thoại vật lý. Hai lần đo giữ raw riêng. Lần đầu có lưới dưới màn hình nên chỉ dùng cho quan sát engine/DOM và các guard, không dùng để chứng nhận paint.

## Giới hạn hiệu năng còn mở

Đối chứng trống trước đo: rAF P95 16,7 ms; lớn nhất 50,1 ms. Đối chứng sau đo: P95/lớn nhất 1.016,5 ms, không gọi thêm engine hoặc renderer. Khoảng ngắt khoảng một giây xảy ra cả lúc không chạy game, nhưng chưa tách được nguyên nhân. Chưa chứng nhận FPS GPU, CPU tiến trình, retained heap, tốc độ của toàn ứng dụng/thiết bị thật hoặc mức cải thiện so với V050. Các cửa sổ dài gồm nhiều fixture mới sau khi trận kết thúc đúng giới hạn cũ.

Không đánh dấu toàn bộ R4-05-20 hoặc R4-20-19 hoàn tất. Không cần lặp lại phép đo chỉ để tìm một kết quả đẹp hơn.

## Bảo toàn và đích phát hành

Save V8, DB3, OPT6, toàn bộ ID cũ và dữ liệu người chơi được giữ nguyên. 377 SVG, 50 WebP và hai PNG PWA không đổi byte trong R12. Không dùng GitHub CI của fork khác để gán kết quả cho native Site. GitHub development `240208315a878c18853387952482828ec32c2082` có run 48692588719 thành công; native repository chưa có remote CI được cấu hình, các gate cục bộ được ghi riêng.

Native main `89f45f209d249941141a7fed73ecb0fa2028c831`, GitHub main `dbf2566641b57ca17d4f0afd82e0be8283675577`, Beta `a69dd2daa50a2fb6d41175583e40cd285f788cd6` và Site version13 được giữ nguyên. Câu hỏi một lần về ngoại lệ cập nhật đúng Site vốn được registry ghi STABLE/native main chưa có trả lời. Không xuất bản hoặc đổi cấu hình đích.

Rollback tương thích đã chuẩn bị: R11 SOURCE `e399e88cdeec2cfe4f318c959138558f678a0632`, evidence HEAD `5bf9227307b002dfb304dea7c5e719ce2b47de72`, cùng Save8/DB3/story2. Không reset hoặc hạ bản dữ liệu.

## Tiếp tục

R13 đang tích hợp bốn component đã kiểm tra riêng: ghim bản đồ, 20 văn bản Vạn Thú Cốc, chân dung Hydra gốc và chi tiết escrow nguyên liệu. Cần merge evidence R12 này vào R13 trước freeze/push, rồi dùng harness 134 nhóm. R14 âm thanh UI đã có component riêng, còn chờ tích hợp và trusted-click browser QA. Các việc này chưa được gán bằng chứng R12.

400 đặc tả đã được đọc và phân loại lịch sử; 27 delta có bằng chứng hiện tại không đồng nghĩa toàn bộ 400 tiêu chí đã đạt. Danh mục 220 main/330 side/200 NPC giữ nguyên; 60 văn bản main đã được biên soạn riêng, 490 văn bản còn lại chưa được chứng nhận toàn bộ chất lượng biên tập. Các policy và đối chiếu đầy đủ backlog Ultimate A–F/200/300 còn được ghi trong index/checkpoint.
