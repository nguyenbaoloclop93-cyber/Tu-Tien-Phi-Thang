# R4 AUTO — bảo vệ vật phẩm yêu thích

BASE_SHA: `d08d1b98f2dfee10eb03e5ad32f8321a53517c23`.
Task: `R4-AUTO-ITEM-PROTECTION`, phạm vi có giới hạn của `R4-17-14` và `R4-15-14`.

## Lỗi đã tái hiện

AUTO Bách Nghệ chỉ kiểm khóa, dự trữ và vật phẩm báu sau khi tạo bản nháp giao dịch. Nó bỏ qua hai nơi lưu cờ yêu thích đang tồn tại: `trades.favorite` và `journey.bagStars`. Với công thức thật `brew_hpPill`, một phút AUTO trừ `herb04_tu_linh` từ 8 xuống 6, tạo một mẻ và chi 2 linh thạch dù vật liệu đã đánh dấu yêu thích. Cả hai kiểu cờ đều tái hiện lỗi trên baseline. Một ca khác xác nhận AUTO mặc định cũng trừ nguyên liệu Cực phẩm(q4)/Hoàn mỹ(q5) từ 8 xuống 6 dù cấu hình chưa có lựa chọn cho phép tiêu phẩm chất quý.

## Thay đổi

Guard trước khi ghi bản nháp AUTO dùng chung `favorite(c,id)` của kho đồ. Nếu bất kỳ stack đầu vào bị tiêu hao mang cờ yêu thích, toàn bộ giao dịch nháp bị bỏ: tiền, phẩm chất, đan văn, MP, escrow, serial, sổ giao dịch và receipt không bị ghi một phần. Thu hoạch hoặc nạp nhiên liệu không tiêu stack yêu thích vẫn chạy theo ngân sách hiện hữu. Trước khi ghi giao dịch, AUTO còn kiểm mức giảm ở từng lô phẩm chất 4/5. Mặc định từ chối khi cần tiêu lô quý; khi đủ phẩm chất 0–3 trong cùng stack, AUTO vẫn dùng lô thường và giữ nguyên lô quý. Người chơi gọi chế tạo thủ công rõ ràng vẫn được dùng nguyên liệu quý theo giao dịch và receipt hiện hữu. Không thêm toggle hoặc field save trong lô này. Các giới hạn khóa, dự trữ, báu vật, công thức và nhịp scheduler được giữ.

Không áp dụng toàn bộ `protectedStack` cho các nguyên liệu công thức: hàm đó còn bảo vệ closure nguyên liệu đan đột phá dành cho những thao tác như bán/phân giải. Áp dụng nguyên closure vào sản xuất AUTO sẽ khóa cả nguyên liệu chế tạo hợp lệ. Phạm vi sửa là cờ yêu thích đã có và bảo vệ lô phẩm chất quý mặc định, theo tiêu chí R4-17-14. Hợp đồng UID trang bị/preset và UI lựa chọn cho phép AUTO dùng lô quý không được tuyên bố hoàn tất bởi lô này.

Save Version 8 và DB3 không đổi; không thêm field, không cấp tài nguyên, không sửa dữ liệu lưu thật. Các cấu hình AUTO đã có tự đọc hai cờ yêu thích hiện hữu.

## Bằng chứng

Chạy với Node v24.24.0 tại working tree tích hợp:

```sh
node --test tests/r4-trade-auto-protection.test.js tests/production.test.js tests/economy.test.js tests/economy-failures.test.js tests/master-pills-economy.test.js
```

Kết quả: **41 PASS, 0 FAIL, 0 SKIPPED**. Có 11 test mới, kiểm craft/order/plant online và offline với cả hai kho cờ yêu thích và cờ khóa. Mỗi ca kiểm toàn bộ giao dịch kinh tế giữ nguyên, vòng save/load, và tháo bảo vệ để xác nhận hành động hợp lệ tiếp tục chạy. Các ca còn lại kiểm budget/reserve, bước thời gian, không lặp debit khi elapsed bằng 0, nạp trận đúng ngân sách không khóa nhầm vật phẩm chỉ đang sở hữu, lô trộn phẩm chất0–3/4/5, atomic reject khi thiếu lô thường, không rò rỉ RNG/serial và receipt chế tạo thủ công dùng lô quý chỉ áp dụng một lần.

Đây là bằng chứng local theo hash file trong `R4_SCOPE_RECONCILIATION.json`. Commit tập trung, CI đúng SHA, browser và release do checkpoint tích hợp ghi. Lô này không chứng nhận hoàn thành toàn bộ R4-17-14/R4-15-14 hoặc toàn bộ backlog.
