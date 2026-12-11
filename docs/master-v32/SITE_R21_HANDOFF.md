# Tu Tiên Phi Thăng — Bàn giao R21

## Nguồn đã xác minh

- BASE: `97004699e4bcba1704c2f5ee59d73380964aac42`.
- SOURCE đã khóa: `3c4e1b3e9fc7fceacb1513df14fc3ba81e638a70`.
- Tree: `b699bfa8c6b204df507c66e8f38558c60be8ebfc`.
- Phiên bản: `0.4.27-site-r4-r21`.
- Bằng chứng đầy đủ: `SITE_R21_SOURCE_QA.json`. HEAD chứa tài liệu cuối cùng và kết quả push thực tế được ghi trong checkpoint mới, lưu riêng để giữ nguyên lịch sử.

## Nội dung đã thực thi

**Ước giá bán phần dư:** sổ thu chi sử dụng báo giá hiện tại của thương hội đủ điều kiện đang chọn, phép làm tròn theo phẩm chất của giao dịch hiện hữu và các quy tắc bảo vệ, dự trữ. Tổng tiền dùng BigInt. UI hiển thị riêng hàng bị loại trừ; việc xem sổ không bán vật phẩm hoặc cộng linh thạch. Giá trị sổ sách của thử thách vốn và giao dịch thật được giữ nguyên.

**Bốn chân dung NPC:** Lâm An, Lâm Lan, Lâm Khôi và Lâm Ấn đã có ảnh nguyên bản gắn đúng ID. Mỗi WebP có kích thước 256 × 256; tổng dung lượng 70.578 byte. Bốn master PNG, prompt và hash nằm trong `art-source/master-r21`. Toàn bộ 431 ảnh cũ, gồm 377 SVG, giữ nguyên byte.

## Kết quả kiểm tra

| Gate cục bộ | Kết quả |
|---|---|
| Node | 1.782/1.782 đạt; không fail, skip hoặc cancel |
| Lint | 482 module, 1.300 import |
| Build | 1.421 tham chiếu, 673 tệp |
| Worker | 8.887 kiểm tra đạt |
| Tài nguyên | 3.591 binding, 435 ảnh; không thiếu đường dẫn |
| Ảnh mới | Bốn WebP và bốn master đã decode cục bộ |
| Bản dự phòng | 32 envelope mới, 544 thao tác reader thành công, 48 thao tác importCopy và 30 cặp giao dịch giữ nguyên toàn bộ trạng thái |

Các số kiểm tra thành phần nằm trong bộ kiểm thử toàn nguồn, không cộng trùng. Kiểm tra reader dùng trạng thái tổng hợp và handler thật trong Node; chưa thực hiện rollback, IndexedDB hay cache trên trình duyệt.

Lượt toàn nguồn đầu đạt 1.780/1.782: hai kỳ vọng ảnh còn ghi số WebP cũ và đường dẫn ảnh dùng chung của Lâm An. Đã sửa đúng hai kỳ vọng, giữ kiểm tra toàn bộ file/cache/nhân vật và có rà soát độc lập. Lượt cuối đạt 1.782/1.782. Lượt kiểm kê ảnh đầu gặp giới hạn buffer mặc định của Node khi đọc Git blob PNG 2,8 MB; đã sửa giới hạn đọc có chặn và kiểm kê lại đúng SOURCE. Cả hai lần chưa đạt đều có bằng chứng được giữ riêng.

## Bảo toàn và giới hạn

Save V8, DB3, OPT6, toàn bộ ID, 220 nhiệm vụ chính, 330 nhiệm vụ phụ và 200 NPC có hội thoại riêng được giữ nguyên. Không có thay đổi main, Beta hoặc STABLE trong lô này.

R21 chưa được kiểm thử trên Preview thực tế hoặc phát hành. CI của R21 chưa chạy và chưa có lần chuyển SOURCE R21 sang GitHub. Lần chuyển SOURCE R18 trước đó bị bộ duyệt quyền tự động từ chối; yêu cầu quyền cụ thể vẫn chưa có trả lời và không được suy ra là áp dụng cho R21. Quyền sở hữu Preview dùng chung và ngoại lệ cập nhật Site thông qua main/STABLE cũng chưa được giải quyết. CI của một source khác không được dùng làm bằng chứng cho R21.

60 delta đã có bằng chứng không đồng nghĩa 60 tính năng đầy đủ được nghiệm thu. Đối chiếu chính xác backlog Ultimate A–F/200/300, các chính sách còn thiếu, cân bằng dài hạn và nghiệm thu thiết bị thật vẫn còn công việc.

## Tiếp tục

R22 đang sửa sai lệch hiển thị tốc độ tu luyện dựa trên owner tính tốc độ và hiệu lực đan dược hiện có, trong worktree riêng. Không sửa SOURCE R21 đã khóa. Giữ bản dự phòng `d205a904471e769a2a55257e0d0896e0f57f5861` và các bản sao lưu lịch sử. Phiên tiếp quản cần đọc checkpoint mới nhất, xác minh HEAD development trước mọi thay đổi và không chiếm Preview của phiên khác.
