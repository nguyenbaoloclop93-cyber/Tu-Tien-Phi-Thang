# R16 — 30 nhiệm vụ phụ Thanh Vân Thôn

Task: `SITE-R16-VILLAGE-SIDE-01`

Base: `79fd8d2fac41928ad40dfb16e0d96020e7af1234`

Trạng thái: **COMPONENT_VERIFIED — INTEGRATION_PENDING**

## Thay đổi

Ba mươi ID `master.quest.00.side.01` đến `.30` đã có mục tiêu và phần thưởng thật, nhưng tên trước đây dùng bộ mẫu chung và chưa có mô tả riêng. Lô này bổ sung đúng tên cùng mô tả cho các ID ấy. Module `village-side-story-copy.js` được nối vào bước tạo catalog; các handler, điều kiện, số lượng, phần thưởng và dữ liệu lưu giữ nguyên.

Đã đọc cả 30 mục tiêu. Văn bản theo nhân vật hoặc khảo nghiệm mà handler thực sự sử dụng. Đặc biệt, mục `.06`, `.12`, `.18`, `.24`, `.30` không dùng `npcId` metadata làm đích hội thoại. Năm nhiệm vụ giao vật tư đều cần Cường Hóa Thạch với số lượng lần lượt 1–5; khảo nghiệm `.29` giữ giới hạn 75 giây. Mô tả không hứa thêm thưởng khảo nghiệm hay buộc người chơi quay về người giao nhiệm vụ.

Root đã review độc lập sáu mục `.04`, `.06`, `.11`, `.17`, `.21`, `.29` — đúng 6/30 — và không tìm thấy blocker trong mẫu. Biên nhận được sao chép nguyên byte tại `evidence/village-side-r16/ROOT_EDITORIAL_REVIEW.json`, gắn đúng hash module. Phạm vi 30 mục là chỉ thị R16 hiện tại, mở rộng từ hồ sơ eligibility sáu mục đầu; không mở rộng hệ thống gameplay.

## Bằng chứng bảo toàn

Fixture baseline được chụp từ base trước khi gắn wrapper. Kiểm tra bằng hash và đối chiếu từng bản ghi xác nhận giữ nguyên toàn bộ 550 bộ trường gameplay, 220 nhiệm vụ chính, 300 nhiệm vụ phụ ngoài phạm vi, 200 NPC, 110 khảo nghiệm, 55 khu vực và 300 đối thủ. Chỉ 30 `nameVi` thay đổi và 30 `desc` được thêm. ID cũ, Save V8, DB3, schema và asset không đổi.

Luồng kiểm thử dùng nhân vật tổng hợp được cấp trước cảnh giới 40, 100 vật tư và 10.000 linh thạch để đi hết chuỗi trong thời gian hữu hạn. Sau phần dựng dữ liệu, mục tiêu được thực hiện bằng handler thật: thăm địa điểm, hội thoại, 20 chiến thắng cần cho nhiệm vụ diệt địch và 9 trận khảo nghiệm cần để mở đủ chuỗi thử thách. Cả 30 lần nhận nhiệm vụ đều qua `claimCampaignQuest`, tổng thưởng nhiệm vụ **275 linh thạch**. Không nhận thưởng riêng của khảo nghiệm trong fixture này.

So sánh toàn bộ kết quả trước/sau cho đúng **30 khác biệt**, tất cả là tên nhiệm vụ trong `logs[*].text` của lần nhận thưởng. Chỉ sau khi xác minh payload catalog mới, phép chiếu đổi đúng các tiền tố tên đó về tên cũ; toàn bộ phần còn lại của character, RNG, vật phẩm, receipt và sự kiện phải bằng baseline. Dữ liệu mở rộng không biết trước vẫn còn. Nhận lại cả 30 nhiệm vụ giữ nguyên toàn bộ trạng thái.

Năm nhiệm vụ giao vật tư có kiểm tra riêng khóa, dấu yêu thích hợp lệ trong `bagStars`, dự trữ Master và dự trữ OPT. Khi thiếu đúng một đơn vị sau mức dự trữ, handler từ chối trước khi đổi state. Khi còn đúng mức dự trữ 5, bỏ khóa/đánh dấu cho phép trừ đúng số lượng và trả đúng phần thưởng một lần. `trades.favorite.mat01` là dữ liệu không hợp lệ đối với vật phẩm legacy này; kiểm thử âm giữ nguyên việc reader từ chối, không dùng nó làm fixture gameplay.

## UI và kiểm thử

`campaignPanel` thật hiển thị mô tả một lần ở cả mục đang mở và lịch sử, không sửa save. Sau khi chiếu đúng phần văn bản mới về baseline, HTML của mục tiêu, nút thao tác và phần thưởng bằng nhau. Thử các chuỗi có thẻ và dấu nháy qua chính thân renderer xác nhận tên/mô tả được escape. Controller thật xử lý cả 30 lần nhận qua writer mô phỏng có clone và `readSave`, bằng toàn bộ trạng thái của handler canonical.

| Kiểm tra | Kết quả | Phạm vi |
|---|---:|---|
| Baseline sau sửa fixture, trước gắn wrapper | 9 PASS / 4 FAIL | Bốn ca thiếu phần văn bản mới; cùng bộ test với candidate |
| Component mới | 13/13 PASS | Catalog, nội dung, chuỗi, 30 claim, guard, UI, escaping |
| Kiểm thử liên quan | 37/37 PASS | Component + campaign + receipt + story endpoint |
| Lint | PASS | 363 module JavaScript, 1.251 import tương đối |
| Năm bộ hợp đồng văn bản cũ | 44 PASS / 6 FAIL | Cần phép chiếu tích hợp được mô tả bên dưới |
| Browser / IndexedDB thật | Chưa chạy | Preview đang có tiến trình khác sở hữu |

Lần baseline đầu ghi 4 PASS / 9 FAIL, trong đó năm ca fixture ghi trực tiếp vào `bagStars` chưa tồn tại. Fixture được sửa hẹp sang `markItem` đang có; không đổi runtime hay nới reader. Log đầu tiên được giữ riêng cùng hash, không thay bằng kết quả về sau.

## Việc còn lại khi tích hợp

Sáu failure của hợp đồng văn bản cũ đều bắt nguồn từ `seven-chapter-contract.js`: hash của 410 bản ghi ngoài bảy chương chính trước đây bao gồm 30 nhiệm vụ phụ vừa được viết lại. Các hợp đồng village/forest/mountain/valley cũ gọi nối vào chốt này. Các fixture lịch sử và helper cũ **chưa bị sửa** trong component.

Root sở hữu phép đối chiếu chung khi ghép village30 và forest30: kiểm chứng nguyên bộ 60 payload được duyệt, toàn bộ 330 side và 550 mechanics trước; sau đó mới chiếu riêng các trường văn bản đã chứng minh về baseline cho golden cũ. Không bỏ chốt đối với các thay đổi ngoài phạm vi. Một số bộ kiểm thử asset, quest pins và fixture R15 cũng dùng chuỗi helper này; cần chạy lại khi adapter đã hoàn tất.

Chưa chạy lại toàn bộ suite, build, manifest, cache, browser hoặc phát hành ở component riêng. Root sẽ thực hiện các gate đó trên source tích hợp bất biến. Không đổi Site, Vercel, main, Beta, STABLE hay dữ liệu người chơi. Các fixture cấp trước tài nguyên không chứng minh tốc độ tiến trình tự nhiên hoặc cân bằng dài hạn.

Chi tiết hash, câu lệnh, danh sách trường thay đổi, giới hạn và kết quả nằm trong `SITE_VILLAGE_SIDE_STORY_R16_QA.json`; baseline được giữ trong hai fixture JSON của component.
