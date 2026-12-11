# R11 — kiểm kê tài nguyên từ source hiện hành

**SOURCE_SHA:** `8d8a4bb6a5f874facdd50518735f49f93656770a`. Đối chiếu ảnh với R10 `511e9520a653612828849149c8ac1d75f9b44c3f`.

Trạng thái: **VERIFIED_LOCAL_INVENTORY**, còn **P2_UI_GAPS**. Toàn bộ 171 file owner được hash trước/sau và khớp source đã nêu. Các file release metadata và harness do root chuẩn bị không thuộc phạm vi kiểm kê này.

## Kết quả mới

- **3.591 logical bindings** được đọc mới từ catalog và registry trình bày: **638 binding hiển thị ảnh**, **2.953 binding glyph**, 117 descriptor dùng chung và 60 glyph inline. Đây không phải 3.591 tranh gốc.
- **377 SVG**, tổng **550.476 byte**: từng ID, path và hash khớp manifest nguồn đã bảo toàn. Đủ 377 mapping chính xác, XML 64 × 64 và tham chiếu nội bộ hợp lệ. Không phát hiện script, event handler, external image/URL hoặc fragment thiếu. ZIP gốc không được tải lại trong audit này; hash ZIP được giữ dưới dạng provenance, không gán thành một lần kiểm ZIP mới.
- **50 WebP**, tổng **2.981.734 byte**, cùng hai PNG PWA đều được giải mã toàn bộ pixel cục bộ. Kích thước/hash của 44 WebP đã sinh khớp manifest; 27 master nguồn đều tồn tại và khớp hash. Sáu WebP kế thừa giữ nguyên, không tự cấp lại giấy phép hoặc nguồn sáng tác.
- So với R10: **429 file ảnh giữ nguyên byte**, không thêm, sửa hoặc xóa. Không phát hiện byte trùng, đường dẫn nguy hiểm, ID catalog thiếu hoặc glyph không tồn tại. Hai font WOFF, tổng 151.512 byte, được ghi riêng.
- Skill list/detail dùng 14 glyph hiện có: trang đầu **18 thẻ/18 SVG**; 120 mẫu chi tiết được đọc mới, không mutation hoặc save write. Toàn bộ 600 ID giữ nguyên; 470 ID nằm trong chủ thể hiện chọn được, 130 ID khác giữ điều kiện khóa.

## Phân bố theo catalog

| Loại | ID | Binding ảnh | Binding glyph | File ảnh hiệu lực |
| --- | ---: | ---: | ---: | ---: |
| Vật phẩm/trang bị | 1.257 | 377 | 880 | 377 |
| Kỹ năng | 600 | 0 | 600 | 0 |
| Đối thủ | 300 | 4 | 296 | 4 |
| Khu vực | 55 | 55 | 0 | 13 |
| NPC | 200 | 200 | 0 | 21 |
| Nhiệm vụ | 550 | 0 | 550 | 0 |
| Thử thách | 110 | 0 | 110 | 0 |
| Linh thú | 44 | 1 | 43 | 1 |
| Khôi lỗi | 16 | 1 | 15 | 1 |
| Trận pháp | 12 | 0 | 12 | 0 |
| Pháp bảo | 8 | 0 | 8 | 0 |
| Chiến linh | 5 | 0 | 5 | 0 |
| Kinh mạch | 20 | 0 | 20 | 0 |
| Định nghĩa chỉ số | 300 | 0 | 300 | 0 |
| Tàn quyển | 100 | 0 | 100 | 0 |
| Hiệu ứng trạng thái | 10 | 0 | 10 | 0 |
| Avatar | 4 | 0 | 4 | 0 |

**197 NPC dùng 18 portrait vai trò** và **42 district dùng ảnh vùng cha** là cách dùng chung được tài liệu Master Asset Pack cho phép. Không suy ra phải tạo thêm 197 + 42 ảnh. Ba NPC riêng và hai district riêng được đếm tách biệt. 880 gear mở rộng dùng glyph và vẫn có fallback hợp lệ.

Ảnh lỗi để lộ glyph hoặc nền trung tính; renderer không tự thử tải một WebP vai trò/vùng cha khác. Kiểm lifecycle bằng DOM stub đã đạt, nhưng không được gọi đó là kiểm 404 thật. Các bảng nghề có tám công cụ, tám đan lô và cấu hình lửa được ghi riêng: chúng là owner cho text/control, không phải các URL hình ảnh bị thiếu. Không cộng trùng recipe/product vào số thực thể duy nhất.

## Hai batch kế tiếp có bằng chứng cụ thể

1. **SITE-ENEMY-ART-IDENTITY-01.** Trận tạo bằng `startBattle` với `ascensionkeeper` và một quái; controller `masterFocus:1` chọn `altar_normal_6` — Lang Kiếp Lôi. Fighter đổi tên đúng nhưng còn ảnh của `ascensionkeeper`. Cần truyền đúng ID đối thủ được focus, đồng thời dùng bốn boss portrait sẵn có ở Master enemy detail/grid. Cả bốn detail hiện có 0 image. Giữ fallback cùng boss, phase/target/actions và bố cục tối đa 20 đối thủ.
2. **SITE-CODEX-ENTITY-ART-01.** Codex hiện chỉ dùng ảnh item cho gear/goods. Bốn portrait boss và hai portrait `bt_ex_0`/`pp_01` đã có, nhưng sáu dialog chưa dùng chúng. Có thể nối đúng category → kind qua resolver hiện hữu, giữ khung phẩm, chữ, badge, claim và source controls. Không cần imagegen.

Probe dùng nhân vật tổng hợp hợp lệ, handler/controller thật và `readSave` trước/sau. Render đều thuần; không truy cập dữ liệu người chơi. Chi tiết và hash HTML có trong `R11_UI_ASSET_GAPS.json`.

## Phạm vi chưa chứng nhận

Mười status chip có glyph, màu và reduced motion. Chưa chứng nhận hệ FX kỹ năng với ngân sách ≤32 particle, hoặc animation đột phá đúng một lần theo receipt thành công. Không có file audio hiện hữu; audit không chứng nhận mixer, mute hoặc gesture. Đây là phần còn lại, không phải lỗi của bộ 377 SVG.

Decode 50 WebP ở đây là **local full-pixel decode**. Browser/mobile/HTTP/cache của R11 do release lane xác minh trên SOURCE cuối. R10 browser 123 PASS chỉ thuộc `511e952`, dù byte ảnh được chứng minh giữ nguyên. Audit này không sinh asset, sửa runtime, publish hoặc tuyên bố Asset Pack hoàn tất toàn diện.

## Bằng chứng

- `R11_ASSET_ACCEPTANCE_SUMMARY.json`: counts, phân loại nghiệm thu, source hashes và task kế tiếp.
- `R11_RUNTIME_ASSET_INVENTORY.json`: toàn bộ 3.591 binding, 171 owner và 429 ảnh giữ nguyên.
- `R11_ASSET_DECODE_SAFETY.json`: từng WebP, PNG và SVG; decoder, kích thước, hash và provenance.
- Hai JSON lớn có bản `.gz` giải nén thành đúng byte gốc để checkpoint gọn. Đây là cùng bằng chứng, không phải audit mới.
