# QA EXP-002 R2 — kinh tế tự kiếm và cân bằng sức mạnh

**Phạm vi:** V0.4.4 · Vạn Pháp Đồng Tu · Phàm Giới Thiên.
**Ngày báo cáo:** 10/12/2026, Asia/Ho_Chi_Minh.

## Kết quả

Hai bộ mô phỏng hoàn tất. Bộ tự kiếm tài nguyên có 6/6 ca đạt đủ 365 ngày; bộ sức mạnh dùng fixture có 2.400 tổ hợp đồng hành và 30 trận Boss hoàn tất. Đây là bằng chứng QA của các hệ thống mở rộng, không thay thế toàn bộ Gate A–I, CI, kiểm thử giao diện hoặc nghiệm thu phát hành.

| Bộ | Phương pháp | Kết quả | Thời gian |
|---|---|---|---:|
| Natural | 3 độ khó × 2 build × 365 ngày, không cấp tài nguyên thử nghiệm | 6/6 PASS | 95.3 s |
| Power | Fixture được ghi nhãn, 40 linh thú × 20 khôi lỗi × 3 chiến lược | 2.400/2.400 PASS | 1.5 s gồm cả 30 trận Boss |
| Companion + combat regression | Kiểu dữ liệu, quyền sở hữu, migration, HP/MP/CD độc lập, replay | 23/23 PASS | dưới 1 s |

## Mô phỏng tự kiếm tài nguyên

Mỗi ngày gồm một phiên chủ động hướng tới mười phút, sau đó nhận tiến trình offline theo giới hạn riêng của độ khó. Nếu đang chiến đấu hoặc bế quan, mô phỏng hoàn thành hành động trước khi quản lý đồ. Hai build dùng lựa chọn khởi tạo hợp lệ: guardian (Hỏa, Dương, xuất thân săn, thiên phú kiếm) và cultivator (Mộc, thân thể/phàm, xuất thân/phàm, thiên phú minh). Tất cả tiến trình phát sinh từ lệnh game công khai và thời gian game; không ghi trực tiếp tu vi, cảnh giới, linh thạch, túi đồ, HP hoặc kinh nghiệm vào ca natural.

Chính sách ưu tiên giữ ngân sách hai lần chi phí đột phá kế tiếp, giá đan bắt buộc nếu thiếu và 25 linh thạch dự phòng, tối thiểu 35. Trước mỗi chi tiêu mở rộng, mô phỏng tính cả tiền mua nguyên liệu còn thiếu. Mỗi lần chi thành công đều khẳng định phần dự trữ chưa bị tiêu. Thiền tĩnh tâm miễn phí được thực hiện theo hướng dẫn căn cơ, kiên định và chuẩn bị; thử thách đại cảnh giới đi qua API lựa chọn của game.

| Độ khó / build | Ngày 7 | Ngày 30 | Ngày 90 | Ngày 180 | Ngày 365 | Linh thạch còn lại |
|---|---|---|---|---|---|---:|
| easy / guardian | R4 · L39 | R6 · L57 | R8 · L59 | R10 · L33 | R10 · L60 | 167453 |
| easy / cultivator | R4 · L55 | R7 · L30 | R9 · L41 | R10 · L60 | R10 · L60 | 165228 |
| normal / guardian | R3 · L60 | R5 · L53 | R7 · L41 | R8 · L56 | R10 · L29 | 120401 |
| normal / cultivator | R4 · L7 | R6 · L14 | R8 · L4 | R9 · L30 | R10 · L57 | 131701 |
| inverse / guardian | R3 · L26 | R4 · L60 | R6 · L36 | R7 · L43 | R8 · L57 | 141752 |
| inverse / cultivator | R3 · L40 | R5 · L26 | R6 · L60 | R8 · L14 | R9 · L37 | 155242 |

R là đại cảnh giới trong Phàm Giới, L là cấp 1–60 trong đại cảnh giới. R10 là Độ Kiếp. Chưa mở thêm giới. Nhịp tiến triển trên là một chiến lược có kịch bản với seed cố định; không phải thời gian hoàn thành cam kết cho mọi người chơi.

### Độ phủ thao tác và chi phí

Cả sáu ca đều tự kiếm được và vận hành 4 pháp bảo, 1 linh thú, 1 khôi lỗi và 2 trận pháp trong checkpoint ngày 7. Linh thú nở/xuất chiến vào ngày 2; khôi lỗi được chế tạo trong ngày 4–6 và xuất chiến ngày 5–7 theo từng ca. Các ca có cường hóa, tinh luyện, tẩy luyện, khảm ngọc, hợp ngọc, dung hợp đồ cùng loại, nâng pháp bảo, nâng tâm trận, luyện cấp/kỹ năng/tiến hóa đồng hành, nhận cơ duyên, đồ giám, nhiệm vụ ngày/tuần và thành tựu.

| Độ khó / build | Kiểm giữ dự trữ | Dư thấp nhất trên dự trữ | Kiểm replay | Tổng chi trực tiếp ghi nhận | Lượt cường hóa / tinh luyện / dung hợp |
|---|---:|---:|---:|---:|---|
| easy / guardian | 1881 | 3 | 4195 | 74797 | 364 / 205 / 4 |
| easy / cultivator | 1904 | 46 | 4191 | 76882 | 362 / 188 / 9 |
| normal / guardian | 1910 | 70 | 4195 | 74695 | 364 / 209 / 7 |
| normal / cultivator | 1960 | 6 | 4194 | 76392 | 364 / 200 / 14 |
| inverse / guardian | 1917 | 70 | 4190 | 71559 | 364 / 193 / 11 |
| inverse / cultivator | 1984 | 37 | 4194 | 74249 | 364 / 199 / 18 |

Tổng cộng **11,556 lần kiểm giữ dự trữ** và **25,159 lần kiểm replay** đều đạt. Không có tài nguyên âm hoặc ca bị kẹt lại ở Phàm Nhân đến ngày 30. Mỗi ngày tải lại save và so sánh chính xác tu vi, linh thạch, dữ liệu mở rộng; gọi lại cùng timestamp không đổi trạng thái. Nhận lại phần thưởng ngày/tuần bị từ chối và không tăng tài nguyên.

Trường `spending` và `income` ghi biến động do các lệnh chủ động; thu nhập rơi từ chiến đấu trong bước thời gian vẫn nằm trong số dư thực tế, không được trình bày như một dòng thu nhập chủ động. `firstUsed` lưu ngày dùng lần đầu. Mỗi checkpoint có `unlocked`, `blockedNext` và `nextCosts` gồm chi phí, nguyên liệu thiếu, khả năng mua, dự trữ, tu vi riêng của đồng hành và khả năng chi trả.

Ví dụ chi phí cường hóa kế tiếp tại ngày 365 (đã tính mua nguyên liệu thiếu, chưa cộng phần dự trữ):

| Độ khó / build | Mức hiện tại → kế tiếp | Chi phí tổng | Dự trữ phải giữ | Đủ tài nguyên |
|---|---|---:|---:|---|
| easy / guardian | +10 → +11 | 63 | 35 | Có |
| easy / cultivator | +10 → +11 | 68 | 35 | Có |
| normal / guardian | +8 → +9 | 65 | 57 | Có |
| normal / cultivator | +11 → +12 | 82 | 53 | Có |
| inverse / guardian | +10 → +11 | 140 | 49 | Có |
| inverse / cultivator | +9 → +10 | 72 | 51 | Có |

Tại ngày 365, mọi ca mở được trần 20 ô, cường hóa +50, tinh luyện 25 sao và 5 lỗ khảm theo cảnh giới. Chính sách thử chỉ nâng một món theo lượt mỗi ngày và một số hạng mục mỗi tuần; vì vậy báo cáo **không khẳng định đã hoàn tất +50, 25 sao, ngọc cấp 10, mọi linh thú hoặc toàn bộ đồ giám bằng tài nguyên tự kiếm trong 365 ngày**. Tổng cường hóa cuối mẫu là 182–209 và tổng tinh luyện là 131–144 trên trang bị đang mặc. Đây là đo khả năng tiếp cận và chi tiêu có dự trữ, không phải chiến lược tối ưu mọi mục tiêu.

## Bộ sức mạnh có tài nguyên thử nghiệm

File balance tách riêng và đóng nhãn `INJECTED_FIXTURES_NOT_NATURAL_PROGRESS`. Nó cố ý cấp cấp độ, vật liệu, phẩm chất, đồ +50/25 sao/ngọc cấp 10 để kiểm giới hạn. Không dùng các số liệu này làm bằng chứng giá thành hoặc thời gian nuôi nhân vật tự nhiên.

Fixture trần thống kê có đủ 20 món, hai bộ công kích và các pháp bảo/cơ duyên tương thích. Cộng hưởng trang bị thực sự đạt trần 25%; tổng thưởng công kích trước giới hạn là 49%, sau giới hạn cho kết quả đúng 45% (sai khác tỷ lệ hiển thị chỉ do làm tròn chỉ số nguyên). Cơ duyên riêng không vượt 12%. Các chỉ số HP, công, thủ, MP, tốc độ đều được đối chiếu với cùng trang bị và nền chỉ số trước phần mở rộng.

2.400 ca dùng toàn bộ 40 linh thú và 20 khôi lỗi, ba chiến lược cân bằng/tập kích/hộ chủ, mỗi ca 60 giây; đồng hành có đồ riêng 10/12 ô với UID không dùng chung. Tỷ lệ sát thương đồng hành trên ngân sách đòn cơ bản danh nghĩa của chủ nhân: trung vị **20.84%**, p95 **22.55%**, lớn nhất **24.58%**, đều dưới ngưỡng kiểm 50%. Bia có phòng thủ/kháng/né bằng 0; MP, hồi chiêu, HP, hành động và năng lượng khôi lỗi vẫn vận hành thật. Giới hạn hấp thụ hộ chủ 40% và bảo toàn sát thương được kiểm cho từng ca.

30 trận Boss chạy qua engine chiến đấu thật, với 3 độ khó × 5 đại cảnh giới (1/3/5/8/10) × có/không đồng hành cùng pháp bảo/trận pháp. Cả 30 hoàn tất trong 90 giây, không vòng lặp sự kiện vô hạn. Cặp chuẩn dùng cùng trang bị nền, còn nhóm đầy đủ có thêm các hệ thống hỗ trợ. Đây là mẫu so sánh có seed, không kiểm định PvP hay bảo đảm mọi đội hình sẽ thắng.

## Migration và kiểm đầu vào đồng hành

Validator kiểm species đã mở theo cảnh giới, cấp tối thiểu theo species và cấp tối đa không vượt cấp thực của chủ, loại trứng, thời gian ấp và cảnh giới phần thưởng thám hiểm. Trạng thái chiến đấu phải khớp chỉ số tính lại, tên loài, chiến lược và kỹ năng đã sở hữu. Snapshot giả HP, MP hoặc kỹ năng không mở bị từ chối.

Legacy pet được nhận đúng species và lưu dấu UID nguồn; mọi trường dữ liệu pet cũ được giữ nguyên. Ngoại lệ tương thích chỉ áp dụng khi species legacy, id và UID khớp pet cũ, nhằm tránh từ chối save trước đây được validator cũ chấp nhận. Loài mới và khôi lỗi không có ngoại lệ này. Passive đồng hành không được cộng cho phần thời gian còn đang chiến đấu; engine truyền `wasCombat` từ đầu slice để online/offline khớp.

## Tái chạy và artifact

```sh
node qa/exp002-natural-economy.mjs
node qa/exp002-balance.mjs
node --test tests/exp002-companions.test.js tests/exp002-combat.test.js
```

- `qa/results/exp002-natural-economy.json`: dữ liệu đầy đủ theo ca, checkpoint, thao tác, chi phí và kiểm replay.
- `qa/results/exp002-balance.json`: trần chỉ số, 2.400 tổ hợp và 30 biên bản trận Boss.
- `qa/exp002-natural-economy.mjs`: chiến lược không cấp tài nguyên.
- `qa/exp002-balance.mjs`: fixture sức mạnh được ghi nhãn riêng.

Không sửa save người chơi thật, không deploy, không merge main và không ghi đè STABLE trong phạm vi QA này.
