# R13 — hiệu ứng kỹ năng từ lượt thi triển đã lưu

Task: `SITE-SKILL-FX-01` · spec `R4-19-15` · base `0f146fd28c549493a5b3a6b142d186f956a7ce1d`.

## Nguồn sự kiện và phạm vi

`dist/game/site-master/skill-combat.js` tăng `battle.masterRuntime.casts[skillId]` sau khi engine thực sự thi triển kỹ năng. `battle.receipt` do `startBattle` tạo, giữ danh tính trận. UI quan sát hai dữ liệu đã commit này; không gọi engine, RNG, writer, damage handler hoặc cấp phần thưởng. Không phân tích văn bản chiến đấu thành sự kiện.

`ui/skill-effects.js` ánh xạ 600 ID Master hiện hữu sang chín token trang trí theo hợp đồng effect/category thật. Các đốm sáng/đường/ring xuất hiện ngắn tại giữa vùng đấu. Counter không chứa actor/target nên renderer không gán FX vào một chủ thể suy đoán. Passive/talent không có cast counter thì không tạo lượt FX. Các đòn fallback legacy chỉ có text/cooldown, không có counter chuẩn, vẫn giữ glyph và chữ hiện hữu; batch này không chứng nhận animation riêng cho chúng.

Budget tổng node đang hiện: quality **32**, balanced **16**, economy **0**; adaptive economy, giảm chuyển động của hệ điều hành, tùy chọn giảm chuyển động, tab ẩn và dừng hiển thị đều tắt particle. Mỗi cast có 8 hoặc 4 particle; quá ngân sách thì bỏ phần trang trí dư ngay, không dồn hàng để phát lại. Chế độ balanced từ adaptive cũng hạ quality xuống 16. Khi motion tắt, văn bản chiến đấu và chip trạng thái sẵn có vẫn cung cấp kết quả.

Mở lại trận, đổi trang/nhân vật, phục hồi hoặc quyết toán offline thiết lập baseline mới. Các counter cũ không phát lại. Cùng receipt có high-water theo skill ID nên snapshot cũ rồi snapshot mới lại không lặp FX. Overlay nằm ngoài cây main bị patch; callback hết hạn chỉ xóa node. Đóng/đổi trang xóa ngay node và timer. DOM exception của phần trang trí được bỏ qua mà không đổi kết quả giao dịch.

## R4-19-16 chưa đủ dependency

Không triển khai hiệu ứng đột phá bằng receipt giả. `engine.breakthrough` trả boolean. `pham-gioi/cultivation-records.js` ghi observation tùy chọn gồm thời điểm, cấp trước, thành công và vật tư; không có immutable receipt/serial. `settleSlot` trả revision của lần ghi, nhưng không cấp `operationId` cho từng đột phá; nhiều đột phá tự động có thể cùng một lần ghi. Do đó revision, timestamp, text hay số cấp không được gắn nhãn canonical breakthrough receipt.

Trạng thái `R4-19-16`: **BLOCKED_MISSING_CANONICAL_BREAKTHROUGH_RECEIPT**. Thông báo đột phá hiện hữu giữ nguyên; không thêm popup và không sửa save chỉ để phục vụ FX.

## Kiểm chứng

- **7/7** bài mới: cast thật, hash toàn bộ state/RNG, replay/stale snapshot, 600 mapping, thay trang/nhân vật, hidden/pause/motion/economy, reset offline, budget và callback đã hủy.
- **33/33** bài ảnh hưởng (gồm bảy bài mới): Master skill runtime, enemy art identity, Master combat, turns và UI assistance.
- So sánh mỗi event từ engine và roundtrip `readSave` giữa quality/balanced/economy cho state giống byte; budget thực sự bão hòa tại **32/16/0 node** trong DOM test double.
- Lint: **317 module, 1.203 relative import**; build: **1.288 local reference, 625 file**; `git diff --check` đạt.

Đây là Node với engine thật và DOM test double; **browser CSS/animation/pixel/mobile/PWA vẫn PENDING**. Không gọi số node trong test double là đo hiệu năng trình duyệt. Root tích hợp cần chạy 320/375 px, motion preference, hide/resume, đổi route/nhân vật, paused feed và kiểm node thực tế không vượt 32; xác nhận không có overflow hay control bị che.

## Tích hợp

Runtime chỉ thêm module/CSS, link CSS và sáu dòng hook trong app. Không sửa `dist/game`, catalog ID, Save V8, DB3, R17, 377 SVG, audio hoặc cốt truyện. Root cần regenerate release ID/SW manifest và chạy browser trên source cuối; batch không tự push/publish và không chứng nhận toàn bộ R4 hoàn tất.
