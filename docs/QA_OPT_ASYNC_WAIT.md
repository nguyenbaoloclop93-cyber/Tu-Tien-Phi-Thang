# OPT QA — chờ trạng thái bất đồng bộ đúng kết quả

## Phát hiện

CI run [48458896670](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48458896670), source `f5ab31f3d4daf5a0b128e315d124af488b5e701e`, dừng trong V3 sau 55 kiểm tra suite cũ và bốn assertion V3. Lệnh đọc `rawSlot()` chạy trước khi account scope của document mới sẵn sàng. Bản ghi mô phỏng trong artifact vẫn giữ stage 5, Đạo Tâm và chứng nhận phi thăng; không có bằng chứng mất dữ liệu ở lỗi này.

Nguyên nhân nằm trong harness: `waitForFunction(async predicate)` kiểm tra giá trị trả về là Promise trước khi Promise giải quyết thành `false`. Promise là truthy nên việc chờ kết thúc ngay. Đã đối chiếu [mã nguồn Playwright 1.56.1 — waitForFunctionExpression](https://github.com/microsoft/playwright/blob/v1.56.1/packages/playwright-core/src/server/frames.ts) với bản cài local và tái hiện bằng Chromium: predicate luôn false bất đồng bộ vẫn kết thúc sau một lượt; predicate chỉ true ở lượt thứ ba cũng kết thúc ở lượt đầu với false.

## Bản sửa

`qa/wait-for-page-state.mjs` thực sự chờ giá trị của `page.evaluate`, rồi mới quyết định kết thúc hoặc polling tiếp. Deadline dùng đồng hồ monotonic của Node, không phụ thuộc fake clock của trang. Predicate treo bị timeout. Lỗi xác thực, IndexedDB, đóng trang và lỗi ứng dụng không bị chuyển thành một lần polling thất bại; chúng làm test thất bại ngay. Chỉ lỗi navigation được nêu rõ mới có thể retry khi caller chủ động bật tùy chọn.

Đã chuyển 11 điểm chờ bất đồng bộ: V3 bảy, PWA một, OPT UI ba. V3 còn lấy trạng thái save trong cùng bước kiểm tra document identity, account scope, nhân vật được chọn và lease writer. Có thể thay hash khi app điều hướng nội bộ; đổi document hoặc origin/path ngoài dự kiến vẫn thất bại. Những predicate chỉ kiểm DOM phải trả boolean thay vì trả DOM node không thể serialize.

Audit 42 lời gọi `waitForFunction` còn lại cho thấy predicate đồng bộ. Các vòng chờ tùy biến trong browser harness, EXP002 và interaction đã await kết quả đúng. Không thay hàng loạt fixture addSlot → setPref → reload: các suite có guard `#main` đã xếp giao dịch list ban đầu trước giao dịch seed, khác race V3 từng ghi nhận. Không sửa runtime hoặc nới điều kiện kiểm tra để xử lý lỗi QA này.

## Xác minh trước commit

- Bốn Node test kiểm tra false thực sự tiếp tục polling; timeout của false và Promise treo; lỗi xác thực/storage/closed page không bị nuốt; navigation chỉ retry khi bật rõ.
- Tám lượt V3 tập trung, gồm ba lượt CPU chậm 4 lần; sau khi hoàn thiện guard, thêm hai lượt CPU chậm 4 lần và trì hoãn xác minh đăng nhập 250 ms ở mỗi một trong ba navigation.
- PWA lifecycle: chín kiểm tra, bao gồm waiting worker sau hai tab còn mở và giữ nguyên dữ liệu IndexedDB.
- Unified browser: **277 PASS**, Chromium `158.0.8127.0`, Node `v24.22.3`; bao gồm 35 kiểm tra storage và 20.000 strict commits. Không lỗi trang. Hash các tệp harness không đổi trong khi chạy.

Đây là kết quả local của working tree QA sau `f5ab31f`, không thay kết luận FAIL của CI run 44. Cần CI đúng SHA mới. Mã game giữ nguyên trong commit sửa harness này. Mọi phép đo hiệu năng và release gate vẫn áp dụng nguyên ngưỡng R2; sửa QA không biến các mục tiêu boot/heap chưa đạt thành PASS.

Receipt: `docs/qa/opt-r2-f5ab31f/awaited-qa-verification.json`. Raw evidence local giữ riêng trong gói bàn giao; CI mới sẽ cung cấp artifact gắn với source SHA mới.
