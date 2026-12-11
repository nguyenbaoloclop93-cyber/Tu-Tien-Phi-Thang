// Authored dialogue for the eighteen existing U Minh Cấm Địa NPCs.
// Presentation only; identities, objectives, gates, costs and rewards are unchanged.
const lines={
  "master.npc.shadow.guide": [
    "Đèn dẫn hồn đã tắt, nhưng Đường Dẫn Đăng vẫn có các ngả người sống cần qua; ta nhớ chúng bằng chặng đường, không bằng ánh đèn.",
    "Muốn tới Bia Vô Danh thì cứ gọi rõ tên nơi ấy khi hỏi lối, đừng để những khoảng tên mòn trên bia khiến cả người đi đường cũng thôi hỏi nhau."
  ],
  "master.npc.shadow.scout": [
    "Phệ Âm Bức cuốn mất dư âm pháp quyết bằng những cánh rỗng; khoảng tối im đi chưa có nghĩa lối qua vườn đã hết thú.",
    "Thấy hơi tro dọc đường đèn, hãy nhớ Minh Khuyển Tro Tàn vẫn thiêu được linh phù, dù màu thở của nó trông như thứ đã nguội."
  ],
  "master.npc.shadow.courier": [
    "Lá thư cần tên người nhận; càng nhìn những tấm bia mất tên, ta càng không muốn người đang đợi thư bị quên giữa chặng đường.",
    "Dưới bụi mộ còn đường đá nối nơi có người trông đợi, nên thư tín và vật tư ở đây vẫn cần một lối thông như bất cứ vùng nào."
  ],
  "master.npc.shadow.guard": [
    "Thiết Vệ U Minh Cấm Địa trong Khai lộ sẽ không nhường đường chỉ vì quanh chân đèn quá yên; trận thắng vẫn phải do ngươi giành lấy.",
    "Tiên phong yêu cầu thắng Viêm Sư trong một phút, nên đừng để cảm giác mọi thứ đứng yên ở miền mộ làm mình chậm tay."
  ],
  "master.npc.shadow.herbalist": [
    "Hoa ở Vườn U Lan vẫn theo mùa và có phẩm riêng, dù người ngoài chỉ nhớ nơi này bằng đèn tắt với cửa mộ.",
    "Khi giao vật liệu, phần đã khóa hoặc đánh dấu yêu thích vẫn được giữ lại; đừng vì vội rời cấm địa mà quên xem mình đang bảo vệ thứ gì."
  ],
  "master.npc.shadow.gardener": [
    "Rễ U Lan vẫn cần nước và người chăm, không thể sống bằng sự im lặng phủ quanh những ngôi mộ.",
    "Ảnh Thích trong Hộ dược lướt ngang các luống thuốc với đòn phá giáp, khiến ta càng phải nhớ rằng lối qua vườn còn cần được bảo vệ."
  ],
  "master.npc.shadow.physician": [
    "Ta hỏi nhịp thở của người đang chịu thương, chứ những tiếng gọi từ mộ không nói hộ được ngươi đang cần giải độc hay hồi phục.",
    "Thiết Giáp Trùng U Minh vừa dùng độc vừa làm choáng; hãy nhìn đúng thương tích sau lượt săn, đừng mở bình đan quý chỉ vì sợ bóng tối."
  ],
  "master.npc.shadow.alchemist": [
    "Giữa minh khí, ta càng phải phân biệt rõ tác dụng của ba dòng đan tu luyện, bởi một lời đồn trong mộ không thay được công dụng của đan.",
    "Đơn ghi hai khối Mẫu Thiết Biển Sâu thì cần đúng hai khối sắt ấy, dù người mang hàng vừa bước qua những luống thuốc mảnh trong Vườn U Lan."
  ],
  "master.npc.shadow.miner": [
    "Minh khí bò sát nền Mạch Minh Thạch làm cửa hầm khó nhìn, nên ta lần theo vân quặng còn hiện trên đá trước khi nhận đường dùng được.",
    "Hai Thi Nô Mộ Đá vẫn giữ cửa mộ sụp theo ấn trên trán; một cửa đã đổ không có nghĩa kẻ canh nó cũng thôi ngăn lối."
  ],
  "master.npc.shadow.smith": [
    "Khí cụ nằm nguyên trăm năm chưa chắc hợp bàn tay cầm hôm nay; ta xét chủ thể và vị trí dùng đồ trước khi nhìn tuổi của nó.",
    "Mẫu Thiết Biển Sâu nặng trong tay thật, nhưng sức nặng không chọn hộ món đồ cần cường hóa; cứ bảo vệ vật liệu quý trước đã."
  ],
  "master.npc.shadow.artisan": [
    "Ấn cũ trên trán Thi Nô Mộ Đá còn giữ lệnh khi người ra lệnh đã khuất, một chuyện đáng nghĩ trước khi phó việc cho cơ quan.",
    "Còn cơ quan ngươi sử dụng cần năng lượng, vật liệu và sửa chữa rõ ràng; đừng lấy mệnh lệnh của một kẻ gác mộ làm lời hứa vận hành vô tận."
  ],
  "master.npc.shadow.merchant": [
    "Ba khối Mẫu Thiết Biển Sâu chạm nhau nghe rõ giữa miền mộ, nhưng sổ giao hàng vẫn phải đếm đủ ba chứ không đếm tiếng vang.",
    "Kể lại một chuyến qua cấm địa không biến đơn đã lĩnh thưởng thành đơn mới; số lượng và khoản nhận vẫn theo nhiệm vụ đã ghi."
  ],
  "master.npc.shadow.scribe": [
    "Tên đã mòn thì ta để đúng khoảng trống trên bản chép, còn nét nào đọc được ở Bia Vô Danh vẫn đáng để lưu lại.",
    "Phệ Âm Bức có thể cuốn tiếng khỏi chiến bia, nhưng ngươi còn kể được điều vừa trải qua thì ta còn ghi được lời người trở về."
  ],
  "master.npc.shadow.keeper": [
    "Trước Bia Vô Danh, không có tên người xưa nào nhận khảo nghiệm thay ngươi; sức mình phải đủ cho thử thách đang ghi trong nhật ký.",
    "Ta giữ ấn chứ không cho mượn một trận thắng, nên hãy nhận rõ việc đang phải hoàn thành trước khi hỏi bước tiếp theo."
  ],
  "master.npc.shadow.historian": [
    "Một người có thể mất tên trên bia mà dấu tích chưa mất hết, nên ta nghe nhiều lời kể trước khi nối chúng thành lịch sử nơi này.",
    "Hãy đem điều thấy ở đường đá, vườn thuốc và mạch quặng về đối chiếu với nét khắc, để chuyện cấm địa còn có đời sống ngoài những cửa mộ."
  ],
  "master.npc.shadow.ritualist": [
    "Nét phong thiên trên bản vẽ có khép kín thì trận pháp vẫn cần linh lực, người dùng không được quên phần tài nguyên đang duy trì nó.",
    "Nhìn U Minh Quỷ Vương rút minh khí từ phù văn để nối bóng hình, ngươi càng nên nhớ theo dõi sinh mệnh của mình khi giữ trận."
  ],
  "master.npc.shadow.wanderer": [
    "Ta đi qua nhiều khu vực Phàm Giới, và con đường đá cạnh hàng đèn tắt này vẫn nối người sống với những nơi họ cần tới.",
    "Rời vườn thuốc để trở lại Đường Dẫn Đăng, ta nghe thêm chuyện người vừa đi qua; cấm địa đâu chỉ có tiếng vọng của kẻ đã khuất."
  ],
  "master.npc.shadow.elder": [
    "Những người còn chăm nom miền mộ giữ được lời hứa với nhau, đó là chuyện ta muốn ngươi nhớ cùng với căn cơ của mình.",
    "Lúc việc trong vùng đã trọn và ngươi khép ký sự, hãy nhớ cả tên người vừa gặp, đừng chỉ mang theo bản vẽ phong thiên cùng chuyện bia mất tên."
  ]
};

export const SHADOW_NPC_DIALOGUE=Object.freeze(Object.fromEntries(Object.entries(lines).map(([id,dialogue])=>[id,Object.freeze(dialogue)])));
export function withShadowNpcDialogue(npc){const dialogue=Object.hasOwn(SHADOW_NPC_DIALOGUE,npc.id)?SHADOW_NPC_DIALOGUE[npc.id]:null;return dialogue?Object.freeze({...npc,dialogue}):npc;}
