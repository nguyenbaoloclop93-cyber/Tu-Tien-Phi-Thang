# Bằng chứng checkpoint aca5c49

Nguồn được kiểm: `aca5c493591d68cd2e981982ad82fedf5ad86c3e`, tree `5a7b5fea9ee0f856b6e4ea4db7c4b1f6b08ee5ba`, [CI run 48461291780](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48461291780). Đây là hồ sơ lịch sử; các nghiên cứu hiệu năng sau candidate không được nhập vào kết quả này.

**A–E PASS; F/G NEEDS_REWORK; H BLOCKED; I NOT_STARTED.** Browser E2E đạt 277 check, nhưng cold boot/whole retained JS heap chưa đạt nên workflow tổng thể failure. Không có Preview/Beta mới. [Báo cáo tiếng Việt đầy đủ](../../QA_TTPT_OPT_001_R2_ACA5C49.md) · [Checkpoint](../../checkpoints/OPT_R2_ACA5C49_CI_HOLD.json).

## Nội dung

- `browser/`: JSON raw, receipt và verification summary của artifact Chromium; gồm sáu metric hiệu năng, các mẫu đo, interaction, storage, handoff, recovery và PWA. Không cộng 134 storage scenario hoặc 20.000 commit vào 277 browser workflow assertion.
- `regression/`: receipt, summary 576 Node test/build cùng summary simulation cũ. Regression dùng Node v24.23.0; browser/economy dùng v24.22.3 theo `job-environments.json`.
- `source/`: receipt và xác minh 290/290 tracked file. GitHub artifact bên ngoài và `TTPT_V045_SOURCE.zip` bên trong có hai SHA-256 khác nhau được ghi riêng.
- `economy-verification.json` và `economy-aggregate-verification.json`: verifier local và CI đều PASS, giống nhau trừ đường dẫn `artifactRoot`.
- `economy-artifacts-manifest.json`, `economy-job-verification.json`, `receipts/`: tám artifact và tám job kinh tế, digest/size/source/runtime provenance; không chứa signed URL.
- `natural-analysis-ci.json` / `.md`: phân tích lại từ 60 case của chính candidate, gồm tám checkpoint, phân bố rank, điều kiện dừng, budget và action coverage. Natural thực thi 17 AUTO và không sở hữu khôi lỗi trong workload đã công bố.
- `offline/`: raw matrix 24 case, cap 8/12 giờ, 2.880 validation, hai crash-resume là ca con. Mid fixture được cấp phát ban đầu, không gộp với natural.
- `state-parity-f5ab31f-to-aca5c49.json`: 60 observed report/final snapshot và 24 offline stateHash khớp; natural không chứa hash toàn bộ save.
- `protected-state.json`: snapshot main/consolidated/Beta cũ, không deployment hoặc thay đổi STABLE/save thật.
- `test-config-manifest.json`: mười config hash tính từ command, parameters và 212 file thực trong archive source đã kiểm; không lấy working tree nghiên cứu.
- `checkpoint-provenance.json`, `checkpoint-validation.json`, `file-manifest.json`: bảo toàn checkpoint trước, mirror hash, validator và inventory hồ sơ.

## Phạm vi lưu và tái kiểm tra

Các file được mirror giữ nguyên byte; đường dẫn gốc trong receipt/manifest mô tả workspace nơi tải đã kiểm. Thư mục này là bản lưu summary, receipt và JSON raw cần thiết, **không phải toàn bộ input của economy verifier** và không chứa một bản checkout/ZIP source thứ hai. Full source có tại commit Git đã cố định; các ZIP/case artifact đầy đủ có tại trang artifact GitHub được dẫn trong manifest, với ngày hết hạn do GitHub ghi trong receipt.

Để tái kiểm 67 file, tải sáu `TTPT-V045-natural-0…5` và `TTPT-V045-offline-automation` vào một thư mục input mới, kiểm digest/size rồi giải nén an toàn; đặt `TTPT-V045-economy-verification` ngoài input. Chạy `node qa/verify-opt-ci.mjs <input> aca5c493591d68cd2e981982ad82fedf5ad86c3e`. Không trộn artifact của source khác.

Validator v2 đã trả exit 0 cho cấu trúc và exit 1 cho `--release` trên cả hai bản checkpoint. `EXPECTED_FAIL` của release là kết quả bị chặn đúng điều kiện; không có xác nhận release PASS. Kiểm cấu trúc không tự xác minh CI/live hoặc cấp quyền phát hành.

Không gọi Drive, không commit remote hoặc triển khai khi lập hồ sơ này. Parent sẽ review và commit riêng các tệp hồ sơ theo quyền hiện có; source SHA đã kiểm trong checkpoint tiếp tục là aca5c49.
