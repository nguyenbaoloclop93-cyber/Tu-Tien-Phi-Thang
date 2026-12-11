# R11 browser QA — 127/127 PASS

## Nguồn và kết quả

Lượt kiểm tra cuối đạt **127 PASS / 0 FAIL** trên HEAD `e399e88cdeec2cfe4f318c959138558f678a0632`, release `0.4.27-site-r4-r11`. Đây là một lượt chạy mới trên harness đã sửa; lượt đầu **125 PASS / 2 FAIL** vẫn được lưu nguyên trạng trong `evidence/r11/first-browser-attempt/`.

| Bằng chứng | Giá trị |
|---|---|
| Thời gian UTC | 2026-12-11T04:40:14.839Z → 2026-12-11T04:40:49.142Z |
| Thời gian Việt Nam | 11/12/2026, 11:40:14.839 → 11:40:49.142 UTC+7 |
| HEAD lúc bắt đầu và kết thúc | `e399e88cdeec2cfe4f318c959138558f678a0632` |
| Runtime gốc tương đương | `639bf1bb33b389aabd010ee3496f1664efd57bc2` |
| Hàm băm 622 tệp runtime trực tiếp | `916b08bcb1e6adbc09a6f5a026dcfefca29faedbe997b6711d948c1a20312304` |
| Manifest runtime | `65d0c7092b8f138376a6f4a9c959bf76711810740ebf9a0758ac27f9a690e7c0` |
| Harness thực thi | `318369e6c78e706220d80cc7dff7652ee1a4cf1157295cf6a0111406d1a1678c` |
| Storage harness | `381cd9607ce3e3398d1a0da3aa4391f1bde529746b2751b8ffa4e2eea9c6d986` |
| Báo cáo raw | `a156eb88ae025effef2014822692105e62d3e7017f0a79f895668637688dad93` |

HEAD, runtime và harness giống nhau ở đầu/cuối lượt chạy. Diff `dist/` giữa639 vàe399 rỗng. Bằng chứng Node1088/1088, lint304module/1183import, build622runtime và Worker8224 của chủ luồng vẫn áp dụng cho cùng runtime; không chạy lại các suite đó để tăng số lượng. File `SITE_R11_SOURCE_QA.json` ghi thời điểm và phạm vi của các gate trước browser. Báo cáo này chỉ xác nhận những phép kiểm tra thực thi nêu dưới đây.

## Bốn nhóm mới

### Ghim tối đa ba nhiệm vụ

Nhóm này dùng localStorage của tài khoản tổng hợp mới, hai nhân vật trong IndexedDB thật và một khóa preference thuộc phạm vi tài khoản tổng hợp khác. Nút thật của story/campaign được dùng để ghim ba mục tiêu đang mở; mục tiêu thứ tư, ID lạ, mục tiêu tương lai và mục tiêu đã nhận thưởng đều bị từ chối. Ghim và bỏ ghim không ghi bản lưu nhân vật. Preference giữ lại sau tải lại khung giao diện và không đổi dữ liệu của nhân vật/namespace còn lại.

Tiến độ được provision để thực hiện một lần nhận thưởng qua controller và `settleSlot`. Phần thưởng đúng hợp đồng; mục đã hoàn tất vẫn có thể bỏ ghim bằng thao tác rõ ràng. Quota preference được tiêm lỗi đúng khóa và phải báo không lưu được; dữ liệu lỗi chỉ được sửa khi người chơi chủ động toggle. Giao diện320/375px không tràn. Ảnh cuối còn một mục ghim sau các bước kiểm tra/cleanup, không phải ảnh minh họa trạng thái ba mục.

### Glyph kỹ năng và hành vi gốc

600 ID được phân giải thành glyph hiện hữu, không tạo asset vật lý. 18 thẻ mới được kiểm tra trên DOM thật ở320/375px: khung36px và SVG20px. Sáu loại chủ thể người chơi giữ đúng470 kỹ năng có thể chọn qua30 trang/filter thực tế;130 bản ghi AI/triệu hồi không được thêm vào dropdown người chơi.

120 mẫu chi tiết phân tầng — đúng20% của catalog600 — bao phủ14glyph,9family và8category.114 mẫu có chủ thể hợp lệ,6 mẫu thuộc AI/triệu hồi vẫn hiện điều kiện khóa thao tác. Khung chi tiết44px/SVG24px giữ kích thước; render, filter, phân trang và mở chi tiết không ghi gameplay. Học và trang bị `v31.skill.character.01` qua controller/IndexedDB được so toàn bộ gameplay với một nhân vật đối chứng đã lưu và gọi canonical handler: phí18 rồi0, backup đúng, RNG giữ nguyên. Fallback ID lạ dùng glyphsparkle, còn màn chi tiết lạ bị từ chối.

Resource timing cuối ghi **0 request ảnh**, hai request CSS font `ui.woff` và `ui-bold.woff`. Font được báo riêng; điều kiện0image/0unknown asset vẫn bắt buộc, cùng0`img` và các assertion SVG. Không gọi đây là giao diện không có bất kỳ network request nào.

### Lò Rèn tải theo nhu cầu và từ chối thao tác cũ

20 lời gọi đồng thời dùng cùng một Promise và chỉ gọi importer một lần. Khi importer thử bị từ chối, giao diện có trạng thái loading/error và nút thử lại; năm lần ensure thụ động không tự retry. Nút thử lại rõ ràng mới tạo lần tải tiếp, sau đó sáu panel khớp canonical renderer. Khung320/375px kiểm cả trạng thái lỗi và đã tải.

Ba thay đổi ngữ cảnh — rời route, đổi nhân vật, rời rồi quay lại — từ chối hành động đang chờ mà không ghi dữ liệu. Guard trong callback writer cũng được kiểm bằng transaction thật. Ba thao tác `enh1`, `socket`, `fuse` đi qua lazy controller/`settleSlot` và so toàn bộ gameplay, ctx, thông báo, backup với controller gốc trên bản lưu đối chứng riêng. Nguyên liệu khóa làm action thất bại mà envelope không đổi.

Các trường hợp timing lifecycle dùng importer tiêm có kiểm soát, với module/controller thật. Điều này khác với phép kiểm default import dưới đây.

### Retry thật qua cache của Service Worker

Một frame mới, đã được worker điều khiển, khởi đầu singleton loader ở trạng tháiidle. Bài kiểm tra chỉ gỡ tạm cache entry `ui/forge-views.js` thuộc prefix QA ngẫu nhiên của chính lượt chạy và trả503 có chủ đích cho module. Default dynamic import thực sự thất bại và UI hiện retry.

Sau khi khôi phục nguyên response cache và làm origin của riêng prefix QA đóng kết nối, nút retry gọi default loader với fragment `#forge-retry-1`. Module nạp thành công qua worker cache, đủ sáu tab, byte cache đúng bản gốc và toàn bộ envelope nhân vật giữ nguyên. `finally` khôi phục cache/server dù test có lỗi. Đây là sự cố mạng mô phỏng ở server, không phải chế độ máy bay vật lý hay thay đổi bảo vệ truy cập.

## 123 nhóm hồi quy được giữ lại

Toàn bộ123 nhóm R10 chạy lại trong cùng lượt và PASS. Các nhóm gồm khởi động/tạo nhân vật/import/reload qua DOM; SaveV8/DB3;20 ghi đồng thời, revision/receipt/quota rollback; tab writer độc lập/takeover; offline replay; story/campaign endpoint `.20`; migration; ledger phẩm chất/marks; policy AUTO và dự trữ; companion/Dao/equipment guards; các portrait/banner đã tích hợp; và64 kết hợp route×viewport.

Suite storage lồng nhau có **17/17 scenario IndexedDB thật**. Bốn chiều rộng320/375/768/1366px được kiểm trong iframe Chromium; trận provisioned20 đối thủ render đủ20 control tại cả bốn.377SVG được decode riêng từng tệp, cùng badge và fallback khi nguồn ảnh lỗi.621 response được khai báo trong manifest được hash trên HTTP, còn622 là số tệp trong phép hash cây runtime trực tiếp. Hai cách đếm không được cộng thành số asset mới.

PWA có193 eager và427 lazy gồm377SVG+50WebP. Cache SVG chỉ xuất hiện sau yêu cầu; identity không được cache. Có50WebP không đồng nghĩa50 phép decode browser riêng biệt: inventory pixel decode của luồng asset là bằng chứng khác. Các fixture portrait/banner ép `loading=eager` trước decode có timeout, nên chỉ chứng minh decode/fallback/cache theo yêu cầu, không chứng minh trình duyệt tự kích hoạt lazy theo viewport.

## Lượt lỗi ban đầu và chẩn đoán

| Lượt | Nguồn/harness | Kết quả | Cách diễn giải |
|---|---|---|---|
| Đầy đủ đầu tiên |639bf1bb /9048f21a |125PASS,2FAIL |Giữ nguyên raw/OBS, không đổi thành PASS |
| Chẩn đoán riêng hai nhóm |639bf1bb /e8d3b175 |0PASS,2FAIL |Tái hiện cùng assertion/fixture với stack và resource timing bổ sung |
| Đầy đủ cuối cùng |e399e88c /318369e6 |127PASS,0FAIL |Lượt mới trên harness đã sửa, runtime không đổi |

Lỗi glyph nằm ở assertion phân loại toàn bộ `/assets/` thành ảnh. Diagnostic mới chỉ thấy hai fontWOFF có `initiatorType=css`; không có image entry. Lỗi forge xảy ra ở strict reader trước`addSlot`: tên `QA stale route-away-and-back` dài28, vượt giới hạn26. Chỉ đổi tên fixture sang`QA stale route cycle` thì bản lưu hợp lệ với cùng HP100/100 và MP35/35; tên scenario vẫn giữ`route-away-and-back`. Reader và gameplay không bị nới.

Bản chẩn đoán Node giữ nguyên trường hợp tên28 bị từ chối. Diagnostic browser là lượt tái hiện mới, không được gán là resource log đã trích từ frame của lượt đầu. Lịch sử R9 118PASS/2FAIL và mất raw sau rollback môi trường cũng còn nguyên; R10/R11 là những lần thực thi mới có source cụ thể.

## Console, ảnh và giới hạn

Console query error/warn(limit500) trả20 mục,17 trong khoảng thực thi; cả17 là lỗi metadata của extensionChrome,0 mục không thuộc extension được trả trong khoảng đó. Lỗi503 chủ đích và ảnh nguồn lỗi có bằng chứng riêng trong check detail; không giả định console phải trả chúng. `errors=[]` là lỗi runner đã bắt, không phải chứng nhận không thể có bất kỳ page error nào.

Ba ảnhJPEG sau giữ đúng byte từ screenshot API, không chỉnh sửa: bảng ghim với một mục còn lại, danh sách glyph mới và Lò Rèn đã tải sau retry. Đây là desktop Chromium chứa khung375px, không phải thiết bị Android/iOS.

- [Bảng ghim375px](assets/SITE_R4_R11_QUEST_PINS_MOBILE_375.jpg)
- [Glyph kỹ năng375px](assets/SITE_R4_R11_SKILL_GLYPHS_MOBILE_375.jpg)
- [Lò Rèn sau retry375px](assets/SITE_R4_R11_LAZY_FORGE_RETRY_MOBILE_375.jpg)

Không có phép đo sustainedcombat/FPS/FCP/CPU/heap trong lượt này. Mục tiêu và tài nguyên của fixture được provision để kiểm hợp đồng và persistence; không chứng minh tiến trình chơi tự nhiên hay cân bằng dài hạn. Lỗi hiển thị focus-enemy và thiếu portrait trong codex được xử lý ở R12 riêng, không bị đánh dấu đã xong bằng PASS của R11.

**Trạng thái phát hành: NOT_RELEASED.** Đây là bằng chứng candidate development cục bộ; không xác nhận Site chính thức đã được cập nhật, gameplay Vercel protected đã kiểm tra, hoặc toàn bộ dự án đã nghiệm thu. Main, Beta, STABLE và dữ liệu người chơi không bị QA này sửa.

## Tệp và hash

| Tệp | SHA256 |
|---|---|
|Raw browser JSON|`a156eb88ae025effef2014822692105e62d3e7017f0a79f895668637688dad93`|
|Observation JSON|`f7dbb57eb3336a4891f8d1543659d1a803bc66ab715631b43a25c73f87611476`|
|SITE_R4_R11_QUEST_PINS_MOBILE_375.jpg|`b60c8c925dd140bff471a979bb3e6d56334cc3be90ac0734ff5f8af505b07863`|
|SITE_R4_R11_SKILL_GLYPHS_MOBILE_375.jpg|`90c72775fa619ea345a6bc6f0fa17fe098ac0214c8a2b547f675a16912bc934a`|
|SITE_R4_R11_LAZY_FORGE_RETRY_MOBILE_375.jpg|`7e39cda580ba61f3987f84d6e49f877b650be61e24dc4718f8623dd1434ff47b`|

Observation JSON chứa sourceStart/sourceEnd, chi tiết bốn nhóm mới, nguồn bằng chứng cũ, danh sách27 báo cáo R1–R8/R10 được giữ byte và các giới hạn phạm vi.
