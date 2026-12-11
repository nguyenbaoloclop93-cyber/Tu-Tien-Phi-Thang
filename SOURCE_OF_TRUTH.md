# Tu Tiên Phi Thăng · Nguồn chính thức

## Nguồn triển khai

- Site chính thức: https://tutienphithang.coralwatermelon256.chatgpt.site/
- Site project ID: `appgprj_6b1b872c93f8819185837b626d06c0b8`
- Bản đang chạy: R22, `0.4.27-site-r4-r22`
- Save version: 8 · IndexedDB: 3 · Optimization: 6
- Commit nguồn Site: `74707275baab75390693eeb8162f7182c0f47d4a`

## Quy ước phát triển

- Nhánh `main` là nguồn chính để tiếp tục phát triển và là nhánh dành cho Google AI Studio.
- Giữ nguyên URL Site, tên IndexedDB, tên kho và mã ô nhân vật để không tách dữ liệu đã lưu.
- Mọi thay đổi schema phải có migration, fixture hồi quy và kiểm tra dữ liệu R19/R22 trước khi phát hành.
- Không đưa dữ liệu nhân vật thật, token truy cập hoặc thông tin đăng nhập vào kho.
- Các tài liệu QA và lịch sử trong `docs/` chỉ giữ khi còn liên quan đến mã nguồn hoặc khả năng phục hồi.

## Kho liên kết

- Kho chính: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang
- Kho AI Studio: https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang-AI-Studio
- Tracker phát triển: https://docs.google.com/spreadsheets/d/1sGjO7yEahh9O0nhxSQY2ugh1pZh3GVMmTR65aMCyulw/edit

Khi phiên làm việc hết token, mở kho AI Studio ở nhánh `main`, đọc tệp này trước, sau đó chạy `npm test` trước khi sửa mã.
