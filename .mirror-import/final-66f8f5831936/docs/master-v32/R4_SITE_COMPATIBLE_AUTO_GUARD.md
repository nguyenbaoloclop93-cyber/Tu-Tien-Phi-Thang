# Site-compatible R4 — bảo vệ vật phẩm AUTO

Task: `R4-SITE-COMPATIBLE-AUTO-GUARD`. Nền Site đã xác minh: `89f45f209d249941141a7fed73ecb0fa2028c831`. Nhánh làm việc: `development/site-compatible-r4`.

## Lỗi và thay đổi

AUTO Bách Nghệ trên Site vẫn có thể trừ vật liệu đã đánh dấu yêu thích hoặc lô Cực phẩm/Hoàn mỹ. Chạy 11 regression test của R4 trên nguồn Site chưa sửa tái hiện 8 lỗi, trong khi 3 kiểm tra ngân sách, nhiên liệu và lô thường vẫn đạt.

Bản vá dùng `favorite(c,id)` hiện có để đọc cả `trades.favorite` và `journey.bagStars`. Guard tiếp theo từ chối bản nháp nếu bất kỳ lô phẩm chất 4 hoặc 5 bị tiêu. Việc từ chối xảy ra trước khi ghi toàn bộ bản nháp, nên không để lại thay đổi một phần của tài nguyên, tiền, RNG, serial, escrow hoặc receipt. Khi có đủ phẩm chất thường 0–3, AUTO vẫn thực hiện và giữ lô quý. Chế tạo thủ công đã được gọi rõ ràng vẫn dùng cơ chế giao dịch hiện hữu.

Không thay `protectedStack` vào mọi công thức: hàm đó còn bảo vệ chuỗi nguyên liệu đan đột phá cho bán/phân giải; áp dụng cả chuỗi vào sản xuất sẽ chặn hành động hợp lệ. Không thêm trường hay toggle bản lưu.

## Kiểm chứng

- 27/27 kiểm thử trọng điểm đạt.
- 713/713 toàn bộ kiểm thử Site đạt: 702 bài hiện hữu và 11 regression mới, không bỏ qua bài nào.
- `npm run lint` và kiểm cú pháp trực tiếp file đổi đạt.
- `npm run build` đạt: 1.242 tham chiếu nội bộ, 230 file đóng gói; generated Worker được tạo trong vùng bị Git bỏ qua, không sửa tay.
- Save V8, DB3, OPT6, quy tắc `beta-a69dd2d`, 38 ô trang bị, toàn bộ ID và reader được giữ. Không đọc hay ghi dữ liệu người chơi.

Chi tiết hash, lệnh và tiêu chí nằm trong `R4_SITE_COMPATIBLE_AUTO_GUARD.json`. Log là bằng chứng kiểm thử local của đúng lô; không coi là CI hoặc Preview.

## Phát hành và tiếp quản

Đây là commit phát triển hẹp, chưa phát hành Site. Lần build này không sửa release metadata. Trước khi đóng gói bản phát hành trong tương lai, đặt release ID mới và chạy `prepare-site-release.mjs` trên nguồn tích hợp cuối để đồng bộ boot, HTML, service worker và hash runtime. Phải kiểm Preview và dữ liệu theo Gate H.

Nguồn GitHub R4 nhỏ hơn vẫn chưa tương thích với namespace của Site. Không thay toàn bộ Site bằng nguồn đó. Bản vá này được chuyển riêng trên nền Site đang chạy; các hạng mục stat/skill/story/asset chưa được tuyên bố hoàn tất.

Rollback mã bằng revert riêng commit này; không chuyển schema hoặc reset dữ liệu. `main`, Beta, STABLE và Site version 13 không được cập nhật trong lô này.
