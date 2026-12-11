// Authored dialogue for the eighteen existing Vô Tận Hải NPCs.
// Presentation only; identities, objectives, gates, costs and rewards are unchanged.
const lines={
  "master.npc.sea.guide": [
    "Đường giữa quần đảo không hằn vết trên nước; ở Bến Triều Âm, ta nhận lối nối các bờ để người qua biển biết mình đang đứng đâu.",
    "Sau một vòng tuần, ngươi cứ trở lại nói về chặng vừa qua; tiếng hát cự kình gần hay xa không thay được việc nhớ đường về bến."
  ],
  "master.npc.sea.scout": [
    "Vệt vây trắng của Sa Ngư San Hô cắt giữa rạn sắc gần lối tới vườn, nên ta dõi mặt nước cả khi sóng vừa che khuất chúng.",
    "Xúc tu lam của Thủy Mẫu Độc Lam bám theo bọt khí rất khó nhìn; một lối nước trong chưa đủ để báo đường tiếp tế đã yên."
  ],
  "master.npc.sea.courier": [
    "Mỗi lời nhắn vượt quần đảo đều nối một người gửi với một người chờ, nên ta không chỉ nhìn biển như quãng đường để vượt cho nhanh.",
    "Dấu nước cũ còn ở Bến Triều Âm giúp người khảo sát nhận chặng tiếp tế; đường thông rồi thư tín và vật tư mới đi tiếp được."
  ],
  "master.npc.sea.guard": [
    "Khai lộ ở bến là trận với Thiết Vệ Vô Tận Hải; tiếng sóng có thúc giục đến đâu, thắng thua vẫn nằm ở những đòn ngươi thực hiện.",
    "Trong Tuần bốn lối, Thủy Mẫu Độc Lam phải bị hạ trong bảy mươi lăm giây, đừng mải nhìn xúc tu trong nước mà quên hạn khảo nghiệm."
  ],
  "master.npc.sea.herbalist": [
    "Hương thuốc lẫn hơi muối ở Vườn Hải Chi, nhưng mùa và phẩm của linh thảo vẫn phải xem riêng, không thể đoán chỉ bằng mùi gió biển.",
    "Những phần nguyên liệu đã khóa hoặc yêu thích được giữ khi giao hàng, để một lần vội theo con nước không cuốn cả thứ ngươi định dành lại."
  ],
  "master.npc.sea.gardener": [
    "Ngoài kia luồng linh khí tụ dưới san hô, còn ở luống Hải Chi ta vẫn phải lo mạch nước tưới tới từng bộ rễ.",
    "Gió mặn đi ngang vườn không làm mất việc chăm cây; nhìn rễ bên luống thuốc, ta nhớ nước tưới còn cần hơn một lời khen cảnh biển."
  ],
  "master.npc.sea.physician": [
    "Độc từ Thủy Mẫu Độc Lam và phần sức cần hồi phục phải được xét riêng, vì một chuyến biển dài không kết thúc ngay sau một trận giao tranh.",
    "Giữ đan quý cho lúc thật cần trên hải trình, đừng chỉ vì muốn thử thêm một lượt săn mà quên sức mình còn phải dùng ở chặng sau."
  ],
  "master.npc.sea.alchemist": [
    "Trước ba dòng đan tu luyện, ngươi phải biết mình cần tác dụng nào; tiếng triều giục ngoài bến không chọn đan đúng thay ngươi.",
    "Tinh Thiết Chiến Hồn trong đơn là vật liệu được gọi đúng tên, không thể đổi thành dược thảo chỉ vì đang đứng ở Vườn Hải Chi."
  ],
  "master.npc.sea.miner": [
    "Ánh triều lay trên Rạn Ngọc San dễ trông như vân quặng, nên ta nhìn kỹ mặt đá và lối hầm trước khi nhận chỗ còn dùng được.",
    "Càng Đồng Giáp Giải đóng cặn đồng sau những mùa đào quặng, nhưng thấy chúng ở đó chỉ cho biết mạch còn bị chắn, chưa phải đường đã mở."
  ],
  "master.npc.sea.smith": [
    "Hơi muối bám đầy vùng quặng biển, còn việc của ta là xem khí cụ hợp chủ thể và vị trí nào, không chọn đồ chỉ vì lớp kim loại sáng.",
    "Trước cường hóa, giữ riêng vật liệu quý ngươi còn cần; tiếng Tinh Thiết Chiến Hồn ngân trong túi không phải lời đồng ý đem nó dùng hết."
  ],
  "master.npc.sea.artisan": [
    "Luồng linh khí dưới quần đảo có chảy mãi trước mắt cũng không biến cơ quan thành thứ tự vận hành miễn phí.",
    "Đến Rạn Ngọc San, ngươi vẫn phải tính vật liệu, năng lượng và sửa chữa cho cơ quan, thay vì chỉ nhìn đường tiếp tế chạy tới tổ luyện khí."
  ],
  "master.npc.sea.merchant": [
    "Đơn cuối chặng ghi năm phần Tinh Thiết Chiến Hồn thì ta đếm đủ năm phần, dù con triều vừa đổi làm người mang hàng muốn vội đi.",
    "Khoản thưởng theo đơn chỉ nhận một lần; sóng có quay lại bến bao nhiêu lượt cũng không làm số đã lĩnh trong nhiệm vụ trở thành chưa lĩnh."
  ],
  "master.npc.sea.scribe": [
    "Nước không giữ dấu chân trên đường giữa đảo, nên ta đọc nét bia ở Điện Thủy Ấn để lưu lại cách người xưa tìm phương hướng.",
    "Sau lần đối mặt Sa Ngư San Hô bên chiến bia, cứ kể điều ngươi đã thấy; nhật ký còn giữ được lời ấy khi vệt nước khép lại."
  ],
  "master.npc.sea.keeper": [
    "Dấu dẫn đường ở Điện Thủy Ấn chỉ được bờ xa, còn sức để vượt khảo nghiệm phải là của người thực sự bước tới đó.",
    "Hãy xem khảo nghiệm nào đang có tên trong nhật ký trước khi tìm ta; đi đúng hướng trên biển chưa thay được việc hoàn thành thử thách ấy."
  ],
  "master.npc.sea.historian": [
    "Một nét bia giữa tiếng nước chỉ kể một phần chuyện định hướng của người xưa, nên ta không lấy riêng nó để nói hết về quần đảo.",
    "Dấu triều ở bến, rễ thuốc trong vườn và vân quặng dưới rạn là những chốn có thể tự xem để nối lời kể tại Điện Thủy Ấn."
  ],
  "master.npc.sea.ritualist": [
    "Trận dẫn đường giữa các luồng chảy vẫn cần người theo dõi nguồn lực; việc khôi phục nó không khiến linh lực tự đầy theo thủy triều.",
    "Tiếng hát Thâm Hải Cự Kình làm xoáy nước và thủy áp đổi nhịp, nên khi giữ đội hình hãy nhìn cả sinh mệnh lẫn phần linh lực còn lại."
  ],
  "master.npc.sea.wanderer": [
    "Ta qua các bờ của Vô Tận Hải vẫn là đi trong Phàm Giới, không phải cứ khuất một hòn đảo là đã sang thế giới khác.",
    "Sau mỗi đợt triều, tiếng cự kình gần thêm khiến biển rộng bỗng có khoảng cách rất rõ; ta càng quý lời chỉ đường về Bến Triều Âm."
  ],
  "master.npc.sea.elder": [
    "Biết đường trở về cũng thuộc về hải trình, như giữ lời hứa với người trên bờ vẫn đi cùng việc chăm căn cơ của mình.",
    "Khi khép ký sự sau những việc trên đảo, ngươi hãy nhớ người còn sống giữa các luồng triều, đừng chỉ nhớ tiếng cự kình đã ở phía sau."
  ]
};

export const SEA_NPC_DIALOGUE=Object.freeze(Object.fromEntries(Object.entries(lines).map(([id,dialogue])=>[id,Object.freeze(dialogue)])));
export function withSeaNpcDialogue(npc){const dialogue=Object.hasOwn(SEA_NPC_DIALOGUE,npc.id)?SEA_NPC_DIALOGUE[npc.id]:null;return dialogue?Object.freeze({...npc,dialogue}):npc;}
