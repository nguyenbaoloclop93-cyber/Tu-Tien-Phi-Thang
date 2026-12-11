# R14 — glow từ biên nhận đột phá thành công

Task `SITE-BREAKTHROUGH-FX-01` · spec `R4-19-16` · base `dca6981eb817fd35d795ef4a85fac2caff126a3f`.

Dependency `R4-01-07` nay có canonical receipt trong `dao.breakthroughs` từ hai commit `801f0219` và `dca6981e`. Batch trình bày này chỉ đọc receipt đã commit; không sửa engine, ledger, RNG, writer hoặc dữ liệu nhân vật.

## Hành vi

`ui/breakthrough-effects.js` quan sát serial của owner và glow vùng kết quả **Ổn định** trong màn Tu luyện. Một kết quả được phép phát khi receipt mới nhất có `success=true`, `ownerId===c.id`, vị trí `to` đúng với stage/level hiện tại, không có chuẩn bị mới đang thay thế kết quả và serial lớn hơn mốc đã quan sát. Danh tính hiện hữu là cặp owner + ID receipt; không tạo giao dịch, ID thưởng hoặc sự kiện gameplay mới.

Lần mở đầu, đổi nhân vật, chọn lại slot, import, recover, chuyển trang, quyết toán offline, ẩn trang và pagehide đều thiết lập lại baseline. Những lần đột phá cũ không phát bù. Mốc serial không giảm khi nhận snapshot cũ, nên render lặp hoặc old→new snapshot không lặp hiệu ứng. Thất bại, receipt của nhân vật gốc sau import, metadata tương lai/không hợp lệ, kết quả đã ổn định hoặc mục tiêu không nhìn thấy đều không tạo animation.

Khi một commit có nhiều lần auto cùng timestamp, chỉ kết quả cuối đang hiện trong vùng Ổn định được trang trí. Không xếp hàng animation cho các cấp trung gian đã qua. Glow mới thay glow cũ thay vì tăng số node. Đây là giới hạn trình bày; mọi receipt và kết quả gameplay vẫn do owner tu luyện giữ nguyên.

Budget **quality: 1**, **balanced: 1**, **economy: 0** glow, với tối đa một timer. Adaptive balanced dùng viền nhẹ; quality thêm nền sáng dịu. Adaptive economy, tùy chọn giảm chuyển động, OS reduced motion, tab ẩn và paused đều tắt glow. Vùng trang trí được cắt theo viewport, không rộng quá 640 px hoặc cao quá 360 px. CSS chạy 850 ms; timer dọn dẹp sau 950 ms dù animation bị ngắt.

Layer nằm ngoài cây main được patch, `aria-hidden`, `inert` và `pointer-events:none`. Không chèn text, toast, dialog hoặc control mới. Tóm tắt tĩnh chính là kết quả R14 đã có: cấp, chi phí thật, vật phẩm và tu vi còn lại; vẫn đọc được khi animation tắt. Trung tâm thông báo cũ giữ chính sách riêng; module này không gọi hoặc nhân đôi thông báo đó.

## Tích hợp và bằng chứng

App gọi observer sau render/patch và reset tại các ranh giới slot/recovery/offline đã nêu. Thêm một CSS link; root cần regenerate release ID và cache manifest khi đóng gói R14. Batch không tự cập nhật release, push hay publish.

**7 bài mới** dùng receipt từ handler thật, gồm:

- Thành công → đúng một glow; render lặp, stale snapshot, duplicate attempt và ổn định không phát lại hoặc ghi state.
- Initial load/import/foreign owner và thất bại thật không tạo thành công giả.
- Quality/balanced/economy giữ toàn bộ character và RNG giống byte sau mỗi lần thử; summary vẫn hiện tĩnh.
- Motion/OS/hidden/paused/economy/adaptive/route/offline/pagehide không giữ hàng animation để phát bù.
- Nhiều receipt cùng timestamp vẫn bounded; callback hết hạn của nhân vật/lần cũ không xóa glow mới.
- DOM không có, ngoài viewport, lỗi DOM, metadata tương lai và không có save đều fail closed.
- Kích thước được cắt theo viewport; chỉ một timer và việc tăng revision do ổn định không tạo sự kiện mới.

Các bài này chạy engine/controller/renderer thật trong Node với DOM test double. **Không phải chứng nhận browser hoặc đo FPS/layout/CSS thực.** Machine-readable QA ghi hash source và kết quả affected suite. Agent QA tích hợp kiểm tra live IndexedDB receipt → DOM glow, replay, reduced motion, route/reset và 320/375 px trên nhánh R14 riêng. Không dùng kết quả browser R13 để chứng nhận module mới.
