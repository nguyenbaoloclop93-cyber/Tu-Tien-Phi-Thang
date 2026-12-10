# Tu Tiên Phi Thăng

## Nhánh V0.5.0-alpha.1 — Khai Tông Lập Phái

Nhánh triển khai `feature/ttpt-v050-khai-tong` kế thừa nền v0.4.5 tại `d9f616bf8f4e0e194be50a07e3d31320a0481d41`, cùng các sửa lỗi an toàn và QA liên quan đến `f5ab31f3d4daf5a0b128e315d124af488b5e701e`. Tính năng mới: ba tông môn NPC; thân phận và điểm đóng góp; nhiệm vụ theo hoạt động thật; bổng lộc, kho và bí tịch; sáng lập tại Kim Đan; ba công trình và tối đa chín đệ tử. Bản lưu giữ saveVersion 8, phần tông môn tùy chọn, các bản nguyên gốc/chính/dự phòng và cơ chế chỉ một tab có quyền ghi.

**Trạng thái:** đã triển khai tính năng; CI source `4ccf96d5` hoàn tất 16/17 job thành công. Job hiệu năng thất bại ở khởi động và bộ nhớ, nên chưa phát hành v0.5.0 lên Beta. [Báo cáo ứng viên ngày 10/12/2026](docs/RELEASE_V050_CANDIDATE_20261210.md) ghi đầy đủ kết quả và phạm vi. Không coi phần mô tả phát hành v0.4.4 bên dưới là nghiệm thu nhánh này. Beta được quan sát khi tiếp quản vẫn phục vụ v0.4.4; xem [CHECKPOINT](CHECKPOINT.json) và [đặc tả v0.5.0](docs/SPEC_TTPT_V050_R1.md) để biết trạng thái hiện tại. [Các phát hiện QA](docs/V050_QA_FINDINGS.md) ghi cả vấn đề đã giải quyết và phần còn chặn phát hành.

CI `v050-integrated-qa.yml` kiểm tra logic, Tông môn, các hệ thống cũ trên Chromium, storage/UI OPT, 60 kịch bản OPT trong 1.095 ngày mô phỏng, ma trận ngoại tuyến, khả năng bảo toàn dữ liệu và các phép đo hiệu năng. Bước xác minh artifact yêu cầu đủ các trường hợp và cùng source SHA. Workflow chỉ kiểm thử.

[Phương án bảo toàn](docs/V050_RECOVERY_PLAN.md) tạo một artifact riêng chỉ đọc và xuất dữ liệu; không thay thế gameplay bằng bản cũ không tương thích. `npm run build` vẫn dùng mã nguồn được duy trì trong `dist/`; prototype bundling không nằm trong bản ứng viên.

### Hồ sơ phát hành tiền nhiệm


## V0.4.4-alpha.1 · Vạn Pháp Đồng Tu — Phàm Giới Thiên

Nhánh phát triển hiện hành: **development/consolidated-source**. Bản này triển khai đề xuất **TTPT-EXP-002-R2**, kế thừa EXP-001 V2, UX-002 và bộ kiểm thử Gate H từ nguồn đã xác minh. Không sử dụng V0.4.3 làm nền. Phạm vi chỉ Phàm Giới; phiên bản bản lưu là **8**.

**Trạng thái phát hành:** Gate **A–I PASS trong phạm vi QA**; V0.4.4 đã hoạt động trên [Beta](https://tu-tien-phi-thang-beta.vercel.app/) từ 01:29:06 ngày 10/12/2026 (UTC+7). Runtime bất biến `e8d55847901d47d1b8a22caa79dd65c05a338165`, build `0.4.4-alpha.1` trên kênh Beta, save8. [Báo cáo phát hành](docs/RELEASE_TTPT_EXP_002_R2.md) và [CHECKPOINT](CHECKPOINT.json) là trạng thái hiện hành; hồ sơ A–G trước quyền deploy mới được giữ làm lịch sử. [CI đúng runtime](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48371212391) đã PASS; Preview và13 URL Beta công khai được xác minh riêng. STABLE, main, scope lưu và dữ liệu người chơi giữ nguyên; dùng project Hobby hiện có. Các thay đổi hồ sơ sau release không thay mã đã triển khai.

### Nội dung mới

- **Tu luyện:** hướng dẫn điều kiện đột phá, nguồn đan và chi phí; tĩnh tâm miễn phí 30 giây để tăng đạo tâm/căn cơ luyện tập; tiểu cảnh giới không bị chặn bởi điều kiện đại cảnh giới; giữ tu vi dư và cơ chế EXP-001 V2.
- **Trang bị:** 20 loại ô, mở theo cảnh giới; cường hóa tối đa +50, tinh luyện 25 sao, tẩy luyện có bản xem trước và khóa thuộc tính, 5 lỗ ngọc với ngọc cấp 10; dung hợp đúng loại và kế thừa bảo toàn ngọc; cộng hưởng bộ và tổng mức đầu tư.
- **Pháp bảo và trận pháp:** 36 pháp bảo ở bốn vai trò riêng, 30 trận pháp có tâm trận và bốn trận kỳ; hiệu ứng theo bối cảnh và hồi chiêu thực tế.
- **Đồng hành:** 40 linh thú, 20 khôi lỗi; tối đa một linh thú và một khôi lỗi xuất chiến; tu vi, trang bị, kỹ năng, chiến thuật, nuôi dưỡng, tiến hóa và trạng thái HP/MP/năng lượng riêng.
- **Sưu tầm:** 20 nhóm đồ giám, thưởng mở mục/mốc một lần, nghiên cứu; nhiệm vụ ngày/tuần theo múi giờ Việt Nam, truyện và thành tựu; tra cứu nguồn vật phẩm và đi thẳng tới hoạt động tương ứng.
- **Cơ duyên:** 37 tổ hợp liên kết trang bị, ngũ hành, pháp bảo, trận pháp và đồng hành, với giới hạn cộng chỉ số và hồi chiêu chung.

### Chạy và kiểm thử

Yêu cầu Node.js 24 cho môi trường CI. Không cần dịch vụ trả phí hoặc phụ thuộc runtime mới.

```sh
npm ci
npm test
npm run build
npm run dev
```

Máy chủ phát triển tại `http://127.0.0.1:4173`. `dist/` chứa **mã nguồn game**, không phải thư mục có thể xóa để dọn build. Chỉ `dist/server/`, `dist/.openai/` và các tệp QA phát sinh được tạo lại khi build/thử nghiệm.

```sh
node qa/g8-natural-economy.mjs
node qa/g8-natural-long.mjs
node qa/exp002-natural-economy.mjs
node qa/exp002-balance.mjs
CHROME_PATH=/path/to/chrome node qa/g8-browser-runner.mjs
```

Bộ tự kiếm tài nguyên và bộ được cấp tài nguyên tổng hợp có báo cáo riêng. Kiểm thử trình duyệt dùng Chromium và slot thử nghiệm cách ly. Giả lập kích thước màn hình không được ghi thành kiểm thử Android/iOS thật.

### Dữ liệu và PWA

Dữ liệu nhân vật được lưu tại IndexedDB của trình duyệt, theo đúng origin đang chơi. **Cài đặt → Xuất JSON** tạo bản sao lưu; nhập JSON tạo ô mới. Không có tuyên bố đồng bộ cloud cho dữ liệu game hiện tại.

Migration 7→8 thêm hệ thống mở rộng mà giữ các trường cũ; migration ≤6 chỉ nâng độ chính xác carry một lần. Kho `preserved` lưu nguyên bản trước chuyển đổi; bản chính hỏng có đường phục hồi từ backup; bản lưu tương lai bị chặn ghi. Không dùng dữ liệu người chơi làm fixture.

PWA có bước xác minh truy cập online ban đầu, sau đó cache tài nguyên để tiếp tục chơi ngoại tuyến. Cache giao diện độc lập với IndexedDB. Bản lưu 8 không được đưa ngược về runtime chỉ hỗ trợ bản lưu 6/7; rollback cần giữ nguyên bản lưu 8 và bản gốc tương ứng.

### Tài liệu hiện hành

- [Báo cáo phát hành A–I](docs/RELEASE_TTPT_EXP_002_R2.md)
- [Gói bằng chứng A–I và source](https://drive.google.com/file/d/1gRIi7uBrQCbEuznTkX3yEXANuigd1Px6/view)
- [Checkpoint phát hành đã lưu](https://drive.google.com/file/d/1ZyY3K4V8-eGAN5UhkEfJWH_wNeRJPlBV/view)
- [Phạm vi được duyệt](docs/APPROVED_SPEC_TTPT_EXP_002_R2.md)
- [Triển khai và ma trận nghiệm thu](docs/IMPLEMENTATION_TTPT_EXP_002_R2.md)
- [Checkpoint](CHECKPOINT.json)
- [Nguồn và nhánh đã đối chiếu](docs/SOURCE_AUDIT_20261210.md)
- [Manifest dọn dẹp](docs/CLEANUP_MANIFEST_20261210.json) và [biên nhận](docs/CLEANUP_RECEIPTS_20261210.json)

Tài liệu bàn giao cũ được chuyển vào `docs/archive/`; các tài liệu có tên phiên bản cụ thể trong `docs/` là bằng chứng lịch sử. Không dùng các trạng thái PASS của phiên bản trước để nghiệm thu bản này. Workflow hiện hành chỉ chạy trên nhánh hợp nhất và không có bước triển khai.
