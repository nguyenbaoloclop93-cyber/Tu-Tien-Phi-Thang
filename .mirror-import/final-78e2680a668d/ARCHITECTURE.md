# Kiến trúc thực thi · V0.2.0

## V0.4 · Định danh, nghề và thương hội

Sites cấp danh tính cho server/access.js. dist/start.js xác minh khi mở mới. scope.js chọn kho theo tài khoản và giữ tên cũ cho chủ RC3. saveVersion 4 giữ nguyên IndexedDB v2. editSlot ghi bản chính, dự phòng và bản gốc trong cùng một giao dịch. Trạng thái nghề nằm trong character.trades. commands.js kiểm mã giao dịch và revision trước khi áp dụng bản sao. time.js nối hoạt động nghề vào đồng hồ mô phỏng hiện có. scripts/build.mjs đóng gói giao diện cùng bộ kiểm tra danh tính vào Worker.

## Kiểm soát truy cập RC2

Cổng ChatGPT của Sites bảo vệ toàn bộ nguồn tĩnh của Site riêng, gồm access-check.json. start.js chỉ tải app.js và mở IndexedDB sau khi yêu cầu mới qua mạng nhận đúng phản hồi từ nguồn được bảo vệ. Mã JSON là dấu hiệu định dạng và không phải thông tin đăng nhập. Triển khai tĩnh này dựa vào chính sách riêng hiện tại của Sites. Worker chỉ lưu các tài nguyên nằm trong danh sách cho phép. Tài liệu mở game, kiểm tra quyền và đường dẫn đăng nhập/đăng xuất đi qua mạng. Phiên đang mở vẫn xử lý gameplay cục bộ khi mất kết nối.

Nút Lưu và đăng xuất đợi giao dịch IndexedDB hoàn tất. Trình duyệt ghi hành động trong lúc chơi, bổ sung lần lưu khi ẩn, đóng hoặc đóng băng trang và tính tiến trình từ mốc ghi cuối cùng ở lần mở sau. Trình duyệt giữ kho nhân vật theo thiết bị, tại cùng origin.

## V0.3 · dữ liệu và mô phỏng tu đạo

dao-config.js, scrolls.js, arts.js và traits.js giữ ID danh mục lâu dài. dao-state.js khởi tạo phần mở rộng theo từng nhân vật. dao-rules.js tính độ tương thích, nguồn cộng và điều kiện. dao-play.js báo trước điều kiện/giá và kiểm lại khi thực thi. dao-time.js xử lý đồng hồ bế quan, ngộ đạo và giới hạn tự động. stats.js gộp nền, trang bị, hệ số theo nhóm rồi áp trần. combat.js chụp bộ kỹ năng tại thời điểm xuất chiến. validate-dao.js kiểm dữ liệu ô lưu và trận đang đánh.

Trận V0.2 thiếu daoCombat chạy tiếp bằng mô hình cũ. Các hoạt động mới chỉ tác động tới trận mới. Cây, công pháp và trang bị tham chiếu ID ổn định. Các lựa chọn mới thêm trong cùng lược đồ đều có mặc định tương thích. Archive của worker chỉ chứa giao diện, độc lập với dữ liệu nhân vật. Không có phụ thuộc npm ở runtime.

Game chơi đơn trên trình duyệt. JavaScript ES modules, HTML, CSS, IndexedDB và Service Worker. Phông, ảnh, biểu tượng và dữ liệu đều đi cùng bản phát hành. Không có bước biên dịch hoặc dịch vụ tài khoản. Mã chạy nằm trong dist.

| Thành phần | Trách nhiệm |
|---|---|
| index.html, app.js | Khởi động, điều hướng theo hash, hàng đợi thao tác, cập nhật từng phần giao diện, quản lý hộp thoại và đồng hồ quan sát |
| ui/views.js, ui/icons.js | Khung điều hướng, tạo/chọn nhân vật, bảng thông tin, tu luyện, cảnh giới, nhật ký và cài đặt |
| ui/adventure-views.js, ui/adventure-actions.js | Bản đồ, chiến đấu, túi, thương nhân, trang bị, thành tựu. Nhận thao tác, xác nhận số lượng và danh sách trước khi thay đổi dữ liệu |
| game/data.js | 41 bậc Phàm Giới, căn cơ, xuất thân, độ khó, giới hạn thời gian và tiền tệ |
| game/world.js, game/items.js | Danh mục vùng, quái, boss, bảng rơi, mẫu trang bị và vật phẩm. Mọi quan hệ dùng ID ổn định |
| game/adventure.js | Hệ số chiến đấu, kỹ năng, hiệu ứng, chiến thuật, thành tựu và trạng thái mặc định của journey |
| game/stats.js, game/equipment.js | Tính chỉ số từ căn cơ và trang bị đang mặc. Quản lý cá thể, giá mua bán, cường hóa, khóa, phân giải và pháp bảo |
| game/engine.js | Nhân vật, tu luyện, đột phá, điều phối khoảng thời gian và đường chạy tương thích của trận Khởi Nguyên |
| game/combat.js | Lượt hai bên, hồi chiêu, boss hai giai đoạn, bảng rơi, hồi phục và phiên săn |
| game/storage.js, game/validate-adventure.js | Kiểm tra định dạng và tham chiếu, migration tuần tự, giao dịch IndexedDB, khôi phục, xuất/nhập |
| sw.js, manifest.webmanifest, assets | Bộ cache offline, thông tin cài đặt, biểu tượng, phông và tranh. Nhận worker mới sau khi đóng các tab đang dùng bản cũ |
| tests, docs/prompts | Kiểm thử logic, fixture phiên bản cũ và bài thử tích hợp trình duyệt. Prompt của từng giai đoạn được lưu riêng |

## Luồng chơi và thời gian

Thao tác giao diện → hàng đợi của tab → giao dịch đọc/ghi IndexedDB → đọc bản mới nhất → kiểm tra lược đồ → advance tới thời gian hiện tại → thực hiện thao tác → kiểm tra lại → ghi bản chính và dự phòng → hiển thị. Những tab khác cũng dùng giao dịch readwrite trên cùng kho. Đóng tab bất ngờ trước khi commit sẽ giữ giao dịch đã hoàn tất trước đó.

lastAt là mốc đã hạch toán. advance bỏ qua mốc đã xử lý, giới hạn thời gian vắng mặt theo độ khó. Tu luyện ngoại tuyến có hiệu suất mặc định 80%, trần mặc định 8 giờ. Khi đang săn, vòng lặp nhảy đến sự kiện kế tiếp của trận, hồi phục hoặc tìm đối thủ. Bắt đầu chiến đấu mới sẽ ngừng tĩnh tọa. Rút lui, cạn tài nguyên theo cấu hình, đủ số trận hoặc đầy túi đều có đường dừng. Boss phải do người chơi chủ động khiêu chiến. Tốc độ trình diễn và việc tạm dừng hiển thị thuộc giao diện, độc lập với đồng hồ mô phỏng.

## Dữ liệu được lưu

- Từ RC3, mở IndexedDB phiên bản 2 với cùng hai kho và lược đồ nhân vật 3. Việc nâng cấp chờ giao dịch đang chạy hoàn tất. Thẻ RC2 đã đóng kết nối khi nhận versionchange sẽ bị từ chối khi thử mở lại phiên bản 1.
- characters lưu từng ô dưới dạng {id,current,backup}. preserved giữ toàn bộ bản ghi trước migration hoặc phục hồi. Cả hai kho thuộc IndexedDB tu-tien-phi-thang, version 1. Phiên bản cơ sở dữ liệu và saveVersion của nhân vật là hai giá trị riêng.
- Nhân vật mang id, seed/rng, tên, căn cơ, xuất thân, độ khó, stage, qi, stones, hp, inventory, battle, logs, lastAt, worldMs. Mức tu vi có độ phân giải 1/1000. Tu vi và linh thạch lưu bằng chuỗi số nguyên và xử lý bằng BigInt.
- journey bổ sung khu vực đã ghé, lượt khám phá, boss và thời điểm tái xuất, tài nguyên nhận từ chiến đấu, chiến thuật, MP, trạng thái đan, thành tựu, trang bị, phiên săn và tóm tắt trận gần nhất. inventory chứa số lượng theo mã vật phẩm cộng dồn.
- Cá thể trang bị mang uid, mã mẫu base, phẩm chất, thuộc tính, cấp cường hóa, cờ khóa và thông tin nguồn gốc. equipped ánh xạ một vị trí sang đúng một uid. Mỗi lần tính chỉ số đều duyệt lại trang bị đang mặc, tránh cộng dồn khi tải lại.
- battle.model = 2 giữ định danh đối thủ, seed riêng, thời gian và mốc hành động kế tiếp, dữ liệu hai bên p/e, hiệu ứng, hồi chiêu, mana, giai đoạn, cấu hình độ khó, chiến thuật và các sự kiện gần nhất. Kết thúc thắng sẽ ghi thưởng và xóa battle trong cùng giao dịch.
- Chuyển saveVersion 0 → 1 → 2 trên bản sao. Bước 1 → 2 giữ các trường cũ, bổ sung journey. Trận cũ giữ cấu trúc riêng cho đến khi kết thúc. Bản có schema cao hơn bị chặn ghi. Nhập JSON sinh id mới. Các lựa chọn giao diện và mã nhân vật đang chọn lưu dưới tiền tố ttpt. trong LocalStorage.

## Công thức cần giữ khi cân bằng

- Mục tiêu bậc i bằng round(100 × 1,42^i) đơn vị tu vi. Tốc độ nền bằng 2,2 × 1,28^i, sau đó nhân hệ số căn cơ, độ khó, tuổi và trang bị.
- Tần suất của mỗi bên trong trận mới có khoảng chờ max(320, round(14500 / (tốc độ + 3))) ms. Trận có giới hạn 90 giây.
- Sát thương dùng công kích × hệ số kỹ năng × hệ số giáp × bạo kích × nguyên tố × kháng × hệ số dao động. Hệ số giáp bằng K/(K + phòng ngự hữu hiệu sau xuyên giáp), K = 25 × (1 + 0,12 × bậc). Lá chắn hấp thụ trước khi trừ máu. Tỷ lệ trúng, khống chế và hút máu có giới hạn.
- Hệ số chỉ số theo cấp cường hóa là 1 + 0,075 × cấp. Giá và nguyên liệu lấy từ upgradeInfo trước khi xác nhận. Thất bại tiêu hao chi phí đã báo và giữ món đồ.
- Mỗi phiên mặc định 10 trận, trần 200. Sức chứa trước khi khởi hành là 120 trang bị. Chiến lợi phẩm của trận vừa kết thúc được giữ trọn. Bộ lọc tự bán và tự phân giải mặc định tắt.

## Mở rộng

Thêm ID vào danh mục, bổ sung quy tắc mô phỏng, rồi nối giao diện bằng các hàm giao dịch đang có. Khi cần dữ liệu bền mới, tăng saveVersion, thêm migration và fixture hồi quy. Mỗi thay đổi tệp runtime phải đi cùng bản cache mới và bài thử ngoại tuyến. Chỉ thêm nút hoặc đường dẫn đến một hệ thống sau khi vòng chơi của nó hoạt động.

## Mở rộng V0.3
Nhánh dao lưu độc lập với journey. dao-state.js cấp trạng thái mặc định và điểm hồi tố. dao-config.js tập trung cấu hình trường phái, nguyên tố và giới hạn.

Các danh mục scrolls.js, arts.js và traits.js tách dữ liệu tiếng Việt khỏi logic. dao-play.js có offer/perform dùng chung cho dự báo chi phí và thực thi. dao-rules.js tổng hợp nguồn chỉ số, điều kiện và ngũ hành. dao-time.js hạch toán trong vòng advance. validate-dao.js kiểm tra tham chiếu và snapshot thần thông.
