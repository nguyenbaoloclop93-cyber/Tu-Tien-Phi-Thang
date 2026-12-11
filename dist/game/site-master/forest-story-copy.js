// Presentation-only writing for the twenty existing Hac Phong Lam main quests.
// Preserve legacy objectives and every gameplay/save field in both catalogs.
const copy={
 'v31.quest.01.01':{desc:'Rời Thanh Vân Thôn, ngươi bước vào Hắc Phong Lâm. Gió xóa tiếng chân, còn những vết vuốt trên thân tùng dẫn sâu vào rừng.'},
 'v31.quest.01.02':{desc:'Lối vừa lần ra mắc đầy tơ độc. Hạ ba Chu Nhện Gai để đoạn đường dưới tán tùng không còn là bẫy.'},
 'v31.quest.01.03':{desc:'Tơ đã đứt, nhưng Hắc Hùng Bá Chủ vẫn chắn lối. Vượt qua nó để biết sức mình chịu được đến đâu giữa gió đen.'},
 'v31.quest.01.04':{desc:'Qua trận dữ, ngươi ghi lại bài học giữ thân và linh mạch. Rừng còn nhiều lối; sức bền sẽ được thử ở từng chặng.'},
 'master.quest.01.main.05':{nameVi:'Tống An đọc dấu rừng',desc:'Tống An đợi ở Đèo Phong Ngữ. Hỏi người dẫn đường cách phân biệt lối người đi với những vết vuốt khuất dưới vỏ tùng.'},
 'master.quest.01.main.06':{nameVi:'Qua đèo nghe gió đổi',desc:'Đến Đèo Phong Ngữ lần theo lối Tống An chỉ. Giữa tiếng gió dội, ngươi nhận ra vì sao người tiếp tế cần một đường đi rõ ràng.'},
 'master.quest.01.main.07':{nameVi:'Hương Dạ Lan giữa tùng tối',desc:'Ở Vườn Dạ Lan, Tống Lan phân biệt mùa thuốc giữa màu rừng sẫm. Nghe dược sư kể việc giữ vườn trước khi bước tiếp.'},
 'master.quest.01.main.08':{nameVi:'Bóng mèo lẫn vân gỗ',desc:'Miêu Rừng Vân Mộc nấp sát thân cây, chực vồ người qua. Hạ hai con để lối quanh vườn thuốc bớt hiểm.'},
 'master.quest.01.main.09':{nameVi:'Lời y sư sau tơ độc',desc:'Tìm Tống Tâm ở Vườn Dạ Lan. Lời y sư về độc và hồi phục nhắc ngươi rằng thắng thú chưa phải đã giữ được thân mình.'},
 'master.quest.01.main.10':{nameVi:'Vân quặng dưới rễ tùng',desc:'Rời vườn thuốc, khảo sát Hầm Thiết Mộc. Những vân quặng và rễ tùng đan nhau mở ra một dấu đường khác dưới cánh rừng.'},
 'master.quest.01.main.11':{nameVi:'Tống Khôi và đồ nghề giữ lối',desc:'Tại Hầm Thiết Mộc, nghe Tống Khôi nói về trang bị hợp người dùng. Giữ đường rừng cũng bắt đầu từ một món đồ được chọn đúng.'},
 'master.quest.01.main.12':{nameVi:'Tơ độc giăng cửa hầm',desc:'Chu Nhện Gai đã giăng tơ trên lối vào hầm. Hạ hai con; người mang quặng cần đường về, không chỉ một cửa hầm vừa mở.'},
 'master.quest.01.main.13':{nameVi:'Dấu lang trên đài cũ',desc:'Đến Đài Lang Ấn sau khi dọn lối hầm. Những dấu khắc trên bia cổ khiến ngươi nhớ lại vết vuốt ở bìa rừng.'},
 'master.quest.01.main.14':{nameVi:'Ấn không nhờ sức vay',desc:'Tống Ấn giữ Đài Lang Ấn nhưng không hứa mở lối bằng lời. Nghe người giữ ấn chỉ về khảo nghiệm đã có trong ký sự.'},
 'master.quest.01.main.15':{nameVi:'Thiết Vệ giữa đường gió',desc:'Dự khảo nghiệm Khai lộ tại Đèo Phong Ngữ, đánh bại Thiết Vệ Hắc Phong Lâm. Lần này, sức bền phải đáp lời thay lời hứa.'},
 'master.quest.01.main.16':{nameVi:'Chuyến thư qua tán tối',desc:'Sau Khai lộ, tìm Tống Thanh ở Đèo Phong Ngữ. Trạm dịch nhắc ngươi rằng một lối rừng mở còn phải đưa được thư tín đi xa.'},
 'master.quest.01.main.17':{nameVi:'Giữ nhịp giữa tiếng gió',desc:'Tại Đài Lang Ấn, nghe Tống Trận nhắc việc giữ linh lực và sinh mệnh. Khảo nghiệm sắp tới cần nhịp đánh bền, không chỉ cú đầu mạnh.'},
 'master.quest.01.main.18':{nameVi:'Một phút trước Viêm Sư',desc:'Trở lại Đèo Phong Ngữ dự Tiên phong: thắng Viêm Sư Hắc Phong Lâm trong một phút. Giữ nhịp đã học khi sức ép dồn lên.'},
 'master.quest.01.main.19':{nameVi:'Tống Hạc xét lời giữ lối',desc:'Hai khảo nghiệm đã qua. Gặp Tống Hạc tại Đài Lang Ấn để nghe lời trưởng lão về căn cơ và lời hứa với người còn đi dưới tán rừng.'},
 'master.quest.01.main.20':{nameVi:'Khép chặng gió đen',desc:'Khép ký sự Phàm Thể Thoát Thai. Từ tơ độc đến đài ấn, mỗi chặng đường đã buộc ngươi học cách giữ thân trước khi đi xa.'}
};
export const FOREST_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(copy).map(([id,text])=>[id,Object.freeze(text)])));
export const withForestQuestText=q=>Object.hasOwn(FOREST_QUEST_TEXT,q.id)?{...q,...FOREST_QUEST_TEXT[q.id]}:q;
