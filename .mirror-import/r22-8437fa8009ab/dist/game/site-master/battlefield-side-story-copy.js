// Text-only presentation for thirty existing Thượng Cổ Chiến Trường side IDs.
// The catalog retains all canonical objectives, resource costs and rewards.
const rows={
 'master.quest.08.side.01':{nameVi:'Lối đi dưới cán cờ đổ',desc:'Gặp Lục An tại Lối Cờ Gãy, hỏi đường qua biển binh khí. Chiến kỳ đã mục nhưng tiếng trống còn gọi quân; người dẫn lối nhớ những chặng khách vẫn đi.'},
 'master.quest.08.side.02':{nameVi:'Dấu giày qua hàng binh khí',desc:'Đến Lối Cờ Gãy để nhìn tuyến tiếp tế giữa những cán cờ đổ. Người mang vật tư vẫn qua đây, bước giữa binh khí nằm lại sau những cuộc xung phong.'},
 'master.quest.08.side.03':{nameVi:'Lớp chắn giữa thân khôi đá',desc:'Hạ hai Thạch Khôi Chiến Hồn trên chiến trường. Chúng dùng hộ thể và phá giáp; lối qua đám binh khí gãy còn bị ngăn bởi những thân đá biết chống trả.'},
 'master.quest.08.side.04':{nameVi:'Một mảnh xương còn nét khắc',desc:'Giao một mảnh Ma Văn Cốt theo đơn. Giữa chiến kỳ rách nát, đường ma văn trên mảnh xương vẫn nguyên nét, lặng lẽ giữ dấu tay từng khắc lên nó.'},
 'master.quest.08.side.05':{nameVi:'Giữ bước trước giáp sắt',desc:'Hoàn thành Khai lộ: thắng Thiết Vệ Thượng Cổ Chiến Trường tại Lối Cờ Gãy. Những hồi trống còn thúc ở xa, nhưng bước tiến trước đối thủ phải do ngươi chọn.'},
 'master.quest.08.side.06':{nameVi:'Lời kể ngoài quân lệnh',desc:'Tìm Lục Văn tại Trống Chiến Cổ để trao đổi về chặng vừa đi. Bên văn bia, chuyện của người qua đường có thể được kể bằng lời riêng thay vì tiếng hô quân.'},
 'master.quest.08.side.07':{nameVi:'Y sư giữa hai hồi trống',desc:'Gặp Lục Tâm tại Vườn Huyết Sa, hỏi về độc và hồi phục. Giữa lúc tiếng trống lắng xuống, y sư vẫn quan tâm đến thương tích mà người trở về mang theo.'},
 'master.quest.08.side.08':{nameVi:'Luống thuốc không nghe thúc trận',desc:'Đến Vườn Huyết Sa, nhìn những luống dược thảo trên đất đỏ. Người chăm cây theo nước và rễ, giữ một nhịp sống chậm giữa âm vang thúc trận.'},
 'master.quest.08.side.09':{nameVi:'Hỏa pháp giữa dáng linh lộc',desc:'Hạ ba Linh Lộc Chiến Hồn trên chiến trường. Chúng dùng hỏa pháp và đòn chém; bóng lộc lướt qua cát đỏ kéo theo những cuộc giao tranh phải vượt.'},
 'master.quest.08.side.10':{nameVi:'Hai mảnh cốt qua vườn thuốc',desc:'Giao hai mảnh Ma Văn Cốt theo đơn. Những đường khắc còn nguyên trên xương đi qua miền đất nơi người ta vừa giữ dấu cũ, vừa chăm những mầm cây mới.'},
 'master.quest.08.side.11':{nameVi:'Bóng thích khách bên luống đỏ',desc:'Hoàn thành Hộ dược: thắng Ảnh Thích Thượng Cổ Chiến Trường tại Vườn Huyết Sa. Cú phá giáp lướt qua giữa nơi người hái thuốc vẫn cần bước chân yên ổn.'},
 'master.quest.08.side.12':{nameVi:'Tin từ những luống còn xanh',desc:'Trao đổi với Lục An tại Lối Cờ Gãy sau chặng vườn thuốc. Giữa lời về đường đi và các cuộc chạm trán, câu chuyện vẫn còn chỗ cho những luống cây đang lớn.'},
 'master.quest.08.side.13':{nameVi:'Nghe lịch sử sau tiếng hô',desc:'Gặp Lục Văn tại Trống Chiến Cổ, nghe chuyện còn lưu trên văn bia. Tiếng hô trận dễ lấn át tên từng người; nét chép giúp những phần nhỏ ấy ở lại.'},
 'master.quest.08.side.14':{nameVi:'Quặng dưới biển kiếm gãy',desc:'Đến Hầm Binh Thiết để khảo sát vân quặng và lối hầm. Trên mặt đất, sắt đã thành binh khí gãy; trong lòng đá, vật liệu vẫn chờ bàn tay người làm nghề.'},
 'master.quest.08.side.15':{nameVi:'Độc theo cánh lôi điểu',desc:'Hạ bốn Lôi Điểu Chiến Hồn trên chiến trường. Chúng dùng độc và làm choáng; tiếng trống thúc chân tiến không thể thay sự tỉnh táo trước mỗi đợt cánh.'},
 'master.quest.08.side.16':{nameVi:'Vân cốt giữa tiếng sắt',desc:'Giao ba mảnh Ma Văn Cốt theo đơn. Từ lối hầm binh thiết trở ra, nét khắc trên xương vẫn rõ giữa tiếng kim loại và bụi phủ khắp chiến địa.'},
 'master.quest.08.side.17':{nameVi:'Hàn ý nơi rèn binh khí',desc:'Hoàn thành Trấn mạch: thắng Phong Ấn Sứ Thượng Cổ Chiến Trường tại Hầm Binh Thiết. Băng pháp ép sát lối quặng, thử sự vững vàng giữa lòng chiến địa.'},
 'master.quest.08.side.18':{nameVi:'Hỏi chuyện thương sau cửa hầm',desc:'Tìm Lục Tâm tại Vườn Huyết Sa sau chặng mạch quặng. Rời tiếng sắt và hàn ý, ngươi nghe lại lời y sư về việc giữ sức qua những trận còn ở phía trước.'},
 'master.quest.08.side.19':{nameVi:'Theo lối tới hồi trống cũ',desc:'Hỏi Lục An tại Lối Cờ Gãy về hướng tới Trống Chiến Cổ. Âm trống có thể vọng khắp cánh đồng, còn người dẫn đường chỉ ra chặng đi cụ thể giữa cờ mục.'},
 'master.quest.08.side.20':{nameVi:'Dừng bên nơi gọi tàn quân',desc:'Đến Trống Chiến Cổ để nhìn văn bia giữa dư âm quân trận. Dưới đất, hồi trống vẫn gọi tàn niệm; trên mặt đá còn những nét kể về người từng đứng dưới cờ.'},
 'master.quest.08.side.21':{nameVi:'Vết thương liền giữa bầy lang',desc:'Hạ năm Lang Chiến Hồn trên chiến trường. Chúng biết hồi phục và phá giáp; một đối thủ vừa mang thương tích vẫn có thể quay lại cản đường bên hàng cờ gãy.'},
 'master.quest.08.side.22':{nameVi:'Bốn mảnh cốt còn giữ nét',desc:'Giao bốn mảnh Ma Văn Cốt theo đơn. Giữa những cái tên trên bia và tiếng trống dưới đất, các đường vân còn nguyên nối vật nhỏ trong tay với dấu tích xưa.'},
 'master.quest.08.side.23':{nameVi:'Mũi mâu giữ quân lệnh cũ',desc:'Hoàn thành Đọc chiến bia: thắng Mâu Binh Gỉ Đỏ tại Trống Chiến Cổ. Ngọn mâu gãy vẫn tìm khe giáp, như quân lệnh chưa từng khép lại cuộc xung phong.'},
 'master.quest.08.side.24':{nameVi:'Chép điều còn sau mũi mâu',desc:'Trao đổi với Lục Văn tại Trống Chiến Cổ sau thử luyện. Một mũi mâu vẫn nghe lệnh xưa; người chép bia lắng nghe điều khách vừa trải qua hôm nay.'},
 'master.quest.08.side.25':{nameVi:'Giữ bình đan qua chiến địa',desc:'Gặp Lục Tâm tại Vườn Huyết Sa, nghe lời nhắc giữ đan quý. Tiếng trống giục người ta lao tới, nhưng y sư mong người đi còn sức trở lại sau từng lượt săn.'},
 'master.quest.08.side.26':{nameVi:'Lượt tuần qua cờ không hiệu',desc:'Đến Lối Cờ Gãy trước chặng tuần tiếp theo. Những chiến kỳ mục không còn chỉ hướng rõ ràng; con đường tiếp tế vẫn nối bước người qua bãi binh khí.'},
 'master.quest.08.side.27':{nameVi:'Hộ thể của sơn viên tinh anh',desc:'Hạ sáu Tinh Anh Sơn Viên Chiến Hồn trên chiến trường. Chúng có hộ thể và gây suy yếu; từng cuộc chạm trán đòi người đi giữ vững mình giữa dư âm trống trận.'},
 'master.quest.08.side.28':{nameVi:'Năm mảnh cốt cuối lượt đường',desc:'Giao năm mảnh Ma Văn Cốt theo đơn của chặng này. Những đường khắc còn nguyên rời tay người mang hàng, trong khi bụi chiến địa vẫn phủ lên nếp áo.'},
 'master.quest.08.side.29':{nameVi:'Cánh đao qua hàng cờ gãy',desc:'Hoàn thành Tuần bốn lối: thắng Đao Dực Trùng tại Lối Cờ Gãy trong 75 giây. Cánh trùng được mài qua binh khí dưới cát rạch ngang lối tuần giữa chiến kỳ.'},
 'master.quest.08.side.30':{nameVi:'Nhớ đường ngoài tiếng thúc quân',desc:'Gặp Lục An tại Lối Cờ Gãy sau lượt tuần. Tiếng trống vẫn vọng, nhưng cuộc trao đổi ghi lại đường của người vừa trở về, giữa những quân lệnh còn chưa dứt.'}
};

export const BATTLEFIELD_SIDE_QUEST_TEXT=Object.freeze(Object.fromEntries(Object.entries(rows).map(([id,text])=>[id,Object.freeze(text)])));
export function withBattlefieldSideQuestText(q){const text=Object.hasOwn(BATTLEFIELD_SIDE_QUEST_TEXT,q.id)?BATTLEFIELD_SIDE_QUEST_TEXT[q.id]:null;return text?Object.freeze({...q,...text}):q;}
