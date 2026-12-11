// Presentation only: the thirty existing Huyền Băng Cốc side quests retain
// their canonical IDs, objectives, costs, rewards and prerequisite chains.
const rows={
 'master.quest.05.side.01':{nameVi:'Dấu chân dưới lớp băng',desc:'Gặp Hàn An tại Cầu Tuyết Tức để hỏi về những lối còn thông. Dấu chân cổ thú nằm dưới băng đã lâu; người dẫn đường cần phân biệt chúng với đường đang đi.'},
 'master.quest.05.side.02':{nameVi:'Đứng giữa hai vệt tuyết',desc:'Đến Cầu Tuyết Tức, nơi dấu đường mới nằm bên lớp băng giữ chuyện cũ. Nhìn lại lối vừa qua để nhận ra hướng trở về giữa nền tuyết trắng.'},
 'master.quest.05.side.03':{nameVi:'Vết thương liền trong sương',desc:'Hạ hai Lang Hàn Sương tại Huyền Băng Cốc. Chúng biết hồi phục và dùng băng pháp; một vệt máu nhạt dần trên tuyết chưa có nghĩa cuộc săn đã xong.'},
 'master.quest.05.side.04':{nameVi:'Hạt cát không lẫn tuyết',desc:'Giao một phần Quỷ Vụ Sa theo đơn trong nhật ký. Hạt cát kết từ sương u minh nằm cạnh lớp tuyết bám ngoài túi; bước đường qua cốc còn in trên nếp vải.'},
 'master.quest.05.side.05':{nameVi:'Qua bóng giáp trên cầu',desc:'Hoàn thành Khai lộ: thắng Thiết Vệ Huyền Băng Cốc tại Cầu Tuyết Tức. Lối đi được ghi bằng một trận thắng thật, dù bóng giáp còn in trên mặt băng.'},
 'master.quest.05.side.06':{nameVi:'Chép đường của người sống',desc:'Tìm Hàn Văn tại Kính Hồ để trao đổi về chặng đường vừa đi. Người chép bia lưu lời giải vào nhật ký, giúp dấu tích xưa không lấn mất việc hôm nay.'},
 'master.quest.05.side.07':{nameVi:'Lời y sư giữa mùa băng',desc:'Gặp Hàn Tâm tại Vườn Băng Liên, hỏi cách phân biệt độc với hồi phục. Băng có thể giữ nguyên một dấu vết rất lâu, còn người đi đường vẫn cần tự chăm sóc.'},
 'master.quest.05.side.08':{nameVi:'Bên những luống băng liên',desc:'Đến Vườn Băng Liên để nhìn lại nơi dược thảo được gìn giữ giữa cốc lạnh. Những luống cây nhắc rằng nơi này vẫn có người chăm nom, không chỉ có ký ức.'},
 'master.quest.05.side.09':{nameVi:'Vệt cánh rạch nền trắng',desc:'Hạ ba Ưng Hàn Sương tại Huyền Băng Cốc. Chúng dùng đòn chém và phá giáp; giữa trời tuyết, đừng nhầm một bóng cánh thoáng qua với khoảng đường yên ổn.'},
 'master.quest.05.side.10':{nameVi:'Hai phần cát trong đơn',desc:'Giao hai phần Quỷ Vụ Sa đúng số lượng đã ghi. Sau chuyến đi qua vườn, hãy đọc lại tên hàng: thứ cần bàn giao là cát u minh, không phải linh thảo.'},
 'master.quest.05.side.11':{nameVi:'Bóng thích khách trong vườn',desc:'Hoàn thành Hộ dược: thắng Ảnh Thích Huyền Băng Cốc tại Vườn Băng Liên. Giữa những luống cây lặng gió, thử luyện vẫn được quyết định bằng trận đấu.'},
 'master.quest.05.side.12':{nameVi:'Nối vườn với lối trở về',desc:'Trở lại trao đổi với Hàn An tại Cầu Tuyết Tức sau chặng Vườn Băng Liên. Người giữ đường sẽ ghi nhận việc đã qua, để lối về không chỉ còn là trí nhớ.'},
 'master.quest.05.side.13':{nameVi:'Nét bia soi vào lòng hồ',desc:'Gặp Hàn Văn tại Kính Hồ để nghe về phần lịch sử trên văn bia. Mặt băng giữ bóng chữ, nhưng lời chép cần những dấu tích có thể tìm thấy ngoài bờ hồ.'},
 'master.quest.05.side.14':{nameVi:'Vân quặng sau ánh phản chiếu',desc:'Đến Hốc Hàn Tinh, nhìn vân quặng dưới ánh sáng dội từ băng. Chặng khảo sát này đặt một địa điểm thật cạnh những câu chuyện vừa nghe ở Kính Hồ.'},
 'master.quest.05.side.15':{nameVi:'Lớp hộ thể trên giáp trùng',desc:'Hạ bốn Thiết Giáp Trùng Hàn Sương tại Huyền Băng Cốc. Chúng dùng hộ thể để hỗ trợ; lớp chắn ấy là thứ phải vượt qua, không phải vân khoáng trên băng.'},
 'master.quest.05.side.16':{nameVi:'Đối chiếu ba phần cát',desc:'Giao ba phần Quỷ Vụ Sa theo nhật ký. Vừa rời mạch khoáng, vẫn cần đối chiếu đúng tên hàng trước khi nhận việc hoàn tất, tránh lẫn với quặng trong túi.'},
 'master.quest.05.side.17':{nameVi:'Băng pháp bên mạch quặng',desc:'Hoàn thành Trấn mạch: thắng Phong Ấn Sứ Huyền Băng Cốc tại Hốc Hàn Tinh. Băng pháp của đối thủ là thử thách đang diễn ra, không phải bóng một trận cũ.'},
 'master.quest.05.side.18':{nameVi:'Mang chuyện mạch quặng về vườn',desc:'Tìm Hàn Tâm tại Vườn Băng Liên để trao đổi sau chặng mạch quặng. Lời y sư nhắc nhìn rõ trạng thái hiện tại, thay vì chỉ nhớ mình từng chịu được rét.'},
 'master.quest.05.side.19':{nameVi:'Lối đưa tiếng nứt về cầu',desc:'Gặp Hàn An tại Cầu Tuyết Tức, hỏi lại hướng đi về Kính Hồ. Tiếng băng nứt vọng qua cốc dễ khiến người nghe quên mất lối mình đang đứng.'},
 'master.quest.05.side.20':{nameVi:'Bên hồ còn giữ dấu xưa',desc:'Đến Kính Hồ, nơi mặt băng phản chiếu văn bia và những chuyện chưa phai. Hãy nhận rõ bờ hồ trước mắt giữa tiếng nứt từ sâu trong lòng nước.'},
 'master.quest.05.side.21':{nameVi:'Hơi lửa xen làn băng',desc:'Hạ năm Cự Mãng Hàn Sương tại Huyền Băng Cốc. Chúng vận cả hỏa pháp lẫn băng pháp; màu tuyết quanh thân không kể hết cách những mãng thú này giao chiến.'},
 'master.quest.05.side.22':{nameVi:'Tên hàng qua làn sương',desc:'Giao bốn phần Quỷ Vụ Sa theo đơn đã ghi. Dù sương phủ mặt hồ làm mọi vật khó phân biệt, tên hàng và số lượng trong nhật ký vẫn rõ ràng.'},
 'master.quest.05.side.23':{nameVi:'Vệt móng chồn bên chiến bia',desc:'Hoàn thành Đọc chiến bia: thắng Bạch Tuyết Điêu tại Kính Hồ. Chồn tuyết luồn qua nhũ băng, để lại những vệt móng lạnh bên bóng chữ soi xuống mặt hồ.'},
 'master.quest.05.side.24':{nameVi:'Lời kể không theo bóng nước',desc:'Trao đổi với Hàn Văn tại Kính Hồ sau thử luyện bên chiến bia. Tách chuyện vừa trải qua khỏi hình ảnh phản chiếu, để nhật ký giữ đúng dấu vết hôm nay.'},
 'master.quest.05.side.25':{nameVi:'Giữ đan quý cho lúc cần',desc:'Gặp Hàn Tâm tại Vườn Băng Liên, nghe lời nhắc về độc và hồi phục. Đường tuyết còn nhiều lượt săn; đừng vì sốt ruột mà dùng đan quý chỉ để thử sức.'},
 'master.quest.05.side.26':{nameVi:'Trở ra khoảng cầu trắng',desc:'Đến Cầu Tuyết Tức sau khi rời vườn. Khoảng trắng rộng trước mặt nối những chặng đã qua; đứng ở đây để nhận lại đường đi giữa lớp tuyết phủ.'},
 'master.quest.05.side.27':{nameVi:'Độc còn sau dấu chân viên',desc:'Hạ sáu Sơn Viên Hàn Sương tại Huyền Băng Cốc. Chúng dùng độc và phá giáp; lời y sư vẫn đáng nhớ khi lớp tuyết khiến dấu chân đối thủ mờ dần.'},
 'master.quest.05.side.28':{nameVi:'Năm phần cát khép đơn',desc:'Giao năm phần Quỷ Vụ Sa đúng yêu cầu trong nhật ký. Đơn hàng của chặng này kết thúc bằng số lượng đủ, không phải bằng việc đi thêm một vòng trên tuyết.'},
 'master.quest.05.side.29':{nameVi:'Mỏ thép từ rìa tuyết lở',desc:'Hoàn thành Tuần bốn lối: thắng Tuyết Thứu tại Cầu Tuyết Tức trong 75 giây. Mỏ chim bổ xuống từ rìa tuyết lở; cần kết thúc trận đúng hạn đã ghi.'},
 'master.quest.05.side.30':{nameVi:'Ghi thêm bước chân hôm nay',desc:'Gặp Hàn An tại Cầu Tuyết Tức sau lượt tuần đường. Những dấu chân cổ thú vẫn nằm dưới băng; việc vừa hoàn tất thuộc về người đang đi qua cốc hôm nay.'}
};

export const GLACIER_SIDE_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(rows).map(([id,text])=>[id,Object.freeze(text)])));
export function withGlacierSideQuestText(q){const text=Object.hasOwn(GLACIER_SIDE_QUEST_TEXT,q.id)?GLACIER_SIDE_QUEST_TEXT[q.id]:null;return text?Object.freeze({...q,...text}):q;}
