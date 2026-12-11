# R15 — Kiểm kê asset từ source bất biến

**SOURCE_SHA:** 79fd8d2fac41928ad40dfb16e0d96020e7af1234. Trạng thái **VERIFIED_LOCAL_INVENTORY_BROWSER_PENDING**. Audit này không sinh ảnh, sửa runtime, ghi save hoặc phát hành.

## Kết quả

- **431 file ảnh runtime:** 377 SVG, 52 WebP và 2 PNG. Hai font WOFF được ghi riêng.
- **3.591 logical bindings** từ 17 catalog thật: 640 binding ảnh và 2.951 binding glyph. Đây không phải 3.591 tranh riêng.
- Từng SVG khớp hash, byte, đường dẫn và ID của manifest gốc; XML 64×64 an toàn, không có tham chiếu ngoài hoặc mã thực thi. ZIP gốc không tải lại trong lần này.
- Toàn bộ **52 WebP và 2 PNG được giải mã pixel cục bộ**. Kích thước khớp descriptor, không có lỗi. Có 46 WebP với manifest sinh ảnh và 29 master được manifest tham chiếu có hash đúng. Sáu WebP kế thừa giữ nguyên nguồn.
- **429 ảnh baseline R11 giữ nguyên byte**, không sửa hoặc xóa. Hai ảnh thêm là Hydra và blackwolfking / Hắc Hùng Bá Chủ đã được duyệt.
- **198 file owner** và 433 file media/font khớp Git SOURCE trước/sau audit. Không có binding thiếu, orphan ID, đường dẫn không an toàn hoặc byte ảnh trùng.

## Catalog

| Loại | ID | Binding ảnh | Binding glyph | File ảnh hiệu lực |
| --- | ---: | ---: | ---: | ---: |
| item | 1257 | 377 | 880 | 377 |
| skill | 600 | 0 | 600 | 0 |
| enemy | 300 | 6 | 294 | 6 |
| area | 55 | 55 | 0 | 13 |
| npc | 200 | 200 | 0 | 21 |
| quest | 550 | 0 | 550 | 0 |
| trial | 110 | 0 | 110 | 0 |
| beast | 44 | 1 | 43 | 1 |
| puppet | 16 | 1 | 15 | 1 |
| formation | 12 | 0 | 12 | 0 |
| artifact | 8 | 0 | 8 | 0 |
| spirit | 5 | 0 | 5 | 0 |
| meridian | 20 | 0 | 20 | 0 |
| stat | 300 | 0 | 300 | 0 |
| scroll | 100 | 0 | 100 | 0 |
| effect | 10 | 0 | 10 | 0 |
| avatar | 4 | 0 | 4 | 0 |

197 NPC dùng portrait vai trò và 42 district dùng ảnh vùng cha là reuse được MASTER_ASSET_PACK.md cho phép. Không ghi chúng thành 197 + 42 asset bắt buộc thiếu. 600 skill dùng 14 glyph thật; trang đầu 18 thẻ/18 SVG và 120 detail probe đều giữ nguyên trạng thái và không gọi save writer. 880 gear mở rộng tiếp tục dùng glyph.

## Những thay đổi sau R11

Focused fighter đã truyền đúng ID. Grid, detail và codex dùng resolver hiện hữu; 300 đối thủ resolve 6 portrait và 294 glyph. UI audio có 3 earcon nguyên bản, mặc định tắt, tối đa 4 voice và gain 0.035. Không có audio file không đồng nghĩa là chưa có UI sound.

Skill VFX có 600 token / 9 nhóm với ngân sách 32/16/0. Breakthrough glow dựa trên receipt, tối đa một hiệu ứng. Các owner và component QA được ghi hash. Audit chỉ đọc export thuần; không mở AudioContext hoặc gọi một lượt browser mới.

## Giới hạn

Actual R15 browser, HTTP, cache, trusted AudioContext và visible VFX còn chờ preview được kiểm soát. Local decode không phải 52 browser downloads; DOM stub fallback không phải kiểm tra 404. Fallback hiện glyph/nền, không thử tải WebP vai trò/vùng cha thứ hai.

Âm thanh chiến đấu R4-19-18 cần event feed ổn định được review. UI click earcon không thay thế tiếng hit/cast bằng cách đoán log text. Không chứng nhận toàn bộ Asset Pack hoàn thành từ coverage binding.

## Bằng chứng

Summary JSON chứa phân loại theo đặc tả và owner hash. Runtime inventory chứa toàn bộ 3.591 binding; decode report chứa từng file pixel/XML/hash/provenance. Hai JSON lớn có bản gzip lossless cho checkpoint; hash byte gốc được giữ trong summary.
