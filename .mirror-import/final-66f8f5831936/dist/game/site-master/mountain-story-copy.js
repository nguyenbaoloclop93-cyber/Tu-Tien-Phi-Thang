// Authored text for the twenty existing Thanh Van Son main quests.
// Objectives, IDs, gates, rewards and the main20 chapter proof stay canonical.
const copy={
 'v31.quest.02.01':{desc:'Bậc đá đưa ngươi lên Thanh Vân Sơn. Trên linh mạch lộ thiên, lời xin truyền thừa phải bắt đầu bằng một bước chân vững.'},
 'v31.quest.02.02':{desc:'Ba Kiếm Khách Áo Lục thử đường kiếm của kẻ mới đến. Thắng họ để bước tiếp; linh mạch không nhường chỗ chỉ vì lời cầu đạo.'},
 'v31.quest.02.03':{desc:'Thanh Vân Yêu Hoàng thức tỉnh giữa hơi núi. Vượt qua nó, ngươi mới có thể bình tâm nhìn lại những phù văn dẫn mình tới đây.'},
 'v31.quest.02.04':{desc:'Ngươi lần đọc phù văn linh căn, từ nét khắc đến khoảng trống giữa hai nét. Lời giải mở đầu câu hỏi về căn cơ; ký sự núi chưa khép.'},
 'master.quest.02.main.05':{nameVi:'Vân An chỉ bậc trong mây',desc:'Ở Bậc Vân Kiều, Vân An chỉ những lối nối về sườn núi. Ngươi ghi nhớ đường trở lại trước khi mải nhìn đỉnh cao.'},
 'master.quest.02.main.06':{nameVi:'Đếm bậc khi mây xuống',desc:'Khảo sát Bậc Vân Kiều giữa lớp mây thấp. Đường tiếp tế phải còn rõ với người gánh nặng, cả khi bóng đỉnh núi đã khuất.'},
 'master.quest.02.main.07':{nameVi:'Giọt sương trên đầu lá',desc:'Vân Lan chăm thuốc ở Vườn Tùng Lộ. Nghe dược sư nói về mùa và phẩm; cùng một hơi núi, mỗi cây vẫn có lúc nên hái riêng.'},
 'master.quest.02.main.08':{nameVi:'Cánh hạc quạt dược điền',desc:'Vân Hạc sà xuống sát những luống thuốc. Hạ hai con để dược điền yên lại; đừng để bóng cánh đẹp che khuất việc đang cần làm.'},
 'master.quest.02.main.09':{nameVi:'Vết thương sau thử kiếm',desc:'Tìm Vân Tâm tại Vườn Tùng Lộ. Lời y sư về độc và hồi phục khiến ngươi xét lại những vết thương mình đã bỏ qua sau thử kiếm.'},
 'master.quest.02.main.10':{nameVi:'Vân đồng trong đá lạnh',desc:'Đến Động Đồng Vân xem những vệt quặng chạy vào lòng núi. Nét đá gợi nhớ phù văn, nhưng cửa hầm vẫn cần được khảo sát bằng mắt.'},
 'master.quest.02.main.11':{nameVi:'Lời thợ bên mạch đồng',desc:'Vân Khôi làm việc ở Động Đồng Vân. Hỏi luyện khí sư về món đồ hợp chủ thể; một thanh kiếm tốt vẫn cần được đặt đúng tay.'},
 'master.quest.02.main.12':{nameVi:'Tiếng viên trước cửa động',desc:'Tùng Viên quấy nhiễu lối vào động. Hạ hai con để người mang quặng qua được; tiếng kiếm hôm nay phải có ích ngoài cuộc tỷ thí.'},
 'master.quest.02.main.13':{nameVi:'Khoảng lặng bên Kiếm Bia',desc:'Đến Kiếm Bia sau chặng đường qua động. Ngươi đứng trước nét khắc đã cũ, thử nối việc mình vừa làm với lời xin truyền thừa.'},
 'master.quest.02.main.14':{nameVi:'Vân Ấn hỏi sức tự thân',desc:'Tại Kiếm Bia, Vân Ấn nhắc rằng sức vay mượn không thay được khảo nghiệm. Nghe người giữ ấn rồi nhìn lại đường mình đã lên núi.'},
 'master.quest.02.main.15':{nameVi:'Thiết Vệ trên bậc đá',desc:'Trở lại Bậc Vân Kiều, dự Khai lộ và thắng Thiết Vệ Thanh Vân Sơn. Hãy để bước chân và đường kiếm cùng trả lời khảo nghiệm.'},
 'master.quest.02.main.16':{nameVi:'Thư đi qua tầng mây',desc:'Vân Thanh giữ trạm dịch ở Bậc Vân Kiều. Nghe chuyện thư tín và vật tư để hiểu vì sao một con đường thông cần người đi tiếp.'},
 'master.quest.02.main.17':{nameVi:'Linh lực giữa hai nét bia',desc:'Gặp Vân Trận tại Kiếm Bia. Trận sư nhắc linh lực duy trì đội hình; ngươi nghĩ đến khoảng trống phải giữ giữa những lần xuất kiếm.'},
 'master.quest.02.main.18':{nameVi:'Một phút dưới hơi viêm',desc:'Dự Tiên phong tại Bậc Vân Kiều: thắng Viêm Sư Thanh Vân Sơn trong một phút. Hơi nóng dồn tới, đường kiếm càng cần dứt khoát.'},
 'master.quest.02.main.19':{nameVi:'Trưởng lão trước Kiếm Bia',desc:'Trưởng lão Vân Hạc đợi ở Kiếm Bia. Nghe lời xét về căn cơ và lời hứa, rồi tự hỏi mình còn nhớ người gánh quặng dưới chân núi không.'},
 'master.quest.02.main.20':{nameVi:'Ghi tên chặng nhập đạo',desc:'Khép ký sự Thanh Vân Nhập Đạo. Phù văn vẫn nằm trên đá, còn đường thuốc, cửa động và bậc mây đã cho lời cầu đạo một ý nghĩa gần hơn.'}
};
export const MOUNTAIN_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(copy).map(([id,text])=>[id,Object.freeze(text)])));
export const withMountainQuestText=q=>Object.hasOwn(MOUNTAIN_QUEST_TEXT,q.id)?{...q,...MOUNTAIN_QUEST_TEXT[q.id]}:q;
