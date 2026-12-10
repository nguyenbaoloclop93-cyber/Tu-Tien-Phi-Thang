# OPT Gate F — nghiên cứu heap và quyết định tối ưu bổ sung

> Hồ sơ nghiên cứu lịch sử trên snapshot `8d0243d`. Các ngưỡng và kết luận dưới đây giữ nguyên tại thời điểm đo. Ngưỡng khởi động hiện hành đã được chủ dự án điều chỉnh từ 30% xuống 20% ngày 10/12/2026; xem [bản ghi phê duyệt](qa/opt-r2-boot-heap/acceptance-adjustment-20261210.json).

## Kết luận và thay đổi được chọn

Chỉ nhận phương án **đếm số mục đồ giám mà chưa tạo mảng khóa hiển thị**. Phương án này giảm 58.284 byte heap ở trung vị của ba mẫu thăm dò, tương đương 1,43% so với control cùng lượt. Nó giữ nguyên giới hạn xác thực claim, toàn bộ ID, thứ tự khóa, dữ liệu catalog và khả năng tra cứu khi người chơi mở đồ giám.

Không có kết luận Gate F đạt từ nghiên cứu này. Ngưỡng vẫn là giảm ít nhất 30% thời gian mở game và 20% retained JS heap so với baseline. Kết quả cuối phải lấy từ bài đo chuẩn bảy mẫu trên đúng commit mới.

Thay đổi runtime được chọn chỉ nằm trong hai tệp:

- `dist/game/expansion/sources.js`: thêm `codexKeyCount()`, tính và cache một số nguyên từ chính các namespace đã gộp mà `codexKeys()` sử dụng.
- `dist/game/expansion/codex.js`: dùng số nguyên đó cho giới hạn số claim. Các kiểm tra ID, trùng claim, điều kiện đã khám phá, cấp nghiên cứu và quest không đổi.

`tests/opt-catalog-count.test.js` bổ sung một regression kiểm số lượng khi chưa/sau khi dựng đồ giám, toàn bộ claim hợp lệ ở giới hạn tối đa, claim giả/trùng/mốc không tồn tại, nghiên cứu vượt cấp và nghiên cứu chưa khám phá. Validation chạy được trên input đã deep-freeze và không sửa input. Chạy cùng bộ parity hiện có: **5/5 test PASS**, gồm các so sánh đầy đủ key/category và các tổ hợp cộng hưởng hiện có.

## Nguồn và điều kiện đo

Snapshot nguồn local dùng cho các thí nghiệm là commit `8d0243d015d2380aec6bdf8791b9d4b03f738d62`. Mỗi biến thể có bản sao `dist` riêng; không thay shared runtime trong quá trình thăm dò. Chỉ patch count được áp dụng sau quyết định review. Không sử dụng dữ liệu người chơi.

Harness thăm dò giữ cùng màn Nhật ký, nhân vật mô phỏng, 180 dòng nhật ký lưu, viewport 390×844, mạng trễ 40 ms/tải xuống 10 Mbps, CPU chậm 4 lần, HTTP cache lạnh, service worker tắt và CDP thu gom rác trước đọc `Runtime.getHeapUsage`. Mỗi biến thể có ba context độc lập. Đây là thăm dò, không thay thế harness chuẩn bảy mẫu trong `qa/opt-browser-performance.mjs`.

Các bằng chứng scratch được giữ trong `evidence/opt-memory-investigation/` của workspace: `measure.mjs`, các JSON/log phép đo, heap snapshot control, báo cáo parity, diff từng biến thể và review độc lập. `qa/results/opt-browser-performance.json` chứa bài đo chuẩn trước patch count.

## Kết quả thực nghiệm

| Phương án | Heap control | Heap biến thể | Chênh lệch | Boot control → biến thể | Quyết định |
|---|---:|---:|---:|---:|---|
| Gom bước dựng 14 catalog vào IIFE | 4.086.660 B | 4.088.576 B | tăng 1.916 B | 1.561,6 → 1.534,3 ms | Loại: không có lợi ích heap |
| Chỉ đếm đồ giám | 4.086.644 B | 4.028.360 B | giảm 58.284 B | 1.499,6 → 1.636,3 ms | Chọn; cần bài đo chuẩn mới cho boot |
| Đếm đồ giám + lazy RECIPES | 4.086.688 B | 3.949.348 B | giảm 137.340 B | 1.476,2 → 1.401,8 ms | Loại: khác hành vi đối tượng mutable |

DOM ở tất cả các biến thể là 985 node và không có `pageerror`. Các thời gian boot ba mẫu có biến động; không dùng chênh lệch của một lượt thăm dò để tuyên bố đạt ngưỡng hoặc suy ra hiệu quả ổn định. Riêng phần đếm chỉ thay cách tạo/cache dữ liệu, cần xác nhận lại boot trong bài đo chuẩn trước khi phát hành.

### IIFE: dữ liệu bằng nhau nhưng heap không giảm

Đã đối chiếu **91 data export** thuộc 14 module và kiểm kiểu của 7 function export. Mọi data export deep-equal với control. Việc chuyển phạm vi khởi tạo không giải phóng được lượng heap có ý nghĩa: trung vị còn tăng 1.916 byte. Các module bao gồm items, world, traits, scrolls, arts, dao-config, các catalog Bách Nghệ và catalog đồng hành. Không đưa biến thể này vào runtime.

### Count-only: bỏ một mảng giữ lại không cần cho validation

Snapshot control cho thấy `collectionKeys` giữ khoảng **59.888 byte**. `validCollections()` trước đây cần độ dài của danh mục nhưng gọi hàm tạo/cache toàn bộ 1.375 chuỗi khóa hiển thị. `codexKeyCount()` đếm cùng các namespace mà chưa tạo các chuỗi đó; khi UI hoặc logic thực sự cần danh sách, `codexKeys()` vẫn tạo đầy đủ như trước.

Review độc lập kiểm **2.787 điều kiện**, gồm 1.375 key, 20 category, key hợp lệ/không hợp lệ, tổng tối đa 1.382 claim kể cả bảy milestone, ràng buộc nghiên cứu và tính thuần của validation. Kết quả PASS. Bộ regression được thêm vào repository tập trung vào giới hạn claim và input bất biến; các category đã được bao phủ trong `tests/opt-performance-parity.test.js`.

### Lazy RECIPES: có lợi ích nhưng không được nhận

Biến thể giữ 260 ID công thức ngay từ đầu. `Object.keys()`/`Object.hasOwn()` không dựng các row chi tiết; lần đọc value đầu tiên dựng toàn bộ bảng và thay accessor thành data property. Nó giảm thêm khoảng 79 KB so với count-only trong phép đo thăm dò.

Đối chiếu thông thường đã PASS toàn bộ 260 công thức, ingredient, thứ tự khóa, `structuredClone`, 1.375 codex key, 20 category và full catalog. Bộ Node trên bản sao scratch cũng PASS **571/571**. Tuy nhiên, kiểm tra độc lập hành vi đối tượng trước lần đọc đầu phát hiện **7/19 trường hợp không tương đương**:

- Descriptor trước lần đọc là accessor thay vì data property.
- Freeze hoặc seal trước lần đọc làm bước thay descriptor phát sinh `TypeError`.
- Delete rồi thêm lại một ID, hoặc `Object.defineProperty()` với value/getter thay thế, có thể bị materialization ghi đè về công thức gốc.
- Chuỗi delete/assign rồi clone cũng khác control.

Không coi bộ Node thông thường PASS là đủ để bỏ qua những sai khác này. RECIPES vốn là đối tượng mutable. Một proxy có thể can thiệp `preventExtensions`, nhưng proxy lại làm `structuredClone()` thất bại. Dùng `Object.isFrozen()` để phân biệt freeze/seal trên object toàn accessor cũng sai: sealed object toàn accessor đã có thể được coi là frozen trong khi bảng data gốc sealed vẫn còn writable. Không nhận cách dùng data anchor hoặc thay đổi API rộng chỉ để thu thêm khoảng 79 KB khi mục tiêu tổng còn cách xa.

## Định lượng các catalog còn lại

Phân tích heap snapshot đi theo các thuộc tính/element của dữ liệu catalog, giữ hợp các node để tránh cộng hai lần. Không tính code, shared object shapes hoặc native source-text backing. Chuỗi dùng chung với code/index vẫn có thể xuất hiện trong tập reachable, nên đây là **số liệu sàng lọc cấu trúc dữ liệu**, không phải lượng bộ nhớ chắc chắn thu hồi được hay một phép đo Gate F.

| Nhóm | Số row | Dữ liệu reachable ước lượng |
|---|---:|---:|
| ENEMIES | 241 | 121.584 B |
| GOODS | 291 | 63.236 B |
| RECIPES | 260 | 54.456 B |
| SCROLLS | 100 | 47.952 B |
| GEAR | 125 | 33.996 B |
| ARTS | 60 | 18.740 B |
| PHYSIQUES + GIFTS + NODES + MERIDIANS + INHERITANCES | 124 | khoảng 37 KB, có tham chiếu chung |
| BEASTS + PUPPETS | 60 | 11.680 B |
| ARTIFACTS + FORMATIONS | 66 | 9.348 B |

Hợp dữ liệu reachable của 18 bảng được khảo sát là **398.884 byte**, đã tránh cộng trùng node giữa các bảng. Không thể cộng các hàng trong bảng như lợi ích độc lập. Ví dụ tradeGoods chia sẻ phần lớn row với GOODS, còn tên hiển thị được giữ bởi bộ tra cứu tên.

Phần lớn nhóm không có 60–100 KB dữ liệu để thu hồi riêng lẻ. World là nhóm lớn nhất, nhưng cần giữ các khu vực, ID, thông tin quái được dùng ngay và giao diện đồng bộ của combat/validator. Lazy row còn phải trả chi phí cho getter/cache/stable-ID index. Với GOODS, việc spread trong `sources.tables().item` và việc duyệt tên trong item-label có thể buộc toàn bộ row được dựng lại. Muốn có lợi ích ổn định sẽ phải tách metadata tên/ID khỏi catalog đầy đủ và kiểm lại mọi đường truy cập; chưa có bằng chứng đủ để nhận một thay đổi như vậy trong lượt này.

## Khoảng cách tới Gate F

Bài đo chuẩn bảy mẫu trước patch count ghi nhận:

| Chỉ số | Baseline V0.4.4 | Candidate trước count | Cải thiện | Ngưỡng |
|---|---:|---:|---:|---:|
| Boot | 1.750 ms | 1.469 ms | 16,06% | ≥30% |
| Retained JS heap | 4.233.276 B | 4.090.196 B | 3,38% | ≥20% |
| DOM | 2.038 | 985 | 51,67% | Theo báo cáo gate hiện hành |
| Số lần ghi save trong cửa sổ đo | 9 | 2 | 77,78% | Theo báo cáo gate hiện hành |

Với baseline heap đó, ngưỡng 20% tương ứng tối đa khoảng **3.386.621 byte**. Để thấy quy mô khoảng cách, kết quả thăm dò count-only 4.028.360 byte vẫn cao hơn khoảng **641.739 byte**. Kể cả biến thể lazy RECIPES đã bị loại, 3.949.348 byte vẫn cao hơn khoảng **562.727 byte**. Đây là phép đối chiếu quy mô giữa các lượt đo, không phải chứng nhận kết quả trên commit mới.

Ngưỡng boot với baseline 1.750 ms là tối đa **1.225 ms**; candidate của bài đo chuẩn trước count còn cách 244 ms. Patch count không được dùng để tuyên bố khoảng cách đó đã được giải quyết.

Không thay ngưỡng, không chuyển phần heap sang một nơi khác để đổi cách đo, không xóa nhật ký hay tính năng, không giảm validation. Root sẽ đóng băng candidate mới và chạy lại các gate trên đúng SHA. Nếu phép đo chuẩn mới vẫn dưới mục tiêu cải thiện, Gate F phải giữ trạng thái chưa đạt; các cải thiện DOM/save-write đã có không thay thế điều kiện boot/heap.
