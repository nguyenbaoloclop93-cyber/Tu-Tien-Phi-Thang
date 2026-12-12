# Tu Tiên Phi Thăng · Nguồn chính thức

## Nguồn triển khai

- Site chính thức: https://tutienphithang.coralwatermelon256.chatgpt.site/
- Site project ID: `appgprj_6b1b872c93f8819185837b626d06c0b8`
- Bản đang chạy: `0.4.27-site-action-dots`, native Site version 8
- Save version: 8 · IndexedDB: 3 · Optimization: 6
- Commit nguồn Site: `9c51d32a83624b9be7de03e402e410d377c9bde8`
- Đích phát hành hoạt động duy nhất nằm trong [Registry](docs/PROJECT_REGISTRY.json). [Hướng dẫn phát hành](docs/SINGLE_SITE_RELEASE.md) ghi điều kiện nghiệm thu và rollback.

## Quy ước phát triển

- Nhánh `development/ttpt-combat-expansion-001` là nguồn chương Chiến Đấu Vô Hạn – Vạn Vật Khai Linh. `main` giữ nguồn R22 đối chứng và bản cho Google AI Studio.
- Giữ nguyên URL Site, tên IndexedDB, tên kho và mã ô nhân vật để không tách dữ liệu đã lưu.
- Mọi thay đổi schema phải có migration, fixture hồi quy và kiểm tra dữ liệu R19/R22 trước khi phát hành.
- Không đưa dữ liệu nhân vật thật, token truy cập hoặc thông tin đăng nhập vào kho.
- Các tài liệu QA và lịch sử trong `docs/` chỉ giữ khi còn liên quan đến mã nguồn hoặc khả năng phục hồi.

## Kho liên kết

- Kho chính: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang
- Kho AI Studio: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang-AI-Studio
- Tracker phát triển: https://docs.google.com/spreadsheets/d/1sGjO7yEahh9O0nhxSQY2ugh1pZh3GVMmTR65aMCyulw/edit

Khi phiên làm việc hết token, mở kho AI Studio ở nhánh `main`, đọc tệp này trước, sau đó chạy `npm test` trước khi sửa mã.
