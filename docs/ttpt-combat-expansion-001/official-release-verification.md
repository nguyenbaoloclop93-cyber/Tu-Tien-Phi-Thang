# Tu Tiên Phi Thăng 0.4.28

**Đã phát hành ngày 12/12/2026** trên [Site chính thức](https://tutienphithang.coralwatermelon256.chatgpt.site/). Chương **Chiến đấu vô hạn – Vạn vật khai linh** dùng kho mở rộng. [Bản đang chạy](https://tutienphithang.coralwatermelon256.chatgpt.site/release.json) · [Bằng chứng kiểm thử](production-0.4.28.json) · [Nhật ký thay đổi](../../CHANGELOG.md)

Người chơi R22 chọn nhân vật cũ rồi vào **Cài đặt → Tạo bản sao vào kho mở rộng → Mở kho mở rộng**. Tiến độ của hai kho được lưu riêng trong trình duyệt. Bản phục hồi R22 giữ trạng thái tại lúc tạo bản sao. Hãy xuất dữ liệu từ kho mình đang chơi để lưu các thay đổi sau đó.

## Nguồn và đích

| Mục | Kết quả |
| --- | --- |
| Site duy nhất | `appgprj_6b1b872c93f8819185837b626d06c0b8` · public · owner |
| Trước cập nhật | `0.4.27-site-action-dots` · bản native 8 |
| Đang phục vụ | `0.4.28-site-combat-expansion` · bản native 9 |
| Deployment | `appgdep_6b1cb82086b081918a43a16abddfc936` · succeeded |
| Saved version | `appgprj_6b1b872c93f8819185837b626d06c0b8~appgver_838c1b26441c8191a4bea025885b81a5` |
| Commit native | `8fa058c3c2a710f5df329b9c93a4091ab7c27afd` |
| Commit GitHub | [`8853082e44d48c669dac0fa9f3c9c8edf6bcd2c4`](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/commit/8853082e44d48c669dac0fa9f3c9c8edf6bcd2c4) |
| Git tree chung | `f136e84de15bfcf2b8d006715cb091a5a7a5b37d` |
| Runtime SHA-256 | `fe1b822689bc601a8fa784a54e13ae23da726e5e9e8d1b4b3bcfc0e0b06f69a9` |
| Worker SHA-256 | `4c3c8f37ae41dda8e6d4aef09e17321e8bb8cead3fe3f261fb083854451718d1` |
| Archive SHA-256 | `06dfcc1906d61a5ad8e5d692bdbc2bccdfaf276aa384bc028277ca12cac07f00` · 688 tệp · 17.162.240 byte |

GitHub main vẫn ở `876feed5a7ab2fcd8e00513ff536dab3f79fc4d0`. Kho native được cập nhật nối tiếp commit bản 8 bằng Git do Sites cấp quyền. Máy Cloud thiếu tiện ích đồng bộ Site. Quy trình đóng gói kiểm từng byte và so SHA-256 với metadata mà Sites trả về trước khi Publish. Gói thử đầu thiếu tiền tố thư mục dist nên Sites đã từ chối trước bước lưu. Gói đúng gồm manifest hosting, Worker, release.json và 685 tệp runtime.

## Nghiệm thu

| Gate | Kết quả | Bằng chứng |
| --- | --- | --- |
| A | Đạt | Đọc lại nhánh phát triển từ `beda294`, xác minh tree của hai kho. Runtime tiền nhiệm khớp 677 tệp công khai. Giữ nguyên URL, quyền truy cập và dự án. |
| B | Đạt | Trận có lịch lượt chung, bảo toàn HP/MP, lệnh thủ công, biên nhận đột phá, trang bị, nâng cấp và đổi hai đồng hành qua lần tải lại. Trận đặc biệt chốt đội hình khi kết thúc để giữ đúng chủ thể nhận công. |
| C | Đạt trong danh mục hiện hành | 1.257 mã có thao tác nhận thực thi, gồm 992 mẫu trang bị và 265 vật phẩm. Có 710 mẫu khác nhau về cơ chế. Kiểm thêm công dụng cho 102 mã và bốn loại ấn Boss. Chi tiết ở CT-11. |
| D | Đạt trên dữ liệu QA | Save 8, DB3, OPT6. Thử giữ bản chính, dự phòng, mã nhân vật, UID, trường mở rộng, biên nhận và tiến độ. Ghi nhiều tab, nhập trùng, sửa trái phép bản sao và hết dung lượng đều có kiểm thử. |
| E | Đạt trong mô phỏng | Tám hồ sơ, hai cấu hình túi, bốn chuỗi Boss và giao dịch đến ngày 1.095. Chạy lại cả ba báo cáo khớp từng byte. |
| F | Đạt trong Chromium | 390 và 1.440 px, cập nhật PWA, mất mạng, kích hoạt lại và rollback cùng origin. Chủ dự án chuyển kiểm thử điện thoại thật sang sau phát hành. |
| G | Đạt | [CI Node 22](https://github.com/nguyenbaoloclop93-cyber/Tu-Tien-Phi-Thang/actions/runs/48921869289) qua 1.893 bài, 0 bỏ qua, 9.056 kiểm tra Worker. Rà lại ghi dữ liệu, thanh toán, đích phát hành và phương án khôi phục. Chưa phát hiện P0/P1 trong phạm vi đã chạy. |
| H | Đã phát hành qua native Sites | Relay Preview vẫn hết thời gian chờ ở cổng 4173. Dùng phương án cục bộ theo mục VII, chạy Chromium với Worker build từ checkout native và so với bản build sạch cùng Git tree. Kiểm tra lại cả mã nguồn và hash gói lưu tại Sites trước khi triển khai. |
| I | Đã hậu kiểm công khai và bằng dữ liệu tổng hợp | Hai đường dẫn trả đúng bản 0.4.28, service worker active, không lỗi tải trong lần kiểm tra. Đối chiếu 685/685 tệp và release.json. 65 bài sau phát hành đạt, Worker dựng lại từ byte công khai khớp gói đã phát hành. |

### Phạm vi CT-01 đến CT-25

| Kịch bản | Phép kiểm |
| --- | --- |
| CT-01–07 | Trận R22 có sẵn qua đột phá, đổi đồ, cường hóa, dùng đan, duy trì chỉ số. Chromium thao tác thủ công, đổi trang, tạm dừng, tải lại rồi đánh tiếp trên cùng biên nhận. |
| CT-08–10 | 12 họ quái, chín phẩm, tám độ khó, ấn theo vai trò, một lần thắng Boss thế giới mỗi ngày UTC+7. |
| CT-11 | [Ma trận](../../scripts/verify-reward-sources.mjs) chạy 1.141 công thức cho vật phẩm và trang bị, 1.026 mã mua tại Thương nhân, 211 mã tại Thương hội, 61 nguồn thu thập, 58 kết quả giám bảo và 11 Boss ẩn. Có kiểm nhận, lưu, tải, nhận lại khi có chỗ và từ chối biên nhận cũ. Nhóm nguồn chồng lặp theo mã. [Chín luồng IndexedDB](../../qa/combat-expansion-rewards.mjs) gồm nhiệm vụ ngày, tuần, rương hoạt động, Tông môn, Bí Cảnh, thu thập, mua, Thương hội, đấu giá. |
| CT-12–15 | [Chromium trên Worker](../../qa/check-release-worker.mjs) và [kho R22](../../scripts/verify-expansion-storage.mjs) thử tăng ô, tách kho, bảo toàn bản cũ, nhập xuất 181 UID và khôi phục vào ô độc lập. |
| CT-16 | Tám giờ ảo, 7.490 trận thắng, 35.440 vật phẩm, 1.978 trang bị, 137 lô chờ. Dừng săn khi thiếu dự phòng cho trận kế tiếp. |
| CT-17–20 | Hướng dẫn, cẩm nang, hiệu ứng đột phá và tìm kiếm túi 2.000 ô. Trên runtime tải về, p95 dựng DOM và layout ở túi đầy là 19,9 ms tại 390 px và 19,8 ms tại 1.440 px. Đây là số đo trong Cloud. |
| CT-21–25 | Cạnh tranh quyền ghi, mua ô và nâng cấp, bảo vệ trang bị, Trảm Yêu Nhật Ký, 20.000 lượt seed đối chiếu trọng số và kiểm tra chống nhận trùng. |

Khi đổi phiên bản, 138 kiểm thử lịch sử ban đầu báo lệch do trường gameVersion. [Hàm đối chiếu](../../tests/helpers/r22-version.js) kiểm phiên bản ghi mới 0.4.28 và Save 8 trước khi chiếu riêng trường phiên bản về 0.4.27 trên bản sao để so với mẫu cũ. Các mẫu gốc và mã băm gốc được giữ nguyên. Lần CI đầu gặp lỗi nạp Worker trước build. Công cụ QA hiện nạp Worker khi chạy. Bản sửa giữ nguyên mã game và Worker.

### Dữ liệu, cân bằng và giới hạn

Bản cập nhật giữ origin và vùng lưu trữ. Bản sao R22 có SHA-256 riêng. Khi phục hồi, game tạo ô độc lập. Chuỗi nâng cấp PWA rồi rollback giữ nguyên dữ liệu QA của ô ban đầu. Vật liệu EXP-002 thuộc nhánh cũ vẫn đọc được. Giao dịch thử đưa vật liệu ngoài danh mục hiện hành vào kho chờ đầy bị hủy, giữ dữ liệu trước giao dịch.

[Báo cáo kho cũ](economy-legacy-1095.md) · [Kho mở rộng](economy-expanded-1095.md) · [Boss và giao dịch](economy-world-boss-market-1095.md). Mỗi hồ sơ mô phỏng 15 phút mỗi ngày. Hai cặp đối chứng ở Cổ Chiến Trường và Tiên Đài có tổng 4.380 trận. Thưởng linh thạch trực tiếp bằng nhau trong từng cặp, lần lượt 356.107 và 431.502. Doanh thu bán đồ khác nhau giữa các nhóm. Đây là kết quả mô phỏng có seed cố định.

Trình duyệt truy cập Production bằng hồ sơ trống, kiểm tra đăng nhập và PWA, kiểm trực tiếp các module công khai bằng nhân vật tổng hợp trong bộ nhớ. Không mở cơ sở dữ liệu người chơi. Các thao tác cần tài khoản, ghi IndexedDB và hoàn tác được thử trên bản dựng riêng đã đối chiếu với Production. Phiên đăng nhập thật trên Production, điện thoại vật lý và đường truyền Preview native chưa được xác minh. [Chứng cứ trước phát hành](development-r3-verification.md)

### Khôi phục trên cùng Site

Bản native 8 vẫn là mốc khôi phục. Xác minh Site ID, hostname và archive cũ trước khi triển khai lại. Lưu ý dữ liệu mở rộng nằm ở kho riêng. Bản R22 đọc kho gốc. Phục hồi mã không đồng bộ tiến độ mới về kho cũ. [Hướng dẫn](../SINGLE_SITE_RELEASE.md) · [Checkpoint](../SITES_CHECKPOINT.json)

| Mốc | Giá trị |
| --- | --- |
| Saved version | `appgprj_6b1b872c93f8819185837b626d06c0b8~appgver_9774c5852ffc819183235752f0f7c375` |
| Deployment | `appgdep_6b1c242cdf2c8191bc3ca7570b826c6e` |
| Native SHA | `9c51d32a83624b9be7de03e402e410d377c9bde8` |
| Runtime SHA-256 | `0932435fbcbe069afdf3952ab209bacee95c317d482ec53f07a83a3144e5b18f` |
| Archive | `sha256:b37d7e965d70972570f8e9382b37568ae3568dc3cbafbbd245e174b504168ad6` |
