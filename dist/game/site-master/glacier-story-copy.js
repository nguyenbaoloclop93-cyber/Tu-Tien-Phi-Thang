// Existing Huyen Bang Coc main quest text; no objective or reward changes.
const copy={
 'v31.quest.05.01':{desc:'Huyền Băng Cốc giữ dấu chân cổ thú dưới mặt băng. Ngươi tìm ký ức trong kính lạnh, lắng nghe tiếng nứt từ lòng hồ xen giữa gió.'},
 'v31.quest.05.02':{desc:'Ba Kỵ Sĩ Hàn Tinh tuần tra vết nứt trên hồ. Phá hàng hộ vệ để tiến bước; vó chiến mã bằng băng vẫn gõ cùng một nhịp cũ.'},
 'v31.quest.05.03':{desc:'Cửu U Băng Long giữ hồn ấn dưới hơi lạnh. Vượt lớp giáp băng trên vảy đen, ngươi phải phân biệt bóng ma giao với ảnh phản trong hồ.'},
 'v31.quest.05.04':{desc:'Trước khi nghĩ đến cấm địa, ngươi ổn định thần hồn. Ký ức trong băng còn vọng lại; cần nhớ rõ tiếng nào thuộc về chính mình.'},
 'master.quest.05.main.05':{nameVi:'Hàn An nghe mặt hồ nứt',desc:'Hỏi Hàn An tại Cầu Tuyết Tức về đường qua cốc. Giữa màu trắng không dứt, người dẫn đường giúp ngươi đặt lại phương hướng cho bước chân.'},
 'master.quest.05.main.06':{nameVi:'Lối qua màn tuyết',desc:'Khảo sát Cầu Tuyết Tức trước khi gió phủ dấu chân. Con đường tiếp tế cần được nhận rõ bằng địa hình, không chỉ bằng ký ức người đi trước.'},
 'master.quest.05.main.07':{nameVi:'Mùa thuốc dưới sương băng',desc:'Ở Vườn Băng Liên, Hàn Lan nói về mùa và phẩm thuốc. Ngươi chăm chú nghe: thứ được băng giữ nguyên chưa chắc đã tới lúc nên hái.'},
 'master.quest.05.main.08':{nameVi:'Vệt cào qua nhũ băng',desc:'Hai Bạch Tuyết Điêu luồn vào nơi hái thuốc. Hạ hai con chồn tuyết, để những người chăm cây qua được dãy nhũ băng có vết cào lạnh buốt.'},
 'master.quest.05.main.09':{nameVi:'Hàn Tâm gọi về hiện tại',desc:'Tìm Hàn Tâm tại Vườn Băng Liên. Lời y sư về độc và hồi phục kéo ngươi khỏi ký ức xa; vết thương đang có vẫn cần được nhìn rõ.'},
 'master.quest.05.main.10':{nameVi:'Vân sáng trong hốc đá',desc:'Đến Hốc Hàn Tinh khảo sát mạch khoáng. Ánh băng phản từ nhiều phía khiến nét quặng như đổi chỗ; ngươi xem kỹ từng mặt đá.'},
 'master.quest.05.main.11':{nameVi:'Đồ vật và bàn tay giữ',desc:'Hàn Khôi đợi ở Hốc Hàn Tinh. Nghe thợ nói về đồ hợp chủ thể, ngươi tự nhắc rằng truyền thừa cũ vẫn phải được dùng bởi người đang sống.'},
 'master.quest.05.main.12':{nameVi:'Mai trong chắn cửa hốc',desc:'Hai Băng Giáp Quy nằm chặn lối vào hầm. Hạ hai con, chú ý lớp mai khúc xạ ánh sáng; bóng sáng trên vách không phải vị trí thật.'},
 'master.quest.05.main.13':{nameVi:'Đứng trước Kính Hồ',desc:'Tới Kính Hồ tìm dấu bia cổ. Mặt nước giữ ảnh người cúi xuống; ngươi đọc nét khắc, không vội xem mọi hình phản chiếu là ký ức của mình.'},
 'master.quest.05.main.14':{nameVi:'Hàn Ấn thử lòng tỉnh',desc:'Tại Kính Hồ, Hàn Ấn nhắc phải tự vượt khảo nghiệm. Hồn ấn và ký ức chỉ là dấu dẫn đường; ngươi vẫn phải trả lời bằng sức hiện tại.'},
 'master.quest.05.main.15':{nameVi:'Bước chắc trước Thiết Vệ',desc:'Thắng Thiết Vệ Huyền Băng Cốc trong Khai lộ tại Cầu Tuyết Tức. Giữ chân vững trên băng trước khi nghĩ đến đường kiếm tiếp theo.'},
 'master.quest.05.main.16':{nameVi:'Bức thư còn người đợi',desc:'Gặp Hàn Thanh ở Cầu Tuyết Tức. Chuyện thư tín và vật tư nhắc ngươi rằng bên ngoài ký ức đóng băng vẫn có người đang chờ tin.'},
 'master.quest.05.main.17':{nameVi:'Linh lực dưới ảnh hồ',desc:'Hàn Trận tại Kính Hồ nói về nguồn lực giữ trận. Ngươi lắng nghe nhịp vận linh lực, lấy nó làm điểm tựa giữa những tiếng vọng cổ chiến.'},
 'master.quest.05.main.18':{nameVi:'Một phút không lạc nhịp',desc:'Dự Tiên phong tại Cầu Tuyết Tức: thắng Viêm Sư Huyền Băng Cốc trong một phút. Giữa hơi nóng và băng lạnh, đừng để tâm trí đi lạc.'},
 'master.quest.05.main.19':{nameVi:'Hàn Hạc hỏi điều nhớ rõ',desc:'Gặp Hàn Hạc tại Kính Hồ. Khi trưởng lão nhắc căn cơ và lời hứa, ngươi nhớ lại những người vừa gặp thay vì chỉ tiếng vọng dưới băng.'},
 'master.quest.05.main.20':{nameVi:'Rời ký ức bằng bước thật',desc:'Khép chặng Thần Hồn Cổ Chiến. Ngươi giữ điều đã học từ kính băng, nhưng bước tiếp bằng ý chí của mình; đường tới cấm địa còn ở phía trước.'}
};
export const GLACIER_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(copy).map(([id,text])=>[id,Object.freeze(text)])));
export const withGlacierQuestText=q=>Object.hasOwn(GLACIER_QUEST_TEXT,q.id)?{...q,...GLACIER_QUEST_TEXT[q.id]}:q;
