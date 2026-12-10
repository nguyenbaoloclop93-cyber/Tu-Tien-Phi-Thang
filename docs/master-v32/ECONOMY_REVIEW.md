# R09/R15/R20 — Kiểm toán kinh tế và giao dịch

## Phạm vi bằng chứng

`scripts/master-economy-review.mjs` khởi tạo nhân vật mới bằng `createCharacter`, gốc Phàm Nhân, độ khó Bình Thường và seed `master-economy-20261210`. Không gán thêm linh thạch, tu vi, inventory, trang bị, cấp, thắng trận, kết quả roll hay phần thưởng. Những thay đổi trực tiếp chỉ là thiết lập người chơi đã có: AUTO đột phá, ngưỡng 20%, lựa chọn săn và AUTO đan.

Hai profile dùng cùng seed: **săn + tu luyện** và **săn + tu luyện + thử luyện đan cùng cảnh giới**. Mỗi ngày đăng nhập một lần, săn tối đa 10 trận với size 1, mode safe, minWin 70, minHP 55 và tối đa một lần thua; nhận thành tựu thực sự đã đạt; mặc vật phẩm đã rơi; bán đồ rời không bảo vệ. Các hành động mua đan vượt ải, lĩnh/học phương, thu thập và xếp mẻ gọi handler thật, trả chi phí thật. 24 giờ lịch cho tối đa 8 giờ mô phỏng theo luật Normal hiện hành.

Kiểm tra sau mỗi ngày: linh thạch và số lượng item không âm/không NaN, ledger tiền đầu kỳ + thay đổi ròng dương − thay đổi ròng âm = cuối kỳ, thời gian hữu hiệu đúng trần 8 giờ, lặp `advance` cùng `lastAt` không tạo thay đổi và `readSave` đọc lại được. Ledger ghi net của từng public action; một lần `advance` có thể chứa cả thưởng chiến đấu và chi phí đột phá nên chưa phải ledger gross từng giao dịch con. Đây là kiểm toán hai chính sách chơi cụ thể; không thay cho phủ mọi build, độ khó, thiết bị hoặc chuỗi thị trường.

## Mốc đã quan sát

Kết quả đầy đủ và trạng thái source nằm trong `ECONOMY_EVIDENCE.json`. Hai profile hoàn thành 90 ngày trong 331.78 giây thực thi. Mã nguồn thay đổi trong khi các luồng làm việc song song: hash đầu `9f71184d46b01dd260a38b31cc60c20bd0cc34a533d64fdc615b047c2cecd0c6`, hash cuối `188631d9b62e93bbf43484e5e0b9063064867577de7c524354ac967854013fd4`. Vì vậy đây là bằng chứng **trước tích hợp cuối**, không phải nghiệm thu release trên một SHA cố định. Cần chạy lại phần liên quan sau đóng băng source.

| Profile | Ngày | Giờ hữu hiệu | Stage | Cấp cảnh giới | Linh thạch | Thắng | Sản phẩm |
|---|---:|---:|---:|---:|---:|---:|---:|
| Săn + tu luyện | 1 | 8 | 5 | 10 | 5 | 10 | 0 |
| Săn + tu luyện | 7 | 56 | 16 | 32 | 488 | 70 | 0 |
| Săn + tu luyện | 30 | 240 | 22 | 20 | 5383 | 300 | 0 |
| Săn + tu luyện | 90 | 720 | 30 | 12 | 21796 | 900 | 0 |
| Săn + tu luyện + thử luyện đan | 1 | 8 | 5 | 10 | 5 | 10 | 0 |
| Săn + tu luyện + thử luyện đan | 7 | 56 | 16 | 32 | 488 | 70 | 0 |
| Săn + tu luyện + thử luyện đan | 30 | 240 | 22 | 20 | 5383 | 300 | 0 |
| Săn + tu luyện + thử luyện đan | 90 | 720 | 30 | 12 | 21796 | 900 | 0 |

Stage 30 là Hợp Thể theo bảng REALMS/STAGES hiện hành. Cả hai profile bắt đầu với 12 linh thạch, 1 `herb`, 0 `essence` do hàm tạo nhân vật cấp; đi đến mốc này bằng nguồn tài nguyên thật của engine. Không phát hiện khoảng dừng tiến cấp liên tiếp 7 ngày trong hai profile. Profile luyện đan học 6 phương, thực hiện 16 lượt thu thập, nhưng không chế được hoặc dùng đan mới. Revision đan bằng 1 là lần bật cấu hình AUTO, **không** được đếm là dùng một viên.

## Phát hiện kinh tế

Chính sách chỉ luyện đan cùng cảnh giới có nguy cơ không theo kịp tiến cảnh giới của nhân vật: nhân vật qua cảnh giới trong khi nghề Luyện Đan chưa có đủ dược liệu/bậc nghề. Các mốc 1/7/30 ngày đã quan sát không chế tạo được đan mới. Đây là giới hạn của chính sách mô phỏng và nhịp nghề cần tiếp tục đánh giá; không phải bằng chứng rằng player không thể luyện bất kỳ đan nào. Profile học việc bổ sung bên dưới đã thực sự luyện và dùng đan mới, kể cả luyện công thức cảnh giới thấp để tích lũy nghề.

Vì chưa tiêu thụ được nguồn đan mới đều đặn ở profile này, kết quả **không xác nhận** mục tiêu rút ngắn tiến cảnh không quá 35%. Tính tham chiếu khi cung ứng dồi dào cũng cho thấy cần hiệu chỉnh nguồn cung: ở Luyện Thể với Trung phẩm, năm viên fixed qua kháng 0/1/2/3/4 điểm cho tổng 24% target. Nếu rate +15% và crit +8% luôn còn hiệu lực, thu nhập trung bình tương đối là `1.15 × 1.18 / 1.10 ≈ 1.234`; thời gian phần còn lại khoảng `0.76 / 1.234 ≈ 61.6%` baseline, tức giảm khoảng 38.4%. Phép tính này cố ý bỏ qua đan độc, chi phí, thời gian chế tạo, expiry và giới hạn tồn kho; đó là kiểm tra kịch bản cung ứng dồi dào, không phải số đo người chơi thường.

30 công thức mới có thời gian dương, input là HERBS có thật và phí dương. Giá bán NPC tối đa theo tham chiếu sản phẩm thấp hơn giá trị nguyên liệu tham chiếu. Phép kiểm này chặn một lớp vòng craft→sale theo giá tham chiếu; không chứng minh mọi vòng mua/bán/đấu giá ở mọi thời điểm đều không có lời. Hoạt động thị trường hiện có vẫn có tồn kho và chu kỳ thời gian thực.

## Profile học việc: 7 ngày có chế tạo và tiêu thụ thật

`scripts/master-alchemy-apprentice.mjs` và `ALCHEMY_APPRENTICE_7D.json` bổ sung chính sách `apprentice_prepare_before_auto`, phiên bản 2. Nhân vật mới vẫn chỉ có 12 linh thạch và một `herb`; không cấp thêm tiền, vật phẩm, XP, cấp nghề, cấp cảnh giới hoặc kết quả roll. Script dừng AUTO bằng thiết lập `stopRank:11` có sẵn, học Luyện Đan và Linh Thực, tự hái nguyên liệu, trả phí xếp mẻ, chờ hết thời gian rồi nhận sản phẩm. Mỗi ngày ưu tiên một lần chuẩn bị đan dùng được trước khi mở lại AUTO; nếu chỉ còn công thức cảnh giới thấp thì luyện để lên nghề và bán đầu ra phẩm thường. Phẩm Cực phẩm/Hoàn mỹ không được dùng hoặc bán bởi chính sách này.

Khi đã đủ tu vi ở ải bắt buộc, script ưu tiên tối đa bốn lượt săn, mỗi lượt tối đa năm trận, để mua đan vượt ải và trả phí đột phá trước khi luyện đan bổ sung. Đây là thay đổi chính sách chơi: phiên bản 1 chi tiền cho buff trước, khiến nhân vật ngày 7 còn dừng tại Luyện Khí cấp 60 với 7 linh thạch. Phiên bản 2 vượt được ải bằng đan mua thật và tiến đến Trúc Cơ cấp 50. Không thay đổi công thức V3, giá, nguồn thưởng hoặc luật đột phá để đạt kết quả này.

| Ngày | Giờ hữu hiệu | Cảnh giới / cấp | Linh thạch | Thắng | XP nghề / bậc | Cấp công cụ | Đan luyện lũy kế | Đan dùng lũy kế | Mẻ luyện cảnh giới thấp |
|---|---:|---|---:|---:|---|---:|---:|---:|---:|
| 1 | 8.227 | Luyện Thể 40 | 3 | 5 | 6 / Học Đồ | 2 | 1 | 1 | 0 |
| 2 | 16.261 | Luyện Khí 20 | 5 | 10 | 12 / Học Đồ | 2 | 2 | 2 | 0 |
| 3 | 24.350 | Luyện Khí 30 | 5 | 15 | 34 / Học Đồ | 2 | 4 | 3 | 0 |
| 4 | 32.396 | Luyện Khí 40 | 10 | 20 | 45 / Sơ cấp | 2 | 5 | 4 | 0 |
| 5 | 40.438 | Luyện Khí 50 | 13 | 25 | 51 / Sơ cấp | 2 | 6 | 5 | 0 |
| 6 | 48.483 | Luyện Khí 60 | 18 | 30 | 57 / Sơ cấp | 2 | 7 | 6 | 0 |
| 7 | 56.730 | Trúc Cơ 50 | 21 | 40 | 93 / Sơ cấp | 3 | 13 | 6 | 6 |

Viên đầu tiên là `pill_time_rate_luyen_the`, Thượng phẩm, được dùng tại Luyện Thể cấp 11 sau **815476 ms**, khoảng **13 phút 35 giây** thời gian chơi hữu hiệu. 35 lượt thu thập cung cấp nguyên liệu cho 13 mẻ thành công; phí mẻ cộng dồn 133 linh thạch. Ledger đan đối soát chính xác **13 tạo ra = 6 dùng + 6 bán + 1 Hoàn mỹ còn giữ**. Mỗi lần dùng đều kiểm cảnh giới của catalog trùng cảnh giới hiện tại và phẩm nhỏ hơn 4. Sản phẩm bán thu tổng 188 linh thạch từ sáu mẻ luyện nghề; mỗi mẻ tiêu bốn Thanh Tâm và hai Kim Chi, phí 11 và thời gian chế tạo thực tế khoảng 122.7 giây sau bonus công cụ/nghề. Thu nhập này cần nguyên liệu thu hái và thời gian thật, không phải vòng hoàn vốn tức thời.

Sáu mẻ cảnh giới thấp xảy ra sau khi vừa lên Trúc Cơ cấp 1, stage 9. Phương Trúc Cơ tương ứng yêu cầu stage 10; Luyện Khí vẫn đủ điều kiện để luyện nghề trong khoảng này. Đến cuối ngày nghề đạt 93 XP, còn dưới mốc 160 XP lên Trung cấp. Kết quả chứng minh đường học việc có thể thực thi; chưa chứng minh nghề luôn theo kịp người chơi chạy nhanh ở tất cả mười cảnh giới.

Tiền cuối kỳ đối soát **12 + 476 − 467 = 21**. Con số 476/467 là tổng thay đổi ròng dương/âm theo public action, không phải gross của từng giao dịch con trong `advance`. Sau mỗi ngày, `readSave` đọc lại thành công; `advance` lặp cùng timestamp không thay đổi state; tồn kho/tiền không âm; mỗi lượt vắng mặt tuân thủ cap 8 giờ. Giờ hữu hiệu nhỉnh hơn `8 × số ngày` vì có thời gian chuẩn bị chủ động trước khi vắng mặt. Không có exception bị ghi trong `blocked` và không có mẻ thất bại ở seed này; đây không phải xác suất thành công 100% của hệ thống.

Lượt cuối mất 1.193 giây máy, hash toàn bộ `dist/game/*.js` đầu/cuối đều là `ddd098bfbfb2bb990b8ac3f0796a668d98e3fa3c3216473f263380809b97ea86`. Source ổn định trong lượt đo này, nhưng vẫn cần gắn với SHA tích hợp cuối. Không chạy lại 90 ngày khi source chưa đóng băng. Mốc **≤35% vẫn NOT_VERIFIED**: profile này dùng seed và lịch săn khác profile đối chứng 90 ngày, nên không được lấy chênh lệch tiến cấp giữa hai profile làm số đo hiệu quả đan. Không có thay đổi runtime mới nào được dùng để sửa kết quả bằng chứng này.

## Review giao dịch độc lập

Đã phát hiện lỗi trong bản action runner đầu tiên: batch cho 100 bước nhưng ring chỉ giữ 64 child receipts. Sau 100 bước, receipt `/0` đã bị loại; retry có thể tiêu tài nguyên lần nữa. Root sửa bằng receipt cấp batch, chữ ký request, expectedRevision bắt buộc và chặn revision cũ sau eviction. Tăng số receipt đơn thuần không phải lời giải được nghiệm thu.

`tests/master-action-review.test.js` chạy fixture stress riêng, có cấp tài nguyên để đạt 100 bước; fixture này **không** được trộn vào mô phỏng kinh tế tự kiếm. Cả 5 test trong lượt chốt đã PASS: từ chối báo cáo/receipt giả khi import, 100 bước/retry/collision/eviction, action ID khác mục đích, bảo vệ stack gắn sao và reserves, chống reentry/cancel không tiêu. Test quan sát thực tế receipt đầu tiên còn lại là `/36` sau batch 100 bước.

Module linh đan được xử lý tương tự: expectedRevision bắt buộc, chữ ký ID+grade+mode+replace+reserve, receipt 48 kết hợp stale revision. Test thử 51 lần thay buff rồi gửi lại request gốc đã mất receipt; request bị từ chối và state không đổi.

Một lỗi online/offline khác đã được tái hiện: AUTO đan bật ở độc 0 làm batch 180 giây thu 784184 tu vi, còn 180 bước một giây thu 790006. Nguyên nhân là decay độc chưa có biên phút trước viên đầu tiên. `trades/time.js` nay đưa AUTO đan vào điều kiện biên phút; regression online và offline đều PASS.

## Tình trạng nghiệm thu

- Cốt lõi 30 đan, 180 tổ hợp phẩm chất, rejection, counters, poison/resistance, rational carry, partition, recipe và queue: đã có kiểm thử runtime cục bộ.
- Nguồn tài nguyên tự kiếm qua 1/7/30/90 ngày: bằng chứng theo các profile và source hash nêu trong JSON; không được gọi là CI exact SHA.
- Mục tiêu cung ứng đan thường ≤35% pacing, mọi vòng kinh tế, toàn bộ build/độ khó: **NOT_VERIFIED**.
- Phủ R15 24 slot công cụ và catalog lớn ngoài nội dung hiện có: **PARTIAL**, không đánh dấu hoàn tất bằng cách nhân record.
- Beta release: các bằng chứng ở đây không tự mở Gate E/H/I.

Lượt kiểm tra tập trung sau profile học việc: `node --check scripts/master-alchemy-apprentice.mjs` thành công; `node --test tests/master-pills-economy.test.js tests/master-action-review.test.js` có **19 PASS, 0 FAIL, 0 SKIP**. Test và script không tiếp tục được sửa sau thông báo đóng băng source để root chạy toàn bộ bộ kiểm thử và gắn bằng chứng vào SHA tích hợp.

## Đối chiếu test legacy với hợp đồng hiện tại

`tests/g4-gates.test.js` từng hardcode 20 cửa ải bắt buộc và `tests/rc041.test.js` yêu cầu ít nhất 15. Mã `breakthroughRules` hiện tại chỉ bắt buộc đan ở cấp 60 của cảnh giới 2–9, tức đúng 8 cửa ải đại cảnh giới. Tiểu cảnh giới và mốc 40/50 không được biến thành tường vật phẩm hiếm. Hai test được sửa để kiểm chính xác toàn bộ 600 vị trí, tập hợp 8 realm/ID, nguồn nguyên liệu/phương đúng gate, giá/tồn kho ở ba chu kỳ và các đan tùy chọn vẫn không bắt buộc. Không nới luật runtime hoặc bỏ kiểm tra nguồn cung.

Fixture RC0.4.0 mang `carry` có mẫu số 1000. Canonical save v8 kế thừa chuyển đổi v7 với mẫu số 100000, vì vậy raw carry phải nhân 100 để giữ cùng giá trị số lẻ. Test nay kiểm cả giá trị sau chuyển đổi và đẳng thức `newCarry/100000 = oldCarry/1000`, saveVersion 8, bản gốc không thay đổi, migrate lặp không đổi, phẩm chất/đan văn và settlement trận vẫn nguyên. Mọi trường cũ khác vẫn được so sánh nguyên vẹn.

Lệnh `node --test tests/g4-gates.test.js tests/rc041.test.js`: 6 PASS, 0 FAIL, không skip. Đây là sửa expectation đã lỗi thời theo contract nguồn được kiểm chứng, không đổi test để che lỗi gameplay.
