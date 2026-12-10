# V0.5.0 — bản bảo toàn chỉ đọc và diễn tập cùng origin

## Trạng thái và mục tiêu

Bản build này đưa người chơi tới trang đọc và xuất dữ liệu khi cần tạm dừng gameplay. Nó **không khôi phục chế độ chơi**, không làm engine V0.4.4 đọc được database schema 3 và không tự sửa save mới hơn hoặc bị hỏng. `mode` của manifest luôn là `readonly-recovery`; `gameplay_restored` luôn là `false`.

Đầu ra nằm riêng tại `recovery-dist/`. Mã gameplay trong `dist/` không bị thay entry, đổi schema hoặc viết lại để tạo bản bảo toàn. Chưa có thao tác deploy, đổi alias hay thay STABLE trong nhiệm vụ này.

Thiết kế kế thừa reader và nguyên tắc trong [RECOVERY_OPT_STORAGE.md](RECOVERY_OPT_STORAGE.md). Các import `recovery.js`, `session.js`, `scope.js` và `game/rollback-storage.js` được sao chép nguyên byte; phần build chỉ cung cấp entry riêng, đường dẫn có hash và adapter phục vụ tài nguyên.

## Tạo artifact có thể kiểm tra

Mặc định giữ adapter xác thực Sites hiện hành:

```sh
GITHUB_SHA=<full-source-commit-sha> node scripts/build-recovery.mjs
```

Trong môi trường Vercel hoặc bản đóng gói ngoài CI, nguồn định danh release tương ứng là `VERCEL_GIT_COMMIT_SHA` hoặc `TTPT_SOURCE_COMMIT`. Thứ tự ưu tiên là `GITHUB_SHA`, `VERCEL_GIT_COMMIT_SHA`, `TTPT_SOURCE_COMMIT`; giá trị phải là SHA đủ 40 ký tự. Nếu không được cung cấp, `sourceCommit` là `null`. Builder không lấy Git HEAD cục bộ thay cho SHA release. Một artifact có `sourceCommit: null` dùng để kiểm thử và xem xét; trước deploy phải đóng gói lại bằng SHA thực của source đã qua gate.

Nếu deployment hiện có dùng hợp đồng public Beta tĩnh, người thực hiện phải cung cấp **tệp `access-check.json` hiện có**, không tự tạo scope hay đổi tài khoản:

```sh
TTPT_SOURCE_COMMIT=<full-source-commit-sha> node scripts/build-recovery.mjs \
  --access-contract /absolute/path/to/existing-access-check.json
```

Chế độ này kiểm cấu trúc rồi giữ nguyên byte của tệp được cung cấp. Nó là lựa chọn đóng gói rõ ràng, không phải chế độ mặc định hoặc cách vượt xác thực. Artifact ghi `auth.mode: existing-beta-static-contract` và hash của hợp đồng. Chế độ mặc định ghi `auth.mode: sites-authenticated-adapter`, giữ nguyên nguồn `server/access.js`, trả 401 khi thiếu danh tính đã được provider xác thực và tạo scope bằng adapter hiện có.

Không dùng hợp đồng `000…` của QA để deploy. Fixture đó chỉ nằm trên origin tạm trong kiểm thử. QA kiểm riêng đường đóng gói static rồi xây lại output Sites mặc định trước khi kết thúc.

| Thành phần đầu ra | Mục đích |
| --- | --- |
| `/`, `/index.html`, `/recovery.html` | Cùng một trang chỉ đọc và xuất dữ liệu; không tải `app.js`, `start.js` hoặc engine |
| `/recovery-assets/<hash>/…` | Bộ reader và dependency nguyên byte dưới đường dẫn mới, tránh cache tài nguyên gameplay cũ |
| `/sw.js` | Worker chỉ đọc mạng, không ép chiếm tab đang chạy |
| `/recovery-build.json` | Build mode, SHA nguồn, hash nội dung, hợp đồng xác thực, danh sách file và khả năng tương thích |
| `/recovery-build.sha256` | SHA-256 của manifest để đối chiếu artifact |
| `server/index.js` | Wrapper phục vụ đúng whitelist và adapter xác thực đã chọn |
| `.openai/hosting.json` | Metadata project hiện có được giữ nguyên |

Builder in ra `sourceSha256`, `manifestSha256`, `serverSha256` và `buildId`. Hash manifest không tự bao gồm chính manifest; trường `assetHashCoverage` ghi rõ phạm vi. Không suy ra deployment ID hoặc SHA release từ tên thư mục, local Git HEAD hay build ID.

## Điều gì được giữ nguyên

Reader mở database đang tồn tại mà không truyền số phiên bản và chỉ tạo transaction `readonly`. Nó không import engine, không advance thời gian, không tính thưởng ngoại tuyến, không nhận thưởng tông môn, không chạy migration, không nhận hoặc thu hồi writer lease. Nó không tạo database mới cho một tài khoản chưa có dữ liệu.

Tệp tải xuống giữ envelope, `current`, `backup`, các bản `preserved` và `receipts` của nhân vật. Các trường chưa biết, sách đã có, nhiệm vụ tông môn, công việc đệ tử đang chờ và số lớn dạng chuỗi được xuất nguyên trạng. Metadata xuất được bổ sung ở các trường dành cho export; không ghi ngược vào database. Preferences và leases không nằm trong tệp xuất, nhưng cũng không bị sửa hoặc xóa.

Mọi lần tải danh sách và xuất dữ liệu đều xác minh lại session. Scope và kiểm tra chủ sở hữu kho legacy vẫn dùng mã hiện hành. Việc có reader không cấp quyền đọc dữ liệu của tài khoản khác.

## Service Worker và thao tác trên đúng origin

Trang hiển thị trực tiếp yêu cầu **đóng tất cả các thẻ game và cửa sổ PWA**, sau đó mở lại địa chỉ đã chơi. Recovery worker không gọi `skipWaiting`, `clients.claim`, xóa cache, xóa database hoặc xóa preferences. Một worker mới chờ các client cũ đóng theo vòng đời bình thường của trình duyệt. Worker đang chạy gameplay có thể tiếp tục chạy cho đến khi người chơi đóng tab đó; recovery không thể dừng hoặc bảo đảm không ghi từ một tab gameplay khác vẫn đang mở.

Recovery worker dùng mạng cho tài nguyên và access check, không tạo cache. Khi mất mạng nó trả thông báo cần kết nối, không mở một entry gameplay cũ. Đường dẫn có hash giúp các script recovery không trùng khóa cache script của bản gameplay trước đó.

IndexedDB thuộc origin. Preview khác origin có ích để kiểm tra artifact nhưng không thể nhìn thấy save ở Beta. Khi cần bảo toàn dữ liệu Beta, bản recovery phải được phục vụ từ **đúng project và origin Beta hiện có** với hợp đồng truy cập của deployment đó. Không hạ database về schema 2, thay `saveVersion`, nhập đè một backup cũ hoặc xóa dữ liệu để làm engine cũ chạy lại.

## Trình tự sử dụng khi cần bảo toàn

1. Chốt source SHA thực, artifact hash, mode xác thực, hosting/project, deployment hiện tại và đường quay về bản tương thích. Giữ các source archive và deployment đã biết tốt; không thao tác thử trên save người chơi.
2. Tạo artifact recovery riêng bằng SHA thực và adapter phù hợp. Kiểm manifest cùng checksum; cả ba entry phải là reader, các gameplay entry phải trả 404.
3. Chạy kiểm thử chức năng cùng origin dưới đây trên dữ liệu mô phỏng. Có thể xem Preview để kiểm hình thức và access check; không dùng việc Preview trống làm bằng chứng mất save Beta.
4. Nếu được triển khai theo phạm vi tác vụ đã cho phép, dùng đúng origin Beta, giữ nguyên hợp đồng truy cập. Thông báo người chơi đóng mọi tab game/PWA và tải bản xuất. Ghi deployment ID, URL và source SHA từ kết quả deploy thực; hiện tài liệu này chưa có những định danh đó.
5. Theo dõi access check, ba entry và lỗi trình duyệt. Không yêu cầu người chơi xóa cache hoặc database để sửa một lỗi hợp đồng hay script.
6. Khi bản sửa gameplay tương thích vượt đủ release gate, phục vụ bản đó trên cùng origin. Engine tiếp nhận dữ liệu qua validator và writer lease bình thường. Recovery không chép tiến độ cũ đè vào tiến độ mới và không tự nhận kết quả công việc đang chờ.

## Kiểm thử chức năng hẹp

Lệnh chạy độc lập, dùng Chromium thật:

```sh
CHROME_PATH=/path/to/chromium node qa/v050-recovery-browser.mjs
```

Runner tạo origin HTTP tạm, cài worker của gameplay thực, rồi đổi server tuần tự **game → recovery → gameplay tương thích** mà không đổi origin hoặc hồ sơ trình duyệt. Dữ liệu được tạo riêng cho QA, không phải đo khả năng đạt cảnh giới tự nhiên và không truy cập save người chơi.

Phạm vi kiểm tra:

- Adapter Sites nguyên nguồn, từ chối thiếu danh tính; chế độ static giữ đúng byte của hợp đồng QA được cung cấp và không tự phát sinh scope.
- DB3/save8 có thành viên tông môn NPC và người sáng lập, nhiệm vụ và công việc đệ tử, sách, receipts, preserved, trường chưa biết, slot hỏng và slot phiên bản mới hơn.
- Tải tệp thực qua nút UI; so sánh nguyên envelope và toàn bộ dữ liệu liên quan trước/sau. Chặn và đếm cả **nỗ lực ghi**, yêu cầu version khi mở DB, xóa DB và sửa preferences.
- Worker gameplay đã có cache không trả module gameplay cho entry recovery; worker recovery chờ đóng client, sau đó kích hoạt bình thường; cache cũ không bị recovery xóa.
- Reload recovery, access bị từ chối, tài khoản khác và chủ sở hữu legacy không khớp không làm lộ hoặc sửa dữ liệu.
- DB tương lai schema 7, save/sect phiên bản chưa biết và store thiếu index vẫn xuất nguyên trạng mà không migration.
- Bản gameplay tương thích trở lại sau khi lease cũ hết hạn tự nhiên, giữ công việc đang chờ, sách, dữ liệu chưa biết, receipts và các slot không mở; reload tiếp tục giữ nguyên các giá trị đó.
- Hash gameplay trước/sau giống nhau; artifact builder không sửa nguồn game.

Kết quả máy đọc được nằm ở `qa/results/v050-recovery-browser.json`, gồm trạng thái, Chromium version, hash runtime và driver, manifest/artifact hash, các assertion và audit readonly. Báo cáo này chỉ chứng minh reader và chuyển đổi cùng origin đã được chạy với fixture tương ứng; không thay cho toàn bộ release gate gameplay, benchmark hiệu năng hoặc bằng chứng deploy thực.

## Kết quả lần chạy hiện tại

Diễn tập ngày **10/12/2026** trên Chromium **158.0.8127.0**: **PASS 41 assertion**, không có lỗi JavaScript hoặc dialog từ tên chứa markup. Các audit ghi nhận **0 nỗ lực ghi dữ liệu, 0 thay đổi preferences và 0 xóa database**. Toàn bộ DB3 và DB7 được so sánh trước/sau; forward gameplay và lần reload kế tiếp giữ các dữ liệu đã nêu. Không sửa nguồn gameplay trong khi build hoặc chạy thử.

| Định danh của lần chạy | Giá trị |
| --- | --- |
| Gameplay source SHA-256 | `09efa0d404ed0347987cf6f519c1662ee3674d9219f596a9647033383d783b5c` |
| QA driver SHA-256 | `ebb887fc204b22a765e60e1b1dbad51680ca9128ea87ba0752d6eecc256c8c93` |
| Recovery source SHA-256 | `d49fc3eb00b5aea1ae9a1a94336b5c5664b360c33976a4cc3982447536dface1` |
| Manifest SHA-256 | `93a79a96320a30ca58d88f4059a297921a63ce0b48e6a11ec1406b6ac18f95c0` |
| Server wrapper SHA-256 | `609534faf47c36db16e18b61122d4f0b12b3b46e47be4a4fa66298b4a5208ddb` |
| Auth mode còn lại trong output | `sites-authenticated-adapter` |
| Source commit của artifact địa phương | `null` — chưa cung cấp SHA release từ CI/provider |

Output này là artifact có thể xem xét và tái tạo, chưa phải một deployment. Kết quả chứng minh chuyển đổi với worker gameplay trong candidate đã băm ở trên; không tuyên bố đã thử mọi worker lịch sử trên thiết bị người chơi. Trước khi dùng cho release, đóng gói lại từ source SHA thực và chạy scenario trên chính artifact/source đó. Không có lỗi chức năng còn mở trong phạm vi 41 assertion; release gameplay và benchmark vẫn do các gate riêng quyết định.
