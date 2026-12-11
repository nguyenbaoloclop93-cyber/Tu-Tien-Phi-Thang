# Đóng năm gói Phàm Giới từ một commit

## Mục đích và đầu vào

`scripts/package-five-packages.mjs` tạo năm ZIP thành phần A–E và một ZIP toàn nguồn từ **cùng một commit Git thực**. Script hoạt động độc lập với deploy helper: không build, không sửa checkout, không commit, không push và không gọi Sites. Nguồn duy nhất là các blob thuộc commit đã chọn; thay đổi chưa commit và file untracked không được đưa vào gói.

Manifest phải được commit tại `docs/PHAM_GIOI_R3_FIVE_PACKAGES.json`. Script đọc manifest từ commit đó, không đọc bản manifest trong working tree.

| Trường | Hợp đồng |
|---|---|
| `release_id` | Chuỗi dùng trong tên artifact; chữ, số, dấu chấm và gạch ngang |
| `application_version` | Phiên bản dạng `x.y.z`, có thể có hậu tố prerelease/build |
| `baseline_commit` | SHA40 của commit nền, phải là tổ tiên của commit được đóng gói |
| `packages` | Chính xác năm phần tử, ID A–E không lặp |
| `packages[].name`, `description` | Tên và mô tả có nội dung |
| `packages[].ids` | ID roadmap dạng ba chữ số trong 001–300; toàn manifest đúng65 ID duy nhất |
| `packages[].requires` | Danh sách ID A–E, không lặp và không tự phụ thuộc |
| `packages[].files` | Danh sách đường dẫn POSIX chính xác đến file đã commit; không dùng thư mục hoặc glob |

Một file tích hợp chung có thể xuất hiện trong nhiều gói nếu manifest khai báo như vậy. ID roadmap chỉ thuộc một gói. Phụ thuộc được ghi nguyên vào metadata; script không tự phát minh hoặc giải quyết thứ tự cài đặt giữa các thành phần.

## Chạy đóng gói

Yêu cầu Git, Node.js hỗ trợ ES modules và Python3 có `zipfile` chuẩn. Không cài thêm dependency. Chạy từ checkout, sau khi mã nguồn, manifest và tài liệu phát hành đã được commit:

```bash
node scripts/package-five-packages.mjs --output-dir /absolute/path/pham-gioi-packages
```

Mặc định chọn `HEAD`. Để chọn chính xác commit đã kiểm thử:

```bash
node scripts/package-five-packages.mjs --output-dir /absolute/path/pham-gioi-packages --commit <SHA40>
```

Thay `<SHA40>` bằng đủ40 ký tự hexadecimal. Script từ chối branch/tag/short SHA tại tham số `--commit`. Dùng `--help` để xem cú pháp.

Thư mục đầu ra phải là đường dẫn tuyệt đối nằm ngoài checkout, kể cả sau khi giải quyết symlink của thư mục cha. Artifact đã có cùng tên không bị ghi đè: dùng một thư mục mới cho lần đóng tiếp theo. Script chuẩn bị ZIP trong thư mục tạm thuộc đầu ra, chỉ đưa kết quả ra sau khi tất cả phép kiểm tra hoàn tất; lỗi có bắt được sẽ xóa file tạm và artifact vừa tạo của lần chạy đó.

## Kết quả

Với release `R`, thư mục đầu ra có đúng tám artifact mới:

| Artifact | Nội dung |
|---|---|
| `R-package-A.zip` đến `R-package-E.zip` | File của từng gói từ blob commit, thêm `PACKAGE.json` và `README.md` |
| `R-source.zip` | Toàn bộ file thường được phép của cùng commit, tạo bằng `git archive`; prefix `R-source/` |
| `ARTIFACTS.json` | Release, phiên bản, commit, baseline, hash manifest nguồn, ID/phụ thuộc từng gói, tên/kích thước/SHA-256 của sáu ZIP và danh sách file bị loại |
| `SHA256SUMS` | SHA-256 của sáu ZIP và `ARTIFACTS.json` |

`PACKAGE.json` trong mỗi ZIP ghi rõ `standalone_deploy:false`, commit, baseline, ID, dependencies và từng file với mode, SHA blob Git, số byte, SHA-256. `README.md` giải thích đây là **thành phần của bản ghép A–E, chưa phải gói deploy riêng**. Năm ZIP nhỏ giúp chuyển giao, đối chiếu hoặc phân công; bản toàn nguồn là đầu vào để kiểm thử/build và tiến hành quy trình phát hành Site đã được duyệt.

Hai file metadata được tạo khi đóng gói. Các file nguồn trong ZIP thành phần giữ nguyên byte từ blob Git. Timestamp ZIP thành phần lấy từ commit, không dùng mtime của working tree. Script không ghi SHA giả vào tài liệu: kết quả cuối cùng phải lấy từ stdout và `ARTIFACTS.json` của lần chạy trên commit phát hành thật.

## Kiểm tra và loại trừ

Script xác minh:

- Đủ A–E, đúng65 ID và không trùng ID; đường dẫn không tuyệt đối, không `..`, không dấu gạch chéo ngược hoặc ký tự điều khiển.
- Mỗi file trong manifest tồn tại dưới dạng blob file thường của commit; không đóng symlink, submodule hoặc một thư mục bằng cách ngầm đệ quy.
- Commit nền tồn tại và nằm trong lịch sử commit được chọn.
- Không lấy `node_modules`, thư mục môi trường/cache, file `.env`/credentials/private key, trạng thái QA/tài khoản hoặc helper QA trong `dist` theo các mẫu loại trừ của script. Nếu manifest yêu cầu trực tiếp file bị loại, đóng gói dừng với tên đường dẫn và lý do.
- Không đọc dữ liệu trình duyệt, tài khoản QA, tài khoản người chơi hoặc file bí mật từ máy. Script chỉ đọc blob Git đã chọn; phát hiện mẫu private key/token GitHub rõ ràng trong blob nguồn thì dừng trước khi tạo ZIP và không in nội dung bí mật.
- ZIP toàn nguồn không có file ngoài allowlist, không có entry trùng và byte từng file khớp SHA-256 blob gốc. `export-ignore` hoặc `export-subst` làm thiếu/đổi byte sẽ khiến phép kiểm này thất bại; script không bỏ qua bằng cách lấy file working tree.

Danh sách file bị loại khỏi toàn nguồn nằm trong `excluded_committed_files`. Quy tắc lọc là một hợp đồng đường dẫn cùng kiểm tra một số dạng khóa phổ biến, không thay việc giữ bí mật ra khỏi lịch sử Git. Không đóng database, bản xuất nhân vật hoặc tài khoản QA vào commit nguồn.

Kiểm tra bộ artifact trong chính thư mục đầu ra:

```bash
sha256sum -c SHA256SUMS
```

`ARTIFACTS.json` không tự chứa hash của chính nó để tránh vòng lặp; hash của nó nằm trong `SHA256SUMS`. File checksum cũng không tự hash.

## Smoke bằng fixture riêng

Smoke của script dùng một Git repository tạm ngoài checkout: tạo commit nền, manifest A–E với65 ID và các blob mẫu, sau đó thay file working tree để xác minh ZIP vẫn lấy bản đã commit. Đọc lại ZIP và kiểm hash từng file, metadata, nguồn toàn phần và checksum; kiểm các trường hợp thiếu manifest/file, traversal, ID trùng, đường dẫn credentials/symlink, đầu ra trong kho và không ghi đè artifact.

SHA của fixture chỉ chứng minh cơ chế đóng gói, không phải SHA phát hành game. Phiên bản và checksum cuối cùng chỉ được ghi nhận sau khi root chạy script trên commit phát hành thực đã được kiểm thử.
