# Bàn giao R16 — đã tích hợp và push development, chưa phát hành

**SOURCE_SHA:** `b9e9f590aebb08f9fe7b8e308f04959ce9ce21a3`  
**BASE_SHA:** `11658275e6bf77bb47cc396e8d846f2e42dd8178`  
**Release:** `0.4.27-site-r4-r16`  
**Nhánh đích:** `development/site-compatible-r4`

## Nội dung đã thực thi

R16 bổ sung nhật ký sự kiện chiến đấu chuẩn vào sáu owner hiện hữu, giữ nguyên cơ chế chi phí, RNG và kết quả trận đấu. Bản sửa đi kèm ghi nhận đúng lần dùng vật phẩm AUTO06/AUTO07 từ scheduler. Nhật ký là dữ liệu tùy chọn có giới hạn; Save V8, DB3 và OPT6 giữ nguyên. Âm thanh chiến đấu chưa được bật.

Sáu mươi nhiệm vụ phụ hiện hữu của thôn đầu và Hắc Phong Lâm đã có tiêu đề, mô tả riêng gắn với mục tiêu thực tế. Hai chuỗi đều được chạy đủ30 lượt nhận thưởng,20 chiến thắng thường và9 khảo nghiệm thực tế. Phần thưởng nhiệm vụ lần lượt275/355 linh thạch; giao15 vật tư mat01/mat03. Không thêm điều kiện ngầm, không đổi550 bộ điều kiện/phần thưởng,220 nhiệm vụ chính hoặc200 NPC.

Đối chiếu lịch sử giữ nguyên các fixture và hash kỳ vọng cũ. Chỉ chiếu ngược đúng60 thay đổi lời văn đã được kiểm tra toàn bộ; đối chiếu bản lưu thôn đầu chỉ loại đúng trường nhật ký mới đã đo độc lập sau khi xác minh owner, receipt, bốn root và toàn bộ nội dung. Những thay đổi tiền, RNG, vật tư hoặc lời văn ngoài phạm vi đều phải làm kiểm tra thất bại.

## Bằng chứng trên nguồn hiện tại

- Node: **1.358/1.358 PASS**, không fail hoặc skip.
- Lint: **382 module**,1.260 import tương đối hợp lệ.
- Build: **1.365 tham chiếu**,645 file đóng gói.
- Worker cục bộ: **8.523 kiểm tra PASS**,214 tài nguyên shell,429 ảnh tải theo nhu cầu.
- Kiểm kê mới: **3.591 liên kết**,201 owner hash và431 ảnh. Toàn bộ431 ảnh trùng byte với R15; không tạo lại377 SVG. Bằng chứng giải mã pixel/XML của R15 được tái sử dụng qua đối chiếu hash, không gán thành giải mã browser mới.

Runtime manifest: `e23fc548c51c912b8d96d03d64198072e190437b0d2d5e922bcf786bf5a2961a`.

Direct runtime645 file: `934e8868b36aff3e4b6b333a4888687b8f6e78e86966d392a38298f6f66c2983`.

Worker8.966.824byte: `9fcf8b69f41169935639d911861fb6ce33323ad6980e193668cf8e11374de1cc`.

Nguồn bằng chứng: `SITE_R16_SOURCE_QA.json`, `evidence/r16/R16_LOCAL_GATES.json`, `evidence/r16/R16_COMBINED_INTEGRATION_QA.json`, `evidence/r16/asset-inventory/DURABLE_ARTIFACT_MAP.json`.

## Browser, CI và phát hành

Bộ QA đã chuẩn bị151 nhóm chức năng cùng14 nhóm âm thanh riêng. Trước Run phải khớp SOURCE_SHA, hash harness, direct runtime hash và namespace mới; code QA phải được track và không thay đổi. **Chưa chạy browser R16** vì khóa Preview dùng chung chưa xác định được chủ phiên. Không dừng hoặc thay thế phiên khác; không dùng kết quả R12 hay nguồn458681 để gán PASS.

Nhánh development native đã fast-forward từ1165827 lênb9e9f59; main89f45, Site phiên bản13 và mọi nhánh song song quan sát được đều giữ nguyên. **Site chính thức chưa cập nhật.** Đích Site hiện hữu được ghi là STABLE và xuất bản từ native main được người dùng yêu cầu bảo toàn; câu hỏi về ngoại lệ chính xác này vẫn chưa được trả lời.

CI GitHub cho cây nguồn đầy đủ R15 hiện bị chặn bởi vận chuyển blob lớn chưa có kết quả. Hai blob55.499byte đã xác minh; lần ghi3.415.848byte có mốc bắt đầu nhưng không có biên nhận sau khoảng10phút, sau đó GET read-only vẫn404. Không suy ra bị từ chối quyền. Chưa tạo cây, commit hoặc nhánh CI; không lấy CI240208 của nguồn khác thay thế.

## Khôi phục và bước tiếp theo

Gói dự phòng tương thích R16 đang được chuẩn bị riêng, phải giữ cả journal reader/producer và các owner đột phá/AUTO đã sửa. Bảnfe5fee5 là dự phòng lịch sử R15; engine cũ có thể bỏ nhật ký khi kết thúc trận, nên không được gọi là dự phòng không mất metadata cho R16.

Tiếp tục tích hợp hai component đã kiểm thử: Thanh Vân Sơn `e36ff86198e7621544552cd2dcc56cab68d5fd3c` và Vạn Thú Cốc `82d42a4493cb23a2b60189d77e7cf53e667f24ad`. Cần ghép wrapper, kiểm tra120 lời văn phụ và nhật ký mới với fixture lịch sử trước khi chạy toàn bộ R17. Lô Xích Viêm Sơn Mạch đang làm độc lập.

Backlog hiện có41 delta được ghi nhận riêng;400 mục đã phân loại không đồng nghĩa400 mục đã hoàn thành. Cân bằng tiến trình tự nhiên, chất lượng toàn bộ330 nhiệm vụ phụ/200 NPC, một số chính sách còn thiếu, kiểm thử browser và phát hành vẫn chưa được nghiệm thu toàn diện.
