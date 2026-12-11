# R14 — chuẩn bị, thử đột phá và ổn định bằng biên nhận thật

Task `SITE-BREAKTHROUGH-RECEIPTS-01` · spec `R4-01-07` · base `cf880eb2e7db1e8183dd2d834e7edea27849359d`.

Trạng thái: **đã triển khai, Node đã kiểm chứng; browser và phát hành còn chờ bản tích hợp**. Batch này bổ sung nguồn biên nhận mà `R4-19-16` cần; chưa triển khai hoặc chứng nhận animation đột phá.

## Chủ sở hữu giao dịch

`game/engine.js` tiếp tục là nơi duy nhất thực hiện chi phí, RNG, pity và tăng cấp đột phá. Phần thân handler Beta cũ giữ nguyên. Wrapper mới chụp số dư và đầu vào ngay trước khi gọi phần thân này, rồi ghi kết quả thật sau một lần gọi đồng bộ. Không dùng timestamp, log, mức tăng cấp quan sát được hoặc revision của IndexedDB làm ID cho một lần đột phá.

| Đường gọi | Hành vi |
| --- | --- |
| Thủ công | `prepareBreakthrough` xác nhận quote và lưu chuẩn bị; `attemptBreakthrough` kiểm tra đúng chuẩn bị rồi gọi handler cũ một lần; `stabilizeBreakthrough` chỉ xác nhận kết quả đã có. |
| Engine auto / offline | `breakthrough` vẫn trả boolean và giữ handler, lịch, giới hạn, threshold, reserve cùng chính sách opt-in cũ; mỗi lần gọi thành công về mặt thực thi có một receipt riêng, kể cả lần vượt ải thất bại. |
| Thiên Cơ `AUTO-02` | Giữ đường `hooks.breakthrough` trong giao dịch ngân sách hiện hữu; receipt nằm cùng bản nháp được commit. |
| Kế hoạch mục tiêu cá nhân | `progress-plans.performAction` giữ lời gọi engine; preview chỉ chạy trên clone. Thực hiện thật ghi receipt cùng chi phí và trạng thái mục tiêu. |

Không có scheduler mới. Metadata chuẩn bị không chặn auto hay client cũ. Auto có thể vượt qua một chuẩn bị đang mở; lần thử thủ công từ chuẩn bị cũ khi đó bị từ chối. Không tự thử lại khi giao dịch đã bị chặn. Reserve của auto tiếp tục do owner cũ kiểm tra; prepare không cấp phép vượt reserve đó.

## Dữ liệu bổ sung và danh tính

Namespace tùy chọn `dao.breakthroughs.version=1` thuộc owner tu luyện. Không tạo state này khi đọc hay render. SaveVersion **8**, IndexedDB **3**, OPT **6**, ruleset **beta-a69dd2d** giữ nguyên.

- `revision`: tăng đơn điệu khi chuẩn bị mới, ghi kết quả hoặc ổn định; không phụ thuộc thời gian hay RNG.
- `serial`: số lần handler đã thực sự chạy. Nhiều lần tại cùng một millisecond vẫn có serial và ID khác nhau.
- `prepared`: ID `break/<revision>`, owner nhân vật, revision, thời điểm, phẩm đan tối thiểu, vị trí xuất phát và signature quote. Không giữ trước tiền/vật phẩm và không tạo khóa gameplay.
- `receipts`: tối đa **64** kết quả gần nhất, mới nhất trước. Mỗi kết quả có `(ownerId, id)`, serial, revision chuẩn bị nếu có, thời điểm, cấp trước/sau, thành công/thất bại, Qi/linh thạch/vật phẩm đã chi và các đầu vào `spent.inputs`.
- `stabilizedSerial`: mốc kết quả đã xác nhận. Ổn định không tăng cấp, trả tiền, cấp thưởng hoặc gọi RNG.

`spent.inputs` ghi tên ID đầu vào, số lượng, nguồn `loose`/`graded`, phẩm và đan văn được `take` chọn. Nguyên liệu khởi đầu dùng chính cơ chế đếm inventory của Beta nên ghi `counted`, không gán phẩm/đan văn không có thật. Số vật phẩm trong receipt lấy từ chênh lệch inventory thật; validator yêu cầu tổng inputs khớp số đã chi. Thứ tự chọn vật tư và công thức chi phí không thay đổi.

Signature gắn owner, vị trí hiện tại, ngưỡng cấp kế tiếp, mode, điều kiện chuẩn bị/khảo nghiệm, chi phí, tỷ lệ, mức mất và đầu vào chính xác. Số dư Qi/linh thạch có thể tăng trong lúc bảng đang mở mà không làm quote hết hạn. Thiếu tiền hoặc vật tư, khóa đan, đổi phẩm/đan văn được chọn, mode, stage, owner hoặc revision đều được kiểm tra lại trước khi chi.

Helper thuần `breakthroughPhase(c, a)` nhận quote `advanceInfo(c, prepared?.minGrade ?? 1)`. UI tính đúng quote này trước khi chiếu phase; quote của phẩm khác được coi là cũ. Có regression phẩm 3/5 sau reload khi trong túi đồng thời có lô phẩm thấp hơn.

Đã rà call chain `applyBreakthrough`: `realmCredit` chỉ cộng đạo điểm; `trackMission → ensureMissions` chỉ cập nhật bucket/counter; `log` chỉ thêm log; `recordBreakthroughResult` chỉ thêm observation. Không có `give`, `addStack`, nhận thưởng hay hook cấp vật phẩm trong lần thử. Vì vậy net inventory delta hiện tại đúng bằng debit. Test bốn nhánh novice/minor/gate success/gate failure, bật observation và để nhiệm vụ đủ điều kiện nhận thưởng, xác nhận không auto claim hoặc cộng lại cùng vật phẩm. Nếu sau này thêm item reward vào call chain, phải tách debit khỏi award và cập nhật hợp đồng receipt; không giữ phép đo net này một cách ngầm định.

Khi gọi lại cùng ID và revision chuẩn bị, owner trả clone của receipt đã ghi với `replayed:true`; không gọi handler hoặc RNG. ID bị đẩy khỏi danh sách 64 kết quả cũng không được tái sử dụng: revision đơn điệu, ID mới và chuẩn bị hiện tại phải khớp. Receipt không được dùng để cấp lại kết quả sau import. Danh tính cho consumer là cặp **ownerId + id**, không dùng ID đơn lẻ giữa các nhân vật.

Validator yêu cầu serial liên tục trong cửa sổ lưu, ID duy nhất và tăng đúng thứ tự revision. Chuẩn bị mới phải có revision lớn hơn receipt mới nhất. Receipt cũ chưa xác nhận không thể ổn định đè lên chuẩn bị mới; tránh tạo state có prepared revision khác ledger revision.

## Ghi/lưu, import và giới hạn tương thích

UI dùng `mutate → settleSlot → editSlot` hiện hữu. Callback vẫn chạy khi retry để `settleSlot` hoàn thành vòng quyết toán; idempotency nằm trong owner đột phá. Không gắn một `operationId` của DB cho cả vòng settle: đường duplicate của DB bỏ qua callback, trong khi settle hiện cần callback đặt cờ hoàn tất.

Namespace mới theo cùng character draft, current/backup, writer fence và transaction IDB3 sẵn có. Không thay schema, thêm object store, đọc tài khoản khác hoặc sửa dữ liệu người chơi. Trường mở rộng chưa biết trong ledger, prepared, receipt và character được giữ; prepared đã dùng được chép vào `receipt.preparation`, kể cả khi auto thay thế nó. Export/import vận chuyển metadata như các field nhân vật khác; import đổi character ID nhưng giữ owner gốc của lịch sử, và không chạy lại handler.

Client R14 nhận biết `dao.breakthroughs.version >= 2` là **NewerSave** trước validation thông thường. `selectCopy`, import preview và import không chọn backup cũ thay cho primary có namespace tương lai. Reader Beta-adapter cũng không chuyển lỗi này sang đường chuyển đổi Beta.

Client OPT6 trước R14 không nhận biết namespace mới và giữ nó như trường chưa biết. Client đó vẫn có thể tiến triển theo handler cũ mà không bổ sung receipt mới. Batch này không tuyên bố đã khiến mọi client cũ từ chối version tương lai: không thể có bảo đảm đó khi giữ OPT6/Save8 và không đổi reader cũ. Metadata không khóa gameplay; khi trở lại R14, vị trí/quote không còn khớp sẽ yêu cầu chuẩn bị lại. Lịch sử đã tồn tại không được dùng để suy đoán những lần đột phá mà client cũ không ghi.

## Giao diện

Bảng Tu luyện có ba bước nhỏ ngay trong trang: **Chuẩn bị → Thử đột phá → Ổn định**. Kết quả ghi cấp mới hoặc thất bại, Qi/linh thạch đã dùng, tu vi còn lại và tên/số lượng/phẩm/đan văn vật phẩm đã dùng. Bỏ popup thành công/thất bại lặp từ handler app cũ. Nút chuẩn bị tại màn Lịch luyện đưa tới Tu luyện để bước thử thực sự có thể truy cập. Không để người chơi ở một nút đã chuẩn bị nhưng không có bước tiếp theo.

View chỉ đọc, dùng disabled state khi bận/read-only và không tự tạo receipt. Controller giữ kiểm tra character ID sau thời điểm thao tác được xếp vào hàng; nút cũ mang ID/revision chuẩn bị cụ thể nên click lặp không trả phí lần nữa.

## Kiểm chứng và phần còn lại

- Bài mới kiểm tra handler thật cho thành công, thất bại, exact input lots, duplicate sau reload/ổn định, quote/owner/revision/stage/lock cũ, reserve auto, nhiều lần cùng timestamp, chia thời gian auto, `AUTO-02`, kế hoạch mục tiêu, bounded history, import bảo toàn metadata, future primary/no fallback, validator dữ liệu bất nhất, ba bước UI và retry qua settle.
- Đối chiếu Beta oracle đóng băng cùng các bài rules/guide/busy, cultivation records, UI, progress và storage boundaries. Kết quả máy đọc và hash source/log nằm trong `SITE_BREAKTHROUGH_RECEIPTS_R14_QA.json`.
- Bài settle dùng edit callback kiểm thử, không phải IndexedDB trình duyệt. UI dùng renderer/controller thật trong Node, chưa đo layout hay event DOM trình duyệt.
- Root cần tích hợp sau R13, chạy gate toàn bộ/build/release manifest, rồi kiểm tra browser thật: prepare/reload/attempt/reload/duplicate/stabilize; quota abort và writer takeover; import/export/future-version primary không fallback; 320/375 px; nút từ Lịch luyện và đổi nhân vật; auto/offline đang có chuẩn bị cũ.

Không sửa release ID, cache manifest, checkpoint tổng, main, Beta, STABLE hoặc remote. Đây là commit độc lập để review/cherry-pick, không phải chứng nhận phát hành hay hoàn thành toàn bộ R4.
