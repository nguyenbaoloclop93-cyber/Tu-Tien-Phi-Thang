# Tu Tiên Phi Thăng V0.4.10 — Thiên Cơ Đồng Hành

> Hồ sơ lịch sử của V0.4.10. Quy trình hiện hành nằm trong [Hướng dẫn phát hành một Site](SINGLE_SITE_RELEASE.md).

## Đích phát hành và nguồn

Phát triển tiếp từ Site hiện tại theo yêu cầu ngày 10/12/2026. Giữ URL https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site/ và project `appgprj_6b16d2f442848191a03bbc824679735d`. Mốc Site version 7 là `cfdb7b8867e99b08e02e61bdef3aeb686edddf4d`, checkpoint `d3e9eb483a569e58e06f41eea6ae179d12cf404b`.

Beta đối chiếu là alias thực đang READY tại commit `a69dd2daa50a2fb6d41175583e40cd285f788cd6`, deployment `dpl_2TxbW8q15xcKbtjhcf5Msb4rE8vR`. Bảng chi tiết nằm trong `SITES_BETA_COMPARISON.md`. Không cập nhật GitHub main, Beta hay STABLE trong đợt này.

## Nội dung cập nhật

- Thiên Cơ Tự Vận: 24 tác vụ thật, 6 chiến lược, ưu tiên, hạn mức ngày/nhóm, dự trữ tài nguyên và lý do dừng. Bộ điều phối mặc định tắt.
- Động Phủ Thiên Cơ: 4 công trình tối đa 10 cấp, giới hạn theo cảnh giới, tăng chỉ số và thu hoạch ngày.
- Kỳ ngộ: 6 loại cơ duyên, 3 lựa chọn mỗi ngày, thưởng nhận một lần với RNG độc lập.
- Vấn Đạo Tháp: 100 tầng kết nối chiến đấu thực; biên nhận thắng và thưởng tồn tại an toàn khi hành trang đầy.
- Tu Hành Ký: thống kê ngày/tuần/tháng, tách ngày UTC+7, lịch sử điều phối.
- Đồng hành: thám hiểm 60 phút, nhận thưởng thủ công/tự động, cho ăn linh thú, tiếp năng khôi lỗi; chặn xuất chiến linh thú đang đi.
- Giao diện: năm màn hình mới, ETA tu luyện, bảy nguồn sát thương, sức khỏe bản lưu, thiết lập hiệu năng và chế độ chỉ xem.
- Lưu trữ: schema IndexedDB 3, quyền ghi một tab theo nhân vật, xem trước nhập, bản gốc nguyên văn, xuất envelope, phục hồi theo revision và trang bảo toàn chỉ đọc.
- Tối ưu: gộp render, cache stats trong một lượt hiển thị, giảm lần lưu thụ động; giữ lưu hành động tức thì và khi rời trang. Không tuyên bố phần trăm tăng tốc chưa được đo.

## Những hợp đồng được giữ

Giữ hệ gameplay Site v0.4.9, luật 10% nhân đôi tu luyện theo seed, phần lẻ chính xác, cấp nhỏ miễn phí, tu luyện song song và đột phá trong chiến đấu. Các khả năng mới gọi trực tiếp API Site qua adapter. Không ép bộ chỉ số hoặc tài sản của expansion Beta cũ thay cho hệ đang chạy.

Mã `dist/` là JavaScript ES modules, HTML/CSS được duy trì trực tiếp. `AGENTS.md` ghi quy trình vòng lặp nhỏ: mã → kiểm thử liên quan → preview → commit → cập nhật chính Site. Worker và adapter tài khoản được giữ.

## Chứng cứ kiểm tra

- `npm test`: **210 PASS, 0 FAIL, 0 SKIP**, gồm 9 golden fixture độc lập so với runtime Site 7.
- Build: **665 liên kết nội bộ hợp lệ, 123 tài nguyên đóng gói**; toàn bộ byte và MIME Worker khớp nguồn.
- Worker: 401 chưa xác thực, 200 định danh tổng hợp, phân tách hai tài khoản, root/recovery, 404/405/HEAD; các route QA không nằm trong bản phát hành.
- Trình duyệt Chromium: **9/9 tình huống IndexedDB PASS**, mở nhân vật Site cũ, cập nhật shell r1→r2, tự động nhận nhiệm vụ/đồ giám, ngân sách cập nhật ngay, kỳ ngộ không cộng lại khi reload, tiếp quản quyền giữa hai tab, trận tháp thật và vượt tầng 1.
- Chỉ dùng dữ liệu tổng hợp. Không tuyên bố đã thử thiết bị Android/iOS/Safari vật lý hoặc GitHub CI mới. Xem `SITES_QA_BROWSER.json` và các log `SITES_QA_*`.

Release ID: `0.4.10-site-beta-a69dd2d-r2`.
Runtime SHA-256: `f1d7497242f2974e411e27a99d27b73c477ff938b4a29c3334bc86454f41cc34`.

## Giới hạn chuyển dữ liệu và phục hồi

Bản cập nhật mã không tự di chuyển nhân vật giữa hai tên miền. Fixture Beta cơ bản tạo từ đúng engine nguồn nhập được. Bản lưu nhiều tài sản expansion, ngọc/trang bị riêng hoặc chỉ số không tương thích được báo `IMPORT_INCOMPATIBLE` trước khi ghi. Chưa có bộ chuyển toàn bộ nhân vật Beta phức tạp; không xóa tài sản hoặc giảm chỉ số để ép nhập.

SaveVersion vẫn 8 nhưng IndexedDB lên 3. Không dùng mã Site cũ schema 2 để ghi database đã nâng cấp. Khi cần khắc phục, xuất bản gốc qua trang bảo toàn và triển khai bản sửa tương thích. Mã commit, version và deployment cuối cùng được ghi trong `SITES_CHECKPOINT.json` cùng `SITES_DEPLOYMENT.json` sau khi phát hành thành công.

## Kết quả phát hành

Đã phát hành thành công **Site version 8**, commit `a0152e9540f8ff48bc0857d7293c4ecc60b8815c`, deployment `appgdep_6b1a995e11148191898af1501de74bdc`. Trang đang chạy xác nhận đúng release ID, runtime SHA-256 và 210 kiểm thử của bản đóng gói. Cổng đăng nhập ChatGPT được giữ tại URL hiện tại. Các cập nhật checkpoint sau phát hành chỉ thay tài liệu.
