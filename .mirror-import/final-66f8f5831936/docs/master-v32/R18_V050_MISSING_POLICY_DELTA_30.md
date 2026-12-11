# R18 — Đối chiếu 30 policy còn thiếu với nguồn V050 đã khôi phục

## Kết quả

Đã đối chiếu **đúng 30 ID** còn lại trong inventory lịch sử 35 mục `BLOCKED_MISSING_POLICY`. Năm mục đã được review sâu trước đây được tái sử dụng theo `evidence/R4_MISSING_POLICY_RECHECK_5.json`, không chạy lại.

**Một phần thiếu nguồn được giải quyết:** `R4-14-15` nay có bằng chứng bất biến cho chi phí và điều kiện lập tông môn V050. Phần lãnh địa, `areaRef`, hiệu ứng sở hữu và ánh xạ sang owner Site hiện tại vẫn chưa xác định. Trong 29 mục khác, corpus đã đọc không cung cấp đủ policy còn thiếu. **Không có runtime batch mới nào đủ điều kiện triển khai chỉ từ 30 mục này.**

Đây là kết luận giới hạn trong nguồn local được chỉ định. Nó không khẳng định rằng mọi nguồn được ủy quyền khác đều không có policy. Không sửa index lịch sử, không đổi con số phân loại, không ghi nhận hoàn tất 400 mục, không thêm cơ chế, schema, dữ liệu hay migration.

## Nguồn và phạm vi

| Nguồn | Định danh / vai trò |
|---|---|
| Native audit base | `7a866cc35d505593137a5a292071d5282a5ad580` |
| Native game tree | `cd338606a5cf6850285ffe618e7f352b1182565e` |
| V050 candidate đã khôi phục | `752fbf90a3311b277dba637ae391ad3c1696ada7` |
| Candidate runtime SHA256 | `b7461ddfb7ac63c3ca44a0dba7a505bfa5e8abcdb3fcc9e45e4eb88adae8ef43` |
| Candidate local source | `qa/fixtures/v050/source-752/`; 117 file JavaScript trong `dist/game` |
| Manifest nguồn | `qa/fixtures/v050/manifest/recovered-runtime-manifest.json` |
| Hợp đồng R4 đã phục hồi | `evidence/R4_SEMANTIC_01_10_R3.json`, `evidence/R4_SEMANTIC_11_20_R3.json` |
| Đối chiếu sect của root, tái sử dụng | `R18_V050_SECT_POLICY_RECONCILIATION.json` cho `R4-14-06/17/18` |

Ba ID sect đã được root đối chiếu **không nằm trong inventory 35 mục BLOCKED**. Vì vậy audit này vẫn gồm 30 mục, không phải 27. Không làm lại phần đối chiếu của root.

Năm ID tái sử dụng: `R4-01-09`, `R4-01-10`, `R4-02-01`, `R4-05-16`, `R4-09-16`. R14 prepare/attempt/stabilize receipts không tự hoàn thành công thức ổn định cảnh giới tùy chọn của `01-09`. Kết luận cần loot-pity table của `05-16` được giữ nguyên khi xem `16-19`.

Bản JSON đi kèm ghi công thức chính xác từ semantic record, kết luận riêng cho từng ID, symbol/line, SHA256 và Git blob cho **54 file tham chiếu**. File V050 được đối chiếu với manifest đã khôi phục; native file và tài liệu được đối chiếu với blob ở audit base. Tìm kiếm từ khóa chỉ dùng để tìm vị trí cần đọc; kết luận dựa trên state, catalog, quote, mutation và consumer được liệt kê.

## Phần policy mới xác minh: R4-14-15

Nguồn V050 chính xác:

- `dist/game/sect/catalog.js`, `FOUND_COST`, dòng54: **500 linh thạch, 10 `ore04_thiet`, 10 `herb04_tu_linh`, contribution0**.
- `dist/game/sect/index.js`, quote `found`, dòng123–128: không có tông môn đang active; chưa từng founded; `quiet(c)`; `stage >= 13` (Kim Đan); clock đã qua `switchReadyAt`; tên đã trim từ2 đến32 ký tự, không ký tự điều khiển.
- Cùng file, mutation dòng197: tạo tên/ngày lập môn, ba công trình hall/library/workshop cấp0, danh sách đệ tử rỗng và founder membership rank8.
- `dist/game/sect/state.js`, validation từ dòng31: lưu buildings/disciples và thông tin lập môn; không cấp một `areaRef` hay tập lãnh địa.

Như vậy, yêu cầu cũ “verified founding costs/gates” đã có nguồn. Điều đó chưa cung cấp territory IDs, ownership effects hoặc chính sách chuyển owner. Native hiện dùng `c.systems.sect`; V050 dùng `c.sect`. Khác biệt membership/rank/contribution được giữ theo reconciliation của root, không suy ra bảng chuyển đổi mới.

Không port `found` vào native trong batch này. Việc chọn một khu vực rồi gắn quyền sở hữu sẽ bổ sung policy mà nguồn hiện tại chưa xác định.

## Các quy tắc liên quan không thay thế policy còn thiếu

**Huyết mạch:** V050 có vật liệu `bloodCrystal`, milestone tên “Huyết Mạch Thức Tỉnh”, thiên phú `beastBlood` và bloodline của linh thú. Owner thực tương ứng là fusion công pháp, physique, talent và pet. Native cũng có pet growth và thể chất `bodyXp`. Chúng không xác định XP source, tier, awakening recipe hoặc purity table cho huyết mạch nhân vật theo `R4-02-08/09/10`.

**NPC:** Native `talkToNpc` ghi canonical NPC ID thành `true`, trả bản sao thoại; validation giữ map seen. V050 merchant orders có tên người giao dịch, số lượng, phẩm chất và chu kỳ, nhưng `deliver` trả linh thạch và tăng `market.rep` toàn cục. Đây chưa phải favor theo NPC, tặng quà, quan hệ, lịch sinh hoạt hay sự kiện cá nhân. Notebook R18 chỉ đọc seen và thoại hiện có, nên cũng không hoàn thành các policy đó.

**Giá và thuế:** V050 market factor theo seed/period, stock/sold và rep đã có công thức; native còn có expertise/spread guard. Chúng khác công thức demand/supply dự kiến của `15-04`. Phí đấu giá `max(1, ceil(price * .04))` được thu lúc niêm yết; bán thắng nhận toàn bộ `minimum`. Đây chưa phải taxBps cấu hình trên tiền bán theo `15-12`.

**Luck và pity:** Luck có consumer Dao/mining với công thức riêng; mining cap của V050 là `.18`, native là `.48` cùng profession bonus. `encounterAfterBattle` có pity20 cho discovery synergy. Các owner này chưa xác định bảng event luck-tagged hoặc shared `lootTableId` pity của `16-03/19`. Thêm một bonus/counter dùng chung lúc này có thể áp cùng hiệu ứng hai lần lên owner khác.

**Tông môn:** Founder buildings/disciples, chức vị `SECT_RANKS`, nhiệm vụ và membership có nguồn. Chúng chưa xác định đại hội, graph liên minh/đối địch, resource contest hay simulated PvE leaderboard. Không dùng rank chức vị làm bảng điểm chiến đấu.

## Delta theo 30 ID

Mỗi hàng dưới đây có exact formula, current missing policy và nguồn riêng trong JSON cùng tên. “Chưa phục hồi đủ” chỉ áp dụng corpus đã đọc.

| ID | Mục | Kết quả đối chiếu / điều kiện còn thiếu |
|---|---|---|
| R4-01-13 | Phục hồi kinh mạch | Chưa phục hồi injury causes, recovery recipe/gain và consumer. |
| R4-02-04 | Linh căn biến dị | Thiếu variant catalog/prerequisites/modifier profiles; awakening hiện tại không tự trở thành biến dị. |
| R4-02-08 | Huyết mạch | Thiếu catalog huyết mạch nhân vật, XP sources, tier thresholds và passive caps. |
| R4-02-09 | Thức tỉnh huyết mạch | Phụ thuộc02-08 chưa đủ; thiếu awakening tier/recipe/unlock catalog. |
| R4-02-10 | Tinh luyện huyết mạch | Thiếu bloodline material/gain table và consumer riêng. |
| R4-03-17 | Sáng tạo công pháp | Thiếu tier budget, normalized weights, allowed combinations và unlock/receipt; disabled-until-audit vẫn áp dụng. |
| R4-06-01 | Ngân sách thuộc tính | Thiếu weight/normalization/budget table; không suy ngược gear cũ rồi nerf legacy. |
| R4-08-07 | Phân giải vật liệu | Thiếu output table, value oracle và no-profit graph cho phân giải nguyên liệu. |
| R4-08-12 | Tổ hợp phù | Thiếu combo whitelist/weights/trigger owner; không gộp boost độc lập thành recipe mới. |
| R4-11-05 | Địa hình | Thiếu per-edge base time/factor/cost/gate; proposed clamp0.5..2 chưa đủ. |
| R4-13-03 | Tính cách | Role không mặc nhiên là personality; thiếu tag catalog và authored variants. |
| R4-13-04 | Quan hệ | Thiếu favor events/deltas/thresholds/default; không thay seen boolean hoặc mượn market.rep. |
| R4-13-06 | Ân oán | Thiếu relation groups, transitions/effects và migration semantics. |
| R4-13-07 | Tặng quà | Thiếu gift item/quality/favor/multiplier/day policy; không biến order thành gift. |
| R4-13-11 | Đạo hữu | Thiếu favor thresholds và assistance effects/costs/limits. |
| R4-13-12 | Đối thủ | Thiếu rival definitions và encounter/cycle bindings. |
| R4-13-15 | Lịch sinh hoạt | Thiếu timetable/timezone/missed-time/backward-time policy. |
| R4-13-16 | Sự kiện cá nhân | Thiếu event effects/receipt và các dependency13-04/15. |
| R4-13-18 | Mạng quan hệ | Thiếu authored edges; graph rỗng không chứng minh acceptance. |
| R4-14-11 | Đại hội tông môn | Thiếu PvE calendar, participants, caps và rewards. |
| R4-14-13 | Liên minh | Thiếu authored transitions, symmetric edges và conflict normalization. |
| R4-14-14 | Đối địch | Thiếu hostile edges/weights và exclusivity với alliance. |
| R4-14-15 | Lãnh địa | **Phục hồi một phần.** Gate/cost V050 đã phục hồi. Territory IDs/areaRef/ownership effects và c.sect→c.systems.sect mapping chưa xác định; reuse reconciliation14-06/17/18. |
| R4-14-16 | Tranh đoạt tài nguyên | Thiếu contest definitions, entry costs, caps và rewards. |
| R4-14-19 | Bảng xếp hạng PvE | Thiếu score formula/bounds/labels/stable NPC ties. |
| R4-15-04 | Biến động giá | Thiếu demand/supply state, configured bounds và economy baseline; không thay giá đang chạy. |
| R4-15-08 | Chợ đen | Thiếu vendor IDs, goods/prices, risk outcomes và gates. |
| R4-15-12 | Thuế giao dịch | Thiếu markets subject to tax/bps/net-proceeds policy; không áp thêm hoặc hồi tố. |
| R4-16-03 | Khí vận | Thiếu luck-tagged records/caps/shared-owner map cho normalized weights; không thêm bonus vào RNG owner lần hai. |
| R4-16-19 | Bảo hiểm phần thưởng | Reuse recheck05-16: thiếu shared loot-pity table/trigger/counter/reward; không thêm trial counter. |

## Kiểm tra và giới hạn bằng chứng

- Coverage: 35 BLOCKED lịch sử trừ đúng5 ID đã review =30 ID duy nhất; không bỏ hoặc thêm ID ngoài scope.
- 54 file tham chiếu có SHA256/Git blob đối chiếu thành công; từng V050 file khớp manifest của exact commit752.
- Hai artifact mới là toàn bộ thay đổi của worktree. Native game tree, index lịch sử, recheck5 và sect reconciliation giữ nguyên.
- Không chạy gameplay test hoặc browser cho audit tài liệu; không tạo fixture runtime, không dùng dữ liệu người chơi, không có execution-PASS claim.
- Original performance baseline vẫn là `e8d55847901d47d1b8a22caa79dd65c05a338165`. Candidate752 không trở thành baseline thiết bị đã đo. Trạng thái `R4-20-19` về CPU/retained heap giữ `NOT_VERIFIED`; audit này không đo hoặc thay thế các metric đó.

Không có batch mã nguồn an toàn mới được xác nhận từ 30 mục này. Các bước tiếp theo của dự án có thể tiếp tục với những acceptance khác đã đủ dữ liệu, trong khi các missing-policy boundary ở đây được bảo toàn.
