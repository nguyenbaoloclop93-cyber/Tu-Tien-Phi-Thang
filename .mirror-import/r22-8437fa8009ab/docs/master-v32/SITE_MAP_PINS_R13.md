# R4-11-18 — Ghim địa điểm trên bản đồ

## Nguồn và phạm vi

Component bắt đầu từ commit `0f146fd28c549493a5b3a6b142d186f956a7ce1d`, đã chứa các lô R12 về đối thủ, đồ giám và nội dung Thanh Vân Sơn. Nhánh riêng: `development/site-map-pins-r13`.

Hợp đồng R4-11-18 trong `docs/master-v32/evidence/R4_SEMANTIC_11_20_R3.json` quy định tối đa 100 ghim trong hồ sơ cục bộ, chỉ dùng ID hợp lệ và đang hiển thị; đọc hoặc dựng giao diện không thay đổi gameplay. Dữ liệu thuộc UI_LOCAL, không thêm trường vào bản lưu người chơi. Mục thứ 101 phải bị từ chối hoặc thay thế một mục cũ bằng thao tác rõ ràng. Component chọn từ chối, không tự đẩy ghim cũ ra.

Nguồn hiện có 55 ID AREAS, gồm 11 vùng chính và 44 địa điểm phụ. Component dùng đúng các ID này. Không tạo địa điểm hoặc dữ liệu giả để đạt 100. Trường hợp 100/101 chỉ được kiểm chứng bằng fixture của hàm chính sách thuần, tách khỏi catalog, giao diện và bản lưu thật.

## Hành vi được tích hợp

Mỗi thẻ địa điểm đang mở có nút Ghim địa điểm/Bỏ ghim với biểu tượng pin hiện hữu và trạng thái `aria-pressed`. Bảng Đã ghim cho phép đi nhanh đến các địa điểm đã chọn bằng chính lệnh `visit:<areaId>` đang hoạt động. Khi nhân vật đang chiến đấu hoặc săn liên tục, các nút đi tới bị khóa như trước; thao tác ghim vẫn chỉ là tùy chọn giao diện.

Điều kiện hiển thị dùng đúng `areaOpen` của game. Vùng chính giữ điều kiện cảnh giới hoặc bằng chứng hạ boss trước đó; địa điểm phụ giữ điều kiện cảnh giới và biên nhận nhiệm vụ mở đầu chương. Ghim không cấp quyền mở khu vực, ghi lượt khám phá, hoàn thành nhiệm vụ hay phát thưởng.

Ba file runtime được thay đổi:

| File | Vai trò |
| --- | --- |
| `dist/ui/map-pins.js` | Đọc, kiểm tra và ghi tùy chọn; chính sách tối đa 100; dựng nút và bảng ghim. |
| `dist/ui/adventure-views.js` | Chỉ phần `worldView` và import liên quan: gắn bảng và nút trên các ID đã được world owner cho hiển thị. |
| `dist/ui/site-master-views.js` | Chỉ import và nhánh điều khiển `siteMapPin`/`siteMapPinsClearHidden`; dùng dispatcher hiện hữu. |

Không sửa app dispatcher, views dispatcher, game, save reader/writer, schema, catalog, quest pin, CSS chung, ảnh, release metadata hoặc service worker.

## Lưu tùy chọn và xử lý khôi phục

Ghim dùng `pref`/`setPref` hiện hữu. Khóa bên trong là `map-pins-v1:<character.id>`; lớp `accountPref` hiện hữu phân phạm vi tài khoản. Do đó chuyển nhân vật không dùng nhầm bộ ghim của nhân vật khác. Khóa quest pin và tùy chỉnh giao diện khác được giữ nguyên. SaveVersion 8 và IndexedDB 3 không thay đổi.

Chỉ lệnh ghim, bỏ ghim hoặc bỏ các ghim đang ẩn mới có thể ghi khóa này. Sau mỗi lần ghi, module đọc lại chuỗi chính xác; bị chặn quota, ghi im lặng không thành công hoặc đọc lại khác dữ liệu đều báo lỗi và không báo đã lưu thành công. Không gọi giao dịch gameplay.

JSON hỏng, ID lạ, ID trùng và khóa prototype được bỏ qua trong kết quả đọc; thao tác dựng giao diện không ghi đè dữ liệu gốc. Một thao tác ghim hợp lệ sau đó có thể ghi lại cấu trúc hợp lệ của riêng tùy chọn này. Phiên bản số nguyên lớn hơn 1 bị khóa đọc; chuỗi vượt giới hạn đọc 8.192 đơn vị ký tự JavaScript cũng bị khóa đọc. Cả hai trường hợp giữ nguyên chuỗi, vô hiệu hóa nút thêm/bỏ ghim và từ chối mọi lệnh ghi từ client hiện tại.

Nếu bản nhập hoặc bản khôi phục làm một địa điểm đã ghim trở lại trạng thái chưa mở, module giữ ghim trong tùy chọn nhưng không hiển thị tên, ID hay nút đi tới. Thêm ghim cho nơi đang mở không tự xóa các ghim đang ẩn. Người chơi có thể chọn Bỏ ghim địa điểm chưa mở để xóa riêng các mục này. Lệnh bỏ một ghim cũ cụ thể cũng được phép khi ID đó còn nằm trong bộ ghim, nhưng không thể thêm lại cho đến khi khu vực mở.

## Bằng chứng kiểm tra

Baseline trước sửa lưu sáu nhân vật hợp lệ: mới tạo, đã nhận nhiệm vụ vào chương bằng handler thật, legacy chưa có story/campaign, fixture legacy giữ đủ quyền mở 55 địa điểm, đang giao chiến và đang săn. Fixture 55 địa điểm được ghi rõ là dữ liệu kiểm tra tổng hợp có `readSave` hợp lệ, không phải bằng chứng kiếm đủ phần thưởng bằng quá trình chơi tự nhiên.

Sau khi bỏ riêng HTML mới của bảng/nút ghim, toàn bộ HTML cũ của sáu trường hợp khớp hash baseline. Guest world giữ nguyên HTML. Các bản lưu, RNG, trường mở rộng chưa biết và biên nhận giữ nguyên khi đọc hoặc ghim. Lệnh đi tới được đối chiếu toàn trạng thái với handler canonical trên bản sao độc lập.

Kết quả cuối component:

- 15 kiểm thử mới, nằm trong nhóm **64/64 kiểm thử liên quan đạt**, không skip.
- Kiểm parser, toàn bộ 55 ID thật, điều kiện mở, trạng thái `aria-pressed`, dữ liệu hỏng, read-back/quota, tài khoản/nhân vật, ghim ẩn sau restore và từ chối định dạng tương lai.
- Chính sách 100/101 được kiểm bằng token tổng hợp của hàm thuần; không đưa token đó vào game store, UI hoặc save.
- Lint: **318 module JavaScript**, **1.207 import tương đối** đạt.
- Build component: **1.291 tham chiếu cục bộ**, **624 file đóng gói** đạt.

Review độc lập phát hiện một lỗi trong bản nháp: chuỗi future version 2 dài 8.235 byte được coi là tùy chọn rỗng, khiến một thao tác ghim rõ ràng ghi đè chuỗi đó. Probe tái hiện ghi đúng một lần; gameplay không thay đổi. Regression mới ban đầu cho kết quả 14 đạt/1 thất bại. Bản cuối khóa cả chuỗi current/future quá lớn trước parse, kiểm lại toggle và clear-hidden đều không ghi. Bằng chứng trước/sau cùng hash được giữ trong báo cáo QA.

## Tích hợp và kiểm tra còn lại

Component không chạy lại toàn bộ suite của bản tích hợp và chưa kiểm trình duyệt. Parent cần chuẩn bị release/cache inventory để thêm `ui/map-pins.js`, chạy QA cuối trên SOURCE_SHA thực tế và xác minh:

- Thẻ world tại 320/375 px, phím/bàn phím và accessible label; không tràn ngang.
- Ghim, tải lại và đổi ô nhân vật bằng đúng localStorage account owner; không thay current/backup/revision của IndexedDB chỉ vì ghim hoặc dựng world.
- Địa điểm đóng sau restore bị ẩn và có thể bỏ bằng thao tác rõ ràng; raw preference không đổi khi chỉ đọc.
- Future/oversized preference giữ nguyên, lỗi lưu không báo thành công, visit vẫn dùng luật gốc.

Selector: `[data-map-pins]`, `[data-map-pin="<areaId>"]`, `[data-pinned-area="<areaId>"]`. Lệnh: `siteMapPin:<areaId>`, `siteMapPinsClearHidden`, và `visit:<areaId>` hiện hữu. Module không tạo tài nguyên hình ảnh mới. Component chưa được đẩy hoặc phát hành riêng.
