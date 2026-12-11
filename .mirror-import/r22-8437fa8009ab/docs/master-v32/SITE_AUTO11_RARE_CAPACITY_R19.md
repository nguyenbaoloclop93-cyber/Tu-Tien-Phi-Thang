# SITE-R19-AUTO11-RARE-CAPACITY

## Kết quả

Đã sửa điều kiện chọn hành động AUTO-11 cho một mẻ thu thập đã hết thời gian nhưng vật phẩm hiếm sắp nhận đang đầy. `finishGather` vốn giữ cả hai đầu ra khi không đủ chỗ; selector cũ chỉ kiểm tra nguyên liệu chính nên đánh dấu một lần gọi không làm gì là hành động thành công. Với workflow một bước và `maxRuns:1`, điều này làm kế hoạch chuyển sang `done` và tắt tự động hóa dù mẻ thu thập vẫn chờ nhận. Không quan sát thấy mất hoặc nhân bản vật phẩm.

Thay đổi runtime chỉ là một điều kiện trong `dist/game/optimization/automation.js`: kiểm tra sức chứa của rareItem khi `mine.rare` và `mine.rareItem` cùng có hiệu lực. Điều kiện dùng đúng ngưỡng hiện có của `finishGather` và cùng lý do “Túi vật phẩm đã đầy”. Các owner thu thập, ngân sách, workflow, engine và reader giữ nguyên byte.

## Nguồn và tái hiện

BASE và HEAD quan sát lúc chạy test: `935d38f8d66cffc48350d21699ec318f304dde7d`. Các test đã chạy trên working tree có bản sửa một dòng; hash owner, helper, test và artifact trong `SITE_AUTO11_RARE_CAPACITY_R19_QA.json` khóa các byte đó. Commit cuối được ghi trong handoff riêng; báo cáo này không gán lần chạy test cho một SHA chưa tồn tại lúc chạy.

Fixture dùng `createCharacter`, nghề đủ điều kiện, `visit`, `startGather` và `advance` thật. Seed `auto11-gather-capacity-23` tạo 3 `herb04_lo_chau` cùng 1 `tre04_thach_nhu`, thời gian 6019 ms. `give` đưa rare stock lên 999999999 trước khi engine kết thúc thời gian. Main stock còn chỗ, mine có `left:0`, toàn bộ save qua `readSave`. Gọi `finishGather` thủ công giữ nguyên toàn nhân vật. Chỉ selector cũ báo ready và tăng số hành động.

## Bằng chứng kiểm thử

| Phạm vi | Kết quả | Ý nghĩa |
|---|---:|---|
| 13 test đầu, trước runtime edit | 5 PASS / 8 expected FAIL | Quote, count, workflow và engine tái hiện lỗi |
| 15 test cuối trên detached BASE nguyên runtime | 5 PASS / 10 expected FAIL | Cùng bộ test cuối, thêm quality và stock hợp lệ cũ |
| 15 test cuối trên candidate | 15 PASS, 0 skip | Giữ mẻ khi đầy; retry nhận đúng một lần; workflow chờ thành công thật |
| Affected suite | 206 PASS, 0 skip | Workflow, policy, budget, economy, trade reserves và AUTO-12 liền kề |
| Lint | 442 JS / 1282 relative imports PASS | Source/import không bị hỏng |
| Syntax và diff | PASS | Kiểm lại final test sau bổ sung assertion engine release |

Affected suite chạy trước khi thêm các assertion engine release vào một group hiện hữu. Runtime không đổi, và focused 15 được chạy lại với test cuối. Không cộng các lần chạy trùng thành số test độc lập. Full integrated suite do parent thực hiện sau khi ghép component.

Bốn control nguyên trạng được chụp trước runtime edit và so sánh toàn bộ before state, quote, scheduler result và after state: rare đúng một chỗ trống; nonrare dù treasure pool đầy; trường hợp không có rareItem; main stack đầy. Artifact gzip giữ toàn trạng thái, không có phép bỏ trường để làm khớp.

Kiểm tra âm tính so cả nhân vật với bản idle, chỉ chuẩn hóa lựa chọn enable và reason của AUTO-11. RNG, tài nguyên, reserve, timer, clock, ledger và journal vẫn nằm trong so sánh. Kiểm tra thành công so với `finishGather` canonical, chỉ tách hai nhánh bookkeeping automation/journal. Các grade0–5 và pill marks/lock/favorite ngoài mẻ đều được giữ; reader/import từ chối mine, phẩm chất và stock không hữu hạn bị hỏng.

Reader hiện hữu chấp nhận rare treasure stock1000000000 dù `give` không thể cộng thêm ở mức đó. Một assertion bổ sung ban đầu giả định ngược lại đã được giữ trong log lịch sử rồi sửa theo reader thật. Candidate giữ nguyên stock hợp lệ cũ và chặn nhận thêm, không hạ dữ liệu hoặc đổi giới hạn reader. Fixture stage0 ban đầu cũng được sửa để không học nghề trước gate; đây là sửa dữ liệu QA trước baseline, không phải sửa gameplay.

## Retry và phạm vi quan sát

Sau khi canonical `take` bỏ một rare khỏi kho, direct scheduler tại kỳ kế tiếp nhận cả hai đầu ra đúng một lần, giữ reserve và hoàn thành workflow đúng sau thành công. Test engine riêng chạy online/offline xác minh engine giữ mẻ khi đầy rồi tự hoàn tất sau khi có chỗ. Báo cáo không ngụ ý engine phải chờ AUTO-11 mới được nhận mẻ.

Tick bị chặn vẫn có thể cập nhật lý do, lịch scheduler hoặc blockedCount của workflow. Không có tuyên bố zero-write envelope. Replay ở đây là cùng/lùi thời điểm scheduler trên current state, chưa phải IndexedDB operation receipt.

## Giới hạn và tích hợp

Trạng thái: **VERIFIED_NODE_COMPONENT / NOT_RELEASED**. Chưa chạy browser, IndexedDB thật, Preview, CI hoặc full project suite trong component này. Save8, DB3, schema, IDs, RNG, asset và release metadata không đổi. Các selector queue/field/expedition/domicile của AUTO-11 không đổi và không được nhận một chứng nhận capacity mới từ lô này.

Parent có thể cherry-pick component, tái tạo release metadata/cache và chạy full gate tích hợp. Chỉ cập nhật Site khi đã vượt qua các điều kiện phát hành; Preview hiện vẫn bị chặn bởi quyền sở hữu môi trường chưa giải quyết.
