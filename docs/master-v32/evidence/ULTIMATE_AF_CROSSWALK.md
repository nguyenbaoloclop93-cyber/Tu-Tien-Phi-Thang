# Ultimate A–F — đối chiếu nguồn và bằng chứng

**Chưa thu hồi được backlog Ultimate A–F đầy đủ.** Hai nhãn A01.01/A01.02 có hồ sơ code và CI xác thực; A01.03 là lô tiếp tục trong phiên hiện tại. Không suy ra toàn A01 hoặc sáu nhóm A–F đã hoàn thành.

## Các ID Ultimate xác minh được

| ID | Nội dung từ nguồn | Nguồn và commit | Bằng chứng triển khai | Nghiệm thu còn lại | Trạng thái |
|---|---|---|---|---|---|
| A01.01 | Foundation consumers: physique, constitution, perception, agility | R4_A01_BATCH_01.md; a0e82bcfd845783438761fa5ce92bbac333ec800 | Each foundation input bounded to 0–0.5. HP, DEF and speed multiply the legacy result by 1+input; accuracy retains its existing 1.35 ceiling. Owner/expiry/dedup remain in the explicit Master ledger. | Player acquisition for this fork batch was explicitly not added.; Full interaction/balance and original full-A01 acceptance are not established by the bounded batch report.; The report heading says R4 A01 / batch01; the current directive, subsequent batch02 report and reconciliation establish the A01.01 alias. | VERIFIED — phạm vi lô |
| A01.02 | Defense channels: crit_resist, crit_reduction, pierce_resist | R4_A01_BATCH_02.md; d08d1b98f2dfee10eb03e5ad32f8321a53517c23 | Connect original stat IDs 037, 038 and 043 to incoming strikes, each capped at 0.30 in this fork. Preserve the legacy 0.70 crit ceiling, RNG count and zero-modifier result; optional battle fields validate and expire. | Acquisition and independent broader EHP/interaction calibration were left open in the batch report.; An exact task-to-Ultimate-A–F master definition remains unavailable. | VERIFIED — phạm vi lô |
| A01.03 | Shared mana, mana regeneration and cooldown consumers | R4_A01_BATCH_03.md; 693331cf7b78aaaf4db019cc38bd7ada1a55f5cb | Stat050 mana_regen capped at0.10/pulse; stat062 cooldown_reduction capped0.40 with a1s floor; stat063 mana_cost capped0.30 with ceil and minimum1 for positive base cost. One quote for affordability and debit; no extra RNG. | Derived modifier acquisition and whole-stat interaction/LC/EHP acceptance remain separate.; This is a continuation batch completed in the current execution, not a recovered original full A–F definition. | VERIFIED — phạm vi lô |

## 20 Master packages — nguồn liên quan, chưa phải mapping A–F

Tái sử dụng đánh giá có nguồn và giới hạn; không chạy lạiaudit 400 record hoặc đánh dấu toàn gói hoàn thành. Hash từng file và bằng chứng bổ sung nằm trong JSON đi kèm.

| ID | Tên trong đặc tả | Bằng chứng runtime đã có | Phần nghiệm thu chưa xác lập trong audit gốc | Trạng thái |
|---|---|---|---|---|
| MASTER-R01 | Kiểm kê runtime | Exact Site HEAD and clean tree verified; 120 gameplay files match recorded logic digest | Global historical A–F and the missing original 200/300-upgrade source documents remain unresolved | IN_PROGRESS |
| MASTER-R02 | 300 thuộc tính | All 300 records admitted through bounded ledger/owner/expiry contracts; 171 combat/effect IDs have perturbation-output probes; Gear/traits/passives supply real rows | All 300 ledger IDs are not equivalent to every channel exercised in an actual battle; Sibling runtime probe confirms managed skills use discounted trained quotes, while legacy fallback slash retains raw costs/CD; this route difference is not a globally missing consumer | IN_PROGRESS |
| MASTER-R03 | Engine LC | Four bounded deterministic 60-second combat scenarios and survival probe; Whole-state delta and owner-gear cache regression pass | Per-build global balance and whole-game progression acceleration are not certified; Censored survival remains a lower bound | IN_PROGRESS |
| MASTER-R04 | 20 đối thủ | 1–20 unit starts/save round-trips, AoE budget and real common skills; Legacy formation entitlements retained | Full proposed R4 AI/reposition/pity matrix is broader than these features | IN_PROGRESS |
| MASTER-R05 | Một chạm | Manual/quick/auto/offline transaction parity; Revision, receipts, budgets, reentry and cancellation guards | All OPT/legacy trade routes have not been unified or certified against the new 400-record contract | IN_PROGRESS |
| MASTER-R06 | UI thống nhất | Five mobile tabs, native enemy detail/focus controls and pure views; Historical responsive/20-unit hitbox proof exists | This child did not run a new browser session; Historical report contains earlier release marker plus final-r2 subset; do not relabel all historical observations as a fresh exact-HEAD run; Contrast matrix and physical-device guarantees are unverified | IN_PROGRESS |
| MASTER-R07 | Trang bị | 1257 item IDs including 992 gear; 38 character slots, owner slots and 16 paid upgrade operations; 176/880 independent added-gear recipe mappings pass | Weighted stat budget acceptance and broad new R4 extension semantics are not certified | IN_PROGRESS |
| MASTER-R08 | Kỹ năng | 600 contracts, exact family allocation and eight mechanisms; Actual active/passive/talent/ultimate/trigger/sustain/domain/summon/link tests pass; 120/600 independent contract samples pass | Not all 600 individual casts are separately exercised; Generated descriptions are not 600 independently written lore entries | IN_PROGRESS |
| MASTER-R09 | Tam Thập Linh Đan | 30 IDs ×6 grades all execute family rules; Five fixed doses, poison/resistance, BigInt and one RNG stream tested | Divergent V0.5.0 pill catalog reconciliation remains a separate source task | IN_PROGRESS |
| MASTER-R10 | Linh thú/huyết mạch | Owner growth, bloodline/stars/evolution costs and receipts; Six owner gear slots and real owned-skill casts; Exclusive expedition occupation tested | General production labor assignment not established | IN_PROGRESS |
| MASTER-R11 | Khôi lỗi | Six owner slots; original four retained; Actual active energy/durability payment, repair and recharge parity | Production puppet job assignment is not established | IN_PROGRESS |
| MASTER-R12 | Chiến linh | Soul capacity/payment, owner-specific stats and root-trigger receipts; Six owner slots | Full per-spirit progression/balance matrix not certified | IN_PROGRESS |
| MASTER-R13 | Pháp bảo/trận pháp | Four gear slots each; Paid supports, exact expiry, highest shared aura and partition parity | Abode-context protection/production formation is not established | IN_PROGRESS |
| MASTER-R14 | Đạo thể/kinh mạch | 20 meridians =12 primary+8 preserved legacy; Real physique XP and stat sources with prerequisite/resource guards | Five-component root vector and complete potential/specialization systems are not established | IN_PROGRESS |
| MASTER-R15 | Bách Nghệ/kinh tế | 1157 actual recipes with input/time/fee contracts; 24 profession tool designs with isolated owner effects; Queue costs/failures/claim and bounded market spread tests | Day1/7/30/90 report is a fixed late-game labor policy, not whole-game economic or 35% cultivation speed proof | IN_PROGRESS |
| MASTER-R16 | Sơn Hà/tông môn | 55 areas,300 enemies,110 trials,10 sects; 22/110 sampled trials execute real battle completion and once-only payout | Sect stipends/congress/resource wars and broader R4 NPC-faction relations remain unestablished | IN_PROGRESS |
| MASTER-R17 | Cốt truyện/đồ giám | 220 main,330 side,200 NPC runtime records; Whole FK/DAG check passes; 44 main+66 side actual sampled event/claim/replay flows and40 actual NPC conversations pass | Site still uses .04 completion and separate story/campaign namespaces; No certification of independently authored narratives, branching consequences or 200 relationship arcs; Candidate R17 IDs/versions are incompatible and require an explicit adapter | IN_PROGRESS |
| MASTER-R18 | Mỹ thuật | 32 new WebP files hash/source/dimension checked; 3591 logical bindings and lazy-cache/fallback guards verified | 377 candidate SVG mappings require additive integration, not replacing current role/region art; All16 puppet overlays and new audio/VFX not certified | IN_PROGRESS |
| MASTER-R19 | AUTO/offline/save | Save8, DB3, OPT6 and Beta ruleset fences; Unknown metadata and historical envelope preservation; Receipts, uneven partitions, forward-version rejection and failed-commit paths | Cross-reader Site/candidate compatibility fails; Historical browser two-client tests are not an OS-process crash guarantee; Do not transplant candidate storage.js or downgrade optimization6 | IN_PROGRESS |
| MASTER-R20 | QA/Preview | Exact-HEAD full source suite rerun:702 pass,0 fail,0 skip; Independent20% catalog probes:172 actual event/receipt cases plus296 mapping cases all pass; Published runtime manifest and gameplay hash match source | No new deployment performed by this task; 20 Master acceptance headings are not proof all400 later R4 records are complete; Current cross-branch migration and exact post-port Preview remain gates | IN_PROGRESS |

## Phân biệt các namespace

| Namespace | Kết quả |
|---|---|
| R17 cốt truyện | Giữ catalog 220/330/200 hợp lệ; Site dùng adapter .20 riêng và giữ quyền .04 đã đạt. Không thay namespace bằng fork. |
| R4-400 | Đã có400 semantic review; năm lane A–E không phải Ultimate A–F; không có400 acceptance PASS. |
| TASKS_V0.4.1-rc.1.md trên Drive | Có heading V0.4.0 A/B–C/D–F, nhưng A01 là nền tảng V0.1.0 và bảng B/C thuộc release cũ. Không có A01.01/A01.02/Ultimate. |
| Gate A–I | Các cổng kiểm soát phát hành; không phải nhóm backlog A–F. |
| 300 stat catalog | Không thay thế đề án 300 nâng cấp còn thiếu nguồn gốc. |

## Lookup đã thực hiện và giới hạn

Đã rà file local và hồ sơ đã tải; GitHub exact commits a0e82bc/d08d1b98 cùng CI push đều success. Đã xem danh mục 64 file không phải media, tìm tên Ultimate/BACKLOG/A01 và nội dung A01.01; xem Drive root, 00_CONTROL, 04_TESTING, 03_RELEASE_CANDIDATE. Đọc đầy đủ HANDOVER.md và TASKS_V0.4.1-rc.1.md. Kết quả phù hợp được giữ riêng trong LOOKUP_RECEIPTS.json; không tải ảnh fuzzy hoặc gán các file cùng tên thành backlog. CURRENT.json mặc định không trả readable text nên không tính là đã đọc nội dung.

Nguồn còn thiếu chính xác là bản backlog/handover Ultimate Completion R4 chứa toàn bộ ID, title, scope, dependency, acceptance của A–F và định nghĩa parent A01. Chưa biết tên file hoặc vị trí thật của bản đó; báo cáo không tự tạo tên hay ID nguồn.

Không sửa runtime, không chạy test mới, không commit/push/publish trong lượt đối chiếu này. GitHub CI và QA native Site được giữ riêng.

## Hash và nguồn

- JSON máy đọc: `ULTIMATE_AF_CROSSWALK.json` — SHA256 `ae2d008a32841413fa3c2c5480b6d4c2d3e22a37797ddc357337bab5f48b6e80`.
- Native receipt A01/CI: `ultimate-af/GITHUB_A01_SOURCE_CI_RECEIPT.json` — SHA256 `e9ac46cb722a6fc70b549865c2ccb070511fb7b70cf9a4710c105e4673a698ae`.
- Lookup receipts: `ultimate-af/LOOKUP_RECEIPTS.json` — SHA256 `0a8de1994cddf5f82d88816c3c7ff18adb0a486c28f941e1d9687d6d170135eb`.
- Drive TASKS readable text: `ultimate-af/DRIVE_TASKS_V041_READABLE.md` — SHA256 `88e55acb05b22709eb5d65447a1605c5cf1ca2eddebe5faccb0412b053a3584e`.
- Current checkpoint: `TTPT_SITE_d0176c8_20261211T102120+0700_EXECUTION_CHECKPOINT.json` — SHA256 `d595fcd3712a6b4d8c5f7ae7eb3bad29a8e042f884ef983732c42b33b8c19cd8`.
