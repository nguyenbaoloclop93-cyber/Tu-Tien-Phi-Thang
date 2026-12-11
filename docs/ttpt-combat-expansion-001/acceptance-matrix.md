# TTPT-COMBAT-EXPANSION-001 — Ma trận nghiệm thu tiếp nối

## Giai đoạn 1 — Đối chiếu tại cdedc63

- Nhánh `development/ttpt-combat-expansion-001` trên GitHub và checkout cùng trỏ đến `cdedc63acddd26c930f8736e5dbcf564189bcad5`. Cây nguồn Git `e741fb523e2fef91741978995bc43a8804bae5c4`.
- Đã xác minh SHA-256 của 679 tệp theo manifest. Runtime `845cbf8a18f229f32377c7d9b5a6966393258c8f3b55422678461a1ad580f337`.
- [CI tại checkpoint](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48873799711) hoàn tất thành công. 1.858 hồi quy và bằng chứng trình duyệt được ghi trong [checkpoint trước](../TTPT_COMBAT_EXPANSION_001.md). CI xác nhận phạm vi bộ thử đã chạy.
- SHA-256 của bản Master Prompt đối chiếu `fd7d63701c4b0bb43a1a82a7bff21d844169a489413a39b90a89ea3617969818`. Phạm vi gồm các mục II–XX và lệnh tiếp nối của chủ dự án. Số giai đoạn dưới đây theo lệnh tiếp nối.

| Trạng thái | Cách áp dụng |
| --- | --- |
| COMPLETED | Có triển khai đầy đủ cho hàng tương ứng và có bằng chứng cùng phạm vi. |
| PARTIAL | Có triển khai hoặc bằng chứng cho một phần phạm vi. |
| NOT_IMPLEMENTED | Luồng gameplay hoặc đầu ra yêu cầu chưa tồn tại. |
| NOT_VERIFIED | Có đường thực thi, chưa đủ bằng chứng bắt buộc để nghiệm thu. |
| FAILED | Phép kiểm đã thực hiện cho kết quả sai yêu cầu. |

| Giai đoạn / mục Master | Yêu cầu | Trạng thái tại cdedc63 | Bằng chứng / phần còn thiếu |
| --- | --- | --- | --- |
| Chung · II | Lời chào, hướng dẫn 12 bước có quay lại/bỏ qua, tô sáng, lưu tiến độ và cẩm nang 13 chủ đề có tìm kiếm | COMPLETED | `immortal-guide`, kiểm thử đơn vị và Chromium 375 px, CT-17. |
| 2 · V | Tu luyện, đổi trang, một trận đang chạy, tiếp tục khi tải lại | COMPLETED | `engine` và `settleSlot`; kiểm thử CT-04, CT-05 và fixture trình duyệt R22. |
| 2 · V | Đột phá thủ công khi đang đánh, đúng biên nhận | COMPLETED | CT-01 trên trận R22 đang lưu. Thử lại trả biên nhận cũ. |
| 2 · V | Mặc/tháo, cường hóa, cập nhật chỉ số và bảo toàn HP/MP | COMPLETED | CT-02, CT-03, CT-07 cho từng món trong trận model 2. |
| 2 · V | Tinh luyện khi đang đánh | FAILED | Guard của `refineGear` và `refineQuick` từ chối cả trận model 2. |
| 2 · V | Dùng đan trong trận | COMPLETED | CT-06 cho Hồi Linh Đan và kiểm soát thời gian hồi. |
| 2 · V | Học/nâng công pháp, quản lý linh thú và nâng động phủ | PARTIAL | Đã có hành động công pháp/linh thú, nhưng snapshot trận chưa theo các thay đổi tương ứng; động phủ dùng cổng hòa bình. |
| 2 · V | Luyện đan, mua bán, mở rộng túi và nhận nhiệm vụ trong trận | PARTIAL | Có giao dịch trên những luồng theo quy tắc hiện hành. Chưa có mua dung lượng và ma trận tổ hợp đầy đủ. |
| 2 · V | Thủ công/tự động dùng chung engine, tạm dừng, tiếp tục, rút lui | PARTIAL | Có xuất chiến, săn, rút lui; nút hiện tại ẩn diễn biến, chưa tạm dừng mô phỏng hay ra lệnh kỹ năng. |
| 3 · III | Thông tin tu luyện, nguồn tăng tốc, ETA, các trạng thái và điều kiện | PARTIAL | `cultivate-view` và `optimization-views` hiển thị thông tin chính. Cần xác minh ma trận trạng thái, số lớn và giao diện mới. |
| 3 · IV | Xác nhận đột phá, ước tính chỉ số, hiệu ứng, kết quả và chế độ giảm/tắt | PARTIAL | Có báo giá thực và bảng trước/sau trong phiên. Chưa có dự báo chỉ số và hiệu ứng theo từng cảnh giới. |
| 3 · V–VI | Thanh trạng thái, bảng chiến đấu, kết quả, chiến lợi phẩm | PARTIAL | Thanh thu nhỏ và bảng kết quả đã kiểm trên Chromium. Còn thiếu các điều khiển chiến đấu và thông tin kết quả mở rộng. |
| 3 · XV | Desktop/mobile, Thiên Đạo UI 2.0, hỗ trợ đọc và hiệu ứng nhẹ | PARTIAL | Có hệ màu và ảnh cho một số luồng. Thiết kế và đo hiệu năng toàn bộ luồng mới chưa đủ. |
| 4 · VII | 9 phẩm chất, chỉ số/hành vi riêng, trọng số sau mở khóa | NOT_IMPLEMENTED | Hạng vai trò R22 hiện không phải phẩm chất độc lập. |
| 4 · VIII | Cấp độ, cảnh giới, loại, vai trò, hồ sơ và điều kiện xuất hiện | PARTIAL | 300 quái, 55 khu vực và các hạng thường/tinh anh/thủ lĩnh/boss/ẩn. Còn thiếu phân loại và hành vi mở rộng. |
| 4 · IX | 8 độ khó, gợi ý theo sức mạnh, khóa khi đang đánh, hệ số an toàn | PARTIAL | Có cài đặt độ khó cũ và cổng chặn trong trận. 8 mức mới và kiểm cân bằng còn thiếu. |
| 5 · XII | Tìm, sắp xếp, lọc, khóa, thích, bảo vệ, thao tác hàng loạt | PARTIAL | Có các chức năng túi cũ và bảo vệ đồ. Cần phủ toàn bộ nhóm, lưới ô và cách hiển thị đầy đủ. |
| 5 · XIII | 11 cấp, 2.000 ô, gói +10/+25/+50/+100 và bảo toàn dung lượng | NOT_IMPLEMENTED | Dung lượng trang bị cũ là 150, reader R22 chấp nhận tối đa 180. |
| 5 · XIII | Cộng dồn đúng ID/phẩm chất, kho chờ, ngưỡng cảnh báo, đầy cả hai thì dừng | PARTIAL | Đã có lô vật phẩm theo phẩm/đan văn, chưa có giới hạn ô và kho chiến lợi phẩm chung. |
| 6 · X | Thưởng chắc chắn/ngẫu nhiên/lần đầu/độc quyền, nhiều lượt, tỷ lệ và điều kiện chính xác | PARTIAL | Có bảng chiến lợi phẩm theo quái và lịch sử nhận thưởng. Chưa đủ các phân phối mới và hiển thị xác suất sau hiệu chỉnh. |
| 6 · X | Phẩm chất vật phẩm và Thiên Đạo Chiếu Cố | PARTIAL | Có phẩm vật phẩm hiện hành. Thiếu quy tắc bảo hiểm có biên nhận. |
| 6 · XI | 610+ vật phẩm có công dụng thực, đủ các nhóm mục tiêu | NOT_VERIFIED | Có nhiều ID trong catalog. Chưa kiểm đủ công dụng, nguồn nhận và số lượng theo từng nhóm. |
| 7 · XIV | Trảm Yêu Nhật Ký, thắng/thua, boss, sát thương, kỷ lục, chiến lợi phẩm, tốc độ săn | PARTIAL | Có sự kiện chiến đấu, kết quả trận và tổng kết săn. Cần đối chiếu các thống kê tổng hợp và kỷ lục. |
| 7 · XIV | Ngày, tuần, tháng, toàn thời gian và phiên săn | PARTIAL | Tu Hành Ký có các kỳ, chưa có đầy đủ số liệu chiến đấu theo kỳ. |
| 8 · XVI | 8 hồ sơ ở ngày 1/7/30/90/180/365, so sánh trước/sau | PARTIAL | Có 48 quan sát đường cơ sở. Chưa có kết quả của đầy đủ các hệ mới. |
| 8 · XVI | Lạm phát, lực chiến, giá túi, đồ hiếm, 2.000 ô, săn dài hạn và cạnh tranh giao dịch | NOT_VERIFIED | Cần đo trên ứng dụng tích hợp và dữ liệu chơi thực thi, gồm CT-16/20/21/24. |
| 9 · XVII | Save 8, DB3, OPT6, tách kho R22 và mở rộng, snapshot và phục hồi độc lập | COMPLETED | `expanded-save`, `verify-expansion-storage`, Chromium chạy client R22 bất biến cùng origin. Bằng chứng dùng nhân vật QA. |
| 9 · XVII/XIX | Hồi quy, nhập/xuất, nhiều tab, quota, bảo toàn phần thưởng/thuộc tính chưa biết cho hệ mới | PARTIAL | Đã qua 1.858 bài ở checkpoint và tích hợp kho. Còn thiếu bằng chứng tổng thể trên đầy đủ tính năng. |
| 9 · XVIII–XIX | CT-01–25, Gate A–I, không có lỗi P0/P1 | NOT_VERIFIED | Các CT 01–07, 17–19 có chứng cứ theo phạm vi trước. Các CT 08–16 và 20–25 phải đánh giá lại trên dữ liệu tích hợp. |
| 10 · XX | RC, SHA/tree/runtime, CI, báo cáo kiểm thử/cân bằng/bảo toàn, changelog và checkpoint | NOT_IMPLEMENTED | RC chỉ hình thành khi toàn bộ gate bắt buộc có bằng chứng. |

Giai đoạn 1 hoàn thành việc đối chiếu. Cột tại cdedc63 là mốc lịch sử, các phần dưới đây ghi riêng thay đổi và bằng chứng tiếp nối.

## Giai đoạn 2 — Tiến trình chiến đấu độc lập

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Tinh luyện thường và hàng loạt trong trận model 2 | COMPLETED | Luồng Lò Rèn gọi owner cũ để tính chi phí. Chỉ số đổi sau khi trừ tài nguyên; lượt, RNG chiến đấu, HP và MP hiện có được kiểm bằng fixture R22. |
| Học, nâng công pháp/thần thông trong trận | COMPLETED | Trận giữ lựa chọn thần thông, lượt và hồi chiêu đã chốt. Bản nâng công pháp áp dụng lên hiệu lực của thần thông đang dùng. |
| Phát triển linh thú đang tham chiến | PARTIAL | Huấn luyện, đột phá, phẩm chất, kỹ năng và đồ riêng cập nhật chỉ số cùng chủ thể. Đổi và thu hồi đồng hành vẫn giữ cổng cũ để bảo toàn chứng cứ chủ thể và thí luyện. |
| Nâng công trình và thu hoạch thủ công trong trận | COMPLETED | Chi phí và nguồn lợi từ owner Động Phủ. Thu hoạch lặp cùng ngày bị từ chối; scheduler giữ luật cũ. |
| Tạm dừng và tiếp tục mô phỏng | COMPLETED | Kho mở rộng cho phép tạm dừng trận thường/săn model 2, giữ thời gian lượt khi tải lại. Tu luyện tiếp tục. Trận tháp và thí luyện giữ đồng hồ riêng. |
| Đòn đánh/kỹ năng điều khiển thủ công và các giao dịch khác trong trận | PARTIAL | Xuất chiến, săn và rút lui dùng engine chung. Điều khiển từng đòn, mua ô và tổ hợp đồng thời cần checkpoint tiếp theo. |

- Kiểm thử dùng bản lưu QA tổng hợp. Chromium 390 px xác minh thao tác tạm dừng từ UI, tải lại, tăng tu vi khi trận đứng ở đúng mốc, rồi tiếp tục cùng biên nhận. [Ảnh](pause-mobile.jpg).
- Giữ nguyên oracle R22 về chuyển đổi bố trí công pháp, đồng hành và thuật toán tu luyện. Hàm chiếu ngược source delta chỉ thêm một dòng duyệt trước cho đồng hồ săn trong trạng thái tạm dừng.
- Hồi quy cục bộ 1.862/1.862, lint, build và 8.978 kiểm tra Worker đạt. Runtime SHA-256 `28e28397cf2edfc400606726911bd6c15f9a4d9eecadff472e7ceaf3e868173d`.
- [CI cho checkpoint giai đoạn 2](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48876333283).

## Giai đoạn 3 — Xác nhận đột phá và bảng chiến đấu

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Bảng xác nhận cảnh giới, nguyên liệu, phẩm đan, tỷ lệ và dự kiến chỉ số | COMPLETED | Bảng tính từ công thức thực. Kiểm thử xác nhận đối chiếu lần đột phá thật, dữ liệu và RNG giữ nguyên khi chỉ mở bảng. |
| Đóng và mở lại xác nhận | COMPLETED | Trạng thái giao diện theo ô và biên nhận. Chromium 390 px thực hiện hai thao tác rồi đột phá trong trận R22 đã tải. HP, MP, lượt và biên nhận ổn định khi đồng hồ trận dừng. [Ảnh](breakthrough-confirm-mobile.jpg). |
| Hiệu ứng và kết quả | PARTIAL | Màu và hiệu ứng theo bước cảnh giới, lôi kiếp dùng đúng cảnh giới. Có thống kê trước/sau và khu vực vừa mở. Chưa đủ mọi hiệu ứng và tùy chọn của Thiên Đạo UI 2.0. |
| Bảng trận, chiến lợi phẩm và điều khiển | PARTIAL | Thêm sát thương gây/nhận, bạo kích, né, nút đan cơ bản và đường vào túi cho kho mở rộng. Biên nhận, hiệu suất và điều khiển kỹ năng thủ công còn thiếu. |

- 41 bài kiểm thử đột phá, hiển thị tu luyện và chiến đấu mục tiêu đạt.
- Hồi quy cục bộ 1.863/1.863, build và 8.978 kiểm tra Worker đạt. Runtime SHA-256 `c350fb66095ae07a0e852a21353fb20c8477272321646405bc5885d8941a2b0b`. [CI cho checkpoint giai đoạn 3](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48877091237).

## Giai đoạn 4 — Phẩm chất và độ khó

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Chín phẩm chất và tám độ khó | COMPLETED | Bảng dữ liệu theo Master Prompt. Độ khó và phẩm chất được chốt một lần bằng RNG trận, lưu trong biên nhận model 2. Phẩm chất độc lập với vai trò sẵn có. |
| Trọng số và bảo vệ tân thủ | COMPLETED | Lọc theo cảnh giới, khu vực và độ khó; vai trò và chỉ số khám phá tác động trọng số. Thanh Vân Thôn giới hạn ở Phàm cấp. Giao diện hiển thị xác suất sau chuẩn hóa. |
| Giới hạn hệ số | COMPLETED | Dùng phần tăng cộng dồn, trần HP 32×, công kích 9×, phòng ngự 3,5×, thưởng 32×. Giữ trường hệ số legacy để bộ đọc Save8 hiện tại nhận biết đúng hợp đồng. |
| Cơ chế và chủng loại | PARTIAL | Quái từ Địa cấp có chuyển pha. Khiên, suy yếu và cường công đi qua engine hiện hành. Danh mục 300 quái cũ được giữ. Chưa đủ 12 chủng loại phân biệt, nhóm vật liệu riêng và phân loại Boss đầy đủ. |
| Phần thưởng, độc quyền và cân bằng dài hạn | PARTIAL | Công thức xác suất và linh thạch dùng hệ số đã chốt. Chưa đủ đồ độc quyền, nhiều lượt rơi và đối chiếu kinh tế tại các mốc dài hạn. |

- Kiểm thử phân biệt hồ sơ quái với cấp và vai trò, kiểm tra giới hạn tân thủ, đủ chín phẩm, replay theo RNG, giữ hồ sơ khi tải lại/rút lui, từ chối đổi giữa trận và dữ liệu ngoài phạm vi.
- Chromium 390 px chọn Tân thủ trên UI, xuất chiến, tạm dừng và tải lại với cùng hồ sơ. Build và 8.991 kiểm tra Worker đạt. Runtime SHA-256 `cbe773c0f2531d35b068d6acb4969c1f2358ac133492eabc2a8c9c1396c5c9e2`. [CI checkpoint giai đoạn 4](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48877551413).

## Giai đoạn 5 — Dung lượng hành trang

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| 11 mức, mua +10/+25/+50/+100 và giới hạn 2.000 ô | PARTIAL | Có 11 mức trong cấu hình. Mốc khởi tạo là Tụ Linh Túi để giữ phần còn trống của túi trang bị cũ. Gói mua nâng tới 2.000, giao dịch kiểm tra lại báo giá trước khi trừ linh thạch. Phàm Nhân Túi 100 ô chưa có đường vào trong tình trạng giới hạn cũ. |
| Lô theo ID, phẩm, đan văn; cảnh báo, tìm kiếm và khóa | COMPLETED | Cùng dữ liệu với túi hiện hành, mỗi trang bị giữ ID và tính một ô. Trình đọc kiểm tra hồ sơ thử 2.000 ô và phân trang tối đa 48 hàng. |
| Kho chờ và săn liên tục | COMPLETED | Phần thưởng trận tràn túi đưa vào kho chờ tối đa 200 lô. Trận tiếp theo chỉ bắt đầu khi giữ đủ chỗ cho mức thưởng tối đa. Kiểm thử trận thật, phục hồi slot, nhận và từ chối nhận lại. |
| Toàn bộ nguồn vật phẩm ngoài chiến đấu | PARTIAL | Mua trang bị, nghề và rương dùng cổng kiểm tra trang bị hiện có. Một số nguồn cộng dồn ngoài chiến đấu vẫn có thể đưa túi vượt ngưỡng. Số lượng và lô cũ được giữ nguyên. |
| Quota, nhiều tab và hiệu năng dài hạn | NOT_VERIFIED | Đã qua bộ kiểm thử đích. Cần chạy tích hợp trên kho 2.000 ô sử dụng dài hạn và khi đang có phiên săn. |

- 14 bài kiểm thử túi đồ, độ khó và chiến đấu đạt. Kiểm tra giới hạn kho chờ đối chiếu bảng rơi của toàn bộ danh mục quái hiện hành và nhóm tối đa.
- Chromium 390 px mở túi, mua +10 ô qua xác nhận, tải lại và đối chiếu vật phẩm. Build và 9.004 kiểm tra Worker đạt. Runtime SHA-256 `d70f3ebd5dea709a06774150b3b5d572ffa244960d3e9fed0cd7b3f8da70d5a6`. [CI checkpoint giai đoạn 5](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48878365062).

## Giai đoạn 6 — Lượt rơi và Thiên Đạo Chiếu Cố

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Nhiều lượt rơi, theo vai trò và độ khó | PARTIAL | Trận mới có hồ sơ mở rộng dùng các dải theo 6 vai trò, giữ thêm phần thưởng cơ bản. Cơ chế Boss thế giới và nguồn độc quyền theo từng Boss chưa hoàn thiện. |
| Phẩm cấp vật phẩm và tỷ lệ hiển thị | COMPLETED | Bảng trọng số chín phẩm cho trang bị, điều chỉnh theo quái, khu vực và độ khó. Hiển thị xác suất mỗi lượt từ cùng cấu hình; 0,02% còn phân biệt với 0%. |
| Phần thưởng đầu tiên và độc quyền | PARTIAL | Đánh bại Boss lần đầu bảo đảm một trang bị từ Địa phẩm trong số lượt thêm. Giữ Ngọc Tâm Bí Cảnh độc quyền Boss ẩn. Cần mở rộng phần thưởng theo danh mục Boss. |
| Thiên Đạo Chiếu Cố | PARTIAL | Điều kiện ít nhất Khó và chênh lệch tối đa bốn bậc. Bộ đếm bền vững, bảo đảm trang bị từ phẩm thứ năm sau tối đa 20 trận đủ chuẩn, không tự đếm quái yếu. Ngưỡng 20 là thông số phát triển cần cân bằng. |
| 610+ vật phẩm có công dụng | NOT_VERIFIED | Danh mục hiện hành có 265 ID vật phẩm cộng dồn và 992 mẫu trang bị gồm biến thể theo chủ thể. Chưa đánh giá toàn bộ công dụng và chỉ tiêu nhóm; chưa cộng biến thể thành số vật phẩm mới. |

- 16 kiểm thử đích đạt. Mô phỏng trận đủ điều kiện từ bản lưu đang đánh xác minh cùng RNG, một lượt bảo đảm, số dư và biên nhận không tăng lại sau khi tiếp tục thời gian.
- Runtime SHA-256 `1792710946291e6c1466dbaacc1fc92b570f0161d6823db8cfa9b3b164edc2ea`. [CI checkpoint giai đoạn 6](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48878799036).

## Giai đoạn 7 — Trảm Yêu Nhật Ký

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Thống kê trận, chiến lợi phẩm, kỷ lục, tốc độ | COMPLETED | Ghi từ kết quả chiến đấu thực, mỗi trận một lần. Có quái/Boss, thắng/thua/rút, đòn cao nhất, sát thương, quái mạnh nhất, linh thạch mỗi giờ giao chiến và phẩm chất thu được. |
| Ngày, tuần, tháng, toàn thời gian và phiên săn | COMPLETED | Kỳ UTC+7, giữ tổng toàn thời gian và tới 62 ngày. Tổng kết phiên săn dùng engine phiên hiện có. Không dựng lại dữ liệu trận trước khi có nhật ký. |
| Chiến lợi phẩm lịch sử | PARTIAL | Trận mở rộng có số vật phẩm theo phẩm chất. Lịch sử cũ và một số trận luật hiện tại có số tổng nhưng thiếu phẩm chất. |

- 17 bài kiểm thử mục tiêu, 1.872 hồi quy Node và 9.030 kiểm tra Worker đạt trên checkpoint nhật ký. Runtime SHA-256 `dc5a1cb1d0379ba3bf7f08a0632ba8481d973c3cfbc9be32d071517e7f4d4469`. [CI cho checkpoint giai đoạn 7](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48879075505).

## Giai đoạn 8 — Cân bằng và hiệu năng

| Yêu cầu cập nhật | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Đối chiếu 8 hồ sơ tại ngày 1, 7, 30, 90, 180, 365 | COMPLETED | 48 mẫu mỗi lần chạy. [Đường cơ sở](economy-baseline.md), [mở rộng trước điều chỉnh](economy-expanded-before-tuning.md), [sau điều chỉnh](economy-expanded.md). |
| Cân bằng linh thạch, đồ và lực chiến | PARTIAL | Giảm hệ số linh thạch, tỷ trọng trang bị trong lượt thêm và giá gói mở ô. Ngày 365, hồ sơ Lâu năm thu 19.664 linh thạch từ trận so với 13.140 của đường cơ sở. Hồ sơ Lực chiến cao thu 28.504 so với 23.936. Bảng còn cho thấy khác biệt theo lộ trình và 495 đơn vị phẩm từ 4 ở hồ sơ Lực chiến cao, gồm vật tư và trang bị. Gate E chưa đủ bằng chứng chốt mức sản xuất. |
| Kiểm tra bảng rơi từ seed cố định | COMPLETED | 20.000 lượt lấy mẫu dùng cùng hàm chọn với engine, khớp trọng số từng dòng và phẩm chất trong sai số kiểm thử. Trận thật quái phẩm cao đổi pha qua tác nhân chuẩn. |
| Săn tự động dài và túi 2.000 ô trong mô phỏng | COMPLETED | 8 giờ ảo với tải lại định kỳ, 7.534 trận thắng và 35.696 đơn vị vật phẩm, 1.978 trang bị cùng các lô cộng dồn. Dừng khi 137 lô chiếm chỗ trong kho chờ và thiếu phần dự phòng cho trận tiếp. |
| Hiệu năng PWA và thiết bị thật | NOT_VERIFIED | Đã kiểm tra render Node túi 2.000 ô và các luồng trên Chromium. Chưa có benchmark dài hạn trên điện thoại vật lý. |

- Giá gói +10 ô ở sức chứa 151 đã giảm từ 3.510 xuống 913 linh thạch. Hồ sơ Thông thường khôi phục 730 trận thắng trong 365 ngày, so với 519 ở lần tích hợp đầu. Cấu hình của các trận đã bắt đầu trước hiệu chỉnh giữ phiên bản thưởng đã chốt.

## Giai đoạn 9 — Nghiệm thu tổng thể

Trạng thái PARTIAL. Đã chạy 1.874 bài Node, kiểm bản lưu R22 và kho mở rộng trong Chromium, xác minh 9.030 kiểm tra hợp đồng Worker. Bảng CT-01–25 và Gate A–I ghi kết quả và các phần còn thiếu. [Báo cáo nghiệm thu](verification.md).

## Giai đoạn 10 — Đóng gói

Trạng thái NOT_IMPLEMENTED. Thiếu điều kiện nghiệm thu về thao tác chiến đấu, danh mục và nguồn phần thưởng, cân bằng và thiết bị vật lý. Chưa tạo RC.
