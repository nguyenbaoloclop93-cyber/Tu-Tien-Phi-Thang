# Nền V0.4.5 — hoàn tất mục tiêu khởi động và bộ nhớ

Cập nhật: 2026-12-10T11:56:23+07:00. SOURCE_SHA `a69dd2daa50a2fb6d41175583e40cd285f788cd6`; branch `feature/ttpt-opt-001-v045`. [CI run](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48474147331) hoàn tất SUCCESS, 10/10 job đạt. Hồ sơ này ghi nhận nền mã nguồn và kết quả kiểm thử trước bước phát hành Beta.

## Tiêu chí và kết quả

Theo chỉ thị trực tiếp của chủ dự án “Giảm mốc 30% xuống còn 20%”, mục tiêu khởi động hiện hành là 20%; mục tiêu bộ nhớ vẫn 20%. [Bản ghi điều chỉnh](../opt-r2-boot-heap/acceptance-adjustment-20261210.json) giữ nguyên các tiêu chí khác và mọi kết quả lịch sử.

| Chỉ số | Baseline | Candidate | Mức giảm | Mục tiêu | Kết quả |
|---|---:|---:|---:|---:|---|
| Khởi động | 1,538.8 | 981.1 | 36.24% | 20% | PASS |
| Tính ngoại tuyến 8 giờ | 1.2792 | 0.2921 | 77.16% | 40% | PASS |
| Xử lý trang nhật ký | 8.9162 | 0.2255 | 97.47% | 40% | PASS |
| Whole retained JS heap | 4,150,128 | 3,184,000 | 23.28% | 20% | PASS |
| Ghi save trong 11 giây idle | 8 | 2 | 75.00% | 50% | PASS |
| Số click của workload thu thập | 90 | 7 | 92.22% | 60% | PASS |

Các chỉ số thời gian dùng ms; heap dùng byte; hai hàng cuối dùng số lượt. Baseline là V0.4.4-alpha.1, source e8d5584. Riêng khởi động và heap dùng Chromium 158.0.8127.88, viewport 390×844, latency 40 ms, download 10 Mbps, CPU chậm 4 lần, HTTP cache lạnh và 7 mẫu mỗi phiên bản. Game được coi là sẵn sàng khi profile nhân vật xuất hiện sau khi giao dịch settlement đã commit; heap được đo sau GC. Bộ dữ liệu vẫn gồm 180 log, phân trang tối đa 50 mục. Hai chỉ số tính ngoại tuyến và xử lý trang nhật ký được đo bằng Node benchmark riêng; số lần ghi save và số click dùng các workload được mô tả trong raw evidence.

## Thay đổi đã nhận

Catalog nội bộ được tạo khi cần; public API giữ các object thông thường và alias dùng chung. Runtime được đóng gói riêng khỏi mã nguồn `dist/`, giữ đường dẫn module, tên hàm và binding account/session, đồng thời kiểm manifest trước khi phục vụ. Khởi động đi trực tiếp qua bước nhận quyền ghi và settlement của nhân vật đã nhớ; save lỗi, save phiên bản tương lai và lỗi quota vẫn có recovery/raw export. Giao diện nhỏ giữ các chức năng điều hướng và trạng thái khi đổi kích thước.

Tính tu luyện vẫn chạy đủ từng lượt tính ngẫu nhiên theo seed. Kernel mới đếm số lượt critical trong các đoạn số nguyên, giữ phần millisecond lẻ, carry và BigInt. Mười hai oracle mới từ V0.4.4 kiểm tra cửa sổ thực tế đi qua mốc 2^31/2^32 giây ở cả online và offline. Bộ chờ điều hướng trong QA theo route và tiêu đề trang thực tế. Thử nghiệm CSS content-visibility và minifySyntax không thuộc nguồn cuối.

## Bằng chứng nghiệm thu

- **662/662** canonical Node tests; **53/53** compiled catalog cases; **12/12** compiled boundary cases.
- **310/310** browser workflow checks, gồm 33 startup/recovery checks. Storage lồng trong suite gồm 134 ca và 20.000 strict commits, 16 concurrent callers, 200 replays không sửa dữ liệu.
- **60 ca natural × 1.095 ngày** và **24 ca offline / 2.880 validations**. CI verifier đối chiếu 67 tệp đúng source/runtime. Các suite guided economy và expansion đạt: 20 ca × 365 ngày, 2 ca × 1.095 ngày, 6 ca × 365 ngày.
- Injected balance đạt 2.400 cases, gồm 800 cặp beast/puppet × 3 chiến thuật, cùng 30 combat fixtures. Những kiểm tra này được ghi riêng với mô phỏng tiến trình kinh tế tự nhiên.
- Source ZIP có 460 tracked files khớp Git tree; 150 runtime outputs đúng manifest, gồm 147 client assets. Browser và regression sử dụng manifest giống nhau theo từng byte. Client SHA: `c0b653cd9caaadf9110528c03264a476f3f8f36fe30f806e5fac3e92f651ff73`.
- SaveVersion 8 được giữ. DB3 additive, current/backup/unknown fields và bản gốc của save tương lai hoặc hỏng được kiểm bằng dữ liệu mô phỏng; không sử dụng save thật.

## Trạng thái tiếp tục

**Gate A–G PASS.** Gate H/I chưa thực hiện trong đợt xử lý hai mục tiêu này. Beta alias vẫn trỏ e8d5584; main, consolidated-source và V0.5.0 giữ nguyên. Quyền phát hành R2 trước đây còn hiệu lực; bước phát hành tiếp theo cần kiểm Preview/Beta, live smoke và phương án rollback theo các gate tương ứng.

Chromium emulation chưa chứng minh hoạt động trên Android/iOS vật lý hoặc Safari/Firefox. Natural workload chưa bao phủ mọi lối chơi/endgame; những giới hạn đó tiếp tục được ghi trong checkpoint.

Xem [raw performance](browser/opt-performance-gate.json), [browser evidence](browser/browser.json), [source/runtime verification](source-runtime-verification.json), [economy verification](economy-verification.json), [checkpoint](../../checkpoints/OPT_R2_A69DD2D_BOOT_HEAP_PASS.json).
