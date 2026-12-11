// Existing Xich Viem Son Mach main quest text; gameplay stays in the catalogs.
const copy={
 'v31.quest.04.01':{desc:'Ở Xích Viêm Sơn Mạch, đá đen trôi lệch giữa dòng dung nham. Ngươi tìm dấu biến dị trước khi hơi nóng xóa hết vết đường trên sườn núi.'},
 'v31.quest.04.02':{desc:'Ba Khôi Lỗi Huyền Nham rời vị trí coi lò. Chặn chúng để lần tới nguồn náo loạn; những vết vá trên vai vẫn đỏ như đá vừa nung.'},
 'v31.quest.04.03':{desc:'Xích Viêm Ma Hoàng khiến đầm dung nham dậy sóng. Đối mặt lớp long lân rực trắng, ngươi phải giữ đường thoát giữa những đợt hỏa tâm.'},
 'v31.quest.04.04':{desc:'Ngươi tái lập giao kèo với linh thú giữa tiếng lò ngân. Lời hẹn cần bền hơn một trận thắng; quanh sơn mạch còn những nơi phải đi qua.'},
 'master.quest.04.main.05':{nameVi:'Viêm An nhìn dòng nham',desc:'Tìm Viêm An tại Lối Hắc Nham. Người dẫn đường quen những lối nối về chân núi; ngươi hỏi đâu còn là đường khi đá đen bắt đầu dịch chuyển.'},
 'master.quest.04.main.06':{nameVi:'Dấu chân trên đá nguội',desc:'Khảo sát Lối Hắc Nham qua các dải đá vừa nguội. Đường tiếp tế phải còn đủ rõ để người mang thuốc không bước nhầm vào khe đỏ.'},
 'master.quest.04.main.07':{nameVi:'Mầm chi sát lửa',desc:'Viêm Lan chăm thuốc tại Vườn Xích Chi. Hỏi về mùa và phẩm linh thảo; ngươi muốn hiểu sức sống nhỏ bé vẫn bền bên dòng nham nóng.'},
 'master.quest.04.main.08':{nameVi:'Tàn than vào luống chi',desc:'Hai Thằn Lằn Tàn Lửa bò sát luống thuốc. Hạ hai con trước khi người hái chi quay lại; mỗi vệt than đều cho biết chúng vừa đi đâu.'},
 'master.quest.04.main.09':{nameVi:'Vết bỏng dưới áo giáp',desc:'Gặp Viêm Tâm ở Vườn Xích Chi. Nghe y sư phân biệt độc và hồi phục, ngươi nhìn lại vết thương còn giấu dưới lớp giáp nóng.'},
 'master.quest.04.main.10':{nameVi:'Quặng trong dòng sáng đỏ',desc:'Đến Mạch Lưu Hỏa xem vân quặng nơi ánh nham hắt lên. Cửa hầm cần được nhìn tận mắt trước khi chuyện dựng lại lò trở thành lời hứa.'},
 'master.quest.04.main.11':{nameVi:'Viêm Khôi chọn đúng thép',desc:'Viêm Khôi làm việc tại Mạch Lưu Hỏa. Lời thợ về trang bị hợp chủ thể nhắc ngươi rằng thứ chịu được lửa chưa chắc hợp mọi bàn tay.'},
 'master.quest.04.main.12':{nameVi:'Vai đá chắn cửa hầm',desc:'Hai Khôi Lỗi Huyền Nham chặn lối thợ qua. Hạ hai khôi lỗi, mở đường vào hầm; tiếng đá va nhau dội mãi qua những lò bỏ hoang.'},
 'master.quest.04.main.13':{nameVi:'Tro phủ nét bia lò',desc:'Tới Lò Cổ, quan sát dấu khắc dưới lớp tro. Ngươi tìm những gì còn đọc được giữa một nơi từng làm ra công cụ, rồi bị chính lửa bỏ lại.'},
 'master.quest.04.main.14':{nameVi:'Lời ấn trước miệng lò',desc:'Viêm Ấn đợi ở Lò Cổ. Người giữ ấn yêu cầu sức tự thân trong khảo nghiệm; lời giao kèo với linh thú không thay được phần việc của ngươi.'},
 'master.quest.04.main.15':{nameVi:'Qua cửa Thiết Vệ',desc:'Trở về Lối Hắc Nham, thắng Thiết Vệ Xích Viêm Sơn Mạch trong Khai lộ. Giữa nền đá hẹp, một bước chắc còn quý hơn tiếng hô lớn.'},
 'master.quest.04.main.16':{nameVi:'Thư chưa cháy cạnh',desc:'Hỏi Viêm Thanh tại Lối Hắc Nham về trạm dịch. Nghe việc chuyển thư và vật tư, ngươi nhớ sơn mạch còn cần những chuyến đi bình thường.'},
 'master.quest.04.main.17':{nameVi:'Lửa lò và mạch trận',desc:'Ở Lò Cổ, Viêm Trận nhắc linh lực để giữ trận pháp. Ngươi so nhịp vận lực với lửa lò: muốn cháy bền phải biết phần nào đang cạn.'},
 'master.quest.04.main.18':{nameVi:'Tiên phong giữa nham quang',desc:'Tại Lối Hắc Nham, thắng Viêm Sư Xích Viêm Sơn Mạch trong một phút để qua Tiên phong. Giữ nhịp kiếm ngay khi ánh lửa che kín tầm mắt.'},
 'master.quest.04.main.19':{nameVi:'Viêm Hạc nhắc lời giao kèo',desc:'Gặp Viêm Hạc tại Lò Cổ. Trưởng lão nhắc giữ căn cơ và lời hứa; ngươi nghĩ về linh thú bên mình, rồi về những người còn ở lại giữ lò.'},
 'master.quest.04.main.20':{nameVi:'Giữ lời sau trận lửa',desc:'Khép chặng Vạn Yêu Tranh Phong. Lửa vẫn chảy trong núi, nhưng lời giao kèo đã có thêm đường thuốc, cửa hầm và những chuyến thư để gìn giữ.'}
};
export const EMBER_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(copy).map(([id,text])=>[id,Object.freeze(text)])));
export const withEmberQuestText=q=>Object.hasOwn(EMBER_QUEST_TEXT,q.id)?{...q,...EMBER_QUEST_TEXT[q.id]}:q;
