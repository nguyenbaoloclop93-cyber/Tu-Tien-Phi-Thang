# CI candidate 5cbee68 — hồ sơ giữ phát hành

Candidate kiểm thử: `5cbee68b82de77b65604c0722cd1744a5eb8ea7d`.
CI: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48456407290

Run kết thúc **failure**, không được dùng làm bằng chứng Gate G PASS. Job regression và bảy job economy đều success; browser dừng sau 55 kiểm tra legacy vì race trong phần chuẩn bị fixture V3. Bước performance của run này chưa chạy. Chưa tạo Preview hoặc deployment V0.4.5.

## Kết quả đã đối chiếu

- Node: 571/571 PASS; build đạt, source archive có 273 file khớp từng byte với tree `498659c30c409877250fdb21de62a6d6c46bb90c`.
- Economy cũ: 20 ca × 365 ngày; hai ca × 1.095 ngày; sáu ca expansion × 365 ngày. Hai ca dài hạn hoàn tất lộ trình 600 cấp. Đây là các workload chủ động có hướng dẫn, tách biệt workload tự động một phút/ngày.
- Fixture sức mạnh: 2.400 cặp đồng hành và 30 trận Boss. Không gọi dữ liệu được cấp sẵn này là tiến trình tự nhiên.
- R2 natural: 60 ca × 1.095 ngày, tám checkpoint; 66.180 validation checks và 480 replay checks.
- R2 offline: 24 ca, giới hạn 8/12 giờ, 2.880 validation theo lát thời gian và hai crash/resume.
- Verifier đọc đúng 67 file JSON từ bảy artifact, xác minh SHA và runtime hash, không thiếu/trùng case. Từng ZIP được đối chiếu byte count và digest GitHub trước khi đọc.

Phân tích natural và giới hạn nằm trong `natural-analysis-ci.md`. Chỉ 3/60 ca hoàn tất; 57 ca dừng dưới ngưỡng cơ hội đột phá 50% đã chọn. Workload chỉ thực thi 17/24 AUTO và không tạo được khôi lỗi; không dùng kết quả này để chứng minh mọi build, mọi tính năng hoặc toàn bộ endgame đã cân bằng.

## Chẩn đoán browser

Fixture cũ thêm ô nhân vật trong khi app còn khởi tạo, rồi reload trước khi quyền ghi được chuyển giao đầy đủ. Tab mới chuyển sang chỉ đọc đúng thiết kế. Kịch bản tiếp tục click vì chỉ chờ `gate=open` và một nhãn đã có sẵn.

Bản sửa QA tạo nhân vật qua UI thật, xác nhận profile và writer, đặt tiến trình mô phỏng trong cùng tab, reload có handoff và chờ dữ liệu đã commit sau từng thao tác. Không dùng takeover để che lỗi. Tám lượt tập trung liên tiếp đạt, gồm ba lượt CPU chậm 4×; bộ browser đầy đủ đạt 277 checks. Đối chiếu 67 runtime files không thấy khác candidate này.

`local-diagnosis.json` và `local-browser.json` giữ nguyên bằng chứng local. `sourceCommit:null` trong raw local report không bị viết lại; việc liên hệ runtime với candidate dựa trên manifest riêng trong diagnosis. Chuỗi `result` cũ của runner chỉ ghi tổng 55 ở suite legacy; tổng đúng được đối chiếu từ mảng `checks` và mười suite, là 277. Runner được sửa để xuất tổng đầy đủ trong CI tiếp theo.

## Phần thay đổi sau run

Đếm tổng mục đồ giám trực tiếp giúp validator không giữ thêm một mảng 1.375 khóa. Giữ nguyên kiểm tra claims/research, ID, dữ liệu, thứ tự và công thức gameplay. Một regression mới bao phủ giới hạn tối đa và dữ liệu đóng băng. Phương án lazy mutable RECIPES bị loại sau review vì thay đổi freeze/seal, delete/reinsert và property descriptors.

Workflow tiếp theo tách performance khỏi E2E, vẫn thất bại khi bất kỳ điều kiện bắt buộc nào không đạt. Thêm job tổng hợp bắt buộc để kiểm đủ 60 natural case và toàn bộ 24 offline case theo chính `GITHUB_SHA`. Không thay threshold, không dùng `continue-on-error` để làm xanh CI.

Checkpoint v2 hiện tại trỏ candidate đã kiểm thử ở trên. Mã ứng viên tiếp theo phải chạy CI trên SHA mới. Kết quả local hoặc run cũ không tự trở thành PASS của candidate mới.

## Mã nguồn và bảo toàn

CI source artifact: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48456407290/artifacts/16359337503

- SHA-256 của ZIP artifact bên ngoài: `3e3484aa5e347f8d8ed16c7558d354107033b27d4e1a56b48aa16ba6ae407ce9`.
- SHA-256 của `TTPT_V045_SOURCE.zip` bên trong: `e76c4c7eaa02ecbd62f96cb55ef4d2a65c83a9f32b656ebf996a5529128d3d35`.

Giữ saveVersion 8, các bản gốc và unknown fields. Không merge main, không ghi đè Sites STABLE, không đổi Beta đang hoạt động. Drive mirror bị cơ chế automatic approval review từ chối; không retry, hồ sơ tiếp tục được lưu trong nhánh Git đã được chủ dự án cho phép.
