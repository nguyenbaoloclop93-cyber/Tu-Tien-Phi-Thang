# R14 — âm thanh thao tác giao diện

## Phạm vi và nguồn

Component độc lập từ `db0c07c5b408b8e5ef7af0ae5f424b360879821c`, thực hiện **R4-19-17**. Lô này thêm âm báo cho thao tác chọn mục và nút có `data-nav` / `data-act`, cùng nút bật/tắt và nghe thử trong Cài đặt. Âm báo chỉ biểu thị thao tác của người dùng; không thông báo rằng một giao dịch gameplay đã thành công.

**R4-19-18 chưa được triển khai.** Nhật ký `{ms,text}` và `effectRoot={count,seen}` hiện hữu không cung cấp chuỗi định danh sự kiện chiến đấu phù hợp cho chống phát trùng. Component không đọc nhật ký chiến đấu, không suy sự kiện từ câu chữ, không thêm mốc âm thanh vào bản lưu.

## Vận hành

- Mặc định tắt. Tải trang, đọc tùy chọn và render không tạo `AudioContext`, không gọi `resume`, không tạo âm thanh.
- Chỉ một `click` thật, được trình duyệt đánh dấu trusted, trong phiên hợp lệ và khi trang đang hiện mới có thể bật hoặc phát âm. Nút HTML được kích hoạt bằng bàn phím vẫn dùng đường click tự nhiên. `HTMLElement.click()`, sự kiện tự dispatch, focus và keydown riêng lẻ không được dùng để mở âm thanh.
- Bật âm thanh ghi và đọc lại tùy chọn đồng bộ trước khi tạo context. Việc tạo/resume nằm trong callback capture của thao tác thật, trước hàng đợi async của game. Một tùy chọn đã bật từ lần trước vẫn không tự phát khi tải trang.
- Nếu `resume()` còn chờ, không lưu hàng đợi âm thanh. Promise hoàn tất chỉ cho phép thao tác thật tiếp theo phát âm; không phát lại thao tác cũ. Có nút Nghe thử riêng.
- Bộ phát giới hạn bốn voice trong một trang; yêu cầu thứ năm bị bỏ. Một voice gồm một oscillator và gain envelope, dùng `AudioContext.currentTime`. Đây không phải thay đổi số kênh phần cứng.
- Tắt âm thanh, ẩn trang, pagehide, freeze và dispose đều dừng/disconnect các voice, vô hiệu hóa resume còn chờ và đóng context. Trang trở lại cần thao tác thật mới; pagehide dùng stop để cho phép trở về qua bfcache.
- Lỗi API, quyền phát âm hoặc đóng context được giữ trong lớp giao diện. Không chờ âm thanh trong game loop, hàng đợi giao dịch, autosave, lease hoặc migration.

## Nguồn âm thanh gốc

Ba token dùng oscillator và envelope được viết mới cho component, không dùng bản ghi hoặc mẫu âm bên ngoài. Bảng tham số, thuật toán và hash source nằm trong `SITE_UI_AUDIO_ORIGINAL_TOKENS.json`.

| Token | Dạng sóng | Tần số đầu → cuối | Thời lượng | Attack |
|---|---|---|---|---|
| navigation | sine | 660 → 880 Hz | 85 ms | 6 ms |
| control | triangle | 440 → 520 Hz | 55 ms | 4 ms |
| preview | sine | 523,25 → 783,99 Hz | 120 ms | 8 ms |

Master gain cố định 0,035. Voice tăng tuyến tính từ gain 0 lên 1 rồi về 0 trong thời lượng trên. Không dùng RNG, mẫu ngẫu nhiên, bộ đếm game hoặc yêu cầu mạng. Ba định nghĩa token không được tính thành ba file âm thanh đã xuất.

## Tùy chọn và giao diện

Tùy chọn nằm ở `accountPref('audio-v1')`, dùng `setPref` hiện hữu và xác nhận giá trị đọc lại. Dữ liệu `{version:1,enabled:boolean}` thuộc UI của tài khoản, không phụ thuộc nhân vật. SaveVersion8, IndexedDB3 và mọi namespace gameplay giữ nguyên.

Reader bảo vệ dữ liệu lỗi, trường chưa biết, policy tương lai và raw dài hơn 2048 ký tự. Reader không sửa raw. Writer đọc lại trước thao tác để không ghi đè một policy mới được thêm sau lúc render. Lỗi quota, ghi bị bỏ qua hoặc đọc lại không khớp giữ âm thanh tắt; nếu lệnh tắt không lưu được, trạng thái tắt trong phiên không tự bị đảo lại bởi dữ liệu cũ. Thông báo storage từ thẻ khác có thể tắt âm nhưng không tạo/resume context.

Phản hồi âm thanh cập nhật riêng `[data-ui-audio-panel]` qua hàm `patch()` sẵn có. `refreshNow()` vốn bỏ qua trang Cài đặt để giữ biểu mẫu đang nhập; không dùng `refresh(true)` để khắc phục. Nút bật/tắt giữ node khi đổi trạng thái, những trường độ khó và cấu hình ngoài panel không bị render lại. Nếu một policy mới làm nút disabled, trình duyệt vẫn có quyền điều chỉnh focus theo ngữ nghĩa native.

## Kiểm chứng và giới hạn

Nhóm 16 kiểm thử đầu tiên đã đạt trước khi phát hiện hook Cài đặt bị bỏ qua. Báo cáo này giữ mốc đó riêng; kết quả ấy không chứng minh callback app đã cập nhật panel. Sau review, hook được sửa và bổ sung kiểm thử thực thi **binding app và hàm patch thật** trên DOM model nhỏ để kiểm phạm vi cập nhật, node identity, focus reference và draft form. DOM model không thay thế kiểm tra focus/layout của trình duyệt thật.

Golden của năm ngữ cảnh Cài đặt được lấy từ source gốc db0c07c: khách, nhân vật mới, bản lưu thiếu namespace story cũ, đang chiến đấu và chỉ đọc. Bỏ riêng panel âm thanh mới phải giữ toàn bộ HTML cũ. Kiểm thử controller dùng audio graph giả lập để kiểm default mute, trusted gate, cap4, dedup cùng Event, cleanup, promise race, lỗi API/storage, account preference và whole-state/RNG/receipt parity qua engine thật.

Kết quả cuối được ghi trong `SITE_UI_AUDIO_R14_QA.json`. Browser tích hợp cần một click trusted thật để chứng minh context running/voice start, kiểm panel ở 320/375 px, giữ input độ khó và focus, mute/hidden/resume, cùng IndexedDB current/backup/revision không đổi do âm thanh. Các click tự gọi trong harness là ca âm tính. Không tuyên bố đã nghe qua thiết bị vật lý từ log context hoặc DOM.

Bản sau sửa hook đã đạt **17/17 focused**, gồm actual app binding/patch trên DOM model; nhóm ảnh hưởng đạt **83/83**, không skip. Lint kiểm 320 module và 1205 import tương đối đạt. Không chạy lại full suite/build ở component; parent thực hiện sau tích hợp cùng release inventory và browser. Các log đầu/cuối được giữ riêng bằng hash trong báo cáo; không đưa raw TAP vào commit.

## Tích hợp

Runtime ownership: `dist/ui/ui-audio.js` mới; hook UI/lifecycle hẹp trong `dist/app.js`; panel Cài đặt trong `dist/ui/views.js`. Không đổi file game, catalog, save, ảnh, SVG, font, CSS hoặc danh sách cache. Parent cần chạy prepare release sau merge để đưa module JS mới vào inventory/cache, rồi full QA và actual browser trên SOURCE cuối. Component không push hoặc phát hành riêng.

API được đối chiếu với [W3C Web Audio](https://www.w3.org/TR/webaudio-1.0/), [MDN best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [AudioContext.close](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/close), [Event.isTrusted](https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted), [visibilitychange](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) và [pagehide](https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event). Không coi pagehide là sự kiện luôn được phát trên mọi lần đóng ứng dụng di động.
