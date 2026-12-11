# Bàn giao R17 — 150 nhiệm vụ phụ có lời văn riêng, chưa phát hành

**SOURCE_SHA:** `b9619a908037b8582b1ad622008315c7bd970851`  
**BASE_SHA:** `a2753b656f50a5cb9922ff2e011bf11ea1344597`  
**Release:** `0.4.27-site-r4-r17`

## Nội dung đã thực thi và giới hạn phạm vi

Đã ghép ba component hiện hữu: Thanh Vân Sơn, Vạn Thú Cốc và Xích Viêm Sơn Mạch, mỗi vùng30 nhiệm vụ phụ. Chỉ tên/mô tả thay đổi; mục tiêu, ID, phần thưởng, các lần giao vật tư và điều kiện mở chương giữ nguyên. Tổng số nhiệm vụ phụ có lời văn riêng trên nguồn này là150/330, gồm60 từ R16. Cả220 nhiệm vụ chính được bảo toàn.

Mỗi chuỗi đã chạy đủ30 claims,20 trận thường và9 khảo nghiệm thực tế. Tổng thưởng riêng nhiệm vụ lần lượt435/515/595 linh thạch, tiêu hao15 mat05/mat07/mat09. Kiểm tra giữ các proof chương trước và không tự cấp kết chương hiện tại. Các fixture được cấp sẵn năng lực/vật tư để kiểm cơ chế; đây không phải chứng nhận tiến trình tự nhiên hoặc cân bằng dài hạn.

Đối chiếu độc lập xác nhận cả550 bộ điều kiện/phần thưởng,200 NPC,110 khảo nghiệm,55 khu vực và300 quái giữ nguyên. Chỉ chiếu ngược đúng90 thay đổi lời văn đã kiểm tra, sau đó nối với proof60 lời văn R16 để giữ các golden lịch sử. Mỗi bản lưu chuẩn của ba vùng chỉ khác30 tiêu đề log và một root nhật ký chiến đấu mới; trường journal phải khớp đúng toàn bộ nội dung, owner và receipt trước khi chiếu ngược. Không xóa chung metadata để ép test đạt.

## Gate trên nguồn này

| Kiểm tra | Kết quả |
|---|---|
| Node đầy đủ | 1.411/1.411 PASS, không fail/skip |
| Lint | 400 module,1.265 import hợp lệ |
| Build | 1.371 tham chiếu,648 file |
| Worker cục bộ | 8.562 kiểm tra PASS |
| Kiểm kê tài nguyên mới | 3.591 liên kết,204 owner,431 ảnh;0 thiếu/lệch/unsafe |
| So với R16 | Toàn bộ431 ảnh trùng byte;377 SVG không tạo lại |

Manifest: `113460d45ce195784a6f7220ec6229854df10a6e63b1762a34c468731fc01799`.

Direct runtime648 file: `1da6dba745e38c4108695560af63875729c8666aedbd97c59c370ca73dac150e`.

Worker9.003.709byte: `861c408b558c5ff72b0bc7fea9546bb1b981c6433caee8c6e7a2b2eb5c24b5e6`.

Bằng chứng giải mã pixel/XML của R15 chỉ được tái sử dụng sau đối chiếu đủ431 hash. Kiểm tra asset hiện tại không được gán thành HTTP404/browser decode. Runtime chưa có consumer âm thanh chiến đấu; component âm thanh đang phát triển ở nhánh độc lập.

## Browser và CI

Harness154 nhóm chức năng đã chuẩn bị:151 nhóm R16 giữ nguyên và3 nhóm vùng mới. Audio14 nhóm riêng. Sáu preflight mới cùng các kiểm tra giữ harness nằm trong full Node. **Actual browser154 và audio14 chưa chạy** do chủ phiên Preview dùng chung chưa được xác định.

Khi có quyền dùng Preview, checkout đúng SOURCE_SHA đã đóng băng trong một worktree riêng, kiểm đủ hash main/audio/helpers/direct runtime và namespace mới trước Run. Nếu sử dụng HEAD tài liệu mới hơn, phải xác minh lại quan hệ nguồn và đặt expected HEAD khớp checkout thực tế; không tự bỏ source gate khi khác SHA.

Native CI chưa được cấu hình. Mirror cây nguồn đầy đủ R15 qua GitHub bị chặn ở vận chuyển blob lớn chưa có biên nhận;2 blob55.499byte đã xác minh, chưa có tree/commit/refCI. Công cụ gh chưa đăng nhập và connector không cung cấp Gitcredential hoặc upload blob từ đường dẫn local. Không bỏ master ảnh/source để báo CI giả; không lấy CI240208 của nguồn khác thay thế.

Đẩy HEAD tài liệu cuối lên development/site-compatible-r4 theo fast-forward từ a2753b6 là bước tiếp theo. SOURCE/runtime sẽ giữ nguyên. Checkpoint kế tiếp ghi biên nhận push thực tế; tài liệu này không tự tuyên bố thao tác tương lai đã xảy ra.

## Bản dự phòng và đích phát hành

Nhánh mới development/site-r16-compatible-fallback tại `fbd473bab4a3e9927c597ba8461e2989bf635555` đã được push, giữ mọi ref cũ. Gói này có1.329 kiểm thử Node độc lập và8.497 kiểm tra Worker.18 owner quan trọng trùng byte với R16/R17; thêm42 kiểm tra reader/import cho ba vùng mới và đối chiếu catalog cho thấy fallback chỉ lùi150 lời văn phụ, vẫn giữ550 mechanics/220main/200NPC/110trials và tiến độ/journal đã lưu.80 kiểm tra reader R16 trước đó là bằng chứng riêng. Actual browser/cache rollback chưa thực hiện.

Site chính thức vẫn ở phiên bản13, native main89f45. Không phát hành, không đổi main/Beta/STABLE. Hai chặn phát hành vẫn giữ nguyên: Preview dùng chung có lock; Site hiện hữu được registry ghi STABLE và xuất bản từ main đang được yêu cầu bảo toàn. Câu hỏi về ngoại lệ đích chính xác chưa được trả lời.

## Tiếp tục

Huyền Băng Cốc đã có component `43f5d5b0cb38bf26584cb2d2599e069e3faf68f5` và root review6/30. U Minh Cấm Địa cùng các vùng tiếp theo đang được làm ở worktree riêng; Thiên Uyên/Phi Thăng Đài được giao luồng khác từ nguồn R17. Ghép các component sau khi giữ đúng baseline từng nguồn; một số baseline cũ chưa có journal, các baseline mới đã có và phải giữ journal nguyên trạng.

Index hiện có44 delta độc lập.400 bản phân loại lịch sử không phải400 tính năng hoàn tất. Chất lượng đủ330 nhiệm vụ phụ/200 NPC, một số chính sách còn thiếu, cân bằng tự nhiên, browser, CI chính xác và phát hành vẫn chưa nghiệm thu toàn diện. Bằng chứng đầy đủ nằm tại SITE_R17_SOURCE_QA.json và evidence/r17/; giữ checkpoint append-only để phiên sau tiếp quản.
