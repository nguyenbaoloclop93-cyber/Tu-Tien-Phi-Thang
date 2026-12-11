# Gói C — kinh tế, công trình và Tiên Đạo Các

## Phạm vi đã triển khai

Gói xử lý chín ID còn thiếu: **055, 059, 063, 150, 153, 160, 163, 256, 264** trên nền V0.4.12, HEAD khởi đầu `37432399c2d567ead107b140c9aa592e66245dc2`. Giữ nguyên Phàm Giới, catalog, công thức và chi phí của `systems.js`, `optimization/domicile.js`, `trades/`. Không có tiền tệ, thế giới hoặc phần thưởng mới. Chứng nhận kinh tế chỉ ghi dấu mốc.

Mã gói: `dist/game/pham-gioi/resources.js`, `dist/game/pham-gioi/economy-observations.js`, `dist/ui/pham-gioi-package-c.js`. Kiểm thử: `tests/pham-gioi-package-c.test.js`. Tích hợp engine/settle/UI thuộc bản ghép do chủ tiến trình thực hiện. Hồ sơ này không thay thế bằng chứng build, browser hoặc deployment của bản ghép cuối.

| ID | Hành vi và công thức | UI / điều khiển | Nghiệm thu có thực |
|---|---|---|---|
|055|`buildingReturnAnalysis`: dùng `buildingPlan` để lấy chi phí và delta thật. Chỉ Linh điền OPT có dòng sản lượng trực tiếp `1 + floor(level/2)` Linh thảo/ngày khi đã xây. Hoàn vốn tham chiếu = `ceil((LT + giá NPC vật tư) / (sản lượng tăng × giá NPC Linh thảo))`. Nếu tăng sản lượng bằng 0 thì ETA là null, giải thích bằng chỉ số.|Biểu mẫu công trình, cấp đích, giờ tu luyện/ngày; phân tích chi phí, sản lượng, điều kiện còn thiếu.|Quote không đổi state; trường công trình thu hoạch có yield; phòng Tụ Linh không được báo doanh thu giả.|
|059|`economicFrame`/`recordEconomicTransition` ghi biến động ví, vật phẩm tại ranh giới hành động và engine. Thu/chi là phần dương/âm của biến động từng giao dịch. Bộ quan sát ngoài trừ phần đã ghi bên trong để chống cộng lặp. Tổng tồn tại suốt thời gian theo dõi; giữ 160 receipt và 90 ngày để hiển thị. Tiền dùng BigInt.|Bật ghi sổ; tổng thu/chi/ròng; nguồn; thời lượng; giao dịch; mốc bắt đầu.|Quan sát lồng nhau, gọi lại cùng frame không cộng lần hai; số dư 120 chữ số; 190 sự kiện vẫn giữ tổng nhưng giới hạn 160 receipt; thao tác `performSystem` nguyên bản qua `settleSlot` cũng được ghi.|
|063|Đối chiếu 10 tab canonical `SYSTEM_TABS`: `daoActionCatalog` phủ 19 loại thao tác của 9 nhánh có hành động; `rootRefine` thuộc Tẩy tủy, không phải nhánh thứ mười riêng. Nhánh Cộng hưởng đọc `resonanceInfo`, không có thao tác mua hay nâng cấp riêng. `daoActionQuote` chạy clone bằng `performSystem`, báo chi phí LT/vật tư/cống hiến/Đạo Nguyên/HP, chỉ số trước/sau và lý do bị chặn.|Chọn thao tác, số lần 1–20, xem trước rồi xác nhận. Tôn trọng nhân vật hiện tại và quyền ghi.|Tất cả lựa chọn có quote đọc thuần; nâng động phủ trả đúng tổng 75 LT cho hai cấp; stale quote không tiêu tiền; cống hiến và Đạo Nguyên không bị coi là miễn phí.|
|150|`warehouseForecast` cộng phần sắp nhận từ queue, linh điền, thu thập, động phủ; cả phụ phẩm và hoàn nguyên liệu. Mẻ chưa xong dùng giới hạn tối đa, mẻ xong dùng kết quả có thật. ETA theo tổng `left` của hàng đợi; offline chia 0,8; mẻ tạm dừng không có ETA. Cảnh báo khi tổng dự kiến vượt chỗ trống.|Bảng ngăn, chỗ trống, lượng tối đa sắp về, lượng có thể tràn và ETA.|Một ngăn còn một chỗ và mẻ hai sản phẩm báo nguy cơ tràn một; đọc không xóa receipt. Dao adapter chặn nhận rương khi thiếu chỗ.|
|153|Công trình giữ `initialLevel`, `level`, số cấp nâng đã quan sát, thời điểm bắt đầu và `observedMs`. Thời gian chỉ cộng nếu công trình tồn tại đầu khoảng được quyết toán. Receipt nâng có `{from,to}` từng công trình.|Bảng lịch sử cấp và thời gian vận hành, cùng giao dịch thực tế.|Công trình cấp 2 trước lúc bật vẫn có `initialLevel=2`, chỉ tăng một cấp và 5.000 ms được ghi; quan sát lặp không nhân đôi. Không dựng uptime hoặc chi phí trước khi bật.|
|160|`sourceIncomeComparison` tách tiền mặt trực tiếp và giá trị hàng tham chiếu. Tông vụ/Tháp/bí cảnh dùng phần thưởng, cooldown thật; sản xuất dùng cơ hội, phí, input và thời lượng của `preview`. Sản xuất báo kỳ vọng sản phẩm chính sau giá vật tư, không cộng phụ phẩm chưa biết. Dữ liệu quan sát từ sổ đặt riêng.|So sánh tốc độ lý thuyết, trạng thái mở, giả định từng nguồn, và số liệu ròng/giờ đã theo dõi.|Tông vụ hạng 1: 16 LT/20 giây = 2.880 LT/giờ lý thuyết; quét tầng 4: 24/30 giây = 2.880; không gộp hàng vào tiền mặt. Tốc độ không tự cộng giữa các hoạt động cạnh tranh cùng hàng đợi.|
|163|`saveDaoPlan`: tối đa 16 bước trong dữ liệu; UI nhập bốn bước. Mỗi bước dùng một op/arg thật và 1–20 lần. Tối đa một thao tác/5 giây, 1–200 thao tác/ngày, ngân sách riêng dưới ledger Thiên Cơ và phân bổ tu luyện. Offline opt-in riêng.|Lập chuỗi, giới hạn LT/lượt, cho phép offline; xem tiến độ, tạm dừng/tiếp tục/hủy.|Thứ tự hai cấp Tụ Linh rồi một cấp Linh Tuyền chi đúng 95 LT; ghi cùng ledger một lần; own/shared/reserve/material limits; engine offline chia lát và reload cho kết quả bằng nhau.|
|256|Thử thách tự cung cho công thức stack đã học, mục tiêu 1–20 thành phẩm, thời hạn 1–168 giờ. Chứng nhận nguyên liệu chỉ từ biên nhận thu thập mới hoặc cây có hạt được chứng nhận từ lúc trồng. Mọi tiêu hao giảm chứng nhận; vật tư cũ/mua/không rõ nguồn không được chứng nhận. Chỉ job mới có toàn bộ escrow được chứng nhận và thực sự claim thành công mới tính.|Chọn công thức/mức đích/thời hạn; xem vật tư chứng nhận, tiến độ và kết quả; có thể kết thúc.|Mua nguyên liệu hoặc dùng kho cũ không đạt; thu thập thật → enqueue → outcome thành công → claim đạt; reload/quan sát lại không cộng lần hai; engine ghi biên thu thập trước auto-enqueue cùng chu kỳ.|
|264|Thử thách vốn yêu cầu **cả** tiền mặt và tổng vốn tham chiếu tăng ít nhất mức đích. Vốn gồm ví, stack, trang bị, ký quỹ có thể hoàn hoặc phần thưởng đã xác định. Mục tiêu 1–1.000.000 LT, thời hạn 1–168 giờ. Không thưởng tài nguyên.|Bắt đầu mục tiêu vốn, xem tăng tiền mặt và điều kiện vốn; trạng thái đạt/hết hạn/kết thúc.|Bán vật tư có sẵn không tự biến thành lợi nhuận; hoàn tiền mẻ chưa chạy làm tiền mặt tăng nhưng vốn không tăng, nên không đạt; chỉ nhận thành tích khi cả hai điều kiện thỏa.|

## Hợp đồng sổ quan sát

`resources.economy.version=1` là namespace tùy chọn. View không tạo state. Bắt đầu ghi đặt mốc hiện tại, không đọc lại lịch sử trước nâng cấp. Các trường chưa biết được giữ qua clone/reconcile và export/import.

Một `economicFrame` giữ ví, inventory, accounting totals đã ghi, queue, biên nhận thu thập/cây, các cấp công trình và workflow đang chạy. Với quan sát lồng nhau:

```text
unrecordedWalletDelta = walletAfter - walletBefore - (netLedgerAfter - netLedgerBefore)
unrecordedItemDelta = itemAfter - itemBefore - (itemNetAfter - itemNetBefore)
unrecordedElapsed = max(0, elapsed - (elapsedLedgerAfter - elapsedLedgerBefore))
```

Các event được gắn `planId` của kế hoạch đang chạy ở đầu thao tác. Có tối đa 40 tổng theo kế hoạch. Bản ghi hỗn hợp vẫn ghi ròng, không suy đoán doanh thu gộp từng hoạt động bên trong. Thời gian theo dõi được engine chia theo biên ngày UTC+7. Không tuyên bố các hàng ròng là kế toán thương mại theo cơ sở dồn tích.

Sổ dùng `c.stones` và `c.inventory` hiện có. Các lượng được chứng nhận chỉ là tập con của stack; không phải inventory có thể tiêu thêm lần nữa. Mọi điều phối dùng cùng resource policy và ledger Thiên Cơ. Đóng game không tạo tiến trình máy chủ; chỉ quyết toán khi trở lại trong giới hạn offline gốc.

## Hợp đồng planner

`resources.daoPlanner.version=1` gồm công tắc, opt-in offline, hạn mức, ngày, số tiền/lượt đã dùng, clock/nextAt và một plan. Plan có `steps`, `index`, `status`, `reason`, `startedAt`. Pause/cancel chỉ dừng bước chưa chạy; không hoàn những nâng cấp đã mua.

`nextDaoPlanAt` trả Infinity khi tắt, hết việc, hoặc chưa được cho chạy offline. `runDaoPlan` trả boolean cho biết có thực hiện được một bước. Retry thiếu điều kiện mỗi 5 giây không tiêu tài nguyên. Khi planner bật, engine giữ các công tắc auto cũ nhưng tạm nhường phần chi phí cho ledger chung. Không tạo AUTO-25 hoặc ghi giả số lượt của một action khác.

Quote tái tính lúc xác nhận, dùng clone toàn bộ và chỉ reconcile sau thành công. Token ràng buộc các bước, chi phí và delta được xem; không khóa vào hồi HP/MP hoặc bộ đếm thời gian thám hiểm không liên quan. Nhận rương ngẫu nhiên ràng buộc đúng `c.rng`, serial trang bị và kết quả dự tính; đổi RNG cần xem trước lại. Các phần thưởng có khả năng làm tràn ngăn hoặc đầy túi được giữ nguyên trước khi nhận qua adapter. Không đổi luật phần thưởng chính của `systems.js`.

## Kiểm thử đã chạy

`node --test tests/pham-gioi-package-c.test.js tests/pham-gioi-resources.test.js`

Gói C có 26 ca tại lần kiểm tra này; bộ tài nguyên cũ 18 ca. Các ca integration chạy engine thật và `settleSlot` với adapter lưu mô phỏng, không thay cho kiểm thử IndexedDB trong browser. Trong ca nguồn gốc, dùng `startGather`, `finishGather`, `enqueueJob`, `stepJob`, `queueAction` thật; không cấp thành tích bằng cách gán thẳng counter. Ca engine riêng kiểm biên thu thập và auto-production cùng chu kỳ, cùng giới hạn ngân sách với Dao planner, và replay offline.

## Ranh giới được công khai

Hoàn vốn và giá trị tài sản dùng giá NPC tham chiếu, không hứa bán được ở giá đó. Công trình chỉ tăng chỉ số không có ETA thu hồi tiền. Các tốc độ lý thuyết cần thao tác ngay khi hết hồi và đủ tài nguyên, chưa mô phỏng thời gian người chơi thao tác. Không tái tạo lịch sử trước thời điểm bật quan sát. Bộ thử này chưa chứng nhận thiết bị Android/iOS vật lý hoặc deployment cuối.
