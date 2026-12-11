# Bàn giao R15 — nguồn đã tích hợp, chưa phát hành

**SOURCE_SHA:** `79fd8d2fac41928ad40dfb16e0d96020e7af1234`  
**Release:** `0.4.27-site-r4-r15`  
Nhánh native `development/site-compatible-r4` đã fast-forward đến đúng nguồn này. Native main `89f45f2`, Site chính thức phiên bản13 và các nhánh phát triển đồng thời được đối chiếu trước/sau, giữ nguyên.

## Nội dung đã ghép vào runtime

140 lời văn chính tuyến của bảy chương được tái sử dụng từ nguồn song song đã kiểm toán, giữ nguyên80 lời văn trước đó, gồm bản Thung Lũng của nhánh này. Hiện220 nhiệm vụ chính có lời văn biên tập;550 điều kiện/phần thưởng nhiệm vụ và200 NPC giữ nguyên. Việc này không tự chứng nhận toàn bộ cốt truyện,330 nhiệm vụ phụ hoặc chất lượng toàn200 hội thoại.

Chân dung gấu Hắc Hùng Bá Chủ được gắn đúng ID cũ `blackwolfking`; master gốc và WebP256px16.764byte được kiểm tra hình ảnh/hash. Không tạo lại377SVG. Bộ ảnh runtime có431file:377SVG,52WebP,2PNG;430ảnh trước đó giữ nguyên byte.

Luồng chuẩn bị → thử đột phá → ổn định dùng cùng owner debit/RNG, thêm receipt tùy chọn có giới hạn trong Save8. Đã sửa AUTO selector6 và chênh lệch hiển thị khi có đan chuẩn bị phẩm5 đồng thời với đan phẩm1. Giữ nguyên kiểm tra dự trữ khí của AUTO. Hiệu ứng kỹ năng chỉ theo cast đã commit; hiệu ứng đột phá chỉ theo receipt thành công mới. Load/recovery/offline/đổi route đặt lại baseline, không phát lại lịch sử. Âm thanh giao diện an toàn của R14 được giữ; chưa nhập journal hay âm thanh chiến đấu.

## Bằng chứng đã đạt

- Full Node: **1.288/1.288 PASS**, không fail/skip.
- Lint: **359 module,1.250 import PASS**.
- Build: **1.354 tham chiếu,642file runtime**.
- Worker: **8.484 kiểm tra PASS**,211shell precache/429ảnh tải theo nhu cầu.
- Kiểm kê trên SOURCE: **3.591 mapping**,640liên kết ảnh/2.951glyph;0 đường dẫn thiếu, không an toàn hoặc lệch mapping/hash.
- Decode cục bộ:52WebP+2PNG;377SVG kiểm traXML/an toàn;198owner và29master nguồn được đối chiếu.

Runtime manifest: `3520d5f8a478155e50efa38d8c542fe7f85eddb92d4ba93ef9c80ab03d52988f`. Digest trực tiếp642file: `c23c56437fe3b0f1659299850120e9250f26577024115204077124bbf6041bf5`.

## Gate chưa đạt

Harness143 nhóm chức năng và14 nhóm âm thanh đã chuẩn bị,25 preflight nằm trong full Node. **Chưa chạy browser cho R15** vì khóa Preview và quyền sở hữu phiên chưa được xác định. Không dùng kết quả của nguồn458681 hoặc kết quả R12 để đánh dấu R15 đạt. Hai ca selector6/mixed phẩm5 vẫn là bằng chứng Node; chưa coi thành browser.

CI native chưa được cấu hình. Đang chuẩn bị nhánh GitHub development riêng với toàn bộ source chính xác; chỉ một blob199byte đã có biên nhận tại thời điểm tài liệu này. Lần dựng/chuyển blob lớn bị gián đoạn, chưa có kết quả chắc chắn; chưa tạo commit/refCI và chưa có CI cho nguồn này. CI240208 trên nhánh GitHub khác vẫn là bằng chứng riêng.

Site chính thức vẫn ởv13. Cần giải quyết quyền cập nhật đúng Site vì nó được đăng ký STABLE và xuất bản từ native main đang được bảo vệ. Chưa có câu trả lời ngoại lệ chính xác. Không phát hành Beta/STABLE, không thay Site, không reset dữ liệu.

## Bản dự phòng tương thích

Commit `fe5fee5275e72b349356f3c5f8be91da14fec4d6` đã push vào nhánh native mới `development/site-r15-compatible-fallback`. Bản này giữ10owner quan trọng byte-identical với R15: bộ đọc receipt đã sửa, owner chuẩn, controller ba bước, quote đúng phẩm và guard dự trữ khí/âm thanh giao diện. Chỉ lùi các phần trình bày sau đó. Core có1.226 kiểm thử ở nguồn chức năng đã xác minh; đóng gói mới có8 kiểm tra cache và8.328 kiểm tra Worker đạt,630file. Browser dự phòng chưa chạy.

Không thay bằng reader3d6 chưa sửa hoặc bản trước receipt rồi gọi đó là rollback không mất dữ liệu. Khi rollback trình bày, giữ save đang có và các bản sao lưu; không tự khôi phục snapshot người chơi cũ.

## Tiếp tục

Chỉ mục vẫn IN_PROGRESS với38 delta có bằng chứng;400 mục là kết quả phân loại phạm vi, không phải400 tính năng đã nghiệm thu. R16 đang có component30 nhiệm vụ phụ Thanh Vân Thôn,30 nhiệm vụ phụ Hắc Phong Lâm và producer combat đã sửa AUTO06/07. Các component chưa được coi là bản tích hợp phát hành. Giữ các golden cũ; xác minh đủ60 delta lời văn trước adapter chung, rồi chạy gate trên nguồn R16. Chi tiết từng luồng, CI, blocker và checkpoint nằm trong SOURCE_QA cùng evidence liên quan.
