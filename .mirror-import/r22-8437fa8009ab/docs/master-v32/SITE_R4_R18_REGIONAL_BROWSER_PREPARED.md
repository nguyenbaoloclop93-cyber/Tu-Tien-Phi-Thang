# R18: sáu flow browser cho nhiệm vụ phụ các vùng 5–10

**Trạng thái: PREPARED; Node preflight 9/9 PASS. Actual browser / IndexedDB: NOT_EXECUTED.**

Nguồn kiểm tra độc lập là `1ac28e46f4c8b240be152f6d707aeabfe72e4a6f`. Lô QA này chỉ thêm hai helper và một tệp kiểm tra; không sửa gameplay, main harness, audio harness hoặc bằng chứng lịch sử. Root sở hữu việc ghép sáu nhóm vào main154→160 và giữ audio14 riêng.

## Phạm vi

| Realm | Vùng | Vật tư giao | Tổng linh thạch nhiệm vụ | Claim | Trận thắng | Khảo nghiệm |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 5 | glacier | mat11 ×15 | 675 | 30 | 20 | 9 |
| 6 | shadow | mat13 ×15 | 755 | 30 | 20 | 9 |
| 7 | sea | mat15 ×15 | 835 | 30 | 20 | 9 |
| 8 | battlefield | mat17 ×15 | 915 | 30 | 20 | 9 |
| 9 | abyss | mat19 ×15 | 995 | 30 | 20 | 9 |
| 10 | altar | mat20 ×15 | 1075 | 30 | 20 | 9 |

Tổng180 claim hiện hữu,120 trận thắng,54 khảo nghiệm,90 vật tư và5250 linh thạch nhiệm vụ. Không nhận thưởng khảo nghiệm. Mỗi flow giữ đủ bằng chứng kết chương chính trước đó và không tự cấp kết chương hiện tại.

## Bằng chứng đã thực thi

Sáu bài Node chạy actual campaign controls/owners, settleSlot, engine và strict reader qua một mô hình writer in-memory có các hook syncCollections/syncGrades/ensureOptimization thật. Cả live và control được warm trước khi so sánh. Mỗi flow hoàn tất30 mục tiêu thực, chặn claim sai thứ tự, kiểm lock/star/reserve khi giao vật tư, nhận đúng phần thưởng và từ chối nhận trùng.

Ba bài còn lại kiểm projection âm tính, hợp đồng nguồn baseline và cú pháp/đường import của helper. Không thay expected hashes của các golden cũ. Các khác biệt không phải text, gồm journal chiến đấu, tiếp tục được so toàn trạng thái. Thử xóa journal vẫn làm trạng thái khác nhau.

Baseline chỉ cung cấp180 bản ghi nhiệm vụ trước biên tập. Các vùng5–8 bắt nguồn từ11658275; vùng9–10 từb9619a90 đã có150 side text và journal. Helper không sử dụng trạng thái nhân vật cũ, không bỏ journal và không đổi những nguồn này về một baseline chung. Control được chạy trên cùng runtime mới; chỉ log claim có đúng tên mới, đúng reward và đúng ID đã claim mới được đổi sang tên cũ.

## Browser đã chuẩn bị, chưa thực thi

Sáu nhóm dùng actual IndexedDB editSlot/settleSlot. Mỗi claim có operationId riêng; replay phải giữ nguyên raw envelope và không gọi lại callback. Replay canonical dùng operation mới chỉ được gọi là current-state unchanged. Giao vật tư bị chặn phải rollback toàn envelope. Rendering320/375, import preview và đọc từ tài liệu browser thứ hai cũng nằm trong helper nhưng chưa có kết quả browser.

Route baseline phải trả current source bằng cfg.expected.source trước bất kỳ addSlot nào. Danh sách nguồn và mount nằm trong `evidence/r18-browser/MOUNT_CONTRACT.json`. Root cần đưa hai helper cùng sáu baseline vào gate tracked/unchanged QA files và ghi riêng các hash. Run vẫn phải bị khóa cho đến khi source, harness, direct runtime, runId, prefix và account scope đều khớp.

## Giới hạn

Stage40,100 vật tư và10000 linh thạch là setup tổng hợp. Tiến trình mục tiêu chính trước đó được cấp để chuẩn bị rồi claim bằng owner;30 mục tiêu side của từng vùng đều dùng visit/talk/battle/trial thật. Đây không phải bằng chứng nhịp chơi tự nhiên, hiệu năng hay cân bằng dài hạn. Node writer không phải IndexedDB. Chưa mở Preview vì quyền dùng chung chưa được xác nhận; không có phát hành.

Các hash code, baseline, runtime quan sát và raw log nằm trong `evidence/r18-browser/PREFLIGHT.json`. Raw log giữ local, không đưa vào Git. Phải thực hiện source-bound browser trên commit R18 cuối cùng khi Preview khả dụng; không gán9 bài Node thành6 nhóm browser PASS.
