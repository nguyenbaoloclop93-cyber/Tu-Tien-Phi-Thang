# R20 — 54 NPC tại Huyền Băng Cốc, U Minh Cấm Địa và Vô Tận Hải

## Phạm vi và nguồn

Component này biên tập hai câu thoại cho từng NPC thuộc 18 vai trò hiện hữu ở ba vùng `glacier`, `shadow`, `sea`: tổng cộng **54 NPC, 108 câu riêng**. BASE là `f1fc8031bb65d58fd5480cfa0f99ed8b55a018e1`. Không thêm nhân vật, địa điểm, nhiệm vụ, điều kiện mở khóa, giá, phần thưởng hoặc sự kiện gameplay.

Ba module `glacier-npc-dialogue.js`, `shadow-npc-dialogue.js`, `sea-npc-dialogue.js` chứa các binding ID bất biến. `campaign-catalog.js` chỉ import và áp dụng ba hàm biến đổi sau `createNpcCatalog(AREAS)`. Mỗi hàm thay đúng trường `dialogue`; các ID ngoài map được trả lại nguyên đối tượng. Tra cứu dùng `Object.hasOwn` để không nhận các khóa prototype.

Tên NPC, vai trò, vị trí, `realmGate`, `requirements`, `effects`, `costs`, `assetId`, owner và version giữ nguyên. Cả 146 NPC ngoài phạm vi, gồm Kỷ Vọng và Tề Chứng Đạo, được so sánh đầy đủ với BASE. Toàn bộ 550 nhiệm vụ — **44 `STORY_QUESTS` cộng 506 `CAMPAIGN_QUESTS`** — cùng 55 khu vực, 300 kẻ địch và 110 khảo nghiệm giữ nguyên cả nội dung lẫn mechanics.

## Nội dung và duyệt biên tập

`r20-north-sea-npc-editorial.json` ghi từng câu, NPC, vị trí và toàn bộ record nguồn cho các tham chiếu vai trò, địa danh, nhiệm vụ, kẻ địch, khảo nghiệm. Tác giả đọc 108/108 câu; luồng `release_audit` kiểm độc lập 108/108 câu và 254 anchors, kết luận không tìm thấy blocker trong phạm vi biên tập. Receipt gốc được giữ trong `r20-north-sea-npc-editorial-review.json`.

Payload đã duyệt có SHA-256 `2bdf3daa4118c7cbc89987fe26c19240de3fd3ddb129c73044196ae1c7895411`. Sau review chỉ bổ sung metadata liên kết receipt, không đổi lời thoại.

Các chi tiết dễ nhầm được giữ đúng catalog: Bạch Tuyết Điêu là chồn; Kỵ Sĩ Hàn Tinh và Thi Nô Mộ Đá là khôi lỗi. Đơn tại Huyền Băng Cốc vẫn dùng Quỷ Vụ Sa, U Minh Cấm Địa dùng Mẫu Thiết Biển Sâu, Vô Tận Hải dùng Tinh Thiết Chiến Hồn. Lời thoại không đổi các tên vật liệu vì tên đó gợi một vùng khác. Những lời về khảo nghiệm là chỉ dẫn, không bổ sung luật chiến đấu một mình; lời kết chương không thêm điều kiện hoàn thành nhiệm vụ phụ.

## Bộ chuẩn chụp trước thay đổi

Hai fixture gzip là bản nén lossless, không phải digest thay cho dữ liệu:

- `r20-north-sea-npc-baseline.json.gz`: đủ 200 NPC, 550 nhiệm vụ, 55 khu vực, 300 kẻ địch, 110 khảo nghiệm và 18 role records từ BASE.
- `r20-north-sea-npc-canonical-before.json.gz`: 54 trace qua `campaignControls`, `settleSlot` và writer bộ nhớ có `readSave` trước/sau commit; gồm 54 lượt đến NPC, 108 lần mở thoại, 27 lần claim và 27 lần thử claim lại, 270 full-envelope snapshots và 270 full-panel HTML snapshots.

Trước chụp, script xác nhận HEAD đúng BASE và runtime không có diff. Fixture cấp đủ tiến trình mục tiêu trước đó rồi gọi các hàm claim chính thức để tạo chapter proof; đây là chuẩn bị dữ liệu kiểm thử, không phải tuyên bố đã chơi tự nhiên qua các chương. Mỗi nhân vật có seed, ID và thời gian cố định. Tên thử đầu tiên dài 27 ký tự bị giới hạn 26 ký tự của reader từ chối; chỉ tên thử được rút gọn trước chụp, validator và runtime giữ nguyên.

## Bằng chứng kiểm thử

Trước khi nối catalog, ca hồi quy tích hợp thất bại đúng vì catalog còn trả thoại theo vai trò chung. Sau khi nối, **12/12 kiểm thử mới** đạt, bao gồm:

- Exact 54 thay đổi `dialogue`, bảo toàn toàn bộ record khác và toàn bộ quest/world contract.
- 108 câu riêng, map và mảng thoại bất biến; khóa prototype/ID không liên quan không được nhận nhầm.
- Projection lịch sử phải xác minh đầy đủ 54 delta trước khi đưa đúng 54 trường thoại về bản cũ; các thay đổi chưa duyệt ở nội dung, metadata, NPC khác hoặc phần thưởng vẫn bị bắt.
- Toàn bộ trạng thái, RNG, inventory, progress, claim receipts, phần thưởng, backup và revision của 54 trace bằng BASE; 270 panel HTML bằng BASE, render không ghi state.
- 108 modal thực qua controller chỉ khác đúng hai đoạn thoại đã duyệt; tiêu đề, nút đóng và cấu trúc HTML giữ nguyên.
- Cả 540 bản current/backup được đọc và JSON round-trip nguyên vẹn, gồm extension ngoài schema đã có trong fixture.
- 54 trường hợp sai khu vực và 54 bản lưu đang có trận thật đều bị từ chối trước commit, không đổi toàn envelope hoặc mở modal.
- Kết quả `talkToNpc` là bản sao, nói lại không nhân event/reward; khi nhiệm vụ phụ sau thật sự mở, cùng NPC vẫn ghi được mục tiêu mới mà không trả lại thưởng nhiệm vụ cũ.

**25/25 kiểm thử liên quan** của `master-campaign`, `site-campaign-receipts`, `site-story-endpoints` đạt. Lint và các hash cuối được ghi trong báo cáo kiểm chứng đi kèm. Không chạy lại full suite ở component này; full gate thuộc bản ghép do root điều phối.

## Ghép với các component khác

Không sửa bất kỳ golden, manifest lịch sử hoặc helper của các lô trước. Helper mới `beforeNorthSeaNpcDialogue(npcs)` kiểm payload đã duyệt và toàn metadata 54 NPC trước khi thay lại trường thoại cũ trên một bản sao. Root có thể kết hợp nó với projection độc lập cho 4 NPC village của R19 và các vùng R20 khác, rồi chạy những assertion lịch sử đầy đủ. Không được đổi expected hash cũ sang catalog mới hoặc bỏ kiểm tra 146 NPC ngoài phạm vi.

Khi ghép, cần hợp các import/map cùng chỗ tạo `NPCS`, giữ cả các component đã duyệt khác. Root tạo lại release/SW/cache manifest sau khi hợp đủ các module; component này không sửa generated files, `app.js`, UI handlers, Save V8, DB3 hay tài nguyên hình ảnh.

Đây là kiểm chứng Node với controller thật và writer bộ nhớ nghiêm ngặt. Chưa tuyên bố đã chạy IndexedDB thật, browser, mobile rendering, Preview hoặc phát hành. Không push nhánh component, không thay Site/main/Beta/STABLE.
