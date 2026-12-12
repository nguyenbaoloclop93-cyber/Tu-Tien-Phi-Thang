> **Production** chỉ phục vụ tại [tutienphithang.coralwatermelon256.chatgpt.site](https://tutienphithang.coralwatermelon256.chatgpt.site/). Chương Chiến Đấu Vô Hạn – Vạn Vật Khai Linh được phát triển trên `development/ttpt-combat-expansion-001`. [Registry](docs/PROJECT_REGISTRY.json) · [Hướng dẫn phát hành](docs/SINGLE_SITE_RELEASE.md) · [Checkpoint](docs/SITES_CHECKPOINT.json). Các phiên bản bên dưới thuộc lịch sử.

# Tu Tiên Phi Thăng

## V0.4.28 · Chiến Đấu Vô Hạn – Vạn Vật Khai Linh

Để chơi tiếp bằng nhân vật R22, chọn nhân vật rồi mở **Cài đặt → Tạo bản sao vào kho mở rộng → Mở kho mở rộng**. Tiến độ ở hai kho được lưu riêng. Hãy xuất bản lưu từ đúng kho bạn đang chơi. [Nhật ký thay đổi](CHANGELOG.md)

## V0.4.0-rc.1 – Thiên Tài Địa Bảo

Trong **Bách Nghệ**, chọn nghề, học công thức rồi đặt mẻ. **Thương hội** hiển thị giá, nhận đơn NPC và giữ hàng hoặc tiền khi đấu giá. Kết quả nghiệm thu và giới hạn của bản RC nằm trong [báo cáo V0.4.0](docs/BAO_CAO_V0.4.0.md).

Game idle RPG tiếng Việt cho trình duyệt và điện thoại. Chọn **Bắt đầu hành trình** để tạo đạo hữu, hoặc mở nhân vật đã lưu. Nhân vật mới tự **Tu luyện**. Khi bật, nhân vật tiếp tục nhận tu vi cả lúc chiến đấu, săn quái và bế quan. Mỗi giây có 10% cơ hội nhận gấp đôi tu vi tu luyện. Mở **Tu luyện** để tạm dừng hoặc bật lại. Từ **Bản đồ**, đến một vùng, chọn đối thủ rồi **Xuất chiến**. Chiến lợi phẩm xuất hiện trong **Túi đồ**. Mặc trang bị, lựa chọn chiến thuật hoặc thiết lập một phiên săn liên tục.

Từ **Tu đạo → Tàng Kinh Các**, mở Dẫn Khí Quyết, lĩnh ngộ rồi trang bị. Ở Luyện Khí, chọn chủ tu để nhận bí tịch trường phái. Xem tài liệu [nghiệm thu bản thử](docs/BAO_CAO_V0.3.0.md) để đối chiếu phạm vi và kết quả.

### Chạy game

Dự án dùng Node.js 22+ và các module chuẩn. Chạy từ thư mục gốc đã giải nén.

```sh
npm run dev
npm test
npm run build
node scripts/balance.mjs
```

Mở http://127.0.0.1:4173 để chơi thử trên máy phát triển. Máy chủ thử nghiệm cung cấp danh tính cục bộ. Máy chủ Sites dùng danh tính ChatGPT đã xác minh trước khi mở kho nhân vật. Đầu ra triển khai là `dist/server/index.js`. Để chạy hồi quy Chrome, dùng hồ sơ trình duyệt thử nghiệm, mở `/qa-check.html?peer=1` rồi mở `/qa-check.html` ở thẻ thứ hai trên máy chủ phát triển. Sau khi vào game và tải đủ tài nguyên, bạn có thể chơi tiếp khi mất mạng. **Cài đặt → Lưu và đăng xuất** chờ giao dịch ghi thành công trước khi rời game. Nhân vật được lưu trong trình duyệt của thiết bị. Tùy trình duyệt, dùng **Cài đặt** hoặc **Thêm vào màn hình chính**.

### Cập nhật và bảo toàn dữ liệu

1. Triển khai phiên bản tiếp theo vào cùng dự án và địa chỉ Site. Giữ tên IndexedDB, tên kho và mã ô nhân vật. Thay đổi nguồn gốc trang sẽ tách vùng lưu của trình duyệt.
2. Với thay đổi lược đồ, tăng saveVersion, bổ sung bước chuyển đổi trong migrations, bảo toàn trường cũ và mở rộng bộ xác thực. Mỗi bước chạy trên bản sao. Giữ lại nguyên bản ở kho preserved trước khi cam kết.
3. Kiểm thử bản lưu cố định của mọi phiên bản đã phát hành. Thêm mẫu mới khi phát hành phiên bản kế tiếp. Giữ mẫu cũ để phát hiện sai khác.
4. Khi dữ liệu chính hỏng, dùng bản dự phòng hợp lệ. Giữ nguyên bản hỏng để tra cứu. Khi phát hiện lược đồ mới hơn, dừng ghi và cho xuất bản gốc. Nhập JSON luôn tạo một ô mới.
5. Đổi mã cache shell mỗi lần thay tài nguyên. Worker mới hoàn tất bộ cache trước khi thay worker cũ. Chỉ dọn cache giao diện mang tiền tố riêng. Giao dịch gameplay và dữ liệu IndexedDB độc lập với vòng đời bộ cache.
6. Chạy `npm test` và thử nhân vật cũ trong bản mới, bao gồm ngoại tuyến, tu luyện đang bật và trận chưa kết thúc, trước khi phát hành.

### Phát triển và chuyển giao

Bắt đầu từ [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md), [TASKS.md](TASKS.md) và [HANDOVER.md](HANDOVER.md). Công thức, sơ đồ module và lược đồ dữ liệu nằm trong [ARCHITECTURE.md](ARCHITECTURE.md). [CHANGELOG.md](CHANGELOG.md) ghi các thay đổi đã làm, [ROADMAP.md](ROADMAP.md) mô tả các mốc sau. Yêu cầu gốc nằm tại [MASTER_PROMPT.md](MASTER_PROMPT.md) và docs/prompts.

Dữ liệu nhân vật thuộc trình duyệt và thiết bị đang chơi. Trong **Cài đặt**, dùng **Xuất JSON** để sao lưu hoặc chuyển thiết bị. Nhập JSON tạo thêm một ô nhân vật. Hướng dẫn chạy bộ thử hai tab, cập nhật trên cùng Site và xuất ZIP trong HANDOVER.md.
