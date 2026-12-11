# R21 — Giá trị bán phần dư trong kho

## Phạm vi và nguồn

Lô này thực hiện **R4-15-16 — Giá trị kho đồ**, dùng giá do **R4-15-03** và chủ sở hữu thương hội hiện hữu cung cấp. BASE là `15ff5b16cb0ed98dada6617830829379fdfa58fd`. Hai bản ghi đặc tả hiện hành đã được đọc và giữ nguyên trong `evidence/r21-inventory-value/SPEC_ENTRIES.json`; SHA256 của registry 400 bản ghi là `285d552ffc3d60fe9fa85d6e81b8900c8bc49a8c1d5cedb076139690e60d7efe`. Lô này không phải một lần xét lại cả 400 đặc tả.

Sổ thu chi trước đây nhân lượng hàng với `GOODS.price`, tức giá tham chiếu, rồi ghi là giá bán tồn kho. Ba kiểm thử trên BASE đều thất bại đúng điều kiện: bảy đan dược hiện **21 LT** trong khi báo giá được chọn trả **7 LT**; đánh dấu yêu thích vẫn hiện **21 LT** dù phần có thể bán bằng **0**; giữ lại năm trong bảy đơn vị vẫn hiện **21 LT** trong khi phần dư có giá **2 LT**. `BEFORE_CONTRACT.json` và fixture nén giữ dữ liệu trước sửa. Luồng độc lập còn xác minh một trường hợp ngược chiều: mười Viêm Tâm Thảo hiện 90 LT nhưng giao dịch chuẩn trả 240 LT.

## Hành vi được tích hợp

`inventorySaleEstimate(c, selectedGuild)` là dữ liệu suy ra, không được lưu vào nhân vật. Sổ thu chi hiển thị **Ước giá bán phần dư**, tên thương hội được chọn và thời gian còn lại trong chu kỳ báo giá tính theo đồng hồ nghề nghiệp hiện hữu.

Phạm vi là vật phẩm xếp chồng trong `inventory`, dùng cùng bảo vệ và phần dư của `cappedTradeQuote` khi bán. Thương hội chưa mở hoặc lựa chọn không còn hợp lệ dùng hội đầu tiên đủ điều kiện, giống màn hình giao thương. Vật phẩm không cần xuất hiện trong danh sách hội đang bán để có thể được hội thu mua.

Giá trị được tính theo các bước sau:

1. Loại số lượng không an toàn; giữ nguyên dữ liệu gốc và báo số loại chưa thể định giá.
2. Tách ID chưa biết khỏi vật phẩm đã biết nhưng không có báo giá thương hội ở cảnh giới hiện tại.
3. Kiểm tra phân bố phẩm chất và đan văn; dữ liệu không hợp lệ không được sửa hoặc định giá.
4. Dùng nguyên `protectedStack` để loại các khóa, yêu thích, vật tư tiến cảnh và các nhóm được chủ sở hữu này bảo vệ.
5. Dùng nguyên `resourcePolicy` cho dự trữ chung, OPT và quỹ có tên. Phần bán lấy hàng chưa ghi phẩm trước, tiếp theo phẩm 0 đến 5, giống `saleTotal` và `take`. Phần dự trữ còn ở cuối thứ tự đó; không chia đều dự trữ theo phẩm.
6. Nhân số lượng của từng lô với giá đơn vị đã làm tròn của báo giá hiện tại; cộng bằng `BigInt`. Trích xuất `saleUnitPrice` trong `market.js` chỉ gom đúng biểu thức làm tròn đang có.

Các lượng bị loại **bảo vệ / dự trữ / chưa thể giao thương / không rõ vật phẩm** được hiển thị riêng. Số lượng hợp lệ thuộc các nhóm loại trừ không chồng nhau. Một loại hàng có thể có phần dư được tính và phần dự trữ riêng; vì vậy không cộng số *loại* của hai nhóm để suy ra số ID duy nhất. Số lượng sai định dạng được báo bằng số loại chưa định lượng, không ép kiểu thành số.

Đây là ảnh chụp báo giá hiện tại cho toàn bộ phần dư, không phải lệnh bán tất cả hoặc cam kết tổng tiền sau nhiều giao dịch. Mỗi giao dịch chuẩn vẫn có giới hạn **1–20** và kiểm tra kỳ báo giá, revision, receipt như trước. Chính sách tự động bảo vệ phẩm 4/5 không được thêm vào phạm vi bán thủ công này. Bán thủ công trực tiếp vẫn có hành vi hiện hữu, kể cả việc không áp dụng dự trữ của giao dịch mục tiêu.

## Bảo toàn

Không đổi saveVersion 8, DB3, ID, schema, số dư, RNG, đồng hồ, vật phẩm, phẩm chất, đan văn, dự trữ, nhật ký, receipt, revision, giao dịch mua/bán hay tự động hóa. Trang bị và ký quỹ không nằm trong ước tính mới. `economicAssetValue` và giá trị sổ sách dùng trong thử thách vốn giữ nguyên mã nguồn và hợp đồng.

Reader hiện hữu chấp nhận lượng trade-good an toàn đến `Number.MAX_SAFE_INTEGER`, gồm cả tồn kho cũ 1.000.000.000. Lô này giữ phạm vi đọc đó; không tăng giới hạn tạo vật phẩm của `give`. Tổng giá và tổng số lượng có thể vượt giới hạn số nguyên an toàn nhưng vẫn chính xác nhờ `BigInt`. Unknown positive inventory trên bản Site không mang nhãn Beta được reader giữ lại; phần hiển thị mới cũng giữ nguyên và không tự đặt giá. Quy tắc nhập Beta hiện hữu không thay đổi.

## Bằng chứng đã thực thi

- Ba phản ví dụ trước sửa: **0 PASS / 3 FAIL**, giữ bằng chứng và input nguyên gốc.
- Fixture trước sửa: **2.724 báo giá** của 227 mục catalog × sáu hội × hai kỳ, **19.068 giá đơn vị** gồm chưa ghi phẩm và phẩm 0–5, **84 giao dịch thực qua owner** với toàn bộ before/after character.
- Kiểm thử mới cuối cùng: **26/26 PASS**, không bỏ qua.
- Bộ kiểm thử liên quan gồm 11 tệp: **152/152 PASS**, không bỏ qua; có giao dịch, tài nguyên, kinh tế, bảo vệ AUTO, hàng đợi và các route UI cũ.
- Lint: **451 module JavaScript**, **1.289 relative imports**, PASS.
- `git diff --check`: PASS.

Lần chạy candidate đầu tiên **25 PASS / 1 FAIL** được giữ riêng. Lỗi kiểm thử là giả định unknown ID phải bị reader từ chối; probe thực chứng minh reader Site giữ nguyên unknown inventory. Assertion đã được sửa thành kiểm tra giữ nguyên toàn bộ dữ liệu. Không sửa reader. Trong lúc hoàn thiện, validator của module mới cũng được giữ chặt với phẩm chất `null`, giá catalog không hợp lệ và reserve không phải số nguyên an toàn.

Các giao dịch kiểm thử sử dụng nhân vật tổng hợp và clone trong Node. Không có dữ liệu người chơi, IndexedDB thật, browser, Preview hoặc phát hành trong lô này. Các phép render là HTML thuần; chưa có bằng chứng bố cục mobile hoặc thao tác DOM thật cho phần mới.

## Tích hợp tiếp theo

Chủ sở hữu tích hợp cần chạy gate toàn bộ nguồn trên SHA sau hợp nhất, tạo lại manifest/cache/Worker để đưa module mới vào gói, rồi bổ sung kiểm tra browser cho `[data-inventory-sale-estimate]`. Source gate phải ràng buộc đúng SHA, hash harness và namespace QA mới. Lô này không tự push, khởi động Preview hoặc cập nhật Site.

Chi tiết nguồn, file hash, lệnh và giới hạn nằm trong `SITE_INVENTORY_VALUE_R21_QA.json`. Raw TAP/log chỉ giữ tại workspace QA; các kết quả cấu trúc và hash được lưu trong commit.
