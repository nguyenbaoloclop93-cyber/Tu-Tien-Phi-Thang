# Audit sau R16 — nội dung phụ tuyến và tài nguyên dùng chung

## Kết luận từ nguồn đã đọc

Không có cơ sở trong các hợp đồng đang có bằng chứng để biến **197 NPC dùng
chân dung vai trò** và **42 địa điểm con dùng tranh vùng cha** thành một yêu cầu
bắt buộc tạo thêm 239 ảnh. Cách dùng chung này được ghi trực tiếp trong
`docs/MASTER_ASSET_PACK.md`: 18 portrait vai trò phủ 200 NPC; 55 khu vực dùng
11 tranh vùng, các địa điểm con giữ tên và marker riêng. R4-19-09 cho phép
placeholder ổn định nhưng không được báo placeholder là tranh gốc đã đạt.
R4-19-14 yêu cầu ảnh nén, responsive và fallback; không nói mỗi địa điểm phải
có một file riêng.

R4-12-04 yêu cầu **330 ID phụ tuyến riêng, có thể tiếp cận, không dùng lại ID
chính tuyến và không nhân phần thưởng qua alias**. Record này không yêu cầu
330 đoạn văn riêng. Chất lượng văn bản và bằng chứng chạy toàn bộ chuỗi vẫn
cần được phân biệt với việc catalog đã đủ số lượng.

Audit đọc source tại `1711b9eccd8ca3d61c11ad002b70fef5f729cf64`. Hai mươi lăm
file nguồn được hash trước/sau và giữ nguyên. JSON cùng tên ghi đủ hash,
symbol, exact formula/acceptance, giới hạn nguồn và năm candidate dưới đây.
Không sửa runtime, chạy mô phỏng, truy cập dữ liệu người chơi hoặc tạo ảnh.

### Đếm trực tiếp từ catalog và resolver hiện hành

| Phần | Kết quả | Ý nghĩa |
| --- | ---: | --- |
| Chính tuyến | 220 ID; 220 `desc` | Đã có nội dung biên tập; loại khỏi backlog viết lại. |
| Phụ tuyến | 330 ID; đúng 30/vùng; 0 `desc` | Cơ chế/catalog đã có; prose riêng là công việc nâng chất lượng tùy chọn. |
| NPC | 200 ID | 3 portrait riêng; 197 NPC dùng 18 file vai trò. |
| Địa điểm | 55 ID, gồm 44 district | 2 district có ảnh riêng; 42 dùng ảnh vùng cha; tổng 13 file banner hiệu lực. |

Ba portrait riêng là Tống An, Kỷ Vọng và Tề Chứng Đạo. Hai district riêng là
Bến Trúc và Miếu Cổ. Các binding này được giữ nguyên. R11 đã ghi rõ đơn vị
binding khác với tranh gốc; report browser R15 trên `4dbaa685` có PASS cho các
portrait NPC, portrait boss và sáu portrait trong codex. Hai gap enemy/codex
cũ đã được triển khai ở R12 và không được đưa trở lại danh sách việc thiếu.

Các đường dẫn lịch sử của `MASTER_SPEC.md` và `FEATURE_REGISTRY_400.json`
trong audit R3 không còn tồn tại ở workspace đã phục hồi. Kết luận trên dựa
vào exactContract được giữ trong `R4_SEMANTIC_11_20_R3.json` và policy Asset
Pack đang có trong git; không tuyên bố đã phục hồi toàn bộ bản protocol gốc.
Không thực hiện lại tìm kiếm Ultimate A–F.

## Năm candidate cụ thể

### 1. SITE-MAP-MARKERS-01 — R4-11-18

**Batch khuyến nghị:** ghim địa điểm đang hiện trong Sơn Hà bằng preference
theo tài khoản/nhân vật, ngoài Save V8. `worldView` đã tính danh sách bằng
`areaOpen`; chưa có control hay owner ghim khu vực. `quest-pins.js` cung cấp
mẫu preference sẵn có nhưng chỉ quản lý ID nhiệm vụ.

Nghiệm thu: chỉ ID `AREAS` đang hiển thị được phép thêm; giới hạn 100 và từ
chối rõ khi đầy; giữ cách ly tài khoản/nhân vật; lỗi lưu preference không làm
thay đổi game. Pin/render/reload không đổi `journey.visits`, nơi ở, RNG hoặc
save. Với catalog hiện chỉ 55 địa điểm, không giả một trường hợp tự nhiên có
101 địa điểm hợp lệ; kiểm giới hạn parser là một guard riêng.

**Proof thiếu:** chưa có implementation hoặc browser/localStorage/mobile
acceptance cho marker. Phạm vi an toàn dùng visibility hiện hành; không tạo
fog, reveal, travel graph hay quyền mở địa điểm mới. Phần fog rộng hơn của
dependency R4-11-03 vẫn nằm ngoài batch.

### 2. SITE-NPC-SEEN-NOTEBOOK-01 — R4-13-19

**Batch:** sổ tay chỉ đọc gồm NPC đã có
`missions.campaign.npcs[id] === true`. `talkToNpc` đã sở hữu marker thật;
`campaignPanel` hiện chỉ có NPC ở địa điểm hiện tại và nhật ký nhiệm vụ, chưa
có danh bạ người đã gặp ở các vùng.

Nghiệm thu: NPC chưa trò chuyện không vào sổ; mở/lọc/render không đặt marker
và không cấp thưởng. Sau một lần talk hợp lệ, đúng NPC đó xuất hiện với tên,
vai trò, địa điểm, thoại đã đọc và portrait/fallback hiện có. Đọc lại không
ghi DB hay đổi RNG.

**Proof thiếu:** consumer và native/mobile/reload evidence. Không có policy
tiểu sử/biography flags mới; batch chỉ được dùng nội dung thoại đã hiện hữu,
không sáng tác quan hệ, thiện cảm, lịch hoạt động hay thưởng. Không chứng
nhận toàn bộ disclosure tương lai bằng danh bạ này.

### 3. SITE-QUEST-GATE-HINTS-01 — R4-12-06

**Batch:** giải thích điều kiện còn thiếu của mục tiêu kế tiếp bằng đúng
stage/prerequisite/chapter policy đang chạy. `storyPanel` và `campaignPanel`
hiện loại mục khóa khỏi danh sách rồi dùng câu hướng dẫn chung. Predicate
`opened`/`unlocked` cùng canonical `.20`/quyền legacy đã có owner.

Nghiệm thu: hiển thị đúng cảnh giới và nhiệm vụ/chương còn thiếu; không bật
claim, visit hay pin cho quest khóa. Giữ quyền legacy và semantics `.20`;
escape tên catalog, giới hạn số hàng trên 320/375 px, render thuần và không
khởi tạo transaction.

**Proof thiếu:** chip/lời giải thích cụ thể và actual UI acceptance. Không
thêm flag/area predicate hoặc sửa điều kiện mở; các flag tương lai chưa có
định nghĩa không được tự suy ra từ text.

### 4. SITE-SIDE-QUEST-LIVENESS-01 — R4-12-04, R4-12-20

**Batch QA:** chuỗi `master.quest.00.side.01` đến `.06`, qua controller và
settlement thật từ nhân vật tổng hợp mới, sau đó mở rộng từng lô vùng. Chuỗi
này lần lượt talk người dẫn đường, đến Bến Trúc, hạ 2 wolf, giao 1 `mat01`,
hoàn tất trial `master.trial.village.scout`, rồi talk người chép bia.

Nghiệm thu: không gán trực tiếp progress/claimed/trial completion/wins; dùng
đúng visit/talk/battle/delivery/trial owner và nguồn vật tư thật. Kiểm lưu/tải,
debit, reward một lần, replay và rollback toàn envelope. Nếu dùng fixture
stats/tài nguyên thì phải ghi rõ và không gọi đó là natural progression.

**Proof thiếu:** chạy tất cả 330 side bằng event/transaction thực. Catalog
DAG/FK của 550 quest và các owner sample đã có bằng chứng; không làm lại rồi
gọi đó là proof liveness mới. `site-story-endpoints.test.js` chạy 220 main,
không thể đổi nhãn thành 330 side. Phối hợp với natural-main lane hiện tại.

### 5. SITE-SIDE-COPY-VILLAGE-06 — R4-12-04, chất lượng tùy chọn

**Batch prose:** đúng sáu ID đầu ở trên, thêm mô tả ngắn bám mục tiêu thật và
làm rõ title khi cần. Hiện quest giao `mat01` có title về dấu thú, trial
khai lộ có title dược điền, talk người chép bia có title thuốc cho khách.
Đây là cơ hội làm nội dung dễ hiểu hơn; không phải lỗi thiếu 330 ID hay bằng
chứng rằng contract bắt buộc 330 prose độc nhất.

Nghiệm thu: không đổi 550 cơ chế quest, 200 NPC, 220 main đã viết, 324 side
ngoài phạm vi, ID, target, goal, gate, giá trị thưởng hay claim-once. Text chỉ
dùng tên NPC/địa điểm/vật phẩm/trial có thật; view/controller vẫn thuần ở
bước đọc và thưởng vẫn chỉ một lần.

**Proof thiếu:** component prose sáu hàng và kiểm UI tương ứng. Không tạo
quest, nhánh, quà tặng, lore mới, tiền tệ hoặc hình ảnh.

## Phần đã loại khỏi việc tiếp theo

Không sinh lại R17, 377 SVG, 220 main text, ba portrait NPC hoặc hai district
riêng. Không làm lại skill glyph, ba quest pin, lazy forge, focused enemy art,
codex entity art, skill FX, breakthrough receipt/glow hoặc canonical combat
journal đã có bằng chứng. R16 combat audio đang ở gate tích hợp riêng, không
được kiểm lại bằng một audit nội dung.

Năm candidate là những lô có thể review riêng, không phải tuyên bố đầy đủ
400 feature. Các phần thiếu policy nêu ở từng mục phải giữ nguyên trạng thái
riêng; một view nhỏ không chứng nhận một hệ gameplay chưa được định nghĩa.
