# V0.4.11 — Ghi đè tu luyện và đột phá từ Beta

Ngày thực hiện: 10/12/2026, giờ Việt Nam. Yêu cầu thực thi: “Ghi đè hệ thống tu luyện và đột phá của beta qua site”, tiếp theo “@Tu Tiên DevOps tiến hành ghi đè mã nguồn”. Đây là nâng cấp các hệ hiện có thuộc dòng V0.1–V0.4; không triển khai nội dung roadmap V0.5/V0.6.

## Nguồn và đích

| Thành phần | Mốc đã xác minh |
| --- | --- |
| Site đích | `appgprj_6b16d2f442848191a03bbc824679735d`, giữ URL và audience public hiện tại |
| Bản đang phục vụ trước thay đổi | Site version 8, ứng dụng 0.4.10, source `a0152e9540f8ff48bc0857d7293c4ecc60b8815c` |
| HEAD mở để chỉnh sửa | `d7f1284dc39a330195b2dcff8a4e2f96a5ef1db4`, cùng runtime với version 8 và có checkpoint |
| Beta đang chạy | `tu-tien-phi-thang-beta.vercel.app`, READY deployment `dpl_2TxbW8q15xcKbtjhcf5Msb4rE8vR` |
| Source Beta | `a69dd2daa50a2fb6d41175583e40cd285f788cd6`, nhánh `feature/ttpt-opt-001-v045`, package 0.4.5-beta.1 |
| Ứng dụng sau thay đổi | 0.4.11, release `0.4.11-beta-cultivation-a69dd2d-r3` |

Không cập nhật GitHub main, Beta, STABLE hoặc deployment Vercel. `dist/` của Site vẫn là ES modules nguồn được duy trì; Worker được build từ cùng nguồn. Quyết định giữ luật tu luyện cũ trong V0.4.10 đã được thay thế bởi chỉ thị mới.

## Luật được chuyển

| Hệ thống | Hành vi hiện hành |
| --- | --- |
| Nhập môn | Từ Phàm Nhân đến Luyện Thể cấp 10 dùng nguyên liệu; không tiêu tu vi hoặc linh thạch; thành công 100% khi đủ nguyên liệu và không bận |
| Cấp nhỏ | Ngoài nhập môn, cấp hiện tại không chia hết cho 10: tiêu đúng tu vi ngưỡng và phí linh thạch; thành công 100% |
| Chuyển kỳ / đại đột phá | Giữ công thức, phẩm đan, độ khó, căn cơ, phạt và bảo hiểm của Beta; mỗi lần chỉ tiêu phần cần, giữ tu vi dư |
| Đại khảo nghiệm | Cấp 60 mỗi đại cảnh giới dùng khảo nghiệm 3 bước tương ứng; kiểm kiên định, minh tâm, tâm ma; chỉ chặn bước chuyển tương lai, không hạ cấp đã đạt |
| Chuẩn bị | Tĩnh tâm miễn phí 30 giây tăng đạo tâm, giảm tâm ma và đánh dấu chuẩn bị hoàn mỹ; chế độ củng cố/hoàn mỹ mở từ Luyện Thể |
| Trạng thái bận | Chặn đột phá và thao tác khảo nghiệm khi chiến đấu, săn quái, đang học/tĩnh tâm, khai khoáng hoặc sản xuất chủ động |
| Tu luyện liên tục | Vẫn nhận tu vi trong chiến đấu, săn quái, học/tĩnh tâm và ngoại tuyến; tạm dừng khi khai khoáng hoặc sản xuất chủ động |
| Tự động | Cùng điều kiện, phí, nguyên liệu, ngưỡng, dự trữ và giới hạn retry như thao tác tay; AUTO02 nhập môn không dự trữ phí linh thạch giả; AUTO04 dùng tĩnh tâm miễn phí |

Nguyên liệu theo cấp Luyện Thể đích: cấp 1–3 dùng `herb×1`; cấp 4–5 dùng `mat01×1`; cấp 6 dùng `mat01×2`; cấp 7–8 dùng `mat01×2 + herb×1`; cấp 9–10 dùng `mat01×3 + herb×1`. Tên và nguồn rơi lấy từ catalog hiện hành, có liên kết đồ giám ngay trên màn hình.

Phí cấp nhỏ ngoài nhập môn:

```text
max(1, ceil(STAGES[stage].cost × (0.12 + 0.015 × ((realmLevel − 1) mod 10))))
```

Mất tu vi thất bại được tính theo basis point của ngưỡng đột phá, không làm tròn tỷ lệ 2.5% thành 3% và không tính trên toàn bộ tu vi dư.

### Bạo kích và tốc độ

| Đại cảnh giới 1–10 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Xác suất bạo kích (%) | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 15 |
| Tu vi cộng thêm khi bạo kích (%) | 50 | 55 | 60 | 65 | 70 | 75 | 80 | 85 | 90 | 100 |

Chuỗi bạo kích dùng seed và giây thời gian theo đúng engine Beta. Tính lô, chia lát, tải lại và offline dùng cùng kết quả, không reroll. Phần lẻ giữ mẫu số 100000; qua mốc tự động đột phá sử dụng millisecond chính xác, không bỏ phần thời gian còn lại.

Bonus tu luyện từ tài sản hiện hành của Site được cộng trong cùng nhóm rồi chặn ở +45%; sau đó tốc độ tổng nằm trong 0.4–2.25 lần tốc độ tham chiếu của cảnh giới (khi đã nhập đạo). Nguồn bonus vẫn là trang bị, hệ thống, đồng hành và đồ giám Site. Không bật catalog expansion cũ và không chép công thức chiến đấu khác của Beta. Vì vậy fixture Beta dùng để đối chiếu các đầu vào chung; toàn bộ tài sản Site được kiểm tra riêng.

## Module và luồng thao tác

| Module | Trách nhiệm |
| --- | --- |
| `game/engine.js`, `stats.js`, `qi-ledger.js` | Ngưỡng, luật giao dịch đột phá, tốc độ, bạo kích, tích lũy và bảo toàn tu vi |
| `game/breakthrough-rules.js`, `novice-progression.js` | Phẩm đan, dự trữ tự động, phí và nguyên liệu nhập môn |
| `game/combat.js`, `trades/land.js`, `trades/production.js` | Chặn bắt đầu hoạt động mới xung đột với học/tĩnh tâm hoặc nghề chủ động; bản lưu đang đồng thời vẫn đọc và giải quyết được |
| `game/dao-time.js`, `dao-play.js` | Tĩnh tâm, căn cơ, chuẩn bị hoàn mỹ và thời gian |
| `game/ascension-trials.js`, `heart-trials.js`, `validate-dao.js` | Đại khảo nghiệm và hợp đồng dữ liệu mở rộng |
| `game/optimization/automation.js`, `budget.js` | Tích hợp AUTO02/AUTO04 và dự trữ đúng hành động |
| `game/optimization/catalog.js`, `state.js`, `storage.js` | Policy version và chuyển đổi nguyên tử có giữ bản gốc |
| `ui/cultivate-view.js`, `cultivation-actions.js`, `app.js` | Hiển thị, nút chuẩn bị/nguồn nguyên liệu/khảo nghiệm và giao dịch qua writer lease |

Các nút đột phá/khảo nghiệm bị khóa trong trạng thái bận hoặc chỉ xem; mutation vẫn kiểm quyền ghi trong transaction. Hành động trì hoãn phải còn đúng nhân vật khi giao dịch chạy. Giao diện báo nguyên nhân thiếu, hướng đến đồ giám hoặc Tu đạo, và hiển thị dự trữ tu vi trong kế hoạch tự động.

## Hợp đồng bảo toàn dữ liệu

- SaveVersion giữ **8**, IndexedDB giữ **3**; không đổi stage, realmLevel hay dạng carry.
- Policy nâng thành `optimization.version=2`, `cultivationRuleset='beta-a69dd2d'`. Đây là khóa tương thích cơ chế tu luyện, không phải nội dung V0.5.
- `readSave` nhận OPT1 mà không sửa đầu vào. Lần ghi hợp lệ đầu tiên nâng policy cùng revision và lưu nguyên envelope trước nâng trong `preserved` với lý do `cultivation-beta-upgrade`, đúng một lần.
- Nhập/phục hồi/thêm nhân vật dùng cùng hợp đồng ghi. Tệp nhập gốc và `sourceText` được giữ. Bản lưu tương lai hoặc ruleset lạ bị từ chối trước khi thử fallback sang backup.
- Reader V0.4.10 bất biến đã được chạy để kiểm chứng: từ chối OPT2, không fallback primary OPT2 xuống backup OPT1, không nhập downgrade. Sau nâng, phục hồi sự cố bằng bản sửa tiếp theo có hỗ trợ policy; không hạ client hoặc xóa dữ liệu.
- Với số dư nhỏ hơn trần, giới hạn Beta là `10^100 − 1`. Nếu Site đã có số dư bằng hoặc vượt trần, giữ nguyên số dư và carry, dừng nhận thêm; chi phí hợp lệ vẫn được trừ chính xác. Không cắt tu vi 101/300/500 chữ số về trần.
- Trạng thái khảo nghiệm cũ thuộc cảnh giới trước được giữ nguyên khi đọc; chỉ khi bắt đầu khảo nghiệm hiện tại hợp lệ mới chuyển active cũ vào lịch sử `supersededActiveTrials`, không tự hoàn thành.
- Giữ 30 ô trang bị trong preset, hệ v0.4.9, metadata lạ đã hợp lệ và snapshot cũ có học song song chiến đấu. Không tự đọc IndexedDB tại tên miền Beta.

## Kiểm chứng và nghiệm thu

Chứng cứ mới ghi riêng bằng tiền tố `SITES_CULTIVATION_QA_`; báo cáo V0.4.10 được giữ làm lịch sử. Checkpoint mới ghi đúng kết quả chạy, source và deployment sau hoàn tất.

1. Oracle bất biến được chạy bằng source Beta đúng SHA và hash Git blob: nhập môn, phí cấp nhỏ, xác suất/phẩm đan/bảo hiểm, chuẩn bị, đại khảo nghiệm, bận, tự động, offline, mốc 2^31/2^32 giây và millisecond lẻ. Không sinh lại kỳ vọng từ implementation Site.
2. Hồi quy toàn bộ Site giữ tài sản, chiến đấu, RNG không thuộc tu luyện, receipt ngoại tuyến, ngân sách và phần dữ liệu không đổi; chỉ thay các kỳ vọng luật cũ đã được yêu cầu ghi đè.
3. Browser chạy IndexedDB thật với tài khoản QA tổng hợp: lease/revision, giữ raw, nâng policy một lần, chặn format tương lai và nhập/phục hồi. Không dùng dữ liệu người chơi.
4. Kiểm giao diện chuẩn bị/nguồn nguyên liệu/khảo nghiệm, bản lưu cũ và trạng thái chỉ xem; build Worker kiểm byte/MIME tài nguyên và gate đăng nhập.
5. Đóng gói từ commit đã push vào kho Site; save/deploy đúng project đang dùng và giữ audience. Ghi URL, version, deployment, source và runtime hash thực tế.

Không tuyên bố kiểm thử trên thiết bị Android/iOS vật lý hoặc GitHub CI trong lần cập nhật này. Bộ chuyển đổi nhân vật Beta có catalog expansion riêng vẫn là giới hạn đã ghi trong tài liệu V0.4.10; việc ghi đè cơ chế không tự biến đổi tài sản giữa hai catalog.

## Kết quả phát hành

- Site version **9**, ứng dụng **0.4.11**, release **`0.4.11-beta-cultivation-a69dd2d-r3`**.
- Source phát hành: `88701feb021b36e85105d309ef44a3ba731fe75b`.
- Deployment: `appgdep_6b1aa158b62c8191887f01ebfcaa10ab`, trạng thái `succeeded`.
- URL giữ nguyên: https://tu-tien-phi-thang.coralwatermelon256.chatgpt.site/
- **291/291** kiểm thử Node đạt, **56** oracle Beta độc lập; **11/11** tình huống IndexedDB thật đạt. Build kiểm **690** tham chiếu và **125** tài nguyên đóng gói.
- Đã quan sát release metadata và boot V0.4.11 trên Site sau cập nhật shell. Gameplay được thao tác trên nhân vật QA tổng hợp ở preview; không đăng nhập hoặc thao tác nhân vật production.
- Các commit checkpoint sau source phát hành chỉ bổ sung chứng cứ, không thay runtime hoặc tạo deployment mới.
