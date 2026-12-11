# Gói D — Kế hoạch, thử thách và tiến trình

## Phạm vi bản ghép V0.4.24

Gói D gồm 18 ID còn lại: 067, 072, 076, 077, 079, 080, 083, 085, 088, 165, 178, 183, 186, 274, 276, 286, 287, 295. Bảy ID điều phối được đặc tả tại đây; 11 ID thử thách và tiến trình nằm trong [đặc tả tiến trình](PHAM_GIOI_R3_PACKAGE_D_PROGRESS.md).

Đây là mở rộng các tác vụ, mục tiêu, trận đấu và catalog Phàm Giới hiện hữu. Không có AUTO-25, tiền tệ mới, cảnh giới mới, lịch cron máy chủ hoặc phần thưởng sinh từ một lần mô phỏng.

## Truy vết phần điều phối

| ID | Hợp đồng đã triển khai | UI và dữ liệu | Nghiệm thu |
|---|---|---|---|
|076|Giữ chế độ fixed; chế độ needs xếp tác vụ có thể thực thi trước, sau đó priority cộng tối đa 30 điểm theo tỷ lệ thiếu hụt. Luôn giữ quan hệ phụ thuộc DAG.|Chọn cách ưu tiên trong biểu mẫu kế hoạch. `active.policy.priority`; dữ liệu mục tiêu dạng chuỗi được so bằng BigInt.|Không mở bước trước phụ thuộc; fixed không tự đổi thứ tự vì một quote đang bị chặn; thiếu hụt 500 chữ số không gây NaN.|
|077|Mô phỏng toàn kế hoạch bằng `advance` thật trên bản sao đã qua reader, bước thời gian 5 giây; horizon 5 giây–60 phút, 1–4 lượt. Ghi thời gian hoàn thành nếu có, hành động, lý do chặn, tiền/Qi ròng và kết quả từng bước.|Nút mô phỏng trong preview; mặc định 5 phút, 3 lượt. Kết quả chỉ trong UI, không reconcile về nhân vật.|Snapshot thật, RNG, inventory, lastAt, receipts không đổi. Kế hoạch thiếu ngân sách thực sự chờ trong mô phỏng; offline không bỏ qua opt-in.|
|079|Lịch theo ngày trong tuần và phút trong ngày Việt Nam UTC+7. Khung qua nửa đêm thuộc ngày bắt đầu; đầu khoảng có hiệu lực, cuối khoảng không mở việc mới. Deadline riêng vẫn có hiệu lực.|Chọn ngày, giờ bắt đầu/kết thúc, deadline và quyền offline. `policy.schedule={days,start,end}`; null nghĩa là không giới hạn lịch.|Kiểm biên đầu/cuối và khung 22:00–02:00 qua ngày. Trận/mẻ đã trả phí được settle, không bị xóa khi hết khung.|
|080|Báo cáo mỗi lần chạy giữ thời lượng thực quan sát, tiền/Qi ròng toàn nhân vật trong khoảng đó, thắng/thua/rút, số hành động/chặn/dự phòng; có lịch sử bước và quyết định chọn. Mẫu dùng so hiệu suất được quản lý riêng.|Panel báo cáo và xuất JSON gồm active + tối đa 40 lần chạy lịch sử. `active.report.version=1`, `measure` làm mốc; paused không cộng khoảng nghỉ.|Không đếm một trận mới bắt đầu là thua; reload không cộng lại khoảng đã chốt; giao dịch tay không được quy cho bước chiến đấu; net toàn phiên không được quảng cáo là lợi nhuận nhân quả của từng bước.|
|178|So 2–3 định nghĩa kế hoạch trên cùng nhân vật, hạn mức, thời lượng và chuỗi `c.rng` thử. Mỗi kế hoạch bắt đầu từ cùng snapshot, gồm thời gian chờ và hoạt động độc lập đang có.|UI so hai mẫu, mục tiêu riêng, 1–60 phút, 1–4 lượt. Tiền, Qi, vật tư và tỷ lệ hoàn thành được trình bày riêng.|Cùng đầu vào cho kết quả lặp được; không đổi tài nguyên thật; không tạo điểm tổng bằng quy đổi vật tư hiếm hoặc Qi thành tiền.|
|274|Mỗi bước có fallback thuộc 24 action chuẩn; chỉ thử sau số chu kỳ bị chặn đã đặt, có giới hạn riêng số lần thử. Fallback không tự hoàn thành bước chính hoặc bỏ phụ thuộc; cùng quote, ngân sách, dự trữ và điều kiện bận.|UI cho chọn nhận phần hoàn tất, bật tu luyện ổn định hoặc dùng đan khi chạm ngưỡng. Schema hỗ trợ action chuẩn và options hợp lệ; `afterBlocked` 1–20, `maxRuns` 1–100.|Action/options ngoài allowlist bị từ chối. Lần thử fallback bị chặn vẫn tiêu hạn mức thử, không tiêu tài nguyên. Hết hạn mức không lặp vô hạn; main đủ điều kiện thì trở về main.|
|276|So hiệu suất các bước độc lập đã được người chơi cho phép bằng cửa sổ quan sát có chủ sở hữu. Có thời gian lấy mẫu, số mẫu phù hợp khả năng thực của bước, thời gian giữ lựa chọn, ngưỡng đổi và giới hạn thua/rút. Trận đang chạy giữ đúng bước đã mở receipt.|Opt-in riêng; tiêu chí tiền ròng/giờ hoặc thắng/giờ. Mặc định 60 giây lấy mẫu, 60 giây giữ, chênh lệch 20%, dừng tại 3 lần thua/rút. `report.samples.version=1` giữ các mẫu có thể so.|Bước B mở trận không bị A chiếm kết quả ở tick tiếp theo. Mẫu nhiễm giao dịch tay/producer độc lập bị loại và không được dùng lại sau khi producer tắt. Bước chỉ chạy một lần không bị đòi vô hạn ba hành động.|

## Module và hợp đồng dữ liệu

`dist/game/pham-gioi/workflows.js` giữ DAG, điều kiện, dependency, lifecycle, bước dự phòng và snapshot lịch sử. `dist/game/pham-gioi/workflow-policy.js` giữ lịch, bộ đo, cách xếp hạng và validator. `dist/game/pham-gioi/workflow-simulation.js` chỉ chạy bản sao. `dist/game/optimization/automation.js` dispatch qua `previewAutomationAction` và `executeBudgeted`; `dist/game/engine.js` và `dist/game/settle.js` xác định các ranh giới quan sát/thao tác ngoại sinh. Điều khiển nằm trong `dist/ui/pham-gioi-package-d.js`, prefix `pgd:`.

Một kế hoạch tối đa 16 bước, tối đa 8 mẫu cá nhân và 40 bản lịch sử; các cap từ workflow hiện hữu giữ nguyên. Policy có version 1, priority `fixed` hoặc `needs`, lịch tùy chọn và performance. Các giới hạn performance: 30–3.600 giây lấy mẫu, 2–50 hành động theo cấu hình, 30–3.600 giây giữ lựa chọn, chênh lệch 5–100%, 1–20 lần thua/rút. Bộ lấy mẫu điều chỉnh yêu cầu hành động theo khả năng thực thi của bước; dữ liệu không đủ được giữ là không đủ, không suy thành kết quả bằng 0.

`report.steps` là lịch sử đã quan sát của từng bước; `report.samples` là cửa sổ được chấp nhận để so hiệu suất. Hai loại không được dùng thay nhau. Việc loại một cửa sổ không xóa tổng báo cáo. Chủ trận giữ receipt của trận đã thực sự mở; một candidate chỉ đang chờ không được đổi chủ. Trận đã bị ảnh hưởng bởi thao tác độc lập không được đưa phần thưởng cuối trận vào một cửa sổ sạch vừa tạo.

## Công thức và cân bằng

Với mục tiêu dương, tỷ lệ thiếu hụt là `max(0, target-current)/target`, chặn trong [0,1]. Điểm needs bằng `priority + round(30×thiếu_hụt)`. Với tiền/Qi có thể rất lớn, tính tỷ lệ bằng số nguyên trước khi chuyển phần tỷ lệ hữu hạn sang Number.

Tốc độ quan sát được tính trên toàn thời gian cửa sổ gồm chờ, không chỉ thời gian giao chiến. Tiền ròng là chênh lệch tiền thực, không cộng giá NPC của vật phẩm đang giữ. So sánh tiền dùng BigInt và nhân chéo để tránh tràn Number. Chỉ chuyển khi vượt ngưỡng đã đặt và hết thời gian giữ; không có cơ chế đảm bảo sinh lợi.

Lịch chỉ giới hạn lúc khởi động một tác vụ được điều phối. Mở ứng dụng sau khi đóng sẽ quyết toán theo các biên thời gian thuộc cửa sổ offline được phép và trần độ khó. Không có công việc trên máy chủ tiếp tục chạy khi trình duyệt đóng. Cơ chế chi phí, hành động canonical, budget ngày UTC+7, kho bảo vệ và quỹ mục tiêu vẫn kiểm trước mỗi lần thực hiện.

Mô phỏng thay `c.rng` trên clone theo seed từng lượt. `c.seed` của nhân vật, kết quả tu luyện/nghề dẫn xuất từ seed, encounter đã xác lập và các receipt trả phí vẫn giữ nguyên. Vì vậy 1–4 lượt là một tập kịch bản RNG chiến đấu có giới hạn; không phải mẫu độc lập của mọi nguồn ngẫu nhiên hay ước lượng xác suất đã hội tụ.

## Migration, quyền ghi và lỗi

Policy/report/samples là namespace tùy chọn: đọc bản lưu không có chúng vẫn hợp lệ và không tự ghi. Writer hiện tại dùng OPT4, Save8, DB3. Primary có version tương lai phải bị chặn trước khi thử backup cũ. Trước lần nâng OPT3 đầu tiên, lưu nguyên envelope gốc đúng một lần. Mọi lệnh UI ghi qua `settleSlot`/`editSlot`, kiểm characterId và lease; compare/simulate/view không ghi.

Pause/cancel không hoàn các khoản đã chi và không xóa trận/mẻ/chuyến còn receipt. Deadline hoặc giới hạn rủi ro không được tạo vòng dự phòng ngoài quyền đã lưu. Lỗi quote/budget không đổi RNG hoặc số dư, không được ghi thành một hành động thành công.

## Kiểm chứng tích hợp

Bộ trọng điểm: `tests/pham-gioi-package-d-policy.test.js`, `tests/pham-gioi-workflows.test.js`, `tests/pham-gioi-package-d-progress.test.js`. Chứng cứ full suite, Worker, browser và phát hành được ghi riêng tại `docs/SITES_R3_FIVE_QA.md`; các tiêu chí trong tài liệu này không tự thay thế kết quả đã chạy.
