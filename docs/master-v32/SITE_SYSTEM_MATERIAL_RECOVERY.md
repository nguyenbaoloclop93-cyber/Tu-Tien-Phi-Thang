# Trừ vật tư Tiên Đạo Các — phục hồi bản vá R10

Trạng thái: **component đã kiểm thử, chưa phát hành**. Bản phục hồi bắt đầu từ native development `c9015d03bc3fc14dd35ce61784fc988395070a06`; `dist/` được đối chiếu nguyên byte với runtime R8 `97f9024b0d3d5e7c114d59a06e72f3da686cb3d0`.

## Lỗi được tái hiện bằng bản lưu hợp lệ

| Đường đi | Baseline trước sửa | Phân loại |
| --- | --- | --- |
| Tinh luyện linh căn bằng bốn Tụ Khí Đan vừa luyện qua recipe thật | Handler trừ tổng số nhưng không cập nhật lot/quality/marks; strict reader từ chối draft, transaction không ghi và bản đã lưu vẫn nguyên vẹn | Giao dịch bị chặn, không phải chứng cứ mất dữ liệu người chơi |
| Tinh luyện linh căn bằng essence không có phẩm chất, đang khóa | Một giao dịch lưu hợp lệ vẫn trừ essence | Bỏ qua khóa rõ ràng |
| Tẩy tủy bằng Linh thảo đang khóa | Một giao dịch lưu hợp lệ vẫn trừ hai herb | Bỏ qua khóa rõ ràng |
| Nâng Tụ Linh Trận từ cấp 3 bằng mat01 đang khóa | Một giao dịch lưu hợp lệ vẫn trừ một mat01 | Bỏ qua khóa rõ ràng |

Các trường hợp trên dùng `systemsControls` và `settleSlot` thật với adapter transaction trong bộ nhớ, gọi `readSave` trước và sau draft. Đây chưa phải kiểm tra IndexedDB thực tế. Report baseline mới nằm tại `evidence/SYSTEM_MATERIAL_BASELINE_RECOVERY.json`; không gán hash của report đã mất cho report phục hồi.

Fixture luyện đan dùng seed `five-consumer-crafted-essence`, thời điểm `1796961600000`, nhân vật bậc 5. Nó học nghề alchemy, lấy/học `brew_essence`, xếp bốn lượt, chạy hết 26.088 ms rồi nhận sản phẩm. Kết quả thật là hai q1 và hai q2; marks q1 là 3/6, q2 là 9/9. Sau tinh luyện, số lượng là ba, q1 còn một dấu 6 và q2 còn hai dấu 9. Nhận lại mẻ đã claim tiếp tục bị chặn.

## Thay đổi hẹp

`rootRefine`, `marrowCleanse` và `caveUpgrade` giữ nguyên mọi công thức giá và gia tăng. Sau các kiểm tra tiền/số lượng hiện hữu, handler kiểm khóa trước khi ghi, rồi gọi `trades/state.js#take` để tổng lượng, phẩm chất và dấu ấn cùng thay đổi theo quy tắc hiện có. Cave cấp 0–2 không tiêu hao mat01 nên không gọi `take(0)` và không bị khóa nguyên liệu cản trở.

Ba nút tương ứng thể hiện điều kiện khóa. Favorite, bag star và phẩm chất hiếm vẫn được phép tiêu hao khi người chơi chủ động dùng bằng tay; không đưa quy tắc AUTO vào ba thao tác này.

Hai file runtime phục hồi khớp nguyên byte với bản vá local `17345d51dbd5a7488d50bf8ae1e0801dd2696b8d` đã mất sau reset:

- `dist/game/systems.js`: `2ed6d8f61ac1cb824a76646701c445ff80327704f422a70d6dc664e8342dccf1`.
- `dist/ui/systems-views.js`: `b4f8db23f034c7204bad6b82473c26a53a228f5be4289bbd149b4b9cd23d2882`.

Commit phục hồi mới có danh tính Git mới. Không giả lập commit đã mất, không sửa các golden lịch sử và không thay oracle Beta.

## Kiểm thử và phạm vi chứng cứ

Bộ thử được viết lại từ hợp đồng và checkpoint: baseline mới **3 PASS / 14 FAIL**, candidate **17/17 PASS**. Đây là một lần kiểm thử mới, không phải kết quả 4/13 của bộ thử trước reset. Bảy ca grade null/0–5, lot trộn, mẻ luyện đan thật, khóa từng đường đi, thiếu tiền/vật tư, favorite/star, cave miễn vật tư và render thuần được kiểm riêng.

Năm positive controls ghi full-state hash từ source c901 trước sửa, rồi chạy lại candidate với cùng dữ liệu. Toàn bộ JSON trạng thái, RNG, tiền, nguyên liệu, tiến trình, thông báo kết quả và trường mở rộng đều phải trùng; không project hoặc bỏ qua trường nào.

70/70 kiểm thử bị ảnh hưởng PASS. Lint kiểm 291 module và 1.173 import tương đối. Build preflight kiểm 1.271 tham chiếu và 619 file đóng gói. Không chạy lại full suite tại component; root chạy kiểm thử tích hợp và browser trên SOURCE_SHA cuối.

SaveVersion 8, IndexedDB 3, ID, schema, progression và catalog giữ nguyên. Component không đổi release manifest, service worker, main, Beta, STABLE hoặc Site đang vận hành.
