# Phàm Giới Vạn Tượng — Master V3.2, đợt triển khai song song 02

Ngày hồ sơ: 10/12/2026, Asia/Saigon. Phiên bản game ứng viên: **0.4.10**. Đây là ứng viên phát triển để chạy Preview, chưa phải bản phát hành Beta hoặc STABLE.

## 1. Nguồn chuẩn và quyền triển khai

Yêu cầu hiện tại “tiến hành triển khai song song tất cả các gói” cho phép chuyển từ tài liệu thiết kế sang mã chạy. Các dòng DESIGN_ONLY/HOLD trong bộ Master trước là trạng thái lịch sử của giai đoạn thiết kế, không được dùng để ngăn công việc hiện đã được yêu cầu. Quyền triển khai không đồng nghĩa nghiệm thu các catalog chưa có dữ liệu hoặc tự thay bản Beta.

- Nền mã: `development/ai-studio-v049-recovery`, commit `7db9ea91d49ef0a222690a77093af7d716eb280b`, tree `f9ce17fce8448df37d799b15977b1be4a937f163`.
- Lịch sử phục hồi đã đọc: consolidated `4db4f86f3261aa415ee85cc86cc56747de86bb94`; OPT `3960280bb631173e091fb23cb190e8ee2f9758fd`; pill `fec00a7cdf4c41c5591c82487418eeed95b9ce98`.
- Bộ tài liệu đầu vào: `TTPT_MASTER_V32_PARALLEL_01.zip`, SHA-256 `507514ce7af34d6e6fe75fd39c86380d29a35dfd01541b842f3d054b716c5796`.
- Nhánh đích riêng: `development/master-v32-parallel`. Commit mới phải có parent thật trên GitHub; commit snapshot cục bộ không được dùng thay lịch sử nguồn.

Các mốc bảo toàn khi bắt đầu đợt tích hợp:

| Nhánh | SHA |
|---|---|
| main | dbf2566641b57ca17d4f0afd82e0be8283675577 |
| beta/player-release | 0eae390dbb4fddbf664d31cc1cadb64f706b2738 |
| beta/vercel-standalone | e5e2f7c1788add4ac3c799edc8188aabecdcf983 |

## 2. Tổ chức song song và quyền sở hữu

Ba luồng chuyên trách xử lý combat/power/skills; đan dược/nghề/kinh tế; trang bị/companion/tiến trình/truyện. Luồng tích hợp quản lý module chung, UI chính, action registry, engine thời gian, persistence, build và Preview. Các sửa dùng chung được phân quyền theo file trước khi thực hiện. Việc chạy song song giảm thời gian xây dựng; tích hợp và kiểm tra phụ thuộc vẫn diễn ra tuần tự trên một ứng viên thống nhất.

`PACKAGE_STATUS.json` và bản Markdown đi kèm ghi riêng hành vi đã nối vào runtime, bằng chứng đã chạy và phần chưa hoàn tất của từng R01–R20. Không dùng một tỷ lệ phần trăm tổng hợp để che các gói còn thiếu consumer, dữ liệu hoặc bằng chứng trình duyệt.

## 3. Các quyết định hợp nhất có ảnh hưởng hành vi

**Một nguồn chỉ số.** Mã legacy tiếp tục tổng hợp trang bị, công pháp và đồng hành. Ledger Master chỉ nhận nguồn có `origin:master`; không thu thập lần nữa các bonus đã tính. Phép toán flat đi trước tổng BPS, sau đó áp cap của consumer. Alias cùng consumer cùng nguồn không được nhân đôi. Registry có 300 định nghĩa, 15 consumer đã nối thật; 285 mục còn lại được ghi deferred.

**LC.** LC hiện có vẫn hiển thị chính. Mô phỏng DPS/EHP chạy theo yêu cầu trên bản sao để cung cấp điểm tham chiếu; không đặt mô phỏng trong vòng render. K hiệu chỉnh bằng fixture cố định theo cảnh giới. Trường hợp còn sống cuối cửa sổ được ghi cận dưới. Chưa dùng LC shadow để chặn mở khóa vì cân bằng điểm chưa được nghiệm thu.

**20 đối thủ.** Trận mới đánh dấu `masterRules:1`; các trận đang chạy từ save legacy giữ luật cũ đến hết trận, kể cả thứ tự RNG và phần thưởng. Mốc mới yêu cầu cảnh giới, thắng quy mô trước và nhận mốc kết chương trước. Quyền cũ không bị thu hồi. Đơn vị dự trữ triệu hồi cũng chiếm cap 20. AoE dùng chung ngân sách `D × N^0.65`; không cộng thêm hệ số thưởng nhóm lần nữa.

**Nâng nhanh.** Shared action thực hiện preview trên clone, kiểm tài nguyên/khóa/reserve, commit cùng trạng thái và trả delta thực. Quick chỉ chọn thao tác có xác suất chắc chắn và tăng LC hiện có; sau mỗi bước tính lại candidate. Mỗi lượt tối đa 100 bước. Receipt cấp hành động và cấp batch, chữ ký request cùng expectedRevision ngăn retry tạo tài nguyên hoặc chi lần hai, kể cả sau khi receipt con bị loại khỏi cửa sổ lưu. Các thao tác legacy ngoài registry vẫn tồn tại và không được mô tả là đã chuyển toàn bộ sang một handler.

**Đan.** Giữ 30 ID và công thức V3; phẩm chất là lot của cùng item. Chỉ dùng cùng đại cảnh giới. Đan tăng tu vi tối đa 5 viên/cấp; buff dùng thời gian tu luyện hữu hiệu; AUTO giữ reserve và không dùng phẩm chất quý nếu chưa bật. Bạo kích nền và buff dùng cùng một roll. Tất cả lượng tu vi qua BigInt và carry hữu tỉ, không đổi sang Number cho số lớn.

**Tiến trình cũ.** Giữ ID và các slot cũ. Chuyển cường hóa có quote gắn hai UID và mức plus, kiểm lại bảo vệ/nguyên liệu khi xác nhận, xóa plus nguồn sau thành công. Thêm 12 chính kinh bên cạnh 8 kỳ kinh; Chu Thiên cũ vẫn kiểm 8 kỳ kinh. Giữ 11 vùng/241 kẻ địch hiện có; thêm 10 tông môn tổng cộng và 44 mốc truyện trong 11 chương có mục tiêu/reward handler thật.

## 4. Save, giao dịch và thời gian

Save vẫn là v8 nhưng phải nhận dạng nguồn: nhánh recovery cũ dùng mẫu số carry 1000 dù mang số v8; chuẩn mới dùng 100000. Reader chỉ chuyển nguồn nhận dạng được, thêm `masterRuntime:{version:1,carryScale:100000}`, kiểm tính lặp không đổi. Save v5/v6 đi qua chuỗi migration rõ ràng. Các trường không biết vẫn được giữ; raw gốc được lưu riêng kể cả migration cùng số v8.

Save nhánh expansion khác được nhận diện là chưa tương thích và chỉ cho giữ/xuất; không hạ cấp âm thầm hoặc dùng backup cũ để ghi đè. Đây là một giới hạn thực của việc thay bản Beta, cần adapter riêng trước khi phát hành chung.

Database schema 3 có stores nhân vật, raw đã giữ, writer leases và operation receipts. Ghi current/backup/revision/receipt trong cùng transaction. Writer dùng owner/epoch/nonce; takeover tăng epoch, callback cũ không còn quyền ghi. Handoff reload không biến thành quyền tiếp tục ở tab không được giao.

Settlement chia lô 5 phút, lưu lastAt cùng báo cáo tích lũy ở mỗi lô và yield giữa các lô. Lỗi một transaction không được ghi nhận lô chưa commit. Mốc offline vẫn theo giới hạn khó dễ legacy đã xác minh. Clock lùi không cấp thu nhập; khoảng offline vượt cap bỏ qua phần ngoài cap. Hiệu ứng có expiry chia interval tại đúng biên và đánh giá bằng clock mô phỏng, tránh xóa toàn bộ buff ở đầu một batch dài.

Các bài kiểm pure/transactional double không chứng minh quota/crash/IndexedDB thật hay hai tab trình duyệt. Chỉ đánh dấu những mục đó đạt khi có chạy trong browser.

## 5. UI và adapter triển khai

UI có năm tab dưới, một nút tăng LC và cấu hình ngân sách, sáu chỉ số chính ở trang nhân vật, phần chi tiết mở theo nhu cầu. Tu luyện hiển thị rate/crit thật của buff; truyện và cap trận có thao tác nhận/mở. Khôi lỗi có năng lượng, độ bền, nạp/sửa; chiến linh có hồn lực. Nhập JSON hiển thị bản xem trước rồi tạo ô mới, giữ raw gốc. Grid đối thủ có 5 cột, HP/boss marker và chi tiết khi chọn.

Asset được phục hồi từ blob đã xác minh; manifest chứa hash/path/provenance và cache được sinh từ file thật. Không tuyên bố đã có 3200 ảnh. Font kèm giấy phép có trong repository; các ảnh kế thừa chỉ được ghi nguồn repository, chưa bổ sung xác minh quyền ngoài nguồn đó.

Hai adapter độc lập:

- `npm run build`: worker Sites hiện có và kiểm danh tính bằng server adapter.
- `npm run build:preview`: output `preview-dist`, dùng identity local standalone đã có ở nhánh Vercel; không biến identity đó thành tài khoản server. Preview nằm trên origin riêng và vẫn chịu Vercel Deployment Protection của dự án.

Không đổi domain/alias production hoặc tắt bảo vệ để chạy smoke. Trước nghiệm thu phải đối chiếu SHA của deployment với SHA có CI đạt.

## 6. Kiểm thử cũ được hiệu chỉnh có lý do

Fixture JSON lịch sử giữ nguyên. Những kỳ vọng test không còn phù hợp được sửa theo hợp đồng đang chạy:

- Số save sau migration là 8, không phải 5; carry đổi thang phải giữ cùng phần phân số, không so số nguyên thô.
- Fixture rc.1 dùng đúng saveVersion 5 để kiểm đường migration legacy, thay vì tạo nhân vật v8 rồi chỉ đổi nhãn phiên bản.
- Có 8 cửa ải bắt buộc ở cấp 60 của cảnh giới 2–9; mốc 40/50 là lựa chọn. Kiểm duyệt đủ 600 vị trí, không nới rule để chiều một count cũ.
- Rèn có xác suất: dùng seed đã biết cho nhánh thành công/thất bại, tách kiểm số lần thử khỏi số cấp nhận được. Quick gần trần đã sửa thực sự để số lần thử không bị nhầm với số cấp còn thiếu.
- Test hỗ trợ chiến đấu dùng mục tiêu synthetic còn sống đủ lượt; không yêu cầu đồng hành đánh một địch đã chết.
- Synergy đọc đúng trường `bonuses`, kiểm tổng từ fixture xác định; breakdown đột phá công khai foundationBonus/mindBonus nằm bên trong build, không cộng lại vào cơ hội.

## 7. Các điều kiện chưa được tuyên bố đạt

Chưa có 300 consumer, 600 kỹ năng, 1000 item theo catalog mới, 3200 asset, 300 enemy, 200 NPC, 55 khu vực, 110 thử thách và 220/330 nhiệm vụ. Các catalog mục tiêu thiếu record chi tiết không được thay bằng ID trống. Chưa đủ slot sở hữu/công cụ theo mục tiêu mở rộng hoặc tất cả kiểu nâng cấp mới. LC shadow chưa thay LC chính. Tính cân bằng đan ≤35% còn cần nguồn cung và lộ trình thực tế; mô phỏng không dùng đan không thể làm bằng chứng cho gate này.

Bằng chứng Node, render/HTTP, browser, hiệu năng thiết bị và CI được ghi tách biệt. `LOCAL_QA.json`, `BROWSER_QA.json`, `ECONOMY_*`, `PACKAGE_STATUS.*` là hồ sơ kiểm tra; trạng thái deployment/CI sau commit được ghi trong checkpoint bàn giao. Không gọi một lần build thành công là nghiệm thu toàn bộ 20 gói.
