# R19: đối chiếu đủ41 mục NOT_ESTABLISHED

Nguồn mã đang đối chiếu: `2c2a62f7ce740ee978f7b50d71113decd6645072`. Báo cáo này giữ nguyên chỉ mục lịch sử400 và không đổi các PASS cũ thành lần chạy R19 mới.

## Kết quả

| Nhóm | Số lượng | Ý nghĩa |
| --- | ---: | --- |
| Đã có triển khai với bằng chứng theo phạm vi | 5 | Bản đồ đánh dấu, ghim nhiệm vụ, âm thanh UI, âm thanh chiến đấu, lazy forge. |
| Đã triển khai phần derived/UI trong batch này | 1 | R4-08-02: trung bình phẩm đã ghi và độ phủ; chưa có consumer thay đổi chất lượng đầu ra. |
| Còn cần authored policy hoặc dependency | 35 | Các bảng gameplay, catalog, giá, lịch, graph hoặc lifecycle chưa được xác định. |

35 mục ở hàng cuối là35 IDs trong tập NOT_ESTABLISHED, khác với35 mục BLOCKED_MISSING_POLICY đã được đối chiếu riêng. Trong tập41 này, không còn một runtime implementation đầy đủ độc lập được xác lập là có thể làm an toàn bằng hợp đồng hiện có; phần UI xác định được đã hoàn tất. Điều đó không chứng minh toàn dự án không còn việc khả thi.

## Đối chiếu từng ID

| ID | Tính năng | Phân loại hiện tại | Bằng chứng hoặc phần còn thiếu |
| --- | --- | --- | --- |
| R4-03-13 | Liên kích | Cần policy/dependency | Author ordered sequence IDs, windows, damage/resource policy and UI state; chance-based extra strikes and comboTags do not define an A/B/C chain. |
| R4-04-07 | Tấn công xuyên tuyến | Cần policy/dependency | Author line-tag skill rows, front/mid/back encounter definitions and target masks/range under the existing AoE budget. |
| R4-05-09 | Cơ chế cuồng bạo | Cần policy/dependency | Author applicable boss IDs, duration and modifier magnitude/cap. Existing phase buffs and battle timeout do not define timed enrage. |
| R4-05-10 | Điểm yếu Boss | Cần policy/dependency | Author weakness tags, windows, multipliers and source deduplication; ordinary element advantage does not define a weakness window. |
| R4-07-07 | Kiểm soát hỏa hầu | Cần policy/dependency | Author deterministic control choices/window, score conversion and eligible recipes; do not invent a realtime minigame. |
| R4-07-14 | Đan kiếp | Cần policy/dependency | Author recipe opt-in IDs, trial prerequisites/rewards and retry/receipt policy; realm trial success cannot be assumed to satisfy alchemy trials. |
| R4-07-15 | Đan phương biến thể | Cần policy/dependency | Author variants, substitution whitelist and cost-equivalence table; existing fixed recipes do not supply these decisions. |
| R4-08-02 | Phẩm chất nguyên liệu | UI subset đã triển khai | Commit2c2a62f implements quantity-weighted mean for recorded input grades only, integer floor at1/10000 grade, displayed coverage and separate unknown count. The exact2grade1+2grade3=>2 arithmetic has targeted acceptance. Null is excluded; recorded grade0 remains known. No result-quality, recipe, RNG, output or save mutation. Evidence: MATERIAL_GRADE_STATISTIC_QA.json. |
| R4-08-14 | Trận nhãn | Cần policy/dependency | Author eye-component IDs, compatible slots, unlocks, costs and capped bonuses. Existing owner equipment is not a formation-eye policy. |
| R4-08-16 | Hộ phủ trận | Cần policy/dependency | Provide a validated abode-defense or production consumer and authored effect table. Contract requires unavailable behavior without that consumer; do not claim fake protection. |
| R4-09-09 | Linh thú hỗ trợ | Cần policy/dependency | Author work jobs, unlocks, capacities, rates/costs and exclusive assignment lifecycle. Expedition ownership is not a general work registry. |
| R4-10-02 | Linh mạch | Cần policy/dependency | Author vein capacity tiers, building/array power costs and allocation lifecycle; no invented capacity or passive credit. |
| R4-10-08 | Linh dược biến dị | Cần policy/dependency | Author crop opt-in, mutation chance caps, output mappings and effects; random harvest rounding is not mutation. |
| R4-10-09 | Đan phòng | Cần policy/dependency | Author alchemy-room building ID, gates, costs, caps and actual bonus consumer; existing furnace is not a new building. |
| R4-10-11 | Tàng kinh các | Cần policy/dependency | Author library building gates/costs and service integration while retaining the existing art registry and research owner. |
| R4-10-12 | Bảo khố | Cần policy/dependency | Author vault ID, costs and capacity rules. Inventory overflow must be preserved on downgrade; no new cap may delete items. |
| R4-10-13 | Linh thú viên | Cần policy/dependency | Author beast-park tiers, care slots and exclusive assignments; care slots cannot implicitly increase battle capacity. |
| R4-10-14 | Khôi lỗi xưởng | Cần policy/dependency | Author puppet-workshop building/effect tables and resolve R4-09-16 production policy; existing repair does not supply those rules. |
| R4-10-15 | Tụ linh công trình | Cần policy/dependency | Resolve vein capacity and source-deduplicated aura allocation across R4-01-15/R4-08-15/R4-10-02; no duplicate multiplier. |
| R4-10-16 | Phân công lao động | Cần policy/dependency | Resolve R4-09-09/R4-09-16 job ownership, slots, rates/costs and intervals through one assignment registry. |
| R4-10-18 | Hàng đợi xây dựng | Cần policy/dependency | Author construction durations, slot caps, cancellation/refund rules and an adapter to the job owner; craft queues are not construction queues. |
| R4-11-09 | Thời gian di chuyển | Cần policy/dependency | Author base duration, terrain/speed policy, compatible pending travel state and cancellation. Current eligible visit is instantaneous. |
| R4-11-10 | Trạm dịch chuyển | Cần policy/dependency | Author station/fare catalog and decide compatibility with existing free area selection. |
| R4-11-18 | Đánh dấu bản đồ | Đã có bằng chứng theo phạm vi | R18 map markers implement the local profile owner, valid visible area checks, max100 and reject-overflow behavior. Actual browser map controls, reload, account/character isolation, stale commands and quota failure have retained R18 evidence. Evidence: SITE_MAP_MARKERS_R18_QA.json, SITE_R4_R18_BROWSER_QA.json. |
| R4-11-19 | Tìm đường | Cần policy/dependency | Requires the authored directed route graph from R4-11-02 before Dijkstra/tie-break behavior can be applied to real routes. |
| R4-12-11 | Nhiệm vụ chế tạo | Cần policy/dependency | Author recipe/grade objectives and reward ownership; preserve existing quest IDs and consume canonical craft receipts. |
| R4-12-13 | Nhánh cốt truyện | Cần policy/dependency | Author reachable alternatives, exclusive choice groups, endings and rewards. Story-copy expansion does not create branching behavior. |
| R4-12-14 | Hệ quả lựa chọn | Cần policy/dependency | Author choice consequences, bounded reputation/flags and receipt ownership; fixed quest rewards are not choice effects. |
| R4-12-15 | Nhiệm vụ ẩn | Cần policy/dependency | Author hidden quest IDs and reveal predicates; discovery alone cannot grant rewards. |
| R4-12-18 | Theo dõi nhiệm vụ | Đã có bằng chứng theo phạm vi | R11 implements max3 active story/campaign objective pins in local account/character preferences. R18 actual-browser evidence retains per-character persistence and no gameplay writes. Historical top-level IN_PROGRESS/browser-pending wording is superseded only for this scoped feature by the later browser report. Evidence: SITE_QUEST_PINS_QA.json, SITE_R4_R18_BROWSER_QA.json. |
| R4-13-10 | Đồng môn | Cần policy/dependency | Author NPC-to-sect mapping and assistance objectives through existing NPC roles. |
| R4-13-14 | NPC lưu động | Cần policy/dependency | Author NPC movement schedule and allowed destinations. Existing deterministic merchant inventory rotation is a separate feature. |
| R4-14-06 | Bổng lộc | Cần policy/dependency | Verify V0.5.0 stipend schedule, amounts and legacy eligibility; existing sect tasks do not define stipends. |
| R4-14-10 | Thi đấu nội môn | Cần policy/dependency | Author sect bracket, stage gates, encounter IDs and rewards; existing world trials are not a sect tournament. |
| R4-14-17 | Rời tông môn | Cần policy/dependency | Author departure/access consequences and preview rules while preserving inventory and earned claims; current paid switching is separate. |
| R4-14-18 | Gia nhập lại | Cần policy/dependency | Author exit timestamp ownership, cooldown, clock and prior-membership/relationship rules; no reward reset. |
| R4-16-04 | Cơ duyên ẩn | Cần policy/dependency | Author hidden event IDs and area/quest/discovery reveal predicates. |
| R4-16-10 | Bản đồ bí cảnh | Cần policy/dependency | Author finite room topology, entries/exits and interactions; a linear tower floor list does not define this directed graph. |
| R4-19-17 | Âm thanh giao diện | Đã có bằng chứng theo phạm vi | Original procedural UI audio, explicit opt-in, default mute, trusted-gesture unlock, navigation tokens and scoped preferences were implemented and verified with real WebAudio and trusted browser clicks. R18 records retained module provenance. Evidence: SITE_UI_AUDIO_R16_BROWSER_QA.json, SITE_R18_PRIOR_AUDIO_BINDING.json. |
| R4-19-18 | Âm thanh chiến đấu | Đã có bằng chứng theo phạm vi | R16 combat-root event mapping, separate combat preference, bounded4-channel WebAudio engine, event deduplication and stop/mute behavior have real IndexedDB and trusted-browser acceptance. R18 retained audio-owner evidence without claiming a rerun. Evidence: SITE_COMBAT_AUDIO_R16_BROWSER_QA.json, SITE_COMBAT_AUDIO_R16_NATIVE_APP_QA.json, SITE_R18_PRIOR_AUDIO_BINDING.json. |
| R4-20-13 | Lazy loading | Đã có bằng chứng theo phạm vi | R11 defers the existing forge controller boundary using a shared import promise, controlled retry and route/character/revision guards. Later R18 browser acceptance covers real IndexedDB stale actions and an offline shell-cache module-map retry. Evidence: SITE_LAZY_FORGE_QA.json, SITE_R4_R18_BROWSER_QA.json. |

## Giới hạn và bảo toàn

Các bằng chứng browser được giữ tại nguồn R18 `82803d413aa5dc5a17a9818e722ff5042285fee7`; audio giữ kết quả R16 và bản ràng buộc SHA R18. JSON kèm theo ghi SHA hiện tại của từng owner, công thức, acceptance, dependencies và phần policy còn thiếu cho đủ41 IDs. App đã có thay đổi R19 nên không suy diễn toàn runtime còn byte-identical với R18.

Không xác nhận full400 hay hoàn thành A–F. Save V8, DB3, OPT6 và dữ liệu người chơi không bị thay đổi trong audit. Các quyết định về reward/cost/schedule/gameplay chưa được tự điền. R4-08-02 chỉ là thống kê đầu vào đã ghi, không thay RNG, công thức chế tác hoặc output quality.

Verification của thống kê nguyên liệu nằm trong `MATERIAL_GRADE_STATISTIC_QA.json` (49/49 targeted tests). Tài liệu đối chiếu này không chạy lại các acceptance đã có bằng chứng. Gate CI, browser tích hợp R19 và release do luồng chính sở hữu.
