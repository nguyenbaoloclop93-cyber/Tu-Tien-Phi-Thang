# Gói E — Trải nghiệm, thông báo và so sánh bản lưu

## Phạm vi

Hoàn thiện phần thiếu của **089, 093, 094, 095, 189, 191, 192, 195, 199, 200**. Gói này chỉ điều khiển trình bày và điều hướng trên hệ thống hiện có; không thay thời gian mô phỏng, RNG, thưởng, độ khó, cảnh giới, điều kiện mở hệ thống hoặc công thức offline. ID295 thuộc gói D.

Nguồn: `dist/ui/ui-assistance.js`, `dist/ui/pham-gioi-package-e.js`, `dist/pham-gioi-package-e.css`. Tích hợp app/root chịu trách nhiệm nối điểm render, sự kiện commit nhân vật, keyboard và recovery dialog. Các bộ test gói E đạt **16/16** tại lần viết tài liệu; browser và publication cần đọc checkpoint tích hợp.

## Hợp đồng module và dữ liệu

`ui-assistance.js` chứa mô hình chỉ đọc và hàm thuần: normalize/update preferences, bounded notification queue, dedup/read, quiet hours, search, keyboard guard, smart tasks, guide, adaptive samples, event diff và recovery comparison. Không gọi mutate/advance, không giữ tiền/kho riêng và không ghi save từ render.

`createUiAssistance` nhận `pref/setPref` của account scope hiện hành. Tùy chọn lưu tại `uir3`, version1. Lịch sử tại `uir3.notifications.<characterId>`, version1, tối đa160 thông báo mỗi nhân vật. Đây là thiết lập và lịch sử UI trên trình duyệt, không phải dữ liệu nhân vật được đồng bộ hoặc thông báo server. Đổi tài khoản hoặc nhân vật không trộn lịch sử. Không đọc bản lưu của tài khoản khác.

Các key gán phím chỉ là `a..z,0..9`, tối đa12. Target allowlist: `nav:<existingRoute>` hoặc `pauseAll`. Không lưu code, selector tùy ý hoặc URL thực thi. Giờ yên tĩnh/cỡ chữ/dropdown có miền giá trị rõ. Preference malformed dùng mặc định; cập nhật không hợp lệ bị từ chối. `setPref` được đọc lại để phát hiện không lưu được tùy chọn.

## 089 — Trang chủ thông minh

Xếp tối đa12 việc từ trạng thái đã commit, thứ tự ổn định theo priority rồi ID:

| Việc | Ưu tiên | Điều kiện thật |
|---|---:|---|
| Chuẩn bị HP |100| HP dưới25% HP tối đa hiện tại |
| Trận đang chạy |95| Có battle hiện hành |
| Kết quả sản xuất |90| Queue có COMPLETED/FAILED |
| Linh thú về |88| Companion expedition remaining=0 |
| Linh điền Thiên Cơ |85| `domicileHarvestInfo.ready` |
| Linh điền Bách Nghệ |84| Ô đất age≥ms |
| Đột phá sẵn sàng |75| `advanceInfo.ready`, chưa giới hạn cuối |
| Đồ giám chờ thưởng |65| Seen nhưng chưa claimed |
| Túi trang bị |60| Đang giữ từ90món |
| Vật tư hồi phục |50| Dưới3Hồi Xuân Đan |
| Kế hoạch tạm dừng |45| Workflow paused |
| Tu luyện đang nghỉ |40| Không training, không battle |
| Mục tiêu cá nhân |35| Có goal active |

Nút mở đúng màn hình và phân mục: mẻ sản xuất mở chế tạo với nghề/phương của mẻ, ô đất chín mở Linh điền Bách Nghệ, đồ giám mở nhóm còn thưởng và bỏ từ khóa cũ. Không tự mua/nhận/đột phá. Nếu trạng thái thay trước click, task được tính lại; việc hết điều kiện không tiếp tục dùng dữ liệu DOM cũ. Không coi priority là giá trị phần thưởng định lượng hoặc tối ưu kinh tế toàn cục.

## 093 và195 — Trung tâm thông báo, ưu tiên và tùy chọn

Mỗi bản ghi chứa ID dedup, message text≤600, category, priority, timestamp, read, route allowlist. Có năm nhóm: tu luyện, chiến đấu, sản xuất/đồng hành, thành tựu, hệ thống; bốn mức info/success/warning/critical. Trung tâm xem tất cả/chưa đọc/cần xử lý, đánh dấu từng mục hoặc toàn bộ, chia40mục/trang để đọc đủ160 mục.

Queue loại bản đã đọc cũ trước khi vượt trần. ID sự kiện game dựa timestamp/type/text hoặc award key. So sánh hai snapshot cùng nhân vật chỉ nhận log mới; không phát lại tất cả lịch sử khi mở hoặc đổi nhân vật. CùngID không được thêm lần nữa. Với toast trạng thái chung không cóID, dedup cửa sổ30giây theo loại/message; thông báo critical vẫn hiện ngay khi lặp.

Tùy chọn từng nhóm, priority tối thiểu, giờ yên tĩnh theo UTC+7. Khung qua nửa đêm được tính đúng; hai đầu bằng nhau nghĩa là cả ngày. **Critical luôn vượt bộ lọc và giờ yên tĩnh**; lỗi dữ liệu/quota/write lease truyền mức critical từ app. Modal lỗi gốc vẫn hiển thị.

Toast thông thường có queue ưu tiên riêng tối đa20, mỗi mục cách4,5giây; lịch sử bền vẫn giữ160. Critical ngắt toast đang chạy và hiện ngay. Trước hiển thị một mục chờ, kiểm lại nhân vật hiện hành và tùy chọn để tránh phát thông báo của nhân vật trước. Không tạo cron, push notification, quyền hệ điều hành hoặc nền server.

## 094 — Hiệu ứng thành tựu

Sự kiện tạo từ thay đổi title/medal thật giữa hai snapshot cùng nhân vật. Mỗi award key chỉ vào lịch sử một lần. Toast xếp theo chuỗi; metadata `celebrate` chỉ bật nếu tùy chọn cho phép, người dùng không chọn giảm chuyển động, hệ điều hành không yêu cầu reduced motion và chế độ thích ứng không phải economy.

CSS hiệu ứng ngắn1,1giây, có text thông báo đầy đủ. Hiệu ứng không phát thưởng và không gọi RNG; tắt motion vẫn thấy sự kiện trong toast/trung tâm. App reset animation giữa hai award liên tiếp để không phụ thuộc thay đổi text. Không dùng particle/sound hoặc flash toàn màn hình.

## 095 — Cỡ chữ, mật độ và hồ sơ màn hình

Chọn font100/110/120/130/150%; CSS biến đặt lên root và áp lên body, paragraph, form và table. Nút/input không dưới14px, vùng bấm nút tối thiểu44px. Mật độ gọn đổi padding/gap, không thu nhỏ vùng bấm. Màn hình tự chọn theo chiều rộng thực: <600phone, <1000tablet, còn lại desktop; hoặc người dùng chọn một preset. Preset điều khiển1/2/3cột, màn hẹp có CSS bảo vệ một cột.

Chọn thứ tự Tổng quan: việc ưu tiên, hướng dẫn tiến trình, hoặc vật tư/thu hoạch trước. Cài đặt lưu và đọc lại qua account preferences. Không dùng chế độ trình bày để giảm sản lượng hay bỏ sự kiện game.

## 189 — Tìm kiếm toàn game

Nguồn tìm kiếm:25route hiện hành, GOODS, sáu nhóm codex còn lại (goods không lặp), phương **đã học**, và bốn thao tác allowlist: dừng tự động, lưu ngay, xem bản lưu, quan sát Thiên Cơ. Tìm tên không dấu, từ khóa, key và mô tả; ưu tiên khớp tên chính xác rồi prefix. UI hiện40kết quả đầu và hướng dẫn thu hẹp khi còn nhiều; query tối đa100ký tự.

Kết quả chưa mở không giả làm đã sở hữu. Vật phẩm mở nguồn, codex mở đúng mục, recipe đặt tab/job/id trong UI Bách Nghệ rồi mở màn, action qua dispatcher gốc. Không lấy command tùy ý từ input. Click tính lại kết quả hiện tại, không thực thi stale arbitrary command. Tìm kiếm không ghi namespace/game state.

## 191 — Phím tắt cá nhân

Tổ hợp **Alt+Shift+phím**, tối đa12gán; có nút bỏ từng phím và công tắc toàn bộ. Không chạy với Ctrl/Meta, IME composition, repeat, input/textarea/select/contenteditable, textbox ARIA hoặc khi đang mở dialog. Không có hotkey vô tình trừ tiền/nhận thưởng/xóa/import. PauseAll đi qua dispatcher và writer guard; read-only không được chạy thao tác này.

`handleKey` phải được gọi ngay trong keyboard event để `preventDefault` xảy ra đồng bộ; dispatcher gameplay dùng hàng đợi của app. Một tổ hợp bị trình duyệt hoặc hệ điều hành giữ riêng có thể không đến ứng dụng; không tuyên bố kiểm chứng bàn phím hệ điều hành/thiết bị vật lý.

## 192 — Giao diện theo tiến trình

Các thẻ hướng dẫn có trạng thái đã có nền tảng/nên tập trung/tham khảo sau từ dữ liệu thật: bước đầu,30ô trang bị, nghề có sản phẩm, đội bốn slot, tháp100. Chúng là thứ tự gợi ý, không phải catalog unlock mới. Link dẫn đúng màn; điều kiện mua/nâng/mở vẫn dùng controller và canonical engine hiện có. Nhân vật đầu game nhận hướng dẫn chuẩn bị/tu luyện trước, đã sở hữu đồng hành có thể vào bảng phối hợp.

## 199 — So sánh bản lưu trước phục hồi

Hai đầu vào phải là bản đã được `readSave/selectCopy` kiểm tra. Hàm thuần không restore/merge, không ghi DB. Hộp xác nhận thêm:

- Thời điểm trước/sau, ID nhân vật có trùng không.
- Qi và linh thạch so bằng BigInt chính xác; deltaQi ghi rõ đơn vị lưu1/1000.
- Mọi inventory thay số lượng, loại mất hoàn toàn.
- Trang bị theo UID: thêm/mất/đổi, trường đổi; ô mặc đổi.
- Nhiệm vụ và codex theo đường dẫn, tối đa240chi tiết có thông báo giới hạn.
- Nhóm dữ liệu/phiên bản thêm/mất/đổi, cả extension chưa biết.
- Đường dẫn bị bỏ, tối đa500mục/6000nút duyệt, hiển thị khi đã giới hạn.
- Battle, training, workflow, production goals, sweep, expedition, crafting queue, offline receipt và personal goals trước/sau.

Thông tin được escape, không render HTML từ save. Confirm vẫn dùng `expectedRevision` của recovery preview và bảo toàn bản bị thay. So sánh không bỏ các kiểm tra này, không tự hợp nhất hai bản. Tệp tương lai vẫn theo quy tắc NewerSave ở storage.

## 200 — Thích ứng theo đo dựng UI

Chỉ đo `performance.now()` quanh render/refresh, không đo hoặc sửa game tick. Bỏ mẫu âm/nonfinite/>5000ms. Trung bình trượt α0,15 để báo cáo. Ba mẫu liên tục≥50ms giảm một mức quality→balanced→economy;30mẫu liên tục≤16ms tăng một mức. Các mẫu trung gian đặt lại streak. Hysteresis tránh đổi liên tục.

Economy bỏ shadow/backdrop và chuyển động; không đổi `ctx.performance` thủ công hoặc một cờ gameplay. Có công tắc tắt adaptive. Không đọc pin, không tự đoán số lõi/RAM và không công bố phần trăm nhanh hơn. Chỉ nói mức đã chọn từ số mẫu dựng thật.

## Truy vết nghiệm thu

| ID | Điểm nghiệm thu trực tiếp |
|---|---|
|089|HP<25% đứng trên việc thường; mẻ xong/linh thú về/hái cây đúng; đọc không đổi nhân vật|
|093|Dedup đúng, cap160, read/reload, trang1–4, khác account/character tách lịch sử|
|094|Award mới lên chuỗi; không lặp khi reload; reduced motion/economy không animate; text vẫn có|
|095|Lưu cỡ chữ/mật độ/preset/bố cục, root CSS được áp; reload đọc lại|
|189|Tìm route, item, codex, phương đã học, action; không dấu; chưa mở hiển thị đúng; không arbitrary dispatch|
|191|Alt+Shift thực thi allowlist; nhập liệu/dialog/IME/repeat/readonlypause bị chặn|
|192|Hướng dẫn thay theo snapshot; không viết unlock hoặc bỏ gate canonical|
|195|Filter/priority/quietVN có tác dụng; critical luôn hiện ngay; lịch sử vẫn còn|
|199|BigInt lớn chính xác; hiện lost item/gear/quest/namespace/active plans; xem không ghi; revisionguard gốc còn nguyên|
|200|Đủ3slow/30fast mới đổi; style thay thật; game state không đổi; không tuyên bố pin/hardware|

`tests/pham-gioi-package-e.test.js` có16 ca độc lập trên các hợp đồng trên. Smoke browser tích hợp phải kiểm form lưu/reload, font, tìm kiếm, trung tâm và phím; kết quả thực ghi trong QA tích hợp, không lấy16 unit tests thay cho kiểm chứng thiết bị.
