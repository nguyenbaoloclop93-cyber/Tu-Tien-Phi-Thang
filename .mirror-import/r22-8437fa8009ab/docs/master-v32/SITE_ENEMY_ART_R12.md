# R12 — đúng ảnh đối thủ được chọn và dùng lại portrait hiện có

Task: `SITE-ENEMY-ART-IDENTITY-01`. Base: `8d8a4bb6a5f874facdd50518735f49f93656770a`.

## Lỗi và thay đổi

Trong trận nhiều đối thủ, controller đổi `battle.focus` và `battle.e` đúng. Tuy nhiên, `combatView` lấy tên từ thành viên đang được chọn còn truyền ID, cảnh giới và icon của đối thủ mở trận vào fighter. Vì vậy một quái thường có thể mang tên đúng nhưng hiển thị portrait của boss.

Ca kiểm kê ban đầu dùng trận thật với `ascensionkeeper`; sau `masterFocus:1`, tên đổi thành Lang Kiếp Lôi (`altar_normal_6`) nhưng ảnh vẫn là Thiên Kiếp Hóa Thân. Fixture hồi quy độc lập với seed khác tái hiện cùng lỗi: Vệ Binh Vân Ngọc (`cloudwarden`) mang ảnh `ascensionkeeper`. Cả hai save đều qua strict reader; đây là lỗi chọn ID hiển thị, không phải file ảnh thiếu.

`combatView` hiện lấy tên, cảnh giới, icon, màu và ID ảnh fighter từ cùng đối thủ đang được chọn. Stats/vitals vẫn đọc actor hiện hành. Bảng phần thưởng của encounter và các handler chiến đấu giữ nguyên.

`masterCombatGrid` và `masterEnemyDetail` dùng `masterArtThumb('enemy', id, size)` hiện hữu. Grid dùng frame 32 px, detail dùng 64 px; tên dài được phép xuống dòng. Boss giữ crown badge riêng 12 px, class boss và nhãn chữ truy cập được. Nút grid có `data-enemy-id` và nhãn chứa đúng tên, vai trò, HP, trạng thái chờ/đã hạ hoặc phase. Các thao tác chọn, focus và AUTO vẫn dùng command cũ.

Bốn portrait sẵn có của `rootboar`, `woodking`, `firedragon` và `ascensionkeeper` được dùng lại. 296 đối thủ khác giữ glyph đã xác minh. Khi ảnh chưa tải hoặc lỗi, glyph nằm dưới ảnh và lifecycle hiện hữu tiếp tục hoạt động. Phase chưa có ảnh riêng dùng cùng ảnh gốc của boss; không tạo đường dẫn phase hoặc thay phase gameplay.

Chỉ hai file runtime thay đổi: `dist/ui/adventure-views.js` và `dist/ui/master-skill-views.js`. Không có asset mới, không sửa mapping, shared renderer, stylesheet, gameplay/catalog, app dispatcher, Save8/DB3 hoặc release metadata.

## Bằng chứng hồi quy

Fixture baseline được chụp từ exact base trước khi sửa runtime. Nó chứa HTML digest của **300 detail đối thủ thật** và **14 tình huống** gồm bốn boss ở đội hình 1/2/20, cùng đối thủ `wolf` ở 1/20. Mỗi trận được tạo bằng `startBattle`, đọc qua `readSave`; mẫu 20 đối thủ dùng cờ mở khóa hiện hữu trong nhân vật QA. Đây không phải tuyên bố đã kiếm được cờ mở khóa bằng cốt truyện.

- Toàn bộ 300 detail thêm đúng glyph/ảnh. Projection chỉ bỏ heading trang trí mới rồi đối chiếu toàn bộ HTML cũ: tên, mô tả, chỉ số, kỹ năng và command giữ nguyên.
- Cả 14 grid giữ mọi control và phần HTML cũ sau khi loại đúng phần art/nhãn truy cập mới. Có tối đa 20 frame 32 px; mỗi boss vẫn có một crown badge.
- Chín tình huống focus qua controller cho toàn bộ state giống baseline, gồm RNG, vật phẩm, tiến trình, actor reference và extension chưa biết. Mở detail và render không commit.
- Bốn fixture HP thấp hợp lệ chạy qua sự kiện chiến đấu thật để vào phase II; detail/grid tiếp tục dùng đúng portrait gốc, không đổi state khi vẽ.
- Nhân vật chưa giao chiến, định dạng battle trước Master/Master1 hợp lệ, slot sai và mục tiêu dự bị giữ hành vi cũ.

Lần chạy baseline đầu tiên có **1 PASS / 5 FAIL**: năm assertion về hành vi/hiển thị mới chưa đạt, không phải năm lỗi gameplay riêng. Bản sửa đạt **6/6 kiểm thử mới**. Kiểm thử ảnh hưởng đạt **58/58**, thêm **9/9** bài combat/turn hiện có: tổng **67 bài khác nhau**. Kiểm tra legacy ở bài thứ sáu được tăng cường bằng strict reader trước lần chạy ảnh hưởng cuối.

Lint đạt 306 module JavaScript và 1.183 relative import. Build đạt 1.281 local reference và 622 file đóng gói. Runtime không đổi sau các gate này. Raw TAP giữ ngoài commit; QA JSON lưu hash và phạm vi từng lệnh.

## Handoff trình duyệt

Browser/mobile của **component R12 còn PENDING** trên source tích hợp cuối. R11 đã được kiểm riêng; bằng chứng đó không tự chứng nhận hai renderer vừa sửa.

Selector: `.master-enemy-cell[data-enemy-id="<id>"]` và `[data-master-enemy-art="<id>"] .master-art-thumb`. Grid có outer frame 32 px, SVG 18 px và crown 12 px; detail có outer frame 64 px và SVG 35 px. Với box sizing hiện hữu, image bên trong lần lượt là 30/62 px; phải đo frame và image riêng. Ảnh natural là 512² cho ba boss cũ, 256² cho `ascensionkeeper`.

Cần kiểm đội hình 20 ở 320/375 px, ảnh và tên sau thao tác focus thật, nút detail/focus, crown/nhãn, glyph khi ảnh lỗi, cached redraw và save không đổi khi xem. Luồng root ghép component, cập nhật manifest/release và chạy gate tích hợp; component không push hoặc publish riêng.
