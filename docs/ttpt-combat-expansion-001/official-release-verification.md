# TTPT-COMBAT-EXPANSION-001-FINAL

**Bản phát triển.** Production phục vụ `0.4.27-site-action-dots`. Phiên bản dự kiến tiếp theo là `0.4.28` dựa trên application version đang chạy. Bản phát triển `0.4.27-dev-combat-expansion-final-r3` có SHA-256 runtime `fa669d949dcdda11717f2e22c38040a152fee54f291c364f67e0b5bfb6511cbc`. [Checkpoint](../SITES_CHECKPOINT.json)

## Production và phục hồi

| Dữ liệu | Giá trị xác minh |
| --- | --- |
| Site | `appgprj_6b1b872c93f8819185837b626d06c0b8` · audience public · quyền owner |
| Native version đang chạy | 8 · `appgver_9774c5852ffc819183235752f0f7c375` |
| Deployment đang chạy | `appgdep_6b1c242cdf2c8191bc3ca7570b826c6e` · succeeded |
| Source SHA của Site | `9c51d32a83624b9be7de03e402e410d377c9bde8` |
| SHA-256 runtime Production | `0932435fbcbe069afdf3952ab209bacee95c317d482ec53f07a83a3144e5b18f` |
| Archive của bản đang chạy | `sha256:b37d7e965d70972570f8e9382b37568ae3568dc3cbafbbd245e174b504168ad6` theo metadata native |

677 tệp công khai khớp từng byte với manifest của runtime R22 trong commit GitHub `876feed5a7ab2fcd8e00513ff536dab3f79fc4d0`. Cổng native trả về cùng Site ID, hostname và deployment. Saved version này là mốc rollback trên cùng Site. Runtime R22 đã được chạy cùng bản phát triển trên một origin cục bộ với tài khoản tổng hợp. [Production release](https://tutienphithang.coralwatermelon256.chatgpt.site/release.json) · [Quy trình phục hồi](../SINGLE_SITE_RELEASE.md)

## Gate A–I

| Gate | Kết quả | Bằng chứng và phần còn mở |
| --- | --- | --- |
| A · Nguồn và phạm vi | Đạt | HEAD GitHub trước sửa `0abc1253a0f06155f395c2e744eeae37b79970b6` khớp tree `07dd8496c8847c5dc2dd68f7d96b9c82c541ac0e`. Registry và manifest khóa đúng một đích. [CI của checkpoint vào](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48901250716). |
| B · Logic | Đạt trong phạm vi kiểm thử | Trận thường lưu độc lập lệnh đổi linh thú và khôi lỗi. Sau khi tải lại, cả hai lệnh đi qua cùng mốc xử lý và giữ biên nhận trận. Trận có bằng chứng tiến trình hoặc chủ thể Master nhận thay đổi đội hình sau khi chốt kết quả. Luyện đan qua hàng đợi, đổi đồ và nâng công trình có hồi quy. |
| C · Tích hợp | Công dụng đạt, phạm vi nguồn nhận còn mở | 12 loại quái, chín phẩm, tám độ khó và bốn ấn Boss có kiểm thử. Audit tìm 710 mẫu trang bị chế tạo khác biệt về cơ chế. Kiểm chứng cả 102 vật phẩm cộng dồn được đánh dấu cần bổ sung bằng thao tác thật, gồm 100 vật phẩm tiêu thụ hoặc dùng cho nâng cấp và hai vật phẩm có giá trị giao dịch. Chín luồng nhận đã chạy trên IndexedDB với túi đầy và thử ghi lại cùng mã giao dịch. |
| D · Dữ liệu | Đạt trong QA cục bộ | Nâng từ đúng runtime đang phục vụ. Chromium kiểm Save 8, DB3, OPT6, đua ghi hai tab, giữ biên nhận, quota lỗi, nhập/xuất 181 UID và khôi phục R22 vào ô độc lập. Cập nhật rồi rollback PWA trên cùng origin giữ nguyên ô, bản dự phòng và extension tổng hợp. |
| E · Cân bằng | Đạt trong mô phỏng | Tám hồ sơ ban đầu, săn liên tục tám giờ ảo, và bốn chuỗi Boss có giao dịch cùng kỳ đến ngày 1.095. Hai lần chạy chuỗi Boss cho báo cáo giống từng byte. Kiểm số dư từ thu trận, bán trang bị, mua ô, giao dịch Thương hội và giữ cọc đấu giá. [Boss và giao dịch](economy-world-boss-market-1095.md) |
| F · Browser, mobile, PWA và hiệu năng | Đạt Chromium cục bộ | Kiểm desktop, viewport di động, cập nhật và rollback PWA, tìm kiếm túi 2.000 ô. Chủ dự án hoãn thử trên điện thoại vật lý đến sau phát hành. |
| G · CI và review | CI đạt, review còn mở | 1.893 kiểm thử Node và 9.056 kiểm tra Worker cục bộ đạt. GitHub CI trên Node 22 thành công. Kiểm tra đích xác nhận Production và từ chối Site lưu trữ lẫn hostname Beta. Các tiêu chí còn mở ngăn kết luận P0/P1 cho toàn bộ đợt phát hành. [GitHub CI của commit runtime](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48920096026). |
| H · Native Sites | Chặn | Trong lần thử sau khi mở trình xem desktop, cổng nội bộ 4173 phục vụ đúng `0.4.27-dev-combat-expansion-final-r3` và SHA-256 runtime. Relay vẫn báo `timed out waiting for relay readiness`. Desktop Cloud báo lỗi sandbox trước khi mở phiên trình duyệt. Metadata Sites chưa có URL Preview và công cụ Sites hiện có cung cấp Publish cho Site này. |
| I · Hậu kiểm | Chưa đến bước | Hậu kiểm phiên bản mới chỉ phát sinh sau khi native Sites phục vụ runtime mới. |

## CT-01–25

| Kịch bản | Bằng chứng hiện có |
| --- | --- |
| CT-01–03, CT-06–07 | Node chạy trận đã lưu, đột phá có biên nhận, trang bị, tinh luyện, dùng đan và giữ HP/MP. |
| CT-04–05, CT-12, CT-23 | Chromium 390 và 1.440 px thực hiện bấm điều khiển thủ công, chuyển túi và tu luyện, mua +10 ô trong trận tạm dừng, tải lại, ra lệnh qua cùng biên nhận và đọc Trảm Yêu Nhật Ký. |
| CT-08–10 | Luật chín phẩm, tám độ khó, hành vi mười hai họ quái và nhận từng loại ấn Boss đúng một lần. |
| CT-11 | Chromium dùng IndexedDB chạy chín luồng ở túi đầy gồm nhiệm vụ ngày, tuần, rương hoạt động, đổi Tông môn, rương Bí Cảnh, thu thập, Thương nhân, Thương hội và đấu giá đan Trung phẩm. Cùng mã giao dịch chỉ ghi nhận một lần. Rương Bí Cảnh giữ nguyên UID trang bị khi cả túi và kho chờ đều đầy. Ma trận tổng thể các nguồn còn mở. |
| CT-13–15, CT-21, CT-25 | Chromium IndexedDB và Node kiểm nhập/xuất, tài sản gốc, phục hồi, giao dịch nhiều tab, quyền ghi, quota và tính duy nhất của biên nhận. |
| CT-16 | 7.490 trận thắng, 35.440 vật phẩm, 1.978 trang bị và 137 lô chờ. Phiên thử tự dừng khi kho chờ thiếu chỗ dự phòng cho trận kế. |
| CT-17–18 | Kiểm thử hướng dẫn, cẩm nang và hiệu ứng hiện hành. Các ảnh trong hồ sơ V2 gắn với checkpoint của lần chụp. |
| CT-19–20 | Chromium ở 390 và 1.440 px, tìm kiếm và phân trang ở 2.000 ô. p95 dựng DOM và layout trong lần đo r3 ở túi đầy là 62,6 ms và 57,9 ms. Chủ dự án hoãn kiểm thử điện thoại vật lý đến sau phát hành. |
| CT-22 | Hồi quy giữ trang bị đang dùng, vật phẩm khóa hoặc yêu thích và trang bị của bộ đã lưu. |
| CT-24 | 20.000 lượt seed kiểm trọng số các dòng rơi và phẩm chất. |

Worker phát triển có SHA-256 `03429f9493850f987435d63fa23ba2d1e94699ab8f550e24a8b1f101ef78c36e`. Gói build thử có SHA-256 `f2c33f689ae12b8e04c3411d09fbd5b32b066f71e2d6dc1e2f39bd605b961e69`. Gói gồm manifest đúng Site và Worker đã đối chiếu byte, MIME, định danh, cache và route. Đây là build nội bộ, chưa được lưu thành native Site version.

## Cân bằng

Mỗi báo cáo có 64 quan sát từ tám hồ sơ tại ngày 1, 7, 30, 90, 180, 365, 730 và 1.095. Hai phép chạy lặp trên mã r2 tạo lại đúng từng byte của báo cáo. Mô hình giữ cùng seed và thói quen theo hồ sơ, với phiên chơi 15 phút mỗi ngày. Với hồ sơ Lực chiến cao tại ngày 1.095, cấu hình mở rộng thu 102.862 linh thạch trong 2.362 trận thắng, khoảng 43,55 mỗi trận. Cấu hình túi cũ thu 23.936 trong 748 trận, tức 32 mỗi trận. Mức chi mở ô của hồ sơ mở rộng là 107.644 linh thạch. Thời lượng mô phỏng, độ khó và sức chứa ảnh hưởng tổng thu. [Kho mở rộng](economy-expanded-1095.md) · [Cấu hình cũ](economy-legacy-1095.md)
