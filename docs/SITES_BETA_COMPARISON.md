# Đối chiếu Beta và hợp nhất vào Site

> Lịch sử tích hợp V0.4.10 / Site version 8. Yêu cầu mới ghi đè tu luyện và đột phá được thực hiện trong V0.4.11; hợp đồng hiện hành nằm trong [SITES_CULTIVATION_TRANSFER.md](SITES_CULTIVATION_TRANSFER.md).

Ngày: 10/12/2026, giờ Việt Nam. Yêu cầu: dùng Site hiện tại làm nền phát triển, giữ phong cách mã trực tiếp theo AI Studio, bổ sung các khả năng mới của Beta rồi cập nhật lại chính Site.

## Nguồn đã xác minh

| Nguồn | Phiên bản / commit | Vai trò |
| --- | --- | --- |
| ChatGPT Site | Version 7, ứng dụng 0.4.9, `cfdb7b8867e99b08e02e61bdef3aeb686edddf4d` | Nền gameplay đang phục vụ |
| Checkpoint Site | `d3e9eb483a569e58e06f41eea6ae179d12cf404b` | Cùng runtime, bổ sung chứng cứ phát hành |
| Beta đang gắn alias | 0.4.5-beta.1, `a69dd2daa50a2fb6d41175583e40cd285f788cd6` | Nguồn đối chiếu tính năng OPT R2 |
| Deployment Beta | `dpl_2TxbW8q15xcKbtjhcf5Msb4rE8vR` | READY, production, nhánh feature/ttpt-opt-001-v045 |
| Nguồn chung phục hồi | `4db4f86f3261aa415ee85cc86cc56747de86bb94` | Cơ sở tìm khác biệt |

Beta được xác minh qua alias `tu-tien-phi-thang-beta.vercel.app`, không lấy deployment Preview mới nhất đang lỗi làm bản Beta đang chơi. Đã materialize và đối chiếu Git blob của 395 file nguồn/test/script/spec; 65 artifact QA lịch sử được ghi metadata. Runtime Beta có 177 file `dist`. Không thay đổi kho GitHub hay deployment Beta trong lần cập nhật Site này.

## Quyết định tích hợp

| Khả năng | Site 7 trước cập nhật | Phương án trên nền Site |
| --- | --- | --- |
| Thiên Cơ Tự Vận | Chưa có scheduler chung | 24 tác vụ, 6 chiến lược, ưu tiên và lý do dừng; mặc định tắt |
| Ngân sách | Các tác vụ tự động riêng | Hạn mức chi, dự trữ linh thạch/vật phẩm, phần dành đột phá, kiểm giao dịch |
| Động Phủ OPT | Có hệ Động Phủ v0.4.9 khác | Bổ sung 4 công trình Thiên Cơ, 10 cấp tối đa, không thay hệ cũ |
| Kỳ ngộ OPT | Chưa có bảng 3 lựa chọn mỗi ngày | 6 loại cơ duyên deterministic, nhận mỗi lựa chọn một lần |
| Vấn Đạo Tháp OPT | Có tháp Tiên Đạo Các khác | 100 tầng với trận đấu thật, ghi nhận thắng và thưởng một lần |
| Tu Hành Ký | Nhật ký sự kiện | Thống kê ngày/tuần/tháng và lịch sử điều phối |
| Giao diện thông tin | Hệ v0.4.9 đang hoạt động | Thêm 5 màn hình, ETA tu luyện, chiến báo, chế độ hiển thị và sức khỏe bản lưu |
| Quyền ghi nhiều tab | Transaction nối tiếp | Lease theo nhân vật, epoch fencing, chỉ xem, tiếp quản, handoff khi tải lại |
| Nhập/xuất/phục hồi | Nhập ô mới, backup cơ bản | Xem trước nhập, giữ nguyên văn tệp, xuất envelope đầy đủ, phục hồi revision và trang xuất chỉ đọc |
| Ngoại tuyến | Tu luyện/săn và hệ v0.4.9 | Tích hợp lịch automation, kiểm receipt offline, tiếp tục theo đồng hồ chung |
| Hiệu năng | Render và tự lưu mỗi nhịp | Gộp yêu cầu render, cache stats trong một lượt render, giảm lần tự lưu thụ động; giữ hành động tức thì |

## Những khác biệt có chủ đích

Site đã có 30 ô trang bị, rèn +50/25★, 44 linh thú, 16 khôi lỗi, 12 trận pháp, 8 pháp bảo riêng, 12 phối hợp, 10 hệ Tiên Đạo Các và đồ giám/nhiệm vụ v0.4.9. Những hệ này được giữ làm nguồn thực thi. Chức năng tự động dùng adapter vào API Site, không bật một hệ expansion cũ song song chỉ để đủ tên tính năng.

Ở lần tích hợp V0.4.10, Site từng giữ quy tắc 10% nhân đôi, cấp nhỏ miễn phí và đột phá trong trận. Quyết định đó đã được thay thế bởi chỉ thị ghi đè tu luyện và đột phá từ Beta: V0.4.11 dùng bạo kích theo cảnh giới, phí cấp nhỏ, nguyên liệu nhập môn, khảo nghiệm và chặn đột phá khi bận. Các hệ khác và dữ liệu Site vẫn được giữ. Xem tài liệu chuyển giao hiện hành ở trên.

Mã `dist/` tiếp tục là ES modules đọc và sửa trực tiếp. Pipeline Worker Sites được giữ để xác minh tài khoản. Không thay bằng artifact compiled dành riêng Vercel hoặc đổi framework.

SaveVersion 8 giữ nguyên; IndexedDB lên version 3 để chặn mã cũ bỏ qua lease. Nếu cần điều tra sau nâng cấp, dùng trang bảo toàn để xuất nguyên dữ liệu hoặc triển khai bản sửa tiếp theo. Mã schema 2 không được dùng để ghi database đã lên version 3.

## Chứng cứ của bản tích hợp

Kết quả Node, kiểm IndexedDB trên trình duyệt, thao tác giao diện, build, commit và deployment của lần hợp nhất được ghi riêng trong `SITES_QA_*` và `SITES_CHECKPOINT.json`. Các con số QA trong commit hoặc checkpoint Beta là lịch sử, không phải kết quả của Site hợp nhất.

## Chi tiết adapter trên nền Site

24 tác vụ thực thi qua API thật của Site. Kỹ năng linh thú dùng ba kỹ năng, khôi lỗi tối đa cấp 60, pháp bảo tối đa cấp 30 và thức tỉnh 5, trận pháp tối đa cấp 10. Cấu hình Beta cũ có mục tiêu khác được giữ khi xem và báo rõ để người chơi chỉnh lại; giao diện mới chỉ cung cấp các lựa chọn Site thực thi được.

Thám hiểm linh thú, cho ăn và tiếp năng khôi lỗi bổ sung trên đồng hành Site. Linh thú đang đi không thể xuất chiến; phần thưởng có thể nhận bằng tay hoặc tác vụ thu hoạch, mỗi chuyến một lần. Công thức mới dùng `beastCore` và `mat20`, là vật liệu có luồng sử dụng trong Site. Không đổi hay xóa vật phẩm Beta có sẵn trong dữ liệu nguồn.

Thiên Cơ dùng ngân sách chung và tạm nhường các công tắc tự động trả phí cũ cho bộ điều phối khi được bật. Công tắc cũ vẫn được giữ để dùng khi tắt Thiên Cơ. Trận tháp kết nối bộ chiến đấu hiện hữu; khi thắng nhưng hành trang đầy, biên nhận chiến thắng được giữ đến khi nhận được toàn bộ thưởng, kể cả sau một trận thường khác.

## Chuyển nhân vật giữa Beta và Site

Hợp nhất mã nguồn không tự di chuyển IndexedDB giữa hai tên miền. Bộ xem trước nhập chấp nhận các bản lưu tương thích và luôn nhập thành ô riêng, giữ chính xác tệp gốc.

Đã tạo và xác minh hai fixture bằng chính engine/validator Beta tại `a69dd2d`. Nhân vật Beta cơ bản nhập được. Nhân vật có loadout `expansion` độc lập, vật phẩm/trang bị/ngọc riêng hoặc chỉ số vượt hợp đồng Site sẽ bị từ chối rõ bằng `IMPORT_INCOMPATIBLE`. Ví dụ fixture hợp lệ tại Beta có HP 441, trong khi cùng dữ liệu theo thuộc tính Site là 436. Không giảm HP, xóa tài sản hay chọn bản dự phòng cũ để ép nhập thành công.

Vì vậy, đây chưa phải bộ chuyển đổi toàn bộ nhân vật Beta nhiều tài sản sang hệ v0.4.9. Người chơi tiếp tục dùng bản lưu Site hiện tại; giữ bản Beta gốc cho đến khi có bộ chuyển đổi tương ứng. Các fixture và bằng chứng nguồn nằm trong `tests/fixtures/sites-beta-a69dd2d-*`.
