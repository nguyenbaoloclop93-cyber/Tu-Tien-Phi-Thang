# Triển khai TTPT-EXP-002-R2

> Cập nhật sau phát hành 10/12/2026: Chủ dự án đã cho phép Preview và Beta; Gate H–I đã PASS tại runtime e8d5584. Các dòng giữ deploy trong tài liệu này ghi trạng thái lịch sử trước quyền mới. Xem [báo cáo phát hành](RELEASE_TTPT_EXP_002_R2.md) và [checkpoint hiện hành](../CHECKPOINT.json).

Ngày hồ sơ: 10/12/2026, Asia/Ho_Chi_Minh. Ứng viên V0.4.4-alpha.1, save8. Hồ sơ này ghi implementation và kết quả cục bộ trước CI; kết quả CI và release được chốt bằng đúng SHA tại checkpoint tiếp theo, không suy diễn từ tài liệu.

## Nguồn, giới hạn và phương án lưu trữ

Base: caddce14d41f2504c23c9812c8611a7399cf057c. Runtime base tương đương Beta705001944bda91bcf81da02585a3b5bf220b6f30. 172 blob base đã được đối chiếu SHA Git. Bộ Gate H fixture STABLE và QA được nhận từ nhánh384453c6e5d645ac8150d268e1c4c964fff48e99, không nhập runtime cũ đè code mới. Nhánh hiện hành là development/consolidated-source; main, STABLE, Beta, rollback và EXP-001 không bị đổi.

Lệnh không deploy còn hiệu lực. H và I của ứng viên phải BLOCKED dù A–G đạt. Không có chi phí dịch vụ mới; workflow chỉ đọc repository, chạy QA và xuất artifact. vercel.json tắt deployment từ Git trong nhánh này.

## Hợp đồng tính năng và bằng chứng

| Nhóm | Implementation | Kiểm thử chính |
|---|---|---|
| Tu luyện/đột phá | engine, breakthrough-rules, heart/ascension-trials, dao-play/time; free calm30s, checklist nguồn, quick/steady/perfect | exp002-cultivation, qi-accumulation-v2, core-breakthrough-v3 |
| 20 ô/cường hóa/tinh luyện/ngọc/dung hợp | expansion/catalog, gear; equipment; 125 mẫu trang bị và 50 loại ngọc theo cấp | exp002-gear, exp002-adversarial |
| Pháp bảo riêng/trận pháp | expansion/artifacts; 36 pháp bảo,30 trận,4 vai trò; giới hạn realm/prerequisite | exp002-gear, exp002-combat, adversarial |
| Linh thú/khôi lỗi | companion-catalog/companions;40 thú/20 khôi lỗi;1+1 xuất chiến,10/12 ô trang bị | exp002-companions, exp002-combat |
| Cộng hưởng/cơ duyên/chiến đấu | gear.resonance, synergy;37 tổ hợp; snapshot trận, cooldown và cap | exp002-combat, battleflow, UX002 |
| Đồ giám/nguồn/nhiệm vụ | sources/codex/quests;20 loại; thưởng1lần,12 truyện,36 thành tựu | exp002-collection, exp002-browser-checks |
| Lưu, migration, offline | storage, validate; save8, legacy carry precision, original preserved | gateh-real-stable040, gateh-browser, browser.html, qi-browser |
| UI/PWA | 9 màn hình chính mới/cập nhật, dialog chi phí, star/rarity, source links, SW assets | exp002-browser-checks;320/390/768/1366 |

### Mốc mở khóa

| Đại cảnh giới (số thứ tự trong Phàm Giới) | Ô trang bị | Cường hóa | Tinh luyện | Lỗ ngọc |
|---|---:|---:|---:|---:|
| Phàm Nhân /1 |9|10|0|1|
|2|11|15|5|2|
|3|13|20|8|2|
|4|15|25|10|3|
|5|17|30|15|3|
|6|18|35|18|4|
|7|20|40|20|4|
|8–10|20|50|25|5|

20 loại ô luôn được hiển thị; ô chưa mở chỉ rõ cảnh giới. Mỗi ô có ID riêng. `relic` cũ giữ ID/dữ liệu và hiệu ứng, hiển thị Pháp ấn; hệ pháp bảo mới nằm riêng trong expansion.artifacts. Không mất món cũ do đổi tên.

### Cân bằng và chống trùng

Tiểu tầng/tiểu cảnh giới không bắt người chơi hoàn tất các điều kiện đạo tâm của đại cảnh giới. Đại cảnh giới có checklist cứng, có đường luyện tập miễn phí và nguồn đan thực. Tĩnh tâm tăng resolve/mind, giảm tâm ma và bồi dưỡng căn cơ luyện tập; không đổi linh căn bẩm sinh. Giữ BigInt tu vi dư, dự trữ và thứ tự trừ tài nguyên EXP001 V2.

Các cộng hưởng được chặn theo nguồn; tổng bonus của nhóm mở rộng lên chỉ số chính bị giới hạn45%, synergy12%, từng nguồn có cap riêng. Linh thú và khôi lỗi là actor có HP/MP/cooldown riêng; ATK của từng loại không vượt16%/24% ATK chủ nhân. Mức này là cap ATK, không được diễn giải thành tỷ lệ DPS mọi trận. Proc cơ duyên có hồi chiêu chung và không tự kích hoạt đệ quy. Khôi lỗi tiêu năng lượng; hồi chiêu và loadout được chụp vào trận.

Dung hợp dùng ba món cùng ô, phẩm chất và đại cảnh giới; món đang mặc, được khóa, yêu thích, liên kết hoặc gắn đồng hành bị loại. Hai vật hiến bị tiêu, vật đích giữ cấp cao nhất; trả cả ngọc hệ mới lẫn tinh thạch artisan cũ. Tẩy luyện giữ thuộc tính gốc đến lúc chấp nhận bản ứng viên. Kế thừa chuyển một lần; preset cũ không thể lấy lại UID đã gắn đồng hành. Validator từ chối vượt điều kiện nâng pháp bảo/trận pháp và ô chưa mở.

Phần thưởng đồ giám/điểm mốc/nhiệm vụ dùng trạng thái đã nhận; tuần bắt đầu thứ Hai, ngày theoUTC+7, đồng hồ tiến đơn điệu chống quay lui để nhận lại. Nguồn vật phẩm chỉ đi đến màn hình/hoạt động, không tự tiêu tiền hoặc tự khởi chiến.

## Kết quả cục bộ trước CI

- 264/264 Node tests PASS,0skip,0fail; build96 game assets. Log của đợt chạy được đóng gói cùng hồ sơ QA.
- Natural cũ:20/20 kịch bản365ngày,5 độ khó; checkpoint7/30/90/180/365. Hai build normal1095ngày đều hoàn tất600cấp. Tất cả nguồn tu vi/linh thạch/đan đến từ gameplay theo policy của harness.
- Natural R2:6 kịch bản365ngày easy/normal/inverse ×guardian/cultivator; mỗi ngày10phút thao tác và idle theo cap, không cấp tài nguyên. Kết quả chi tiết trong exp002-natural-economy.json; so sánh nhịp độ phải xét policy tương ứng, không đồng nhất với harness tu luyện cũ.
- Kiểm thử được cấp sẵn tài nguyên dùng cho biên +50/25sao/cấp10ngọc, combo, tài nguyên âm, receipt lặp và UI cấp600. Nó không chứng minh người chơi tự kiếm đủ các mốc tối đa trong365ngày.
- Chromium sẽ chạy tại CI trên đúng SHA. Máy thực thi cục bộ thiếu binary Chromium; không gắn PASS cục bộ cho browser. Giả lập viewport không phải nghiệm thu thiết bị thật.

## Dọn dẹp

Manifest chứa25 tệp được đề xuất trash, gồm4TEMP đã xác minh và21 gói/review/checksum cũ phải chờ checkpoint hợp nhất. Các hồ sơ GateH, EXP001V2, Beta, STABLE, rollback và bản sửaRC3 nằm trong folderRC2 được bảo vệ. Không xóa cả folder chỉ vì tên cóRC2. Trash có thể phục hồi; không permanent delete.

Workflow import-g4, g8-qa và CI trùng được loại khỏi luồng hiện hành; workflow player-beta-ci là lối CI duy nhất của nhánh hợp nhất. Các tài liệu bàn giao cũ chuyển archive để tránh nhầm entry point. Nhánh lịch sử được giữ khi là bằng chứng rollback hoặc chưa có quyền xóa ref; một nhánh hiện hành không có nghĩa xóa toàn bộ lịch sử Git.
