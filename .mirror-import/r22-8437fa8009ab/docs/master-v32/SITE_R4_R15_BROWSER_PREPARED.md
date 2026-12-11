# R15 — Bộ kiểm thử browser đã chuẩn bị

Trạng thái: **PREPARED_NODE_VERIFIED_BROWSER_BLOCKED**. Chưa chạy browser trên SOURCE R15; chưa phát hành. Parent đang đóng băng runtime và các gate tích hợp. Không dùng kết quả của nhánh song song làm bằng chứng cho nhánh này.

## Phạm vi143 nhóm chức năng

Giữ135 nhóm R14 và thêm8 nhóm. Bằng chứng projection tại `evidence/r15/browser-preflight/RETAINED_PROJECTION.json` xác nhận các assertion cũ khớp sau khi bỏ phần mới và đảo đúng thay đổi metadata, WebP51→52, các exact portrait256 hợp lệ, cùng dòng trắng phân cách. Không giảm kiểm tra gameplay.

| Nhóm mới | Số nhóm | Phạm vi dự kiến khi chạy browser |
|---|---:|---|
| Bảy chương đã đối chiếu |1|140 nhiệm vụ hiện có realm4–10; reward tổng716/820/924/1028/1132/1236/1340; actual visit/talk/claim; .04 chưa kết chương, .20 kết chương; giữ80main trước đó.|
| Chân dung gấu |1|ID cũ blackwolfking, tên runtime Hắc Hùng Bá Chủ, ảnh256; grid32/detail64; focus đúng actor;6 trạng thái codex, nhận10 linh thạch và chống lặp.|
| Hiệu ứng kỹ năng |1|DOM/CSS tại320/375, trần32/16/0, state/RNG như nhau; một lượt cast qua DB thật, đọc lại/import không phát lịch sử; dọn node và giảm chuyển động.|
| Biên nhận và glow |5|Chuẩn bị/thử/ổn định; stale/replay; transaction abort; takeover; auto nhiều lượt cùng thời điểm; import/future fence; glow tối đa1.|

Tệp `qa/r14-breakthrough-browser.js` được giữ đúng byte từ helper đã audit. Nhãn R14 trong tên test là provenance; nó không cấp PASS cho R15. Helper không bao phủ AUTO selector6 hoặc trường hợp prepared5 cùng tồn tại lô grade1: hai sửa lỗi đó vẫn được mô tả đúng là Node coverage riêng.

## Preflight đã thực hiện

25/25 bài PASS,0 lỗi,0 bỏ qua:15 fixture/preflight R15 mới,2 reserve R14 hiện hữu và8 audio preflight hiện hữu. Bốn chương trình QA parse thành công. Constructors dùng strict reader, các owner thực và memory writer có cùng bước canonicalization hiện tại. Bảy chapter fixture đi qua toàn bộ claim, firstNPC controls, endpoint/replay và giữ unknown fields. Receipt fixture kiểm novice/minor/gate success/gate failure, phân đoạn3 auto cùng timestamp và future-primary không fallback.

Đây không phải IndexedDB hoặc browser thực. Không có số đo pixel, animation, performance hay native audio mới từ lần chạy Node này. Log thô giữ local; JSON chỉ lưu kết quả và hash. Source hash của owner được ghi trong `evidence/r15/browser-preflight/PREFLIGHT.json`; final immutable SOURCE sẽ do parent cung cấp sau gate tích hợp.

## Audio độc lập

Giữ nguyên14 nhóm audio và behavior của standalone harness. Chỉ đổi nhãn/artifact R14 sang R15; đảo phép thay nhãn khôi phục chính xác file cũ. Đây là hash mới được ghi rõ, không gọi là retained SHA. Bản audio vẫn cần trusted click, native context, quan sát panel/focus/draft, cùng synthetic readonly slot để tách autosave nền. Không coi mock Node là kiểm chứng native audio hoặc khả năng nghe âm thanh.

## Giới hạn quan sát dự kiến

Decode ảnh sẽ được ép eager với timeout hữu hạn. Cache trống trước yêu cầu và có sau tải có thể chứng minh first demand; không chứng minh trình duyệt tự kích hoạt lazy theo viewport. Skill comparison20 giây là thời gian mô phỏng được chạy đồng bộ, không là benchmark thời gian thực. Các fixture cấp trước stage/tài nguyên/objective chỉ kiểm hợp đồng, không chứng minh natural progression. Replay không có operationId chỉ đòi current state không đổi; ca storage operationId mới yêu cầu toàn envelope không ghi lại.

Chưa start/stop/retry Preview hoặc gọi CUA. Khi có quyền sử dụng Preview, phải kiểm metadata SOURCE/harness/runtime/fresh namespace đúng trước Run143, sau đó chạy audio14 bằng tham số nguồn rõ ràng. Bảo toàn mọi lần FAIL và kiểm sourceEnd; không gán HTTP200 thành gameplayPASS.
