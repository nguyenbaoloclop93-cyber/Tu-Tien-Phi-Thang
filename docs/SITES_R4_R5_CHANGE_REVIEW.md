# Site-compatible R4 — lô5

Ứng viên `0.4.27-site-r4-r5` kế thừa runtime R4 đã giữ Save V8, DB3,
OPT6, story2, mission UTC+7 và preset38 ô. Bản này không thêm trường save.

## Thay đổi gameplay và hình ảnh

1. **Cấu hình Dao trong trận:** năm thao tác slot, unslot, art, first và rule
   dùng battle guard chung của quote/perform. Việc đổi cấu hình bị từ chối
   trước khi ghi dữ liệu; snapshot trận vốn đã được giữ đúng từ trước.
   Focus, favorite, auto-art và thao tác ngoài trận giữ hành vi hiện hữu.
2. **Trang bị và sinh lực/linh lực:** tháo hoặc thay đồ lúc đầy HP/MP dùng
   `normalizeVitals` hiện hữu trên draft trước receipt/commit. HP/MP chỉ bị
   clamp khi vượt sức chứa mới; tăng sức chứa không hồi tài nguyên. Baseline
   tái hiện HP9316 nhưng maxHP9305, làm strict writer từ chối thao tác.
   Không có bằng chứng mất bản lưu đã persist.
3. **Thiên Kiếp Hóa Thân:** ảnh riêng cho ID `ascensionkeeper`, dùng ở màn
   chọn boss và trận thật. Ảnh WebP256×256 nặng18.058 byte, giữ swords glyph
   khi tải/lỗi. Quest `v31.quest.10.03`, catalog và phần thưởng không đổi.
   377 SVG,46 WebP cũ và output của200NPC được giữ nguyên.

## Kiểm tra

- **914/914 Node tests PASS**, không fail, skip, cancel hoặc todo.
- Lint: **279 module**, **1.166 relative import**.
- Build: **1.261 local references**, **614 runtime files**.
- Generated Worker: **8.120 checks PASS**; chạy cục bộ, chưa là production.
- Chromium thực tế: **109/109 PASS** trên source `d0176c8`, runtime bằng
  `64e0767`;613 tệp HTTP đúng hash. Lượt108/109 đầu được giữ; sửa phép đo
  QA để phân biệt khung64×64 và ảnh nội dung62×62, không đổi runtime.
- Đọc chéo R5/R4: **168/168 checks** trên9 save tổng hợp; raw/envelope/import
  giữ nguyên dữ liệu. Không có persistent storage access hoặc production rollback.

Hash, source từng component và test evidence nằm ở
`master-v32/SITE_R4_R5_INTEGRATION_QA.json` cùng thư mục `evidence/`.
Việc đổi test khóa hash toàn `master-art.js` sang golden200NPC nhằm cho phép
thêm enemy art đồng thời giữ nguyên toàn bộ descriptor/HTML của NPC; không
ghi lại manifest lịch sử để che thay đổi.

## Đích phát hành và khôi phục

Chưa cập nhật Site, native main, GitHub main hoặc Beta. Cần làm rõ ngoại lệ
cho đúng Site hiện hữu được registry gọi là STABLE và native configured
main trước save/deploy. R4 tương thích được chuẩn bị làm fallback cho R5;
không tự quay về reader cũ của version13 khi state mới đã được ghi.

R6 Miếu Cổ và nội dung20 nhiệm vụ vùng đầu đang ở worktree độc lập, không
nằm trong lô5. Backlog400, mapping lịch sử, cân bằng dài hạn và toàn bộ
tài nguyên vẫn được theo dõi riêng; lô5 không chứng nhận hoàn tất dự án.
