# V0.4.4 — Đã phát hành Beta

**Tu Tiên Phi Thăng · Vạn Pháp Đồng Tu · Phàm Giới Thiên**
**Ngày nghiệm thu:** 10/12/2026, giờ Việt Nam (UTC+7).
**Trạng thái:** `BETA_RELEASED / QA_PASS_WITH_LIMITATIONS` — Gate A–I **PASS trong phạm vi kiểm thử đã xác định**.

## Có thể bắt đầu chơi

**Bản mới đã hoạt động tại [Tu Tiên Phi Thăng Beta](https://tu-tien-phi-thang-beta.vercel.app/).** Người dùng đã cho phép rõ ràng triển khai Preview và Beta để hoàn tất Gate H–I; giới hạn bảo vệ STABLE, `main`, dữ liệu người chơi và chi phí vẫn được giữ.

Phiên bản build hiển thị trong game là **`0.4.4-alpha.1 — Vạn Pháp Đồng Tu`**, được phục vụ trên **kênh Beta**. Không đổi tên build thành `0.4.4-beta.1`. Phạm vi nội dung vẫn là Phàm Giới, không mở giới mới và không vượt V0.5.0.

Nếu tab hoặc PWA đang mở còn hiển thị `0.4.2-beta.1`, hãy giữ kết nối mạng và **tải lại trang một lần**. Trên phiên trình duyệt nghiệm thu, thao tác này đã chuyển sang `0.4.4-alpha.1`. Nếu vẫn thấy bản cũ, đóng cửa sổ game rồi mở lại đúng liên kết Beta. **Giữ nguyên dữ liệu trang, IndexedDB và các ô nhân vật; không dùng thao tác xóa dữ liệu để cập nhật.** Quá trình kiểm thử cập nhật không xóa bộ nhớ lưu và không hủy đăng ký Service Worker. [Bằng chứng](releases/v0.4.4/beta-browser-smoke.json).

## Danh tính bản phát hành

| Thành phần | Giá trị đã xác minh |
|---|---|
| Source bất biến | `e8d55847901d47d1b8a22caa79dd65c05a338165` |
| Git tree | `ea9af03dfbe30be7637a23394344c64fae5670d3` |
| Nhánh phát triển | `development/consolidated-source` |
| Build / schema dữ liệu | `0.4.4-alpha.1` / `saveVersion=8` |
| CI đúng source | [GitHub Actions 48371212391 — completed/success](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48371212391) |
| Preview | `dpl_Csd8313jaftgGAofupULBNczE39M` — READY |
| Beta | `dpl_wgYwiU1x4SZ5tRCpnzsALxMpy3ut` — READY |
| Beta sẵn sàng | **01:29:06.413 ngày 10/12/2026 (UTC+7)** |
| Alias công khai | [https://tu-tien-phi-thang-beta.vercel.app/](https://tu-tien-phi-thang-beta.vercel.app/) |
| Project | `tu-tien-phi-thang-beta` / `prj_Uu7iU903bT5wskUKg9UVuWY2YiB4` |

Beta được tạo qua bước redeploy sau khi Preview đã được nghiệm thu. Metadata Beta ghi đúng source e8d5584 và nhánh hợp nhất; alias không có lỗi. `target=production` ở biên nhận là mục tiêu phát hành của **project Beta hiện có**, không phải thay thế STABLE. [Biên nhận triển khai](releases/v0.4.4/deployment-receipt.json).

Các hồ sơ trước lần cho phép triển khai này ghi H–I `BLOCKED` theo lệnh không deploy khi đó. Báo cáo này ghi kết quả H–I sau quyền mới và sau kiểm chứng thực tế; source đã kiểm được giữ bất biến.

## Nghiệm thu Gate A–I

| Gate | Trạng thái | Bằng chứng và giới hạn |
|---|---|---|
| A — Nguồn và phạm vi | PASS | Đối chiếu nguồn, hợp nhất trên một nhánh phát triển; source/tree xác định; giữ các mốc bảo vệ và phạm vi Phàm Giới |
| B — Lập trình lõi | PASS | 264/264 Node tests; build 96 tài nguyên game; các hệ R2 có engine và xác thực dữ liệu |
| C — Tích hợp | PASS | CI kiểm thao tác thật qua UI và lưu dữ liệu: rèn, dung hợp, đồ giám, nhiệm vụ, pháp bảo, trận pháp, đồng hành, chiến đấu; Preview xác nhận thêm đường đi người chơi mới |
| D — Dữ liệu và migration | PASS | Fixture tổng hợp từ STABLE chính thức; V0–6→7→8, carry ×100 đúng một lần; giữ tu vi BigInt, tiền, tiến độ và cặp current/backup; từ chối schema tương lai; reload/offline/reconnect đạt |
| E — Cân bằng | PASS | 20 ca ×365 ngày, 2 ca ×1.095 ngày, 6 ca R2 ×365 ngày tự kiếm; riêng 2.400 tổ hợp đồng hành và 30 trận Boss dùng fixture được ghi nhãn |
| F — UX và PWA | PASS trong phạm vi Chromium | 92 kiểm tra browser, gồm 36 bố cục R2 và 20 bố cục Gate H tại 320/390/768/1366 px; kiểm PWA và mất kết nối; thiết bị thật chưa xác minh |
| G — CI độc lập | PASS | Run 48371212391 thành công trên đúng e8d5584; artifact và source đã được đối chiếu checksum |
| H — Preview và phát hành Beta | PASS | Preview READY đúng source, 10 mục smoke UI PASS trên slot tổng hợp; Beta READY đúng source, alias công khai hoạt động |
| I — Sau phát hành và rollback | PASS trong cửa sổ quan sát | Beta 13/13 URL HTTP 200 và đúng bytes; UI công khai hiện build mới sau reload; kiểm log theo deployment; giữ mục tiêu rollback cùng ràng buộc save8 |

Bộ **Gate H tương thích dữ liệu** từ công việc trước được nghiệm thu trong D/F. **Gate H phát hành** của pipeline này là bước Preview và Beta, đã hoàn tất riêng. PASS không mở rộng thành cam kết trên thiết bị hoặc môi trường chưa được thử.

## Nội dung người chơi nhận được

| Nhóm | Nội dung bản R2 |
|---|---|
| Tu luyện và đột phá | Hướng dẫn điều kiện còn thiếu và nguồn nhận; tĩnh tâm miễn phí 30 giây; cân bằng căn cơ, đạo tâm và các bước đột phá; giữ tu vi dư, dự trữ và tự động của EXP-001 V2 |
| Trang bị | 20 ô khác nhau, mở theo cảnh giới; cường hóa nhanh đến +50, tinh luyện đến 25 sao, tẩy luyện có xem trước và giữ thuộc tính, tối đa 5 lỗ khảm với ngọc cấp 10 |
| Dung hợp và cộng hưởng | Dung hợp 3 món cùng loại, phẩm chất và đại cảnh giới; bảo vệ đồ đang dùng; hoàn trả ngọc; cộng hưởng bộ đồ, tổng cường hóa, tinh luyện, ngọc và phẩm chất |
| Pháp bảo riêng | 36 mẫu thuộc 6 loại, 4 vai trò; nâng cấp, tinh luyện, thức tỉnh, khí linh; hiệu ứng chiến đấu có hồi chiêu |
| Đồng hành | 40 linh thú và 20 khôi lỗi; tối đa 1 thú + 1 khôi lỗi xuất chiến; trang bị, tu vi, cấp, kỹ năng, phẩm chất và tiến hóa riêng; khôi lỗi có năng lượng |
| Trận pháp và cơ duyên | 30 trận pháp, tâm trận và 4 trận kỳ; chiến trận và trận hỗ trợ theo bối cảnh; 37 tổ hợp liên kết các hệ thống, có giới hạn và chống vòng lặp kích hoạt |
| Sưu tầm và mục tiêu | Đồ giám 20 nhóm, 1.375 mục; thưởng một lần, nghiên cứu, nhiệm vụ ngày/tuần theo giờ Việt Nam, 12 hành trình và 36 thành tựu |
| Nguồn vật phẩm | Thông tin, điều kiện và đường đi đến hoạt động nhận vật phẩm; nút dẫn nguồn không tự tiêu tài nguyên hoặc tự khởi chiến |

Các mức tối đa chỉ khả năng của hệ thống khi đã mở đủ điều kiện. Kết quả mô phỏng tự kiếm không khẳng định người chơi đã hoàn tất +50, 25 sao, toàn bộ ngọc cấp 10 hoặc mọi mục sưu tầm trong 365 ngày. [Hồ sơ QA đầy đủ](https://drive.google.com/file/d/1LLKw0Qfua6Un0aV3WxbTO_P_2kc56XY0/view).

## Bằng chứng Preview

Smoke UI dùng một nhân vật tổng hợp mới trên origin Preview riêng, không truy cập hoặc sửa nhân vật thật. Mười mục kiểm đều PASS: bootstrap/version, tạo nhân vật, đột phá đầu tiên, 20 ô trang bị, nhận thưởng và tra nguồn đồ giám, chu kỳ nhiệm vụ, điều kiện mở đồng hành/pháp bảo/trận pháp, tĩnh tâm miễn phí, tải lại giữ tiến độ và trạng thái PWA. [Biên bản UI](releases/v0.4.4/preview-browser-smoke.json).

Các quan sát cụ thể: nhân vật đạt Luyện Thể cấp 1 và giữ 28 tu vi sau đột phá; giao diện hiển thị 20 ô với 9 ô mở ở mốc đầu; thưởng khám phá Linh thảo tăng 2 linh thạch rồi khóa nút nhận lại; nút nguồn đi tới Thanh Lang khi trận vẫn chưa bắt đầu. Tĩnh tâm hoàn tất tăng 2 kiên định, 2 minh tâm, giảm 10 tâm ma; reload giữ tên, cấp, 28 tu vi, 14 linh thạch và trạng thái tạm dừng. Nhiệm vụ hiển thị mốc ngày tiếp theo 00:00 ngày 11/12 và tuần tiếp theo 00:00 ngày 14/12/2026, giờ Việt Nam.

Kiểm HTTP Preview: **13/13 URL trả 200; 12/13 khớp bytes hoàn toàn**. Trang HTML còn lại chứa nguyên phần source và phần bổ sung thanh phản hồi của Vercel Preview; phần bổ sung được nhận diện rõ, không coi toàn bộ HTML là byte-identical. [Đối chiếu Preview](releases/v0.4.4/preview-assets.json).

Yêu cầu tạo share link từng bị automatic approval review từ chối do chia sẻ công khai; thao tác đó không được thử lại. Phiên trình duyệt thông thường sau đó mở Preview thành công, bảo vệ triển khai được giữ nguyên. Đây là ghi nhận vận hành, không phải bỏ qua yêu cầu kiểm chứng Preview.

## Bằng chứng Beta sau phát hành

**13/13 URL công khai trả HTTP 200 và trùng SHA-256 với source e8d5584**, không gửi thông tin xác thực trong phép kiểm. Thời điểm ghi nhận: **01:30:08.803554 ngày 10/12/2026, UTC+7**. Danh sách bao gồm trang vào game, bootstrap, session, PWA, storage, engine và các module R2 trọng yếu. Phép kiểm lấy mẫu 13 URL này không được diễn giải thành đối chiếu độc lập toàn bộ 97 tệp tĩnh. [Bằng chứng và hash từng URL](releases/v0.4.4/beta-public-assets.json).

| Nhóm | URL đã đối chiếu |
|---|---|
| Trang vào game và ứng dụng | `/`, `/app.js`, `/session.js` |
| PWA và truy cập | `/sw.js`, `/manifest.webmanifest`, `/access-check.json` |
| Lõi và lưu dữ liệu | `/game/storage.js`, `/game/engine.js` |
| Mở rộng | `/game/expansion/gear.js`, `/game/expansion/companions.js`, `/game/expansion/artifacts.js`, `/game/expansion/synergy.js`, `/expansion.css` |

Phiên công khai được kiểm ở trạng thái khách, chưa chọn nhân vật. Sau một lần reload, giao diện hiển thị `0.4.4-alpha.1 — Vạn Pháp Đồng Tu` và nhóm điều hướng Vạn Pháp. Hai lỗi console đều có nguồn từ extension và được loại khỏi lỗi ứng dụng; **0 lỗi không thuộc extension** trong lần quan sát này. Không xóa dữ liệu và không sửa slot người chơi. [Biên bản Beta](releases/v0.4.4/beta-browser-smoke.json).

Truy vấn log cuối cùng giới hạn ở deployment `dpl_wgYwiU1x4SZ5tRCpnzsALxMpy3ut`, mức `error`/`fatal`, từ **01:15:31.851 đến 01:30:31.851 ngày 10/12/2026, UTC+7** (18:15:31.851Z–18:30:31.851Z ngày 09/12): **không có log phù hợp**. Kết quả chỉ áp dụng cho bộ lọc và cửa sổ thời gian đó; không chứng minh mọi client đều không có lỗi.

## Dữ liệu, rollback và giới hạn

Phiên bản này dùng save8. Migration từ save6 nâng carry ×100 một lần để sang save7; từ save7 sang save8 không nhân lại. Trước khi ghi nâng cấp, hệ thống giữ cặp current/backup cũ trong `preserved`. Kiểm thử sử dụng fixture tổng hợp và origin Preview riêng; không xóa hoặc sửa dữ liệu người chơi thật.

Mục tiêu rollback mã được giữ là **`dpl_HytgNojn1EmcbedpWoRKigUx7sxs`**, source **`705001944bda91bcf81da02585a3b5bf220b6f30`**, build `0.4.2-beta.1`, schema save7. **Reader save7 không đọc được save8.** Khi cần rollback mã, phải giữ nguyên save8 và dữ liệu `preserved`; không tự hạ schema, xóa DB hoặc ghi bản cũ đè tiến độ mới. Việc giữ mục tiêu rollback không có nghĩa đã thực hiện rollback trên người chơi. [Biên nhận và ràng buộc](releases/v0.4.4/deployment-receipt.json).

PWA vẫn yêu cầu mạng khi mở phiên mới để kiểm truy cập. CI đã kiểm ứng dụng khóa an toàn khi client offline, Service Worker trả 503 khi máy chủ kiểm thử đã dừng, và dữ liệu được giữ khi kết nối lại. Dữ liệu thuộc origin/trình duyệt đang chơi; Preview, Beta và STABLE không tự chia sẻ IndexedDB.

**Thiết bị Android/iOS thật: `NOT_VERIFIED`.** Bằng chứng responsive là Chromium tại các viewport mô phỏng, cùng smoke Cloud Chromium. Safari/Firefox, FPS/RAM/pin dài hạn trên thiết bị thật và mọi tổ hợp trạng thái người chơi không nằm trong phạm vi nghiệm thu này. Fixture sức mạnh được cấp tài nguyên chỉ kiểm giới hạn; không phải bằng chứng thời gian kiếm đủ tài nguyên hoặc bảo đảm thắng PvP.

## Phạm vi bảo vệ và chi phí

`main` giữ nguyên **`f755eec6d586f13d57df3da1265fd49afa946d04`**; STABLE không bị thay thế. Phát hành sử dụng project Beta hiện có trên gói **Hobby**, không tạo dịch vụ trả phí mới. Không merge main, không xóa dữ liệu thật và không đổi scope lưu của Beta. Việc dọn 25 tệp cũ đã có biên nhận phục hồi từ đợt trước; phát hành này không thêm thao tác xóa.

## Hồ sơ bàn giao

- [Mở game Beta](https://tu-tien-phi-thang-beta.vercel.app/).
- [Source bất biến e8d5584 trên GitHub](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/tree/e8d55847901d47d1b8a22caa79dd65c05a338165).
- [CI đầy đủ đúng source — 48371212391](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48371212391).
- [Gói source cuối đã lưu](https://drive.google.com/file/d/1DLbF9KwwhrUu7IXZcqUCtAvs_lu0HiPK/view), SHA-256 `f251f8ddc8e6527bb88df0fa327fd286d3f408fe4c09cc442ba752c241a7b34a`.
- [Gói QA cuối e8d5584](https://drive.google.com/file/d/1LLKw0Qfua6Un0aV3WxbTO_P_2kc56XY0/view), SHA-256 `f471a9b74eb0f6f09501fbf7cc7546b026428c2dd33a73b1c5e7f9895f2ce3b8`.
- [Báo cáo A–G trước phát hành](https://docs.google.com/document/d/1Abc939jbdwpgzcUFQvB0gYp5wFuf51up/edit), giữ trạng thái lịch sử trước quyền deploy mới.
- [Thư mục checkpoint của dự án](https://drive.google.com/drive/folders/1vErDAu419vT_tYtGgMtwiN5EyxjGDzpY).

Các biên bản H–I đi kèm báo cáo: `deployment-receipt.json`, `preview-browser-smoke.json`, `preview-assets.json`, `beta-browser-smoke.json`, `beta-public-assets.json`, `expected-assets.json` và log vận hành. Chúng ghi deployment ID, source SHA, bytes, trạng thái trình duyệt và phạm vi quan sát để phân biệt bằng chứng phát hành với hồ sơ QA trước đó.
