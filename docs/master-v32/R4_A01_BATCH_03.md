# R4 A01.03 — linh lực và hồi chiêu

BASE_SHA: `d08d1b98f2dfee10eb03e5ad32f8321a53517c23`.

Tiếp tục ba ID có contract từ TTPT_POWER_001_V3_SPEC: 050 `mana_regen` (0–10% linh lực tối đa mỗi giây chiến đấu), 062 `cooldown_reduction` (0–40%, sàn 1 giây khi có giảm), 063 `mana_cost` (0–30%). Một quote dùng chung cho kiểm điều kiện và trừ tài nguyên của kỹ năng cơ bản và đạo thuật. Linh lực tiêu hao làm tròn lên, tối thiểu 1 với kỹ năng vốn có chi phí; hồi linh lực làm tròn xuống trên pulse thật. Snapshot legacy không bật Master và nguồn có giá trị 0 giữ nguyên hành vi. Không roll RNG mới.

Stat ledger tiếp tục lọc owner, deduplicate và expiry. Hết hạn chỉ đổi quote cho lần dùng tiếp theo; không viết lại cooldown đã đặt. Ba field battle là optional, được kiểm miền giá trị khi đọc Save V8; DB3 không đổi. Không thêm vật phẩm, ID gameplay, schema hoặc tự cấp modifier khi import.

Kiểm chứng local: 37/37 kiểm thử mục tiêu (r4-skill-resources, r4-defense-stats, r4-foundation-stats, master-combat-power, master-save-contract). Có kiểm cast thật, một pulse mỗi giây, cap, không hồi bonus cho actor chết, save round-trip, expiry và batch/step. Bằng chứng CI ghi ở checkpoint sau commit; tài liệu này không tự chứng nhận CI hoặc phát hành.

Tổng consumer sau lô: 25/300 (15 legacy, 10 derived); 275 vẫn deferred. Nguồn acquisition của các derived modifier, hiệu chỉnh LC/EHP và ma trận tương tác đầy đủ chưa hoàn thành. Đếm consumer không được dùng thay tiến độ gameplay toàn dự án.
