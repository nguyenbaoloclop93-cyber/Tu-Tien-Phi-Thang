// Authored text for the twenty existing Van Thu Coc main quests.
// The catalogs retain all objectives, IDs, targets, rewards and chapter proofs.
const copy={
 'v31.quest.03.01':{desc:'Dấu ngự thú chìm dần trong bùn Vạn Thú Cốc. Hơi độc phủ mặt đầm; ngươi lần theo bờ đất, tìm nơi dấu chân cũ còn rõ.'},
 'v31.quest.03.02':{desc:'Ba Xà Rêu Lục ẩn trong màu nước và vảy rêu. Dọn bãi độc để lần tiếp dấu ngự thú; mỗi bước hụt có thể đưa ngươi về ổ rắn.'},
 'v31.quest.03.03':{desc:'Vạn Thú Chi Vương chặn trước di vật. Ba đầu luân chuyển nọc và băng; vượt qua nó để đến gần dấu tích người xưa để lại.'},
 'v31.quest.03.04':{desc:'Ngươi chọn mang di vật về nghiên cứu luyện đan. Nhưng nét khắc chưa nói hết về độc và thuốc; câu trả lời còn ở những người sống bên đầm.'},
 'master.quest.03.main.05':{nameVi:'Mạc An lần bờ đất cũ',desc:'Mạc An đợi tại Bờ Trạch Lộ. Hỏi người dẫn lối cách nhận đường giữa mùa thú tụ về, trước khi dấu bùn mới lấp kín lối cũ.'},
 'master.quest.03.main.06':{nameVi:'Lối khô qua bãi lầy',desc:'Khảo sát Bờ Trạch Lộ, men theo những đoạn đất còn chắc. Di vật có thể chờ nghiên cứu; đường thuốc qua đầm cần được thông trước.'},
 'master.quest.03.main.07':{nameVi:'Thuốc mọc sát hơi độc',desc:'Mạc Lan ở Đầm Huyết Liên nhắc về mùa và phẩm linh thảo. Ngươi hỏi kỹ từng lời: cùng nơi hơi độc bốc lên vẫn có thuốc cứu người.'},
 'master.quest.03.main.08':{nameVi:'Vảy rêu giữa luống thuốc',desc:'Hai Xà Rêu Lục len vào nơi hái thuốc. Hạ hai con để người chăm linh thảo trở lại; đừng để cuộc truy đuổi giẫm nát luống cây.'},
 'master.quest.03.main.09':{nameVi:'Mạc Tâm xét nọc và thuốc',desc:'Gặp Mạc Tâm tại Đầm Huyết Liên. Y sư nhắc phải xét độc và hồi phục riêng; một viên đan quý không thay được sự hiểu biết về vết thương.'},
 'master.quest.03.main.10':{nameVi:'Vân quặng dưới màu hổ phách',desc:'Vào Hang Hổ Phách khảo sát mạch khoáng. Ngươi tìm nét vân chạy sâu trong đá, nhớ rằng muốn đọc di vật phải kiên nhẫn nhìn cả chỗ tối.'},
 'master.quest.03.main.11':{nameVi:'Lời thợ bên cửa hang',desc:'Tại Hang Hổ Phách, Mạc Khôi bàn về trang bị hợp người dùng. Ngươi nghe chuyện giữ vật liệu quý, thêm một điều cần nhớ khi nghiên cứu di vật.'},
 'master.quest.03.main.12':{nameVi:'Nanh móc chắn lối thợ',desc:'Hai Trư Răng Móc chặn đường vào hang. Hạ hai con để thợ qua được; cặp nanh móc ngược nhắc ngươi giữ khoảng cách trước mỗi lần húc.'},
 'master.quest.03.main.13':{nameVi:'Ba nét cuộn trên trụ đá',desc:'Tìm đến Trụ Tam Xà. Dấu bia mòn bên hơi nước gợi lại ba đầu thú giữ di vật; ngươi dừng lâu để phân biệt nét khắc với vết nứt.'},
 'master.quest.03.main.14':{nameVi:'Mạc Ấn giữ lời khảo nghiệm',desc:'Mạc Ấn đứng ở Trụ Tam Xà. Người giữ ấn nhắc dùng sức tự thân qua khảo nghiệm; sở hữu di vật chưa đủ để hiểu điều nó lưu giữ.'},
 'master.quest.03.main.15':{nameVi:'Mở lối trước Thiết Vệ',desc:'Dự Khai lộ tại Bờ Trạch Lộ và thắng Thiết Vệ Vạn Thú Cốc. Lối qua đầm hẹp, nhưng khảo nghiệm cần một chiến thắng rõ ràng.'},
 'master.quest.03.main.16':{nameVi:'Chuyến thư qua mùa thay vảy',desc:'Mạc Thanh giữ trạm dịch tại Bờ Trạch Lộ. Nghe chuyện thư tín và vật tư, ngươi hiểu đường vừa mở còn nối người bên này với bờ xa.'},
 'master.quest.03.main.17':{nameVi:'Mạch lực dưới dấu Tam Xà',desc:'Hỏi Mạc Trận tại Trụ Tam Xà về linh lực duy trì trận pháp. Dấu xưa khiến ngươi nghĩ đến cách ngự thú mà vẫn giữ sức cho người và bạn đồng hành.'},
 'master.quest.03.main.18':{nameVi:'Một phút vượt hơi viêm',desc:'Tại Bờ Trạch Lộ, thắng Viêm Sư Vạn Thú Cốc trong một phút để qua Tiên phong. Ngươi giữ nhịp ra đòn, không để hơi nóng làm rối bước.'},
 'master.quest.03.main.19':{nameVi:'Mạc Hạc hỏi lời đã hứa',desc:'Gặp trưởng lão Mạc Hạc ở Trụ Tam Xà. Lời nhắc giữ căn cơ và lời hứa đưa ngươi trở lại câu hỏi: nghiên cứu di vật rồi sẽ giúp được ai?'},
 'master.quest.03.main.20':{nameVi:'Khép ký sự bên đầm độc',desc:'Khép chặng Thái Cổ Bí Cảnh. Bên cạnh dấu ngự thú, ngươi ghi nhớ đường thuốc, lời y sư và người chờ thư; di vật còn nhiều điều để học.'}
};
export const VALLEY_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(copy).map(([id,text])=>[id,Object.freeze(text)])));
export const withValleyQuestText=q=>Object.hasOwn(VALLEY_QUEST_TEXT,q.id)?{...q,...VALLEY_QUEST_TEXT[q.id]}:q;
