# Bốn hội thoại Thanh Vân Thôn — R19

Lô này thay đúng tám câu thoại đang có của Lâm An, Lâm Lan, Lâm Khôi và Lâm Ấn. Mỗi người giữ hai đoạn, cùng tên, vai trò, vị trí, điều kiện gặp, hành động và ảnh hiện hữu. Không tạo NPC, nhiệm vụ, hiệu ứng, quan hệ hoặc phần thưởng mới.

Nguồn trước sửa là `1ac28e46f4c8b240be152f6d707aeabfe72e4a6f`. Module mới `village-npc-dialogue.js` chỉ ghi lời thoại. Một import và một map trong `campaign-catalog.js` đưa lời thoại vào cùng `NPCS`/`NPC_BY_ID` được handler và UI hiện tại sử dụng. Handler `talkToNpc`, owner claim, renderer, Save V8 và DB3 không đổi.

| Nhân vật | Địa điểm | Nhiệm vụ chính trò chuyện | Thưởng hiện hữu |
| --- | --- | --- | ---: |
| Lâm An | Bến Trúc | master.quest.00.main.05 | 10 |
| Lâm Lan | Ruộng Ngọc Sương | master.quest.00.main.07 | 12 |
| Lâm Khôi | Gò Thiết Sa | master.quest.00.main.11 | 16 |
| Lâm Ấn | Miếu Cổ | master.quest.00.main.14 | 19 |

Root đã đọc100%:4/4NPC và8/8câu, đối chiếu với vai trò, nơi chốn và lời nhiệm vụ canonical. Ngọc giản, tuyến vật tư, công chăm ruộng và dấu bia đều thuộc nội dung đang có. Lâm Lan vẫn nhắc bảo toàn vật tư khóa/yêu thích; Lâm Khôi giữ chỉ dẫn chủ thể/vị trí trang bị. Lâm Ấn không đặt điều kiện đánh một mình, cấm đồng hành hoặc yêu cầu quay lại ngoài quest. Sau review, helper chỉ thêm `Object.hasOwn` để ID prototype không nhận nhầm dữ liệu; tám câu và hash payload giữ nguyên. Receipt gốc và bằng chứng khôi phục module đã review được lưu riêng.

## Kiểm chứng trước và sau

Trước khi sửa runtime, đã chụp toàn200NPC và bốn flow actual controller: visit, talk, talk lặp, claim và claim lặp. Tất cả24snapshot chứa current/backup/revision; HTML panel được lưu dạng hash, dialogueHTML giữ nguyên. Tracked gzip giải nén đúng snapshot JSON đã chụp; bản fullHTML ban đầu và log raw vẫn ở local, không ghi đè golden cũ.

Sau tích hợp, toàn bộ trạng thái và envelope của bốn flow trùng baseline tuyệt đối. Chỉ tám chuỗi dialogueHTML thay đổi do hai lần đọc mỗi NPC; không có phép chiếu hay xóa trường gameplay. Catalog chỉ khác tám đường dẫn `dialogue[0/1]` của bốn ID.196NPC còn lại, metadata/effects/gates/costs/assetID của200NPC, toàn550quest gồm lời văn330side/220main,110khảo nghiệm,55khu vực và300đối thủ đều giữ nguyên.

Bộ11test mới đạt, gồm strict wrapper, projection âm tính, đầy đủ bốn trace, trả bản sao lời thoại, wrongarea/unknownNPC/activebattle rollback, escape text bằng chính thân renderer hiện hữu và hành vi talk sau khi quest mới được mở. Không gọi mọi talk là idempotent: cùng trạng thái nhiệm vụ thì progress bị chặn theo goal; một quest mới hợp lệ vẫn có thể tiến triển qua lần trò chuyện tiếp theo. Các claim vẫn chỉ trả thưởng một lần.

Bản chưa nối module vào runtime cho5PASS/6FAIL như kỳ vọng, nên bộ thử không chỉ xác nhận dữ liệu rời. Bản ứng viên cho11/11focusedPASS. Lượt affected46 có44PASS/2FAIL; hai failure xuất hiện y hệt trên pristine runtime1ac chưa có NPCdelta, do helper cũ chưa ghép180side text R18 (`outside460 including prior60 authored side rows`). Không đổi expectedhash hay helper cũ để ép đạt. Lint433module/1277import và kiểm cú pháp đạt.

## Việc parent phải ghép

Root cần giữ strict R18 side projection đã làm ở integration và thêm phép chiếu đúng bốn dialogue đã review trước các hợp đồng lịch sử hash toàn200NPC. Helper mới `beforeVillageNpcDialogue` chỉ cho phép chiếu sau khi xác minh cả payload,196ngoài phạm vi,200metadata và550quest. Các hash lịch sử phải giữ nguyên. Danh mục consumer đọc nguồn được lưu trong evidence; đó không phải danh sách test đã chạy.

Chưa chạy fullsuite của nhánh lẻ vì adapter chung thuộc root. Chưa chạy browser/IndexedDB/Preview hoặc phát hành. Các check Node dùng writer in-memory có hook thật; không thay thế transaction browser. Nhân vật QA được cấp tiến trình mục tiêu trước đó để dựng ngữ cảnh rồi claim canonical; targettalk/claim là handler thật, không phải bằng chứng tiến trình chơi tự nhiên.

Hồ sơ đầy đủ: `SITE_VILLAGE_NPC_DIALOGUE_R19_QA.json` và `evidence/village-npc-r19/`. Không có thay đổi nào cho Site chính thức, main, Beta, STABLE hoặc dữ liệu người chơi.
