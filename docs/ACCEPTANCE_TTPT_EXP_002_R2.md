# Nghiệm thu TTPT-EXP-002-R2 — V0.4.4 Vạn Pháp Đồng Tu

> Cập nhật sau phát hành 10/12/2026: Chủ dự án đã cho phép Preview và Beta; Gate H–I đã PASS tại runtime e8d5584. Các dòng giữ deploy trong tài liệu này ghi trạng thái lịch sử trước quyền mới. Xem [báo cáo phát hành](RELEASE_TTPT_EXP_002_R2.md) và [checkpoint hiện hành](../CHECKPOINT.json).

**Phạm vi:** Phàm Giới Thiên. **Ngày:** 10/12/2026, Asia/Ho_Chi_Minh.

**Kết quả kỹ thuật:** A–G PASS tại source `c9375589179c48ddd91b2ad1264652018a3be13b`, tree `ccaabbff05dba98040ffca8a8d5b952037a58760`. [GitHub Actions 48369263795](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48369263795) đã completed/success. H–I **BLOCKED** bởi lệnh không deploy còn hiệu lực. Đây chưa phải bản Beta mới đã phát hành.

Bản mã mang version `0.4.4-alpha.1`, saveVersion8. Nhánh hiện hành duy nhất cho phát triển tiếp: [development/consolidated-source](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/tree/development/consolidated-source). Commit hồ sơ sau bản mã này chỉ cập nhật tài liệu và biên nhận; CI trên HEAD cuối phải được đối chiếu riêng trong checkpoint cuối cùng. Không dùng CI của commit trước để tuyên bố commit sau đã chạy.

## Bảng nghiệm thu A–I

| Gate | Trạng thái | Bằng chứng và phạm vi |
|---|---|---|
| A — Nguồn/phạm vi | PASS | Base `caddce14` được xác minh byte theo172 blob; đối chiếu Beta/main/STABLE/rollback; phạm vi R2 đã phê duyệt; hợp nhất trên nhánh phát triển |
| B — Lập trình lõi | PASS | 264/264 Node tests; các hệ thống mới hoạt động qua engine và bộ xác thực; build96 assets |
| C — Tích hợp | PASS | Nút và form thật cho rèn/dung hợp/đồ giám/nhiệm vụ/pháp bảo/trận pháp/đồng hành; trận thực có1 thú + 1 khôi lỗi, chiêu pháp bảo, hộ chủ và tiêu năng lượng; giao dịch/nhận thưởng được lưu |
| D — Dữ liệu/migration | PASS | Fixture tổng hợp từ build STABLE chính thức; V0–6→7→8, carry chỉ nhân100 một lần;7→8 không nhân lại; tu viBigInt/tiền/tiến độ được giữ; preserved giữ đúng cặp current/backup; tương lai bị từ chối; reload/offline/reconnect đạt |
| E — Cân bằng | PASS |20 ca365 ngày,2 ca1095 ngày,6 caR2 ×365 ngày tự kiếm; riêng2.400 tổ hợp+30 trậnBoss có fixture cấp tài nguyên; không trộn hai loại bằng chứng |
| F — UX/PWA | PASS trong phạm vi Chromium |92 kiểm tra browser;36 bố cụcR2 trên9 màn hình và20 bố cụcGate H trên5 màn hình tại 320/390/768/1366; toàn bộ assetmới có trongcache; networkclient failclosed và serverngắtthật trả503 từSW |
| G — CI độc lập | PASS | Actions48369263795 đúngSHA; cả regression và browser-qa success;0 Node fail/skip,0 JSerror; artifact cóSHA256 vàSOURCE_SHA |
| H — Preview/phát hành | BLOCKED | Lệnh không deploy. Không có Preview/Beta của source R2; không có nghiệm thu điện thoại thật cho bản này |
| I — Sau phát hành | BLOCKED | Phụ thuộc H. Chưa có runtime mới để xác minh alias/assets/log sau phát hành |

**Phân biệt hai tên Gate H:** bộ kiểm thử *Gate H tương thích dữ liệu* kế thừa từ công việc trước đã PASS trong D/F; *Gate H phát hành* của pipeline A–I hiện vẫn BLOCKED. Không gộp hai trạng thái.

## Tính năng đã có trong mã

- **Tu luyện và đột phá:** checklist chỉ rõ thiếu gì và đi tới nguồn; tĩnh tâm miễn phí30 giây tăng đạo tâm/căn cơ luyện tập; bỏ chặn căn cơ/đạo tâm ở tiểu tầng không phù hợp; giữ tu vi dư, cách trừ tài nguyên, dự trữ và tự động của EXP-001 V2. Căn cơ luyện tập không thay linh căn bẩm sinh.
- **Trang bị:**20 ô khác nhau,125 mẫu; mở ô/cường hóa/tinh luyện/lỗ ngọc theo cảnh giới; trần+50/25 sao/5 lỗ,50 loại ngọc gồm5 loại×10 cấp. Cường hóa nhanh có ngân sách/lần tối đa; tẩy luyện giữ thuộc tính gốc đến khi chọn ứng viên; khóa tối đa2 thuộc tính.
- **Dung hợp/kế thừa:**3 món cùng loại/phẩm chất/đại cảnh giới; bảo vệ đồ đang mặc, khóa, yêu thích, liên kết hoặc gắn đồng hành; trả ngọc của cả hệ mới và artisan cũ; kế thừa một lần. Cộng hưởng theo bộ2/4/6/8, tổng cường hóa/tinh luyện/ngọc/phẩm chất.
- **Pháp bảo riêng:**36 mẫu,6 loại;4 vai trò bản mệnh/chiến đấu/tu luyện/thám hiểm; cấp50, tinh luyện25, thức tỉnh5, khí linh10 với điều kiện nâng hợp lệ. Không gắn một pháp bảo vào hai vai trò.
- **Linh thú:**40 loại, không vượt50; có loài riêng cho từng đại cảnh giới;1 xuất chiến;10 ô trang bị,tu vi/cấp/cảnh giới,4 kỹ năng,phẩm chất,tiến hóa,thân mật,nuôi dưỡng,ấp,truy tìm. Pet cũ được kế thừa với dấu UID và giữ trường dữ liệu cũ.
- **Khôi lỗi:**20 loại, mở sau linh thú;1 xuất chiến độc lập với thú;12 ô trang bị,tu vi/kỹ năng,phẩm chất,tiến hóa,năng lượng và chiến thuật. Tối đa1 thú + 1 khôi lỗi cùng nhân vật chính.
- **Trận pháp:**30 mẫu,1 tâm trận+4 trận kỳ;1 chiến trận+1 trận ngoài chiến đấu; hiệu ứng tùy bối cảnh, không cộng đôi mọi nơi.
- **Cơ duyên:**37 tổ hợp nối ngũ hành/trang bị/pháp bảo/đồng hành/trận pháp; có điều kiện hiển thị, chỉ số, chiêu liên kết, hồi chiêu và nhận cơ duyên một lần.
- **Đồ giám/nhiệm vụ/nguồn:**20 nhóm,1.375 mục nội dung thực có; thưởng khám phá/mốc một lần, nghiên cứu; nhiệm vụ ngày/tuần theoUTC+7,12 hành trình,36 thành tựu; kiểm quay lui đồng hồ/nhận lặp. Vật phẩm có nguồn thật, điều kiện mở và nút tới hoạt động; phần thưởng, nhật ký, chiến lợi phẩm và ngọc đang khảm cũng mở được thông tin.

Chi tiết contract và các mốc realm tại [implementation](IMPLEMENTATION_TTPT_EXP_002_R2.md), số liệu kinh tế/sức mạnh tại [QA natural/balance](QA_EXP002_NATURAL_BALANCE.md).

## Kết quả định lượng

| Kiểm thử | Kết quả |
|---|---:|
| Node regression |264/264 PASS,0 skip |
| Build |96 tài nguyên game |
| Chromium |92/92 PASS,0 lỗi JavaScript |
| Natural nền,365 ngày |20/20 PASS,5 độ khó |
| Natural600 cấp,1095 ngày |2/2 PASS,hai build normal hoàn tất |
| NaturalR2,365 ngày |6/6 PASS,checkpoint7/30/90/180/365 |
| Kiểm giữ dự trữ trongR2 natural |11.556 lần,0 vi phạm |
| Reload/cùngtimestamp/nhậnlặp trongR2 natural |25.159 lần,0 lỗi |
| Ma trận đồng hành tổng hợp |2.400/2.400 PASS |
| TrậnBoss tổng hợp |30/30 hoàn tất |

Ngày365 của6 caR2: easy đạt R10 L60 cả hai; normal R10 L29/R10 L57; inverse R8 L57/R9 L37. Mỗi ngày mô phỏng một phiên chủ động khoảng10 phút và tiến trình offline theo giới hạn độ khó. Tất cả đều tự kiếm và vận hành4 pháp bảo,1 thú,1 khôi lỗi,2 trận pháp vào checkpointngày 7. Không suy ra mọi người chơi đều đạt cùng mốc hoặc đã tối đa toàn bộ trang bị trong365 ngày.

Bộ stress có cấp tài nguyên kiểm riêng: cộng hưởng thiết bị chạm25%; bonusATK thô49% được chặn45%; nguồn cơ duyên≤12%; sát thương đồng hành lớn nhất24,58%ngân sách đòn cơ bản danh nghĩa60 giây, dưới ngưỡng kiểm50%. Đây không phải cam kết DPS/PvP cho mọi tình huống.

Trận UI đã quan sát: `altar_elite_3`, thắng3656 ms, đồng hành gây254 sát thương, pháp bảo/cơ duyên310, mỗi đồng hành 4 lượt, năng lượng khôi lỗi còn95 và được lưu đúng.

## Lỗi đã sửa trước khi chốt

Rà soát chéo đóng các lỗi mất ngọc artisan khi dung hợp/phân giải; preset lấy lại UID của đồng hành; đường kế thừa legacy vượt cảnh giới; artisan sửa đồ đồng hành hoặc ghi đè ứng viên tẩy luyện; nhập pháp bảo/trận pháp vượt điều kiện; trang bị vào ô chưa mở; cấp nâng trận vượt trần. Đường kế thừa hợp lệ vẫn hoạt động và giữ ngọc/ấn từng món.

CI1 phát hiện tràn ngang Tu luyện tại 768 px; đã sửa cột theo chiều rộng nội dung và ô số co được. CI2 phân biệt client offline với kết nối thực củaService Worker: ứng dụng đã failclosed, harness được bổ sung bước dừng thật localhost và vẫn bắt buộc503. CI3 phát hiện tên trang bị dài tràn ô320 px; đã cho chữ xuống dòng, không che hoặc cắt nội dung. CI4 đạt toàn bộ.

## Dọn dẹp và lưu trữ

Đã đưa **25 tệp** vào thùng rác, có biên nhận thành công theo từng ID:4 TEMP,8 gói nguồn (dev1–6/rc1–2),8 reviewpack,5 checksum. Hash được đối chiếu lại trước thao tác. Các gói nguồn chỉ được dọn sau khi có source/QA/checkpoint hợp nhất đã lưu và xác minhchecksum. Tìm kiếm thông thường sau thao tác không còn trả25 tệp này; connector không liệt kê nội dungTrash, nên không dùng tìm kiếm rỗng như bằng chứng xóa vĩnh viễn.

[Manifest](CLEANUP_MANIFEST_20261210.json) và [biên nhận](CLEANUP_RECEIPTS_20261210.json) ghi đầy đủ. Không xóa vĩnh viễn hoặc xóa nguyên folderRC2 chứa hotfixRC3/Gate H. Tài liệu bàn giao cũ chuyển `docs/archive/`; các workflow trùng/import một lần được loại khỏi luồng hiện hành.

Giữ STABLE, Beta, rollback, Gate H, EXP-001 V2 và dữ liệu người chơi. `main` vẫn `f755eec6d586f13d57df3da1265fd49afa946d04`. Beta hiện vẫn là V0.4.2-beta.1/runtime`705001944bda91bcf81da02585a3b5bf220b6f30`, deployment`dpl_HytgNojn1EmcbedpWoRKigUx7sxs`. Không phát sinh môi trường/dịch vụ trả phí.

## Checkpoint và điều kiện tiếp tục

[Hồ sơ checkpoint](https://drive.google.com/drive/folders/1vErDAu419vT_tYtGgMtwiN5EyxjGDzpY) gồm mã nguồn, CI artifact, báo cáo, manifest và checksum. Nguồnc937 được lưu trước cleanup tại [gói nguồn](https://drive.google.com/file/d/1SHWNw0J-KYxSnDIr81m2hLwS0RC9SrwQ/view), [bằng chứng](https://drive.google.com/file/d/1lCBfQEn9URDM7aWiHOG5rXXkYiOHNP9A/view), [checkpoint](https://drive.google.com/file/d/1TnfuHGczoatZNh-yXA9zuo4bSRdV7Ur4/view).

Chỉ tiếp tục H/I khi lệnh không deploy được thay đổi rõ ràng: tạo Preview đúng mã đã kiểm, xác minh runtime/assets, hoàn tất nghiệm thu bổ sung cần thiết, phát hành vào đúng projectBeta rồi xác minh alias/log/rollback. Không merge main hoặc ghi đè STABLE. Không đưa save8 ngược vào runtime 6/7; luôn giữ save8 và bản preserved phù hợp.

Phạm vi hiện tại là Chromium trênLinux với các viewport mô phỏng. Chưa xác minh Android/iOS thật, Safari/Firefox, hoặc runtime R2 trên môi trường live. Không chỉnh bản lưu người chơi thật; không tuyên bố mọi thiết bị đều không có lỗi. Dữ liệu game vẫn thuộc trình duyệt/origin đang chơi.
