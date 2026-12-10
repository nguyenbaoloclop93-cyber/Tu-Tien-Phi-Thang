# TTPT-OPT-001-R2 — checkpoint CI aca5c49

## Kết luận tại mốc kiểm tra

**Đã triển khai mã cho toàn bộ 15 nhóm OPT-01–15, 24 chức năng tự động, 6 chiến lược và Thiên Đạo UI 2.0; V0.4.5 chưa được phát hành.** Candidate `aca5c493591d68cd2e981982ad82fedf5ad86c3e` đạt kiểm thử cốt lõi, tích hợp, dữ liệu và invariants kinh tế. Gate F còn thiếu hai mục tiêu hiệu năng, vì vậy Gate G chưa đạt, Gate H bị chặn và Gate I chưa bắt đầu. Đây là checkpoint lịch sử của candidate đã kiểm, không phải xác nhận cho thay đổi nghiên cứu sau mốc này. [Checkpoint](checkpoints/OPT_R2_ACA5C49_CI_HOLD.json) · [CI thực](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48461291780).

Người dùng đã cho phép thực hiện đến Gate I và phát hành Beta sau khi đủ điều kiện, không cần xin lại trong phạm vi đã duyệt. Quyền này tiếp tục có hiệu lực; các điều kiện phát hành vẫn bắt buộc. CI của aca5c49 kết thúc **failure do enforcement hiệu năng**, dù bước browser E2E đã PASS. Không gán failure này cho lỗi QA bất đồng bộ đã được sửa, cũng không gọi browser PASS là toàn bộ CI PASS. [Bằng chứng browser/job](qa/opt-r2-aca5c49/browser/verification-summary.json) · [Run identity](qa/opt-r2-aca5c49/economy-run-identity-final.json).

## Nguồn được cố định

| Thành phần | Giá trị đã đối chiếu |
| --- | --- |
| Nhánh thực hiện | `feature/ttpt-opt-001-v045` |
| SOURCE_SHA đã kiểm | `aca5c493591d68cd2e981982ad82fedf5ad86c3e` |
| Tree của candidate | `5a7b5fea9ee0f856b6e4ea4db7c4b1f6b08ee5ba` |
| Consolidated-source / BASE_SHA | `4db4f86f3261aa415ee85cc86cc56747de86bb94` |
| Runtime baseline V0.4.4 | `e8d55847901d47d1b8a22caa79dd65c05a338165` |
| CI run / attempt | `48461291780` / `1` |
| Giờ bắt đầu CI | 10:02:44 ngày 10/12/2026, UTC+7 |
| Runtime SHA-256 của natural/offline | `ed51c22e55a1b0aea1bec3a3378aee2b356580af1eca8b86654283f954121277` |
| Phiên bản khai báo trong package | `0.4.5-beta.1`; là nhãn candidate, chưa phải bản Beta đã phát hành |

Archive CI chứa **290 tracked file, 290/290 file khớp byte** với source được đóng băng; build sinh danh mục **127 assets**. Git archive comment và `SOURCE_SHA.txt` cùng trỏ aca5c49. `source_sha` trong checkpoint luôn giữ SHA đã kiểm này, kể cả khi commit hồ sơ hoặc HEAD về sau thay đổi. [Xác minh archive](qa/opt-r2-aca5c49/source/source-verification.json) · [Nguồn package/spec tại candidate](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/tree/aca5c493591d68cd2e981982ad82fedf5ad86c3e).

Checkpoint cũ được bảo toàn nguyên byte tại [OPT_R2_5CBEE68_CI_HOLD.json](checkpoints/OPT_R2_5CBEE68_CI_HOLD.json), SHA-256 `99fc4ff1ee706a9355ace4a64c8d466d1db3672f35c5d2071131a01c57f33b41`. Bản mới là checkpoint v2 độc lập; [provenance](qa/opt-r2-aca5c49/checkpoint-provenance.json) ghi hash checkpoint, config manifest và các tệp bằng chứng được chép nguyên byte.

## Phần triển khai đã có

Các nhóm dưới đây có mã triển khai và được bao phủ trong bộ kiểm thử của candidate. Riêng acceptance hiệu năng của OPT-06 vẫn chưa hoàn tất; không chuyển mục tiêu thiếu thành PASS. Hợp đồng, mặc định và giới hạn chi tiết giữ tại [implementation R2](IMPLEMENTATION_TTPT_OPT_001_R2.md) và [spec đã duyệt](APPROVED_SPEC_TTPT_OPT_001_R2.md).

| Nhóm | Hành vi đã triển khai và tích hợp |
| --- | --- |
| OPT-01 | Phân rã tốc độ tu luyện, ETA, hướng dẫn căn cơ/đạo tâm, điều kiện đột phá và giữ tu vi dư. |
| OPT-02 | Chiến đấu thủ công/tự động dùng cùng engine, Boss và kỹ năng thật, báo nguồn sát thương và giới hạn sức mạnh đồng hành. |
| OPT-03 | Lọc/so sánh trang bị, thao tác hàng loạt có ngân sách và bảo vệ đồ đang mặc, khóa, yêu thích hoặc thuộc preset. |
| OPT-04 | 24 tác vụ AUTO có điều kiện/mục tiêu riêng, kiểm tra trước và sau thao tác; các lựa chọn rủi ro mặc định tắt. |
| OPT-05 | Ngân sách chung, dự trữ tiền/vật liệu/đột phá, trọng số chiến lược, hạn mức ngày và giới hạn tác vụ. |
| OPT-06 | Tính ngoại tuyến deterministic theo lô, lazy UI, render có kiểm soát, lịch sử hữu hạn và giảm ghi thụ động; còn thiếu cold boot/heap target. |
| OPT-07 | Ghi current/backup/revision/receipt/preserved trong strict transaction; quota/abort giữ dữ liệu trước. |
| OPT-08 | Xem trước nhập vào slot mới, xuất raw envelope đầy đủ, kiểm sức khỏe và recovery; có reader độc lập. |
| OPT-09 | Một writer/nhân vật với lease, owner/nonce/epoch; takeover và reload handoff, chặn callback cũ trong transaction. |
| OPT-10 | Thiên Đạo UI 2.0 trên 26 route, desktop/mobile, sáng/tối, giảm chuyển động và ba chế độ hiển thị. |
| OPT-11 | Động Phủ có bốn công trình, mười cấp mỗi công trình, khóa theo cảnh giới và bonus giới hạn. |
| OPT-12 | Thiên Cơ dùng scheduler chung, sáu chiến lược, dự toán ngân sách, bộ đếm và lý do dừng; offline bật riêng. |
| OPT-13 | Nhật ký ngày/tuần/tháng từ sự kiện thật; tối đa 120 sự kiện và 90 bucket ngày. |
| OPT-14 | Sáu loại Cơ Duyên deterministic, tối đa ba lựa chọn/ngày, không reroll bằng reload hoặc nhận thưởng lặp. |
| OPT-15 | Vấn Đạo Tháp 100 tầng, Boss/thử thách mỗi mười tầng; thưởng lần đầu có receipt và giữ thưởng chưa thể nhận. |

AUTO-01–24 lần lượt bao gồm tu luyện, đột phá, tĩnh tâm, căn cơ, đan tu luyện, hồi HP/MP, săn quái, Boss, thám hiểm, thu hoạch, nhiệm vụ, thành tựu, đồ giám, cường hóa, tinh luyện, phân giải có bảo vệ, pháp bảo, nuôi/nâng kỹ năng linh thú, tiếp năng/huấn luyện khôi lỗi, trận pháp và mua vật tư được cho phép. **Bộ điều phối tổng mặc định tắt**; năm tác vụ được chọn sẵn không tự chạy trước khi người chơi bật manager. Offline cần opt-in riêng. UI có đủ 24 điều khiển và sáu lựa chọn chiến lược. [UI CI](qa/opt-r2-aca5c49/browser/opt-ui-browser.json).

Sáu chiến lược hiển thị là Chuyên tu, Chiến đấu, Tích lũy, Đồng hành, Cân bằng và Tùy chỉnh. ID runtime tương ứng là `cultivation`, `combat`, `hoard`, `companion`, `balanced`, `custom`; các tên savings/companions trong mô tả spec là nhãn ý nghĩa, không phải ID runtime để đưa vào save. Chọn chiến lược không tự bật hành động đang tắt hoặc hạ ngưỡng cơ hội đã chọn. [Catalog tại SOURCE_SHA](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/blob/aca5c493591d68cd2e981982ad82fedf5ad86c3e/dist/game/optimization/catalog.js).

## Kết quả CI và cách đếm

| Nhóm bằng chứng | Kết quả | Đơn vị và giới hạn |
| --- | --- | --- |
| Node | 576 PASS, 0 fail/skip/cancel | Test của `npm test`. |
| Build/source | PASS; 127 assets; 290/290 file | Asset/file count là kiểm toàn vẹn, không cộng vào số test. |
| Browser E2E | 277 PASS, không page error | Workflow assertion của mười suite. |
| Storage matrix | 134 PASS | 115 invalid + 11 decimal + 8 migration; nằm trong suite storage. |
| Storage stress | 20.000/20.000 strict commit | 16 caller đồng thời, 200 replay không đổi state; không cộng thành browser assertion. |
| Legacy/guided economy | 20 × 365 ngày; 2 × 1.095 ngày; 6 × 365 ngày | 28 simulation tách khỏi matrix R2. |
| Synthetic power | 2.400 cặp đồng hành + 30 trận Boss | Fixture được cấp tiến độ/tài nguyên; không gọi là tiến trình tự nhiên. |
| Natural R2 | 60/60 × 1.095 ngày | Sáu shard; đủ tám checkpoint, cadence hằng ngày. |
| Offline R2 | 24/24 | Sáu chiến lược × fresh/mid × cap 8/12 giờ. |
| Economy aggregation | PASS | Một verdict trên 67 file, local và CI đồng nhất trừ `artifactRoot`. |
| Performance | 4/6 đạt; 2/6 HOLD | Gate bắt buộc còn fail; không cộng chỉ số thành gameplay case. |
| Toàn workflow | **failure** | Browser E2E đạt, bước enforce hiệu năng thất bại. |

**Không có một tổng cộng chung giữa các hàng.** 35 storage workflow check, 6 handoff, 8 recovery, 129 UI check, 9 PWA check và 9 interaction check đã nằm trong tổng 277. 104 phép đo layout là 26 route × 4 viewport và nằm trong 129 UI check. Hai crash-resume offline là ca con của matrix 24, không phải 26 ca. [Browser summary](qa/opt-r2-aca5c49/browser/verification-summary.json) · [Regression summary](qa/opt-r2-aca5c49/regression/verification-summary.json) · [Economy verifier](qa/opt-r2-aca5c49/economy-verification.json).

Môi trường được đọc từ log của từng job: regression dùng **Node v24.23.0**, image Ubuntu `20261207.23.1`; browser, sáu shard natural, offline và aggregate dùng **Node v24.22.3**. Chromium browser job là **158.0.8127.88**. Không gán cùng một patch Node cho cả CI. [Job/environment excerpts](qa/opt-r2-aca5c49/job-environments.json).

## Gate F: sáu phép đo và hai mục tiêu còn thiếu

Bảng hiển thị làm tròn để đọc; file raw giữ nguyên giá trị số. Baseline là runtime V0.4.4 `e8d5584`; candidate aca5c49. Cold boot/heap lấy bảy mẫu mỗi phía, HTTP cache lạnh, service worker bị chặn, latency 40 ms, download 10 Mbps, CPU chậm 4 lần, viewport 390×844. Heap là **toàn bộ retained JavaScript heap sau explicit GC** trên trang nhật ký có 180 bản ghi; không thay bằng số DOM node. Core benchmark có mười mẫu/metric. [Gate raw](qa/opt-r2-aca5c49/browser/opt-performance-gate.json) · [Bảy mẫu browser](qa/opt-r2-aca5c49/browser/opt-browser-performance.json) · [Core baseline](qa/opt-r2-aca5c49/browser/opt-core-baseline.json) · [Core candidate](qa/opt-r2-aca5c49/browser/opt-core-candidate.json).

| Phép đo | Baseline → candidate | Giảm thực đo | Mục tiêu giảm | Kết quả |
| --- | --- | ---: | ---: | --- |
| Cold application ready | 1.761,10 → 1.460,10 ms | 17,09% | ≥30% | **HOLD** |
| Offline tu luyện 8 giờ | 1,720725 → 0,508303 ms | 70,46% | ≥40% | PASS |
| Xử lý trang nhật ký nặng | 11,31027484 → 2,33490668 ms | 79,36% | ≥40% | PASS |
| Whole retained JS heap | 4.150.084 → 3.939.684 byte | 5,07% | ≥20% | **HOLD** |
| Ghi character trong 11 giây idle | 9 → 2 lần | 77,78% | ≥50% | PASS |
| Click nhận đồ giám, gồm setup đầu | 90 → 7 click | 92,22% | ≥60% | PASS |

Phép đo click chạy các điều khiển thật cho cùng 31 reward. Manual có 90 click và 29 lần nhập tìm kiếm; automation tính cả bảy click thiết lập lần đầu. Reward, inventory và receipt đối chiếu bằng nhau. Cách đếm bảo thủ 32 → 7 click vẫn giảm 78,125%. Đây là kết quả của workload đồ giám đã công bố, không phải phần trăm giảm thời gian hoặc thao tác cho toàn game. Ghi idle chỉ tính character data, không gộp lease metadata. Benchmark offline so với V0.4.4 tắt manager ở cả hai phía; matrix 24 offline có manager bật là bài khác. [Interaction raw](qa/opt-r2-aca5c49/browser/opt-interaction-browser.json).

## Kinh tế, tiến độ và giới hạn cân bằng

60 case natural dùng nhân vật mới, không cấp trực tiếp cảnh giới/tài nguyên. Mỗi ngày có 60 giây automation active cộng các thao tác chuẩn bị/thu thập/quản lý qua public API; automation offline tắt, phần thụ động giữ cap và luật hiệu suất 80% hiện hữu. Bốn build xoay vòng trong matrix năm độ khó × sáu chiến lược × hai seed, không phải toàn bộ tổ hợp build. [Phân tích tính lại từ CI aca5c49](qa/opt-r2-aca5c49/natural-analysis-ci.md) · [JSON và 60 trạng thái cuối](qa/opt-r2-aca5c49/natural-analysis-ci.json).

| Checkpoint ngày | 1 | 7 | 30 | 90 | 180 | 365 | 730 | 1.095 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rank trung vị | 6 | 160 | 290 | 350 | 360 | 360 | 360 | 360 |

Rank cuối min/trung vị/max là 230/360/600. Có 3/60 ca đạt rank 600 và 3/60 ca hoàn tất thử thách cuối. Còn 57/60 ca có chance thấp hơn ngưỡng AUTO-02 50% do workload chọn; không có core blocker trong snapshot cuối. Giá trị chance cuối luồng của nhân vật đã đạt 600 được loại khỏi thống kê chance còn áp dụng. Không hạ ngưỡng để ép các ca lên tối đa.

Natural có 66.180 validation, 480 replay check và không lỗi case; cả 480 snapshot có tiền, Qi và các trường budget không âm. Có **17 AUTO thực thi**; bảy AUTO không thực thi trong workload này không được nhận là đã có natural coverage. 60/60 nhân vật có pháp bảo, trận pháp và linh thú; **0/60 có khôi lỗi**, với chặn vật liệu/dự trữ được giữ trong báo cáo. Vì vậy Gate E PASS xác nhận các invariants đã kiểm, không khẳng định hoàn tất cân bằng toàn bộ endgame hoặc con đường khôi lỗi tự nhiên.

Matrix offline riêng có 24 ca, 2.880 validation, hai ca crash-resume; 48 giờ vắng mặt chỉ nhận cap 8/12 giờ. So sánh một lần settlement với các lát năm phút giữ bằng toàn bộ character trừ display logs. Chọn cả 24 AUTO, 23 có thực thi; AUTO-04 không cần chạy vì fixture đã đủ căn cơ. Mid fixture có cấp phát ban đầu được công bố; không trộn vào số liệu natural. Adapter parity của bài này ở bộ nhớ, còn 20.000 commit IDB thật thuộc browser storage. [Offline raw](qa/opt-r2-aca5c49/offline/opt-offline-soak.json).

Đối chiếu artifact của f5ab31f với aca5c49: runtime hash giữ nguyên, 60/60 toàn bộ natural report giống nhau sau khi loại đúng hai trường metadata SHA; 60/60 final snapshot và 24/24 offline full-character stateHash giống nhau. Natural không có hash toàn bộ save, nên không suy rộng ngoài dữ liệu đã ghi nhận. [Bằng chứng parity](qa/opt-r2-aca5c49/state-parity-f5ab31f-to-aca5c49.json).

## Dữ liệu, lỗi và trạng thái được bảo vệ

`saveVersion` giữ **8**; `optimization.version:1` là phần thêm tùy chọn. IDB schema **3** là phiên bản database độc lập. Current, backup, revision, receipt và preserved được commit nguyên tử; original/migration và unknown fields được giữ. Nhiều tab dùng fencing ngay trong transaction, không dựa riêng BroadcastChannel. Stress xác nhận đủ 20.000 commit, 20.000 receipt duy nhất, revision 1 → 20.001 và số dư/backup chính xác với BigInt; 200 replay không đổi dữ liệu. [Storage raw](qa/opt-r2-aca5c49/browser/opt-storage-browser.json).

Handoff khi reload, stale/copy proof, takeover, export trong readonly, import preview/new ID và recovery reader đã được kiểm. `/recovery.html` là đường đọc/xuất cứu dữ liệu tương thích schema; **không rollback bằng cách xóa/hạ schema DB hoặc giả định engine V0.4.4 mở được IDB3**. Chưa có deployment mới nên checkpoint không nhận rollback live đã xác minh. [Handoff](qa/opt-r2-aca5c49/browser/opt-storage-handoff.json) · [Recovery](qa/opt-r2-aca5c49/browser/opt-recovery-browser.json) · [Quy trình recovery](RECOVERY_OPT_STORAGE.md).

Lỗi QA async được ghi **P1 RESOLVED**: helper mới đợi giá trị thật của `page.evaluate`; lỗi auth/storage/closed-page tiếp tục làm kiểm tra thất bại. Guard V3 kiểm document/account/slot/writer. CI aca5c49 đạt đủ sáu V3 check và toàn bộ 277 browser check, thay thế trạng thái chờ xác nhận CI của lần sửa trước. Không có P0/P1 mở được biết trong phạm vi review và bài kiểm đã thực hiện. P2 còn mở là hai mục tiêu hiệu năng và giới hạn pacing; P3 gồm thiết bị vật lý/chạy Safari/Firefox chưa xác minh. [Phân tích lỗi QA](QA_OPT_ASYNC_WAIT.md) · [Kết quả CI đã xác nhận](qa/opt-r2-aca5c49/browser/verification-summary.json).

Tại snapshot bảo vệ lúc **10:07:30 ngày 10/12/2026, UTC+7**, main giữ `f755eec6d586f13d57df3da1265fd49afa946d04`, consolidated giữ `4db4f86f3261aa415ee85cc86cc56747de86bb94`. Beta vẫn deployment `dpl_wgYwiU1x4SZ5tRCpnzsALxMpy3ut`, SHA `e8d5584`, alias `tu-tien-phi-thang-beta.vercel.app`. Không tạo Preview/Beta mới, không sửa Sites STABLE, không đọc save người chơi và không thêm dịch vụ trả phí. Đây là quan sát tại mốc ghi nhận, không phải cam kết trạng thái live vô thời hạn. [Protected state](qa/opt-r2-aca5c49/protected-state.json).

## Gate A–I

Tất cả gate đều `required:true`, scope `beta_after_qa` theo phê duyệt hiện có.

| Gate | Trạng thái | Bằng chứng/quyết định |
| --- | --- | --- |
| A | PASS | Nguồn, quyền, checkpoint nền, SHA/tree/archive và Beta được đối chiếu. |
| B | PASS | 576 Node test, invariants và hợp đồng action. |
| C | PASS | 277 browser check, build 127 assets, archive 290 file; tích hợp UI/engine/save. |
| D | PASS | Storage matrix, IDB stress, migration/import/recovery/fencing/handoff đạt. |
| E | PASS | Natural/offline/legacy/synthetic đạt tiêu chí đã công bố; giữ rõ giới hạn pacing. |
| F | NEEDS_REWORK | Cold boot và retained heap chưa đạt; bốn metric còn lại PASS. |
| G | NEEDS_REWORK | CI đúng SHA kết thúc failure tại enforce performance. |
| H | BLOCKED | Chưa đủ A–G, chưa tạo Preview hoặc Beta mới. |
| I | NOT_STARTED | Chưa có V0.4.5 deployment để kiểm alias/live smoke/rollback. |

Suite browser có tên “Gate H migration and network outage” kiểm tình huống storage/network trong môi trường mô phỏng; chín check của suite đó không phải chứng nhận phát hành Gate H. [Checkpoint đầy đủ](checkpoints/OPT_R2_ACA5C49_CI_HOLD.json).

## Archive, digest và hồ sơ bền

| Đối tượng | Kích thước | SHA-256 |
| --- | ---: | --- |
| GitHub artifact source ZIP **bên ngoài** | 1.773.068 byte | `ff8a5669edc3faa46ef3c619e895b47e0285c20b8df3801745162e66872d09f7` |
| File `TTPT_V045_SOURCE.zip` **bên trong** | 1.798.593 byte | `7e443a5ae19a13411593a62193a12198d16965d4c74bb0aabfc345753cd80083` |
| GitHub artifact browser | 8.193.923 byte | `c1e1ef373b0710bb5352c7c14ded67ac192ec4b699fa62e751cdaa778895de5a` |
| GitHub artifact regression | 78.522 byte | `2ee69aba270801d60ca63fb5c60ef93ff8f76ec521e30076dc1e83bcc9ab8035` |

[Artifact source](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48461291780/artifacts/16360454896) là container gồm archive mã nguồn và tệp mô tả. Hai hash source ở trên thuộc hai lớp ZIP khác nhau, không dùng thay nhau. Tám artifact kinh tế có tổng 329.121 byte; từng digest/size được đối chiếu với GitHub, aggregate lưu ngoài input của local verifier để tránh đếm trùng. [Manifest economy](qa/opt-r2-aca5c49/economy-artifacts-manifest.json) · [Source receipt](qa/opt-r2-aca5c49/source/artifact-receipt.json) · [Browser receipt](qa/opt-r2-aca5c49/browser/artifact-receipt.json).

`test-config-manifest.json` ghi mười nhóm config cùng catalog 212 file thực. Mỗi `config_sha256` được tính lại từ command, parameters và danh sách `{path,bytes,sha256}` sắp theo path; bytes lấy từ **archive aca5c49 đã kiểm**, không lấy working tree nghiên cứu. Thuật toán canonical JSON được ghi đủ để tái tính. Các `run_at` là thời điểm bắt đầu job tương ứng từ log; không lấy thời điểm viết báo cáo làm thời điểm chạy test. [Config manifest](qa/opt-r2-aca5c49/test-config-manifest.json) · [Môi trường/timestamp](qa/opt-r2-aca5c49/job-environments.json).

Thư mục hồ sơ chứa summary, receipt và JSON raw cần thiết, giữ nguyên byte của tệp được mirror. Những đường dẫn artifactRoot trong receipt là nơi tải đã kiểm; full archive và toàn bộ case artifact lớn ở các trang GitHub được dẫn. Không chứa signed URL, credential hoặc save thật. Drive chưa được mirror lại sau automatic approval review từ chối ở bước lịch sử; không có lần thử Drive mới trong checkpoint này.

## Validator và việc tiếp tục

Validator v2 được chạy trên `CHECKPOINT.json` và bản checkpoint lưu lịch sử. Kiểm cấu trúc phải trả **exit 0 / CHECKPOINT STRUCTURALLY VALID**. Kiểm `--release` phải trả **exit 1**, vì required performance/workflow chưa PASS, F/G chưa PASS và chưa có deployment READY đúng SHA. Đây là **expected failure trung thực**, không sửa dữ liệu để biến thành release PASS. [Kết quả validator](qa/opt-r2-aca5c49/checkpoint-validation.json).

```sh
python /home/agent/.codex/skills/remote-skills/skill-6b1963ee5db88191a058fb6c4dbd3e11/scripts/validate_checkpoint.py CHECKPOINT.json
python /home/agent/.codex/skills/remote-skills/skill-6b1963ee5db88191a058fb6c4dbd3e11/scripts/validate_checkpoint.py CHECKPOINT.json --release
node qa/verify-opt-ci.mjs <thu-muc-7-artifact-input> aca5c493591d68cd2e981982ad82fedf5ad86c3e
```

Tiếp tục tối ưu cold boot và whole retained JS heap theo cùng baseline/protocol/threshold. Nghiên cứu catalog đang tiến hành riêng chưa được nhận vào source hoặc kết luận của checkpoint này. Khi chấp nhận thay đổi thực, đóng băng SHA mới, kiểm lại các phần bị tác động và CI đúng SHA đó. Chỉ thực hiện Preview/Beta cùng hậu kiểm H/I sau khi tất cả gate bắt buộc đạt và không có P0/P1 mở. Bản ghi aca5c49 và checkpoint trước tiếp tục được giữ để truy nguyên.
