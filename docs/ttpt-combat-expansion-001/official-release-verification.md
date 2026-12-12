# TTPT-COMBAT-EXPANSION-001-FINAL

**Bản phát triển.** Production phục vụ `0.4.27-site-action-dots`. Phiên bản dự kiến tiếp theo là `0.4.28` dựa trên application version đang chạy. Bản phát triển `0.4.27-dev-combat-expansion-final-r2` có SHA-256 runtime `42a97e9d46c05852acf43927d9b66e049042529b8fe9d8b7bbcc4717771430c5`. [Checkpoint](../SITES_CHECKPOINT.json)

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
| B · Logic | Một phần | Điều khiển thủ công, nâng công trình và cập nhật chỉ số trong trận có hồi quy. Trận có bằng chứng tiến trình hoặc chủ thể Master nhận yêu cầu đổi đội hình cho trận kế tiếp. Trận thường tiếp tục hỗ trợ đổi ở mốc xử lý. Luyện đan bằng hàng đợi hoạt động, mẻ chủ động vẫn yêu cầu hoạt động chính riêng. |
| C · Tích hợp | Một phần | 12 loại quái, chín phẩm, tám độ khó và bốn ấn Boss có kiểm thử. Audit tìm 710 mẫu trang bị chế tạo khác biệt về cơ chế. Còn thiếu nghiệm thu từng nguồn nhận và công dụng của một số vật phẩm cộng dồn. |
| D · Dữ liệu | Đạt trong QA cục bộ | Nâng từ đúng runtime đang phục vụ. Chromium kiểm Save 8, DB3, OPT6, đua ghi hai tab, giữ biên nhận, quota lỗi, nhập/xuất 181 UID và khôi phục R22 vào ô độc lập. Cập nhật rồi rollback PWA trên cùng origin giữ nguyên ô, bản dự phòng và extension tổng hợp. |
| E · Cân bằng | Một phần | Chạy tám hồ sơ đến ngày 1.095 và săn liên tục tám giờ ảo. Phép so sánh còn thiếu chuỗi Boss thế giới dài hạn và các giao dịch ghép vào cùng kỳ. |
| F · Browser, mobile, PWA và hiệu năng | Một phần | Chromium cục bộ kiểm desktop, viewport di động, PWA qua cập nhật và túi 2.000 ô. Chưa có số đo trên điện thoại vật lý. |
| G · CI và review | CI đạt, review còn mở | 1.890 hồi quy Node và 9.056 kiểm tra Worker cục bộ đạt. GitHub CI trên Node 22 thành công. Kiểm tra đích xác nhận Production và từ chối Site lưu trữ lẫn hostname Beta. Các tiêu chí còn mở ngăn kết luận P0/P1 cho toàn bộ đợt phát hành. [GitHub CI của commit runtime](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48918668139). |
| H · Native Sites | Chặn | Relay hết thời gian khi mở cổng 4173 dù endpoint cục bộ tại cổng đó đã trả đúng mã phiên bản. Chưa có đường kiểm native được xác nhận trong phiên này. Gate A–G chưa đủ điều kiện tạo RC. |
| I · Hậu kiểm | Chưa đến bước | Hậu kiểm phiên bản mới chỉ phát sinh sau khi native Sites phục vụ runtime mới. |

## CT-01–25

| Kịch bản | Bằng chứng hiện có |
| --- | --- |
| CT-01–03, CT-06–07 | Node chạy trận đã lưu, đột phá có biên nhận, trang bị, tinh luyện, dùng đan và giữ HP/MP. |
| CT-04–05, CT-12, CT-23 | Chromium 390 và 1.440 px thực hiện bấm điều khiển thủ công, chuyển túi và tu luyện, mua +10 ô trong trận tạm dừng, tải lại, ra lệnh qua cùng biên nhận và đọc Trảm Yêu Nhật Ký. |
| CT-08–10 | Luật chín phẩm, tám độ khó, hành vi mười hai họ quái và nhận từng loại ấn Boss đúng một lần. |
| CT-11 | Trận thắng, phần rơi có phẩm và đan văn, thu hoạch, mua khi kho hết chỗ và giao dịch kho chờ. Chromium dùng IndexedDB chạy nhiệm vụ ngày, tuần, rương hoạt động, đổi Tông môn và rương Bí Cảnh ở túi đầy. Thử lại cùng mã giao dịch giữ nguyên phần thưởng một lần. Rương Bí Cảnh giữ nguyên UID trang bị khi cả túi và kho chờ đều đầy. Ma trận tổng thể các nguồn còn mở. |
| CT-13–15, CT-21, CT-25 | Chromium IndexedDB và Node kiểm nhập/xuất, tài sản gốc, phục hồi, giao dịch nhiều tab, quyền ghi, quota và tính duy nhất của biên nhận. |
| CT-16 | 7.490 trận thắng, 35.440 vật phẩm, 1.978 trang bị và 137 lô chờ. Phiên thử tự dừng khi kho chờ thiếu chỗ dự phòng cho trận kế. |
| CT-17–18 | Kiểm thử hướng dẫn, cẩm nang và hiệu ứng hiện hành. Các ảnh trong hồ sơ V2 gắn với checkpoint của lần chụp. |
| CT-19–20 | Chromium ở 390 và 1.440 px, tìm kiếm và phân trang ở 2.000 ô. Khi máy đồng thời chạy mô phỏng và hồi quy, p95 dựng DOM và layout ở bản r2 với túi đầy là 131,6 ms và 62,7 ms. Bằng chứng thiết bị vật lý còn mở. |
| CT-22 | Hồi quy giữ trang bị đang dùng, vật phẩm khóa hoặc yêu thích và trang bị của bộ đã lưu. |
| CT-24 | 20.000 lượt seed kiểm trọng số các dòng rơi và phẩm chất. |

Worker phát triển có SHA-256 `f15ae80532ec0fa971383b9bbc235347f3c4813f47dcf62f2f56cf22bdb7c876`. Gói build thử có SHA-256 `b1a941e16e6162d8f31ee211aed25075f09984b6882deef16f1327822de2fa6d`. Gói gồm manifest đúng Site và Worker đã đối chiếu byte, MIME, định danh, cache và route. Đây là build nội bộ, chưa được lưu thành native Site version.

## Cân bằng

Mỗi báo cáo có 64 quan sát từ tám hồ sơ tại ngày 1, 7, 30, 90, 180, 365, 730 và 1.095. Hai phép chạy lặp trên mã r2 tạo lại đúng từng byte của báo cáo. Mô hình giữ cùng seed và thói quen theo hồ sơ, với phiên chơi 15 phút mỗi ngày. Với hồ sơ Lực chiến cao tại ngày 1.095, cấu hình mở rộng thu 102.862 linh thạch trong 2.362 trận thắng, khoảng 43,55 mỗi trận. Cấu hình túi cũ thu 23.936 trong 748 trận, tức 32 mỗi trận. Mức chi mở ô của hồ sơ mở rộng là 107.644 linh thạch. Thời lượng mô phỏng, độ khó và sức chứa ảnh hưởng tổng thu. [Kho mở rộng](economy-expanded-1095.md) · [Cấu hình cũ](economy-legacy-1095.md)
