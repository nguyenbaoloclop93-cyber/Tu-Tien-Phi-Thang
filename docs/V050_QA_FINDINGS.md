# V0.5.0 — QA findings and decisions

All data is synthetic. This document records findings, not release approval.

## Resolved during implementation

- **SECT-P2-001 — cultivation task partial minute**: 59 seconds before acceptance could count toward the required five minutes after acceptance. Independent review reproduced a claim at 241 seconds. Core now records exact cumulative cultivation milliseconds; the regression rejects 241000 and 299999 ms and accepts 300000 ms.
- **SECT-P2-002 — stale version identity in tests**: two inherited tests pinned `0.4.5-beta.1`. Release identity tests now compare runtime with package version and Service Worker release identity. Save version remains fixed at 8.

## In progress

- **FOUNDATION-F-001 — cold boot and heap**: unchanged inherited workload measured baseline V0.4.4 vs first V0.5 candidate. Boot 1768.8→1689.2 ms (4.5% reduction; required 30%); heap 4233276→4467040 bytes (5.5% increase; required 20% reduction). Focused lazy loading of legacy screens/controllers is being implemented; no PASS is claimed.
- **SECT-P2-003 — reader tab controls**: writes were already blocked by writer fencing, but mutation buttons on the new sect screen remained visually enabled for reader tabs. UI receives readonly context and must disable them; browser QA will verify state remains unchanged.

## Diagnostic measurements, before final source freeze

- Offline settlement median: baseline 2.144 ms, candidate 0.816 ms (61.9% reduction).
- Heavy log render median: baseline 21.974 ms, candidate 3.153 ms (85.7% reduction).
- Idle save writes: 9→2 (77.8% reduction).
- These are diagnostic local measurements with the original workloads. Exact candidate SHA and final CI evidence will be recorded after source freeze.

## Đồng bộ sửa lỗi nền được phát hiện khi theo dõi nguồn

Nhánh v0.4.5 tiến tới `5cbee68b82de77b65604c0722cd1744a5eb8ea7d` trong lúc v0.5.0 đang kiểm thử. Đã đọc diff từ nền d9, xác minh Git blob SHA của 53 file tham chiếu và nhập riêng các sửa lỗi core: ngân sách nguyên tử, dự trữ đan đột phá, giới hạn tiền/thống kê, đồ giám nhẹ và đường cộng hưởng tương đương. Giữ kiến trúc tải màn hình đã được review độc lập ở v0.5.0.

253 test core/cân bằng/parity/tông môn của bản hợp nhất đầu tiên PASS, không skip. Bộ 588 test đầy đủ và mô phỏng 20 đường NPC/tán tu + một tuyến founder thuộc nguồn trước lần nhập sửa lỗi nền, cần lượt nghiệm thu mới cho source cuối.

### FOUNDATION-D-002 — Tương thích kỳ ngộ của checkpoint d9

Thuật toán mới bỏ UUID khỏi seed để bản nhập có ID mới giữ được kỳ ngộ. Đang bổ sung nhận diện dữ liệu cũ theo thuật toán seed + UUID + ngày, giữ nguyên offers/claims và bản nguyên gốc, tránh từ chối bản lưu đang có. Chưa kết luận PASS trước kiểm thử migration và import.

### FOUNDATION-F-002 — Thao tác tự tĩnh tâm

Workload đăng ký trước: 10 lượt tĩnh tâm thật, cùng nhân vật mô phỏng, cùng mục tiêu 40→60 điểm đạo tâm/minh tâm và 100→0 tâm ma. Cách thủ công tốt nhất cần 11 click; cấu hình tự động trước cải tiến cần 8 click, giảm 27,27%, chưa đạt60%. Có tính điều hướng và tắt5 chức năng mặc định. Đang thêm lựa chọn chỉ tự tĩnh tâm có hộp xác nhận rõ tác dụng, giữ ngân sách/options/weights; không sửa số lượt, thời gian hay phần thưởng để cải thiện phép đo.

Checkpoint mã đang thực hiện đã được lưu tại commit `d71e484bb6b894b93a1437a9c38db19b34dd32f2`, chưa phải ứng viên phát hành đã được CI kiểm chứng.

## Tiến độ nghiệm thu nguồn sau sửa lỗi nền

- Full Node:641/641 PASS,0 fail/skip; build122 assets.
- Legacy encounter:8 unit regressions mới,106 targetedtests PASS;12 Chromium/IndexedDB checks PASS. Giữ raw, offers/claims, UTF-8/BOM/source text; binding UUID chỉ áp dụng ngày cũ; giao dịch lỗi giữ nguyên cả archive và save.
- Sect:47 browserchecks +4 offline/lazychecks PASS; UI320/390/768/1366, quyền ghi hai tab, nhiệm vụ, kho, khai tông/đệ tử, export/import vàfutureguard.
- OPT UI133; storage35 gồm20.000 strictcommits/16callers/200replays; handoff6/recovery8; codexactions9 (90manual→7auto) đã PASS ở các lượt local đã ghi.
- Quickcalm23checks PASS:11manual→3auto=72,73%; cộngstopthật=4auto=63,64%; đúng10lượt30giây, kết quảtài nguyên/RNGtươngđương, cấu hình đượcgiữ.
- Lazy route retry/race7PASS; PWA lifecycle9PASS sau sửa khôngép skipWaiting và cachetheohash.

GateF vẫn NEEDS_REWORK:7mẫu baseline/candidate thực, coldboot1632,6→1447,6ms (11,33%); heap4.236.828→4.123.916B (2,67%); DOM2038→993; writes9→2. Core offline0,561751ms so2,144061ms; log2,714848ms so21,973569ms. Oracle tu vi/carry/worldMs/RNG trùng. Các con số này không được dùng thay CI trên source cuối.

Prototype bundling nằm ngoài source chính; chỉ giảm boot≈21,5% vàheap≈4,2% trong3mẫu so baseline, chưa đủgate, chưa đượcnhậpvàobảnpháthành. Đang thửhotspot Intl qua phépđo riêng; giữnguyênworkload.
