# V0.4.12 — Đạo Lộ Phàm Giới, gói tích hợp R3

**Đã phát hành thành công lên Site hiện tại, phiên bản Site số 10, ngày 10/12/2026 (giờ Việt Nam).** Commit runtime: `e8ab50f2f1ced5fa9f7959565de64f6bf82adb94`. Địa chỉ: https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site. Metadata công khai đã được đối chiếu đúng bản build; cổng đăng nhập ChatGPT tiếp tục được giữ. Chi tiết nguồn, deployment và giới hạn xác minh tại [SITES_CHECKPOINT.json](SITES_CHECKPOINT.json) và [SITES_R3_PUBLICATION.json](SITES_R3_PUBLICATION.json).

## Kết quả trong gói này

Bốn luồng công việc đã được phát triển song song rồi tích hợp vào cùng game. Tám mục mới trong **Thiên Cơ → Đạo Lộ Phàm Giới** nối trực tiếp đến các thao tác có thật: Kế hoạch, Tu luyện, Chiến thuật, Trang bị, Đồng hành, Tài nguyên, Mục tiêu và Thí luyện.

Đề án có đủ 300 ID được đối chiếu với nguồn. Phân bố ở bản tích hợp: 116 ID có hành vi mới, 39 tái sử dụng hành vi hiện hữu, 72 thích nghi vào cơ chế hiện có, 8 dùng chung hợp đồng; 54 mới đáp ứng một phần và 11 chưa có cơ chế cần thiết. **Đây không phải tuyên bố đã hoàn thành 300 tính năng mới.** Các trạng thái thích nghi cũng phải đọc cùng giới hạn trong từng hàng. Xem [chỉ mục kỹ thuật](PHAM_GIOI_R3_INDEX.md) và [báo cáo kiểm tra độ phủ](PHAM_GIOI_R3_COVERAGE.json).

## Bốn gói song song

| Gói | Phạm vi nguồn | Kết quả đã ghép |
|---|---|---|
| R3-A | Tu luyện, chiến đấu, trang bị | Phân tích hiệu suất/cổng đột phá; đấu thử cô lập; ghi nhận trận thật; nâng đồ theo mục tiêu và dự trữ |
| R3-B | Đồng hành, sản xuất, kinh tế | Đổi cấu hình có xem trước; nâng nhiều bước; quỹ dùng chung; mục tiêu sản xuất và nhận mẻ bằng biên nhận gốc |
| R3-C | Kỳ ngộ, tháp, tiến trình | Nhánh cơ duyên có phần thưởng đang giữ; chín điều kiện thí luyện; quét bằng trận thật; mục tiêu cá nhân nhiều bước |
| R3-D | Thiên Cơ, giao diện, dữ liệu | Kế hoạch có phụ thuộc; UI tám mục; quyền ghi; bảo toàn save; lịch sự kiện online/offline; kiểm tra và đóng gói |

Mỗi gói có module riêng trong `dist/game/pham-gioi/`. Root tích hợp engine, combat, storage, UI và ngân sách dùng chung để tránh nhiều tác vụ tự ghi cùng một ví. Các gói được phát hành như một bản tương thích thống nhất; không cài riêng một module thiếu các hợp đồng đi kèm.

## Gameplay đã có thể sử dụng

### Kế hoạch tu hành

Tám mẫu gồm chuẩn bị rồi đột phá, bế quan đến đích tu vi, bổ sung vật tư, cường hóa, tinh luyện, săn theo mục tiêu, nuôi linh thú và củng cố căn cơ. Mỗi kế hoạch giữ bước phụ thuộc, số lần thực hiện, trạng thái và thời hạn. Engine hỗ trợ tối đa 16 bước, một kế hoạch hoạt động và tám mẫu cá nhân; UI hiện dựng các mẫu có sẵn, chưa phải trình vẽ đồ thị tùy ý.

Người chơi xem báo giá hiện tại trước khi chạy. Mỗi chu kỳ Thiên Cơ năm giây chọn tối đa một bước của kế hoạch và kiểm lại toàn bộ điều kiện/ngân sách. Báo giá các bước chưa giả định tiền hoặc vật phẩm sẽ kiếm được từ bước trước. Có quan sát 24 tác vụ mà không chi tiêu, dừng/tiếp tục kế hoạch, thời hạn thực và ngưỡng thất bại đột phá. Ngưỡng này dùng số thất bại tăng tích lũy, nên một lần thành công không xóa số thất bại đã xảy ra trong kế hoạch.

Bế quan đến đích tu vi dừng tu luyện ở biên điều phối đầu tiên đáp ứng đích và giữ tu vi dư. Quy tắc tồn kho dùng hai ngưỡng: bắt đầu mua ở ngưỡng thấp, dừng ở ngưỡng cao; chỉ chạy khi tác vụ mua được bật và chịu cùng ngân sách.

### Tu luyện và chiến thuật

Bảng tu luyện hiển thị tốc độ, nguồn đóng góp, thời gian dự kiến để đủ phần tu vi, điều kiện đột phá còn thiếu, dự trữ cho các cổng kế tiếp và dự báo 1/7/30 ngày theo giả định được nêu rõ. Các con số không thay thế điều kiện vật liệu, linh thạch, khảo nghiệm hoặc xác suất của cổng. Dữ liệu mới chỉ ghi từ lúc người chơi sử dụng R3, không tạo lịch sử giả cho thời gian trước đó.

Năm phương án chiến thuật dùng kỹ năng và luật chiến đấu hiện có. Đấu thử chạy engine trên bản sao với seed riêng, tối đa tám trận mỗi lượt, không sửa nhân vật thật hoặc phát thưởng. Săn vật liệu có đích số lượng, thời gian, số trận và ngưỡng HP.

Thống kê chiến đấu ghi sát thương, đòn đánh, bạo kích, né, khiên và đan thực dùng; giữ 60 trận gần nhất cùng tổng tích lũy. Tỷ lệ rơi vật phẩm lấy mẫu số đúng là trận thắng có quyền nhận loot của đối thủ chính. Nhật ký chỉ xem lại tối đa 90 dòng cuối, không chạy lại RNG hoặc phát thưởng. Linh thạch ròng và giá thay thế đan tham chiếu được trình bày riêng. Chỉ số theo giờ chiến đấu chưa bao gồm thời gian nghỉ hoặc di chuyển.

### Trang bị và đồng hành

Kế hoạch rèn dùng cấp đích, số lần thử và trần linh thạch, kiểm phí thật mỗi lần. Thất bại vẫn tiêu đúng giá theo luật gốc. So sánh trước–sau tính lại toàn bộ stats và cộng hưởng. Hoán đổi hai ngọc đã khảm bảo toàn hai viên và cấp ngọc, không tạo credit nhiệm vụ rèn miễn phí. Đồ khóa, yêu thích hoặc nằm trong cấu hình cần giữ vẫn được bảo vệ ở các lệnh liên quan.

Đồng hành có cấu hình chung cho linh thú, khôi lỗi, trận pháp và pháp bảo, lưu tối đa 12 preset. Xem trước thể hiện delta/cộng hưởng; xác nhận kiểm lại quote. Chỉ thay cấu hình xuất trận, không hồi HP/MP hoặc nạp đầy năng lượng khi đổi. Báo giá bỏ các biến thụ động không ảnh hưởng kết quả, như countdown của một chuyến thám hiểm, nhưng vẫn từ chối khi giá, điều kiện hoặc kết quả nâng thật thay đổi. Gợi ý cấu hình dùng tìm kiếm theo vị trí, không tuyên bố tối ưu tuyệt đối mọi tổ hợp.

### Tài nguyên và sản xuất

Dự trữ cố định, dự trữ của Thiên Cơ và tối đa 12 quỹ có mục đích đều cấp phát từ cùng ví/kho. Một vật phẩm không được dành đủ cho hai quỹ cùng lúc. Công thức cổng đột phá lấy trực tiếp từ Beta. Đan đã dành cho quỹ không bị auto-combat lấy mất; thao tác thủ công cũng báo lý do giữ dự trữ.

Sản xuất có lệnh đặt mẻ một lần và bộ điều phối đến tồn kho đích. Bộ điều phối giữ tối đa 12 mục tiêu, độ ưu tiên, ngân sách tiền/ngày, số mẻ/ngày và quyền ngoại tuyến riêng. Nó đồng thời chịu ngân sách chuyên mục của Thiên Cơ. Một chu kỳ nhận hoặc đặt tối đa một mẻ trong hàng đợi gốc tám mẻ.

Một mẻ đã trừ nguyên liệu giữ biên nhận khi pause hoặc khi nguồn khác bổ sung đủ tồn kho. Planner dừng đặt mẻ mới nhưng còn nhận các mẻ đã trả phí trước khi đánh dấu hoàn tất. Túi đầy giữ phần thưởng chờ; thu hoạch chung báo số đã nhận và từng lý do chưa nhận. Mua bán theo tồn kho giữ trần giá mua, phần dư được phép bán, phẩm chất và vật tư được bảo vệ.

### Kỳ ngộ, tháp và mục tiêu

Kỳ ngộ dùng offer và phần thưởng hiện có. Người chơi có thể nhận gốc, đổi thưởng để rèn đạo tâm, kết hợp đồng hành/trận pháp khi đủ điều kiện, khảo nghiệm bằng trận thật hoặc theo chuỗi hai cơ duyên. Chuỗi giữ thưởng nguồn trong bảy ngày và cho nhận lại phần đã giữ; nối chuỗi nhận đúng tổng hai phần thưởng gốc. Phần thưởng đã chứng minh thắng nhưng đầy túi vẫn sống qua đổi ngày, tải lại và các trận về sau.

Vấn Đạo Tháp giữ 100 tầng, thêm chín chế độ điều kiện như không dùng đan, ít ô trang bị, giữ cấu hình, chuỗi với ngân sách đan, đổi cấu hình hoặc món trang bị hoàn thiện. Huy chương là chứng nhận, không tạo chỉ số hoặc phần thưởng ngoài ngân sách cũ. Quét tầng đã vượt chạy 1–10 trận thật, tối đa 20 lượt bắt đầu/ngày, với trần đan, số lần thua/rút và HP tối thiểu. Đánh lại không nhận trùng thưởng tầng lần đầu.

Mục tiêu cá nhân có tối đa tám bước và 24 mục tiêu đang lưu. Các bước chỉ theo dõi tiến trình, không tự cấp thưởng hoặc chi tài nguyên. Số trận thắng được tính từ lúc bước bắt đầu; tồn kho theo lượng đang có. Có gợi ý chuẩn bị theo HP/MP, ô trang bị còn trống, món đang mặc yếu và đan hồi phục. Đồ giám, wishlist, nhiệm vụ chính tuyến, bảy chứng nhận và báo cáo 1/7/30 ngày tiếp tục dùng dữ liệu hiện có.

## Ngoại tuyến và bản lưu

SaveVersion vẫn 8, IndexedDB vẫn 3. OPT3 ngăn client cũ xử lý state R3 mà không hiểu lịch hoặc biên nhận. Đọc OPT1/OPT2 không tự ghi; lần ghi nâng cấp giữ nguyên envelope gốc một lần. Chuỗi tiền/tu vi lớn, carry và trường mở rộng được bảo toàn. Phiên bản tương lai của những namespace đã định version, kể cả báo cáo offline, phải dừng ghi trước khi thử backup cũ.

Không có máy chủ tự chơi sau khi đóng ứng dụng. Khi trở lại, engine quyết toán các biên đã đủ điều kiện, với trần giờ theo độ khó và hiệu suất ngoại tuyến gốc 80% ở các hệ áp dụng. Workflow, sản xuất và quét tháp có quyền ngoại tuyến riêng. Thời hạn tuyệt đối không kéo dài do tải lại. Các lát xử lý giữ `lastAt`, aggregate và receipt cùng giao dịch nên việc tiếp tục sau gián đoạn không lặp thời gian hoặc phần thưởng.

Nút dừng chung tắt Thiên Cơ, bộ sản xuất và các tự động cũ. Nếu quét đang trong trận, nó đánh dấu dừng sau trận đó, giữ kết quả và không mở lượt sau. Các mẻ đã trả phí không bị xóa.

## Bằng chứng kiểm chứng

| Lớp | Kết quả | Bằng chứng |
|---|---|---|
| Hồi quy Node | 425/425 đạt, 0 lỗi, 0 bỏ qua | `SITES_R3_QA_TESTS.log` |
| IndexedDB thật trong trình duyệt | 13 tình huống đạt | `SITES_R3_QA_BROWSER.json` |
| UI với nhân vật QA | Workflow, mục tiêu hai bước, production/global pause, update shell, quét một trận và thống kê thật | `SITES_R3_QA_BROWSER.json` |
| Build | 862 tham chiếu hợp lệ, 139 tài nguyên | `SITES_R3_QA_BUILD.log` |
| Worker local | 139 assets đúng byte/MIME, 137 precache, auth và loại route QA | `SITES_R3_QA_WORKER.json` |
| Roadmap | 300 ID duy nhất, bốn tài liệu khớp | `PHAM_GIOI_R3_COVERAGE.json` |

Các tổng số không được cộng lại thành một con số test duy nhất. Kiểm Worker gọi trực tiếp trong Node không thay kiểm danh tính trên deployment. Kiểm giao diện dùng dữ liệu giả lập tại preview; chưa có bằng chứng thiết bị Android/iOS/Safari thật hoặc phần trăm tăng tốc trên thiết bị.

## Phần còn lại của đề án

54 ID một phần và 11 ID chưa triển khai vẫn được giữ trong chỉ mục. Các ví dụ gồm thân mật riêng cho 44 linh thú, tuyến thám hiểm linh thú nhiều khu vực, tiêu năng lượng/công suất khôi lỗi, định tuyến tác vụ dự phòng và tự tối ưu theo hiệu suất, phím tắt cá nhân, tìm kiếm phủ toàn game, lịch sử dài hạn đầy đủ và một số thử thách cần kiểm chứng nguồn gốc nguyên liệu. Không âm thầm cấp một chỉ số hoặc buff mới chỉ để đổi trạng thái tài liệu.

Bản tiếp theo cần chọn nhóm phụ thuộc nhỏ, đưa cơ chế tới đầy đủ luật chơi–dữ liệu–giao diện–ngoại tuyến–nghiệm thu rồi đóng gói. Không mở cảnh giới/thế giới mới; V0.5 và V0.6 không thuộc phạm vi hiện tại.
